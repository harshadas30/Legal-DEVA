import React, { useState } from 'react';
import './Header.css';
import { Link } from 'react-router-dom';

const navLinks = [
  { label: 'HOME', href: '/' },
  { label: 'ABOUT US', href: '/about-us' },
  { label: 'ACTS & RULES', href: '#acts' },
  { label: 'E-SERVICES', href: '#services' },
  { label: 'DOCUMENTS', href: '/documents' },
  { label: 'LIBRARY', href: '/library' },
  { label: 'GOV OPERATION', href: '/gov-operation' },
  { label: 'HELP DESK', href: '#' },
  { label: 'LEGAL RESEARCH', href: '/legal-research' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="header">
      {/* Top Utility Bar */}
      <div className="top-utility-bar">
        <div className="container utility-inner">
          <div className="utility-left">
            <span className="gov-india"><img src="https://upload.wikimedia.org/wikipedia/en/4/41/Flag_of_India.svg" alt="Indian Flag" className="india-flag-icon" /> GOVERNMENT OF INDIA</span>
            <a href="#main-content" className="skip-link">SKIP TO MAIN CONTENT</a>
          </div>
          <div className="utility-right">
            <div className="text-resize">
              <button>A-</button>
              <button>A</button>
              <button>A+</button>
            </div>
            <span className="utility-divider">|</span>
            <div className="language-select">
              <span className="icon">🌐</span> ENGLISH
            </div>
            <a href="#sitemap" className="sitemap-link">SITE MAP</a>
          </div>
        </div>
      </div>

      {/* Brand bar */}
      <div className="brandbar">
        <div className="container brandbar-inner">
          <div className="brand-logo">
            <img src="/ashoka-emble.png" alt="Ashoka Pillar"
              className="logo-emblem" />

            <div className="brand-text">
              <div className="brand-subtitle">राष्ट्रीय विधिक सेवा प्राधिकरण | Ministry of Law & Justice, Govt. of India</div>
              <div className="brand-title">NATIONAL LEGAL SERVICES AUTHORITY</div>

            </div>
          </div>
          <div className="brand-actions">
            <div className="search-box">
              <input type="text" placeholder="Search nalsa.gov.in..." id="global-search" />
              <button aria-label="search">🔍</button>
            </div>
            <button className="btn-primary" id="legal-aid-btn">Sign in </button>
            <img src="/logo2.png" alt="Nalsa logo"
              className="nalsa-logo" />
          </div>
        </div>
      </div>

      {/* Nav bar */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="toggle menu">☰</button>
          <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {navLinks.map((n) => (
              // <li key={n.label}>
              //   <a href={n.href} className={`nav-link ${n.active ? 'active' : ''}`}>{n.label}</a>
              // </li>
              <li key={n.label}>
                {n.href.startsWith('/') ? (
                  <Link to={n.href} className="nav-link">{n.label}</Link>
                ) : (
                  <a href={n.href} className="nav-link">{n.label}</a>
                )}
              </li>
            ))}
          </ul>
          <a href="#login" className="nav-login-btn" id="nav-login">Citizen Login</a>
        </div>
      </nav>
    </header>
  );
}
