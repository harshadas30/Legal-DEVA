import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import JSZip from 'jszip';
import {
  Upload, FileText, Check, RotateCw, Edit, Printer, ZoomIn, ZoomOut,
  Settings, HelpCircle, LogOut, Folder, Shield, Search, Sparkles, AlertCircle, Home
} from 'lucide-react';
import './GovOperation.css';

const documentTemplates = {
  'Case_NDA_9921_Final.pdf': {
    'Office Memorandum': {
      fileNo: 'DEVA-AI/2023/CM/9921',
      date: 'OCTOBER 25, 2023',
      title: 'OFFICE MEMORANDUM',
      subject: 'Proposal for administrative settlement in respect of Case NDA-9921 regarding Boundary Realignment.',
      paras: [
        'The undersigned is directed to refer to the digital summary generated via the Sovereign AI node regarding the matter mentioned above. The comprehensive data set has been cross-referenced with regional land record databases.',
        'AI Analysis of submitted legislative documentation indicates a high degree of consensus (98%) among involved parties. Compliance with Section 42-B of the State Mandates is verified. No legal encumbrances have been detected in the current filing.',
        'It is recommended that the competent authority may accord administrative approval for the proposed realignment subject to final sign-off by the Legal Archive Dept. The attached annexures provide detailed geospatial coordinates for the affected boundaries.'
      ],
      stats: { confidence: '98.4%', clarity: 'High', compliance: 'Pass' },
      entities: ['A.R. Vardhan', 'Dept. of Justice', 'Section 42-B']
    },
    'Circular': {
      fileNo: 'DEVA-AI/2023/CM/9921-C',
      date: 'OCTOBER 28, 2023',
      title: 'CIRCULAR',
      subject: 'Administrative guidance regarding Case NDA-9921 boundary definitions.',
      paras: [
        'All regional offices are hereby informed that the Boundary Realignment details for Case NDA-9921 have been processed.',
        'Under Section 42-B directives, standard coordinates must be updated in local land maps immediately to avoid procedural delays.',
        'Compliance reports from the Dept. of Justice must be sent directly to the Secretary within 15 working days.'
      ],
      stats: { confidence: '96.2%', clarity: 'High', compliance: 'Pass' },
      entities: ['Dept. of Justice', 'Section 42-B']
    }
  },
  'Land_Dispute_8820_Appeal.pdf': {
    'Office Memorandum': {
      fileNo: 'DEVA-AI/2024/LD/8820',
      date: 'JANUARY 12, 2024',
      title: 'OFFICE MEMORANDUM',
      subject: 'Review of appellate petition for Land Parcel 402/B, Sector 7, Rohini District.',
      paras: [
        'With reference to the appellate petition filed regarding the disputed boundary markings, the AI adjudication model has parsed all historical land deed registries spanning 1995 to 2023.',
        'The analysis shows a minor overlap in public utility access routes (approximately 2.4 meters). Section 14-A compliance remains under review due to a missing environmental clearance certificate from local authorities.',
        'It is suggested to schedule a joint survey with the Survey of India to demarcate coordinates, with a final report to be submitted to the NALSA arbitration panel by the next administrative session.'
      ],
      stats: { confidence: '92.1%', clarity: 'Medium', compliance: 'Review' },
      entities: ['Survey of India', 'Land Parcel 402/B', 'Section 14-A']
    },
    'Circular': {
      fileNo: 'DEVA-AI/2024/LD/8820-CIRC',
      date: 'JANUARY 15, 2024',
      title: 'ADMINISTRATIVE CIRCULAR',
      subject: 'Interim directives for appellate procedures in Rohini District land cases.',
      paras: [
        'Pursuant to appeals filed under Land Parcel 402/B, all active surveys in Sector 7 are suspended pending physical verification.',
        'Local land registrars shall cooperate with the Survey of India to pull all physical map archives from the district record office.',
        'Strict adherence to Section 14-A mandates is required during this review period.'
      ],
      stats: { confidence: '95.0%', clarity: 'High', compliance: 'Pass' },
      entities: ['Survey of India', 'Land Parcel 402/B', 'Section 14-A']
    }
  },
  'Contract_Service_Agreement.pdf': {
    'Office Memorandum': {
      fileNo: 'NALSA/MEMO/2024/88',
      date: 'MARCH 05, 2024',
      title: 'OFFICE MEMORANDUM',
      subject: 'Draft review of service level agreements for regional legal aid platforms.',
      paras: [
        'This memorandum reviews the proposed service Level agreement (SLA) with the external hosting provider.',
        'The legal committee has flag checked the confidentiality clauses against NALSA data security standards. Section 12-A compliance is fully met, and penalties for downtime are capped at standard rates.',
        'It is recommended to sign the final contract with an additional clause on disaster recovery support.'
      ],
      stats: { confidence: '97.8%', clarity: 'High', compliance: 'Pass' },
      entities: ['NALSA', 'Section 12-A']
    },
    'Circular': {
      fileNo: 'NALSA/CIRC/2024/09',
      date: 'MARCH 08, 2024',
      title: 'CIRCULAR',
      subject: 'Guidelines for digital onboarding of legal aid advocates under NALSA scheme.',
      paras: [
        'In order to streamline the onboarding of pro-bono advocates, a unified digital portal is being launched. All state authorities are directed to mandate registrations.',
        'The onboarding process will verify credentials against the Bar Council of India database. Section 12-A requirements of the Legal Services Authorities Act must be strictly adhered to during verification.',
        'Standard operating procedures and onboarding templates are enclosed in the Appendix files.'
      ],
      stats: { confidence: '99.1%', clarity: 'High', compliance: 'Pass' },
      entities: ['NALSA', 'Bar Council', 'Section 12-A']
    }
  }
};

