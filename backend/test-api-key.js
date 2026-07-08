// Quick test — run: node backend/test-api-key.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = process.env.GEMINI_API_KEY || 'AQ.Ab8RN6JkVHqPk56c1XaOSV-yL8S19j-kt6mBrMxuGfPWwQ2cyg';
console.log('\n🔑 Testing Gemini API key:', API_KEY.substring(0, 18) + '...');

const genAI = new GoogleGenerativeAI(API_KEY);

const models = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
];

(async () => {
  let anySuccess = false;
  for (const m of models) {
    try {
      process.stdout.write(`  Testing ${m}... `);
      const model = genAI.getGenerativeModel({ model: m });
      const r = await model.generateContent('Reply with exactly: MITRA OK');
      console.log(`✅  →  "${r.response.text().trim().substring(0, 50)}"`);
      anySuccess = true;
      break;
    } catch (err) {
      console.log(`❌  →  ${err.message.substring(0, 90)}`);
    }
  }
  if (!anySuccess) {
    console.log('\n⛔ All models failed. Check your GEMINI_API_KEY in backend/.env');
    process.exit(1);
  } else {
    console.log('\n🎉 Gemini API is working! The backend chat should function correctly.\n');
  }
})();
