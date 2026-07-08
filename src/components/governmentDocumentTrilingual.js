export function tri(en, hi, mr) {
  return { en, hi, mr };
}

export const TRI_HEADERS = {
  rti: {
    title: tri(
      'APPLICATION UNDER THE RIGHT TO INFORMATION ACT, 2005',
      'सूचना का अधिकार अधिनियम, 2005 के अंतर्गत आवेदन',
      'माहितीचा अधिकार अधिनियम, २००५ अंतर्गत अर्ज'
    ),
    act: tri(
      'Right to Information Act, 2005 — Section 6(1)',
      'सूचना का अधिकार अधिनियम, 2005 — धारा 6(1)',
      'माहितीचा अधिकार अधिनियम, २००५ — कलम ६(१)'
    ),
    formNo: 'FORM A — RTI',
  },
  caste: {
    title: tri(
      'APPLICATION FOR ISSUANCE OF CASTE CERTIFICATE',
      'जाति प्रमाण पत्र जारी करने हेतु आवेदन पत्र',
      'जात प्रमाणपत्र जारी करण्यासाठी अर्ज'
    ),
    act: tri(
      'Constitution (Scheduled Castes) Order, 1950 & State Revenue Rules',
      'संविधान (अनुसूचित जातियाँ) आदेश, 1950 एवं राज्य राजस्व नियम',
      'भारताचे संविधान (अनुसूचित जाती) आदेश, १९५० व राज्य महसूल नियम'
    ),
    formNo: 'FORM E — CASTE CERTIFICATE',
  },
};

export const TRI_COMMON = {
  govtLine: tri(
    'Government of India',
    'भारत सरकार',
    'भारत सरकार'
  ),
  deptLine: tri(
    'Department of Law & Justice — Citizen Services Portal',
    'विधि एवं न्याय विभाग — नागरिक सेवा पोर्टल',
    'विधी व न्याय विभाग — नागरिक सेवा पोर्टल'
  ),
  to: tri('To,', 'प्रति,', 'प्रति,'),
  sirMadam: tri('Sir / Madam,', 'महोदय / महोदया,', 'महोदय / महोदया,'),
  place: tri('Place', 'स्थान', 'ठिकाण'),
  date: tri('Date', 'दिनांक', 'दिनांक'),
  signature: tri('Signature of Applicant', 'आवेदक के हस्ताक्षर', 'अर्जदाराची स्वाक्षरी'),
  mobile: tri('Mobile', 'मोबाइल', 'मोबाइल'),
  notProvided: tri('Not provided', 'उपलब्ध नहीं', 'उपलब्ध नाही'),
  asApplicable: tri('As applicable', 'जैसा लागू हो', 'लागू असल्याप्रमाणे'),
  forOfficeUse: tri('FOR OFFICE USE ONLY', 'केवल कार्यालय हेतु', 'फक्त कार्यालयीन वापरासाठी'),
  declaration: tri('DECLARATION', 'घोषणा', 'घोषणा'),
  enclosures: tri('ENCLOSURES', 'संलग्नक', 'जोडपत्रे'),
  footer: tri(
    'This is a computer-generated application prepared through the Legal DEVA Citizen Application Portal. The applicant should verify all particulars, sign the document, attach prescribed enclosures and fee, and submit the same to the concerned authority.',
    'यह Legal DEVA नागरिक सेवा पोर्टल के माध्यम से तैयार किया गया कंप्यूटर-जनित आवेदन है। आवेदक को सभी विवरणों की पुष्टि करनी चाहिए, हस्ताक्षर करना चाहिए, निर्धारित संलग्नक और शुल्क संलग्न कर संबंधित प्राधिकारी को प्रस्तुत करना चाहिए।',
    'हा Legal DEVA नागरिक सेवा पोर्टलद्वारे तयार केलेला संगणक-निर्मित अर्ज आहे. अर्जदाराने सर्व तपशील तपासावे, स्वाक्षरी करावी, निर्धारित जोडपत्रे व शुल्क जोडून संबंधित अधिकाऱ्याकडे सादर करावे.'
  ),
};

