"""
Legal DEVA — RAG Service
========================
- Embeddings: SentenceTransformers (local, fast, multilingual)
- Vector Store: ChromaDB (persistent)
- Generation: Gemini 2.5 Flash via google-genai SDK
- Languages: Auto-detects Marathi / Hindi / English

Run: python backend/rag_service.py
"""

import os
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
    "AQ.Ab8RN6IjFjbW-6nLUq78GihNU250E_Ma6T7r7Uc0Av1GDn2kNQ"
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

# ────────────────────────────────────────────────────────────
# Gemini generation client
# ────────────────────────────────────────────────────────────
gemini_client = google_genai.Client(api_key=GEMINI_API_KEY)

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


def generate_answer(query: str, context_text: str, history: list, req_id: str = 'RAG-???') -> str:
    """Call Gemini to generate an answer using RAG context with fallback support."""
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
        "gemini-3.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.5-flash",
    ]

    logger.info(f'[{req_id}] Gemini generation → {len(models_to_try)} model(s) to try | history: {len(history or [])} turns')

    last_err = None
    for i, model_name in enumerate(models_to_try, 1):
        gen_start = time.time()
        logger.info(f'[{req_id}]   [{i}/{len(models_to_try)}] Trying {C_MAGENTA}{model_name}{C_RESET}...')
        try:
            response = gemini_client.models.generate_content(
                model=model_name,
                contents=contents,
                config=genai_types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.3,
                    max_output_tokens=2048,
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

    logger.info(LOG_SEP)
    logger.info(
        f'[{req_id}] {C_BOLD}New RAG request{C_RESET} | '
        f'query: {len(query)} chars | history: {len(history)} msgs | research: {is_research}'
    )
    query_suffix = "…" if len(query) > 80 else ""
    logger.info(f'[{req_id}] Query: "{query[:80]}{query_suffix}"')

    try:
        # 1. Retrieve relevant chunks
        chunks = retrieve(query, n=5, req_id=req_id, is_research=is_research)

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
            context_text = "No specific document context found. Answer from general legal knowledge."
            logger.info(f'[{req_id}] No matching chunks — using general knowledge mode')

        # 3. Generate answer with Gemini
        answer = generate_answer(query, context_text, history, req_id=req_id)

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
            "उपलब्ध कानूनी दस्तावेजों में यह जानकारी नहीं मिली",
            "उपलब्ध कायदेशीर कागदपत्रांमध्ये ही माहिती सापडली नाही"
        ]
        clean_ans = answer.strip().lower().rstrip('.')
        is_not_found = any(phrase in clean_ans for phrase in not_found_phrases)

        if is_not_found:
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


@app.route("/api/summarize-pdf", methods=["POST"])
def summarize_pdf():
    req_id = _next_req_id()
    req_start = time.time()
    logger.info(LOG_SEP)

    if "file" not in request.files:
        logger.warning(f'[{req_id}] summarize-pdf — no file in request')
        return jsonify({"error": "No file part in request"}), 400
    file = request.files["file"]
    if file.filename == "":
        logger.warning(f'[{req_id}] summarize-pdf — empty filename')
        return jsonify({"error": "No file selected"}), 400

    logger.info(f'[{req_id}] {C_BOLD}summarize-pdf{C_RESET} → "{file.filename}"')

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

        # Ask Gemini to return a structured JSON response
        prompt = f"""You are a professional legal AI assistant for the National Legal Services Authority (NALSA) of India. 
Analyze the legal document text provided below and generate a highly professional legal summary.
You must return your response in JSON format matching the following schema:
{{
  "title": "A professional document title, e.g. OFFICE MEMORANDUM, CASE ANALYSIS, or APPELLATE REVIEW",
  "fileNo": "A generated file number based on the document if available, or a new unique one following the format DEVA-AI/2026/...",
  "date": "The date of the document or today's date in uppercase, e.g. JUNE 19, 2026",
  "subject": "A concise subject line for the document",
  "summary_paragraphs": [
     "Paragraph 1: Executive Summary - Concise statement of the document purpose and summary.",
     "Paragraph 2: Key Adjudication Findings - Key legal issues, facts, or findings.",
     "Paragraph 3: Compliance & Statutory Review - Check against applicable sections (e.g., Section 42-B, Section 14-A, etc.).",
     "Paragraph 4: Recommendations & Directives - Directives for administrative action or next steps."
  ],
  "stats": {{
     "confidence": "A percentage representing confidence of parsing/summarization, e.g. '96.5%'",
     "clarity": "One of 'High', 'Medium', or 'Low'",
     "compliance": "One of 'Pass', 'Review', or 'Fail'"
  }},
  "entities": [
     "List of key organizations, persons, acts, or sections found in the document, max 5"
  ]
}}

DOCUMENT TEXT:
{text}
"""
        models_to_try = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest", "gemini-flash-lite-latest"]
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
                        response_mime_type="application/json",
                        temperature=0.3,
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
    logger.info(f'[{req_id}] {C_BOLD}summarize-text{C_RESET} → {len(text)} chars')

    try:
        prompt = f"""You are a professional legal AI assistant for the National Legal Services Authority (NALSA) of India. 
Analyze the legal document text provided below and generate a highly professional legal summary.
You must return your response in JSON format matching the following schema:
{{
  "title": "A professional document title, e.g. OFFICE MEMORANDUM, CASE ANALYSIS, or APPELLATE REVIEW",
  "fileNo": "A generated file number based on the document if available, or a new unique one following the format DEVA-AI/2026/...",
  "date": "The date of the document or today's date in uppercase, e.g. JUNE 19, 2026",
  "subject": "A concise subject line for the document",
  "summary_paragraphs": [
     "Paragraph 1: Executive Summary - Concise statement of the document purpose and summary.",
     "Paragraph 2: Key Adjudication Findings - Key legal issues, facts, or findings.",
     "Paragraph 3: Compliance & Statutory Review - Check against applicable sections (e.g., Section 42-B, Section 14-A, etc.).",
     "Paragraph 4: Recommendations & Directives - Directives for administrative action or next steps."
  ],
  "stats": {{
     "confidence": "A percentage representing confidence of parsing/summarization, e.g. '96.5%'",
     "clarity": "One of 'High', 'Medium', or 'Low'",
     "compliance": "One of 'Pass', 'Review', or 'Fail'"
  }},
  "entities": [
     "List of key organizations, persons, acts, or sections found in the document, max 5"
  ]
}}

DOCUMENT TEXT:
{text}
"""
        models_to_try = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest", "gemini-flash-lite-latest"]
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
                        response_mime_type="application/json",
                        temperature=0.3,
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
    logger.info(f'  {C_BOLD}Legal DEVA — RAG Service{C_RESET}')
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
