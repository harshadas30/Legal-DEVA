import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import './TrackCase.css';
import { Link } from 'react-router-dom';
import {
  Home,
  Folder,
  Search,
  Bot,
  Headphones,
  Scale,
  ShieldCheck,
  RefreshCw,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Bell,
  HelpCircle,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  XCircle,
  Loader2,
  Building2,
  User,
  Users,
  Calendar,
  MapPin,
  Gavel,
  Hash,
  Info,
} from 'lucide-react';

// ── Backend URL ──
const BACKEND_URL = `http://${window.location.hostname}:3001`;

// ── Safe field extractor from nested objects ──
function getField(obj, ...paths) {
  for (const path of paths) {
    let value = obj;
    for (const key of path.split('.')) {
      value = value?.[key];
    }
    if (value !== null && value !== undefined && value !== '') return value;
  }
  return null;
}

// ── Format date strings nicely ──
function fmtDate(raw) {
  if (!raw) return '—';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw; // Return as-is if not parseable
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Map case status to timeline stage ──
function getTimelineStage(status) {
  if (!status) return 2;
  const s = status.toLowerCase();
  if (s.includes('disposed') || s.includes('decided') || s.includes('closed')) return 5;
  if (s.includes('final') || s.includes('judgment') || s.includes('order')) return 4;
  if (s.includes('argument') || s.includes('evidence') || s.includes('witness')) return 3;
  if (s.includes('pending') || s.includes('hearing')) return 3;
  if (s.includes('registered') || s.includes('register')) return 2;
  return 2;
}

// ── Timeline steps ──
const TIMELINE_STEPS = ['Filed', 'Registered', 'In Progress', 'Arguments', 'Final Order'];

// ── Status badge color ──
function statusColor(status) {
  if (!status) return '#888';
  const s = status.toLowerCase();
  if (s.includes('disposed') || s.includes('decided')) return '#16a34a';
  if (s.includes('pending')) return '#f47920';
  if (s.includes('listed')) return '#2563eb';
  return '#0f3263';
}

export default function TrackCase() {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', isCollapsed);
  }, [isCollapsed]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [activeSearchTab, setActiveSearchTab] = useState('cnr');
  const [cnrNumber, setCnrNumber]             = useState('');
  const [searchLoading, setSearchLoading]     = useState(false);
  const [apiData, setApiData]                 = useState(null);
  const [apiError, setApiError]               = useState(null);
  const [summaryLoading, setSummaryLoading]   = useState(false);
  const [selectedLang, setSelectedLang]       = useState('English');
  const [summaries, setSummaries]             = useState({});

  // Case Number Form Fields
  const [state, setState]             = useState('');
  const [district, setDistrict]       = useState('');
  const [courtComplex, setCourtComplex] = useState('');
  const [caseType, setCaseType]       = useState('');
  const [caseNumber, setCaseNumber]   = useState('');
  const [caseYear, setCaseYear]       = useState('');

  // ── Fetch summary from backend ──
  const fetchSummary = async (caseData, lang = 'English') => {
    if (summaries[lang]) return;

    setSummaryLoading(true);
    try {
      const backendLang = lang === 'हिंदी' ? 'Hindi' : lang === 'मराठी' ? 'Marathi' : 'English';
      const res = await fetch(`${BACKEND_URL}/api/case/summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ caseData, language: backendLang }),
      });
      const json = await res.json();
      if (res.ok && json.summary) {
        setSummaries(prev => ({ ...prev, [lang]: json.summary }));
      } else {
        setSummaries(prev => ({ ...prev, [lang]: 'Could not generate case summary at this time.' }));
      }
    } catch (err) {
      console.error('Error fetching summary:', err);
      setSummaries(prev => ({ ...prev, [lang]: 'Error generating AI summary.' }));
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleLangChange = (lang) => {
    setSelectedLang(lang);
    if (!summaries[lang] && apiData) {
      fetchSummary(apiData, lang);
    }
  };

  // ── Call backend proxy ──
  const fetchCase = async (cnr) => {
    setSearchLoading(true);
    setApiData(null);
    setApiError(null);
    setSummaries({});
    setSummaryLoading(false);
    setSelectedLang('English');

    try {
      const res = await fetch(`${BACKEND_URL}/api/case/${cnr}`);
      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.message || `Error ${res.status}`);
      }

      setApiData(json);
      fetchSummary(json, 'English');
    } catch (err) {
      setApiError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleCnrSearch = (e) => {
    e.preventDefault();
    if (!cnrNumber.trim()) return;
    fetchCase(cnrNumber.trim().toUpperCase());
  };

  const handleCaseSearch = (e) => {
    e.preventDefault();
    const syntheticCnr = `${state.substring(0, 2).toUpperCase()}${district.substring(0, 2).toUpperCase()}${caseNumber.padStart(6, '0')}${caseYear}`;
    setCnrNumber(syntheticCnr);
    fetchCase(syntheticCnr);
  };

  // ── Parse the API response into flat fields ──
  const cd  = apiData?.data?.courtCaseData || apiData?.data?.case_details || apiData?.case_details || apiData?.data || {};
  const raw = apiData || {};

  const caseTitle       = getField(cd, 'caseType', 'case_type', 'caseNumber', 'cnr_number') || cnrNumber;
  const caseStatus      = getField(cd, 'caseStatus', 'case_status', 'status') || '—';
  const courtName       = getField(cd, 'courtName', 'court_name', 'court') || '—';
  const districtName    = getField(cd, 'district', 'district_name', 'districtName') || '—';
  const stateName       = getField(cd, 'state', 'state_name', 'stateName') || '—';
  const judgeName       = getField(cd, 'judge', 'judge_name', 'judgeName', 'courtNumberAndJudge') || '—';
  const filingDate      = fmtDate(getField(cd, 'filingDate', 'filing_date', 'dateOfFiling'));
  const regDate         = fmtDate(getField(cd, 'registrationDate', 'registration_date', 'dateOfRegistration'));
  const nextHearing     = fmtDate(getField(cd, 'nextHearingDate', 'next_hearing_date', 'nextDateOfHearing'));
  const purposeOfHearing = getField(cd, 'purposeOfHearing', 'purpose_of_hearing', 'purposeOfNextHearing') || '—';
  const decisionDate    = fmtDate(getField(cd, 'decisionDate', 'decision_date', 'dateOfDecision'));
  const disposalNature  = getField(cd, 'natureOfDisposal', 'nature_of_disposal') || '—';

  // Parties (can be arrays or strings)
  const petitioners  = getField(cd, 'petitioner', 'petitioners', 'petitioner_advocate') || getField(raw, 'petitioner') || [];
  const respondents  = getField(cd, 'respondent', 'respondents', 'respondent_advocate') || getField(raw, 'respondent') || [];
  const hearings     = getField(cd, 'historyOfCaseHearings', 'hearing', 'hearing_details', 'hearings') || getField(raw, 'hearing_details') || [];

  const firstPetitioner  = Array.isArray(petitioners)  ? petitioners[0]  : petitioners;
  const firstRespondent  = Array.isArray(respondents)   ? respondents[0]  : respondents;

  const petitionerName  = getField(firstPetitioner, 'name', 'petitioner_name', 'petitionerName') || (typeof firstPetitioner === 'string' ? firstPetitioner : '—');
  const petitionerAdv   = getField(firstPetitioner, 'advocate_name', 'advocateName', 'advocate') || '—';
  const respondentName  = getField(firstRespondent, 'name', 'respondent_name', 'respondentName') || (typeof firstRespondent === 'string' ? firstRespondent : '—');
  const respondentAdv   = getField(firstRespondent, 'advocate_name', 'advocateName', 'advocate') || '—';

  const timelineStage   = getTimelineStage(caseStatus);
  const displayCnr      = getField(cd, 'cnrNumber', 'cnr_number', 'caseNumber') || cnrNumber;

  return (
    <div className="tc-container">
      <div className="tc-layout-wrapper">
        {/* ── Left Sidebar ── */}
        <aside className={`tc-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
          <div className="tc-sidebar-top">
            <div className="tc-sidebar-header">
              <Link to="/" className="tc-logo-link">
                <div className="tc-logo-icon">
                  <Scale size={24} color="#fff" />
                </div>
                <div className="tc-logo-text">
                  <span className="tc-brand-name">Legal DEVA</span>
                  <span className="tc-brand-sub">AI Judicial Portal</span>
                </div>
              </Link>
              <button 
                className="tc-collapse-btn" 
                onClick={() => setIsCollapsed(!isCollapsed)}
                title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              >
                {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            </div>

            <nav className="tc-side-menu">
              <Link to="/" className="tc-menu-item"><Home size={18} /> <span>Home</span></Link>
              <Link to="/track-case" className="tc-menu-item active"><Folder size={18} /> <span>My Cases</span></Link>
              <Link to="/track-case" className="tc-menu-item"><Search size={18} /> <span>Track Court Case</span></Link>
              <a href="#ai-assistant" className="tc-menu-item"><Bot size={18} /> <span>AI Legal Assistant</span></a>
              <a href="#helpdesk" className="tc-menu-item tc-menu-helpdesk">
                <div className="tc-menu-helpdesk-main">
                  <Headphones size={18} /> <span>Multilingual Help Desk</span>
                </div>
                <span className="tc-menu-helpdesk-sub">Voice + Chat support in Marathi, Hindi, Gujarati, Kannada, English</span>
              </a>
              <Link to="/nari-nyaya" className="tc-menu-item"><Scale size={18} /> <span>Know Your Rights</span></Link>
            </nav>
          </div>
          <button className="tc-sidebar-btn">Start New Filing</button>
        </aside>

        <div className="tc-main-wrapper">
          {/* ── Top Navbar ── */}
          <header className="tc-header">
            <div className="tc-header-left">
              <div className="tc-page-title">Case Search</div>
              <nav className="tc-top-nav">
                <a href="#dashboard">Dashboard</a>
                <a href="#casesearch" className="active">Case Search</a>
                <a href="#efiling">E Filing</a>
                <a href="#judgments">Judgments</a>
                <a href="#causelist">Cause List</a>
              </nav>
            </div>
            <div className="tc-header-right">
              <div className="tc-nav-icon-btn"><Bell size={20} /><span className="tc-notif-dot" /></div>
              <div className="tc-nav-icon-btn"><HelpCircle size={20} /></div>
              <div className="tc-user-profile">
                <img
                  src="/avatar_placeholder.png"
                  alt="User Profile"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'; }}
                />
              </div>
            </div>
          </header>

          <main className="tc-main">
            {/* ── Hero ── */}
            <section className="tc-hero">
              <div className="tc-hero-content">
                <div className="tc-hero-badge">
                  <ShieldCheck size={14} className="tc-badge-icon" />
                  <span>Authorized Judicial Portal</span>
                </div>
                <h1 className="tc-hero-title">Track Your Judicial Progress</h1>
                <p className="tc-hero-desc">
                  Real-time transparency for Indian citizens. Monitor your litigation status, hearing dates, and final orders — powered by eCourts India.
                </p>
                <div className="tc-hero-meta">
                  <span className="tc-meta-item"><ShieldCheck size={16} /> Government Secured</span>
                  <span className="tc-meta-item"><RefreshCw size={16} /> Live eCourts Data</span>
                </div>
              </div>
              <div className="tc-hero-image-wrapper">
                <img src="/track_court_case_1781695874537.png" alt="Court Case Tracking" className="tc-hero-image" />
              </div>
            </section>

            {/* ── Search Section ── */}
            <section className="tc-search-section">
              <div className="tc-search-card">
                <div className="tc-search-tabs">
                  <button
                    className={`tc-search-tab ${activeSearchTab === 'cnr' ? 'active' : ''}`}
                    onClick={() => setActiveSearchTab('cnr')}
                  >
                    Search by CNR Number
                  </button>
                  <button
                    className={`tc-search-tab ${activeSearchTab === 'case' ? 'active' : ''}`}
                    onClick={() => setActiveSearchTab('case')}
                  >
                    Search by Case Number
                  </button>
                </div>

                <div className="tc-search-body">
                  {activeSearchTab === 'cnr' ? (
                    <form onSubmit={handleCnrSearch} className="tc-cnr-form">
                      <label className="tc-input-label">Enter 16-character CNR Number</label>
                      <div className="tc-input-group">
                        <input
                          type="text"
                          placeholder="e.g., MHPB030012342023"
                          value={cnrNumber}
                          onChange={(e) => setCnrNumber(e.target.value.toUpperCase())}
                          className="tc-text-input"
                          maxLength={20}
                        />
                        <button type="submit" className="tc-search-btn" disabled={searchLoading || !cnrNumber.trim()}>
                          {searchLoading
                            ? <><Loader2 size={16} className="tc-spin" /> Fetching...</>
                            : <>Search Status <ArrowRight size={16} /></>}
                        </button>
                      </div>
                      <p className="tc-tip-text">
                        *Tip: Find your CNR number on the first page of your filing receipt or case papers.*
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleCaseSearch} className="tc-case-form">
                      <div className="tc-form-grid">
                        <div className="tc-form-group">
                          <label>State</label>
                          <select value={state} onChange={(e) => setState(e.target.value)} required>
                            <option value="">Select State</option>
                            <option value="Maharashtra">Maharashtra</option>
                            <option value="Delhi">Delhi</option>
                            <option value="Karnataka">Karnataka</option>
                            <option value="Gujarat">Gujarat</option>
                            <option value="Tamil Nadu">Tamil Nadu</option>
                          </select>
                        </div>
                        <div className="tc-form-group">
                          <label>District</label>
                          <select value={district} onChange={(e) => setDistrict(e.target.value)} required>
                            <option value="">Select District</option>
                            <option value="Pune">Pune</option>
                            <option value="Mumbai">Mumbai</option>
                            <option value="Bengaluru">Bengaluru</option>
                            <option value="New Delhi">New Delhi</option>
                          </select>
                        </div>
                        <div className="tc-form-group">
                          <label>Court Complex</label>
                          <select value={courtComplex} onChange={(e) => setCourtComplex(e.target.value)} required>
                            <option value="">Select Complex</option>
                            <option value="Shivajinagar District Court">Shivajinagar District Court</option>
                            <option value="High Court of Bombay">High Court of Bombay</option>
                            <option value="Tis Hazari Courts">Tis Hazari Courts</option>
                          </select>
                        </div>
                        <div className="tc-form-group">
                          <label>Case Type</label>
                          <select value={caseType} onChange={(e) => setCaseType(e.target.value)} required>
                            <option value="">Select Type</option>
                            <option value="Civil Suit">Civil Suit</option>
                            <option value="Criminal Writ Petition">Criminal Writ Petition</option>
                            <option value="Special Leave Petition">Special Leave Petition</option>
                          </select>
                        </div>
                        <div className="tc-form-group">
                          <label>Case Number</label>
                          <input
                            type="text"
                            placeholder="e.g., 4012"
                            value={caseNumber}
                            onChange={(e) => setCaseNumber(e.target.value)}
                            required
                          />
                        </div>
                        <div className="tc-form-group">
                          <label>Year</label>
                          <input
                            type="text"
                            placeholder="e.g., 2023"
                            value={caseYear}
                            onChange={(e) => setCaseYear(e.target.value)}
                            maxLength={4}
                            required
                          />
                        </div>
                      </div>
                      <button type="submit" className="tc-search-btn-full" disabled={searchLoading}>
                        {searchLoading
                          ? <><Loader2 size={16} className="tc-spin" /> Searching Database...</>
                          : <>Search Case Status <ArrowRight size={16} /></>}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>

            {/* ── Loading State ── */}
            {searchLoading && (
              <section className="tc-loading-section">
                <div className="tc-loading-card">
                  <div className="tc-loading-spinner">
                    <Loader2 size={40} className="tc-spin" />
                  </div>
                  <div className="tc-loading-text">Fetching Live Case Data from eCourts India...</div>
                  <div className="tc-loading-sub">Querying CNR: <strong>{cnrNumber}</strong></div>
                </div>
              </section>
            )}

            {/* ── Error State ── */}
            {!searchLoading && apiError && (
              <section className="tc-error-section">
                <div className="tc-error-card">
                  <XCircle size={36} className="tc-error-icon" />
                  <div className="tc-error-title">Case Not Found</div>
                  <div className="tc-error-msg">{apiError}</div>
                  <div className="tc-error-tips">
                    <div className="tc-error-tip"><Info size={14} /> Make sure the CNR is exactly 16 characters</div>
                    <div className="tc-error-tip"><Info size={14} /> Example format: <code>MHPB030012342023</code></div>
                    <div className="tc-error-tip"><Info size={14} /> Check if the backend is running on port 3001</div>
                  </div>
                  <button className="tc-retry-btn" onClick={() => { setApiError(null); setApiData(null); }}>
                    Try Again
                  </button>
                </div>
              </section>
            )}

            {/* ── Results Section (Real API Data) ── */}
            {!searchLoading && apiData && !apiError && (
              <section className="tc-results-section">
                {/* Results header */}
                <div className="tc-results-header">
                  <div className="tc-results-header-left">
                    <h2 className="tc-results-title">Live Case Status</h2>
                    <span className="tc-badge-found">
                      <Hash size={12} /> {displayCnr}
                    </span>
                  </div>
                  <div className="tc-results-header-right">
                    <span
                      className="tc-status-badge"
                      style={{ background: statusColor(caseStatus) + '18', color: statusColor(caseStatus), border: `1.5px solid ${statusColor(caseStatus)}40` }}
                    >
                      <span className="tc-status-dot" style={{ background: statusColor(caseStatus) }} />
                      {caseStatus}
                    </span>
                    <button
                      className="tc-refresh-btn"
                      onClick={() => fetchCase(cnrNumber)}
                      title="Refresh data"
                    >
                      <RefreshCw size={14} /> Refresh
                    </button>
                  </div>
                </div>

                {/* Court info strip */}
                <div className="tc-court-strip">
                  <div className="tc-court-strip-item">
                    <Building2 size={14} />
                    <span>{courtName}</span>
                  </div>
                  <div className="tc-court-strip-sep">·</div>
                  <div className="tc-court-strip-item">
                    <MapPin size={14} />
                    <span>{districtName}{stateName !== '—' ? `, ${stateName}` : ''}</span>
                  </div>
                  <div className="tc-court-strip-sep">·</div>
                  <div className="tc-court-strip-item">
                    <Gavel size={14} />
                    <span>{judgeName}</span>
                  </div>
                </div>

                {/* AI Case Summary Card */}
                {(summaryLoading || summaries[selectedLang]) && (
                  <div className="tc-summary-card">
                    <div className="tc-summary-header">
                      <div className="tc-summary-title-wrapper">
                        <div className="tc-summary-icon">
                          <Bot size={18} />
                        </div>
                        <h3 className="tc-summary-title">AI Case Summary</h3>
                      </div>
                      <div className="tc-summary-header-right">
                        <div className="tc-summary-lang-selector">
                          {['English', 'हिंदी', 'मराठी'].map((lang) => {
                            const isSelected = selectedLang === lang;
                            return (
                              <button
                                key={lang}
                                className={`tc-summary-lang-btn ${isSelected ? 'active' : ''}`}
                                onClick={() => handleLangChange(lang)}
                                disabled={summaryLoading}
                              >
                                {lang}
                              </button>
                            );
                          })}
                        </div>
                        <span className="tc-summary-badge">Powered by Legal DEVA AI</span>
                      </div>
                    </div>
                    <div className="tc-summary-body">
                      {summaryLoading ? (
                        <div className="tc-summary-loading">
                          <Loader2 size={18} className="tc-spin" style={{ color: 'var(--tc-primary)' }} />
                          <span className="tc-summary-loading-text">Generating case summary in {selectedLang}...</span>
                        </div>
                      ) : (
                        <ReactMarkdown>{summaries[selectedLang]}</ReactMarkdown>
                      )}
                    </div>
                  </div>
                )}

                <div className="tc-results-grid">
                  {/* ── Left: Timeline card ── */}
                  <div className="tc-timeline-card">
                    <div className="tc-card-header">
                      <div>
                        <span className="tc-label-small">CURRENT STAGE</span>
                        <h3 className="tc-stage-title">{purposeOfHearing}</h3>
                      </div>
                      <div className="tc-hearing-date-box">
                        <span className="tc-label-small">NEXT HEARING</span>
                        <span className="tc-date-value">{nextHearing}</span>
                      </div>
                    </div>

                    {/* Timeline Tracker */}
                    <div className="tc-timeline-tracker">
                      <div className="tc-timeline-line" />
                      {TIMELINE_STEPS.map((step, i) => {
                        const done    = i + 1 < timelineStage;
                        const current = i + 1 === timelineStage;
                        const pending = i + 1 > timelineStage;
                        return (
                          <div key={step} className={`tc-timeline-step ${done ? 'completed' : current ? 'active' : 'pending'}`}>
                            <div className="tc-step-indicator">
                              {done    && <CheckCircle2 size={18} />}
                              {current && <div className="tc-pulse-circle" />}
                              {pending && <Clock size={14} />}
                            </div>
                            <span className="tc-step-name">{step}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Key Dates */}
                    <div className="tc-key-dates">
                      <div className="tc-key-date-row">
                        <span className="tc-key-date-label"><Calendar size={12} /> Filing Date</span>
                        <span className="tc-key-date-val">{filingDate}</span>
                      </div>
                      <div className="tc-key-date-row">
                        <span className="tc-key-date-label"><Calendar size={12} /> Registration Date</span>
                        <span className="tc-key-date-val">{regDate}</span>
                      </div>
                      {decisionDate !== '—' && (
                        <div className="tc-key-date-row">
                          <span className="tc-key-date-label"><Calendar size={12} /> Decision Date</span>
                          <span className="tc-key-date-val">{decisionDate}</span>
                        </div>
                      )}
                      {disposalNature !== '—' && (
                        <div className="tc-key-date-row">
                          <span className="tc-key-date-label"><Gavel size={12} /> Nature of Disposal</span>
                          <span className="tc-key-date-val">{disposalNature}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Alert */}
                    <div className="tc-action-alert">
                      <AlertCircle size={20} className="tc-alert-icon" />
                      <div className="tc-alert-content">
                        <h4>Next Action: {purposeOfHearing}</h4>
                        <p>Scheduled hearing on <strong>{nextHearing}</strong> before {judgeName}</p>
                      </div>
                    </div>
                  </div>

                  {/* ── Right: Details sidebar ── */}
                  <div className="tc-details-sidebar">
                    {/* Petitioner */}
                    <div className="tc-detail-panel">
                      <span className="tc-panel-title"><User size={12} /> PETITIONER DETAILS</span>
                      <h4 className="tc-panel-value">{petitionerName}</h4>
                      {petitionerAdv !== '—' && (
                        <span className="tc-panel-sub">Advocate: {petitionerAdv}</span>
                      )}
                      {Array.isArray(petitioners) && petitioners.length > 1 && (
                        <span className="tc-panel-more">+{petitioners.length - 1} more petitioner(s)</span>
                      )}
                    </div>

                    {/* Respondent */}
                    <div className="tc-detail-panel">
                      <span className="tc-panel-title"><Users size={12} /> RESPONDENT DETAILS</span>
                      <h4 className="tc-panel-value">{respondentName}</h4>
                      {respondentAdv !== '—' && (
                        <span className="tc-panel-sub">Advocate: {respondentAdv}</span>
                      )}
                      {Array.isArray(respondents) && respondents.length > 1 && (
                        <span className="tc-panel-more">+{respondents.length - 1} more respondent(s)</span>
                      )}
                    </div>

                    {/* Daily Orders */}
                    <div className="tc-detail-panel interactive">
                      <div className="tc-panel-left">
                        <div className="tc-panel-icon-bg">
                          <FileText size={18} color="#05327d" />
                        </div>
                        <div>
                          <span className="tc-panel-value-title">Daily Orders</span>
                          <span className="tc-panel-sub">View all orders & hearings</span>
                        </div>
                      </div>
                      <ChevronRight size={18} className="tc-arrow-right" />
                    </div>

                    {/* Hearing History */}
                    {Array.isArray(hearings) && hearings.length > 0 && (
                      <div className="tc-hearing-history-panel">
                        <div className="tc-hearing-history-title">
                          <Clock size={13} /> Hearing History ({hearings.length})
                        </div>
                        <div className="tc-hearing-list">
                          {hearings.slice(0, 5).map((h, i) => {
                            const hDate    = fmtDate(h.hearingDate || h.hearing_date || h.date || h.businessOnDate);
                            const hPurpose = h.purposeOfListing || h.purpose || h.businessOnDate || h.purpose_of_hearing || '—';
                            const hJudge   = h.judge || h.judge_name || '';
                            return (
                              <div key={i} className="tc-hearing-row">
                                <span className="tc-hearing-date">{hDate}</span>
                                <span className="tc-hearing-purpose">{hPurpose}</span>
                                {hJudge && <span className="tc-hearing-judge">{hJudge}</span>}
                              </div>
                            );
                          })}
                          {hearings.length > 5 && (
                            <div className="tc-hearing-more">+{hearings.length - 5} more hearings</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Raw JSON toggle (dev helper) */}
                <details className="tc-raw-json">
                  <summary>🔍 View Raw API Response (Debug)</summary>
                  <pre>{JSON.stringify(apiData, null, 2)}</pre>
                </details>
              </section>
            )}
          </main>

          {/* ── Footer ── */}
          <footer className="tc-footer">
            <div className="tc-footer-left">
              <Scale size={16} />
              <strong>Legal DEVA</strong>
              <span>© 2024 Legal DEVA - Department of Justice, Government of India</span>
            </div>
            <div className="tc-footer-right">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
              <a href="#accessibility">Accessibility</a>
              <a href="#contact">Contact Us</a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
