import React, { useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import { Search, BookOpen, Download, Sparkles, FileText, Check, Shield, AlertCircle } from 'lucide-react';
import './Library.css';

const DOCUMENTS = [
  {
    id: 1,
    title: 'The Constitution of India (Article 39A)',
    category: 'Constitution',
    published: '1950 (Amended 1976)',
    size: '1.2 MB',
    author: 'Ministry of Law & Justice',
    desc: 'Mandates equal justice and free legal aid to poor and weaker sections of society.',
    content: 'Article 39A of the Constitution of India provides for Equal justice and free legal aid. The State shall secure that the operation of the legal system promotes justice, on a basis of equal opportunity, and shall, in particular, provide free legal aid, by suitable legislation or schemes or in any other way, to ensure that opportunities for securing justice are not denied to any citizen by reason of economic or other disabilities. This article was inserted by the Constitution (Forty-second Amendment) Act, 1976.'
  },
  {
    id: 2,
    title: 'The Dowry Prohibition Act, 1961',
    category: 'Central Acts',
    published: 'May 20, 1961',
    size: '4.8 MB',
    author: 'Parliament of India',
    desc: 'An Act to prohibit the giving or taking of dowry in marriage contracts.',
    content: 'The Dowry Prohibition Act, 1961 is an Act of the Parliament of India that prohibits the giving or taking of dowry. Under this Act, taking or giving dowry is a punishable offence with a minimum imprisonment of 5 years and a fine of fifteen thousand rupees or the value of the dowry given, whichever is more. It is one of the key social legislations enacted to safeguard women rights and prevent domestic exploitation.'
  },
  {
    id: 3,
    title: 'The Protection of Women from Domestic Violence Act, 2005',
    category: 'Central Acts',
    published: 'September 13, 2005',
    size: '6.2 MB',
    author: 'Ministry of Women & Child Dev',
    desc: 'Enacted to protect women from domestic violence of all kinds.',
    content: 'The Protection of Women from Domestic Violence Act 2005 is an Act of the Parliament of India enacted to protect women from domestic violence. It was brought into force by the Indian government on 26 October 2006. The Act provides for the first time in Indian law a definition of "domestic violence", with this definition being broad and including not only physical violence, but also emotional, verbal, sexual, and economic abuse.'
  },
  {
    id: 4,
    title: 'The Industrial Disputes Act, 1947',
    category: 'Labour Laws',
    published: 'March 11, 1947',
    size: '8.4 MB',
    author: 'Labour Bureau, Govt of India',
    desc: 'An Act to make provision for the investigation and settlement of industrial disputes.',
    content: 'The Industrial Disputes Act 1947 extends to the whole of India and provides the machinery and procedure for the investigation and settlement of industrial disputes. It aims to secure industrial peace and harmony by providing mechanisms like Conciliation, Arbitration, and Adjudication. The Act also regulates layoffs, retrenchment, and closures of industrial establishments, balancing worker protection and industrial growth.'
  }
];

export default function Library() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  // AI summary states
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [errorSummary, setErrorSummary] = useState(null);

  const categories = ['All', 'Constitution', 'Central Acts', 'Labour Laws'];

  const filteredDocs = DOCUMENTS.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || 
                          doc.desc.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || doc.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleRequestAISummary = async (doc) => {
    setSelectedDoc(doc);
    setSummaryData(null);
    setLoadingSummary(true);
    setErrorSummary(null);

    try {
      const response = await fetch(`http://${window.location.hostname}:3002/api/summarize-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: doc.content,
          title: doc.title
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      if (data.status === 'success' && data.data) {
        setSummaryData(data.data);
      } else {
        throw new Error(data.message || 'Failed to generate summary');
      }
    } catch (err) {
      console.error(err);
      setErrorSummary(err.message);
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="library-page-wrapper">
      <Header />

      <main className="library-main-content">
        {/* Banner Section */}
        <section className="library-hero">
          <div className="library-hero-overlay">
            <div className="container library-hero-inner">
              <BookOpen className="hero-lib-icon" size={48} />
              <span className="library-badge">SOVEREIGN LAW ARCHIVE</span>
              <h1 className="library-hero-title">डिजिटल कानून पुस्तकालय | Bharat Digital Legal Library</h1>
              <p className="library-hero-sub">
                Access official gazettes, central acts, rules, and constitutional provisions verified by Digital Justice nodes.
              </p>
            </div>
          </div>
        </section>

        {/* Browser Split Area (AICTE Layout) */}
        <div className="container aicte-layout-container">
          {/* Left Category Sidebar */}
          <aside className="aicte-page-sidebar">
            <div className="sidebar-menu-title">ARCHIVE CATEGORIES</div>
            <ul className="sidebar-menu-list">
              {categories.map(cat => (
                <li key={cat}>
                  <button
                    className={`sidebar-menu-item ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    <BookOpen size={16} />
                    <span>{cat} Documents</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="sidebar-info-banner">
              <h5>Verification Node</h5>
              <p>All legal gazettes are synchronized with the central legislative department database.</p>
            </div>
          </aside>

          {/* Right Main Grid Area */}
          <section className="aicte-page-content">
            {/* Top Search bar */}
            <div className="library-search-row">
              <div className="library-search-box">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search acts, codes, or rules..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="search-status-text">
                Showing {filteredDocs.length} document{filteredDocs.length !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Document Cards Grid */}
            <div className="library-docs-grid">
              {filteredDocs.map(doc => (
                <div key={doc.id} className="doc-item-card">
                  <div className="doc-card-badge">{doc.category}</div>
                  <div className="doc-card-icon-row">
                    <FileText className="doc-icon-svg" size={32} />
                    <span className="doc-size-tag">{doc.size}</span>
                  </div>
                  <h3 className="doc-card-title">{doc.title}</h3>
                  <p className="doc-card-desc">{doc.desc}</p>
                  <div className="doc-card-meta">
                    <span><strong>Published:</strong> {doc.published}</span>
                    <span><strong>Author:</strong> {doc.author}</span>
                  </div>
                  <div className="doc-card-actions">
                    <button className="lib-btn-secondary" title="Download Document">
                      <Download size={14} />
                      <span>PDF</span>
                    </button>
                    <button 
                      className="lib-btn-primary" 
                      onClick={() => handleRequestAISummary(doc)}
                      title="Generate AI Legal Summary"
                    >
                      <Sparkles size={14} />
                      <span>AI Summary</span>
                    </button>
                  </div>
                </div>
              ))}

              {filteredDocs.length === 0 && (
                <div className="no-docs-found">
                  <AlertCircle size={32} />
                  <p>No documents found matching your search or category.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* AI Summary Sidebar Modal */}
        {selectedDoc && (
          <div className="summary-modal-overlay" onClick={() => setSelectedDoc(null)}>
            <div className="summary-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-row">
                <div className="modal-header-title">
                  <Sparkles size={18} className="sparkles-icon" />
                  <h3>DEVA AI Sovereign Summary</h3>
                </div>
                <button className="modal-close-btn" onClick={() => setSelectedDoc(null)}>✕</button>
              </div>

              <div className="modal-body-scroller">
                <div className="modal-document-info">
                  <h4>{selectedDoc.title}</h4>
                  <p className="category-meta">Category: {selectedDoc.category} | Authority: {selectedDoc.author}</p>
                </div>

                {loadingSummary && (
                  <div className="modal-loader-container">
                    <div className="typing-loader">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <p>Generating verified legal summary using Gemini 2.5 Flash...</p>
                  </div>
                )}

                {errorSummary && (
                  <div className="modal-error-box">
                    <AlertCircle size={20} />
                    <div>
                      <strong>Analysis Failed</strong>
                      <p>{errorSummary}. Please ensure the Flask RAG service is running on port 3002.</p>
                    </div>
                  </div>
                )}

                {summaryData && (
                  <div className="modal-summary-paper">
                    {/* Emblem watermark effect */}
                    <div className="paper-header">
                      <img src="/ashoka-emble.png" alt="Emblem" className="paper-emblem" />
                      <h5>{summaryData.title}</h5>
                      <div className="paper-meta">
                        <span><strong>FILE NO:</strong> {summaryData.fileNo || 'N/A'}</span>
                        <span><strong>DATE:</strong> {summaryData.date || 'N/A'}</span>
                      </div>
                    </div>

                    <hr className="paper-divider" />

                    <div className="paper-subject">
                      <strong>Subject:</strong> {summaryData.subject}
                    </div>

                    <div className="paper-paragraphs">
                      {summaryData.paragraphs.map((para, i) => (
                        <div key={i} className="paper-para-row">
                          <span className="para-num">{i + 1}.</span>
                          <p>{para}</p>
                        </div>
                      ))}
                    </div>

                    {/* Stats & Entities details */}
                    <div className="paper-metadata-cards">
                      <div className="metadata-mini-card">
                        <h6>AI Metrics</h6>
                        <p><strong>Confidence:</strong> {summaryData.stats.confidence}</p>
                        <p><strong>Clarity:</strong> {summaryData.stats.clarity}</p>
                        <p><strong>Compliance:</strong> {summaryData.stats.compliance}</p>
                      </div>

                      <div className="metadata-mini-card">
                        <h6>Entities Identified</h6>
                        <div className="entity-pills-row">
                          {summaryData.entities.map((ent, idx) => (
                            <span key={idx} className="entity-pill">{ent}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer-row">
                <button className="lib-btn-close" onClick={() => setSelectedDoc(null)}>Close Viewer</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
