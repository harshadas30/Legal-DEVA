"""
Diagnostic script: inspect what chunks are in the research collection
and test retrieval to see why answers fail.
"""
import sys, os
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from pathlib import Path
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction

_BACKEND_DIR = Path(__file__).parent
CHROMA_DIR = _BACKEND_DIR / "chroma_db"

print("Loading embedding model...")
embedding_fn = SentenceTransformerEmbeddingFunction(
    model_name="paraphrase-multilingual-MiniLM-L12-v2"
)
print("Connecting to ChromaDB...")
chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
col = chroma_client.get_or_create_collection(
    name="legal_research_docs",
    embedding_function=embedding_fn,
    metadata={"hnsw:space": "cosine"}
)
print(f"Research collection size: {col.count()}")

# Check which sources are in the collection
all_meta = col.get(include=["metadatas"])
sources = {}
for m in all_meta["metadatas"]:
    src = m.get("source","?")
    sources[src] = sources.get(src, 0) + 1

print("\n=== Sources in collection ===")
for src, cnt in sorted(sources.items()):
    print(f"  {src}: {cnt} chunks")

# Test retrieval
test_queries = [
    "What does the Criminal Law Amendment Act 2013 say about rape?",
    "rape punishment section 376",
    "sexual assault India law 2013",
    "Criminal Law Amendment",
]

print("\n=== Retrieval Tests ===")
for q in test_queries:
    results = col.query(
        query_texts=[q],
        n_results=3,
        include=["documents", "metadatas", "distances"]
    )
    print(f"\nQuery: {q!r}")
    if results and results["documents"]:
        for doc, meta, dist in zip(results["documents"][0], results["metadatas"][0], results["distances"][0]):
            relevance = round(1 - float(dist), 3)
            print(f"  [{relevance:.3f}] {meta.get('source')} | {doc[:200]!r}")
    else:
        print("  No results")
