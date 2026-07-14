import os
from google import genai

key = "AQ.Ab8RN6IjFjbW-6nLUq78GihNU250E_Ma6T7r7Uc0Av1GDn2kNQ"
print("Listing models for key:", key)
try:
    client = genai.Client(api_key=key)
    for model in client.models.list():
        print(model.name)
except Exception as e:
    print("Error listing models:", e)
