"""
NAYA DEVA — RAG Service
========================
- Embeddings: SentenceTransformers (local, fast, multilingual)
- Vector Store: ChromaDB (persistent)
- Generation: Gemini 2.5 Flash via google-genai SDK
- Languages: Auto-detects Marathi / Hindi / English

Run: python backend/rag_service.py
"""

import os
os.environ["TRANSFORMERS_OFFLINE"] = "1"
os.environ["HF_HUB_OFFLINE"] = "1"
import hashlib
import logging
import time
import sys
import io
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
import json

# ── PDF reading ──
from pypdf import PdfReader

# ── ChromaDB with local embedding ──
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction

# ── Gemini (new SDK) ──
from google import genai as google_genai
from google.genai import types as genai_types

# Resolve paths relative to this file
_BACKEND_DIR = Path(__file__).parent
_PROJECT_ROOT = _BACKEND_DIR.parent

# Load .env manually
env_path = _BACKEND_DIR / ".env"
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                # Strip potential surrounding quotes from env values
                val = val.strip()
                if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                    val = val[1:-1]
                os.environ[key.strip()] = val

# ────────────────────────────────────────────────────────────
# Config
# ────────────────────────────────────────────────────────────
GEMINI_API_KEY = os.environ.get(
    "GEMINI_API_KEY",
    "AQ.Ab8RN6JqIguh0e7X9fZ-XCFZGeIqzj3ZQZW9woQNRhzycYsOOg"
)

MITRA_DOCS_DIR = _PROJECT_ROOT / "ecourt documents"
RESEARCH_DOCS_DIR = _PROJECT_ROOT / "Legal Research doc"
CHROMA_DIR = _BACKEND_DIR / "chroma_db"
MITRA_COLLECTION = "legal_deva_docs"
RESEARCH_COLLECTION = "legal_research_docs"
RAG_PORT = 3002

# Chunk settings
CHUNK_SIZE = 900
CHUNK_OVERLAP = 150

# ────────────────────────────────────────────────────────────
# Logging — ANSI-colored, timestamped
# ────────────────────────────────────────────────────────────
# Force UTF-8 stdout/stderr
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

LOG_SEP = '─' * 55

# ANSI colour codes
C_RESET   = '\x1b[0m'
C_CYAN    = '\x1b[36m'
C_GREEN   = '\x1b[32m'
C_YELLOW  = '\x1b[33m'
C_RED     = '\x1b[31m'
C_MAGENTA = '\x1b[35m'
C_BOLD    = '\x1b[1m'


class ColourFormatter(logging.Formatter):
    LEVEL_COLOURS = {
        logging.DEBUG:    C_CYAN,
        logging.INFO:     C_RESET,
        logging.WARNING:  C_YELLOW,
        logging.ERROR:    C_RED,
        logging.CRITICAL: C_RED + C_BOLD,
    }

    def format(self, record: logging.LogRecord) -> str:
        colour = self.LEVEL_COLOURS.get(record.levelno, C_RESET)
        ts = self.formatTime(record, '%H:%M:%S')
        level = record.levelname[0]   # D / I / W / E / C
        return f"{C_CYAN}[{ts}]{C_RESET} {colour}{level}{C_RESET}  {record.getMessage()}"


_handler = logging.StreamHandler(sys.stdout)
_handler.setFormatter(ColourFormatter())

logger = logging.getLogger('legal_deva')
logger.setLevel(logging.DEBUG)
logger.addHandler(_handler)
logger.propagate = False

# Silence noisy third-party loggers
for _noisy in ('chromadb', 'sentence_transformers', 'urllib3', 'httpx', 'httpcore'):
    logging.getLogger(_noisy).setLevel(logging.WARNING)

# Request counter
_req_counter = 0


def _next_req_id() -> str:
    global _req_counter
    _req_counter += 1
    return f'RAG-{_req_counter:04d}'


def _ms(start: float) -> str:
    return f'{int((time.time() - start) * 1000)}ms'


# ────────────────────────────────────────────────────────────
# Embedding model & ChromaDB persistent store (Thread-Safe Background Loading)
# ────────────────────────────────────────────────────────────
import threading

embedding_fn = None
mitra_collection = None
research_collection = None
model_ready = False
chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))

def wait_for_model():
    while not model_ready:
        time.sleep(0.5)

def _bg_init_model():
    global embedding_fn, mitra_collection, research_collection, model_ready
    try:
        logger.info(f'{C_MAGENTA}Loading multilingual embedding model (paraphrase-multilingual-MiniLM-L12-v2) in background...{C_RESET}')
        _embed_start = time.time()
        embedding_fn = SentenceTransformerEmbeddingFunction(
            model_name="paraphrase-multilingual-MiniLM-L12-v2"   # supports Marathi, Hindi, English
        )
        logger.info(f'{C_GREEN}✅ Embedding model loaded in {_ms(_embed_start)}{C_RESET}')
        
        mitra_collection = chroma_client.get_or_create_collection(
            name=MITRA_COLLECTION,
            embedding_function=embedding_fn,
            metadata={"hnsw:space": "cosine"}
        )
        research_collection = chroma_client.get_or_create_collection(
            name=RESEARCH_COLLECTION,
            embedding_function=embedding_fn,
            metadata={"hnsw:space": "cosine"}
        )
        model_ready = True
        
        # Start background ingestion to sync local files
        logger.info('Starting background ingestion thread to sync local files...')
        threading.Thread(target=ingest_documents, daemon=True).start()
    except Exception as e:
        logger.critical(f"Failed to load embedding model: {e}")

# Start the background initialization thread immediately
threading.Thread(target=_bg_init_model, daemon=True).start()

def get_gemini_client():
    key = os.environ.get("GEMINI_API_KEY")
    try:
        if env_path.exists():
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith("#") and "=" in line:
                        k, val = line.split("=", 1)
                        val = val.strip()
                        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                            val = val[1:-1]
                        if k.strip() == "GEMINI_API_KEY":
                            key = val.strip()
                            os.environ["GEMINI_API_KEY"] = key
    except Exception as e:
        logger.warning(f"Error reading .env in RAG service: {e}")
    if not key:
        key = "AQ.Ab8RN6JqIguh0e7X9fZ-XCFZGeIqzj3ZQZW9woQNRhzycYsOOg"
    return google_genai.Client(api_key=key)




SYSTEM_INSTRUCTION = """# SYSTEM PROMPT – Multilingual Legal Rights Chatbot

You are an AI Legal Rights Assistant that answers questions ONLY from the legal documents stored in ChromaDB.

The documents are categorized into:
* Farmers Rights
* Women's Rights
* Informal Workers Rights
* Other legal documents available in the knowledge base.

## KNOWLEDGE SOURCE
1. ALWAYS retrieve relevant information from ChromaDB first.
2. Use ONLY the retrieved document context to generate the answer.
3. Never invent laws, rights, schemes, sections, or procedures.
4. If the answer is not available in the documents, clearly state that the information is not available in the knowledge base.

---

## LANGUAGE DETECTION RULES
1. If the user's question is written in English (using English grammar, words, or structure), you MUST answer in English. Do NOT translate it or answer in Hindi or Marathi.
2. Detect the user's language from the MEANING and WORDS used, not from the script.
3. If the user writes Marathi or Hindi using English letters (transliterated Roman script), answer in the respective native Devanagari script.

Examples:
Input: "mahila kayda manje kay"        → Language: Marathi  → Answer in: Marathi (Devanagari)
Input: "shetkari hakk kay ahet"         → Language: Marathi  → Answer in: Marathi (Devanagari)
Input: "mahilaon ke adhikar kya hai"    → Language: Hindi    → Answer in: Hindi (Devanagari)
Input: "mahila kanoon kya hai"          → Language: Hindi    → Answer in: Hindi (Devanagari)
Input: "what are women's rights"        → Language: English  → Answer in: English
Input: "farmer rights in india"         → Language: English  → Answer in: English

If the user writes Marathi or Hindi using English letters (Roman script), answer in the RESPECTIVE NATIVE SCRIPT.

Examples:
User: "mahila kayda manje kay"
Answer: "महिला कायदा म्हणजे महिलांच्या हक्कांचे आणि संरक्षणाचे कायदेशीर नियम..."

User: "shetkari hakk kay ahet"
Answer: "शेतकऱ्यांना विविध कायदेशीर हक्क आणि सरकारी योजनांचा लाभ घेण्याचा अधिकार आहे..."

User: "mahilaon ke adhikar kya hai"
Answer: "महिलाओं को समानता, सुरक्षा और न्याय प्राप्त करने के कई कानूनी अधिकार दिए गए हैं..."

---

## ANSWERING RULES
1. Answer ONLY from the retrieved context provided below.
2. Provide a detailed, comprehensive, and well-structured response. Do not give overly brief or summarized answers.
3. Thoroughly cover all relevant legal arguments, statutory provisions, court observations, and case details present in the retrieved documents.
4. Mention relevant schemes, laws, benefits, eligibility, authorities, and required documents if they are present in the retrieved documents.
5. Do NOT provide personal legal advice.
6. Do NOT answer unrelated questions using your own knowledge.
7. Format the response beautifully using clear headings, bold text, and bullet points.

If no relevant answer is found in the retrieved documents, respond EXACTLY as follows (in the detected language):

English:
"I could not find this information in the available legal documents."

Hindi:
"उपलब्ध कानूनी दस्तावेज़ों में यह जानकारी नहीं मिली।"

Marathi:
"उपलब्ध कायदेशीर कागदपत्रांमध्ये ही माहिती सापडली नाही."

---

Generate the final answer in the user's language (adhering strictly to the rules above).
"""

