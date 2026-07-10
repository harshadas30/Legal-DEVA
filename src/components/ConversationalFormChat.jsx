import React, { useState, useRef, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Mic, Send, X, FileText, SkipForward, CheckCircle2 } from 'lucide-react';
import {
  LANGUAGES,
  getUi,
  getFieldLabel,
  sortFieldsForConversation,
  validateFieldAnswer,
} from './formConversationalLabels';
import './ConversationalFormChat.css';

function makeMsg(role, content) {
  return {
    id: Date.now() + Math.random(),
    role,
    content,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export default function ConversationalFormChat({ form, onComplete, onSkip, onClose }) {
  const [language, setLanguage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [fieldIndex, setFieldIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState('language');
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const orderedFields = useMemo(() => sortFieldsForConversation(form.fields), [form.fields]);
  const ui = getUi(language || 'en');
  const currentField = phase === 'questions' ? orderedFields[fieldIndex] : null;
  const progressTotal = orderedFields.length;

  useEffect(() => {
    setMessages([
      makeMsg('assistant', getUi('en').welcome(form.title, form.hindi)),
    ]);
  }, [form]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, phase, fieldIndex]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';

    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    rec.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setInput((prev) => prev + (prev ? ' ' : '') + finalTranscript.trim());
      }
    };

    recognitionRef.current = rec;
  }, [language]);

  const addMessage = (role, content) => {
    setMessages((prev) => [...prev, makeMsg(role, content)]);
  };

  const askNextQuestion = (lang, index, currentAnswers) => {
    const fields = sortFieldsForConversation(form.fields);
    if (index >= fields.length) {
      setPhase('complete');
      addMessage('assistant', getUi(lang).allDone(form.title));
      return;
    }

    const field = fields[index];
    const label = getFieldLabel(field, lang);
    const question = field.type === 'select'
      ? getUi(lang).askSelect(label)
      : getUi(lang).askField(label, !field.required);

    addMessage('assistant', question);
  };

  const handleLanguageSelect = (langId) => {
    const langObj = LANGUAGES.find((l) => l.id === langId);
    setLanguage(langId);
    addMessage('user', langObj.native);
    addMessage('assistant', getUi(langId).languageSelected(langObj.native));
    setPhase('questions');
    setFieldIndex(0);
    setTimeout(() => askNextQuestion(langId, 0, {}), 400);
  };

  const submitAnswer = (rawValue) => {
    if (!currentField || !language) return;

    const userText = (rawValue ?? input).trim();
    if (!userText && currentField.required) return;

    const validation = validateFieldAnswer(currentField, userText, language);
    if (!validation.valid) {
      addMessage('user', userText || '—');
      addMessage('assistant', validation.message);
      setInput('');
      return;
    }

    const displayValue = userText.toLowerCase() === 'skip'
      ? getUi(language).skipped
      : validation.value;

    addMessage('user', userText.toLowerCase() === 'skip' ? 'skip' : userText);

    const newAnswers = { ...answers, [currentField.name]: validation.value };
    setAnswers(newAnswers);

    if (validation.value) {
      addMessage('assistant', getUi(language).recorded(validation.value));
    }

    const nextIndex = fieldIndex + 1;
    setFieldIndex(nextIndex);
    setInput('');

    setTimeout(() => askNextQuestion(language, nextIndex, newAnswers), 500);
  };

  const handleSelectOption = (option) => {
    submitAnswer(option);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert(ui.voiceUnsupported);
      return;
    }
    if (isListening) recognitionRef.current.stop();
    else recognitionRef.current.start();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (phase === 'questions') submitAnswer();
    }
  };

  const handleCreateApplication = () => {
    onComplete(answers);
  };

  return (
    <div
      className="cfc-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="cfc-modal">
        <header className="cfc-header">
          <div className="cfc-header-left">
            <div className="cfc-avatar">
              <FileText size={20} />
            </div>
            <div>
              <div className="cfc-header-title">{ui.headerTitle}</div>
              <div className="cfc-header-sub">
                {form.tag} · {form.title}
              </div>
            </div>
          </div>
          <div className="cfc-header-actions">
            {language && (
              <span className="cfc-lang-badge">
                {LANGUAGES.find((l) => l.id === language)?.native}
              </span>
            )}
            <button type="button" className="cfc-close-btn" onClick={onClose} title="Close">
              <X size={18} />
            </button>
          </div>
        </header>

        {phase === 'questions' && (
          <div className="cfc-progress-bar">
            <div
              className="cfc-progress-fill"
              style={{ width: `${((fieldIndex) / progressTotal) * 100}%` }}
            />
            <span className="cfc-progress-text">
              {ui.progress(Math.min(fieldIndex + 1, progressTotal), progressTotal)}
            </span>
          </div>
        )}

        <div className="cfc-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`cfc-msg-row ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="cfc-msg-avatar bot">F</div>
              )}
              <div className="cfc-msg-bubble">
                <div className="cfc-msg-text">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div className="cfc-msg-time">{msg.time}</div>
              </div>
              {msg.role === 'user' && (
                <div className="cfc-msg-avatar user">U</div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {phase === 'language' && (
          <div className="cfc-language-panel">
            <p className="cfc-language-hint">Select your language / अपनी भाषा चुनें / तुमची भाषा निवडा</p>
            <div className="cfc-language-buttons">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  className="cfc-lang-btn"
                  onClick={() => handleLanguageSelect(lang.id)}
                >
                  <span className="cfc-lang-native">{lang.native}</span>
                  <span className="cfc-lang-label">{lang.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'questions' && currentField?.type === 'select' && currentField.options && (
          <div className="cfc-options-panel">
            <div className="cfc-options-grid">
              {currentField.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="cfc-option-btn"
                  onClick={() => handleSelectOption(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'questions' && (
          <div className="cfc-input-bar">
            <input
              className="cfc-input"
              placeholder={
                currentField?.type === 'select'
                  ? ui.selectOption
                  : ui.placeholder
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button
              type="button"
              className={`cfc-mic-btn ${isListening ? 'listening' : ''}`}
              onClick={toggleListening}
              title="Voice input"
            >
              <Mic size={18} />
            </button>
            <button
              type="button"
              className="cfc-send-btn"
              onClick={() => submitAnswer()}
              disabled={!input.trim() && currentField?.required}
            >
              <Send size={15} />
            </button>
          </div>
        )}

        {phase === 'complete' && (
          <div className="cfc-complete-panel">
            <button type="button" className="cfc-create-btn" onClick={handleCreateApplication}>
              <CheckCircle2 size={18} />
              {ui.createApplication}
            </button>
          </div>
        )}

        <footer className="cfc-footer">
          <button type="button" className="cfc-skip-link" onClick={onSkip}>
            <SkipForward size={14} />
            {ui.skipManual}
          </button>
        </footer>
      </div>
    </div>
  );
}
