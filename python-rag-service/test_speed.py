import time
from google import genai

key = "AQ.Ab8RN6IjFjbW-6nLUq78GihNU250E_Ma6T7r7Uc0Av1GDn2kNQ"
client = genai.Client(api_key=key)

models = [
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest"
]

for m in models:
    start = time.time()
    try:
        response = client.models.generate_content(
            model=m,
            contents="What is the capital of France?"
        )
        elapsed = (time.time() - start) * 1000
        print(f"Model {m}: {int(elapsed)}ms -> {response.text.strip()[:50]}...")
    except Exception as e:
        print(f"Model {m} failed: {e}")
