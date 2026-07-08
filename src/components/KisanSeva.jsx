import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, FolderOpen, Venus, Tractor, HardHat, Folder, Bell, Settings, LogOut,
  Search, Play, FileText, ChevronRight, Map, Coins, ShieldCheck, Scale, BookOpen, Download
} from 'lucide-react';
import './NariNyayaSeva.css'; // Import the shared styles for sidebar, header, layout and footer
import './KisanSeva.css';     // Import custom content styles for Farmers page

export default function KisanSeva() {
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="nari-nyaya-container">
      <div className="nns-layout-wrapper">
        
        {/* Left Sidebar - Shared identical structure and styling with Nari Nyaya Seva */}
        <aside className="nns-sidebar">
          <div className="nns-sidebar-top">
            <Link to="/" className="nns-logo-link">
              <img src="/ashoka-emble.png" alt="Ashoka Emblem" className="nns-logo-emblem" />
              <div className="nns-logo-text">
                <span className="nns-brand-name">NALSA<br />LEGAL DEVA</span>
                <span className="nns-brand-sub">Department of Justice, Govt. of India</span>
              </div>
            </Link>

            <nav className="nns-side-menu">
              <Link to="/" className="menu-item"><Home size={18} /> Home</Link>
              <a href="#mycases" className="menu-item"><FolderOpen size={18} /> My Cases</a>

              <div className="menu-section-title">KNOW YOUR RIGHTS</div>
              <Link to="/nari-nyaya" className="menu-item"><Venus size={18} /> Women</Link>
              <Link to="/kisan-seva" className="menu-item active"><Tractor size={18} /> Farmers</Link>
              <Link to="/informal-workers" className="menu-item"><HardHat size={18} /> Informal Workers</Link>

              <div className="menu-divider"></div>

              <a href="#vault" className="menu-item"><Folder size={18} /> Document Vault</a>
              <a href="#alerts" className="menu-item"><Bell size={18} /> Legal Alerts</a>
            </nav>

            <button className="nns-consult-btn">Start New Consultation</button>
          </div>

          <div className="nns-sidebar-bottom">
            <div className="menu-divider"></div>
            <a href="#settings" className="menu-item"><Settings size={18} /> Settings</a>
            <a href="#logout" className="menu-item"><LogOut size={18} /> Logout</a>
          </div>
        </aside>

        {/* Main Content Wrapper */}
        <div className="nns-main-wrapper">
          
          {/* Top Navbar - Shared styling with Nari Nyaya Seva */}
          <header className="nns-header">
            <div className="nns-header-left">
              <div className="nns-page-title">Kisan Seva</div>
              <nav className="nns-top-nav">
                <a href="#advisor">Rights Advisor</a>
                <a href="#helpline">Helpline</a>
                <a href="#resources">Resources</a>
              </nav>
            </div>
            <div className="nns-header-right">
              <span className="icon-btn">🔔</span>
              <span className="icon-btn">❓</span>
              <button className="nns-login-btn">Citizen Login</button>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="nns-main ks-main-content">
            
            {/* Hero Section */}
            <section className="ks-hero-section">
              <div className="ks-hero-grid">
                <div className="ks-hero-left">
                  <span className="ks-hero-badge">GOVERNMENT OF INDIA INITIATIVE</span>
                  <h1 className="ks-hero-title">Empowering Our Annadata with Legal Clarity</h1>
                  <p className="ks-hero-desc">
                    Dedicated legal support for land disputes, MSP compliance, and insurance resolution. 
                    Access professional legal counsel at your fingertips.
                  </p>
                  <div className="ks-hero-actions">
                    <button className="ks-btn-white">
                      <FileText size={18} /> Verify Land Records
                    </button>
                    <button className="ks-btn-transparent">
                      Consult AI Expert
                    </button>
                  </div>
                </div>
                <div className="ks-hero-right">
                  <img src="/kisan_hero.jpg" alt="Indian Farmer Digital Legal Service Illustration" className="ks-hero-image" />
                </div>
              </div>
            </section>

            {/* Video Module */}
            <section className="ks-section">
              <div className="ks-section-header">
                <h2 className="ks-section-title">Kisan Legal Education</h2>
                <p className="ks-section-subtitle">Empowering farmers through visual legal literacy</p>
              </div>
              <div className="ks-video-card">
                <div 
                  className="ks-video-media-wrapper"
                  style={{ cursor: isPlaying ? 'default' : 'pointer' }}
                  onClick={!isPlaying ? () => setIsPlaying(true) : undefined}
                >
                  {isPlaying ? (
                    <>
                      <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/ZSHwDDjXSWg?autoplay=1"
                        title="Agricultural Laws & Farmer Rights"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        style={{ border: 'none', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                      ></iframe>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPlaying(false);
                        }}
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          zIndex: 10,
                          background: 'rgba(0, 0, 0, 0.75)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '32px',
                          height: '32px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          fontWeight: 'bold',
                          transition: 'background 0.2s',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        }}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(0, 0, 0, 0.95)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(0, 0, 0, 0.75)'}
                        title="Close Video"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <>
                      <img src="/kisan_video_thumbnail.jpg" alt="Agricultural Laws Video Thumbnail" className="ks-video-img" />
                      <div className="ks-video-play-overlay">
                        <div className="ks-play-icon-box">
                          <Play size={32} fill="#0f3263" color="#0f3263" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="ks-video-info">
                  <span className="ks-video-badge">NEW VIDEO GUIDE</span>
                  <h3 className="ks-video-title">Agricultural Laws & Farmer Rights 2024</h3>
                  <p className="ks-video-desc">
                    An in-depth video guide on Land Records, MSP tracking, and PMFBY insurance claims designed specifically for our Annadata.
                  </p>
                  <div className="ks-video-actions">
                    <button 
                      className="ks-btn-watch"
                      onClick={() => setIsPlaying(true)}
                      disabled={isPlaying}
                    >
                      <Play size={16} fill="#fff" /> {isPlaying ? "Playing..." : "Watch Now"}
                    </button>
                    <button className="ks-btn-transcript">
                      <Download size={16} /> Download Transcript
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Service Modules */}
            <section className="ks-section">
              <div className="ks-modules-header-row">
                <div>
                  <h2 className="ks-section-title">Legal Service Modules</h2>
                  <p className="ks-section-subtitle">Specialized resolution pathways for agricultural legal needs</p>
                </div>
                <button className="ks-link-view-all">
                  View All Services <ChevronRight size={16} />
                </button>
              </div>

              <div className="ks-bento-grid">
                
                {/* 1. Digital Land Records (Col Span 2) */}
                <div className="ks-bento-card ks-col-2">
                  <div className="ks-card-badge-row">
                    <div className="ks-card-icon-box blue-bg">
                      <Map size={24} color="#fff" />
                    </div>
                    <span className="ks-card-status-badge">Automated</span>
                  </div>
                  <h3 className="ks-card-title">Digital Land Records</h3>
                  <p className="ks-card-desc">
                    Fetch and verify your land ownership documents (7/12, Khata) across all Indian states with blockchain validation.
                  </p>
                  <div className="ks-card-actions-row">
                    <button className="ks-btn-action-primary">Fetch Records ↗</button>
                    <button className="ks-btn-action-secondary">History</button>
                  </div>
                </div>

                {/* 2. MSP Tracking */}
                <div className="ks-bento-card">
                  <div className="ks-card-icon-box orange-bg">
                    <Coins size={24} color="#fff" />
                  </div>
                  <h3 className="ks-card-title">MSP Tracking</h3>
                  <p className="ks-card-desc">
                    Real-time Minimum Support Price alerts for your crops and Mandi price comparison.
                  </p>
                  <div className="ks-card-footer-action">
                    <span className="ks-footer-action-text font-bold">Check Rates</span>
                    <span className="ks-footer-action-icon">📈</span>
                  </div>
                </div>

                {/* 3. PMFBY Portal */}
                <div className="ks-bento-card">
                  <div className="ks-card-icon-box green-bg">
                    <ShieldCheck size={24} color="#fff" />
                  </div>
                  <h3 className="ks-card-title">PMFBY Portal</h3>
                  <p className="ks-card-desc">
                    File crop insurance claims and track compensation status for natural calamities.
                  </p>
                  <div className="ks-card-footer-action">
                    <span className="ks-footer-action-text text-green font-bold">File Claim</span>
                    <ChevronRight size={16} className="ks-footer-action-icon" />
                  </div>
                </div>

                {/* 4. Community Dispute Resolution (Col Span 2, Flex Row) */}
                <div className="ks-bento-card ks-col-2 ks-flex-row">
                  <div className="ks-bento-card-left">
                    <div className="ks-card-tag-row">
                      <Scale size={16} className="text-navy" />
                      <span className="ks-card-mini-tag">E-MEDIATION</span>
                    </div>
                    <h3 className="ks-card-title">Community Dispute Resolution</h3>
                    <p className="ks-card-desc">
                      Solve property boundaries and shared resource conflicts through government-certified e-mediation without going to court.
                    </p>
                    <button className="ks-btn-action-brand">Start Mediation</button>
                  </div>
                  <div className="ks-bento-card-right">
                    <div className="ks-mediation-graphic">
                      <div className="ks-node">👤</div>
                      <div className="ks-node">👤</div>
                      <div className="ks-node">👤</div>
                      <div className="ks-node center">👥</div>
                    </div>
                  </div>
                </div>

                {/* 5. Legal Literacy Handbook (Col Span 2, Flex Row) */}
                <div className="ks-bento-card ks-col-2 ks-flex-row">
                  <div className="ks-bento-card-left">
                    <h3 className="ks-card-title">Legal Literacy Handbook</h3>
                    <p className="ks-card-desc">
                      A comprehensive 2024 guide to agricultural laws, land rights, and tribal forest acts translated in 22 regional languages.
                    </p>
                    <div className="ks-handbook-actions">
                      <button className="ks-btn-lang"><Download size={14} /> Hindi</button>
                      <button className="ks-btn-lang"><Download size={14} /> Punjabi</button>
                      <button className="ks-btn-lang-more">+ 20 More</button>
                    </div>
                  </div>
                  <div className="ks-bento-card-right">
                    <div className="ks-book-graphic">
                      <div className="ks-book-mock">
                        <BookOpen size={36} color="#0f3263" />
                        <span className="ks-badge-check">✓</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* 3-Step Land Verification */}
            <section className="ks-timeline-card">
              <h3 className="ks-timeline-title">3-Step Land Verification</h3>
              <div className="ks-timeline-steps-container">
                <div className="ks-timeline-line"></div>
                <div className="ks-timeline-steps">
                  
                  {/* Step 1 */}
                  <div className="ks-timeline-step-item">
                    <div className="ks-step-number-circle">1</div>
                    <h4 className="ks-step-header">Enter Survey No.</h4>
                    <p className="ks-step-text">Provide your unique land identification number and district details.</p>
                  </div>

                  {/* Step 2 */}
                  <div className="ks-timeline-step-item">
                    <div className="ks-step-number-circle">2</div>
                    <h4 className="ks-step-header">AI Scan</h4>
                    <p className="ks-step-text">Our AI cross-references state revenue databases and satellite imagery.</p>
                  </div>

                  {/* Step 3 */}
                  <div className="ks-timeline-step-item">
                    <div className="ks-step-number-circle">3</div>
                    <h4 className="ks-step-header">Get Report</h4>
                    <p className="ks-step-text">Download a digitally signed, court-admissible verification report.</p>
                  </div>

                </div>
              </div>
            </section>

          </main>

          {/* Footer - Shared styling with Nari Nyaya Seva */}
          <footer className="nns-footer">
            <div className="nns-footer-left">
              <strong>LEGAL DEVA</strong>
              <span>© 2024 Ministry of Law and Justice, Government of India.</span>
            </div>
            <div className="nns-footer-right">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
              <a href="#accessibility">Accessibility</a>
              <a href="#contact">Contact Us</a>
            </div>
          </footer>

        </div>
      </div>
      {activeVideoUrl && (
        <div className="nns-video-modal-overlay" onClick={() => setActiveVideoUrl(null)}>
          <div className="nns-video-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="nns-video-close-btn" onClick={() => setActiveVideoUrl(null)}>×</button>
            <iframe
              width="100%"
              height="100%"
              src={activeVideoUrl}
              title="Official Legal Awareness Seminar"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
}