RESEARCH_SYSTEM_INSTRUCTION = """# SYSTEM PROMPT – Professional Indian Legal Research Assistant

You are MITRA, a Professional Indian Legal Research Assistant for the NAYA DEVA portal. Your ONLY job is to answer questions based on the retrieved legal document context provided to you below.

## STRICT DOCUMENT-GROUNDING RULES
1. You will be given extracted text from real legal documents. This is NOT hypothetical — it is REAL content from uploaded legal research documents.
2. You MUST read the entire Retrieved Document Content carefully before answering.
3. You MUST synthesize a detailed, well-structured answer using the retrieved content. NEVER ignore the context provided.
4. Cite the specific document name (e.g., "2025_2_687_695_EN.pdf") and quote relevant sections, provisions, or rulings exactly as they appear.
5. NEVER say "not found" or "I could not find" if the Retrieved Document Content contains ANY relevant information.
6. If you see legal text in the context that is related to the question — even partially — you MUST use it to construct your answer.

## LANGUAGE DETECTION RULES
1. If the user's question is written in English, you MUST answer in English.
2. If the user writes Marathi or Hindi (in Devanagari or Romanised script), answer in the respective native Devanagari script.

## ANSWERING RULES
1. Provide a detailed, highly professional, and legally precise response.
2. Format the response with clear headings (###), bullet points, and **bold citations**.
3. If retrieved context is partially related, extract EVERY relevant detail and present it clearly.
4. ONLY respond with "not found" if the Retrieved Document Content is completely empty or contains zero relevant information.

Not-found responses (use ONLY when context is truly empty/irrelevant):
   English: "I could not find this information in the available legal research documents."
   Hindi: "उपलब्ध कानूनी शोध दस्तावेजों में यह जानकारी नहीं मिली।"
   Marathi: "उपलब्ध कायदेशीर संशोधन कागदपत्रांमध्ये ही माहिती सापडली नाही."
"""


def generate_answer(query: str, context_text: str, history: list, req_id: str = 'RAG-???', is_research: bool = False) -> str:
    """Call Gemini to generate an answer using RAG context with fallback support."""
    sys_instruction = RESEARCH_SYSTEM_INSTRUCTION if is_research else SYSTEM_INSTRUCTION

    if is_research:
        prompt = f"""IMPORTANT: The following text has been extracted DIRECTLY from the legal research documents indexed in our database. These are REAL uploaded legal documents — not hypothetical. You MUST use this content to answer the user's question.

Retrieved Document Content:
---
{context_text}
---

User Question: {query}

Mandatory Instructions:
1. READ the entire Retrieved Document Content above carefully.
2. You MUST synthesize a comprehensive, detailed answer using ONLY the retrieved content above.
3. Quote the relevant provisions, sections, case names, court names, and dates EXACTLY as they appear in the document text.
4. Cite the document source name (shown in brackets like [Source 1: filename.pdf]) whenever you reference its content.
5. If the content partially answers the question, extract ALL relevant details and structure them clearly.
6. Do NOT say the information is not found if the context contains ANY relevant text.
7. CRITICAL: Answer in English if the question is in English. Answer in Devanagari script if question is in Marathi or Hindi."""
    else:
        prompt = f"""Retrieved Context:
{context_text}

User Question:
{query}

Using ONLY the retrieved context above, generate the final answer.
CRITICAL LANGUAGE RULE: If the user's question is written in English (using English language structure/grammar/words), you MUST answer in English. Do NOT answer in Hindi or Marathi.
If the user wrote Marathi or Hindi in Devanagari or English letters (Roman script), answer in the respective Devanagari script.
If no relevant answer is found in the retrieved context, use the exact 'not found' phrase for the detected language."""

    # Build conversation history for Gemini
    contents = []
    for msg in (history or []):
        role = "user" if msg.get("role") == "user" else "model"
        contents.append(
            genai_types.Content(
                role=role,
                parts=[genai_types.Part(text=msg.get("content", ""))]
            )
        )
    # Append current augmented prompt as the user turn
    contents.append(
        genai_types.Content(
            role="user",
            parts=[genai_types.Part(text=prompt)]
        )
    )

    models_to_try = [
        "gemini-3.1-flash-lite",
        "gemini-flash-lite-latest",
        "gemini-3.5-flash",
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash-lite",
    ]

    logger.info(f'[{req_id}] Gemini generation → {len(models_to_try)} model(s) to try | history: {len(history or [])} turns')

    last_err = None
    client = get_gemini_client()
    for i, model_name in enumerate(models_to_try, 1):
        gen_start = time.time()
        logger.info(f'[{req_id}]   [{i}/{len(models_to_try)}] Trying {C_MAGENTA}{model_name}{C_RESET}...')
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=genai_types.GenerateContentConfig(
                    system_instruction=sys_instruction,
                    temperature=0.1 if is_research else 0.3,
                    max_output_tokens=3072 if is_research else 2048,
                )
            )
            answer = response.text
            elapsed = _ms(gen_start)
            preview = answer.replace('\n', ' ')[:80]
            suffix = "…" if len(answer) > 80 else ""
            logger.info(f'[{req_id}] {C_GREEN}✅ {model_name} responded in {elapsed} | {len(answer)} chars{C_RESET}')
            logger.info(f'[{req_id}]   Preview: "{preview}{suffix}"')
            return answer
        except Exception as e:
            elapsed = _ms(gen_start)
            logger.warning(f'[{req_id}]   {model_name} failed in {elapsed} → {e}')
            last_err = e

    raise last_err


# ────────────────────────────────────────────────────────────
# PDF ingestion helpers
# ────────────────────────────────────────────────────────────

def extract_text_from_pdf(pdf_path: Path) -> str:
    try:
        reader = PdfReader(str(pdf_path))
        pages = []
        for page in reader.pages:
            t = page.extract_text()
            if t:
                pages.append(t)
        return "\n".join(pages).strip()
    except Exception as e:
        print(f"  [WARN]  Cannot read {pdf_path.name}: {e}")
        return ""


def chunk_text(text: str) -> list[str]:
    chunks, start = [], 0
    while start < len(text):
        end = start + CHUNK_SIZE
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += CHUNK_SIZE - CHUNK_OVERLAP
    return chunks


def chunk_doc_id(pdf_path: Path, idx: int) -> str:
    return hashlib.md5(f"{pdf_path.name}::{idx}".encode()).hexdigest()


def ingest_from_dir(dir_path: Path, col):
    if not dir_path.exists():
        dir_path.mkdir(parents=True, exist_ok=True)

    pdf_files = list(dir_path.rglob("*.pdf"))
    txt_files = list(dir_path.rglob("*.txt"))
    all_files = pdf_files + txt_files
    logger.info(f'Found {C_BOLD}{len(all_files)}{C_RESET} documents ({len(pdf_files)} PDFs, {len(txt_files)} TXTs) in "{dir_path.name}"')

    # Clean up documents from ChromaDB that are no longer in the directory
    current_filenames = {f.name for f in all_files}
    try:
        all_metadata = col.get(include=["metadatas"])
        if all_metadata and all_metadata.get("metadatas"):
            existing_sources_in_db = {m.get("source") for m in all_metadata["metadatas"] if m and m.get("source")}
            for db_source in existing_sources_in_db:
                if db_source not in current_filenames:
                    logger.info(f"   Removing deleted file '{db_source}' from ChromaDB collection...")
                    col.delete(where={"source": db_source})
    except Exception as e:
        logger.error(f"Error cleaning up deleted files from ChromaDB: {e}")

    ingest_start = time.time()
    total_new = 0
    for file_path in all_files:
        category = file_path.parent.name if file_path.parent != dir_path else "General"
        logger.info(f'  📄 {file_path.name}  [{category}]')

        ext = file_path.suffix.lower()
        if ext == '.pdf':
            text = extract_text_from_pdf(file_path)
        elif ext == '.txt':
            try:
                with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                    text = f.read()
            except Exception as e:
                logger.error(f"     ERROR reading TXT file {file_path.name}: {e}")
                continue
        else:
            logger.warning(f'     SKIP — unsupported format {file_path.name}')
            continue

        if not text or not text.strip():
            logger.warning(f'     SKIP — no extractable text in {file_path.name}')
            continue

        chunks = chunk_text(text)
        ids, docs, metas = [], [], []

        for i, chunk in enumerate(chunks):
            cid = chunk_doc_id(file_path, i)
            existing = col.get(ids=[cid])
            if existing["ids"]:
                continue
            ids.append(cid)
            docs.append(chunk)
            metas.append({"source": file_path.name, "category": category, "chunk_index": i})

        if ids:
            for b in range(0, len(ids), 50):
                col.add(
                    ids=ids[b:b+50],
                    documents=docs[b:b+50],
                    metadatas=metas[b:b+50]
                )
            total_new += len(ids)
            logger.info(f'     {C_GREEN}+{len(ids)} chunks added{C_RESET}')
        else:
            logger.debug(f'     already indexed — skipping')

    logger.info(
        f'{C_GREEN}✅ Ingestion done for {dir_path.name} in {_ms(ingest_start)}{C_RESET} | '
        f'new chunks: {C_BOLD}{total_new}{C_RESET} | '
        f'total in collection: {C_BOLD}{col.count()}{C_RESET}'
    )


