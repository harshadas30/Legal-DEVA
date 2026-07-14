import requests
import json

try:
    res = requests.post('http://localhost:3002/api/rag-chat', json={
        "message": "what are womens rights ?",
        "history": []
    })
    data = res.json()
    with open('rag_output.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print("SUCCESS. Output saved to rag_output.json")
except Exception as e:
    print("Error:", e)
