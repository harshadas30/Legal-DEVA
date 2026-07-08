import {
  TRI_COMMON,
  TRI_RTI,
  TRI_CASTE,
  buildRtiParagraphs,
  buildCasteParagraphs,
} from './governmentDocumentTrilingual';

function formatDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function val(v, fallback = '________________________') {
  return v && String(v).trim() ? String(v).trim() : fallback;
}

function extractPlace(address) {
  if (!address || !String(address).trim()) return '_______________';
  const parts = String(address).split(',');
  return parts[0].trim() || String(address).trim();
}

export function generateRtiDocument(values) {
  const today = formatDate();
  const v = val;
  const p = buildRtiParagraphs(values, v);
  const L = TRI_RTI.rowLabels;
  const O = TRI_RTI.officeRows;

  const pioName = values.pioName ? v(values.pioName) : null;
  const pioBlock = pioName
    ? [
        triLine(`Shri/Smt. ${pioName}`, `श्री/श्रीमती ${pioName}`, `श्री/श्रीमती ${pioName}`),
        triLine(v(values.pioAddress), v(values.pioAddress), v(values.pioAddress)),
      ]
    : [TRI_RTI.pioDefault];

  return {
    formId: 'rti',
    refNo: `RTI/${new Date().getFullYear()}/${String(Date.now()).slice(-6)}`,
    date: today,
    sections: [
      {
        type: 'address',
        lines: [
          TRI_COMMON.to,
          ...pioBlock,
          triLine(v(values.publicAuthority), v(values.publicAuthority), v(values.publicAuthority)),
          { en: '', hi: '', mr: '' },
          TRI_RTI.throughAppellate,
        ],
      },
      { type: 'subject', text: TRI_RTI.subject },
      { type: 'reference', text: TRI_RTI.reference },
      { type: 'salutation', text: TRI_COMMON.sirMadam },
      { type: 'paragraph', text: p.intro },
      {
        type: 'table',
        title: TRI_RTI.partA,
        rows: [
          [L.applicantName, v(values.applicantName)],
          [L.fatherName, v(values.fatherName)],
          [L.address, v(values.address)],
          [L.mobile, v(values.mobile)],
          [L.email, v(values.email) || triValue(TRI_COMMON.notProvided)],
        ],
      },
      {
        type: 'table',
        title: TRI_RTI.partB,
        rows: [
          [L.publicAuthority, v(values.publicAuthority)],
          [L.pioName, v(values.pioName) || triValue(TRI_COMMON.asApplicable)],
          [L.pioAddress, v(values.pioAddress) || triValue(TRI_COMMON.asApplicable)],
        ],
      },
      {
        type: 'table',
        title: TRI_RTI.partC,
        rows: [
          [L.infoSought, v(values.infoSought)],
          [L.period, v(values.period) || triValue(TRI_COMMON.asApplicable)],
          [L.feeMode, v(values.feeMode)],
        ],
      },
      { type: 'paragraph', text: p.request },
      { type: 'paragraph', text: p.exemption },
      { type: 'numbered', title: TRI_RTI.partD, items: TRI_RTI.receiptModes },
      { type: 'declaration', title: TRI_COMMON.declaration, text: p.declaration },
      {
        type: 'signature',
        lines: [
          triLine(`${TRI_COMMON.place.en}: ${extractPlace(values.address)}`, `${TRI_COMMON.place.hi}: ${extractPlace(values.address)}`, `${TRI_COMMON.place.mr}: ${extractPlace(values.address)}`),
          triLine(`${TRI_COMMON.date.en}: ${today}`, `${TRI_COMMON.date.hi}: ${today}`, `${TRI_COMMON.date.mr}: ${today}`),
          { en: '', hi: '', mr: '' },
          TRI_COMMON.signature,
          triLine(v(values.applicantName), v(values.applicantName), v(values.applicantName)),
          triLine(`${TRI_COMMON.mobile.en}: ${v(values.mobile)}`, `${TRI_COMMON.mobile.hi}: ${v(values.mobile)}`, `${TRI_COMMON.mobile.mr}: ${v(values.mobile)}`),
        ],
      },
      { type: 'enclosures', title: TRI_COMMON.enclosures, items: TRI_RTI.enclosureItems(v(values.feeMode)) },
      {
        type: 'office-use',
        title: TRI_COMMON.forOfficeUse,
        rows: [
          [O.received, ''],
          [O.regNo, ''],
          [O.fee, ''],
          [O.disposal, ''],
          [O.remarks, ''],
        ],
      },
    ],
  };
}

