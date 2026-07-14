import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Paperclip, Mic, Send, Copy, Check, Download } from 'lucide-react';
import GovDocCard from './GovDocCard';
import './MitraChat.css';


const SUGGESTED = [
  'What are women\'s rights under Domestic Violence Act?',
  'shetkari hakk kay ahet',
  'mahila kayda manje kay',
  'Informal workers rights in India',
  'महिला कायदा म्हणजे काय?',
];

const RECENT_CHATS = [
  { id: 1, icon: '📄', title: 'Property Title Dispute', time: '2 hours ago' },
  { id: 2, icon: '🔄', title: 'RTI Filing Procedure', time: 'Yesterday' },
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'assistant',
    content: `Hello! I'm **MITRA**, your AI Legal Rights Assistant powered by NAYA DEVA.\n\nI answer questions from legal documents covering:\n- 👩 **Women's Rights** (महिला हक्क / महिला अधिकार)\n- 🌾 **Farmers Rights** (शेतकरी हक्क / किसान अधिकार)\n- 👷 **Informal Workers Rights** (असंघटित कामगार हक्क)\n\nYou can ask me in **English**, **मराठी**, or **हिंदी**.`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

export default function MitraChat({ onClose }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const copyTemplate = (template, msgId) => {
    if (!template) return;
    const t = template;
    const lines = [
      `${t.dateLabel}: ${t.date}`,
      `${t.toLabel},`, t.toRecipient, `[${t.stationPlaceholder}]`, `[${t.cityPlaceholder}]`, '',
      `${t.subjectLabel}: ${t.subject}`, '',
      `${t.salutation},`, '', t.bodyIntro, '',
      `${t.tableTitle}:`,
      ...(t.fields||[]).map((f,i)=>`${i+1}. ${f.label} : [${f.placeholder}]`), '',
      t.request, '', t.declaration, '', t.closing, '', '------------------------------',
      `(${t.signatureLabel})`, `${t.nameLabel}: [${t.namePlaceholder}]`,
      `${t.mobileLabel}: [${t.mobilePlaceholder}]`, `${t.emailLabel}: [${t.emailPlaceholder}]`
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const downloadTemplate = (template, type) => {
    if (!template) return;
    const t = template;
    const lines = [
      `${t.dateLabel}: ${t.date}`,
      `${t.toLabel},`, t.toRecipient, `[${t.stationPlaceholder}]`, `[${t.cityPlaceholder}]`, '',
      `${t.subjectLabel}: ${t.subject}`, '',
      `${t.salutation},`, '', t.bodyIntro, '',
      `${t.tableTitle}:`,
      ...(t.fields||[]).map((f,i)=>`${i+1}. ${f.label} : [${f.placeholder}]`), '',
      t.request, '', t.declaration, '', t.closing, '', '------------------------------',
      `(${t.signatureLabel})`, `${t.nameLabel}: [${t.namePlaceholder}]`,
      `${t.mobileLabel}: [${t.mobilePlaceholder}]`, `${t.emailLabel}: [${t.emailPlaceholder}]`
    ];
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'}));
    if (type === 'lost_phone') {
      el.download = 'police_complaint_lost_phone.txt';
    } else if (type === 'lost_rti') {
      el.download = 'rti_application.txt';
    } else if (type === 'lost_birth_certificate') {
      el.download = 'birth_certificate_application.txt';
    } else {
      el.download = 'police_complaint_lost_documents.txt';
    }
    document.body.appendChild(el); el.click(); document.body.removeChild(el);
  };

  const printTemplateToPDF = (template) => {
    if (!template) return;
    const printWindow = window.open('', '_blank', 'width=850,height=900');
    if (!printWindow) {
      alert("Please allow popups to save/print the PDF template.");
      return;
    }
    const t = template;
    const tableRows = (t.fields || []).map((f, i) => `
      <tr>
        <td style="padding: 10px 12px; border: 1px solid #cbd5e1; font-weight: bold; width: 40%; background: #f8fafc; color: #1e293b;">${i+1}. ${f.label}</td>
        <td style="padding: 10px 12px; border: 1px solid #cbd5e1; color: #b45309; font-style: italic; font-weight: bold;">[ ${f.placeholder} ]</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${t.docTitle}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;700&display=swap');
            body {
              font-family: 'Times New Roman', Times, serif;
              line-height: 1.8;
              color: #0f172a;
              padding: 50px 60px;
              max-width: 800px;
              margin: 0 auto;
              background-color: #fff;
            }
            .header-layout {
              display: flex;
              align-items: center;
              gap: 20px;
              border-bottom: 3px double #1e3a8a;
              padding-bottom: 15px;
              margin-bottom: 25px;
            }
            .emblem {
              font-size: 50px;
              margin: 0;
            }
            .header-text {
              flex-grow: 1;
            }
            .title {
              font-family: 'Outfit', sans-serif;
              font-size: 20px;
              font-weight: 800;
              color: #1e3a8a;
              text-transform: uppercase;
              margin: 0;
              letter-spacing: 0.5px;
            }
            .subtitle {
              font-family: 'Outfit', sans-serif;
              font-size: 13px;
              color: #64748b;
              margin-top: 4px;
              font-weight: 600;
              letter-spacing: 0.3px;
            }
            .date-row {
              text-align: right;
              font-weight: bold;
              margin-bottom: 20px;
              font-size: 14px;
            }
            .to-section {
              margin-bottom: 22px;
              font-size: 14px;
              line-height: 1.6;
            }
            .subject {
              font-weight: bold;
              text-decoration: underline;
              margin: 20px 0;
              font-size: 14px;
              color: #0f172a;
            }
            .salutation {
              font-weight: bold;
              margin-bottom: 12px;
              font-size: 14px;
            }
            .body-intro, .request, .declaration {
              text-align: justify;
              margin-bottom: 20px;
              font-size: 14px;
            }
            .declaration {
              font-style: italic;
              color: #334155;
            }
            .table-title {
              font-weight: bold;
              margin-top: 25px;
              margin-bottom: 10px;
              font-size: 14px;
              color: #1e3a8a;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 25px;
              font-size: 13.5px;
            }
            .placeholder {
              color: #b45309;
              font-style: italic;
            }
            .closing-block {
              margin-top: 50px;
              display: flex;
              flex-direction: column;
              align-items: flex-end;
              text-align: left;
            }
            .closing-wrap {
              width: 250px;
            }
            .sign-line {
              margin-top: 40px;
              border-top: 1.5px solid #0f172a;
              padding-top: 8px;
              font-size: 13px;
            }
            @media print {
              body {
                padding: 30px;
              }
              @page {
                margin: 1.5cm;
              }
            }
          </style>
        </head>
        <body>
          <div class="header-layout">
            <div class="emblem">🇮🇳</div>
            <div class="header-text">
              <h1 class="title">${t.docTitle}</h1>
              <div class="subtitle">${t.docSubtitle}</div>
            </div>
          </div>
          <div class="date-row">
            ${t.dateLabel}: ${t.date}
          </div>
          <div class="to-section">
            <strong>${t.toLabel},</strong><br/>
            ${t.toRecipient},<br/>
            <span class="placeholder">[ ${t.stationPlaceholder} ]</span>,<br/>
            <span class="placeholder">[ ${t.cityPlaceholder} ]</span>.
          </div>
          <div class="subject">
            ${t.subjectLabel}: ${t.subject}
          </div>
          <div class="salutation">${t.salutation},</div>
          <div class="body-intro">${t.bodyIntro}</div>
          
          <div class="table-title">${t.tableTitle}:</div>
          <table>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          
          <div class="request">${t.request}</div>
          <div class="declaration">${t.declaration}</div>
          
          <div class="closing-block">
            <div class="closing-wrap">
              <strong>${t.closing},</strong>
              <div class="sign-line">
                (${t.signatureLabel})<br/>
                <strong>${t.nameLabel}:</strong> <span class="placeholder">[ ${t.namePlaceholder} ]</span><br/>
                <strong>${t.mobileLabel}:</strong> <span class="placeholder">[ ${t.mobilePlaceholder} ]</span><br/>
                <strong>${t.emailLabel}:</strong> <span class="placeholder">[ ${t.emailPlaceholder} ]</span>
              </div>
            </div>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-IN';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onerror = (e) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
      };

      rec.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput(prev => prev + (prev ? ' ' : '') + finalTranscript.trim());
        }
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please try Google Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: updatedMessages.slice(1),
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || errData.message || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.text;

      if (data.transliteratedQuery) {
        setMessages((prev) => prev.map(m => m.id === userMsg.id ? { ...m, content: data.transliteratedQuery } : m));
      }

      let finalText = responseText;

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: finalText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        situationType: data.situationType || null,
        template: data.template || null,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error('Chat Error:', error);
      const errorMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `**Error:** I'm having trouble connecting to the legal knowledge base.\n\nPlease ensure:\n1. The Node backend is running on port **3001**\n2. The RAG service is running on port **3002** (run \`python backend/rag_service.py\`)\n\n*(Debug: ${error.message})*`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="mitra-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mitra-modal">
        {/* ── SIDEBAR ── */}
        <aside className="mitra-sidebar">
          <div className="mitra-sidebar-logo">
            <div className="mitra-logo-icon">⚖️</div>
            <div>
              <div className="mitra-logo-name">NAYA DEVA</div>
              <div className="mitra-logo-sub">DEPARTMENT OF JUSTICE</div>
            </div>
          </div>


          <div className="mitra-sidebar-section" style={{marginTop:'12px'}}>RECENT CHATS</div>
          {RECENT_CHATS.map((c) => (
            <button
              key={c.id}
              className={`mitra-recent-item ${activeChat === c.id ? 'active' : ''}`}
              onClick={() => setActiveChat(c.id)}
            >
              <span className="mitra-recent-icon">{c.icon}</span>
              <div>
                <div className="mitra-recent-title">{c.title}</div>
                <div className="mitra-recent-time">{c.time}</div>
              </div>
            </button>
          ))}

          <div className="mitra-legal-aid-box">
            <div className="mitra-legal-aid-title">Need Legal Aid?</div>
            <div className="mitra-legal-aid-desc">
              Find registered legal professionals in your district.
            </div>
            <button className="mitra-find-lawyer-btn">Find Lawyer</button>
          </div>
        </aside>

        {/* ── MAIN CHAT ── */}
        <div className="mitra-main">
          {/* Header */}
          <header className="mitra-header">
            <div className="mitra-header-left">
              <div className="mitra-avatar">M</div>
              <div>
                <div className="mitra-header-title">MITRA — AI Legal Assistant</div>
                <div className="mitra-header-sub">
                  <span className="mitra-online-dot" /> Online · Powered by Gemini AI
                </div>
              </div>
            </div>
            <div className="mitra-header-actions">
              <button className="mitra-icon-btn" title="Accessibility">♿</button>
              <button className="mitra-icon-btn" title="Language">🌐</button>
              <button className="mitra-icon-btn mitra-close-btn" onClick={onClose} title="Close">✕</button>
            </div>
          </header>

          {/* Nav tabs */}
          <nav className="mitra-nav">


            <button className="mitra-nav-tab active">MITRA CHAT</button>

          </nav>

          {/* Messages */}
          <div className="mitra-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`mitra-msg-row ${msg.role}`}>
                {msg.role === 'assistant' && (
                  <div className="mitra-msg-avatar">M</div>
                )}
                <div className={`mitra-msg-bubble ${msg.situationType ? 'mitra-situation-bubble' : ''}`}>
                  {/* Situation badge */}
                  {msg.situationType && (
                    <div className={`mitra-situation-badge mitra-badge-${msg.situationType}`}>
                      {msg.situationType === 'lost_phone' && '📱 Lost Phone — Official Complaint Guide'}
                      {msg.situationType === 'lost_documents' && '🪪 Lost Documents — Official Complaint Guide'}
                      {msg.situationType === 'lost_rti' && '📝 RTI Application — Right to Information Guide'}
                      {msg.situationType === 'lost_birth_certificate' && '👶 Birth Certificate — Application Guide'}
                      <span className="mitra-badge-instant">⚡ Instant</span>
                    </div>
                  )}
                  {msg.template ? (
                    <GovDocCard
                      template={msg.template}
                      type={msg.situationType}
                      copiedId={copiedId}
                      msgId={msg.id}
                      onCopy={() => copyTemplate(msg.template, msg.id)}
                      onDownload={() => downloadTemplate(msg.template, msg.situationType)}
                      onPrintPDF={() => printTemplateToPDF(msg.template)}
                    />
                  ) : (
                    <div className="mitra-msg-text">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                  <div className="mitra-msg-time">{msg.time}</div>
                </div>
                {msg.role === 'user' && (
                  <div className="mitra-msg-avatar user-avatar">U</div>
                )}
              </div>
            ))}

            {loading && (
              <div className="mitra-msg-row assistant">
                <div className="mitra-msg-avatar">M</div>
                <div className="mitra-msg-bubble mitra-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>


          {/* Input bar */}
          <div className="mitra-input-bar">
            <button className="mitra-attach-btn" title="Attach document">
              <Paperclip size={18} />
            </button>
            <input
              className="mitra-input"
              placeholder="Ask Mitra a legal question or request document help..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
            />
            <button 
              className={`mitra-mic-btn ${isListening ? 'listening' : ''}`} 
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Voice input"}
              type="button"
            >
              <Mic size={18} />
            </button>
            <button
              className="mitra-send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
            >
              <Send size={15} />
              <span>Ask Mitra</span>
            </button>
          </div>




        </div>
      </div>
    </div>
  );
}