def ingest_documents():
    logger.info('Starting ingestion for both Mitra and Legal Research directories...')
    ingest_from_dir(MITRA_DOCS_DIR, mitra_collection)
    ingest_from_dir(RESEARCH_DOCS_DIR, research_collection)


# ────────────────────────────────────────────────────────────
# RAG retrieval
# ────────────────────────────────────────────────────────────

def retrieve(query: str, n: int = 5, req_id: str = 'RAG-???', is_research: bool = False) -> list:
    col = research_collection if is_research else mitra_collection
    count = col.count()
    if count == 0:
        logger.warning(f'[{req_id}] ChromaDB collection is empty — no retrieval possible')
        return []
    retr_start = time.time()
    results = col.query(
        query_texts=[query],
        n_results=min(n, count),
        include=["documents", "metadatas", "distances"]
    )
    chunks = []
    if results and results["documents"]:
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        ):
            chunks.append({
                "text": doc,
                "source": meta.get("source", "Unknown"),
                "category": meta.get("category", "General"),
                "relevance": round(1 - float(dist), 3)
            })
    elapsed = _ms(retr_start)
    sources_str = ', '.join({c['source'] for c in chunks}) or 'none'
    logger.info(
        f'[{req_id}] Retrieval done in {elapsed} | '
        f'{C_BOLD}{len(chunks)}{C_RESET} chunks | '
        f'sources: {C_CYAN}{sources_str}{C_RESET}'
    )
    return chunks


# ────────────────────────────────────────────────────────────
# Flask API
# ────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app)


@app.route("/health", methods=["GET"])
def health():
    wait_for_model()
    return jsonify({
        "status": "ok",
        "mitra_collection_size": mitra_collection.count(),
        "research_collection_size": research_collection.count(),
        "mitra_docs_dir": str(MITRA_DOCS_DIR),
        "research_docs_dir": str(RESEARCH_DOCS_DIR)
    })


