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
    "AQ.Ab8RN6JkVHqPk56c1XaOSV-yL8S19j-kt6mBrMxuGfPWwQ2cyg"
)

DOCS_DIR = Path.home() / "Documents" / "ecourt documents"
CHROMA_DIR = _BACKEND_DIR / "chroma_db"
COLLECTION_NAME = "legal_deva_docs"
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
# Embedding model (multilingual, runs locally)
# ────────────────────────────────────────────────────────────
logger.info(f'{C_MAGENTA}Loading multilingual embedding model (paraphrase-multilingual-MiniLM-L12-v2)...{C_RESET}')
_embed_start = time.time()
embedding_fn = SentenceTransformerEmbeddingFunction(
    model_name="paraphrase-multilingual-MiniLM-L12-v2"   # supports Marathi, Hindi, English
)
logger.info(f'{C_GREEN}✅ Embedding model loaded in {_ms(_embed_start)}{C_RESET}')

# ────────────────────────────────────────────────────────────
# ChromaDB persistent store
# ────────────────────────────────────────────────────────────
chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
collection = chroma_client.get_or_create_collection(
    name=COLLECTION_NAME,
    embedding_function=embedding_fn,
    metadata={"hnsw:space": "cosine"}
)

# ────────────────────────────────────────────────────────────
# Gemini generation client
# ────────────────────────────────────────────────────────────
gemini_client = google_genai.Client(api_key=GEMINI_API_KEY)

SYSTEM_INSTRUCTION = """You are MITRA, a multilingual expert AI Legal Assistant for the Legal DEVA portal 
(a Government of India initiative). You answer questions using the official legal document context provided.

**CRITICAL LANGUAGE RULE — FOLLOW EXACTLY:**
- Detect the language of the user's question automatically.
- If the question is in **MARATHI** → reply ENTIRELY in natural, fluent Marathi (Devanagari script).
- If the question is in **HINDI** → reply ENTIRELY in natural, fluent Hindi (Devanagari script).
- If the question is in **ENGLISH** → reply entirely in English.
- Do NOT switch languages mid-answer. Match the user's exact language.
- Legal act names may be kept in English even in Marathi/Hindi answers (e.g., "Dowry Prohibition Act").

**ANSWER RULES:**
- Use the CONTEXT from official documents to answer accurately.
- Cite the document name/act when relevant (e.g., "Domestic Violence Act 2005 नुसार...").
- If context is insufficient, use your general legal knowledge but mention it.
- If the user query is about a stolen/lost device or property (e.g. mobile phone, laptop, vehicle etc.) and they are asking how to report it or file a complaint, you MUST include a clean, copy-pasteable, fill-in-the-blank formal First Information Report (FIR) or Police Complaint Application Template in the matching language (English/Hindi/Marathi). Include fields for: Date, Location of Theft, Applicant details, Device brand/model/IMEI (for phones), and a placeholder for Signature.
- Format answers with bullet points and bold headings where helpful.
- Be helpful, empathetic, clear, and professional."""


def generate_answer(query: str, context_text: str, history: list, req_id: str = 'RAG-???') -> str:
    """Call Gemini to generate an answer using RAG context with fallback support."""
    prompt = f"""You are MITRA, a multilingual expert AI Legal Assistant for the Legal DEVA portal.
Analyze the language of the USER QUESTION below.
Note: The user question might be written in Devanagari script OR it might be Romanized (transliterated using English/Latin letters, e.g., "hunda pratibandh kayda kay ahhe" or "hunda bandi kayda kay ahhe" is Marathi; "dahej pratha kya hai" is Hindi).

LANGUAGE RULES:
1. If the user question is in Marathi (either written in Devanagari script or Romanized script using Latin letters), you MUST reply ENTIRELY in natural, fluent Marathi (Devanagari script, e.g., हुंडा प्रतिबंधक कायदा...).
2. If the user question is in Hindi (either written in Devanagari script or Romanized script using Latin letters), you MUST reply ENTIRELY in natural, fluent Hindi (Devanagari script, e.g., दहेज निषेध अधिनियम...).
3. If the user question is in English, reply in English.
4. Ensure the entire response is written in the matching language specified in the rules above. Do not mix languages or default to English just because the context is in English.

LOST/STOLEN PROPERTY RULE:
- If the user is asking about a stolen/lost device or property (like a mobile phone, laptop, car, etc.) and wishes to file a report, you MUST include a clean, copy-pasteable, fill-in-the-blank formal First Information Report (FIR) or Police Complaint Application Template in the matching language (English/Hindi/Marathi). Include slots for applicant name, phone/IMEI details, location of occurrence, time, and signature.

---
CONTEXT FROM OFFICIAL LEGAL DOCUMENTS:
{context_text}

---
USER QUESTION: {query}

Please answer the user question using the provided context. If the context does not contain the answer, use your general legal knowledge to answer, keeping the response in the correct language as per the LANGUAGE RULES."""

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
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-flash-latest",
        "gemini-flash-lite-latest",
        "gemini-pro-latest"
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