export const TRI_RTI = {
  throughAppellate: tri(
    'Through: The Appellate Authority (if applicable)',
    'माध्यम से: अपीलीय प्राधिकारी (यदि लागू हो)',
    'मार्फत: अपील प्राधिकरण (लागू असल्यास)'
  ),
  pioDefault: tri(
    'The Public Information Officer',
    'लोक सूचना अधिकारी',
    'सार्वजनिक माहिती अधिकारी'
  ),
  subject: tri(
    'Subject: Application under Section 6(1) of the Right to Information Act, 2005 for obtaining information.',
    'विषय: सूचना प्राप्त करने हेतु सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के अंतर्गत आवेदन।',
    'विषय: माहिती मिळविण्यासाठी माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अंतर्गत अर्ज.'
  ),
  reference: tri(
    'Reference: Right to Information Act, 2005 — Sections 6, 7 and 8; RTI Rules, 2012.',
    'संदर्भ: सूचना का अधिकार अधिनियम, 2005 — धारा 6, 7 और 8; RTI नियम, 2012।',
    'संदर्भ: माहितीचा अधिकार अधिनियम, २००५ — कलम ६, ७ व ८; RTI नियम, २०१२.'
  ),
  partA: tri('PART A — APPLICANT DETAILS', 'भाग क — आवेदक का विवरण', 'भाग अ — अर्जदाराचे तपशील'),
  partB: tri('PART B — PUBLIC AUTHORITY DETAILS', 'भाग ख — सार्वजनिक प्राधिकरण का विवरण', 'भाग ब — सार्वजनिक प्राधिकरणाचे तपशील'),
  partC: tri('PART C — PARTICULARS OF INFORMATION SOUGHT', 'भाग ग — मांगी गई सूचना का विवरण', 'भाग क — मागितलेल्या माहितीचे तपशील'),
  partD: tri('PART D — MODE OF RECEIPT OF INFORMATION', 'भाग घ — सूचना प्राप्त करने का तरीका', 'भाग ड — माहिती प्राप्त करण्याची पद्धत'),
  rowLabels: {
    applicantName: tri('1. Name of Applicant', '1. आवेदक का नाम', '1. अर्जदाराचे नाव'),
    fatherName: tri("2. Father's / Husband's Name", '2. पिता / पति का नाम', '2. वडिल / पतीचे नाव'),
    address: tri('3. Complete Postal Address', '3. पूरा डाक पता', '3. संपूर्ण पोस्टल पत्ता'),
    mobile: tri('4. Mobile Number', '4. मोबाइल नंबर', '4. मोबाइल क्रमांक'),
    email: tri('5. Email Address', '5. ईमेल पता', '5. ईमेल पत्ता'),
    publicAuthority: tri('6. Name of Public Authority / Department', '6. सार्वजनिक प्राधिकरण / विभाग का नाम', '6. सार्वजनिक प्राधिकरण / विभागाचे नाव'),
    pioName: tri('7. Name of Public Information Officer (PIO)', '7. लोक सूचना अधिकारी (PIO) का नाम', '7. सार्वजनिक माहिती अधिकारी (PIO) चे नाव'),
    pioAddress: tri('8. Office Address of PIO', '8. PIO कार्यालय का पता', '8. PIO कार्यालयाचा पत्ता'),
    infoSought: tri('9. Description of Information Required', '9. आवश्यक सूचना का विवरण', '9. आवश्यक माहितीचे वर्णन'),
    period: tri('10. Time Period of Information', '10. सूचना की समय अवधि', '10. माहितीचा कालावधी'),
    feeMode: tri('11. Mode of Payment of Application Fee', '11. आवेदन शुल्क भुगतान का तरीका', '11. अर्ज शुल्क भरण्याची पद्धत'),
  },
  officeRows: {
    received: tri('Application received on', 'आवेदन प्राप्ति दिनांक', 'अर्ज प्राप्ती दिनांक'),
    regNo: tri('Registration Number', 'पंजीकरण संख्या', 'नोंदणी क्रमांक'),
    fee: tri('Fee received (₹)', 'प्राप्त शुल्क (₹)', 'प्राप्त शुल्क (₹)'),
    disposal: tri('Date of disposal / reply', 'निराकरण / उत्तर दिनांक', 'निराकरण / उत्तर दिनांक'),
    remarks: tri('Remarks of PIO', 'PIO की टिप्पणी', 'PIO च्या टिप्पणी'),
  },
  receiptModes: [
    tri('By post to the address mentioned above;', 'उपरोक्त पते पर डाक द्वारा;', 'वर नमूद केलेल्या पत्त्यावर पोस्टद्वारे;'),
    tri('By email (if email address is provided);', 'ईमेल द्वारा (यदि ईमेल उपलब्ध हो);', 'ईमेलद्वारे (ईमेल उपलब्ध असल्यास);'),
    tri('By inspection of records at the office of the Public Authority;', 'सार्वजनिक प्राधिकरण के कार्यालय में अभिलेख निरीक्षण द्वारा;', 'सार्वजनिक प्राधिकरणाच्या कार्यालयात नोंदी तपासणीद्वारे;'),
    tri('By obtaining photocopies / certified copies, as applicable.', 'फोटोकॉपी / प्रमाणित प्रतियाँ प्राप्त करके, जैसा लागू हो।', 'झेरॉक्स / प्रमाणित प्रती मिळवून, लागू असल्याप्रमाणे.'),
  ],
  enclosureItems: (feeMode) => [
    tri(
      `Application fee of ₹10 paid through ${feeMode}`,
      `₹10 का आवेदन शुल्क ${feeMode} द्वारा भुगतान`,
      `₹१० अर्ज शुल्क ${feeMode} द्वारे भरले`
    ),
    tri(
      'Self-attested copy of identity proof (Aadhaar / Voter ID / Passport)',
      'पहचान प्रमाण की स्व-प्रमाणित प्रति (आधार / मतदाता पहचान पत्र / पासपोर्ट)',
      'ओळखपत्राची स्वयं-प्रमाणित प्रत (आधार / मतदार ओळखपत्र / पासपोर्ट)'
    ),
    tri(
      'Self-addressed envelope with requisite postage (if reply by post is requested)',
      'आवश्यक डाक टिकट सह स्व-पता लिखित लिफाफा (यदि डाक द्वारा उत्तर मांगा हो)',
      'आवश्यक टपाल खर्चासह स्व-पत्त्याचा लिफाफा (पोस्टद्वारे उत्तर मागितल्यास)'
    ),
  ],
};

