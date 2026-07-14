import React from 'react';
import { Copy, Check, Download } from 'lucide-react';
import './GovDocCard.css';

export default function GovDocCard({ template, type, copiedId, msgId, onCopy, onDownload, onPrintPDF }) {
  if (!template) return null;

  const isPhone = type === 'lost_phone';

  return (
    <div className="gov-doc-wrapper">
      {/* Steps section */}
      <div className="gov-steps">
        {template.steps && template.steps.map((step, i) => (
          <div key={i} className="gov-step">
            <div className="gov-step-icon">{step.icon}</div>
            <div>
              <div className="gov-step-title">{step.title}</div>
              <div className="gov-step-desc">{step.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Official document */}
      <div className="gov-doc-card">
        {/* Letterhead */}
        <div className="gov-doc-header">
          <div className="gov-doc-emblem">🇮🇳</div>
          <div className="gov-doc-header-text">
            <div className="gov-doc-title">{template.docTitle}</div>
            <div className="gov-doc-subtitle">{template.docSubtitle}</div>
          </div>
        </div>

        <div className="gov-doc-divider" />

        {/* Date + To section */}
        <div className="gov-doc-meta">
          <div className="gov-doc-date">{template.dateLabel}: <span>{template.date}</span></div>
        </div>
        <div className="gov-doc-to">
          <div>{template.toLabel},</div>
          <div>{template.toRecipient},</div>
          <div className="gov-doc-placeholder">[{template.stationPlaceholder}],</div>
          <div className="gov-doc-placeholder">[{template.cityPlaceholder}].</div>
        </div>

        <div className="gov-doc-subject">
          <strong>{template.subjectLabel}:</strong> {template.subject}
        </div>

        <div className="gov-doc-salutation">{template.salutation},</div>

        <div className="gov-doc-body">{template.bodyIntro}</div>

        {/* Details table */}
        <div className="gov-doc-table-title">{template.tableTitle}:</div>
        <table className="gov-doc-table">
          <tbody>
            {template.fields && template.fields.map((field, i) => (
              <tr key={i}>
                <td className="gov-doc-field-num">{i + 1}.</td>
                <td className="gov-doc-field-label">{field.label}</td>
                <td className="gov-doc-field-sep">:</td>
                <td className="gov-doc-field-value gov-doc-placeholder">[{field.placeholder}]</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="gov-doc-request">{template.request}</div>
        <div className="gov-doc-declaration">{template.declaration}</div>

        {/* Signature block */}
        <div className="gov-doc-sign-block">
          <div className="gov-doc-closing">{template.closing},</div>
          <div className="gov-doc-sign-space"></div>
          <div className="gov-doc-sign-line">——————————————</div>
          <div className="gov-doc-sign-label">{template.signatureLabel}</div>
          <div className="gov-doc-sign-fields">
            <div>{template.nameLabel}: <span className="gov-doc-placeholder">[{template.namePlaceholder}]</span></div>
            <div>{template.mobileLabel}: <span className="gov-doc-placeholder">[{template.mobilePlaceholder}]</span></div>
            <div>{template.emailLabel}: <span className="gov-doc-placeholder">[{template.emailPlaceholder}]</span></div>
          </div>
        </div>
      </div>

      {/* Tip */}
      {template.tip && (
        <div className="gov-doc-tip">💡 {template.tip}</div>
      )}

      {/* Action Buttons */}
      <div className="mitra-action-buttons">
        <button className="mitra-copy-template-btn" onClick={onCopy} title="Copy">
          {copiedId === msgId ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy Template</>}
        </button>
        <button className="mitra-download-template-btn" onClick={onDownload} title="Download .txt">
          <Download size={13} /> Download TXT
        </button>
        <button className="mitra-download-pdf-btn" onClick={onPrintPDF} title="Download/Print PDF">
          <Download size={13} /> Save PDF
        </button>
      </div>
    </div>
  );
}
