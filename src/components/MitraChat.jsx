import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Paperclip, Mic, Send } from 'lucide-react';
import './MitraChat.css';

const SUGGESTED = [
  'Property dispute with neighbor',
  'How to file a consumer complaint',
  'Right to Information drafting',
  'Domestic violence legal help',
  'माझा जमिनीचा वाद आहे, मी काय करू?',
];

const RECENT_CHATS = [
  { id: 1, icon: '📄', title: 'Property Title Dispute', time: '2 hours ago' },
  { id: 2, icon: '🔄', title: 'RTI Filing Procedure', time: 'Yesterday' },
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'assistant',
    content: `Hello! I'm **MITRA**, your AI Legal Assistant powered by Legal DEVA.\n\nI can help you understand Indian laws, your legal rights, and guide you through legal procedures.\n\nतुम्ही मला **मराठीत** देखील प्रश्न विचारू शकता! (You can also ask me questions in Marathi!)\n\nHow can I assist you today?`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

export default function MitraChat({ onClose }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const messagesEndRef = useRef(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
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
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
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

      // Update the user's message bubble in the UI with the transliterated Devanagari query
      if (data.transliteratedQuery) {
        setMessages((prev) => prev.map(m => m.id === userMsg.id ? { ...m, content: data.transliteratedQuery } : m));
      }

      // Append document source citations if available
      let finalText = responseText;
      if (data.sources && data.sources.length > 0) {
        finalText += `\n\n---\n📚 **Sources:** ${data.sources.map(s => `*${s}*`).join(' · ')}`;
      }

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: finalText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
              <div className="mitra-logo-name">Legal DEVA</div>
              <div className="mitra-logo-sub">DEPARTMENT OF JUSTICE</div>
            </div>
          </div>

          <div className="mitra-sidebar-section">RECENT CHATS</div>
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
                <div className="mitra-msg-bubble">
                  {/* Using ReactMarkdown to perfectly render Gemini's markdown responses */}
                  <div className="mitra-msg-text">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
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
