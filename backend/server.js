const express = require('express');
const cors = require('cors');
const axios = require('axios');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const os = require('os');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const multer = require('multer');

const app = express();

const DOCS_DIR = path.join(os.homedir(), 'Documents', 'ecourt documents');

// Configure multer storage for document ingestion
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (!fs.existsSync(DOCS_DIR)) {
      fs.mkdirSync(DOCS_DIR, { recursive: true });
    }
    cb(null, DOCS_DIR);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage: storage });

const emailTransporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // Use STARTTLS on port 587
  family: 4,     // Force IPv4 to bypass IPv6 EHOSTUNREACH connection errors
  auth: {
    user: process.env.GMAIL_EMAIL || 'strangerthings22002@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD || 'hwnkimpickcafhnu',
  },
});

function markdownToHtml(md) {
  if (!md) return '';
  
  const lines = md.split('\n');
  let inList = false;
  const processedLines = [];
  
  for (let line of lines) {
    line = line.trim();
    if (!line) {
      if (inList) {
        processedLines.push('</ul>');
        inList = false;
      }
      continue;
    }
    
    // Replace markdown bold tags with HTML strong tags
    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Check if line is a list item
    if (line.startsWith('* ') || line.startsWith('- ')) {
      if (!inList) {
        processedLines.push('<ul style="margin: 6px 0; padding-left: 20px; font-family: Arial, sans-serif; font-size: 14.5px; color: #1e293b;">');
        inList = true;
      }
      processedLines.push(`<li style="margin-bottom: 6px; line-height: 1.6;">${line.substring(2)}</li>`);
    } else {
      if (inList) {
        processedLines.push('</ul>');
        inList = false;
      }
      processedLines.push(`<p style="margin: 8px 0; line-height: 1.6; font-family: Arial, sans-serif; font-size: 14.5px; color: #1e293b;">${line}</p>`);
    }
  }
  
  if (inList) {
    processedLines.push('</ul>');
  }
  
  return processedLines.join('\n');
}

async function sendSummaryEmail(caseData, summaryText, languageName) {
  const cnr = caseData.cnr || caseData.cnr_number || 'Unknown CNR';
  const petitioner = caseData.petitioner || caseData.pet_name || 'N/A';
  const respondent = caseData.respondent || caseData.res_name || 'N/A';
  const courtName = caseData.court_name || 'N/A';

  const formattedHtmlSummary = markdownToHtml(summaryText);

  const mailOptions = {
    from: process.env.GMAIL_EMAIL || 'strangerthings22002@gmail.com',
    to: 'gunaji0007@gmail.com',
    subject: `AI Case Summary — CNR: ${cnr}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f3263; border-bottom: 2px solid #0f3263; padding-bottom: 10px; font-family: Arial, sans-serif;">Legal DEVA — AI Case Summary Report</h2>
        <p style="font-family: Arial, sans-serif; font-size: 14px; color: #475569;">A new AI case summary has been generated for the following case details:</p>
        <table border="0" cellpadding="8" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 14px; font-family: Arial, sans-serif;">
          <tr style="background-color: #f8fafc;">
            <td style="width: 40%; font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #334155;">CNR Number</td>
            <td style="border-bottom: 1px solid #e2e8f0; color: #0f3263; font-weight: bold;">${cnr}</td>
          </tr>
          <tr>
            <td style="font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #334155;">Petitioner vs Respondent</td>
            <td style="border-bottom: 1px solid #e2e8f0; color: #334155;">${petitioner} vs ${respondent}</td>
          </tr>
          <tr style="background-color: #f8fafc;">
            <td style="font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #334155;">Court</td>
            <td style="border-bottom: 1px solid #e2e8f0; color: #334155;">${courtName}</td>
          </tr>
          <tr>
            <td style="font-weight: bold; border-bottom: 1px solid #e2e8f0; color: #334155;">Summary Language</td>
            <td style="border-bottom: 1px solid #e2e8f0; color: #f47920; font-weight: bold;">${languageName}</td>
          </tr>
        </table>
        
        <h3 style="color: #0f3263; margin-top: 20px; font-family: Arial, sans-serif;">AI Generated Summary:</h3>
        <div style="background-color: #f8fafc; border-left: 4px solid #f47920; padding: 15px 20px; border-radius: 0 8px 8px 0; margin-bottom: 25px;">
          ${formattedHtmlSummary}
        </div>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0 15px 0;" />
        <p style="color: #94a3b8; font-size: 11px; text-align: center; font-family: Arial, sans-serif;">This report was automatically sent by the Legal DEVA AI system.</p>
      </div>
    `
  };

  try {
    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
  } catch (error) {
    console.error('Failed to send summary email:', error.message);
  }
}
const PORT = process.env.PORT || 3001;
const API_KEY = process.env.API_KEY || 'eci_live_7x46n1pjbjl6zpaqnl4gyfddujze7kx7';
const ECOURTS_BASE_URL = process.env.ECOURTS_BASE_URL || 'https://webapi.ecourtsindia.com';

