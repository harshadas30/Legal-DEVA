import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = "AQ.Ab8RN6JkVHqPk56c1XaOSV-yL8S19j-kt6mBrMxuGfPWwQ2cyg";
const genAI = new GoogleGenerativeAI(API_KEY);

async function test() {
  const models = ["gemini-2.5-flash", "gemini-1.5-flash", "gemini-2.5-pro", "gemini-1.5-pro", "gemini-pro"];
  
  for (const m of models) {
    try {
      console.log(`Testing model: ${m}...`);
      const model = genAI.getGenerativeModel({ model: m });
      const response = await model.generateContent("Say hello!");
      console.log(`✅ Success with ${m}:`, response.response.text());
      break;
    } catch (err) {
      console.log(`❌ Fail with ${m}:`, err.message);
    }
  }
}

test();