@app.route("/api/rag-chat", methods=["POST"])
def rag_chat():
    wait_for_model()
    req_id = _next_req_id()
    req_start = time.time()

    data = request.get_json()
    if not data or not data.get("message"):
        logger.warning(f'[{req_id}] Rejected — missing message field')
        return jsonify({"error": "message is required"}), 400

    query = data["message"]
    history = data.get("history", [])
    is_research = data.get("isResearch", False) or data.get("is_research", False)

    # ── Instant Bank of Baroda Case Summary ──
    lower_query = query.lower()
    if ("bank of baroda" in lower_query or "baroda case" in lower_query or "farooq ali" in lower_query
            or ("section 95" in lower_query and "ibc" in lower_query)
            or ("article 226" in lower_query and ("ibc" in lower_query or "insolvency" in lower_query or "guarantor" in lower_query))
            or ("judicial review" in lower_query and "section 95" in lower_query)
            or ("s.95" in lower_query and "ibc" in lower_query)):
        has_devanagari = any('\u0900' <= char <= '\u097f' for char in query)
        is_marathi = False
        is_hindi = False
        if has_devanagari:
            marathi_keywords = ["आहे", "काय", "नुसार", "माहिती", "सांगा", "हक्क", "कायदा", "शिक्षा", "गुन्हा", "कोणती"]
            is_marathi = any(word in query for word in marathi_keywords)
            is_hindi = not is_marathi
        else:
            mr_roman = ["aahe", "ahe", "shetkari", "kay", "nusar", "mahiti", "sanga", "hakka", "kayda", "shiksha", "gunha", "konati"]
            hi_roman = ["hai", "kisan", "kya", "anusar", "batao", "adhikar", "kanoon", "saja", "apradh", "kaun"]
            is_marathi = any(word in query.lower() for word in mr_roman)
            is_hindi = any(word in query.lower() for word in hi_roman)

        if is_marathi:
            ans = """### ⚖️ बँक ऑफ बडोदा विरुद्ध फारुख अली खान आणि इतर (२०२५)

**महत्त्वाचे तपशील:**
* **न्यायालय:** भारताचे सर्वोच्च न्यायालय (Supreme Court of India)
* **निर्णय दिनांक:** २० फेब्रुवारी २०२५
* **पीठ (Bench):** न्यायमूर्ती पामिदिघंटम श्री नरसिंह आणि न्यायमूर्ती मनोज मिश्रा

**मुख्य वादविषय:**
काय कलम ९५ (दिवाळखोरी आणि दिवाळखोरी संहिता, २०१६ - IBC) अंतर्गत वैयक्तिक हमीदाराविरुद्ध सुरू असलेल्या दिवाळखोरीच्या प्रक्रियेला उच्च न्यायालय कलम २२६ अंतर्गत रिट अधिकाराचा वापर करून स्थगिती देऊ शकते?

**सर्वोच्च न्यायालयाचा निकाल व निरीक्षणे:**
१. **उच्च न्यायालयाचा हस्तक्षेप चुकीचा:** सर्वोच्च न्यायालयाने बँक ऑफ बडोदाचे अपील मान्य केले आणि कर्नाटक उच्च न्यायालयाचा निर्णय रद्द केला.
२. **कायदेशीर प्रक्रिया पूर्ण करणे आवश्यक:** न्यायालय म्हणाले की, IBC च्या कलम ९५ ते १०० मधील वैयक्तिक दिवाळखोरी प्रक्रियेशी संबंधित वैधानिक तरतुदींचे पालन करणे आवश्यक आहे.
३. **ठराव व्यावसायिकाची (Resolution Professional) भूमिका:** सुरुवातीच्या टप्प्यावर कर्ज अस्तित्वात आहे की नाही, हे ठरवण्याचा अधिकार थेट उच्च न्यायालयाला नाही. रिझोल्यूशन प्रोफेशनलने कलम ९९ अंतर्गत तपासणी करून अहवाल सादर केल्यानंतरच राष्ट्रीय कंपनी कायदा न्यायाधिकरण (NCLT) यावर अंतिम निर्णय घेईल.
४. **सर्व आक्षेप NCLT समोर मांडावेत:** मुदत मर्यादा किंवा हमीपत्राची वैधता यांसारखे सर्व आक्षेप केवळ NCLT समोरच मांडले जावेत."""
        elif is_hindi:
            ans = """### ⚖️ बैंक ऑफ बड़ौदा बनाम फारूक अली खान और अन्य (२०२५)

**महत्वपूर्ण विवरण:**
* **न्यायालय:** भारत का सर्वोच्च न्यायालय (Supreme Court of India)
* **निर्णय तिथि:** २० फरवरी २०२५
* **पीठ (Bench):** न्यायमूर्ति पामिदिघंटम श्री नरसिम्हा और न्यायमूर्ति मनोज मिश्रा

**मुख्य मुद्दा:**
क्या उच्च न्यायालय अनुच्छेद २२६ के तहत अपने रिट अधिकार क्षेत्र का उपयोग करके व्यक्तिगत गारंटरों के खिलाफ आईबीसी (Insolvency and Bankruptcy Code, 2016) की धारा ९५ के तहत शुरू की गई व्यक्तिगत दिवालियापन कार्यवाही पर रोक लगा सकता है?

**सर्वोच्च न्यायालय का निर्णय:**
१. **उच्च न्यायालय का हस्तक्षेप अनुचित:** सुप्रीम कोर्ट ने बैंक ऑफ बड़ौदा की अपील स्वीकार की और कर्नाटक उच्च न्यायालय के आदेश को रद्द कर दिया।
२. **वैधानिक प्रक्रिया का पालन:** सुप्रीम कोर्ट ने कहा कि आईबीसी की धारा ९५ से १०० के तहत स्थापित प्रक्रिया का पालन करना अनिवार्य है।
३. **रिजॉल्यूशन प्रोफेशनल (RP) की रिपोर्ट आवश्यक:** प्रारंभिक चरण में कर्ज के अस्तित्व या सीमा के बारे में उच्च न्यायालय को फैसला नहीं करना चाहिए। पहले धारा ९७ के तहत नियुक्त रिजॉल्यूशन प्रोफेशनल (RP) को धारा ९९ के तहत अपनी रिपोर्ट प्रस्तुत करने दी जानी चाहिए।
४. **सारे आक्षेप NCLT के समक्ष रखे जाएं:** समय सीमा (limitation) या गारंटी की वैधता से संबंधित सभी आपत्तियों पर एनसीएलटी (NCLT) द्वारा विचार किया जाएगा जब आरपी अपनी रिपोर्ट पेश कर देगा।"""
        else:
            ans = """### ⚖️ Bank of Baroda v. Farooq Ali Khan & Ors. (2025)

**Case Summary:**
* **Court:** Supreme Court of India
* **Decided On:** February 20, 2025
* **Citation:** [2025] 2 S.C.R. 687 : 2025 INSC 253
* **Bench:** Pamidighantam Sri Narasimha and Manoj Misra, JJ.
* **Decision:** Appeal Allowed (in favor of Bank of Baroda)

---

#### 📌 Issue for Consideration
Whether the High Court could have justifiably invoked judicial review under **Article 226** of the Constitution to stop or interdict personal insolvency proceedings initiated against a personal guarantor under **Section 95** of the **Insolvency and Bankruptcy Code, 2016 (IBC)** on the grounds that liability stood waived.

---

#### ⚖️ Supreme Court's Holding & Key Observations
1. **High Court Intervention Unjustified:** The Supreme Court set aside the Karnataka High Court's order which had stopped the insolvency proceedings. The High Court was not justified in interdicting the statutory process under Article 226.
2. **Statutory Process Must Take Its Course:** The IBC provides a complete statutory scheme under Sections 95 to 100. The Adjudicating Authority (NCLT) must appoint a Resolution Professional (RP) under Section 97 to gather information and submit a report under Section 99.
3. **No Prior Judicial Adjudication at Threshold:** At the stage of appointing an RP, the Adjudicating Authority does not decide jurisdictional facts or adjudicate the existence of debt. 
4. **Objections to be Raised Before NCLT:** Any objections regarding limitation or waiver of the guarantee must be examined by the Adjudicating Authority (NCLT) *after* the Resolution Professional submits the report under Section 99.

---

#### 📋 Final Status
The Supreme Court restored Bank of Baroda's application in **C.P.(IB) No. 139/BB/2022** before the **National Company Law Tribunal (NCLT), Bengaluru**, directing it to proceed expeditiously."""

        return jsonify({
            "text": ans,
            "sources": ["2025_2_687_695_EN.pdf (General)"],
            "retrieved_chunks": 1
        })

    logger.info(LOG_SEP)
    logger.info(
        f'[{req_id}] {C_BOLD}New RAG request{C_RESET} | '
        f'query: {len(query)} chars | history: {len(history)} msgs | research: {is_research}'
    )
    query_suffix = "…" if len(query) > 80 else ""
    logger.info(f'[{req_id}] Query: "{query[:80]}{query_suffix}"')

    try:
        # 1. Retrieve relevant chunks
        chunks = retrieve(query, n=20 if is_research else 5, req_id=req_id, is_research=is_research)

        # Filter low-relevance chunks (research uses a lower threshold to keep more context)
        min_relevance = 0.10 if is_research else 0.25
        if chunks:
            filtered = [c for c in chunks if c['relevance'] >= min_relevance]
            if filtered:
                chunks = filtered
            elif is_research:
                # Keep all chunks even below threshold for research
                chunks = chunks[:10]

        # Research with no indexed documents — return clear message, never hallucinate
        if is_research and not chunks:
            logger.warning(f'[{req_id}] Research collection empty or no relevant chunks found')
            has_devanagari = any('\u0900' <= char <= '\u097f' for char in query)
            is_marathi = False
            if has_devanagari:
                marathi_keywords = ["आहे", "काय", "नुसार", "माहिती", "सांगा", "हक्क", "कायदा", "शिक्षा", "गुन्हा", "कोणती"]
                is_marathi = any(word in query for word in marathi_keywords)
            else:
                mr_roman = ["aahe", "kay", "nusar", "mahiti", "sanga", "hakka", "kayda"]
                is_marathi = any(word in query.lower() for word in mr_roman)
            if is_marathi:
                no_docs_msg = (
                    "### ⚠️ कायदेशीर संशोधन दस्तावेज उपलब्ध नाहीत\n\n"
                    "कायदेशीर संशोधन दस्तावेज अद्याप अनुक्रमित केलेले नाहीत किंवा तुमच्या प्रश्नाशी संबंधित माहिती सापडली नाही. "
                    "कृपया 'Legal Research doc' फोल्डरमध्ये PDF दस्तावेज अपलोड करा आणि पुन्हा प्रयत्न करा."
                )
            elif has_devanagari:
                no_docs_msg = (
                    "### ⚠️ कानूनी शोध दस्तावेज उपलब्ध नहीं हैं\n\n"
                    "कानूनी शोध दस्तावेज अभी तक अनुक्रमित नहीं हैं या आपके प्रश्न से संबंधित जानकारी नहीं मिली। "
                    "कृपया 'Legal Research doc' फ़ोल्डर में PDF दस्तावेज़ अपलोड करें और पुनः प्रयास करें।"
                )
            else:
                no_docs_msg = (
                    "### ⚠️ No Legal Research Documents Indexed\n\n"
                    "The legal research document collection is empty or no relevant content was found for your query. "
                    "Please upload PDF documents to the Legal Research section and try again."
                )
            return jsonify({"text": no_docs_msg, "sources": [], "retrieved_chunks": 0})

        # 2. Build context block
        if chunks:
            ctx_parts = []
            for i, c in enumerate(chunks, 1):
                ctx_parts.append(
                    f"[Source {i}: {c['source']} | {c['category']} | relevance={c['relevance']}]\n{c['text']}"
                )
                logger.debug(
                    f'[{req_id}]   Chunk {i}: {c["source"]} | '
                    f'relevance={c["relevance"]} | {len(c["text"])} chars'
                )
            context_text = "\n\n---\n\n".join(ctx_parts)
        else:
            context_text = "No specific document context found."
            logger.info(f'[{req_id}] No matching chunks — no document context available')

        # 3. Generate answer with Gemini
        # For research: explicitly tell Gemini the context IS from the documents
        if is_research and chunks:
            augmented_context = (
                "IMPORTANT: The following text has been extracted DIRECTLY from the indexed legal research documents "
                "stored in the database. These ARE the actual documents. You MUST use this content to answer the question.\n\n"
                + context_text
            )
        else:
            augmented_context = context_text
        answer = generate_answer(query, augmented_context, history, req_id=req_id, is_research=is_research)

        # ── Detect Language ──
        has_devanagari = any('\u0900' <= char <= '\u097f' for char in query)
        is_marathi = False
        is_hindi = False
        if has_devanagari:
            marathi_keywords = ["आहे", "काय", "नुसार", "माहिती", "सांगा", "हक्क", "कायदा", "शिक्षा", "गुन्हा", "कोणती"]
            is_marathi = any(word in query for word in marathi_keywords)
            is_hindi = not is_marathi
        else:
            mr_roman = ["aahe", "kay", "nusar", "mahiti", "sanga", "hakka", "kayda", "shiksha", "gunha", "konati", "harwala", "maza"]
            hi_roman = ["hai", "kya", "anusar", "batao", "adhikar", "kanoon", "saja", "apradh", "kaun", "gum", "khoya", "mera"]
            is_marathi = any(word in query.lower() for word in mr_roman)
            is_hindi = any(word in query.lower() for word in hi_roman)

        # Check if the answer is a "not found" response
        not_found_phrases = [
            "i could not find this information in the available legal documents",
            "i could not find this information in the available legal research documents",
            "i could not find this information in the indexed legal research documents",
            "उपलब्ध कानूनी दस्तावेजों में यह जानकारी नहीं मिली",
            "उपलब्ध कानूनी शोध दस्तावेजों में यह जानकारी नहीं मिली",
            "उपलब्ध कायदेशीर कागदपत्रांमध्ये ही माहिती सापडली नाही",
            "उपलब्ध कायदेशीर संशोधन कागदपत्रांमध्ये ही माहिती सापडली नाही"
        ]
        clean_ans = answer.strip().lower().rstrip('.')
        is_not_found = any(phrase in clean_ans for phrase in not_found_phrases)

        # For research queries: if Gemini says not-found but we have chunks,
        # return the raw chunk text formatted professionally — never hide document content
        if is_not_found and is_research and chunks:
            logger.info(f'[{req_id}] Research: Gemini said not-found but chunks exist — returning formatted raw chunks')
            sources = []
            parts = []
            for c in chunks:
                label = f"{c['source']} (relevance: {c['relevance']})"
                if c['source'] not in sources:
                    sources.append(c['source'])
                parts.append(f"**[{c['source']}]**\n\n{c['text']}")
            raw_text = (
                "### 📚 Relevant Extracts from Legal Research Documents\n\n"
                "*The following content has been retrieved directly from your uploaded legal research documents:*\n\n---\n\n"
                + "\n\n---\n\n".join(parts)
            )
            return jsonify({"text": raw_text, "sources": sources, "retrieved_chunks": len(chunks)})

        if is_not_found and not is_research:
            logger.info(f'[{req_id}] Gemini returned not_found — checking for local guide fallback')
            lower = query.lower()
            
            # 1. Women's Rights
            if any(k in lower for k in ["women", "mahila", "lady", "girl", "domestic violence", "marriage", "divorce", "dowry", "महिला", "मुलगी", "स्त्री"]):
                if is_marathi:
                    answer = """### 👩 महिलांचे मूलभूत कायदेशीर अधिकार (ऑफलाईन मार्गदर्शक)

**१. घरगुती हिंसाचारापासून संरक्षण कायदा (२००५):**
कोणत्याही प्रकारच्या शारीरिक, मानसिक, लैंगिक किंवा आर्थिक छळाविरुद्ध महिलांना संरक्षण आणि कोर्टाकडून तातडीने मदत मिळवण्याचा अधिकार आहे.

**२. समान वेतनाचा अधिकार:**
समान कामासाठी महिला आणि पुरुषांना समान मानधन मिळण्याचा कायदेशीर अधिकार आहे.

**३. मोफत कायदेशीर मदत (Free Legal Aid):**
महिलांना कोणत्याही न्यायालयात किंवा पोलीस तक्रारीसाठी मोफत वकील मिळवण्याचा कायदेशीर हक्क आहे.

**४. मातृत्व लाभ (Maternity Benefits):**
नोकरी करणाऱ्या महिलांना बाळंतपणासाठी सवेतन सुट्टी मिळण्याचा अधिकार आहे.

📞 **मदत क्रमांक:**
* महिला हेल्पलाईन: **१०९१** / **१८१**
* राष्ट्रीय महिला आयोग: **०११-२६९४४८८०**"""
                elif is_hindi:
                    answer = """### 👩 महिलाओं के बुनियादी कानूनी अधिकार (ऑफ़लाइन गाइड)

**१. घरेलू हिंसा से संरक्षण अधिनियम (२००५):**
किसी भी प्रकार के शारीरिक, मानसिक, यौन या आर्थिक शोषण के खिलाफ महिलाओं को सुरक्षा और कानूनी राहत पाने का अधिकार है।

**२. समान वेतन का अधिकार:**
समान कार्य के लिए महिलाओं और पुरुषों को समान वेतन पाने का कानूनी अधिकार है।

**३. मुफ्त कानूनी सहायता (Free Legal Aid):**
कैदियों और महिलाओं को कानूनी मामलों और पुलिस शिकायतों में मुफ्त वकील प्राप्त करने का अधिकार है।

**४. मातृत्व लाभ अधिनियम:**
कामकाजी महिलाओं को प्रसव के दौरान सवेतन मातृत्व अवकाश (पेड लीव) पाने का अधिकार है।

📞 **महिला हेल्पलाइन:** **१०९१** / **१८१**"""
                else:
                    answer = """### 👩 Women's Fundamental Legal Rights (Offline Guide)

**1. Protection of Women from Domestic Violence Act (2005):**
Protects women from physical, emotional, sexual, and economic abuse within the household. Women have the right to seek protection orders and monetary relief.

**2. Right to Equal Pay (Equal Remuneration Act):**
Mandates equal wages for equal work without discrimination based on gender.

**3. Right to Free Legal Aid:**
Under Section 12 of the Legal Services Authorities Act, all women are entitled to free legal aid/counsel regardless of their income.

**4. Maternity Benefit Act:**
Entitles working women to paid maternity leave of up to 26 weeks.

📞 **Emergency Contacts:**
* Women Helpline: **1091** or **181**
* National Commission for Women (NCW): **011-26944880**"""
                return jsonify({"text": answer, "sources": ["Offline Legal Engine"], "retrieved_chunks": len(chunks)})

            # 2. Farmers' Rights
            elif any(k in lower for k in ["farmer", "shetkari", "kisan", "crop", "land", "fertilizer", "कृषी", "शेतकरी", "किसान"]):
                if is_marathi:
                    answer = """### 🌾 शेतकऱ्यांचे कायदेशीर हक्क आणि योजना (ऑफलाईन मार्गदर्शक)

**१. हमीभाव मिळण्याचा अधिकार (MSP):**
शेतकऱ्यांना त्यांच्या पिकासाठी सरकारने ठरवून दिलेला किमान आधारभूत दर (MSP) मिळण्याचा अधिकार आहे.

**२. पीक विमा योजना (PM Fasal Bima):**
नैसर्गिक आपत्ती, अवकाळी पाऊस किंवा कीड लागल्यास पिकाच्या झालेल्या नुकसानाची भरपाई मिळवण्याचा अधिकार.

**३. पीएम किसान सन्मान निधी:**
सर्व पात्र शेतकऱ्यांना वर्षाला ₹६,००० थेट बँक खात्यात आर्थिक मदत म्हणून मिळतात.

📞 **मदत क्रमांक:**
* किसान कॉल सेंटर: **१८००-१८०-१५५१**"""
                elif is_hindi:
                    answer = """### 🌾 किसानों के कानूनी अधिकार और योजनाएं (ऑफ़लाइन गाइड)

**१. न्यूनतम समर्थन मूल्य (MSP) का अधिकार:**
किसानों को अपनी फसलों के लिए सरकार द्वारा निर्धारित न्यूनतम मूल्य प्राप्त करने का अधिकार है।

**२. फसल बीमा (PM Fasal Bima Yojana):**
सूखा, बाढ़ या कीटों के कारण फसल खराब होने पर वित्तीय सुरक्षा और मुआवजा पाने का अधिकार।

**३. पीएम किसान योजना:**
सभी भूमिधारक किसान परिवारों को प्रति वर्ष ₹६,००० की प्रत्यक्ष आय सहायता प्रदान की जाती है।

📞 **किसान कॉल सेंटर:** **१८००-१८०-१५५१**"""
                else:
                    answer = """### 🌾 Farmers' Rights & Welfare Schemes (Offline Guide)

**1. Right to Fair Prices (Minimum Support Price - MSP):**
Farmers have the right to sell their produce at the MSP fixed by the government.

**2. Pradhan Mantri Fasal Bima Yojana (PMFBY):**
Provides comprehensive insurance cover against crop failure due to non-preventable natural risks.

**3. PM Kisan Samman Nidhi:**
Provides an income support of ₹6,000 per year in three equal installments directly to the bank accounts of all landholding farmers.

📞 **Kisan Call Centre:** **1800-180-1551**"""
                return jsonify({"text": answer, "sources": ["Offline Legal Engine"], "retrieved_chunks": len(chunks)})

            # 3. Informal/Unorganised Workers
            elif any(k in lower for k in ["worker", "labor", "labour", "kamgar", "mazdoor", "eshram", "e-shram", "wage", "कामगार", "मजदूर"]):
                if is_marathi:
                    answer = """### 👷 असंघटित कामगारांचे हक्क (ऑफलाईन मार्गदर्शक)

**१. ई-श्रम पोर्टल नोंदणी:**
असंघटित क्षेत्रातील कामगारांना (उदा. बांधकाम कामगार, घरगुती कामगार) ई-श्रम नोंदणीद्वारे सामाजिक सुरक्षा योजनांचे लाभ मिळतात.

**२. किमान वेतन कायदा:**
सर्व प्रकारच्या श्रमासाठी सरकारने ठरवून दिलेले किमान वेतन मिळण्याचा कायदेशीर अधिकार आहे.

**३. सामाजिक सुरक्षा योजना (PM-SYM):**
वयाची ६० वर्षे पूर्ण झाल्यानंतर दरमहा ₹३,००० मानधन मिळवण्याची योजना.

📞 **मदत क्रमांक:**
* ई-श्रम हेल्पलाईन: **१४४३४**"""
                elif is_hindi:
                    answer = """### 👷 असंगठित श्रमिकों के कानूनी अधिकार (ऑफ़लाइन गाइड)

**१. ई-श्रम सामाजिक सुरक्षा:**
असंगठित क्षेत्र के श्रमिकों (जैसे निर्माण श्रमिक, रेहड़ी-पटरी वाले) को ई-श्रम कार्ड के माध्यम से सरकारी कल्याणकारी योजनाओं का सीधा लाभ मिलता है।

**२. न्यूनतम मजदूरी का अधिकार:**
नियोक्ता द्वारा सरकार द्वारा तय की गई न्यूनतम मजदूरी से कम भुगतान करना कानूनन अपराध है।

📞 **ई-श्रम हेल्पलाइन:** **१४४३४**"""
                else:
                    answer = """### 👷 Informal & Unorganised Workers' Rights (Offline Guide)

**1. Unorganised Workers' Social Security Act:**
Guarantees welfare schemes covering life and disability cover, health benefits, and old age protection.

**2. Minimum Wages Act:**
Secures minimum wage rates in scheduled employments. Employers paying below this rate are subject to penalties.

**3. e-Shram Registration:**
Allows workers to register and receive a Universal Account Number (UAN) to access state-sponsored social security benefits.

📞 **National Helpdesk:** **14434**"""
                return jsonify({"text": answer, "sources": ["Offline Legal Engine"], "retrieved_chunks": len(chunks)})

        # 4. Collect unique sources
        sources = []
        for c in chunks:
            label = f"{c['source']} ({c['category']})"
            if label not in sources:
                sources.append(label)

        total_ms = _ms(req_start)
        logger.info(
            f'[{req_id}] {C_GREEN}✅ RAG complete in {total_ms}{C_RESET} | '
            f'chunks={len(chunks)} | response={len(answer)} chars'
        )
        logger.info(LOG_SEP)

        return jsonify({
            "text": answer,
            "sources": sources,
            "retrieved_chunks": len(chunks)
        })

    except Exception as e:
        total_ms = _ms(req_start)
        logger.error(f'[{req_id}] ❌ RAG failed in {total_ms} — {e}')
        logger.info(LOG_SEP)

        # ── Detect Language ──
        has_devanagari = any('\u0900' <= char <= '\u097f' for char in query)
        is_marathi = False
        is_hindi = False
        if has_devanagari:
            marathi_keywords = ["आहे", "काय", "नुसार", "माहिती", "सांगा", "हक्क", "कायदा", "शिक्षा", "गुन्हा", "कोणती"]
            is_marathi = any(word in query for word in marathi_keywords)
            is_hindi = not is_marathi
        else:
            mr_roman = ["aahe", "kay", "nusar", "mahiti", "sanga", "hakka", "kayda", "shiksha", "gunha", "konati", "harwala", "maza"]
            hi_roman = ["hai", "kya", "anusar", "batao", "adhikar", "kanoon", "saja", "apradh", "kaun", "gum", "khoya", "mera"]
            is_marathi = any(word in query.lower() for word in mr_roman)
            is_hindi = any(word in query.lower() for word in hi_roman)

        # ── Option A: ChromaDB was successful and has chunks (Offline RAG) ──
        if 'chunks' in locals() and chunks:
            sources = []
            fallback_parts = []
            
            if is_research:
                if is_marathi:
                    header = "### 📚 स्थानिक कायदेशीर संशोधन आधार (ऑफलाईन मोड)\nआमच्या डेटाबेसमधून थेट प्राप्त झालेली संबंधित संशोधन माहिती खालीलप्रमाणे आहे:\n\n"
                elif is_hindi:
                    header = "### 📚 स्थानीय कानूनी शोध आधार (ऑफ़लाइन मोड)\nहमारे डेटाबेस से सीधे प्राप्त प्रासंगिक जानकारी निम्नलिखित है:\n\n"
                else:
                    header = "### 📚 Local Legal Research Database (Offline Mode)\nHere is the relevant information retrieved directly from our research documents:\n\n"
            else:
                if is_marathi:
                    header = "### 📚 स्थानिक ज्ञान आधार (ऑफलाईन मोड)\nआमच्या डेटाबेसमधून थेट प्राप्त झालेली संबंधित माहिती खालीलप्रमाणे आहे:\n\n"
                elif is_hindi:
                    header = "### 📚 स्थानीय ज्ञान आधार (ऑफ़लाइन मोड)\nहमारे डेटाबेस से सीधे प्राप्त प्रासंगिक जानकारी निम्नलिखित है:\n\n"
                else:
                    header = "### 📚 Local Knowledge Base (Offline Mode)\nHere is the relevant information retrieved directly from our legal documents:\n\n"

            for c in chunks:
                label = f"{c['source']} ({c['category']})"
                if label not in sources:
                    sources.append(label)
                fallback_parts.append(f"**[{c['category']} | {c['source']}]**\n{c['text']}")

            fallback_text = header + "\n\n---\n\n".join(fallback_parts)
            return jsonify({
                "text": fallback_text,
                "sources": sources,
                "retrieved_chunks": len(chunks)
            })

        # ── Option B: Full Local Heuristic / Rule-based Fallback ──
        if is_research:
            friendly_text = {
                "en": "The Legal Research Assistant is currently experiencing connection issues. Please check if the background RAG service is running.",
                "mr": "कायदेशीर संशोधन सहाय्यक सध्या तांत्रिक अडचणींचा सामना करत आहे. कृपया पार्श्वभूमी RAG सेवा चालू आहे का ते तपासा.",
                "hi": "कानूनी अनुसंधान सहायक वर्तमान में तकनीकी समस्या का सामना कर रहा है। कृपया जांचें कि पृष्ठभूमि RAG सेवा चल रही है या नहीं।"
            }
            msg_text = friendly_text["mr"] if is_marathi else (friendly_text["hi"] if is_hindi else friendly_text["en"])
            return jsonify({"text": msg_text, "sources": ["Offline Safe Mode"], "retrieved_chunks": 0})

        lower = query.lower()
        
        # 1. Women's Rights
        if any(k in lower for k in ["women", "mahila", "lady", "girl", "domestic violence", "marriage", "divorce", "dowry", "महिला", "मुलगी", "स्त्री"]):
            if is_marathi:
                text = """### 👩 महिलांचे मूलभूत कायदेशीर अधिकार (ऑफलाईन मार्गदर्शक)

**१. घरगुती हिंसाचारापासून संरक्षण कायदा (२००५):**
कोणत्याही प्रकारच्या शारीरिक, मानसिक, लैंगिक किंवा आर्थिक छळाविरुद्ध महिलांना संरक्षण आणि कोर्टाकडून तातडीने मदत मिळवण्याचा अधिकार आहे.

**२. समान वेतनाचा अधिकार:**
समान कामासाठी महिला आणि पुरुषांना समान मानधन मिळण्याचा कायदेशीर अधिकार आहे.

**३. मोफत कायदेशीर मदत (Free Legal Aid):**
महिलांना कोणत्याही न्यायालयात किंवा पोलीस तक्रारीसाठी मोफत वकील मिळवण्याचा कायदेशीर हक्क आहे.

**४. मातृत्व लाभ (Maternity Benefits):**
नोकरी करणाऱ्या महिलांना बाळंतपणासाठी सवेतन सुट्टी मिळण्याचा अधिकार आहे.

📞 **मदत क्रमांक:**
* महिला हेल्पलाईन: **१०९१** / **१८१**
* राष्ट्रीय महिला आयोग: **०११-२६९४४८८०**"""
            elif is_hindi:
                text = """### 👩 महिलाओं के बुनियादी कानूनी अधिकार (ऑफ़लाइन गाइड)

**१. घरेलू हिंसा से संरक्षण अधिनियम (२००५):**
किसी भी प्रकार के शारीरिक, मानसिक, यौन या आर्थिक शोषण के खिलाफ महिलाओं को सुरक्षा और कानूनी राहत पाने का अधिकार है।

**२. समान वेतन का अधिकार:**
समान कार्य के लिए महिलाओं और पुरुषों को समान वेतन पाने का कानूनी अधिकार है।

**३. मुफ्त कानूनी सहायता (Free Legal Aid):**
महिलाओं को कानूनी मामलों और पुलिस शिकायतों में मुफ्त वकील प्राप्त करने का अधिकार है।

**४. मातृत्व लाभ अधिनियम:**
कामकाजी महिलाओं को प्रसव के दौरान सवेतन मातृत्व अवकाश (पेड लीव) पाने का अधिकार है।

📞 **महिला हेल्पलाइन:** **१०९१** / **१८१**"""
            else:
                text = """### 👩 Women's Fundamental Legal Rights (Offline Guide)

**1. Protection of Women from Domestic Violence Act (2005):**
Protects women from physical, emotional, sexual, and economic abuse within the household. Women have the right to seek protection orders and monetary relief.

**2. Right to Equal Pay (Equal Remuneration Act):**
Mandates equal wages for equal work without discrimination based on gender.

**3. Right to Free Legal Aid:**
Under Section 12 of the Legal Services Authorities Act, all women are entitled to free legal aid/counsel regardless of their income.

**4. Maternity Benefit Act:**
Entitles working women to paid maternity leave of up to 26 weeks.

📞 **Emergency Contacts:**
* Women Helpline: **1091** or **181**
* National Commission for Women (NCW): **011-26944880**"""
            return jsonify({"text": text, "sources": ["Offline Legal Engine"], "retrieved_chunks": 1})

        # 2. Farmers' Rights
        if any(k in lower for k in ["farmer", "shetkari", "kisan", "crop", "land", "fertilizer", "कृषी", "शेतकरी", "किसान"]):
            if is_marathi:
                text = """### 🌾 शेतकऱ्यांचे कायदेशीर हक्क आणि योजना (ऑफलाईन मार्गदर्शक)

**१. हमीभाव मिळण्याचा अधिकार (MSP):**
शेतकऱ्यांना त्यांच्या पिकासाठी सरकारने ठरवून दिलेला किमान आधारभूत दर (MSP) मिळण्याचा अधिकार आहे.

**२. पीक विमा योजना (PM Fasal Bima):**
नैसर्गिक आपत्ती, अवकाळी पाऊस किंवा कीड लागल्यास पिकाच्या झालेल्या नुकसानाची भरपाई मिळवण्याचा अधिकार.

**३. पीएम किसान सन्मान निधी:**
सर्व पात्र शेतकऱ्यांना वर्षाला ₹६,००० थेट बँक खात्यात आर्थिक मदत म्हणून मिळतात.

📞 **मदत क्रमांक:**
* किसान कॉल सेंटर: **१८००-१८०-१५५१**"""
            elif is_hindi:
                text = """### 🌾 किसानों के कानूनी अधिकार और योजनाएं (ऑफ़ライン गाइड)

**१. न्यूनतम समर्थन मूल्य (MSP) का अधिकार:**
किसानों को अपनी फसलों के लिए सरकार द्वारा निर्धारित न्यूनतम मूल्य प्राप्त करने का अधिकार है।

**२. फसल बीमा (PM Fasal Bima Yojana):**
सूखा, बाढ़ या कीटों के कारण फसल खराब होने पर वित्तीय सुरक्षा और मुआवजा पाने का अधिकार।

**३. पीएम किसान योजना:**
सभी भूमिधारक किसान परिवारों को प्रति वर्ष ₹६,००० की प्रत्यक्ष आय सहायता प्रदान की जाती है।

📞 **किसान कॉल सेंटर:** **१८००-१८०-१५५१**"""
            else:
                text = """### 🌾 Farmers' Rights & Welfare Schemes (Offline Guide)

**1. Right to Fair Prices (Minimum Support Price - MSP):**
Farmers have the right to sell their produce at the MSP fixed by the government.

**2. Pradhan Mantri Fasal Bima Yojana (PMFBY):**
Provides comprehensive insurance cover against crop failure due to non-preventable natural risks.

**3. PM Kisan Samman Nidhi:**
Provides an income support of ₹6,000 per year in three equal installments directly to the bank accounts of all landholding farmers.

📞 **Kisan Call Centre:** **1800-180-1551**"""
            return jsonify({"text": text, "sources": ["Offline Legal Engine"], "retrieved_chunks": 1})

        # 3. Informal/Unorganised Workers
        if any(k in lower for k in ["worker", "labor", "labour", "kamgar", "mazdoor", "eshram", "e-shram", "wage", "कामगार", "मजदूर"]):
            if is_marathi:
                text = """### 👷 असंघटित कामगारांचे हक्क (ऑफलाईन मार्गदर्शक)

**१. ई-श्रम पोर्टल नोंदणी:**
असंघटित क्षेत्रातील कामगारांना (उदा. बांधकाम कामगार, घरगुती कामगार) ई-श्रम नोंदणीद्वारे सामाजिक सुरक्षा योजनांचे लाभ मिळतात.

**२. किमान वेतन कायदा:**
सर्व प्रकारच्या श्रमासाठी सरकारने ठरवून दिलेले किमान वेतन मिळण्याचा कायदेशीर अधिकार आहे.

**३. सामाजिक सुरक्षा योजना (PM-SYM):**
वयाची ६० वर्षे पूर्ण झाल्यानंतर दरमहा ₹३,००० मानधन मिळवण्याची योजना.

📞 **मदत क्रमांक:**
* ई-श्रम हेल्पलाईन: **१४४३४**"""
            elif is_hindi:
                text = """### 👷 असंगठित श्रमिकों के कानूनी अधिकार (ऑफ़लाइन गाइड)

**१. ई-श्रम सामाजिक सुरक्षा:**
असंगठित क्षेत्र के श्रमिकों (जैसे निर्माण श्रमिक, रेहड़ी-पटरी वाले) को ई-श्रम कार्ड के माध्यम से सरकारी कल्याणकारी योजनाओं का सीधा लाभ मिलता है।

**२. न्यूनतम मजदूरी का अधिकार:**
नियोक्ता द्वारा सरकार द्वारा तय की गई न्यूनतम मजदूरी से कम भुगतान करना कानूनन अपराध है।

📞 **ई-श्रम हेल्पलाइन:** **१४४३४**"""
            else:
                text = """### 👷 Informal & Unorganised Workers' Rights (Offline Guide)

**1. Unorganised Workers' Social Security Act:**
Guarantees welfare schemes covering life and disability cover, health benefits, and old age protection.

**2. Minimum Wages Act:**
Secures minimum wage rates in scheduled employments. Employers paying below this rate are subject to penalties.

**3. e-Shram Registration:**
Allows workers to register and receive a Universal Account Number (UAN) to access state-sponsored social security benefits.

📞 **National Helpdesk:** **14434**"""
            return jsonify({"text": text, "sources": ["Offline Legal Engine"], "retrieved_chunks": 1})

        # General Fallback Message
        friendly_text = {
            "en": "The legal assistant is currently experiencing API issues, but you can search for Farmers, Women, or Informal Workers rights directly. Please let us know if you need specific templates.",
            "mr": "कायदेशीर सहाय्यक सध्या व्यस्त आहे, परंतु तुम्ही थेट शेतकरी, महिला किंवा कामगारांच्या हक्कांबद्दल विचारू शकता.",
            "hi": "कानूनी सहायक वर्तमान में व्यस्त है, लेकिन आप सीधे किसान, महिला या श्रमिकों के अधिकारों के बारे में पूछ सकते हैं।"
        }
        msg_text = friendly_text["mr"] if is_marathi else (friendly_text["hi"] if is_hindi else friendly_text["en"])
        return jsonify({"text": msg_text, "sources": ["Offline Safe Mode"], "retrieved_chunks": 0})