export const TRI_CASTE = {
  addressLines: [
    tri('The Tehsildar / Sub-Divisional Magistrate /', 'तहसीलदार / उप-जिला दंडाधिकारी /', 'तहसीलदार / उपविभागीय दंडाधिकारी /'),
    tri('Competent Issuing Authority', 'सक्षम जारीकर्ता प्राधिकारी', 'सक्षम जारीकर्ता अधिकारी'),
    tri('Revenue Department, Government of India', 'राजस्व विभाग, भारत सरकार', 'महसूल विभाग, भारत सरकार'),
    tri('(Through: Talathi / Village Officer / Circle Officer)', '(माध्यम से: तलाठी / ग्राम अधिकारी / मंडल अधिकारी)', '(मार्फत: तलाठी / ग्राम अधिकारी / मंडळ अधिकारी)'),
  ],
  subject: (category) => tri(
    `Subject: Application for issuance of ${category} Certificate under applicable State Revenue / Social Welfare Rules.`,
    `विषय: लागू राज्य राजस्व / सामाजिक कल्याण नियमों के अंतर्गत ${category} प्रमाण पत्र जारी करने हेतु आवेदन।`,
    `विषय: लागू राज्य महसूल / सामाजिक कल्याण नियमां अंतर्गत ${category} प्रमाणपत्र जारी करण्यासाठी अर्ज.`
  ),
  reference: tri(
    'Reference: Constitution (Scheduled Castes) Order, 1950; Constitution (Scheduled Tribes) Order, 1950; State Reservation Rules; and applicable executive instructions for issuance of Caste / Tribe / OBC Certificate.',
    'संदर्भ: संविधान (अनुसूचित जातियाँ) आदेश, 1950; संविधान (अनुसूचित जनजातियाँ) आदेश, 1950; राज्य आरक्षण नियम; तथा जाति / जनजाति / OBC प्रमाण पत्र जारी करने के लागू कार्यकारी निर्देश।',
    'संदर्भ: भारताचे संविधान (अनुसूचित जाती) आदेश, १९५०; (अनुसूचित जनजाती) आदेश, १९५०; राज्य आरक्षण नियम; व जात / जमाती / OBC प्रमाणपत्र जारी करण्यासाठी लागू कार्यकारी सूचना.'
  ),
  partA: tri('PART A — PERSONAL DETAILS OF APPLICANT', 'भाग क — आवेदक का व्यक्तिगत विवरण', 'भाग अ — अर्जदाराचे वैयक्तिक तपशील'),
  partB: tri('PART B — PURPOSE AND CERTIFICATE DETAILS', 'भाग ख — उद्देश्य और प्रमाण पत्र विवरण', 'भाग ब — उद्देश्य व प्रमाणपत्र तपशील'),
  partC: tri('PART C — SUPPORTING DOCUMENTS ENCLOSED', 'भाग ग — संलग्न सहायक दस्तावेज़', 'भाग क — जोडलेली सहाय्यक कागदपत्रे'),
  rowLabels: {
    applicantName: tri('1. Full Name of Applicant', '1. आवेदक का पूरा नाम', '1. अर्जदाराचे पूर्ण नाव'),
    fatherName: tri("2. Father's Name", '2. पिता का नाम', '2. वडिलांचे नाव'),
    dob: tri('3. Date of Birth', '3. जन्म तिथि', '3. जन्मतारीख'),
    religion: tri('4. Religion', '4. धर्म', '4. धर्म'),
    caste: tri('5. Caste / Tribe / Community Name', '5. जाति / जनजाति / समुदाय का नाम', '5. जात / जमाती / समुदायाचे नाव'),
    category: tri('6. Category Applied For', '6. आवेदन की गई श्रेणी', '6. अर्ज केलेली श्रेणी'),
    address: tri('7. Permanent Residential Address', '7. स्थायी आवासीय पता', '7. कायमचा राहण्याचा पत्ता'),
    yearsResiding: tri('8. Continuous residence in State (years)', '8. राज्य में निरंतर निवास (वर्ष)', '8. राज्यात सातत्याने राहणे (वर्षे)'),
    purpose: tri('9. Purpose for which certificate is required', '9. प्रमाण पत्र की आवश्यकता का उद्देश्य', '9. प्रमाणपत्राची आवश्यकता असलेला उद्देश्य'),
    issuedEarlier: tri('10. Whether certificate was issued earlier', '10. क्या पहले प्रमाण पत्र जारी हुआ था', '10. यापूर्वी प्रमाणपत्र जारी झाले होते का'),
    migrated: tri('11. Whether applicant belongs to migrated family', '11. क्या आवेदक स्थानांतरित परिवार से है', '11. अर्जदार स्थलांतरित कुटुंबातील आहे का'),
  },
  yesNo: tri('No / Yes', 'नहीं / हाँ', 'नाही / होय'),
  yesAttach: tri('No / Yes (attach copy if yes)', 'नहीं / हाँ (हाँ हो तो प्रति संलग्न करें)', 'नाही / होय (होय असल्यास प्रत जोडा)'),
  docItems: [
    tri('Self-attested copy of Aadhaar Card / Voter ID / School Leaving Certificate', 'आधार कार्ड / मतदाता पहचान पत्र / स्कूल छोड़ने का प्रमाण पत्र की स्व-प्रमाणित प्रति', 'आधार कार्ड / मतदार ओळखपत्र / शाळा सोडल्याचा दाखला यांची स्वयं-प्रमाणित प्रत'),
    tri('Self-attested copy of Birth Certificate or age proof', 'जन्म प्रमाण पत्र या आयु प्रमाण की स्व-प्रमाणित प्रति', 'जन्म प्रमाणपत्र किंवा वयाच्या पुराव्याची स्वयं-प्रमाणित प्रत'),
    tri('Self-attested copy of Ration Card / Residence proof', 'राशन कार्ड / निवास प्रमाण की स्व-प्रमाणित प्रति', 'रेशन कार्ड / राहण्याच्या पुराव्याची स्वयं-प्रमाणित प्रत'),
    tri("Father's / Guardian's caste certificate (if available)", 'पिता / अभिभावक का जाति प्रमाण पत्र (यदि उपलब्ध हो)', 'वडिल / पालकाचे जात प्रमाणपत्र (उपलब्ध असल्यास)'),
    tri('Affidavit on non-judicial stamp paper (as per local requirement)', 'न्यायिक नहीं स्टाम्प पेपर पर शपथ पत्र (स्थानीय आवश्यकता अनुसार)', 'न्यायिक नसलेल्या स्टॅम्प पेपरवर प्रतिज्ञापत्र (स्थानिक आवश्यकतेनुसार)'),
    tri('Two passport-size photographs', 'दो पासपोर्ट आकार के फोटो', 'दो पासपोर्ट आकाराचे छायाचित्र'),
    tri('School records / revenue records showing caste/community (if available)', 'जाति/समुदाय दर्शाने वाले स्कूल / राजस्व अभिलेख (यदि उपलब्ध हों)', 'जात/समुदाय दर्शविणारे शाळा / महसूल नोंदी (उपलब्ध असल्यास)'),
  ],
  declarationTitle: tri('DECLARATION / AFFIDAVIT', 'घोषणा / शपथ पत्र', 'घोषणा / प्रतिज्ञापत्र'),
  verificationTitle: tri('VERIFICATION BY VILLAGE OFFICER / TALATHI', 'ग्राम अधिकारी / तलाठी द्वारा सत्यापन', 'ग्राम अधिकारी / तलाठी यांच्याकडून पडताळणी'),
  officeRows: {
    received: tri('Application received on', 'आवेदन प्राप्ति दिनांक', 'अर्ज प्राप्ती दिनांक'),
    regNo: tri('Registration Number', 'पंजीकरण संख्या', 'नोंदणी क्रमांक'),
    inquiry: tri('Field inquiry conducted on', 'क्षेत्रीय जांच दिनांक', 'क्षेत्रीय तपासणी दिनांक'),
    talathi: tri('Village Officer / Talathi Report', 'ग्राम अधिकारी / तलाठी रिपोर्ट', 'ग्राम अधिकारी / तलाठी अहवाल'),
    issued: tri('Certificate issued on', 'प्रमाण पत्र जारी दिनांक', 'प्रमाणपत्र जारी दिनांक'),
    certNo: tri('Certificate Number', 'प्रमाण पत्र संख्या', 'प्रमाणपत्र क्रमांक'),
    authority: tri('Issuing Authority (Name & Designation)', 'जारीकर्ता प्राधिकारी (नाम और पद)', 'जारीकर्ता अधिकारी (नाव व पदनाम)'),
  },
  verificationSig: [
    tri('Name & Designation: _______________________', 'नाम और पद: _______________________', 'नाव व पदनाम: _______________________'),
    tri('Office Seal & Signature: ___________________', 'कार्यालय मुहर और हस्ताक्षर: ___________________', 'कार्यालयीन शिक्का व स्वाक्षरी: ___________________'),
    tri('Date: ____________________________________', 'दिनांक: ____________________________________', 'दिनांक: ____________________________________'),
  ],
  purpose: tri('Purpose', 'उद्देश्य', 'उद्देश्य'),
};