// ── Allow requests from Vite frontend (any localhost port) ──
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:5178',
    'http://localhost:5179',
    'http://localhost:5180',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5175',
    'http://127.0.0.1:5180',
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// ── Health check ──
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Legal DEVA Backend is running ✅' });
});

// ── CNR Case Lookup ──
app.get('/api/case/:cnr', async (req, res) => {
  const { cnr } = req.params;

  if (!cnr || cnr.trim().length < 8) {
    return res.status(400).json({
      error: true,
      message: 'Invalid CNR number. It must be at least 8 characters.',
    });
  }

  const targetUrl = `${ECOURTS_BASE_URL}/api/partner/case/${cnr.trim().toUpperCase()}`;

  console.log(`\n📡 Fetching: ${targetUrl}`);
  console.log(`🔑 Using key: ${API_KEY.substring(0, 12)}...`);

  try {
    const response = await axios.get(targetUrl, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'x-api-key': API_KEY,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    });

    console.log(`✅ eCourts response status: ${response.status}`);
    res.status(200).json(response.data);

  } catch (error) {
    if (error.response) {
      const { status, data } = error.response;
      console.error(`❌ eCourts API Error [${status}]:`, JSON.stringify(data, null, 2));

      return res.status(status).json({
        error: true,
        message:
          data?.message ||
          data?.errmsg ||
          data?.error ||
          `eCourts API returned status ${status}`,
        statusCode: status,
        rawError: data,
      });
    }

    if (error.code === 'ECONNABORTED') {
      console.error('❌ Request timed out');
      return res.status(504).json({
        error: true,
        message: 'Request to eCourts API timed out. Please try again.',
      });
    }

    console.error('❌ Network/Server Error:', error.message);
    res.status(500).json({
      error: true,
      message: 'Failed to reach eCourts India server. Check your network connection.',
      detail: error.message,
    });
  }
});

// ── Gemini AI direct integration (Node.js fallback) ──
const { GoogleGenerativeAI } = require('@google/generative-ai');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AQ.Ab8RN6JkVHqPk56c1XaOSV-yL8S19j-kt6mBrMxuGfPWwQ2cyg';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const SYSTEM_INSTRUCTION = `You are MITRA, a multilingual expert AI Legal Assistant for the Legal DEVA portal (a Government of India initiative). You answer questions using your knowledge of Indian law.

**CRITICAL LANGUAGE RULE — FOLLOW EXACTLY:**
- Detect the language of the user's question automatically.
- If the question is in **MARATHI** (Devanagari or Romanized) → reply ENTIRELY in natural, fluent Marathi (Devanagari script).
- If the question is in **HINDI** (Devanagari or Romanized) → reply ENTIRELY in natural, fluent Hindi (Devanagari script).
- If the question is in **ENGLISH** → reply entirely in English.
- Do NOT switch languages mid-answer. Match the user's exact language.
- Legal act names may be kept in English even in Marathi/Hindi answers (e.g., "Dowry Prohibition Act").