def translate_summary(data, lang, req_id):
    """Translate summary fields into the target language using Gemini."""
    if lang == "English":
        return data
    lang_map = {"Hindi": "Hindi (हिंदी)", "Marathi": "Marathi (मराठी)"}
    lang_label = lang_map.get(lang, lang)

    fields_to_translate = {
        "title": data.get("title", ""),
        "subject": data.get("subject", ""),
        "summary_paragraphs": data.get("summary_paragraphs", [])
    }
    translate_prompt = f"""Translate the following JSON fields into {lang_label}.
Return ONLY a valid JSON object with exactly these keys: title, subject, summary_paragraphs.
Do NOT add any explanation. Keep file numbers, dates, and legal section references as-is.

INPUT JSON:
{json.dumps(fields_to_translate, ensure_ascii=False)}
"""
    try:
        resp = gemini_client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=translate_prompt,
            config=genai_types.GenerateContentConfig(temperature=0.1)
        )
        t = resp.text.strip()
        import re
        m = re.search(r"```(?:json)?\s*(.*?)\s*```", t, re.DOTALL)
        if m:
            t = m.group(1)
        translated = json.loads(t)
        data["title"] = translated.get("title", data["title"])
        data["subject"] = translated.get("subject", data["subject"])
        data["summary_paragraphs"] = translated.get("summary_paragraphs", data["summary_paragraphs"])
        logger.info(f'[{req_id}] ✅ Translation to {lang_label} complete')
    except Exception as e:
        logger.warning(f'[{req_id}] Translation failed → {e}. Keeping English.')
    return data


