import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { Paperclip, Mic, Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './LegalResearch.css';

const BACKEND_URL = `http://${window.location.hostname}:3001`;

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'assistant',
    content: `Hello! I'm **MITRA**, your AI Legal Research Assistant.\n\nI can help you search and query legal documents, case files, contracts, and reference briefs currently indexed in the backend database.\n\nTo ingest new documents, you can click the **Paperclip attachment icon** below to upload and auto-index files directly.\n\nWhat legal questions or document clauses would you like to search today?`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

export default function LegalResearch() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Ingestion state via paperclip
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [attachedFiles, setAttachedFiles] = useState([]);

  // Voice speech state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Load currently ingested files on mount
  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/research/documents`);
      if (res.ok) {
        const data = await res.json();
        setAttachedFiles(data.documents || []);
      }
    } catch (err) {
      console.error("Failed to load research library documents:", err);
    }
  };

  const handleRemoveFile = async (filename) => {
    // Optimistically update the UI for snappy responsiveness
    setAttachedFiles(prev => prev.filter(f => f.name !== filename));

    // Show deleting system message
    const deleteMsgId = Date.now();
    setMessages(prev => [...prev, {
      id: deleteMsgId,
      role: 'system',
      content: `🗑 Removing and de-indexing document: **${filename}**...`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);

    try {
      const res = await fetch(`${BACKEND_URL}/api/research/documents/${encodeURIComponent(filename)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessages(prev => prev.map(m => m.id === deleteMsgId ? {
          ...m,
          content: `🗑 Successfully removed **${filename}** from the active research database.`
        } : m));
        fetchFiles(); // Ensure exact sync with backend
      } else {
        throw new Error(data.error || 'Failed to delete');
      }
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === deleteMsgId ? {
        ...m,
        content: `❌ Failed to remove **${filename}**: ${err.message}`
      } : m));
      fetchFiles(); // Revert on failure
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Configure Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-IN';

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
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

  // Document upload via paperclip
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus(null);

    // Show temporary upload system message
    const uploadSystemMsgId = Date.now();
    const systemMsg = {
      id: uploadSystemMsgId,
      role: 'system',
      content: `🔄 Ingesting and indexing legal document: **${file.name}**... Please wait.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, systemMsg]);

    const formData = new FormData();
    formData.append('document', file);

    try {
      const res = await fetch(`${BACKEND_URL}/api/research/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessages(prev => prev.map(m => m.id === uploadSystemMsgId ? {
          ...m,
          content: `✅ Successfully ingested **${file.name}**! The document chunks are now searchable.`
        } : m));
        fetchFiles(); // Refresh file list
      } else {
        throw new Error(data.error || 'Upload error');
      }
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === uploadSystemMsgId ? {
        ...m,
        content: `❌ Failed to ingest **${file.name}**: ${err.message}`
      } : m));
    } finally {
      setUploading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Submit Query to RAG
  const sendMessage = async () => {
    const userText = input.trim();
    if (!userText) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: historyPayload,
          isResearch: true
        })
      });

      if (!res.ok) throw new Error('Search request failed');
      const data = await res.json();

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.text,
        sources: data.sources || [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `❌ **Failed to retrieve research:** Unable to connect to RAG server. Please verify the Python RAG service is running on port 3002.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lr-page">
      <Header />

      <main className="lr-main-container container">
        <div className="lr-chat-card">
          {/* Header */}
          <div className="lr-chat-header">
            <div className="lr-chat-header-info">
              <div className="lr-chat-avatar">M</div>
              <div>
                <h1 className="lr-chat-title">MITRA — AI Legal Research</h1>
                <div className="lr-chat-status">
                  <span className="lr-online-dot" /> Grounded in Ingested Documents
                </div>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="lr-chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`lr-msg-row ${msg.role}`}>
                {msg.role === 'assistant' && <div className="lr-msg-avatar">M</div>}
                
                <div className="lr-msg-bubble">
                  <div className="lr-msg-text">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>

                  {/* Grounding clickable source files */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="lr-msg-sources">
                      <div className="lr-sources-label">📚 Grounding Documents:</div>
                      <div className="lr-msg-sources-list">
                        {msg.sources.map((src, idx) => (
                          <a
                            key={idx}
                            href={`${BACKEND_URL}/api/research/documents/download/${encodeURIComponent(src.replace(/\s*\([^)]*\)\s*$/, ''))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lr-msg-source-link"
                            title={`Download ${src.replace(/\s*\([^)]*\)\s*$/, '')}`}
                          >
                            <span className="lr-source-icon">📄</span>
                            <span className="lr-source-name">{src}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="lr-msg-time">{msg.time}</div>
                </div>

                {msg.role === 'user' && <div className="lr-msg-avatar user-avatar">U</div>}
              </div>
            ))}

            {loading && (
              <div className="lr-msg-row assistant">
                <div className="lr-msg-avatar">M</div>
                <div className="lr-msg-bubble lr-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>


          {/* Input Bar Area */}
          <div className="lr-chat-input-bar">
            <input 
              type="file" 
              id="lr-paperclip-input" 
              onChange={handleFileUpload} 
              accept=".pdf,.txt,.doc,.docx"
              disabled={uploading} 
              style={{ display: 'none' }}
            />
            <label htmlFor="lr-paperclip-input" className={`lr-attach-btn ${uploading ? 'uploading' : ''}`} title="Ingest legal document (PDF, TXT, DOCX)">
              {uploading ? <Loader2 size={18} className="lr-spin" /> : <Paperclip size={18} />}
            </label>

            <input
              className="lr-input"
              placeholder="Ask Mitra a legal research question regarding ingested files..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading || uploading}
            />

            <button 
              className={`lr-mic-btn ${isListening ? 'listening' : ''}`} 
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Voice input"}
              disabled={uploading}
              type="button"
            >
              <Mic size={18} />
            </button>

            <button
              className="lr-send-btn"
              onClick={sendMessage}
              disabled={loading || uploading || !input.trim()}
              title="Ask Mitra"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
