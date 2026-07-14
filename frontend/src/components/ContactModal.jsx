import React from 'react';
import { Phone, Mail, MapPin, Globe, Clock, Headphones } from 'lucide-react';
import './ContactModal.css';

export default function ContactModal({ onClose }) {
  return (
    <div className="contact-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="contact-modal">
        {/* Modal Header */}
        <div className="contact-header">
          <div className="contact-header-content">
            <div className="contact-icon-wrapper">
              <Headphones size={24} color="#fff" />
            </div>
            <div>
              <h2 className="contact-title">Multilingual Help Desk</h2>
              <p className="contact-subtitle">We are here to assist you in your preferred language.</p>
            </div>
          </div>
          <button className="contact-close-btn" onClick={onClose} title="Close">✕</button>
        </div>

        {/* Modal Body */}
        <div className="contact-body">
          
          <div className="contact-info-grid">
            {/* Toll Free Section */}
            <div className="contact-card primary-card">
              <div className="contact-card-icon"><Phone size={20} /></div>
              <div className="contact-card-details">
                <span className="contact-label">National Toll-Free Helpline</span>
                <span className="contact-value highlight">14566 / 1516</span>
                <span className="contact-subtext">Available Mon-Sat (10:00 AM to 6:00 PM)</span>
              </div>
            </div>

            {/* Email Section */}
            <div className="contact-card">
              <div className="contact-card-icon"><Mail size={20} /></div>
              <div className="contact-card-details">
                <span className="contact-label">Email Support</span>
                <span className="contact-value">support@ecourts.gov.in</span>
                <span className="contact-subtext">Responses typically within 24 hours</span>
              </div>
            </div>
          </div>

          <div className="contact-divider" />

          {/* Regional Support */}
          <div className="regional-support-section">
            <h3 className="section-heading"><Globe size={16} /> Regional Language Support</h3>
            <div className="regional-grid">
              <div className="regional-item">
                <span className="lang-name">Marathi / मराठी</span>
                <span className="lang-number">1800-222-111</span>
              </div>
              <div className="regional-item">
                <span className="lang-name">Hindi / हिंदी</span>
                <span className="lang-number">1800-111-222</span>
              </div>
              <div className="regional-item">
                <span className="lang-name">Gujarati / ગુજરાતી</span>
                <span className="lang-number">1800-333-444</span>
              </div>
              <div className="regional-item">
                <span className="lang-name">Kannada / ಕನ್ನಡ</span>
                <span className="lang-number">1800-444-555</span>
              </div>
            </div>
          </div>

          <div className="contact-divider" />

          {/* Address Section */}
          <div className="address-section">
            <div className="address-icon"><MapPin size={24} /></div>
            <div className="address-details">
              <span className="address-title">Department of Justice, eCourts Project</span>
              <p className="address-text">
                Jaisalmer House, 26, Mansingh Road,<br />
                New Delhi - 110011, India.
              </p>
            </div>
          </div>

        </div>
        
        {/* Modal Footer */}
        <div className="contact-footer">
          <button className="btn-outline close-action-btn" onClick={onClose}>Close Window</button>
        </div>
      </div>
    </div>
  );
}
