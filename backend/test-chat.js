import axios from 'axios';

async function testChat() {
  try {
    console.log("Testing POST http://localhost:3001/api/chat...");
    const response = await axios.post("http://localhost:3001/api/chat", {
      message: "माझा जमिनीचा वाद आहे, मला मराठीत माहिती सांगा."
    });
    console.log("✅ Response:", JSON.stringify(response.data, null, 2));
  } catch (err) {
    console.error("❌ Request failed:", err.response ? err.response.data : err.message);
  }
}

testChat();