export function buildRtiParagraphs(values, v) {
  const name = v(values.applicantName);
  const father = v(values.fatherName);
  const address = v(values.address);

  return {
    intro: tri(
      `I, ${name}, son/daughter/wife of ${father}, resident of ${address}, hereby submit this application under Section 6(1) of the Right to Information Act, 2005, seeking the following information from your public authority.`,
      `मैं, ${name}, पुत्र/पुत्री/पत्नी श्री ${father}, निवासी ${address}, सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के अंतर्गत यह आवेदन प्रस्तुत करता/करती हूँ कि निम्नलिखित सूचना आपके सार्वजनिक प्राधिकरण से प्रदान की जाए।`,
      `मी, ${name}, ${father} यांचा/यांची पुत्र/पुत्री/पत्नी, राहणार ${address}, माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अंतर्गत हा अर्ज सादर करतो/करते की खालील माहिती तुमच्या सार्वजनिक प्राधिकरणाकडून देण्यात यावी.`
    ),
    request: tri(
      'I request that the above information may kindly be supplied to me in accordance with the provisions of the Right to Information Act, 2005. I am ready to pay the prescribed application fee and additional charges for inspection, photocopying, or other modes of access as per Section 7 of the Act and the applicable RTI Rules.',
      'मैं निवेदन करता/करती हूँ कि उपरोक्त सूचना सूचना का अधिकार अधिनियम, 2005 के प्रावधानों के अनुसार मुझे प्रदान की जाए। मैं निर्धारित आवेदन शुल्क और अधिनियम की धारा 7 तथा लागू RTI नियमों के अनुसार निरीक्षण, फोटोकॉपी या अन्य माध्यमों के लिए अतिरिक्त शुल्क भुगतान करने के लिए तैयार हूँ।',
      'विनंती आहे की वर नमूद माहिती माहितीचा अधिकार अधिनियम, २००५ च्या तरतुदीनुसार मला पुरवावी. अधिनियमाच्या कलम ७ व लागू RTI नियमांनुसार तपासणी, छायांकन किंवा इतर माध्यमांसाठी निर्धारित अर्ज शुल्क व अतिरिक्त शुल्क भरण्यास मी तयार आहे.'
    ),
    exemption: tri(
      'I further state that the information sought does not fall within the exemptions contained in Section 8 of the Act, or if any portion is exempt, the non-exempt portion may kindly be provided after severance as contemplated under the Act.',
      'मैं यह भी घोषित करता/करती हूँ कि मांगी गई सूचना अधिनियम की धारा 8 में निहित छूट के अंतर्गत नहीं आती, या यदि कोई भाग छूट के अंतर्गत आता है, तो गैर-छूट भाग को अधिनियम के अनुसार अलग कर प्रदान किया जाए।',
      'मांगलेली माहिती अधिनियमाच्या कलम ८ मधील सूटीच्या अंतर्गत येत नाही, किंवा काही भाग सूटीच्या अंतर्गत असल्यास, अधिनियमानुसार वेगळा केलेला असूट नसलेला भाग पुरवावा, असे मी नमूद करतो/करते.'
    ),
    declaration: tri(
      'I hereby declare that the particulars furnished above are true and correct to the best of my knowledge and belief. I understand that furnishing false information or misusing information obtained under the RTI Act may attract penal consequences under applicable law.',
      'मैं घोषित करता/करती हूँ कि उपरोक्त विवरण मेरे ज्ञान और विश्वास के अनुसार सत्य और सही हैं। मैं समझता/समझती हूँ कि गलत सूचना देना या RTI अधिनियम के अंतर्गत प्राप्त सूचना का दुरुपयोग करना लागू कानून के अंतर्गत दंडनीय है।',
      'वर नमूद केलेले तपशील माझ्या माहितीनुसार आणि विश्वासानुसार खरे व बरोबर आहेत, असे मी घोषित करतो/करते. खोटी माहिती देणे किंवा RTI अधिनियमाअंतर्गत मिळालेल्या माहितीचा गैरवापर करणे हे लागू कायद्यानुसार दंडनीय आहे, हे मला समजते.'
    ),
  };
}