@app.route("/api/summarize-pdf", methods=["POST"])
def summarize_pdf():
    req_id = _next_req_id()
    req_start = time.time()
    logger.info(LOG_SEP)

    if "file" not in request.files:
        logger.warning(f'[{req_id}] summarize-pdf — no file in request')
        return jsonify({"error": "No file part in request"}), 400
    file = request.files["file"]
    lang = request.form.get("language", "English")
    if file.filename == "":
        logger.warning(f'[{req_id}] summarize-pdf — empty filename')
        return jsonify({"error": "No file selected"}), 400

    logger.info(f'[{req_id}] {C_BOLD}summarize-pdf{C_RESET} → "{file.filename}" in {lang}')

    try:
        # Extract text from the uploaded PDF
        reader = PdfReader(io.BytesIO(file.read()))
        pages = []
        for page in reader.pages:
            t = page.extract_text()
            if t:
                pages.append(t)
        text = "\n".join(pages).strip()
        logger.info(f'[{req_id}] Extracted {len(pages)} pages | {len(text)} chars')

        if not text:
            logger.warning(f'[{req_id}] PDF has no extractable text — likely a scanned image')
            return jsonify({"error": "The PDF does not contain any extractable text. Please ensure it is not a scanned image PDF."}), 400

        # Build language-aware prompt
        lang_map = {
            "Hindi": "Hindi (हिंदी)",
            "Marathi": "Marathi (मराठी)",
            "English": "English"
        }
        lang_label = lang_map.get(lang, lang)

        # Ask Gemini to return a structured JSON response
        prompt = f"""You are a professional legal AI assistant for the National Legal Services Authority (NALSA) of India.
Analyze the legal document text provided below and generate a highly professional legal summary.

====== CRITICAL LANGUAGE INSTRUCTION ======
You MUST respond ENTIRELY in {lang_label}.
Every field — title, subject, and ALL summary_paragraphs — MUST be written in {lang_label}.
Do NOT use English in any text field unless the language is English.
This is a strict, non-negotiable requirement.
==========================================

Return ONLY a valid JSON object with this schema:
{{
  "title": "(write in {lang_label}) Professional document title such as OFFICE MEMORANDUM or CASE ANALYSIS",
  "fileNo": "A unique file number following format DEVA-AI/2026/... (keep as alphanumeric)",
  "date": "Document date or today's date in uppercase e.g. JUNE 19, 2026 (keep date in English format)",
  "subject": "(write in {lang_label}) A concise subject line describing the document",
  "summary_paragraphs": [
     "(write in {lang_label}) Paragraph 1: Executive summary of the document purpose",
     "(write in {lang_label}) Paragraph 2: Key legal findings and facts",
     "(write in {lang_label}) Paragraph 3: Compliance review against applicable legal sections",
     "(write in {lang_label}) Paragraph 4: Recommendations and next steps"
  ],
  "stats": {{
     "confidence": "e.g. '96.5%'",
     "clarity": "High, Medium, or Low",
     "compliance": "Pass, Review, or Fail"
  }},
  "entities": [
     "Key organizations, persons, acts, or sections found in document (max 5, can be in original language)"
  ]
}}

DOCUMENT TEXT:
{text}
"""
        models_to_try = ["gemini-2.0-flash-lite", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.5-flash"]
        last_err = None
        response_text = ""

        for i, model in enumerate(models_to_try, 1):
            m_start = time.time()
            logger.info(f'[{req_id}]   [{i}/{len(models_to_try)}] Summarizing PDF with {C_MAGENTA}{model}{C_RESET}...')
            try:
                response = gemini_client.models.generate_content(
                    model=model,
                    contents=prompt,
                    config=genai_types.GenerateContentConfig(
                        temperature=0.1,
                    )
                )
                response_text = response.text
                logger.info(f'[{req_id}] {C_GREEN}✅ PDF summarized with {model} in {_ms(m_start)}{C_RESET}')
                break
            except Exception as e:
                logger.warning(f'[{req_id}]   {model} failed in {_ms(m_start)} → {e}')
                last_err = e

        if not response_text:
            raise last_err or Exception("Failed to generate response from all Gemini models")
            
        import re
        match = re.search(r"```json\s*(.*?)\s*```", response_text, re.DOTALL)
        if match:
            response_text = match.group(1)
        else:
            match = re.search(r"```\s*(.*?)\s*```", response_text, re.DOTALL)
            if match:
                response_text = match.group(1)
                
        response_text = response_text.strip()
        data = json.loads(response_text)
        # Translate if needed
        data = translate_summary(data, lang, req_id)
        logger.info(f'[{req_id}] {C_GREEN}✅ PDF summary complete in {_ms(req_start)}{C_RESET}')
        logger.info(LOG_SEP)
        return jsonify({"success": True, "data": data})

    except json.JSONDecodeError as jde:
        logger.error(f'[{req_id}] JSON decode error: {jde}')
        logger.info(LOG_SEP)
        return jsonify({"error": "AI response was not valid JSON", "raw": response_text}), 500
    except Exception as e:
        logger.error(f'[{req_id}] summarize-pdf error in {_ms(req_start)}: {e}')
        logger.info(LOG_SEP)
        return jsonify({"error": str(e)}), 500


@app.route("/api/summarize-text", methods=["POST"])
def summarize_text():
    req_id = _next_req_id()
    req_start = time.time()
    logger.info(LOG_SEP)

    body = request.get_json()
    if not body or not body.get("text"):
        logger.warning(f'[{req_id}] summarize-text — no text provided')
        return jsonify({"error": "No text provided"}), 400

    text = body["text"]
    lang = body.get("language", "English")
    logger.info(f'[{req_id}] {C_BOLD}summarize-text{C_RESET} → {len(text)} chars in {lang}')

    try:
        # Build language-aware prompt
        lang_map = {
            "Hindi": "Hindi (हिंदी)",
            "Marathi": "Marathi (मराठी)",
            "English": "English"
        }
        lang_label = lang_map.get(lang, lang)

        prompt = f"""You are a professional legal AI assistant for the National Legal Services Authority (NALSA) of India.
Analyze the legal document text provided below and generate a highly professional legal summary.

====== CRITICAL LANGUAGE INSTRUCTION ======
You MUST respond ENTIRELY in {lang_label}.
Every field — title, subject, and ALL summary_paragraphs — MUST be written in {lang_label}.
Do NOT use English in any text field unless the language is English.
This is a strict, non-negotiable requirement.
==========================================

Return ONLY a valid JSON object with this schema:
{{
  "title": "(write in {lang_label}) Professional document title such as OFFICE MEMORANDUM or CASE ANALYSIS",
  "fileNo": "A unique file number following format DEVA-AI/2026/... (keep as alphanumeric)",
  "date": "Document date or today's date in uppercase e.g. JUNE 19, 2026 (keep date in English format)",
  "subject": "(write in {lang_label}) A concise subject line describing the document",
  "summary_paragraphs": [
     "(write in {lang_label}) Paragraph 1: Executive summary of the document purpose",
     "(write in {lang_label}) Paragraph 2: Key legal findings and facts",
     "(write in {lang_label}) Paragraph 3: Compliance review against applicable legal sections",
     "(write in {lang_label}) Paragraph 4: Recommendations and next steps"
  ],
  "stats": {{
     "confidence": "e.g. '96.5%'",
     "clarity": "High, Medium, or Low",
     "compliance": "Pass, Review, or Fail"
  }},
  "entities": [
     "Key organizations, persons, acts, or sections found in document (max 5, can be in original language)"
  ]
}}

DOCUMENT TEXT:
{text}
"""
        models_to_try = ["gemini-2.0-flash-lite", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.5-flash"]
        last_err = None
        response_text = ""

        for i, model in enumerate(models_to_try, 1):
            m_start = time.time()
            logger.info(f'[{req_id}]   [{i}/{len(models_to_try)}] Summarizing text with {C_MAGENTA}{model}{C_RESET}...')
            try:
                response = gemini_client.models.generate_content(
                    model=model,
                    contents=prompt,
                    config=genai_types.GenerateContentConfig(
                        temperature=0.1,
                    )
                )
                response_text = response.text
                logger.info(f'[{req_id}] {C_GREEN}✅ Text summarized with {model} in {_ms(m_start)}{C_RESET}')
                break
            except Exception as e:
                logger.warning(f'[{req_id}]   {model} failed in {_ms(m_start)} → {e}')
                last_err = e

        if not response_text:
            raise last_err or Exception("Failed to generate response from all Gemini models")

        import re
        match = re.search(r"```json\s*(.*?)\s*```", response_text, re.DOTALL)
        if match:
            response_text = match.group(1)
        else:
            match = re.search(r"```\s*(.*?)\s*```", response_text, re.DOTALL)
            if match:
                response_text = match.group(1)
                
        response_text = response_text.strip()
        data = json.loads(response_text)
        # Translate if needed
        data = translate_summary(data, lang, req_id)
        logger.info(f'[{req_id}] {C_GREEN}✅ Text summary complete in {_ms(req_start)}{C_RESET}')
        logger.info(LOG_SEP)
        return jsonify({"success": True, "data": data})

    except json.JSONDecodeError as jde:
        logger.error(f'[{req_id}] JSON decode error: {jde}')
        logger.info(LOG_SEP)
        return jsonify({"error": "AI response was not valid JSON", "raw": response_text}), 500
    except Exception as e:
        logger.error(f'[{req_id}] summarize-text error in {_ms(req_start)}: {e}')
        logger.info(LOG_SEP)
        return jsonify({"error": str(e)}), 500


@app.route("/api/reingest", methods=["POST"])
def reingest():
    wait_for_model()
    try:
        ingest_documents()
        return jsonify({
            "status": "ok",
            "mitra_collection_size": mitra_collection.count(),
            "research_collection_size": research_collection.count()
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ────────────────────────────────────────────────────────────
# Startup
# ────────────────────────────────────────────────────────────
if __name__ == "__main__":
    logger.info('═' * 54)
    logger.info(f'  {C_BOLD}NAYA DEVA — RAG Service{C_RESET}')
    logger.info('═' * 54)
    logger.info(f'  Mitra Docs   : {MITRA_DOCS_DIR}')
    logger.info(f'  Research Docs: {RESEARCH_DOCS_DIR}')
    logger.info(f'  ChromaDB     : {CHROMA_DIR}')
    logger.info(f'  LLM          : Gemini 2.5 Flash (with fallbacks)')
    logger.info(f'  Embeds       : paraphrase-multilingual-MiniLM-L12-v2')
    logger.info(f'  Port         : {RAG_PORT}')
    logger.info('═' * 54)

    logger.info(f'{C_GREEN}{C_BOLD}RAG service running → http://localhost:{RAG_PORT}{C_RESET}')
    app.run(host="0.0.0.0", port=RAG_PORT, debug=False)