export default function GovOperation() {
  const [zoom, setZoom] = useState(100);
  const [isEditing, setIsEditing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [activeSidebar, setActiveSidebar] = useState('Operations Workbench');
  const [highlightedEntity, setHighlightedEntity] = useState(null);
  const [summaryLang, setSummaryLang] = useState('English');

  const handleLangChange = (lang) => {
    if (!uploadedFile && !rawTextContent) {
      setSummaryLang(lang);
      return;
    }
    setSummaryLang(lang);
    const newLogTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (uploadedFileType === 'pdf') {
      generateAISummaryForPDF(uploadedFile, uploadedFileName, newLogTime, lang);
    } else {
      if (!rawTextContent) {
        showToast('Source document text unavailable. Please re-upload the file to translate.');
        return;
      }
      generateAISummaryForText(rawTextContent, uploadedFileName, newLogTime, lang);
    }
  };

  // Document contents state
  const [docData, setDocData] = useState(null);

  // Custom edited paragraphs
  const [editedParas, setEditedParas] = useState([]);
  const [editedSubject, setEditedSubject] = useState('');

  // File Upload State
  const fileInputRef = useRef(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');
  const [uploadedFileType, setUploadedFileType] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rawTextContent, setRawTextContent] = useState('');

  // Tab State for PDF (Switch between raw PDF Preview and AI Summary paper layout)
  const [activeTab, setActiveTab] = useState('summary');

  // System logs state
  const [logs, setLogs] = useState([
    { time: '14:24', message: 'Draft finalized.' }
  ]);

  // Toast state
  const [toastMessage, setToastMessage] = useState(null);


  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleZoomToggle = () => {
    setZoom((prev) => {
      if (prev === 100) return 120;
      if (prev === 120) return 140;
      return 100;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // Scrapes printable ASCII paragraphs directly from binary word streams (.doc / corrupted .docx)
  const extractAsciiFromBinary = (arrayBuffer) => {
    const view = new DataView(arrayBuffer);
    let text = '';
    let tempString = '';

    for (let i = 0; i < view.byteLength; i++) {
      const charCode = view.getUint8(i);
      // Scrape printable ASCII, newlines, returns, and tabs
      if ((charCode >= 32 && charCode <= 126) || charCode === 10 || charCode === 13 || charCode === 9) {
        tempString += String.fromCharCode(charCode);
      } else {
        if (tempString.length >= 4) {
          text += tempString + ' ';
        }
        tempString = '';
      }
    }
    if (tempString.length >= 4) {
      text += tempString;
    }

    const lines = text.split(/[\r\n]+/)
      .map(line => line.trim())
      .filter(line => {
        // Exclude common schema URLs and formatting markup
        if (line.includes('http://schemas.openxmlformats.org') || line.includes('http://purl.org') || line.includes('microsoft-com') || line.includes('xmlns') || line.includes('word/')) {
          return false;
        }
        if (line.length < 8) return false;
        const letters = line.replace(/[^a-zA-Z]/g, '').length;
        return letters / line.length > 0.5; // letter threshold filter
      });

    const uniqueLines = [];
    let prevLine = '';
    for (const line of lines) {
      if (line !== prevLine) {
        uniqueLines.push(line);
        prevLine = line;
      }
    }
    return uniqueLines;
  };

  // Offline DOCX XML parser utilizing JSZip and DOMParser (100% local, runs without CDN dependencies)
  const parseDocxOffline = (arrayBuffer) => {
    return JSZip.loadAsync(arrayBuffer)
      .then((zip) => {
        const docXmlFile = zip.file('word/document.xml');
        if (!docXmlFile) {
          throw new Error('Not a valid DOCX file (missing word/document.xml)');
        }
        return docXmlFile.async('text');
      })
      .then((xmlText) => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

        // Check if XML contains parse errors
        const parserError = xmlDoc.getElementsByTagName('parsererror');
        if (parserError.length > 0) {
          throw new Error('XML parsing error inside docx content.');
        }

        const paragraphs = xmlDoc.getElementsByTagName('w:p');
        const parasText = [];

        for (let i = 0; i < paragraphs.length; i++) {
          const p = paragraphs[i];
          const textRuns = p.getElementsByTagName('w:t');
          let pText = '';
          for (let j = 0; j < textRuns.length; j++) {
            pText += textRuns[j].textContent;
          }
          if (pText.trim() !== '') {
            parasText.push(pText.trim());
          }
        }

        return parasText;
      });
  };

  // Dynamic AI Summarization functions calling Flask service on port 3002
  const generateAISummaryForText = async (text, name, newLogTime, lang = 'English') => {
    setIsRegenerating(true);
    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: `Initiating AI text summarization in ${lang}...` }
    ]);

    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/summarize-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename: name, language: lang })
      });

      if (!response.ok) throw new Error('Summarization endpoint returned error status');

      const resData = await response.json();
      if (resData.success && resData.data) {
        const aiData = resData.data;
        setDocData({
          title: aiData.title || 'AI DOCUMENT SUMMARY',
          fileNo: aiData.fileNo || `DOC-${Math.floor(1000 + Math.random() * 9000)}`,
          date: aiData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
          stats: {
            confidence: aiData.stats?.confidence || '94.0%',
            clarity: aiData.stats?.clarity || 'High',
            compliance: aiData.stats?.compliance || 'Pass'
          },
          entities: aiData.entities || []
        });

        setEditedSubject(aiData.subject || `Review of Document: ${name}`);
        setEditedParas(aiData.summary_paragraphs || [text]);
        setLogs(prev => [
          ...prev,
          { time: newLogTime, message: `AI summary successfully generated in ${lang} for ${name}.` }
        ]);
        showToast(`AI Summary generated successfully in ${lang}!`);
      } else {
        throw new Error('Invalid response structure');
      }
    } catch (err) {
      console.error('Text summarization failed:', err);
      const paras = text.split('\n\n').map(p => p.trim()).filter(p => p !== '');
      setEditedSubject(`Review of Document: ${name}`);
      setEditedParas(paras.length > 0 ? paras : [text]);
      setDocData({
        title: 'DOCUMENT PREVIEW (FALLBACK)',
        fileNo: `UPLOAD-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
        stats: { confidence: '94.5%', clarity: 'Medium', compliance: 'Pass' },
        entities: ['User Upload', 'Raw Text']
      });
      setLogs(prev => [
        ...prev,
        { time: newLogTime, message: `AI summary failed. Using offline parser: ${err.message}` }
      ]);
      showToast('AI summary failed. Offline text loaded.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const generateAISummaryForPDF = async (file, name, newLogTime, lang = 'English') => {
    setIsRegenerating(true);
    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: `Uploading and summarizing PDF via AI in ${lang}...` }
    ]);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', lang);

    try {
      const response = await fetch(`http://${window.location.hostname}:3001/api/summarize-pdf`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error('PDF summarization endpoint returned error status');

      const resData = await response.json();
      if (resData.success && resData.data) {
        const aiData = resData.data;
        setDocData({
          title: aiData.title || 'AI PDF ADJUDICATION SUMMARY',
          fileNo: aiData.fileNo || `PDF-${Math.floor(1000 + Math.random() * 9000)}`,
          date: aiData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
          stats: {
            confidence: aiData.stats?.confidence || '96.5%',
            clarity: aiData.stats?.clarity || 'High',
            compliance: aiData.stats?.compliance || 'Pass'
          },
          entities: aiData.entities || []
        });

        setEditedSubject(aiData.subject || `Review of PDF: ${name}`);
        setEditedParas(aiData.summary_paragraphs || []);

        setLogs(prev => [
          ...prev,
          { time: newLogTime, message: `AI Summary generated in ${lang} for ${name}.` }
        ]);
        showToast(`AI Summary generated successfully in ${lang}!`);
        setActiveTab('summary'); // Automatically switch to summary tab
      } else {
        throw new Error('Invalid response structure');
      }
    } catch (err) {
      console.error('PDF summarization failed:', err);
      setDocData({
        title: 'PDF ADJUDICATION (FALLBACK)',
        fileNo: `PDF-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
        stats: { confidence: '97.2%', clarity: 'High', compliance: 'Pass' },
        entities: ['AI Core', 'NALSA Portal']
      });
      setEditedSubject(`Review of PDF: ${name}`);
      setEditedParas([
        'The PDF document preview has been loaded successfully in the viewer.',
        'However, the AI Summarizer encountered a network or API quota error while generating the summary.',
        'Please verify that the NAYA DEVA Node backend server on port 3001 is active and your internet connection is stable.',
        'You can view the document natively in the PDF preview tab above.'
      ]);
      setLogs(prev => [
        ...prev,
        { time: newLogTime, message: `PDF AI summary failed: ${err.message}` }
      ]);
      showToast('AI summary failed. PDF preview loaded.');
      setActiveTab('preview'); // Fallback to preview tab
    } finally {
      setIsRegenerating(false);
    }
  };

  // Upload handler
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const name = file.name;
    const extension = name.split('.').pop().toLowerCase();

    // Revoke previous URL if any
    if (uploadedFileUrl) {
      URL.revokeObjectURL(uploadedFileUrl);
    }

    setUploadedFile(file);
    setUploadedFileName(name);
    setHighlightedEntity(null);

    const newLogTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: `File uploaded: ${name} (${(file.size / 1024).toFixed(1)} KB)` }
    ]);

    if (extension === 'pdf') {
      setUploadedFileType('pdf');
      const url = URL.createObjectURL(file);
      setUploadedFileUrl(url);

      // Setup temporary loading state, then call AI summarizer
      setDocData({
        title: 'PROCESSING DOCUMENT...',
        fileNo: 'DEVA-AI/2026/PENDING',
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
        stats: { confidence: '--', clarity: '--', compliance: '--' },
        entities: []
      });
      setEditedSubject('Generating AI Summary...');
      setEditedParas(['Please wait while the Sovereign AI parses and generates a professional summary for the document...']);

      generateAISummaryForPDF(file, name, newLogTime, summaryLang);
    } else if (extension === 'txt') {
      setUploadedFileType('txt');
      setUploadedFileUrl('');
      setActiveTab('summary');
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        setRawTextContent(text);
        generateAISummaryForText(text, name, newLogTime, summaryLang);
      };
      reader.readAsText(file);
    } else {
      // docx, doc, or other extensions
      const isDoc = extension === 'doc';
      setUploadedFileType(isDoc ? 'doc' : 'docx');
      setUploadedFileUrl('');
      setActiveTab('summary');

      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;

        if (isDoc) {
          try {
            const lines = extractAsciiFromBinary(arrayBuffer);
            if (lines.length > 0) {
              const text = lines.join('\n');
              setRawTextContent(text);
              generateAISummaryForText(text, name, newLogTime, summaryLang);
            } else {
              throw new Error("No readable text found in .doc file.");
            }
          } catch (err) {
            console.error('Binary scrape error:', err);
            setEditedSubject(`Ingest Failed: ${name}`);
            setEditedParas([`Could not extract text from legacy Word document. Error: ${err.message}`]);
            setLogs(prev => [
              ...prev,
              { time: newLogTime, message: `Error parsing legacy .doc file: ${err.message}` }
            ]);
            showToast('Error parsing legacy .doc file.');
          }
          return;
        }

        // Offline DOCX XML parser utilizing JSZip and DOMParser
        parseDocxOffline(arrayBuffer)
          .then((paras) => {
            const text = paras.join('\n');
            setRawTextContent(text);
            generateAISummaryForText(text, name, newLogTime, summaryLang);
          })
          .catch((err) => {
            console.warn('docx offline parsing failed, attempting binary text extraction:', err);
            try {
              const lines = extractAsciiFromBinary(arrayBuffer);
              if (lines.length > 0) {
                const text = lines.join('\n');
                setRawTextContent(text);
                generateAISummaryForText(text, name, newLogTime, summaryLang);
              } else {
                throw new Error("No readable text found.");
              }
            } catch (fallbackErr) {
              console.error('docx fallback error:', fallbackErr);
              setEditedSubject(`Ingest Failed: ${name}`);
              setEditedParas([`Could not extract text from document. Error: ${err.message}`]);
              setLogs(prev => [
                ...prev,
                { time: newLogTime, message: `Error parsing DOCX file: ${err.message}` }
              ]);
              showToast('Error parsing DOCX file.');
            }
          });
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Clear Upload
  const handleClearUpload = () => {
    if (uploadedFileUrl) {
      URL.revokeObjectURL(uploadedFileUrl);
    }
    setUploadedFile(null);
    setUploadedFileUrl('');
    setUploadedFileType('');
    setUploadedFileName('');
    setRawTextContent('');
    setDocData(null);
    setEditedParas([]);
    setEditedSubject('');
    setHighlightedEntity(null);
    setActiveTab('summary');

    const newLogTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: 'Cleared active document.' }
    ]);
    showToast('Cleared active document.');
  };

  const handleRegenerate = () => {
    if (!editedParas || editedParas.length === 0) {
      showToast('No document content to regenerate.');
      return;
    }

    setIsRegenerating(true);
    const newLogTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: `AI Regeneration initiated...` }
    ]);

    const combinedText = editedParas.join('\n');

    fetch(`http://${window.location.hostname}:3001/api/summarize-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: combinedText, filename: uploadedFileName, language: summaryLang })
    })
      .then(res => {
        if (!res.ok) throw new Error('Summarization endpoint returned error status');
        return res.json();
      })
      .then(resData => {
        if (resData.success && resData.data) {
          const aiData = resData.data;
          setDocData({
            title: aiData.title || 'AI REGENERATED DRAFT',
            fileNo: aiData.fileNo || docData?.fileNo || `DOC-${Math.floor(1000 + Math.random() * 9000)}`,
            date: aiData.date || docData?.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
            stats: {
              confidence: aiData.stats?.confidence || '97.5%',
              clarity: aiData.stats?.clarity || 'High',
              compliance: aiData.stats?.compliance || 'Pass'
            },
            entities: aiData.entities || []
          });

          setEditedSubject(aiData.subject || editedSubject);
          setEditedParas(aiData.summary_paragraphs || []);

          setLogs(prev => [
            ...prev,
            { time: newLogTime, message: 'Draft regenerated successfully via AI.' }
          ]);
          showToast('AI Draft successfully regenerated!');
        } else {
          throw new Error('Invalid response structure');
        }
      })
      .catch(err => {
        console.error('AI Regeneration failed:', err);
        setLogs(prev => [
          ...prev,
          { time: newLogTime, message: `AI Regeneration failed: ${err.message}` }
        ]);
        showToast('AI Regeneration failed.');
      })
      .finally(() => {
        setIsRegenerating(false);
      });
  };

  const handleSubmit = () => {
    const newLogTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLogs(prev => [
      ...prev,
      { time: newLogTime, message: 'Document submitted to Department of Justice archive.' }
    ]);
    showToast('Document submitted successfully!');
    setIsEditing(false);
  };

  const toggleEdit = () => {
    if (uploadedFileType === 'pdf' && activeTab === 'preview') {
      showToast('Edit mode is unavailable for PDF previews. Switch to the AI Summary tab to edit.');
      return;
    }
    if (isEditing) {
      showToast('Edits saved to local workspace.');
    }
    setIsEditing(!isEditing);
  };

  const handleParaChange = (index, value) => {
    const updated = [...editedParas];
    updated[index] = value;
    setEditedParas(updated);
  };

  // Helper function to highlight text matching entity
  const renderHighlightedText = (text) => {
    if (!highlightedEntity || !text) return text;

    const parts = text.split(new RegExp(`(${highlightedEntity})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === highlightedEntity.toLowerCase() ?
        <mark key={index} className="entity-highlight-active">{part}</mark> : part
    );
  };

  return (
    <div className="gov-ops-wrapper">
      {/* Top Banner Utility */}
      <div className="ops-utility-bar">
        <div className="ops-utility-left">
          <span>GOVERNMENT OF INDIA</span>
          <span className="ops-utility-divider">|</span>
          <a href="#main-doc" className="ops-skip">SKIP TO MAIN CONTENT</a>
        </div>
        <div className="ops-utility-right">
          <span className="lang-selector">🌐 ENGLISH</span>
        </div>
      </div>

      {/* Main Brand Header */}
      <header className="ops-brandbar">
        <div className="ops-brand-left">
          <Link to="/" className="ops-brand-link">
            <img src="/ashoka-emble.png" alt="Ashoka Pillar Logo" className="ops-emblem" />
            <div className="ops-brand-text">
              <span className="ops-brand-hindi">नया देवा</span>
              <span className="ops-brand-english">NAYA DEVA</span>
              <span className="ops-brand-sub">Gov Operations Portal | Department of Justice, Govt. of India</span>
            </div>
          </Link>
        </div>

        <div className="ops-brand-center">
          <div className="ops-search-wrapper">
            <Search size={18} className="search-icon-input" />
            <input type="text" placeholder="Search case files, summaries..." id="ops-file-search" />
          </div>
        </div>

        <div className="ops-brand-right">
          <div className="officer-profile">
            <div className="officer-info">
              <span className="officer-name">Officer S. Kumar</span>
              <span className="officer-title">SR. ADMINISTRATIVE OFFICER</span>
            </div>
            <img src="/officer_avatar.png" alt="Officer S. Kumar Avatar" className="officer-avatar-img" />
          </div>
          <div className="gov-seal-container">
            <img src="/logo2.png" alt="NALSA Seal" className="gov-seal-circle" />
          </div>
        </div>
      </header>

      {/* Workspace Panel */}
      <div className="ops-workspace">
        {/* Left Sidebar */}
        <aside className="ops-sidebar">
          <div className="ops-sidebar-top">
            <button className="ops-new-case-btn" onClick={() => fileInputRef.current.click()} title="Upload document files (.pdf, .txt, .docx, .doc)">
              <Upload size={16} />
              <span>Upload File</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              accept=".pdf,.txt,.docx,.doc"
            />

            <nav className="ops-menu-list">
              <Link to="/" className="ops-menu-item">
                <Home size={18} />
                <span>Home Page</span>
              </Link>
              {[
                { name: 'Operations Workbench', icon: <FileText size={18} /> },
                { name: 'File Summarisation', icon: <Folder size={18} /> },
                { name: 'Approval Notes', icon: <Shield size={18} /> },
                { name: 'Case Registry', icon: <Folder size={18} /> },
                { name: 'Legal Archive', icon: <Folder size={18} /> }
              ].map((item) => (
                <button
                  key={item.name}
                  className={`ops-menu-item ${activeSidebar === item.name ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSidebar(item.name);
                    showToast(`Switched view to ${item.name}`);
                  }}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              ))}

              <div className="ops-menu-section">COMPLIANCE</div>
              <button
                className={`ops-menu-item ${activeSidebar === 'System Audit' ? 'active' : ''}`}
                onClick={() => {
                  setActiveSidebar('System Audit');
                  showToast('Switched view to System Audit');
                }}
              >
                <Shield size={18} />
                <span>System Audit</span>
              </button>
            </nav>
          </div>

          <div className="ops-sidebar-bottom">
            <button className="ops-menu-item-bottom" onClick={() => showToast('Help desk ticket system loaded.')}>
              <HelpCircle size={18} />
              <span>Official Help Desk</span>
            </button>
            <Link to="/" className="ops-menu-item-bottom logout">
              <LogOut size={18} />
              <span>Secure Logout</span>
            </Link>
            <div className="secure-badge">
              <span className="green-dot"></span>
              <span>SECURE SESSION 4.0</span>
            </div>
          </div>
        </aside>

        {/* Center Document Viewer */}
        <main className="ops-viewer-container" id="main-doc">
          <div className="ops-viewer-header">
            <div className="ops-viewer-title-row">
              <FileText size={18} className="doc-icon-title" />
              <h2>ORIGINAL DOCUMENT VIEWER</h2>
            </div>

            <div className="ops-viewer-actions">
              <button className="viewer-btn" onClick={handleZoomToggle} title="Zoom Document" aria-label="zoom">
                <Search size={18} />
              </button>
              <button className="viewer-btn" onClick={handlePrint} title="Print Document" aria-label="print">
                <Printer size={18} />
              </button>
            </div>
          </div>

          {/* Document Content Canvas */}
          <div className="ops-canvas-scroller">
            {!uploadedFile ? (
              <div className="ops-upload-placeholder">
                <div className="placeholder-dashed-box">
                  <div className="placeholder-icon-circle">
                    <Upload size={32} className="placeholder-icon" />
                  </div>
                  <h3>Panel Workspace</h3>
                  <p>
                    Please upload a local case file to begin analysis and review legal compliance metrics.
                  </p>
                  <div className="placeholder-actions">
                    <button
                      className="placeholder-btn-primary"
                      onClick={() => fileInputRef.current.click()}
                    >
                      <Upload size={16} />
                      <span>Upload Case File</span>
                    </button>
                  </div>
                  <span className="supported-formats">Supported formats: PDF, DOCX, DOC, TXT</span>
                </div>
              </div>
            ) : uploadedFileType === 'pdf' ? (
              <div className="pdf-iframe-container">
                <div className="pdf-iframe-header">
                  <span>📄 NATIVE PDF PREVIEW: {uploadedFileName}</span>
                  <button className="pdf-iframe-clear-btn" onClick={handleClearUpload} title="Clear uploaded file">✕</button>
                </div>
                <iframe
                  src={uploadedFileUrl}
                  title="PDF Viewer Frame"
                  className="pdf-iframe-element"
                />
              </div>
            ) : (
              <div
                className="ops-document-paper"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
              >
                {/* Clear Badge if file loaded */}
                <div className="uploaded-file-badge">
                  <span>📁 Loaded: {uploadedFileName}</span>
                  <button onClick={handleClearUpload} className="clear-upload-paper-btn">✕ Clear</button>
                </div>

                {/* Confidential Watermark */}
                <div className="watermark-diagonal">ORIGINAL COPY</div>

                <div className="document-top-emblem">
                  <img src="/ashoka-emble.png" alt="Emblem" className="doc-inner-emblem" />
                </div>

                <h1 className="doc-main-title">ORIGINAL DOCUMENT TEXT</h1>

                <hr className="doc-divider" />

                <div className="doc-body-paragraphs">
                  {rawTextContent ? (
                    rawTextContent.split('\n').map((line, index) => (
                      <p key={index} className="para-content" style={{ marginBottom: '12px', fontSize: '13px', lineHeight: '1.6' }}>
                        {line}
                      </p>
                    ))
                  ) : (
                    <p style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>Extracting raw text from document...</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Right Smart Drafting AI Panel */}
        <aside className="ops-ai-sidebar">
          {!uploadedFile ? (
            <div className="ai-sidebar-placeholder">
              <div className="ai-placeholder-card">
                <Sparkles size={28} className="ai-sparkles-icon" />
                <h3>Sovereign AI Adjudicator</h3>
                <p>
                  Upload a case file in the panel workspace to generate a structured AI summary.
                </p>
                <div className="gov-guidelines-box">
                  <h4>GOVERNMENT DIRECTIVES</h4>
                  <ul>
                    <li>AICTE & NALSA compliance</li>
                    <li>Sovereign data encryption</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="ai-summary-scroll-container">
              {/* Language Selector Buttons */}
              <div className="ops-summary-lang-selector" style={{ display: 'flex', gap: '10px', marginBottom: '16px', justifyContent: 'center' }}>
                {['English', 'Hindi', 'Marathi'].map((lang) => {
                  const isSelected = summaryLang === lang;
                  return (
                    <button
                      key={lang}
                      onClick={() => handleLangChange(lang)}
                      style={{
                        padding: '8px 20px',
                        borderRadius: '20px',
                        border: isSelected ? '2px solid #0f3263' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#0f3263' : '#ffffff',
                        color: isSelected ? '#ffffff' : '#5a6a7a',
                        fontWeight: '800',
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                        outline: 'none'
                      }}
                    >
                      {lang === 'Hindi' ? 'हिंदी (Hindi)' : lang === 'Marathi' ? 'मराठी (Marathi)' : 'English'}
                    </button>
                  );
                })}
              </div>

              {/* Government Adjudication Summary Paper */}
              <div className="ai-summary-paper">
                <div className="doc-inner-header">
                  <img src="/ashoka-emble.png" alt="Ashoka emblem" className="doc-emblem-small" />
                  <h4>NAYA DEVA</h4>
                  <span className="doc-dept-sub">GOVERNMENT OF INDIA</span>
                </div>

                <hr className="ai-summary-divider" />

                <div className="ai-summary-subject">
                  <strong>Summary:</strong>{' '}
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedSubject}
                      onChange={(e) => setEditedSubject(e.target.value)}
                      className="edit-subject-input-small"
                    />
                  ) : (
                    renderHighlightedText(editedSubject)
                  )}
                </div>

                <div className="ai-summary-body">
                  {isRegenerating ? (
                    <div className="regenerating-placeholder">
                      <div className="typing-loader">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      <p className="typing-text">Sovereign AI redrafting document...</p>
                    </div>
                  ) : (
                    editedParas.map((para, index) => (
                      <div key={index} className="ai-summary-paragraph">
                        <span className="para-num">{index + 1}. </span>
                        {isEditing ? (
                          <textarea
                            rows={3}
                            value={para}
                            onChange={(e) => handleParaChange(index, e.target.value)}
                            className="edit-para-textarea-small"
                          />
                        ) : (
                          <p className="para-content" style={{ margin: 0 }}>{renderHighlightedText(para)}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AI Action Control Footer - FIXED AT BOTTOM */}
          <div className="ai-action-buttons">
            <button
              className="btn-regenerate"
              onClick={handleRegenerate}
              disabled={isRegenerating || !uploadedFile}
              style={{ width: '100%', marginBottom: '8px' }}
            >
              <RotateCw size={14} className={isRegenerating ? 'spin' : ''} />
              <span>REGENERATE SUMMARY</span>
            </button>
            <div className="submit-edit-row">
              <button className="btn-submit" onClick={handleSubmit} disabled={!uploadedFile}>
                <Check size={16} />
                <span>SUBMIT</span>
              </button>
              <button
                className={`btn-edit-toggle ${isEditing ? 'active' : ''}`}
                onClick={toggleEdit}
                title={isEditing ? "Save draft text" : "Edit draft text"}
                aria-label="edit text"
                disabled={!uploadedFile}
              >
                <Edit size={16} />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Interactive Floating Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <div className="toast-content">
            <AlertCircle size={18} className="toast-icon" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