export function generateCasteCertificateDocument(values) {
  const today = formatDate();
  const v = val;
  const p = buildCasteParagraphs(values, v);
  const L = TRI_CASTE.rowLabels;
  const O = TRI_CASTE.officeRows;

  return {
    formId: 'caste',
    refNo: `CC/${new Date().getFullYear()}/${String(Date.now()).slice(-6)}`,
    date: today,
    sections: [
      {
        type: 'address',
        lines: [
          TRI_COMMON.to,
          ...TRI_CASTE.addressLines,
        ],
      },
      { type: 'subject', text: TRI_CASTE.subject(v(values.category)) },
      { type: 'reference', text: TRI_CASTE.reference },
      { type: 'salutation', text: TRI_COMMON.sirMadam },
      { type: 'paragraph', text: p.intro },
      {
        type: 'table',
        title: TRI_CASTE.partA,
        rows: [
          [L.applicantName, v(values.applicantName)],
          [L.fatherName, v(values.fatherName)],
          [L.dob, v(values.dob)],
          [L.religion, v(values.religion)],
          [L.caste, v(values.caste)],
          [L.category, v(values.category)],
          [L.address, v(values.address)],
          [L.yearsResiding, v(values.yearsResiding)],
        ],
      },
      {
        type: 'table',
        title: TRI_CASTE.partB,
        rows: [
          [L.purpose, v(values.purpose)],
          [L.issuedEarlier, triValue(TRI_CASTE.yesAttach)],
          [L.migrated, triValue(TRI_CASTE.yesNo)],
        ],
      },
      { type: 'paragraph', text: p.residence },
      { type: 'numbered', title: TRI_CASTE.partC, items: TRI_CASTE.docItems },
      { type: 'declaration', title: TRI_CASTE.declarationTitle, text: p.declaration },
      { type: 'paragraph', text: p.request },
      {
        type: 'signature',
        lines: [
          triLine(`${TRI_COMMON.place.en}: ${extractPlace(values.address)}`, `${TRI_COMMON.place.hi}: ${extractPlace(values.address)}`, `${TRI_COMMON.place.mr}: ${extractPlace(values.address)}`),
          triLine(`${TRI_COMMON.date.en}: ${today}`, `${TRI_COMMON.date.hi}: ${today}`, `${TRI_COMMON.date.mr}: ${today}`),
          { en: '', hi: '', mr: '' },
          TRI_COMMON.signature,
          triLine(v(values.applicantName), v(values.applicantName), v(values.applicantName)),
          triLine(`${TRI_CASTE.purpose.en}: ${v(values.purpose)}`, `${TRI_CASTE.purpose.hi}: ${v(values.purpose)}`, `${TRI_CASTE.purpose.mr}: ${v(values.purpose)}`),
        ],
      },
      {
        type: 'office-use',
        title: TRI_COMMON.forOfficeUse,
        rows: [
          [O.received, ''],
          [O.regNo, ''],
          [O.inquiry, ''],
          [O.talathi, ''],
          [O.issued, ''],
          [O.certNo, ''],
          [O.authority, ''],
        ],
      },
      {
        type: 'verification',
        title: TRI_CASTE.verificationTitle,
        text: p.verification,
        signatureLines: TRI_CASTE.verificationSig,
      },
    ],
  };
}

function triLine(en, hi, mr) {
  return { en, hi, mr };
}

function triValue(t) {
  if (!t || typeof t !== 'object') return t;
  return `${t.en} / ${t.hi} / ${t.mr}`;
}

const GENERATORS = {
  rti: generateRtiDocument,
  caste: generateCasteCertificateDocument,
};

export function generateGovernmentDocument(formId, values) {
  const generator = GENERATORS[formId];
  if (!generator) return null;
  return generator(values);
}

export function hasGovernmentDocument(formId) {
  return Boolean(GENERATORS[formId]);
}
