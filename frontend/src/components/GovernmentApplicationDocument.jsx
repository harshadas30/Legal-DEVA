import React from 'react';
import { generateGovernmentDocument } from './governmentDocumentGenerators';
import { TRI_HEADERS, TRI_COMMON } from './governmentDocumentTrilingual';
import './GovernmentApplicationDocument.css';

function isTriText(text) {
  return text && typeof text === 'object' && 'en' in text && 'hi' in text && 'mr' in text;
}

export function TrilingualText({ text, className = '' }) {
  if (!text) return null;
  if (!isTriText(text)) {
    return <p className={className}>{text}</p>;
  }
  return (
    <div className={`govdoc-tri ${className}`.trim()}>
      <p className="govdoc-tri-en">{text.en}</p>
      <p className="govdoc-tri-hi">{text.hi}</p>
      <p className="govdoc-tri-mr">{text.mr}</p>
    </div>
  );
}

function TriLabel({ label }) {
  if (!isTriText(label)) return <>{label}</>;
  return (
    <div className="govdoc-tri-label">
      <span className="govdoc-tri-en">{label.en}</span>
      <span className="govdoc-tri-hi">{label.hi}</span>
      <span className="govdoc-tri-mr">{label.mr}</span>
    </div>
  );
}

function SectionBlock({ section }) {
  switch (section.type) {
    case 'address':
      return (
        <div className="govdoc-address">
          {section.lines.map((line, i) => (
            <TrilingualText key={i} text={line} />
          ))}
        </div>
      );

    case 'subject':
      return <TrilingualText text={section.text} className="govdoc-subject" />;

    case 'reference':
      return <TrilingualText text={section.text} className="govdoc-reference" />;

    case 'salutation':
      return <TrilingualText text={section.text} className="govdoc-salutation" />;

    case 'paragraph':
      return <TrilingualText text={section.text} className="govdoc-paragraph" />;

    case 'table':
      return (
        <div className="govdoc-table-block">
          {section.title && (
            <TrilingualText text={section.title} className="govdoc-section-title" />
          )}
          <table className="govdoc-table">
            <tbody>
              {section.rows.map(([label, value], i) => (
                <tr key={i}>
                  <td className="govdoc-table-label">
                    <TriLabel label={label} />
                  </td>
                  <td className="govdoc-table-value">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'numbered':
      return (
        <div className="govdoc-numbered-block">
          {section.title && (
            <TrilingualText text={section.title} className="govdoc-section-title" />
          )}
          <ol className="govdoc-numbered-list">
            {section.items.map((item, i) => (
              <li key={i}>
                <TrilingualText text={item} />
              </li>
            ))}
          </ol>
        </div>
      );

    case 'declaration':
      return (
        <div className="govdoc-declaration">
          <TrilingualText text={section.title} className="govdoc-section-title" />
          <TrilingualText text={section.text} />
        </div>
      );

    case 'signature':
      return (
        <div className="govdoc-signature">
          {section.lines.map((line, i) => (
            <TrilingualText key={i} text={line} />
          ))}
        </div>
      );

    case 'enclosures':
      return (
        <div className="govdoc-enclosures">
          <TrilingualText text={section.title} className="govdoc-section-title" />
          <ul>
            {section.items.map((item, i) => (
              <li key={i}>
                <TrilingualText text={item} />
              </li>
            ))}
          </ul>
        </div>
      );

    case 'office-use':
      return (
        <div className="govdoc-office-use">
          <TrilingualText text={section.title} className="govdoc-section-title" />
          <table className="govdoc-table govdoc-office-table">
            <tbody>
              {section.rows.map(([label], i) => (
                <tr key={i}>
                  <td className="govdoc-table-label">
                    <TriLabel label={label} />
                  </td>
                  <td className="govdoc-table-value govdoc-blank-cell" />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'verification':
      return (
        <div className="govdoc-verification">
          <TrilingualText text={section.title} className="govdoc-section-title" />
          <TrilingualText text={section.text} />
          <div className="govdoc-verification-sig">
            {section.signatureLines.map((line, i) => (
              <TrilingualText key={i} text={line} />
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}

export default function GovernmentApplicationDocument({ formId, values, form }) {
  const doc = generateGovernmentDocument(formId, values);
  if (!doc) return null;

  const header = TRI_HEADERS[formId] || {
    title: { en: form.title, hi: form.hindi, mr: form.hindi },
    act: { en: form.act, hi: form.act, mr: form.act },
    formNo: form.tag,
  };

  return (
    <div className="govdoc-document" id="government-application-document">
      <div className="govdoc-watermark">
        <span>भारत सरकार</span>
        <span>GOVERNMENT OF INDIA</span>
        <span>भारत सरकार</span>
      </div>

      <header className="govdoc-header">
        <div className="govdoc-header-top">
          <img src="/ashoka-emble.png" alt="National Emblem" className="govdoc-emblem" />
          <div className="govdoc-header-text">
            <TrilingualText text={TRI_COMMON.govtLine} className="govdoc-govt-line" />
            <TrilingualText text={TRI_COMMON.deptLine} className="govdoc-dept-line" />
            <TrilingualText text={header.title} className="govdoc-main-title" />
          </div>
          <div className="govdoc-meta">
            <span className="govdoc-form-no">{header.formNo}</span>
            <div className="govdoc-ref-block">
              <p>
                <strong>Ref. No. / संदर्भ क्र. / संदर्भ क्र.:</strong> {doc.refNo}
              </p>
              <p>
                <strong>Date / दिनांक / दिनांक:</strong> {doc.date}
              </p>
            </div>
          </div>
        </div>
        <div className="govdoc-act-bar">
          <strong>Applicable Act / Rules / लागू अधिनियम / लागू कायदा:</strong>
          <TrilingualText text={header.act} />
        </div>
        <div className="govdoc-lang-badge-bar">
          <span>English</span>
          <span>हिंदी</span>
          <span>मराठी</span>
        </div>
      </header>

      <div className="govdoc-body">
        {doc.sections.map((section, i) => (
          <SectionBlock key={i} section={section} />
        ))}
      </div>

      <footer className="govdoc-footer">
        <TrilingualText text={TRI_COMMON.footer} />
        <p className="govdoc-footer-note">
          Generated on {doc.date} | Ref: {doc.refNo}
        </p>
      </footer>
    </div>
  );
}
