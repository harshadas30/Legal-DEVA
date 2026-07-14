const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const key = process.env.GEMINI_API_KEY;
console.log('Testing key:', key ? key.substring(0, 10) + '...' : 'undefined');

const genAI = new GoogleGenerativeAI(key);

const models = [
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite'
];

async function run() {
  for (const m of models) {
    try {
      console.log(`Trying ${m}...`);
      const model = genAI.getGenerativeModel({ model: m });
      const result = await model.generateContent('Hi');
      console.log(`✅ ${m} success:`, result.response.text().trim());
      return; // Stop on first success!
    } catch (err) {
      console.log(`❌ ${m} failed:`, err.message);
    }
  }
}
run();