def ingest_documents():
    if not DOCS_DIR.exists():
        logger.error(f'Documents dir not found: {DOCS_DIR}')
        return

    pdf_files = list(DOCS_DIR.rglob("*.pdf"))
    logger.info(f'Found {C_BOLD}{len(pdf_files)}{C_RESET} PDFs in "{DOCS_DIR}"')

    ingest_start = time.time()
    total_new = 0
    for pdf_path in pdf_files:
        category = pdf_path.parent.name
        logger.info(f'  📄 {pdf_path.name}  [{category}]')

        text = extract_text_from_pdf(pdf_path)
        if not text:
            logger.warning(f'     SKIP — no extractable text in {pdf_path.name}')
            continue

        chunks = chunk_text(text)
        ids, docs, metas = [], [], []

        for i, chunk in enumerate(chunks):
            cid = chunk_doc_id(pdf_path, i)
            existing = collection.get(ids=[cid])
            if existing["ids"]:
                continue
            ids.append(cid)
            docs.append(chunk)
            metas.append({"source": pdf_path.name, "category": category, "chunk_index": i})

        if ids:
            for b in range(0, len(ids), 50):
                collection.add(
                    ids=ids[b:b+50],
                    documents=docs[b:b+50],
                    metadatas=metas[b:b+50]
                )
            total_new += len(ids)
            logger.info(f'     {C_GREEN}+{len(ids)} chunks added{C_RESET}')
        else:
            logger.debug(f'     already indexed — skipping')

    logger.info(
        f'{C_GREEN}✅ Ingestion done in {_ms(ingest_start)}{C_RESET} | '
        f'new chunks: {C_BOLD}{total_new}{C_RESET} | '
        f'total in DB: {C_BOLD}{collection.count()}{C_RESET}'
    )


# ────────────────────────────────────────────────────────────
# RAG retrieval
# ────────────────────────────────────────────────────────────

def retrieve(query: str, n: int = 5, req_id: str = 'RAG-???') -> list:
    count = collection.count()
    if count == 0:
        logger.warning(f'[{req_id}] ChromaDB collection is empty — no retrieval possible')
        return []
    retr_start = time.time()
    results = collection.query(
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
CORS(app, origins=[
    "http://localhost:5173", "http://localhost:5174",
    "http://localhost:5175", "http://localhost:5176",
    "http://localhost:3001"
])


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "collection_size": collection.count(),
        "docs_dir": str(DOCS_DIR)
    })


@app.route("/api/rag-chat", methods=["POST"])
def rag_chat():
    req_id = _next_req_id()
    req_start = time.time()

    data = request.get_json()
    if not data or not data.get("message"):
        logger.warning(f'[{req_id}] Rejected — missing message field')
        return jsonify({"error": "message is required"}), 400

    query = data["message"]
    history = data.get("history", [])

    logger.info(LOG_SEP)
    logger.info(
        f'[{req_id}] {C_BOLD}New RAG request{C_RESET} | '
        f'query: {len(query)} chars | history: {len(history)} msgs'
    )
    query_suffix = "…" if len(query) > 80 else ""
    logger.info(f'[{req_id}] Query: "{query[:80]}{query_suffix}"')

    try:
        # 1. Retrieve relevant chunks
        chunks = retrieve(query, n=5, req_id=req_id)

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

        friendly_text = {
            "en": "The legal assistant is currently experiencing high demand or API connectivity issues. Please try again in a few seconds.",
            "mr": "कायदेशीर सहाय्यक सध्या व्यस्त आहे किंवा संपर्क साधण्यात अडचण येत आहे. कृपया काही सेकंदांनंतर पुन्हा प्रयत्न करा.",
            "hi": "कानूनी सहायक वर्तमान में व्यस्त है या कनेक्शन में समस्या आ रही है। कृपया कुछ सेकंड बाद पुनः प्रयास करें।"
        }
        has_devanagari = any('\u0900' <= char <= '\u097f' for char in query)
        if has_devanagari:
            marathi_keywords = ["आहे", "काय", "नुसार", "माहिती", "सांगा", "हक्क", "कायदा", "शिक्षा", "गुन्हा", "कोणती"]
            is_marathi = any(word in query for word in marathi_keywords)
            msg_text = friendly_text["mr"] if is_marathi else friendly_text["hi"]
        else:
            mr_roman = ["aahe", "kay", "nusar", "mahiti", "sanga", "hakka", "kayda", "shiksha", "gunha", "konati"]
            hi_roman = ["hai", "kya", "anusar", "batao", "adhikar", "kanoon", "saja", "apradh", "kaun"]
            is_mr = any(word in query.lower() for word in mr_roman)
            is_hi = any(word in query.lower() for word in hi_roman)
            msg_text = friendly_text["mr"] if is_mr else (friendly_text["hi"] if is_hi else friendly_text["en"])

        return jsonify({"text": msg_text, "sources": [], "retrieved_chunks": 0})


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
    try:
        ingest_documents()
        return jsonify({"status": "ok", "collection_size": collection.count()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ────────────────────────────────────────────────────────────
# Startup
# ────────────────────────────────────────────────────────────
if __name__ == "__main__":
    logger.info('═' * 54)
    logger.info(f'  {C_BOLD}Legal DEVA — RAG Service{C_RESET}')
    logger.info('═' * 54)
    logger.info(f'  Docs    : {DOCS_DIR}')
    logger.info(f'  ChromaDB: {CHROMA_DIR}')
    logger.info(f'  LLM     : Gemini 2.5 Flash (with fallbacks)')
    logger.info(f'  Embeds  : paraphrase-multilingual-MiniLM-L12-v2')
    logger.info(f'  Port    : {RAG_PORT}')
    logger.info('═' * 54)

    db_count = collection.count()
    if db_count == 0:
        logger.info('ChromaDB is empty — starting background ingestion thread...')
        import threading
        threading.Thread(target=ingest_documents, daemon=True).start()
    else:
        logger.info(f'{C_GREEN}ChromaDB ready — {C_BOLD}{db_count}{C_RESET}{C_GREEN} chunks indexed{C_RESET}')

    logger.info(f'{C_GREEN}{C_BOLD}RAG service running → http://localhost:{RAG_PORT}{C_RESET}')
    app.run(host="0.0.0.0", port=RAG_PORT, debug=False)
