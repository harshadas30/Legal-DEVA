import os
from google import genai

key = "AQ.Ab8RN6IjFjbW-6nLUq78GihNU250E_Ma6T7r7Uc0Av1GDn2kNQ"

models = [
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-pro-latest",
  "gemini-2.5-pro",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.0-flash"
]

out = []
try:
    client = genai.Client(api_key=key)
    for m in models:
        try:
            out.append(f"Trying model: {m}")
            response = client.models.generate_content(
                model=m,
                contents="Hi"
            )
            out.append(f"SUCCESS: {m} -> {response.text.strip()}")
        except Exception as e:
            out.append(f"FAILED {m}: {str(e)}")
except Exception as e:
    out.append(f"Error initializing client: {str(e)}")

with open("test_gemini_out_new.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("SAVED TO test_gemini_out_new.txt")
