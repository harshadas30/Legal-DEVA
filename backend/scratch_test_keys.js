import { GoogleGenerativeAI } from '@google/generative-ai';

const keys = [
  "AQ.Ab8RN6IDdzZPswLzQH-F0Xv3zsbYQKqfwp2S_b0igYOZk-yG0w",
  "AQ.Ab8RN6JqIguh0e7X9fZ-XCFZGeIqzj3ZQZW9woQNRhzycYsOOg",
  "AQ.Ab8RN6IjFjbW-6nLUq78GihNU250E_Ma6T7r7Uc0Av1GDn2kNQ"
];

const models = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-1.5-flash'
];

async function run() {
  for (const key of keys) {
    console.log(`\n=================== Testing key: ${key} ===================`);
    const genAI = new GoogleGenerativeAI(key);
    for (const m of models) {
      try {
        const model = genAI.getGenerativeModel({ model: m });
        const result = await model.generateContent('Hi');
        console.log(`✅ Model ${m} SUCCESS:`, result.response.text().trim());
        break; // Stop testing other models for this key if it works
      } catch (err) {
        console.log(`❌ Model ${m} FAILED:`, err.message);
      }
    }
  }
}
run();
