import React, { useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import { Shield, BookOpen, Scale, Users, Award, Landmark, History } from 'lucide-react';
import './AboutUs.css';

export default function AboutUs() {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview & History', icon: <Landmark size={18} /> },
    { id: 'mandate', label: 'Constitutional Mandate', icon: <Scale size={18} /> },
    { id: 'pillars', label: 'Core Pillars of DEVA', icon: <Shield size={18} /> },
    { id: 'leadership', label: 'Governing Leadership', icon: <Users size={18} /> },
  ];

  return (
    <div className="about-page-wrapper">
      <Header />
      
      <main className="about-main-content">
        {/* Banner Hero */}
        <section className="about-hero">
          <div className="about-hero-overlay">
            <div className="container about-hero-inner">
              <Landmark className="hero-monument-icon" size={48} />
              <span className="about-badge">MINISTRY OF LAW & JUSTICE • GOVT OF INDIA</span>
              <h1 className="about-hero-title">हमारे बारे में | About NALSA & Digital Justice</h1>
              <p className="about-hero-sub">
                Ensuring equal access to justice, promoting digital inclusion, and delivering legal empowerment across Bharat.
              </p>
            </div>
          </div>
        </section>

        {/* AICTE Layout Split View */}
        <div className="container aicte-layout-container">
          {/* Left Navigation Sidebar */}
          <aside className="aicte-page-sidebar">
            <div className="sidebar-menu-title">NAVIGATION MENU</div>
            <ul className="sidebar-menu-list">
              {tabs.map((tab) => (
                <li key={tab.id}>
                  <button 
                    className={`sidebar-menu-item ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="sidebar-info-banner">
              <h5>Help & Support</h5>
              <p>For official inquiries or legal aid requests, contact our central legal aid desk.</p>
              <a href="#help" className="sidebar-info-link">NALSA Helpdesk →</a>
            </div>
          </aside>

          {/* Right Main Content Panel */}
          <section className="aicte-page-content">
            {activeTab === 'overview' && (
              <div className="aicte-content-card animate-fade-in">
                <div className="card-header-row">
                  <History className="card-header-icon" size={24} />
                  <h2>Overview & Historical Foundation</h2>
                </div>
                <div className="title-bottom-line"></div>
                
                <p className="content-paragraph">
                  The National Legal Services Authority (NALSA) has been constituted under the Legal Services Authorities Act, 1987 to monitor and evaluate implementation of legal aid programs and to lay down policies and principles for making legal services available under the Act.
                </p>
                <p className="content-paragraph">
                  In the state levels, State Legal Services Authority has been constituted to give effect to the policies and directions of NALSA and to give free legal services to the people and conduct Lok Adalats in the State.
                </p>
                
                <div className="highlights-row">
                  <div className="highlight-item">
                    <h3>39+ Years</h3>
                    <p>Enacting Access to Justice since 1987</p>
                  </div>
                  <div className="highlight-item">
                    <h3>20 Lakh+</h3>
                    <p>Free legal aid consultations handled</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'mandate' && (
              <div className="aicte-content-card animate-fade-in">
                <div className="card-header-row">
                  <Scale className="card-header-icon" size={24} />
                  <h2>Constitutional Mandate: Article 39A</h2>
                </div>
                <div className="title-bottom-line"></div>

                <div className="parchment-quote-box">
                  <blockquote>
                    "The State shall secure that the operation of the legal system promotes justice, on a basis of equal opportunity, and shall, in particular, provide free legal aid, by suitable legislation or schemes or in any other way, to ensure that opportunities for securing justice are not denied to any citizen by reason of economic or other disabilities."
                  </blockquote>
                  <cite>— Constitution of India (Inserted by 42nd Amendment, 1976)</cite>
                </div>

                <p className="content-paragraph">
                  Our digital initiative, <strong>Legal DEVA</strong>, serves as a core technology instrument to satisfy Article 39A by bringing responsive legal assistance directly to Indian citizens via secure AI nodes.
                </p>
              </div>
            )}

            {activeTab === 'pillars' && (
              <div className="aicte-content-card animate-fade-in">
                <div className="card-header-row">
                  <Shield className="card-header-icon" size={24} />
                  <h2>Core Pillars of Digital Justice</h2>
                </div>
                <div className="title-bottom-line"></div>

                <div className="pillars-grid-row">
                  <div className="pillar-item-box">
                    <Award className="item-icon" size={20} />
                    <div>
                      <h4>Access to Justice</h4>
                      <p>Providing free, competent, and high-quality legal representation to marginalized groups.</p>
                    </div>
                  </div>

                  <div className="pillar-item-box">
                    <BookOpen className="item-icon" size={20} />
                    <div>
                      <h4>Legal Literacy</h4>
                      <p>Educating citizens on basic legal remedies, rights, and constitutional safety valves.</p>
                    </div>
                  </div>

                  <div className="pillar-item-box">
                    <Scale className="item-icon" size={20} />
                    <div>
                      <h4>Alternate Dispute Resolution</h4>
                      <p>Organizing Lok Adalats and pre-litigation centers to resolve cases amicably.</p>
                    </div>
                  </div>

                  <div className="pillar-item-box">
                    <Shield className="item-icon" size={20} />
                    <div>
                      <h4>Sovereign AI Integration</h4>
                      <p>Leveraging verified models to parse laws, analyze cases, and deliver digital guidance.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'leadership' && (
              <div className="aicte-content-card animate-fade-in">
                <div className="card-header-row">
                  <Users className="card-header-icon" size={24} />
                  <h2>Patronage & Governing Structure</h2>
                </div>
                <div className="title-bottom-line"></div>

                <div className="governing-structure-list">
                  <div className="structure-card">
                    <div className="structure-tag-badge">PATRON-IN-CHIEF</div>
                    <h4>Hon'ble Chief Justice of India</h4>
                    <p className="subtitle-org">Supreme Court of India</p>
                    <p className="desc-text">Guides the National Legal Services Authority on constitutional guidelines, policy initiatives, and national level legal aid directives.</p>
                  </div>

                  <div className="structure-card">
                    <div className="structure-tag-badge exec">EXECUTIVE CHAIRMAN</div>
                    <h4>Hon'ble Senior Judge</h4>
                    <p className="subtitle-org">Supreme Court of India</p>
                    <p className="desc-text">Directs the implementation of legal aid schemes, alternative dispute resolution mechanics, and digital innovation programs.</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
