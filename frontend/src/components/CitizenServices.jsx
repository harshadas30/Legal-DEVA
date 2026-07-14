import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MitraChat from './MitraChat';
import ContactModal from './ContactModal';
import './CitizenServices.css';

const services = [
  {
    id: 'judiciary',
    image: '/track_court_case_1781695874537.png',
    tag: 'JUDICIARY',
    tagColor: '#f0f4f8',
    tagTextColor: '#0f3263',
    title: 'Track Court Case',
    desc: 'Real-time status updates and hearing schedules for all District and High Courts in India.',
    cta: 'SEARCH CASE'
  },
  {
    id: 'ai-support',
    image: '/ai_legal_assistant_new.jpg',
    tag: 'AI SUPPORT',
    tagColor: '#fbf0f8',
    tagTextColor: '#9c27b0',
    title: 'ASK MITRA ',
    desc: 'Instant AI-driven legal query resolution and primary documentation assistance in 22 languages.',
    cta: 'START CHAT'
  },
  {
    id: 'help-desk',
    image: '/multilingual_help_desk_1781695900634.png',
    tag: 'HELP DESK',
    tagColor: '#f0f4f8',
    tagTextColor: '#0f3263',
    title: 'Help Desk (मदत केंद्र )',
    desc: 'Get instant voice and chat assistance for government services in Marathi, Hindi, Gujarati, Kannada, and English. Our support team is here to guide you through every step.',
    cta: 'CONTACT HELP DESK'
  },
  {
    id: 'awareness',
    image: '/know_your_rights_new.jpg',
    tag: 'AWARENESS',
    tagColor: '#fff8eb',
    tagTextColor: '#f39c12',
    title: 'Know Your Rights',
    desc: 'Simplified guides on fundamental rights, women\'s safety laws, and consumer protection acts.',
    cta: 'READ GUIDES'
  }
];

export default function CitizenServices() {
  const [chatOpen, setChatOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      <section className="citizen-section" id="services">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ color: '#0f3263', fontSize: '28px', marginBottom: '8px' }}>Citizen Services</h2>
              <p className="section-sub" style={{ color: '#667', fontSize: '14px' }}>Digital access to legal aids and judicial information</p>
            </div>
            <a href="#" className="explore-all" id="explore-all-services" style={{ color: '#0f3263', fontWeight: 'bold' }}>EXPLORE ALL SERVICES →</a>
          </div>

          <div className="services-grid">
            {services.map(s => (
              <div key={s.id} className="service-card" id={`service-${s.id}`}>
                <div className="service-image-container">
                  <img src={s.image} alt={s.title} className="service-image" />
                </div>

                <div className="service-content">
                  <span className="service-badge" style={{ background: s.tagColor, color: s.tagTextColor }}>{s.tag}</span>
                  <h3 className="service-title">{s.title}</h3>
                  <p className="service-desc">{s.desc}</p>
                  {s.id === 'awareness' ? (
                    <Link to="/nari-nyaya" className="service-btn" style={{ textDecoration: 'none', textAlign: 'center', display: 'block' }}>{s.cta}</Link>
                  ) : s.id === 'judiciary' ? (
                    <Link to="/track-case" className="service-btn" style={{ textDecoration: 'none', textAlign: 'center', display: 'block' }}>{s.cta}</Link>
                  ) : s.id === 'ai-support' ? (
                    <button className="service-btn" id="open-mitra-chat" onClick={() => setChatOpen(true)}>{s.cta}</button>
                  ) : s.id === 'help-desk' ? (
                    <button className="service-btn" onClick={() => setContactOpen(true)}>{s.cta}</button>
                  ) : (
                    <button className="service-btn">{s.cta}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MITRA Chatbot Modal */}
      {chatOpen && <MitraChat onClose={() => setChatOpen(false)} />}

      {/* Multilingual Help Desk Contact Modal */}
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
    </>
  );
}
