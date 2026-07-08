from google import genai

client = genai.Client(api_key="AQ.Ab8RN6JkVHqPk56c1XaOSV-yL8S19j-kt6mBrMxuGfPWwQ2cyg")

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Hello"
)

print(response.text)