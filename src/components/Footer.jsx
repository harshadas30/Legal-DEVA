import React from 'react';
import './Footer.css';

const quickLinks = ['Digital India Portal', 'India.gov.in', 'Supreme Court of India', 'Ministry of Law & Justice', 'Press Council', 'IndiaCode.nic.in'];
const govPortals = ['Government of India', 'eCourts Services', 'National Portal', 'DARPG', 'Vacancies'];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">

          {/* About */}
          <div className="footer-col about-col">
            <div className="footer-logo">
              <span className="footer-emblem"></span>
              <div>
                <div className="footer-brand">Legal DEVA</div>
                <div className="footer-brand-sub">National Legal Services Authority</div>
              </div>
            </div>
            <p className="footer-about">
              A flagship initiative of the Government of India, Ministry of Law &amp; Justice, empowering every citizen with free &amp; competent legal services and transparent case management.
            </p>
            <div className="social-links">
              <a href="#" className="social-btn" id="social-fb" aria-label="Facebook">f</a>
              <a href="#" className="social-btn" id="social-tw" aria-label="Twitter">𝕏</a>
              <a href="#" className="social-btn" id="social-yt" aria-label="YouTube">▶</a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              {quickLinks.map(l => <li key={l}><a href="#" id={`qlink-${l.replace(/\s/g, '-').toLowerCase()}`}>{l}</a></li>)}
            </ul>
          </div>

          {/* Gov Portals */}
          <div className="footer-col">
            <h4 className="footer-heading">Gov. Web Portals</h4>
            <ul className="footer-links">
              {govPortals.map(l => <li key={l}><a href="#" id={`glink-${l.replace(/\s/g, '-').toLowerCase()}`}>{l}</a></li>)}
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-col">
            <h4 className="footer-heading">Contact Us</h4>
            <address className="footer-address">
              <p>12/11, Jam Nagar House, Shahjahan Road</p>
              <p>New Delhi – 110 011</p>
              <p className="mt-8"> +91-11-23388922</p>

              <p>nalsa@nic.in</p>
            </address>

          </div>

        </div>
      </div>

      {/* Footer bottom */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>Copyright @ 2024
            National Legal Services Authority, Government of India. All rights reserved.</span>
          <div className="footer-bottom-links">
            <a href="#" id="Privacy policies">Privacy Policies</a>
            <a href="#" id="website-policies">Website Policies</a>
            <a href="#" id="footer-help">Help</a>
            <a href="#" id="footer-feedback">Feedback</a>
            <a href="#" id="footer-sitemap">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