export function buildCasteParagraphs(values, v) {
  const name = v(values.applicantName);
  const father = v(values.fatherName);
  const address = v(values.address);
  const caste = v(values.caste);
  const category = v(values.category);
  const years = v(values.yearsResiding);
  const categoryShort = category.replace(/\s*\([^)]*\)/, '');

  return {
    intro: tri(
      `I, ${name}, son/daughter of ${father}, permanently residing at ${address}, hereby apply for the issuance of a Caste Certificate certifying that I belong to the ${caste} caste/tribe/community under the category of ${category}.`,
      `मैं, ${name}, पुत्र/पुत्री श्री ${father}, स्थायी निवासी ${address}, यह आवेदन प्रस्तुत करता/करती हूँ कि मुझे ${category} श्रेणी के अंतर्गत ${caste} जाति/जनजाति/समुदाय से संबंधित जाति प्रमाण पत्र जारी किया जाए।`,
      `मी, ${name}, ${father} यांचा/यांची पुत्र/पुत्री, कायमचा राहणार ${address}, ${category} श्रेणी अंतर्गत ${caste} जात/जमाती/समुदायाशी संबंधित असल्याचे प्रमाणित करणारे जात प्रमाणपत्र जारी करण्यासाठी हा अर्ज सादर करतो/करते.`
    ),
    residence: tri(
      `I state that my family traditionally belongs to the ${caste} community and has been residing in the State for the last ${years} years at the address mentioned above. The caste/community has been recognised as ${categoryShort} in the official records and lists applicable in this State.`,
      `मैं घोषित करता/करती हूँ कि मेरा परिवार परंपरागत रूप से ${caste} समुदाय से संबंधित है और पिछले ${years} वर्षों से उपरोक्त पते पर इस राज्य में निवास कर रहा है। यह जाति/समुदाय इस राज्य में लागू आधिकारिक अभिलेखों और सूचियों में ${categoryShort} के रूप में मान्यता प्राप्त है।`,
      `माझे कुटुंब पारंपरिकपणे ${caste} समुदायाशी संबंधित आहे आणि गेल्या ${years} वर्षांपासून वर नमूद केलेल्या पत्त्यावर या राज्यात राहत आहे. ही जात/समुदाय या राज्यातील अधिकृत नोंदी व याद्यांमध्ये ${categoryShort} म्हणून मान्यता प्राप्त आहे, असे मी नमूद करतो/करते.`
    ),
    declaration: tri(
      `I solemnly declare that the particulars given above are true and correct to the best of my knowledge and belief. I belong to the ${caste} caste/community classified as ${category}. I have not obtained a caste certificate from any other authority for the same purpose. I understand that furnishing false information or obtaining a certificate by misrepresentation is punishable under applicable law and may lead to cancellation of the certificate and other legal action.`,
      `मैं शपथपूर्वक घोषित करता/करती हूँ कि उपरोक्त विवरण मेरे ज्ञान और विश्वास के अनुसार सत्य और सही हैं। मैं ${category} के रूप में वर्गीकृत ${caste} जाति/समुदाय से संबंधित हूँ। मैंने इसी उद्देश्य के लिए किसी अन्य प्राधिकारी से जाति प्रमाण पत्र प्राप्त नहीं किया है। मैं समझता/समझती हूँ कि गलत सूचना देना या छल से प्रमाण पत्र प्राप्त करना लागू कानून के अंतर्गत दंडनीय है और प्रमाण पत्र रद्द होने सहित अन्य कानूनी कार्रवाई हो सकती है।`,
      `वर दिलेले तपशील माझ्या माहितीनुसार खरे व बरोबर आहेत, असे मी शपथपूर्वक घोषित करतो/करते. मी ${category} म्हणून वर्गीकृत ${caste} जात/समुदायाशी संबंधित आहे. त्याच उद्देशासाठी मी इतर कोणत्याही अधिकाऱ्याकडून जात प्रमाणपत्र घेतलेले नाही. खोटी माहिती देणे किंवा फसवणूक करून प्रमाणपत्र मिळविणे हे लागू कायद्यानुसार दंडनीय आहे व प्रमाणपत्र रद्द होऊ शकते, हे मला समजते.`
    ),
    request: tri(
      'I request your good office to verify the records, conduct field inquiry if necessary, and issue the caste certificate at the earliest for the purpose stated above.',
      'मैं निवेदन करता/करती हूँ कि आपका कार्यालय अभिलेखों का सत्यापन करे, आवश्यकता होने पर क्षेत्रीय जांच करे, और उपरोक्त उद्देश्य के लिए शीघ्रातिशीघ्र जाति प्रमाण पत्र जारी करे।',
      'विनंती आहे की आपले कार्यालय नोंदी तपासावे, आवश्यकता असल्यास क्षेत्रीय तपासणी करावी आणि वर नमूद केलेल्या उद्देश्यासाठी शक्य तितक्या लवकर जात प्रमाणपत्र जारी करावे.'
    ),
    verification: tri(
      'Certified that the applicant belongs to the caste/community mentioned above as per village/revenue records and local inquiry. The facts stated in the application are found to be correct.',
      'प्रमाणित किया जाता है कि आवेदक उपरोक्त वर्णित जाति/समुदाय से संबंधित है, जैसा कि ग्राम/राजस्व अभिलेखों और स्थानीय जांच से स्पष्ट होता है। आवेदन में दिए गए तथ्य सही पाए गए हैं।',
      'अर्जदार वर नमूद केलेल्या जात/समुदायाशी संबंधित आहे, हे ग्राम/महसूल नोंदी व स्थानिक तपासणीनुसार प्रमाणित केले जाते. अर्जात नमूद केलेली तथ्ये बरोबर आढळली.'
    ),
  };
}
