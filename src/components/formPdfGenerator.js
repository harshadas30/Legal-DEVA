/**
 * formPdfGenerator.js
 * Generates a standalone, print-ready government-formatted HTML page
 * for ANY form, using the user's entered field values.
 * Opens in a new window so window.print() works cleanly without
 * any interference from the app's CSS.
 */

function formatDateIN(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function safeVal(v, fallback = '________________________') {
  const s = v === undefined || v === null ? '' : String(v).trim();
  return s || fallback;
}

function labelRow(label, value) {
  return `
    <tr>
      <td class="lbl">${label}</td>
      <td class="val">${safeVal(value)}</td>
    </tr>`;
}

function sectionTitle(title) {
  return `<div class="sec-title">${title}</div>`;
}

function buildFieldRows(fields, values) {
  return fields
    .map((f) => labelRow(f.label, values[f.name]))
    .join('');
}

/**
 * Build the inner <body> content for a specific form.
 * For forms with complex structure we build richer layouts;
 * all other forms get the universal table layout.
 */
function buildFormBody(form, values) {
  const today = formatDateIN();
  const refNo = `${form.tag.replace(/\s+/g, '-')}/${new Date().getFullYear()}/${String(Date.now()).slice(-6)}`;

  // Split fields into logical groups by name patterns for nicer layout
  const allRows = buildFieldRows(form.fields, values);

  return `
    <!-- Header -->
    <div class="doc-header">
      <img src="/ashoka-emble.png" alt="National Emblem" class="emblem" onerror="this.style.display='none'" />
      <div class="doc-header-text">
        <div class="govt-line">भारत सरकार / Government of India / भारत सरकार</div>
        <div class="dept-line">Ministry of Law &amp; Justice — Department of Legal Affairs</div>
        <div class="form-title">${form.title}</div>
        <div class="form-hindi">${form.hindi}</div>
      </div>
      <div class="doc-meta">
        <span class="form-no-badge">${form.tag}</span>
        <div class="ref-block">
          <div><strong>Ref. No. / संदर्भ क्र.:</strong> ${refNo}</div>
          <div><strong>Date / दिनांक:</strong> ${today}</div>
        </div>
      </div>
    </div>

    <!-- Act bar -->
    <div class="act-bar">
      <strong>Applicable Act / Rules / लागू अधिनियम:</strong> ${form.act}
    </div>

    <!-- Language badges -->
    <div class="lang-bar">
      <span class="lang-en">English</span>
      <span class="lang-hi">हिंदी</span>
      <span class="lang-mr">मराठी</span>
    </div>

    <!-- Body -->
    <div class="doc-body">

      ${sectionTitle('PART A — APPLICANT DETAILS / आवेदक विवरण / अर्जदाराचे तपशील')}
      <table class="data-table">
        <tbody>
          ${allRows}
        </tbody>
      </table>

      <!-- Declaration -->
      <div class="declaration">
        <div class="declaration-title">DECLARATION / घोषणापत्र / घोषणापत्र</div>
        <p>
          I hereby solemnly declare that the information furnished above is true and correct to the
          best of my knowledge and belief. I understand that furnishing false information is punishable
          under applicable law.
        </p>
        <p style="font-family:'Noto Sans Devanagari',serif;font-size:12px;margin-top:6px;">
          मैं एतद्द्वारा घोषणा करता/करती हूँ कि उपरोक्त दी गई जानकारी मेरी सर्वोत्तम जानकारी एवं
          विश्वास के अनुसार सत्य एवं सही है।
        </p>
        <p style="font-family:'Noto Sans Devanagari',serif;font-size:12px;margin-top:6px;">
          मी येथे घोषित करतो/करते की वरील दिलेली माहिती माझ्या सर्वोत्तम माहिती व विश्वासानुसार
          खरी आणि अचूक आहे.
        </p>
      </div>

      <!-- Signature block -->
      <div class="signature-block">
        <div class="sig-left">
          <div>Place / स्थान / ठिकाण: ________________________</div>
          <div style="margin-top:6px;">Date / दिनांक / दिनांक: ${today}</div>
        </div>
        <div class="sig-right">
          <div style="border-bottom:1px solid #000;width:180px;height:48px;"></div>
          <div style="font-size:11px;margin-top:4px;">
            Signature of Applicant / आवेदक के हस्ताक्षर / अर्जदाराची स्वाक्षरी
          </div>
          <div style="font-size:12px;font-weight:700;margin-top:4px;">${safeVal(
            values.applicantName || values.complainantName || values.fullName ||
            values.surname || values.lastName || values.groomName, ''
          )}</div>
        </div>
      </div>

      <!-- For Office Use -->
      <div class="office-use">
        <div class="sec-title">FOR OFFICE USE ONLY / केवल कार्यालय उपयोग / केवळ कार्यालयीन वापर</div>
        <table class="data-table">
          <tbody>
            <tr><td class="lbl">Date of Receipt / प्राप्ति दिनांक</td><td class="val blank"></td></tr>
            <tr><td class="lbl">Registration No. / पंजीकरण क्र.</td><td class="val blank"></td></tr>
            <tr><td class="lbl">Dealing Officer / संबंधित अधिकारी</td><td class="val blank"></td></tr>
            <tr><td class="lbl">Remarks / टिप्पणी</td><td class="val blank" style="height:40px;"></td></tr>
            <tr><td class="lbl">Signature &amp; Seal / हस्ताक्षर एवं मुहर</td><td class="val blank" style="height:56px;"></td></tr>
          </tbody>
        </table>
      </div>

    </div>

    <!-- Footer -->
    <div class="doc-footer">
      <div>Government of India | भारत सरकार | भारत सरकार</div>
      <div>Generated on ${today} &nbsp;|&nbsp; Ref: ${refNo}</div>
      <div style="margin-top:4px;font-size:9px;">
        This is a computer-generated form. Please sign and submit to the concerned authority
        along with required enclosures.
      </div>
    </div>
  `;
}

const PRINT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Times New Roman', Georgia, serif;
    font-size: 13px;
    color: #1a1a1a;
    background: #fff;
    padding: 24px 32px;
    line-height: 1.6;
  }

  /* ── Header ── */
  .doc-header {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 16px;
    border-bottom: 3px double #05327d;
    margin-bottom: 16px;
  }

  .emblem {
    width: 64px;
    height: auto;
    flex-shrink: 0;
  }

  .doc-header-text {
    flex: 1;
  }

  .govt-line {
    font-size: 11px;
    font-weight: 700;
    color: #05327d;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
    font-family: 'Noto Sans Devanagari', 'Times New Roman', serif;
  }

  .dept-line {
    font-size: 11px;
    color: #475569;
    margin-bottom: 6px;
  }

  .form-title {
    font-size: 17px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    color: #0f172a;
    margin-bottom: 2px;
  }

  .form-hindi {
    font-size: 14px;
    font-weight: 600;
    color: #c2410c;
    font-family: 'Noto Sans Devanagari', serif;
  }

  .doc-meta {
    text-align: right;
    flex-shrink: 0;
  }

  .form-no-badge {
    display: inline-block;
    background: #05327d;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    padding: 3px 10px;
    letter-spacing: 1px;
    margin-bottom: 8px;
  }

  .ref-block {
    font-size: 11px;
    color: #334155;
    line-height: 1.7;
  }

  /* ── Act bar ── */
  .act-bar {
    background: #f8fafc;
    border-left: 4px solid #f47920;
    padding: 8px 12px;
    font-size: 12px;
    color: #334155;
    margin-bottom: 10px;
  }

  /* ── Language bar ── */
  .lang-bar {
    display: flex;
    gap: 6px;
    margin-bottom: 18px;
  }

  .lang-bar span {
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 2px 10px;
    border-radius: 10px;
  }

  .lang-en { background: #e8f0fe; color: #05327d; }
  .lang-hi { background: #fff7ed; color: #c2410c; font-family: 'Noto Sans Devanagari', serif; }
  .lang-mr { background: #f0fdf4; color: #15803d; font-family: 'Noto Sans Devanagari', serif; }

  /* ── Section title ── */
  .sec-title {
    font-size: 11px;
    font-weight: 700;
    color: #05327d;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 4px;
    margin: 20px 0 10px;
  }

  /* ── Data table ── */
  .data-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 16px;
    font-size: 12px;
  }

  .data-table td {
    border: 1px solid #94a3b8;
    padding: 7px 11px;
    vertical-align: top;
  }

  .lbl {
    width: 38%;
    background: #f1f5f9;
    font-weight: 600;
    color: #334155;
  }

  .val {
    background: #fff;
    color: #0f172a;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .val.blank {
    background: #fafafa;
    min-height: 24px;
  }

  /* ── Declaration ── */
  .declaration {
    background: #fffbeb;
    border: 1px solid #fcd34d;
    padding: 14px 16px;
    margin: 20px 0;
    font-size: 12px;
  }

  .declaration-title {
    font-size: 11px;
    font-weight: 700;
    color: #05327d;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #fcd34d;
    padding-bottom: 6px;
    margin-bottom: 10px;
  }

  .declaration p {
    text-align: justify;
    margin-bottom: 4px;
    font-family: 'Noto Sans Devanagari', 'Times New Roman', serif;
  }

  /* ── Signature block ── */
  .signature-block {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 28px 0 20px;
    font-size: 12px;
  }

  .sig-left { line-height: 2; }
  .sig-right { text-align: right; }

  /* ── Office use ── */
  .office-use {
    margin-top: 28px;
    padding-top: 16px;
    border-top: 2px dashed #94a3b8;
    page-break-inside: avoid;
  }

  /* ── Footer ── */
  .doc-footer {
    margin-top: 28px;
    padding-top: 12px;
    border-top: 1px solid #cbd5e1;
    font-size: 10px;
    color: #64748b;
    text-align: center;
    line-height: 1.8;
    page-break-inside: avoid;
  }

  /* ── Watermark ── */
  body::before {
    content: 'भारत सरकार  GOVERNMENT OF INDIA  भारत सरकार';
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-35deg);
    font-size: 38px;
    font-weight: 700;
    color: rgba(5, 50, 125, 0.04);
    white-space: nowrap;
    pointer-events: none;
    z-index: 0;
    letter-spacing: 4px;
  }

  @media print {
    body { padding: 12px 18px; }
    .doc-header { border-bottom: 3px double #000; }
    .act-bar { border-left: 4px solid #000; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
`;

/**
 * Main export — injects a hidden <iframe> into the current page and calls
 * iframe.contentWindow.print() so the browser's Print / Save as PDF dialog
 * opens reliably without any pop-up blocker interference.
 *
 * @param {Object} form   — form definition object from documentFormTemplates.js
 * @param {Object} values — key/value map of user-entered field values
 */
export function downloadFormAsPDF(form, values) {
  const bodyContent = buildFormBody(form, values);

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${form.title} — Government of India</title>
  <style>${PRINT_CSS}</style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;

  // Remove any previous print iframe to avoid stacking
  const existingFrame = document.getElementById('__legal-deva-print-frame__');
  if (existingFrame) existingFrame.remove();

  // Create a hidden iframe inside the current page — never blocked
  const iframe = document.createElement('iframe');
  iframe.id = '__legal-deva-print-frame__';
  iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;border:none;';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
  iframeDoc.open();
  iframeDoc.write(fullHtml);
  iframeDoc.close();

  // Wait for content (fonts, layout) to finish loading, then print
  iframe.onload = function () {
    setTimeout(function () {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      // Clean up the iframe after a delay (so print dialog has time to open)
      setTimeout(function () {
        iframe.remove();
      }, 3000);
    }, 500);
  };
}
