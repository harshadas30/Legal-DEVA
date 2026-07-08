import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, FolderOpen, Venus, Tractor, HardHat, Folder, Bell, Settings, LogOut,
  Search, Play, FileText, ChevronRight, Download, Users, Landmark, Scale, BookOpen, ShieldAlert
} from 'lucide-react';
import './NariNyayaSeva.css'; // Shared stylesheet for matching layout
import './InformalWorkers.css'; // Custom stylesheet for Informal Workers content

export default function InformalWorkers() {
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);
  const [useLocalPlayer, setUseLocalPlayer] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playRandomVideo = () => {
    const fallbackVideos = [
      "https://www.youtube.com/embed/xXn2HTBguKA?autoplay=1", // New requested video
      "https://www.youtube.com/embed/1xN5Yf_652s?autoplay=1", // Nari Nyaya guide
      "https://www.youtube.com/embed/rWl-o2u7c_E?autoplay=1", // Kisan Seva guide
      "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"  // Test video
    ];
    const randomUrl = fallbackVideos[Math.floor(Math.random() * fallbackVideos.length)];
    setActiveVideoUrl(randomUrl);
    setUseLocalPlayer(false);
  };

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
              <Link to="/kisan-seva" className="menu-item"><Tractor size={18} /> Farmers</Link>
              <Link to="/informal-workers" className="menu-item active"><HardHat size={18} /> Informal Workers</Link>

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
              <div className="nns-page-title">Shramik Seva</div>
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
          <main className="nns-main iw-main-content">
            
            <section className="iw-hero-section">
              <img src="/image.png" alt="Informal Worker Rights Illustration" className="iw-hero-bg-image" />
              <div className="iw-hero-overlay">
                <div className="iw-hero-content-wrapper">
                  <span className="iw-hero-badge">Ministry of Labour & Employment</span>
                  <h2 className="iw-hero-title">Digital Empowerment for the Backbone of India.</h2>
                  <p className="iw-hero-desc">
                    One-stop digital gateway for e-Shram registration, universal social security identification, and legal awareness for informal workers.
                  </p>
                  <div className="iw-hero-actions">
                    <button className="iw-btn-white">
                      <FileText size={18} /> e-Shram Registration
                    </button>
                    <button className="iw-btn-transparent">
                      View Your Benefits
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Video Module */}
            <section className="iw-section">
              <div className="iw-section-header">
                <h2 className="iw-section-title">Shramik Legal Education</h2>
                <p className="iw-section-subtitle">Empowering informal workers through visual legal literacy</p>
              </div>
              <div className="iw-video-card">
                <div 
                  className="iw-video-media-wrapper"
                  style={{ cursor: isPlaying ? 'default' : 'pointer' }}
                  onClick={!isPlaying ? () => setIsPlaying(true) : undefined}
                >
                  {isPlaying ? (
                    <>
                      <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/XrwQKF5KKnU?autoplay=1"
                        title="Shramik Nyay Video"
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
                      <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrcroscz6GIQrBz0Bi9loJ83QourfRIpHz64dlPxGCR_NRXwBYs4Bna-ByCHwL_GAnHkLOQXe5_iM7UGWePKXjMRLXsTzaZ5dT3Gg6ps4xHAhdHVJqVmM5cZNiy7HV-kGOf2dUTsejadff9QOSW1IquxX1QsfK0o4PQAbBi3vI5hdMl6kvyFiytDKhn1WOWBBPMlUVPmjOm5DwlNvgK5ocQdk5oSG_WSSAjdYGJFcvENISAUB_su1vlSuPE6By8_4Gwi8TrjfSLHye" alt="Shramik Nyay Video Thumbnail" className="iw-video-img" />
                      <div className="iw-video-play-overlay">
                        <div className="iw-play-icon-box">
                          <Play size={32} fill="#0f3263" color="#0f3263" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="iw-video-info">
                  <span className="iw-video-badge">NEW VIDEO GUIDE</span>
                  <h3 className="iw-video-title">Shramik Nyay: Adhikaar Apké — Informal Workers' Rights</h3>
                  <p className="iw-video-desc">
                    An in-depth video guide on e-Shram benefits, social security identification, minimum wage protections, and occupational safety codes.
                  </p>
                  <div className="iw-video-actions">
                    <button 
                      className="iw-btn-watch"
                      onClick={() => setIsPlaying(true)}
                      disabled={isPlaying}
                    >
                      <Play size={16} fill="#fff" /> {isPlaying ? "Playing..." : "Watch Now"}
                    </button>
                    <button className="iw-btn-transcript">
                      <Download size={16} /> Download Transcript
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Bento Grid: Key Services & Awareness */}
            <section className="iw-section">
              <div className="iw-bento-grid">
                
                {/* 1. e-Shram Card (Col Span 8 equivalent, which is Col Span 2 in a 3-column grid) */}
                <div className="iw-bento-card iw-col-2 iw-flex-row">
                  <div className="iw-bento-card-left">
                    <div className="iw-card-icon-box orange-bg">
                      <FileText size={24} color="#fff" />
                    </div>
                    <h3 className="iw-card-title">e-Shram Universal ID</h3>
                    <p className="iw-card-desc">
                      Register now to get your UAN and access Rs. 2 Lakh Accidental Insurance, maternity benefits, and pension schemes across all states.
                    </p>
                    <div className="iw-bullet-list">
                      <div className="iw-bullet-item"><Landmark size={14} className="text-green" /> Aadhaar-seeded Identification</div>
                      <div className="iw-bullet-item"><Landmark size={14} className="text-green" /> Direct Benefit Transfer (DBT) Ready</div>
                    </div>
                    <button className="iw-btn-register">Register with Aadhaar</button>
                  </div>
                  <div className="iw-bento-card-right">
                    <div className="iw-qr-box">
                      <span className="iw-qr-icon">📱</span>
                      <p className="iw-qr-text">Instant ID Generation</p>
                    </div>
                  </div>
                </div>

                {/* 2. Legal Awareness (Col Span 4 equivalent, which is Col Span 1) */}
                <div className="iw-bento-card navy-bg text-white">
                  <div className="iw-card-icon-box transparent-bg">
                    <Scale size={24} color="#fff" />
                  </div>
                  <h3 className="iw-card-title text-white">Know Your Rights</h3>
                  <p className="iw-card-desc text-white-opacity">
                    A simple guide to the new Labour Codes and how they protect informal workers from exploitation.
                  </p>
                  <div className="iw-mini-list">
                    <div className="iw-mini-card">
                      <div className="iw-mini-title">Minimum Wage Protection</div>
                      <div className="iw-mini-desc">Ensuring fair pay across all sectors.</div>
                    </div>
                    <div className="iw-mini-card">
                      <div className="iw-mini-title">Safety & Health Standards</div>
                      <div className="iw-mini-desc">Mandatory workplace safety norms.</div>
                    </div>
                  </div>
                  <a href="#library" className="iw-card-link-saffron">
                    Explore Legal Library <ChevronRight size={14} />
                  </a>
                </div>

                {/* 3. Pension PM-SYM (Col Span 4 equivalent, which is Col Span 1) */}
                <div className="iw-bento-card green-bg text-white">
                  <span className="iw-card-pre-title">SOCIAL SECURITY</span>
                  <div className="iw-card-header-flex">
                    <div>
                      <h3 className="iw-card-title text-white">PM-SYM</h3>
                      <p className="iw-card-sub-title">Pension Yojana</p>
                    </div>
                    <span className="iw-coin-graphic">🏦</span>
                  </div>
                  <p className="iw-card-desc text-white-opacity">
                    A voluntary and contributory pension scheme for unorganised workers. Assured monthly pension of ₹3,000/- after age 60.
                  </p>
                  <button className="iw-btn-eligibility">Check Eligibility</button>
                </div>

                {/* 4. Legal Aid (Col Span 1) */}
                <div className="iw-bento-card flex-row-layout">
                  <div className="iw-card-circle-icon red-bg">
                    <ShieldAlert size={20} color="#ba1a1a" />
                  </div>
                  <div>
                    <h3 className="iw-card-title">Legal Aid for Migrants</h3>
                    <p className="iw-card-desc">
                      Immediate legal assistance and dispute resolution for migrant workers across state borders.
                    </p>
                    <button className="iw-link-brand">Connect to Advocate 📞</button>
                  </div>
                </div>

                {/* 5. Skill Upgradation (Col Span 1) */}
                <div className="iw-bento-card flex-row-layout">
                  <div className="iw-card-circle-icon blue-bg">
                    <Users size={20} color="#002869" />
                  </div>
                  <div>
                    <h3 className="iw-card-title">Skill Upgradation</h3>
                    <p className="iw-card-desc">
                      Access free certification and training under the PM Kaushal Vikas Yojana through your e-Shram card.
                    </p>
                    <button className="iw-link-brand">View Courses ↗</button>
                  </div>
                </div>

              </div>
            </section>

            {/* Dynamic Stats Section */}
            <section className="iw-stats-section">
              <div className="iw-stat-item">
                <div className="iw-stat-value">28Cr+</div>
                <div className="iw-stat-label">Registered Workers</div>
              </div>
              <div className="iw-stat-divider"></div>
              <div className="iw-stat-item">
                <div className="iw-stat-value text-secondary">₹1200Cr</div>
                <div className="iw-stat-label">Benefits Disbursed</div>
              </div>
              <div className="iw-stat-divider"></div>
              <div className="iw-stat-item">
                <div className="iw-stat-value text-green">400+</div>
                <div className="iw-stat-label">Occupational Categories</div>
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
            {useLocalPlayer ? (
              <video
                width="100%"
                height="85%"
                controls
                autoPlay
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                style={{ borderRadius: '8px', background: '#000', width: '100%', objectFit: 'contain' }}
              />
            ) : (
              <iframe
                width="100%"
                height="85%"
                src={activeVideoUrl}
                title="Official Legal Awareness Seminar"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                style={{ borderRadius: '8px' }}
              ></iframe>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', gap: '10px' }}>
              <button 
                onClick={() => setUseLocalPlayer(!useLocalPlayer)}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                {useLocalPlayer ? "◀ Switch to YouTube Player" : "⚠️ Video not loading? Try Local Stream"}
              </button>
              <button 
                onClick={playRandomVideo}
                style={{
                  background: 'var(--saffron, #f47920)',
                  border: 'none',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                Play Random YouTube Video 🔀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
