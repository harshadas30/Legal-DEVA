import axios from 'axios';

async function test() {
  try {
    const res = await axios.post('http://localhost:3002/api/rag-chat', {
      message: "what are womens rights ?",
      history: []
    });
    console.log("RAG Response:", JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error("Error:", err.message);
  }
}

test();
