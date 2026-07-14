import React from 'react';
import './ThreeColumns.css';

const acts = [
  { 
    title: 'Digital Personal Data Protection Act', 
    date: 'MARCH 12, 2024', 
    desc: 'Guidelines for cross-border data transfer and fiduciary responsibilities of data holders.' 
  },
  { 
    title: 'Bharatiya Nyaya Sanhita Amendment', 
    date: 'FEB 28, 2024', 
    desc: 'Major procedural reforms in criminal justice delivery and evidence handling protocols.' 
  },
];

const lokAdalat = [
  { 
    day: '14', month: 'JUN', 
    title: 'National Lok Adalat', 
    desc: 'Civil & Revenue Matters', 
    badge: 'PAN INDIA', 
    color: '#f39c12' 
  },
  { 
    day: '22', month: 'JUN', 
    title: 'Special Lok Adalat', 
    desc: 'MACT & Insurance Claims', 
    badge: 'NEW DELHI', 
    color: '#1565c0' 
  },
  { 
    day: '05', month: 'JUL', 
    title: 'District Adalat', 
    desc: 'Family & Matrimonial Cases', 
    badge: 'LUCKNOW, UP', 
    color: '#2e7d32' 
  },
];

const news = [
  {
    type: 'main',
    tag: 'MENTORSHIP PROGRAM',
    title: 'Pro-Bono Legal Clinic Outreach expands to 50 more remote villages in tribal areas.',
    img: '/legal_clinic_outreach_1781696075064.png',
  },
  {
    type: 'sub',
    title: 'NALSA launches new portal for prisoner legal rights and welfare.',
    time: '2 HOURS AGO',
    img: '/signing_document_1781696086566.png',
  }
];

export default function ThreeColumns() {
  return (
    <section className="three-col-section" id="acts">
      <div className="container three-col-grid">

        {/* Acts & Rules */}
        <div className="col-panel">
          <div className="panel-header">
            <h3><span className="icon">⚖️</span> ACTS & RULES</h3>
          </div>
          <div className="acts-list">
            {acts.map((a, i) => (
              <div key={i} className="act-card">
                <div className="act-date-tag">{a.date}</div>
                <div className="act-title-text">{a.title}</div>
                <div className="act-desc-text">{a.desc}</div>
              </div>
            ))}
          </div>
          <button className="view-all-btn">VIEW ALL GAZETTES & PUBLICATIONS</button>
        </div>

        {/* Lok Adalat Schedule */}
        <div className="col-panel" id="lok-adalat">
          <div className="panel-header">
            <h3><span className="icon">🗓️</span> LOK ADALAT SCHEDULE</h3>
          </div>
          <div className="lok-list">
            {lokAdalat.map((l, i) => (
              <div key={i} className="lok-card" style={{ borderLeftColor: l.color }}>
                <div className="lok-date-box" style={{ background: '#0f3263' }}>
                  <span className="lok-day">{l.day}</span>
                  <span className="lok-month">{l.month}</span>
                </div>
                <div className="lok-info">
                  <div className="lok-title-text">{l.title}</div>
                  <div className="lok-desc-text">{l.desc}</div>
                  <span className="lok-badge">{l.badge}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal News */}
        <div className="col-panel">
          <div className="panel-header">
            <h3><span className="icon">📰</span> LEGAL AID NEWS</h3>
          </div>
          <div className="news-list">
            {news.map((n, i) => (
              n.type === 'main' ? (
                <div key={i} className="news-card-main" style={{ backgroundImage: `url(${n.img})` }}>
                  <div className="news-main-overlay">
                    <span className="news-tag">{n.tag}</span>
                    <div className="news-title-main">{n.title}</div>
                  </div>
                </div>
              ) : (
                <div key={i} className="news-card-sub">
                  <img src={n.img} alt="news" className="news-sub-img" />
                  <div className="news-sub-info">
                    <div className="news-title-sub">{n.title}</div>
                    <div className="news-time">{n.time}</div>
                  </div>
                </div>
              )
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