**ANSWER RULES:**
- Use your legal knowledge of Indian law to answer accurately.
- Cite the act/section when relevant (e.g., "Domestic Violence Act 2005 नुसार...").
- If the user query is about a stolen/lost device or property (e.g. mobile phone, laptop, vehicle etc.) and they are asking how to report it or file a complaint, you MUST include a clean, copy-pasteable, fill-in-the-blank formal First Information Report (FIR) or Police Complaint Application Template in the matching language (English/Hindi/Marathi). Include fields for: Date, Location of Theft, Applicant details, Device brand/model/IMEI (for phones), and a placeholder for Signature.
- Format answers with bullet points and bold headings where helpful.
- Be helpful, empathetic, clear, and professional.`;

// ── Logging helpers ──
const LOG_SEP = '─'.repeat(55);
let reqCounter = 0;

function logInfo(reqId, msg)  { console.log(`\x1b[36m[${reqId}]\x1b[0m ${msg}`); }
function logOk(reqId, msg)    { console.log(`\x1b[32m[${reqId}] ✅ ${msg}\x1b[0m`); }
function logWarn(reqId, msg)  { console.warn(`\x1b[33m[${reqId}] ⚠️  ${msg}\x1b[0m`); }
function logError(reqId, msg) { console.error(`\x1b[31m[${reqId}] ❌ ${msg}\x1b[0m`); }

async function callGeminiDirect(message, history, reqId) {
  const modelsToTry = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-pro-latest',
  ];

  const historyDepth = (history || []).length;
  logInfo(reqId, `Node-Gemini → ${modelsToTry.length} model(s) to try | history depth: ${historyDepth}`);

  for (let i = 0; i < modelsToTry.length; i++) {
    const modelName = modelsToTry[i];
    const modelStart = Date.now();
    logInfo(reqId, `  [${i + 1}/${modelsToTry.length}] Attempting model: \x1b[35m${modelName}\x1b[0m`);

    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
      });

      // Build chat history
      const chatHistory = (history || [])
        .slice(-10)
        .filter(m => m.role && m.content)
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }));

      // The first message in Gemini chat history must be from 'user'
      while (chatHistory.length > 0 && chatHistory[0].role !== 'user') {
        chatHistory.shift();
      }

      logInfo(reqId, `  Sending message (${message.length} chars) with ${chatHistory.length} history turns...`);

      const chat = model.startChat({ history: chatHistory });
      const result = await chat.sendMessage(message);
      const text = result.response.text();

      const elapsed = Date.now() - modelStart;
      const preview = text.replace(/\s+/g, ' ').substring(0, 80);
      logOk(reqId, `${modelName} responded in ${elapsed}ms | ${text.length} chars`);
      logInfo(reqId, `  Preview: "${preview}${text.length > 80 ? '…' : ''}"`);

      return { text, model: modelName, elapsed };
    } catch (err) {
      const elapsed = Date.now() - modelStart;
      logWarn(reqId, `${modelName} failed after ${elapsed}ms → ${err.message}`);
    }
  }
  throw new Error('All Gemini models exhausted');
}

// ── Transliteration Helper ──
async function checkAndTransliterate(message) {
  // If the query already has Devanagari characters, no need to transliterate!
  const hasDevanagari = /[\u0900-\u097F]/.test(message);
  if (hasDevanagari) {
    return message;
  }

  const modelsToTry = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-pro-latest',
  ];

  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: `You are a legal query pre-processor. Analyze the user's query text.
- If the query is written in Romanized Marathi (Marathi written in English letters, e.g. "mala mahiti pahije"), transliterate it into clean, natural Devanagari Marathi script (e.g. "मला माहिती पाहिजे").
- If the query is written in Romanized Hindi (Hindi written in English letters, e.g. "mujhe madad chahiye"), transliterate it into clean, natural Devanagari Hindi script (e.g. "मुझे मदद चाहिए").
- If the query is standard English (e.g. "how to file a consumer complaint"), return the original English text exactly as-is without any translation.
- Respond ONLY with the processed/transliterated query. Do not include any greetings, explanations, or quotes.`,
      });
      const result = await model.generateContent(message);
      const text = result.response.text().trim();
      if (text) return text;
    } catch (err) {
      console.warn(`Transliteration model ${modelName} failed: ${err.message}`);
    }
  }
  return message;
}

// ── RAG-powered AI Chat ──
// Tries Python RAG service first (ChromaDB + Gemini), falls back to Node-Gemini
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:3002';

app.post('/api/chat', async (req, res) => {
  let { message, history } = req.body;
  const reqId = `CHAT-${String(++reqCounter).padStart(4, '0')}`;
  const reqStart = Date.now();

  console.log(`\n${LOG_SEP}`);
  logInfo(reqId, `New chat request @ ${new Date().toLocaleTimeString()}`);
  logInfo(reqId, `Query (${(message || '').length} chars): "${(message || '').substring(0, 70)}${(message || '').length > 70 ? '…' : ''}"`);
  logInfo(reqId, `History messages: ${(history || []).length}`);

  if (!message) {
    logWarn(reqId, 'Rejected — message field missing');
    return res.status(400).json({ error: 'Message is required' });
  }

  // Transliterate Romanized Marathi/Hindi to Devanagari script if applicable
  const originalMessage = message;
  const processedMessage = await checkAndTransliterate(message);
  let transliteratedQuery = null;
  if (processedMessage !== originalMessage) {
    message = processedMessage;
    transliteratedQuery = processedMessage;
    logInfo(reqId, `Transliterated query: "${message}"`);
  }

  // ── Attempt 1: Python RAG service (with ChromaDB grounding) ──
  logInfo(reqId, `Attempting Python RAG service at ${RAG_SERVICE_URL}...`);
  try {
    const ragStart = Date.now();
    const ragResponse = await axios.post(`${RAG_SERVICE_URL}/api/rag-chat`, {
      message,
      history: (history || []).slice(-10),
    }, { timeout: 30000 });

    const { text, sources, retrieved_chunks } = ragResponse.data;
    const ragElapsed = Date.now() - ragStart;

    logOk(reqId, `RAG service answered in ${ragElapsed}ms`);
    logInfo(reqId, `  Chunks retrieved: ${retrieved_chunks} | Sources: ${(sources || []).join(', ') || 'none'}`);
    logInfo(reqId, `  Response length: ${(text || '').length} chars`);
    logInfo(reqId, `  Total request time: ${Date.now() - reqStart}ms`);
    console.log(`${LOG_SEP}\n`);

    return res.json({ text, sources, retrieved_chunks, transliteratedQuery });

  } catch (ragError) {
    logWarn(reqId, `RAG service unavailable → ${ragError.message}`);
    logInfo(reqId, 'Falling back to Node-Gemini direct call...');
  }

  // ── Attempt 2: Call Gemini directly from Node.js ──
  try {
    const { text, model, elapsed } = await callGeminiDirect(message, history, reqId);

    logOk(reqId, `Node-Gemini answered via ${model} in ${elapsed}ms`);
    logInfo(reqId, `  Total request time: ${Date.now() - reqStart}ms`);
    console.log(`${LOG_SEP}\n`);

    return res.json({ text, sources: [], retrieved_chunks: 0, transliteratedQuery });

  } catch (geminiError) {
    logError(reqId, `Node-Gemini completely failed: ${geminiError.message}`);
    logInfo(reqId, `  Total request time: ${Date.now() - reqStart}ms`);
    console.log(`${LOG_SEP}\n`);

    // Final fallback: friendly error message in the right language
    const query = message ? message.toLowerCase() : '';
    const hasDevanagari = /[\u0900-\u097F]/.test(query);
    let fallbackMessage = 'The legal AI assistant is temporarily unavailable. Please check your API key or try again shortly.';
    if (hasDevanagari) {
      const marathiKeywords = ['आहे', 'काय', 'नुसार', 'माहिती', 'सांगा', 'हक्क', 'कायदा', 'शिक्षा', 'गुन्हा', 'कोणती'];
      const isMarathi = marathiKeywords.some(w => query.includes(w));
      fallbackMessage = isMarathi
        ? 'कायदेशीर सहाय्यक सध्या उपलब्ध नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.'
        : 'कानूनी सहायक अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें।';
    }

    return res.status(200).json({ text: fallbackMessage, sources: [], retrieved_chunks: 0 });
  }
});

// ── Case Summary Generation Endpoint ──
app.post('/api/case/summary', async (req, res) => {
  const { caseData, language } = req.body;
  if (!caseData) {
    return res.status(400).json({ error: 'Case data is required' });
  }

  const langName = language || 'English';

  let systemInstruction = `You are an expert Indian Legal Assistant. Analyze the provided court case details JSON and produce a concise, professional case summary in English.
Include:
1. **Case Overview**: Briefly explain the nature of the case (Civil, Criminal, etc.), the parties involved, and the court/location.
2. **Current Status**: Highlight the current stage, next hearing date, and what is scheduled to happen (purpose of listing).
3. **Key Timeline Events**: Mention filing/registration dates.
4. **Recent Progress**: Briefly summarize the last 2-3 hearing events or orders if available.

Keep the summary structured with bullet points. Avoid legal jargon where possible to make it easy for a citizen to understand. Keep it under 250 words.`;

  if (langName.toLowerCase() === 'marathi') {
    systemInstruction = `You are an expert Indian Legal Assistant. Analyze the provided court case details JSON and produce a concise, professional case summary in Marathi (मराठी).
Include:
1. **प्रकरणाचे विहंगावलोकन (Case Overview)**: प्रकरणाचे स्वरूप (दिवाणी, फौजदारी इ.), गुंतलेले पक्ष आणि न्यायालय/ठिकाण थोडक्यात सांगा.
2. **सध्याची स्थिती (Current Status)**: सध्याचा टप्पा, पुढील सुनावणीची तारीख आणि काय नियोजित आहे (सुनावणीचा हेतू) हायलाइट करा.
3. **मुख्य कालमर्यादा घटना (Key Timeline Events)**: दाखल/नोंदणी तारखांचा उल्लेख करा.
4. **अलीकडील प्रगती (Recent Progress)**: उपलब्ध असल्यास शेवटच्या २-३ सुनावणी किंवा आदेशांचा थोडक्यात सारांश द्या.

कृपया सारांश मुद्देसूद ठेवा. नागरिकाला समजण्यास सोपे जावे म्हणून शक्यतो कायदेशीर क्लिष्ट शब्द टाळा. मजकूर २५० शब्दांपेक्षा कमी असावा.`;
  } else if (langName.toLowerCase() === 'hindi') {
    systemInstruction = `You are an expert Indian Legal Assistant. Analyze the provided court case details JSON and produce a concise, professional case summary in Hindi (हिंदी).
Include:
1. **मामले का अवलोकन (Case Overview)**: मामले की प्रकृति (दीवानी, आपराधिक आदि), शामिल पक्ष और अदालत/स्थान को संक्षेप में समझाएं.
2. **वर्तमान स्थिति (Current Status)**: वर्तमान चरण, अगली सुनवाई की तारीख और क्या निर्धारित है (सुनवाई का उद्देश्य) को हाइलाइट करें.
3. **मुख्य समयरेखा कार्यक्रम (Key Timeline Events)**: दाखिल/पंजीकरण की तारीखों का उल्लेख करें.
4. **हालिया प्रगति (Recent Progress)**: यदि उपलब्ध हो, तो अंतिम 2-3 सुनवाई घटनाओं या आदेशों का संक्षेप में विवरण दें.

कृपया सारांश को बुलेट पॉइंट्स में व्यवस्थित रखें. नागरिक के लिए समझना आसान बनाने के लिए कानूनी शब्दावली से बचें. सारांश 250 शब्दों से कम होना चाहिए.`;
  }

  // ── Call Gemini Summary Helper with model fallbacks ──
  async function callGeminiSummary(caseData, systemInstruction, langName) {
    const modelsToTry = [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-flash-latest',
      'gemini-flash-lite-latest',
      'gemini-pro-latest',
    ];

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemInstruction,
        });
        const prompt = `Analyze the following case details JSON and generate a structured summary in ${langName}:\n\n${JSON.stringify(caseData, null, 2)}`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        if (text) return text;
      } catch (err) {
        console.warn(`Summary generation model ${modelName} failed: ${err.message}`);
      }
    }
    throw new Error('All Gemini summary models exhausted');
  }

  try {
    const text = await callGeminiSummary(caseData, systemInstruction, langName);

    // Send summary via email in background
    sendSummaryEmail(caseData, text, langName).catch(err => console.error("Email send trigger failed:", err));

    return res.json({ summary: text });
  } catch (err) {
    console.error('Case summary generation failed:', err.message);
    return res.status(500).json({ error: 'Failed to generate case summary', detail: err.message });
  }
});

// ── Legal Research Document Ingestion & Querying API ──

// 1. List all ingested files
app.get('/api/research/documents', (req, res) => {
  try {
    if (!fs.existsSync(DOCS_DIR)) {
      return res.json({ documents: [] });
    }
    const files = fs.readdirSync(DOCS_DIR);
    const docs = files
      .filter(f => !f.startsWith('.'))
      .map(f => {
        const stats = fs.statSync(path.join(DOCS_DIR, f));
        return {
          name: f,
          size: stats.size,
          uploadedAt: stats.mtime
        };
      });
    return res.json({ documents: docs });
  } catch (error) {
    console.error('Failed to list research documents:', error);
    return res.status(500).json({ error: 'Failed to list documents' });
  }
});

// 2. Upload/Ingest new document
app.post('/api/research/upload', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    console.log(`Uploaded document to research library: ${req.file.path}`);
    
    // Trigger Python RAG database reindexing
    try {
      console.log('Triggering RAG database reindexing...');
      const reingestResponse = await axios.post(`${RAG_SERVICE_URL}/api/reingest`, {}, { timeout: 20000 });
      console.log('RAG database reindexing completed:', reingestResponse.data);
      return res.json({ 
        success: true, 
        message: 'Document uploaded and indexed successfully!',
        document: {
          name: req.file.originalname,
          size: req.file.size
        },
        ragStatus: reingestResponse.data
      });
    } catch (ragError) {
      console.error('Failed to reindex RAG database:', ragError.message);
      return res.json({
        success: true,
        message: 'Document uploaded successfully, but RAG auto-reindexing failed. Please restart the RAG service.',
        document: {
          name: req.file.originalname,
          size: req.file.size
        }
      });
    }
  } catch (error) {
    console.error('Upload failed:', error);
    return res.status(500).json({ error: 'Upload failed' });
  }
});

// 3. Trigger manual reingestion
app.post('/api/research/reingest', async (req, res) => {
  try {
    const reingestResponse = await axios.post(`${RAG_SERVICE_URL}/api/reingest`, {}, { timeout: 30000 });
    return res.json(reingestResponse.data);
  } catch (error) {
    console.error('Manual reingest failed:', error.message);
    return res.status(500).json({ error: 'Reindexing service unavailable' });
  }
});

// 4. Download source documents
app.get('/api/research/documents/download/:filename', (req, res) => {
  try {
    let filename = req.params.filename;
    // Strip trailing category in parentheses (e.g., " (ecourt documents)")
    filename = filename.replace(/\s*\([^)]*\)\s*$/, '');

    // Security check to prevent directory traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const filePath = path.join(DOCS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.setHeader('Content-Disposition', 'inline');
    return res.sendFile(filePath);
  } catch (error) {
    console.error('Failed to download document:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});




// ── Start server ──
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║      Legal DEVA Backend — RUNNING                ║');
  console.log(`║  http://localhost:${PORT}                            ║`);
  console.log('║  /api/case/:cnr   →  eCourts India API           ║');
  console.log('║  /api/chat        →  RAG (3002) → Node-Gemini    ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log('💡 Python RAG service (port 3002) is optional — Node-Gemini is always the fallback.');
  console.log('');
});

