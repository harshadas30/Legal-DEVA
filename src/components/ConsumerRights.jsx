import React, { useEffect, useState } from 'react';
import './ConsumerRights.css';
import { Link } from 'react-router-dom';
import { Home, FolderOpen, Venus, Tractor, HardHat, ShoppingCart, Folder, Bell, Settings, LogOut, Play, Download } from 'lucide-react';

export default function ConsumerRights() {
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="consumer-rights-container">
      <div className="cr-layout-wrapper">
        {/* Left Sidebar */}
        <aside className="cr-sidebar">
          <div className="cr-sidebar-top">
            <Link to="/" className="cr-logo-link">
              <img src="/ashoka-emble.png" alt="Ashoka Emblem" className="cr-logo-emblem" />
              <div className="cr-logo-text">
                <span className="cr-brand-name">NAYA <br /> DEVA</span>
                <span className="cr-brand-sub">Department of Justice, Govt. of India</span>
              </div>
            </Link>

            <nav className="cr-side-menu">
              <Link to="/" className="menu-item"><Home size={18} /> Home</Link>
              <a href="#mycases" className="menu-item"><FolderOpen size={18} /> My Cases</a>

              <div className="menu-section-title">KNOW YOUR RIGHTS</div>
              <Link to="/nari-nyaya" className="menu-item"><Venus size={18} /> Women</Link>
              <Link to="/kisan-seva" className="menu-item"><Tractor size={18} /> Farmers</Link>
              <Link to="/informal-workers" className="menu-item"><HardHat size={18} /> Informal Workers</Link>
              <Link to="/consumer-rights" className="menu-item active"><ShoppingCart size={18} /> Consumer Rights</Link>

              <div className="menu-divider"></div>

              <a href="#vault" className="menu-item"><Folder size={18} /> Document Vault</a>
              <a href="#alerts" className="menu-item"><Bell size={18} /> Legal Alerts</a>
            </nav>

            <button className="cr-consult-btn">Start New Consultation</button>
          </div>

          <div className="cr-sidebar-bottom">
            <div className="menu-divider"></div>
            <a href="#settings" className="menu-item"><Settings size={18} /> Settings</a>
            <a href="#logout" className="menu-item"><LogOut size={18} /> Logout</a>
          </div>
        </aside>

        <div className="cr-main-wrapper">
          {/* Top Navbar */}
          <header className="cr-header">
            <div className="cr-header-left">
              <div className="cr-page-title">Upbhokta Nyaya Seva</div>
              <nav className="cr-top-nav">
                <a href="#advisor">Rights Advisor</a>
                <a href="#helpline">Helpline</a>
                <a href="#resources">Resources</a>
              </nav>
            </div>
            <div className="cr-header-right">
              <span className="icon-btn">🔔</span>
              <span className="icon-btn">❓</span>
              <button className="cr-login-btn">Citizen Login</button>
            </div>
          </header>

          {/* Main Content */}
          <main className="cr-main">
            {/* Hero Section */}
            <section className="cr-hero">
              <div className="cr-hero-content">
                <div className="cr-hero-tag"> Empowering Every Indian Consumer</div>
                <h1 className="cr-hero-title">Upholding the Rights &amp; Dignity of Consumers</h1>
                <p className="cr-hero-desc">
                  Upbhokta Nyaya Seva is a dedicated platform for comprehensive consumer legal guidance and support. Know your rights under the Consumer Protection Act and access justice with ease.
                </p>

              </div>
              <div className="cr-hero-image" style={{ backgroundImage: "url('/consumer_rights_hero.png')" }}></div>
            </section>

            {/* Digital Legal Seminar */}
            <section className="cr-seminar-section">
              <h2 className="cr-section-title">Digital Legal Seminar</h2>
              <div className="cr-seminar-card">
                <div
                  className="cr-seminar-video"
                  style={{
                    backgroundImage: isPlaying ? 'none' : "url('/consumer_pillar_1.png')",
                    cursor: isPlaying ? 'default' : 'pointer',
                    backgroundColor: isPlaying ? '#000' : 'transparent'
                  }}
                  onClick={!isPlaying ? () => setIsPlaying(true) : undefined}
                >
                  {isPlaying ? (
                    <>
                      <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/v3G3DaW_d8w?autoplay=1"
                        title="Consumer Rights in India - Legal Awareness Seminar"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        style={{ border: 'none', borderRadius: '12px', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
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
                    <div className="play-button">▶</div>
                  )}
                </div>
                <div className="cr-seminar-info">
                  <span className="cr-seminar-tag"> FEATURED SEMINAR</span>
                  <h3 className="cr-seminar-title">Know Your Consumer Rights:<br />A Guide to the Consumer Protection Act</h3>
                  <p className="cr-seminar-desc">Watch our comprehensive legal awareness seminar led by expert consumer advocates on refund rights, defective products, online fraud, and filing complaints before consumer courts.</p>
                  <div className="cr-video-actions">
                    <button
                      className="cr-btn-watch"
                      onClick={() => setIsPlaying(true)}
                      disabled={isPlaying}
                    >
                      <Play size={16} fill="#fff" /> {isPlaying ? "Playing Seminar..." : "Watch Now"}
                    </button>
                    <button className="cr-btn-transcript">
                      <Download size={16} /> Download Transcript
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Core Pillars */}
            <section className="cr-pillars-section">
              <div className="cr-pillars-header">
                <h2 className="cr-section-title">Core Pillars of Consumer Protection</h2>
                <a href="#modules" className="cr-view-all">View All Modules →</a>
              </div>

              <div className="cr-pillars-grid">
                <div className="cr-pillar-card">
                  <img src="/consumer_pillar_1.png" alt="Refund & Replacement Rights" />
                  <div className="cr-pillar-content">
                    <h4>Refund &amp; Replacement</h4>
                    <p>Learn about your rights to a full refund or replacement for defective products under the Consumer Protection Act, 2019.</p>
                  </div>
                  <button className="cr-pillar-btn">Learn More</button>
                </div>

                <div className="cr-pillar-card">
                  <img src="/consumer_pillar_2.png" alt="Online Shopping Fraud" />
                  <div className="cr-pillar-content">
                    <h4>Online Shopping Fraud</h4>
                    <p>Understand how to file a complaint against e-commerce frauds, misleading advertisements, and unfair trade practices online.</p>
                  </div>
                  <button className="cr-pillar-btn">Know Your Rights</button>
                </div>

                <div className="cr-pillar-card">
                  <img src="/consumer_pillar_3.png" alt="Consumer Court Filing" />
                  <div className="cr-pillar-content">
                    <h4>Consumer Court Filing</h4>
                    <p>Step-by-step guidance on filing a complaint at District, State, or National Consumer Disputes Redressal Commissions.</p>
                  </div>
                  <button className="cr-pillar-btn">Access Resources</button>
                </div>

                <div className="cr-pillar-card">
                  <img src="/consumer_pillar_4.png" alt="Service Deficiency" />
                  <div className="cr-pillar-content">
                    <h4>Service Deficiency</h4>
                    <p>Know how to claim compensation for deficient services from banks, hospitals, insurance companies, and utility providers.</p>
                  </div>
                  <button className="cr-pillar-btn">Get Help Now</button>
                </div>
              </div>
            </section>
          </main>

          {/* Footer inside main wrapper */}
          <footer className="cr-footer">
            <div className="cr-footer-left">
              <strong>LEGAL DEVA</strong>
              <span>© 2024 Ministry of Law and Justice, Government of India.</span>
            </div>
            <div className="cr-footer-right">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
              <a href="#accessibility">Accessibility</a>
              <a href="#contact">Contact Us</a>
            </div>
          </footer>
        </div>
      </div>

      {activeVideoUrl && (
        <div className="cr-video-modal-overlay" onClick={() => setActiveVideoUrl(null)}>
          <div className="cr-video-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="cr-video-close-btn" onClick={() => setActiveVideoUrl(null)}>×</button>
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
