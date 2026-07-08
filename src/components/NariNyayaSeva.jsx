import React, { useEffect, useState } from 'react';
import './NariNyayaSeva.css';
import { Link } from 'react-router-dom';
import { Home, FolderOpen, Venus, Tractor, HardHat, Folder, Bell, Settings, LogOut, Play, Download } from 'lucide-react';

export default function NariNyayaSeva() {
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="nari-nyaya-container">
      <div className="nns-layout-wrapper">
        {/* Left Sidebar */}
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
              <Link to="/nari-nyaya" className="menu-item active"><Venus size={18} /> Women</Link>
              <Link to="/kisan-seva" className="menu-item"><Tractor size={18} /> Farmers</Link>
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

        <div className="nns-main-wrapper">
          {/* Top Navbar */}
          <header className="nns-header">
            <div className="nns-header-left">
              <div className="nns-page-title">Nari Nyaya Seva</div>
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

          {/* Main Content */}
          <main className="nns-main">
            {/* Hero Section */}
            <section className="nns-hero">
              <div className="nns-hero-content">
                <div className="nns-hero-tag"> Empowering Every Indian Woman</div>
                <h1 className="nns-hero-title">Upholding the Dignity & Rights of Women</h1>
                <p className="nns-hero-desc">
                  Nari Nyaya Seva is a dedicated platform designed to provide comprehensive legal guidance and support. Explore your constitutional rights and access justice with ease.
                </p>
                <div className="nns-hero-actions">
                  <button className="nns-btn-primary">Consult AI Assistant</button>
                  <button className="nns-btn-secondary">Download Rights Handbook</button>
                </div>
              </div>
              <div className="nns-hero-image" style={{ backgroundImage: "url('/nari_nyaya_hero_1781696638434.png')" }}></div>
            </section>

            {/* Digital Legal Seminar */}
            <section className="nns-seminar-section">
              <h2 className="nns-section-title">Digital Legal Seminar</h2>
              <div className="nns-seminar-card">
                <div 
                  className="nns-seminar-video" 
                  style={{ 
                    backgroundImage: isPlaying ? 'none' : "url('/seminar_video_exact.png')", 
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
                        src="https://www.youtube.com/embed/ldU_qYX4gyA?autoplay=1"
                        title="Empowering Women: A Guide to Constitutional Rights"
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
                <div className="nns-seminar-info">
                  <span className="nns-seminar-tag"> FEATURED SEMINAR</span>
                  <h3 className="nns-seminar-title">Empowering Women:<br />A Guide to Constitutional Rights</h3>
                  <p className="nns-seminar-desc">Watch our comprehensive legal awareness seminar led by expert advocates on property, workplace, and domestic protection laws.</p>
                  <div className="nns-video-actions">
                    <button 
                      className="nns-btn-watch"
                      onClick={() => setIsPlaying(true)}
                      disabled={isPlaying}
                    >
                      <Play size={16} fill="#fff" /> {isPlaying ? "Playing Seminar..." : "Watch Now"}
                    </button>
                    <button className="nns-btn-transcript">
                      <Download size={16} /> Download Transcript
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Core Pillars */}
            <section className="nns-pillars-section">
              <div className="nns-pillars-header">
                <h2 className="nns-section-title">Core Pillars of Legal Protection</h2>
                <a href="#modules" className="nns-view-all">View All Modules →</a>
              </div>

              <div className="nns-pillars-grid">
                <div className="nns-pillar-card">
                  <img src="/pillar_1_exact.png" alt="Inheritance & Property" />
                  <div className="nns-pillar-content">
                    <h4>Inheritance & Property</h4>
                    <p>Learn about the Hindu Succession Act and equal rights to ancestral and self-acquired property.</p>
                  </div>
                  <button className="nns-pillar-btn">Learn More</button>
                </div>

                <div className="nns-pillar-card">
                  <img src="/pillar_2_exact.png" alt="Workplace Safety" />
                  <div className="nns-pillar-content">
                    <h4>Workplace Safety (POSH)</h4>
                    <p>Comprehensive guidance on the Prevention of Sexual Harassment (POSH) Act for professional safety.</p>
                  </div>
                  <button className="nns-pillar-btn">Know Your Rights</button>
                </div>

                <div className="nns-pillar-card">
                  <img src="/pillar_3_exact.png" alt="Family & Matrimonial" />
                  <div className="nns-pillar-content">
                    <h4>Family & Matrimonial</h4>
                    <p>Expert advice on marriage, maintenance, custody, and divorce proceedings under various personal laws.</p>
                  </div>
                  <button className="nns-pillar-btn">Access Resources</button>
                </div>

                <div className="nns-pillar-card">
                  <img src="/pillar_4_exact.png" alt="Domestic Protection" />
                  <div className="nns-pillar-content">
                    <h4>Domestic Protection</h4>
                    <p>Quick access to the Domestic Violence Act, emergency contacts, and filing protection orders.</p>
                  </div>
                  <button className="nns-pillar-btn">Get Help Now</button>
                </div>
              </div>
            </section>
          </main>
          {/* Footer inside main wrapper */}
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
