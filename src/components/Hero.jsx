import React, { useState, useEffect } from 'react';
import './Hero.css';

const slides = [
  {
    tag: 'FLAGSHIP INITIATIVE',
    title: 'Digital Justice for\nBharat Innovates',
    desc: 'A unified national portal empowering every citizen with immediate legal access, transparent case tracking, and AI-driven legal intelligence.',
    cta1: 'Find Legal Aid',
    cta2: 'View Dashboard',
  },
  {
    tag: 'CITIZEN EMPOWERMENT',
    title: 'Know Your Rights\nAnywhere, Anytime',
    desc: 'Access multilingual legal guidance, lok adalat schedules, and free legal aid services across all 28 states and 8 UTs.',
    cta1: 'Explore Services',
    cta2: 'Learn More',
  },
  {
    tag: 'AI-POWERED PORTAL',
    title: 'Smart Case Tracking\nAt Your Fingertips',
    desc: 'Real-time case status, predictive hearing alerts, and AI legal assistant available 24/7 in 22 official languages.',
    cta1: 'Track My Case',
    cta2: 'AI Assistant',
  },
];

const stats = [
  { label: 'Cases Resolved', value: '2,45,678' },
  { label: 'Active Legal Volunteers', value: '15,000+' },
  { label: 'Digital Grievances Handled', value: '98%' },
  { label: 'Districts Covered', value: '766' },
];

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setActive((p) => (p + 1) % slides.length),
      5000
    );
    return () => clearInterval(t);
  }, []);

  const s = slides[active];

  return (
    <section className="hero">
      <div className="hero-bg" />

      <div className="container hero-inner">
        {/* Left content */}
        <div className="hero-content">
          <div className="hero-tag">{s.tag}</div>

          <h1 className="hero-title" style={{ fontSize: '48px' }}>
            {s.title.split('\n')[0]} <br />
            <span style={{ color: 'var(--saffron)' }}>{s.title.split('\n')[1]}</span>
          </h1>

          <p className="hero-desc">
            {s.desc}
          </p>

          <div className="hero-btns">
            <button className="btn-primary hero-btn" style={{ background: '#fff', color: 'var(--navy)', fontWeight: '800' }}>
              {s.cta1 === 'Find Legal Aid' ? 'ASK LEGAL DEVA ⚡' : s.cta1 === 'Explore Services' ? 'EXPLORE SERVICES 🔍' : 'TRACK MY CASE 📋'}
            </button>

            <button className="btn-outline hero-btn" style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', fontWeight: '800' }}>
              {s.cta2 === 'View Dashboard' ? 'VIEW DASHBOARD 🔠' : s.cta2 === 'Learn More' ? 'LEARN MORE 📖' : 'ASK AI ASSISTANT 🤖'}
            </button>
          </div>

          <div className="hero-dots" style={{ marginTop: '20px' }}>
            {slides.map((_, index) => (
              <button
                key={index}
                className={`hero-dot ${active === index ? 'active' : ''}`}
                onClick={() => setActive(index)}
              />
            ))}
          </div>
        </div>

        {/* Center Cutout Dignitaries */}
        <div className="hero-cutouts">
          <div className="cutout-container cji-cutout">
            <img 
              src="/cji_portrait.png" 
              alt="Shri. Surya Kant" 
              className="cutout-img" 
            />
            <div className="cji-callout">
              <span className="callout-dot"></span>
              <span className="callout-line"></span>
              <div className="cutout-badge">
                <span className="cutout-name">Shri. Surya Kant</span>
                <span className="cutout-title">Hon'ble Chief Justice</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar with Light Overlay Event Card */}
        <div className="hero-sidebar">
          {/* Ongoing events card */}
          <div className="hero-event-card light-overlay">
              <div className="event-card-header" style={{ background: 'transparent', display: 'flex', justifyContent: 'space-between', padding: '16px' }}>
                <span style={{ color: 'var(--saffron)' }}>ONGOING EVENTS</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="event-nav-btn"
                    onClick={() => setActive((p) => (p - 1 + slides.length) % slides.length)}
                    aria-label="Previous Slide"
                  >
                    ‹
                  </button>
                  <button 
                    className="event-nav-btn"
                    onClick={() => setActive((p) => (p + 1) % slides.length)}
                    aria-label="Next Slide"
                  >
                    ›
                  </button>
                </div>
              </div>

            <div className="event-item" style={{ borderBottom: 'none', background: 'transparent' }}>
              <div className="event-date" style={{ background: 'rgba(255, 255, 255, 0.9)', color: 'var(--navy)', padding: '12px', minWidth: '60px' }}>
                <span className="ev-day" style={{ fontSize: '24px' }}>14</span>
                <span className="ev-mon">JUNE</span>
                <span className="ev-mon" style={{ fontSize: '9px', marginTop: '4px' }}>2026</span>
              </div>

              <div className="event-info">
                <div className="event-name" style={{ color: '#fff', fontSize: '15px' }}>National Lok Adalat 2026</div>
                <div className="event-desc" style={{ color: '#e2edfb' }}>
                  Pre-litigation and pending cases across all districts. Special focus on digital mediation.
                </div>
                <div style={{ fontSize: '10px', color: 'var(--saffron)', fontWeight: 'bold', display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <span>📍 PAN INDIA</span>
                  <span>⏱ 10:00 AM ONWARDS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Stats */}
      <div className="marquee-container">
        <div className="marquee">
          <div className="marquee-content">
            {[...stats, ...stats, ...stats, ...stats].map((stat, idx) => (
              <span key={idx} className="marquee-item">
                <span className="marquee-dot"></span>
                {stat.label}: {stat.value}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}