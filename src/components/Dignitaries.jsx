import React from 'react';
import './Dignitaries.css';

export default function Dignitaries() {
  return (
    <section className="dignitaries-section" id="dignitaries">
      <div className="container">
        <div className="section-header-center">
          <span className="section-badge">LEADERSHIP</span>
          <h2 className="section-title">Key Dignitaries & Patrons</h2>
          <div className="title-divider"></div>
        </div>

        <div className="dignitaries-grid">
          {/* Prime Minister Card */}
          <div className="dignitary-card pm-card-bg">
            <div className="dignitary-card-inner">
              <div className="dignitary-info">
                <span className="dignitary-role-badge">Hon'ble Prime Minister</span>
                <h3 className="dignitary-name">Shri Narendra Modi</h3>
                <p className="dignitary-quote">
                  "Ensuring ease of justice is as important as ease of living. Our endeavor is to make legal assistance accessible, transparent, and technology-driven for every citizen."
                </p>
                <div className="dignitary-action">
                  <a href="https://www.pmindia.gov.in" target="_blank" rel="noopener noreferrer" className="dignitary-link">
                    OFFICIAL PORTAL →
                  </a>
                </div>
              </div>
              <div className="dignitary-image-container">
                <img 
                  src="/pm_portrait.png" 
                  alt="Shri Narendra Modi" 
                  className="dignitary-img pm-img-adjust" 
                />
              </div>
            </div>
          </div>

          {/* Chief Minister Card */}
          <div className="dignitary-card cm-card-bg">
            <div className="dignitary-card-inner">
              <div className="dignitary-info">
                <span className="dignitary-role-badge">Hon'ble Chief Minister</span>
                <h3 className="dignitary-name">Shri Devendra Fadnavis</h3>
                <p className="dignitary-quote">
                  "Leveraging state-of-the-art AI systems and digital portals to bridge the gap between complex legal processes and our citizens across Maharashtra."
                </p>
                <div className="dignitary-action">
                  <a href="https://www.maharashtra.gov.in" target="_blank" rel="noopener noreferrer" className="dignitary-link">
                    OFFICIAL PORTAL →
                  </a>
                </div>
              </div>
              <div className="dignitary-image-container">
                <img 
                  src="/cm_portrait.png" 
                  alt="Shri Devendra Fadnavis" 
                  className="dignitary-img cm-img-adjust" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
