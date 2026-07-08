import React, { useEffect, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import ConversationalFormChat from './ConversationalFormChat';
import GovernmentApplicationDocument from './GovernmentApplicationDocument';
import { hasGovernmentDocument } from './governmentDocumentGenerators';
import { APPLICATION_FORMS } from './documentFormTemplates';
import {
  FileText, Search, Shield, IdCard, FileBadge, Landmark,
  Car, Plane, CreditCard, Vote, Scale, AlertTriangle,
  MapPin, Heart, Users, Building2, ClipboardList, ChevronRight,
  ArrowLeft, Download, Printer, CheckCircle2
} from 'lucide-react';
import './Documents.css';

const ICON_MAP = {
  rti: { icon: ClipboardList, bg: '#e8f4fd', color: '#05327d' },
  fir: { icon: Shield, bg: '#fef3e8', color: '#d4630a' },
  aadhaar: { icon: IdCard, bg: '#f0fdf4', color: '#15803d' },
  'birth-death': { icon: Heart, bg: '#fdf2f8', color: '#be185d' },
  caste: { icon: FileBadge, bg: '#f5f3ff', color: '#6d28d9' },
  income: { icon: CreditCard, bg: '#ecfdf5', color: '#047857' },
  domicile: { icon: MapPin, bg: '#fff7ed', color: '#c2410c' },
  driving: { icon: Car, bg: '#eff6ff', color: '#1d4ed8' },
  passport: { icon: Plane, bg: '#f0f9ff', color: '#0369a1' },
  pan: { icon: FileText, bg: '#fefce8', color: '#a16207' },
  voter: { icon: Vote, bg: '#fdf4ff', color: '#7e22ce' },
  'legal-aid': { icon: Scale, bg: '#e8f0fe', color: '#05327d' },
  consumer: { icon: AlertTriangle, bg: '#fff1f2', color: '#be123c' },
  'land-records': { icon: Landmark, bg: '#f7fee7', color: '#4d7c0f' },
  'police-verify': { icon: Users, bg: '#f1f5f9', color: '#334155' },
  marriage: { icon: Building2, bg: '#fce7f3', color: '#9d174d' }
};

const TILE_IMAGES = {
  rti: '/documents/rti.png',
  fir: '/documents/fir.png',
  aadhaar: '/documents/aadhaar.png',
  'birth-death': '/documents/birth-death.png',
  caste: '/documents/caste.png',
  income: '/documents/income.png',
  domicile: '/documents/domicile.png',
  driving: '/documents/driving.png',
  passport: '/documents/passport.png',
  pan: '/documents/pan.png',
  voter: '/documents/voter.png',
  'legal-aid': '/documents/legal-aid.png',
  consumer: '/documents/consumer.png',
  'land-records': '/documents/land-records.png',
  'police-verify': '/documents/police-verify.png',
  marriage: '/documents/marriage.png'
};

const CATEGORIES = ['All', 'Police & Justice', 'Identity & Civil', 'Certificates', 'Welfare & Rights'];

function buildEmptyForm(form) {
  const values = {};
  form.fields.forEach((f) => { values[f.name] = ''; });
  return values;
}

function ApplicationFormView({ form, onBack, initialValues }) {
  const [values, setValues] = useState(() => ({
    ...buildEmptyForm(form),
    ...initialValues,
  }));
  const [submitted, setSubmitted] = useState(false);
  const meta = ICON_MAP[form.id];
  const Icon = meta?.icon || FileText;

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setValues(buildEmptyForm(form));
    setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrint = () => {
    const docEl = document.getElementById('government-application-document');
    if (docEl) {
      docEl.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    requestAnimationFrame(() => window.print());
  };

  const showOfficialDocument = submitted && hasGovernmentDocument(form.id);

  return (
    <div className="documents-form-view">
      <button type="button" className="documents-back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Application Templates
      </button>

      <div className="documents-form-paper">
        <div className="documents-form-header">
          <div className="documents-form-header-left">
            <img src="/ashoka-emble.png" alt="Ashoka Emblem" className="documents-form-emblem" />
            <div>
              <p className="documents-form-govt">Government of India — Ministry of Law & Justice</p>
              <h2 className="documents-form-title">{form.title}</h2>
              <p className="documents-form-hindi">{form.hindi}</p>
            </div>
          </div>
          <div className="documents-form-header-right">
            <span className="documents-form-tag">{form.tag}</span>
            <div
              className="documents-form-icon-sm"
              style={{ background: meta?.bg, color: meta?.color }}
            >
              <Icon size={22} />
            </div>
          </div>
        </div>

        <p className="documents-form-act"><strong>Applicable Act / Rule:</strong> {form.act}</p>

        {initialValues && Object.values(initialValues).some(Boolean) && !submitted && (
          <div className="documents-form-prefilled-notice">
            <CheckCircle2 size={16} />
            Application pre-filled from your conversational session. Please review all details before submitting.
          </div>
        )}

        {submitted ? (
          <div className="documents-form-success">
            <CheckCircle2 size={48} />
            <h3>Application Submitted Successfully</h3>
            <p>
              {showOfficialDocument
                ? `Your official ${form.title} has been generated below in English, Hindi, and Marathi with complete government matter. Print or download the document, sign it, attach enclosures, and submit to the concerned authority.`
                : `Your ${form.title} has been recorded. Download or print a copy for your records and submit to the concerned authority.`}
            </p>
            <div className="documents-form-success-actions">
              <button type="button" className="documents-btn-primary" onClick={handlePrint}>
                <Printer size={16} /> {showOfficialDocument ? 'Print / Download Document' : 'Print Application'}
              </button>
              <button type="button" className="documents-btn-outline" onClick={handleReset}>
                Fill New Application
              </button>
            </div>
          </div>
        ) : (
          <form className="documents-application-form" onSubmit={handleSubmit}>
            <div className="documents-form-section-title">Applicant Details</div>
            <div className="documents-form-grid">
              {form.fields.map((field) => (
                <div
                  key={field.name}
                  className={`documents-form-group col-${field.col || 2}`}
                >
                  <label htmlFor={field.name}>
                    {field.label}
                    {field.required && <span className="required">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={field.name}
                      value={values[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      required={field.required}
                      rows={4}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={field.name}
                      value={values[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      required={field.required}
                    >
                      <option value="">— Select —</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={field.name}
                      type={field.type}
                      value={values[field.name]}
                      onChange={(e) => handleChange(field.name, e.target.value)}
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="documents-form-declaration">
              <label className="documents-declaration-label">
                <input type="checkbox" required />
                <span>
                  I hereby declare that the information furnished above is true and correct to the best of my knowledge.
                  I understand that furnishing false information may attract penal action under applicable law.
                </span>
              </label>
            </div>

            <div className="documents-form-actions">
              <button type="submit" className="documents-btn-primary">Submit Application</button>
              <button type="button" className="documents-btn-outline" onClick={handleReset}>Reset Form</button>
              <button type="button" className="documents-btn-outline" onClick={handlePrint}>
                <Download size={16} /> Download / Print
              </button>
            </div>
          </form>
        )}

        {submitted && showOfficialDocument && (
          <div className="documents-print-area">
            <GovernmentApplicationDocument
              formId={form.id}
              values={values}
              form={form}
            />
          </div>
        )}

        {submitted && !showOfficialDocument && (
          <div className="documents-form-preview">
            <h4>Application Summary</h4>
            <div className="documents-preview-grid">
              {form.fields.map((field) => (
                <div key={field.name} className="documents-preview-item">
                  <span className="documents-preview-label">{field.label}</span>
                  <span className="documents-preview-value">{values[field.name] || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Documents() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedForm, setSelectedForm] = useState(null);
  const [activeForm, setActiveForm] = useState(null);
  const [prefilledValues, setPrefilledValues] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeForm]);

  const handleFormSelect = (doc) => {
    setSelectedForm(doc);
    setPrefilledValues(null);
  };

  const handleConversationComplete = (answers) => {
    setPrefilledValues(answers);
    setActiveForm(selectedForm);
    setSelectedForm(null);
  };

  const handleConversationSkip = () => {
    setPrefilledValues(null);
    setActiveForm(selectedForm);
    setSelectedForm(null);
  };

  const handleConversationClose = () => {
    setSelectedForm(null);
  };

  const handleFormBack = () => {
    setActiveForm(null);
    setPrefilledValues(null);
  };

  const filtered = APPLICATION_FORMS.filter((doc) => {
    const q = search.toLowerCase();
    const matchesSearch =
      doc.title.toLowerCase().includes(q) ||
      doc.hindi.includes(search) ||
      doc.desc.toLowerCase().includes(q) ||
      doc.category.toLowerCase().includes(q);
    const matchesCategory = activeCategory === 'All' || doc.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="documents-page-wrapper">
      <Header />

      <main className="documents-main-content">
        <section className="documents-hero">
          <div className="documents-hero-overlay">
            <div className="container documents-hero-inner">
              <FileText className="documents-hero-icon" size={48} />
              <span className="documents-badge">CITIZEN APPLICATION TEMPLATES</span>
              <h1 className="documents-hero-title">नागरिक आवेदन प्रपत्र | Citizen Application Forms</h1>
              <p className="documents-hero-sub">
                Ready-to-fill government application templates for RTI, FIR, certificates, and other citizen documents.
              </p>
            </div>
          </div>
        </section>

        <div className="container documents-body">
          {activeForm ? (
            <ApplicationFormView
              form={activeForm}
              onBack={handleFormBack}
              initialValues={prefilledValues}
            />
          ) : (
            <>
              <div className="documents-toolbar">
                <div className="documents-category-tabs">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      className={`documents-cat-tab ${activeCategory === cat ? 'active' : ''}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="documents-search-box">
                  <Search size={18} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search forms (RTI, FIR, Caste Certificate...)"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <p className="documents-result-count">
                Showing <strong>{filtered.length}</strong> of {APPLICATION_FORMS.length} application form templates
              </p>

              <div className="documents-tiles-grid">
                {filtered.map((doc) => (
                    <article key={doc.id} className="documents-tile" onClick={() => handleFormSelect(doc)}>
                      <div className="documents-tile-image">
                        <img src={TILE_IMAGES[doc.id]} alt={doc.title} loading="lazy" />
                        <span className="documents-tile-tag">{doc.tag}</span>
                      </div>
                      <div className="documents-tile-content">
                        <h3 className="documents-tile-title">{doc.title}</h3>
                        <p className="documents-tile-hindi">{doc.hindi}</p>
                        <p className="documents-tile-desc">{doc.desc}</p>
                        <button className="documents-tile-cta">
                          FILL APPLICATION <ChevronRight size={14} />
                        </button>
                      </div>
                    </article>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="documents-empty">
                  <FileText size={40} />
                  <p>No application forms match your search. Try a different keyword or category.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />

      {selectedForm && (
        <ConversationalFormChat
          form={selectedForm}
          onComplete={handleConversationComplete}
          onSkip={handleConversationSkip}
          onClose={handleConversationClose}
        />
      )}
    </div>
  );
}
