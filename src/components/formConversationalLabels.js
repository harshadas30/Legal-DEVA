export const LANGUAGES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिंदी' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
];

const UI = {
  en: {
    welcome: (title, hindi) =>
      `Welcome! I'll help you fill the **${title}** (${hindi}) step by step.\n\nPlease choose your preferred language to continue:`,
    languageSelected: (lang) => `Great! We'll continue in **${lang}**. Let's begin with your application details.`,
    askField: (label, optional) =>
      optional
        ? `**${label}**\n_(Optional — type "skip" to leave blank)_`
        : `**${label}**`,
    askSelect: (label) => `**${label}**\nPlease choose one of the options below:`,
    invalidRequired: 'This field is required. Please provide a valid answer.',
    invalidEmail: 'Please enter a valid email address.',
    invalidTel: 'Please enter a valid 10-digit mobile number.',
    invalidNumber: 'Please enter a valid number.',
    invalidDate: 'Please enter a valid date (YYYY-MM-DD).',
    skipped: 'Skipped.',
    recorded: (value) => `✓ Recorded: ${value}`,
    allDone: (title) =>
      `Excellent! I've collected all the information for your **${title}**.\n\nClick **Create Application** below to generate your filled form. You can review and edit before submitting.`,
    createApplication: 'Create Application',
    skipManual: 'Fill Manually',
    progress: (current, total) => `Question ${current} of ${total}`,
    placeholder: 'Type your answer here...',
    selectOption: 'Or type your choice...',
    headerTitle: 'Form Assistant',
    headerSub: 'Conversational Application Filling',
    voiceUnsupported: 'Speech recognition is not supported in this browser. Please try Google Chrome.',
  },
  hi: {
    welcome: (title, hindi) =>
      `स्वागत है! मैं आपको **${hindi}** (${title}) भरने में कदम दर कदम मदद करूँगा।\n\nजारी रखने के लिए अपनी पसंदीदा भाषा चुनें:`,
    languageSelected: (lang) => `बढ़िया! हम **${lang}** में जारी रखेंगे। आइए आपके आवेदन विवरण से शुरू करें।`,
    askField: (label, optional) =>
      optional
        ? `**${label}**\n_(वैकल्पिक — खाली छोड़ने के लिए "skip" लिखें)_`
        : `**${label}**`,
    askSelect: (label) => `**${label}**\nकृपया नीचे दिए गए विकल्पों में से एक चुनें:`,
    invalidRequired: 'यह फ़ील्ड आवश्यक है। कृपया एक वैध उत्तर दें।',
    invalidEmail: 'कृपया एक वैध ईमेल पता दर्ज करें।',
    invalidTel: 'कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें।',
    invalidNumber: 'कृपया एक वैध संख्या दर्ज करें।',
    invalidDate: 'कृपया एक वैध तिथि दर्ज करें (YYYY-MM-DD)।',
    skipped: 'छोड़ दिया गया।',
    recorded: (value) => `✓ दर्ज: ${value}`,
    allDone: (title) =>
      `बहुत बढ़िया! मैंने आपके **${title}** के लिए सभी जानकारी एकत्र कर ली है।\n\nनीचे **आवेदन बनाएं** पर क्लिक करें। जमा करने से पहले आप समीक्षा और संपादन कर सकते हैं।`,
    createApplication: 'आवेदन बनाएं',
    skipManual: 'मैन्युअल भरें',
    progress: (current, total) => `प्रश्न ${current} / ${total}`,
    placeholder: 'अपना उत्तर यहाँ लिखें...',
    selectOption: 'या अपना विकल्प लिखें...',
    headerTitle: 'फॉर्म सहायक',
    headerSub: 'संवादात्मक आवेदन भरना',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया Google Chrome आज़माएं।',
  },
  mr: {
    welcome: (title, hindi) =>
      `स्वागत आहे! मी तुम्हाला **${hindi}** (${title}) भरण्यात टप्प्याटप्प्याने मदत करेन.\n\nपुढे जाण्यासाठी तुमची पसंतीची भाषा निवडा:`,
    languageSelected: (lang) => `छान! आपण **${lang}** मध्ये पुढे जाऊ.\nचला तुमच्या अर्जाच्या तपशीलांपासून सुरुवात करूया.`,
    askField: (label, optional) =>
      optional
        ? `**${label}**\n_(ऐच्छिक — रिकामे सोडण्यासाठी "skip" लिहा)_`
        : `**${label}**`,
    askSelect: (label) => `**${label}**\nकृपया खालील पर्यायांपैकी एक निवडा:`,
    invalidRequired: 'हे फील्ड आवश्यक आहे. कृपया वैध उत्तर द्या.',
    invalidEmail: 'कृपया वैध ईमेल पत्ता प्रविष्ट करा.',
    invalidTel: 'कृपया वैध 10-अंकी मोबाइल नंबर प्रविष्ट करा.',
    invalidNumber: 'कृपया वैध संख्या प्रविष्ट करा.',
    invalidDate: 'कृपया वैध तारीख प्रविष्ट करा (YYYY-MM-DD).',
    skipped: 'वगळले.',
    recorded: (value) => `✓ नोंदवले: ${value}`,
    allDone: (title) =>
      `उत्तम! मी तुमच्या **${title}** साठी सर्व माहिती गोळा केली आहे.\n\nखाली **अर्ज तयार करा** वर क्लिक करा. सबमिट करण्यापूर्वी तुम्ही पुनरावलोकन आणि संपादन करू शकता.`,
    createApplication: 'अर्ज तयार करा',
    skipManual: 'स्वतः भरा',
    progress: (current, total) => `प्रश्न ${current} / ${total}`,
    placeholder: 'तुमचे उत्तर येथे लिहा...',
    selectOption: 'किंवा तुमचा पर्याय लिहा...',
    headerTitle: 'फॉर्म सहाय्यक',
    headerSub: 'संवादात्मक अर्ज भरणे',
    voiceUnsupported: 'या ब्राउझरमध्ये व्हॉइस इनपुट समर्थित नाही. कृपया Google Chrome वापरून पहा.',
  },
};

const FIELD_LABELS = {
  'Full Name of Applicant': { hi: 'आवेदक का पूरा नाम', mr: 'अर्जदाराचे पूर्ण नाव' },
  "Father's / Husband's Name": { hi: 'पिता / पति का नाम', mr: 'वडिल / पतीचे नाव' },
  "Father's / Guardian's Name": { hi: 'पिता / अभिभावक का नाम', mr: 'वडिल / पालकाचे नाव' },
  "Father's Name": { hi: 'पिता का नाम', mr: 'वडिलांचे नाव' },
  "Mother's Name": { hi: 'माता का नाम', mr: 'आईचे नाव' },
  'Complete Postal Address': { hi: 'पूरा डाक पता', mr: 'संपूर्ण पोस्टल पत्ता' },
  'Mobile Number': { hi: 'मोबाइल नंबर', mr: 'मोबाइल नंबर' },
  'Email Address': { hi: 'ईमेल पता', mr: 'ईमेल पत्ता' },
  'Name of Public Authority / Department': { hi: 'सार्वजनिक प्राधिकरण / विभाग का नाम', mr: 'सार्वजनिक प्राधिकरण / विभागाचे नाव' },
  'Public Information Officer (PIO) Name': { hi: 'सार्वजनिक सूचना अधिकारी (PIO) का नाम', mr: 'सार्वजनिक माहिती अधिकारी (PIO) चे नाव' },
  'PIO Office Address': { hi: 'PIO कार्यालय का पता', mr: 'PIO कार्यालयाचा पत्ता' },
  'Particulars of Information Sought': { hi: 'मांगी गई सूचना का विवरण', mr: 'मागितलेल्या माहितीचे तपशील' },
  'Time Period of Information': { hi: 'सूचना की समय अवधि', mr: 'माहितीचा कालावधी' },
  'Application Fee Mode': { hi: 'आवेदन शुल्क का तरीका', mr: 'अर्ज शुल्काची पद्धत' },
  'Name of Complainant': { hi: 'शिकायतकर्ता का नाम', mr: 'तक्रारदाराचे नाव' },
  Age: { hi: 'आयु', mr: 'वय' },
  Gender: { hi: 'लिंग', mr: 'लिंग' },
  'Residential Address': { hi: 'आवासीय पता', mr: 'राहण्याचा पत्ता' },
  'Contact Number': { hi: 'संपर्क नंबर', mr: 'संपर्क क्रमांक' },
  'Police Station Jurisdiction': { hi: 'पुलिस स्टेशन क्षेत्र', mr: 'पोलीस स्टेशन अधिकारक्षेत्र' },
  'Date of Incident': { hi: 'घटना की तिथि', mr: 'घटनेची तारीख' },
  'Time of Incident': { hi: 'घटना का समय', mr: 'घटनेची वेळ' },
  'Place of Occurrence': { hi: 'घटना स्थल', mr: 'घटनेचे ठिकाण' },
  'Name & Details of Accused (if known)': { hi: 'आरोपी का नाम और विवरण (यदि ज्ञात हो)', mr: 'आरोपीचे नाव आणि तपशील (जर माहित असेल)' },
  'Facts of the Case / Offence Description': { hi: 'मामले के तथ्य / अपराध का विवरण', mr: 'प्रकरणाचे तथ्य / गुन्ह्याचे वर्णन' },
  'Names of Witnesses (if any)': { hi: 'गवाहों के नाम (यदि कोई हो)', mr: 'साक्षीदारांची नावे (असल्यास)' },
  'Aadhaar Number (12 digits)': { hi: 'आधार नंबर (12 अंक)', mr: 'आधार क्रमांक (12 अंकी)' },
  'Full Name (as per Aadhaar)': { hi: 'पूरा नाम (आधार के अनुसार)', mr: 'पूर्ण नाव (आधारनुसार)' },
  'Type of Update Requested': { hi: 'अनुरोधित अपडेट का प्रकार', mr: 'विनंती केलेल्या अपडेटचा प्रकार' },
  'Current Details (as in Aadhaar)': { hi: 'वर्तमान विवरण (आधार में)', mr: 'सध्याचे तपशील (आधारनुसार)' },
  'Corrected / Updated Details': { hi: 'सुधारा / अपडेट विवरण', mr: 'दुरुस्त / अद्यतनित तपशील' },
  'Registered Mobile Number': { hi: 'पंजीकृत मोबाइल नंबर', mr: 'नोंदणीकृत मोबाइल नंबर' },
  'Supporting Document Attached': { hi: 'संलग्न सहायक दस्तावेज़', mr: 'संलग्न सहाय्यक दस्तऐवज' },
  'Certificate Type': { hi: 'प्रमाण पत्र का प्रकार', mr: 'प्रमाणपत्राचा प्रकार' },
  'Name of Child / Deceased': { hi: 'बच्चे / मृतक का नाम', mr: 'मुलाचे / मृत व्यक्तीचे नाव' },
  'Date of Birth / Death': { hi: 'जन्म / मृत्यु की तिथि', mr: 'जन्म / मृत्यूची तारीख' },
  'Place of Birth / Death': { hi: 'जन्म / मृत्यु का स्थान', mr: 'जन्म / मृत्यूचे ठिकाण' },
  'Hospital / Institution Name': { hi: 'अस्पताल / संस्था का नाम', mr: 'रुग्णालय / संस्थेचे नाव' },
  'Applicant Name (Relationship)': { hi: 'आवेदक का नाम (संबंध)', mr: 'अर्जदाराचे नाव (नाते)' },
  'Applicant Address': { hi: 'आवेदक का पता', mr: 'अर्जदाराचा पत्ता' },
  'Number of Certified Copies Required': { hi: 'आवश्यक प्रमाणित प्रतियों की संख्या', mr: 'आवश्यक प्रमाणित प्रतींची संख्या' },
  'Category Applied For': { hi: 'आवेदन की गई श्रेणी', mr: 'अर्ज केलेली श्रेणी' },
  'Caste Name': { hi: 'जाति का नाम', mr: 'जातीचे नाव' },
  Religion: { hi: 'धर्म', mr: 'धर्म' },
  'Date of Birth': { hi: 'जन्म तिथि', mr: 'जन्मतारीख' },
  'Permanent Residential Address': { hi: 'स्थायी आवासीय पता', mr: 'कायमचा राहण्याचा पत्ता' },
  'Purpose of Certificate': { hi: 'प्रमाण पत्र का उद्देश्य', mr: 'प्रमाणपत्राचा उद्देश' },
  'Years Residing in State': { hi: 'राज्य में निवास के वर्ष', mr: 'राज्यात राहण्याची वर्षे' },
  'Aadhaar Number': { hi: 'आधार नंबर', mr: 'आधार क्रमांक' },
  'Total Annual Family Income (₹)': { hi: 'कुल वार्षिक पारिवारिक आय (₹)', mr: 'एकूण वार्षिक कौटुंबिक उत्पन्न (₹)' },
  'Source of Income': { hi: 'आय का स्रोत', mr: 'उत्पन्नाचा स्रोत' },
  'Number of Dependent Family Members': { hi: 'आश्रित परिवार सदस्यों की संख्या', mr: 'अवलंबून असलेल्या कुटुंब सदस्यांची संख्या' },
  'Permanent Address in State': { hi: 'राज्य में स्थायी पता', mr: 'राज्यातील कायमचा पत्ता' },
  'Continuous Years of Residence': { hi: 'निरंतर निवास के वर्ष', mr: 'सतत राहण्याची वर्षे' },
  'State of Domicile': { hi: 'अधिवास राज्य', mr: 'अधिवास राज्य' },
  'Full Name': { hi: 'पूरा नाम', mr: 'पूर्ण नाव' },
  'Blood Group': { hi: 'रक्त समूह', mr: 'रक्तगट' },
  'Permanent Address': { hi: 'स्थायी पता', mr: 'कायमचा पत्ता' },
  'Class of Vehicle': { hi: 'वाहन का प्रकार', mr: 'वाहनाचा प्रकार' },
  'RTO / Regional Transport Office': { hi: 'RTO / क्षेत्रीय परिवहन कार्यालय', mr: 'RTO / प्रादेशिक वाहतूक कार्यालय' },
  'Identification Mark': { hi: 'पहचान चिह्न', mr: 'ओळख चिन्ह' },
  Surname: { hi: 'उपनाम', mr: 'आडनाव' },
  'Given Name': { hi: 'दिया गया नाम', mr: 'दिलेले नाव' },
  'Place of Birth': { hi: 'जन्म स्थान', mr: 'जन्मस्थान' },
  'Present Residential Address': { hi: 'वर्तमान आवासीय पता', mr: 'सध्याचा राहण्याचा पत्ता' },
  'Type of Application': { hi: 'आवेदन का प्रकार', mr: 'अर्जाचा प्रकार' },
  'Last Name / Surname': { hi: 'उपनाम / सरनेम', mr: 'आडनाव / सरनेम' },
  'First Name': { hi: 'पहला नाम', mr: 'पहिले नाव' },
  'Middle Name': { hi: 'मध्य नाम', mr: 'मधले नाव' },
  'Proof of Identity Submitted': { hi: 'प्रस्तुत पहचान प्रमाण', mr: 'सादर केलेले ओळखपत्र' },
  "Father's / Mother's / Husband's Name": { hi: 'पिता / माता / पति का नाम', mr: 'वडिल / आई / पतीचे नाव' },
  'Date of Birth / Age': { hi: 'जन्म तिथि / आयु', mr: 'जन्मतारीख / वय' },
  'Ordinary Residence Address': { hi: 'साधारण निवास पता', mr: 'सामान्य राहण्याचा पत्ता' },
  'Assembly Constituency': { hi: 'विधानसभा क्षेत्र', mr: 'विधानसभा मतदारसंघ' },
  District: { hi: 'जिला', mr: 'जिल्हा' },
  State: { hi: 'राज्य', mr: 'राज्य' },
  'Annual Family Income (₹)': { hi: 'वार्षिक पारिवारिक आय (₹)', mr: 'वार्षिक कौटुंबिक उत्पन्न (₹)' },
  'Nature of Legal Matter': { hi: 'कानूनी मामले की प्रकृति', mr: 'कायदेशीर बाबीचे स्वरूप' },
  'Court / Forum Name': { hi: 'न्यायालय / फोरम का नाम', mr: 'न्यायालय / मंचाचे नाव' },
  'Brief Facts of the Case': { hi: 'मामले के संक्षिप्त तथ्य', mr: 'प्रकरणाचे संक्षिप्त तथ्य' },
  'Address of Complainant': { hi: 'शिकायतकर्ता का पता', mr: 'तक्रारदाराचा पत्ता' },
  'Name of Opposite Party / Company': { hi: 'विपक्षी पक्ष / कंपनी का नाम', mr: 'विरोधी पक्ष / कंपनीचे नाव' },
  'Address of Opposite Party': { hi: 'विपक्षी पक्ष का पता', mr: 'विरोधी पक्षाचा पत्ता' },
  'Product / Service Details': { hi: 'उत्पाद / सेवा विवरण', mr: 'उत्पादन / सेवा तपशील' },
  'Date of Purchase / Availing Service': { hi: 'खरीद / सेवा प्राप्ति की तिथि', mr: 'खरेदी / सेवा घेतल्याची तारीख' },
  'Amount Paid (₹)': { hi: 'भुगतान राशि (₹)', mr: 'भरलेली रक्कम (₹)' },
  'Details of Complaint': { hi: 'शिकायत का विवरण', mr: 'तक्रारीचे तपशील' },
  'Relief Sought': { hi: 'मांगी गई राहत', mr: 'मागणी केलेली मदत' },
  'Name of Applicant': { hi: 'आवेदक का नाम', mr: 'अर्जदाराचे नाव' },
  'Relationship to Land Owner': { hi: 'भूमि मालिक से संबंध', mr: 'जमीन मालकाशी नाते' },
  'Survey / Gat Number': { hi: 'सर्वे / गट नंबर', mr: 'सर्वे / गट क्रमांक' },
  'Sub-Division / Hissa': { hi: 'उप-विभाग / हिस्सा', mr: 'उप-विभाग / हिस्सा' },
  Village: { hi: 'गाँव', mr: 'गाव' },
  'Taluka / Tehsil': { hi: 'तालुका / तहसील', mr: 'तालुका / तहसील' },
  'Type of Record Requested': { hi: 'अनुरोधित अभिलेख का प्रकार', mr: 'विनंती केलेल्या नोंदीचा प्रकार' },
  'Purpose of Application': { hi: 'आवेदन का उद्देश्य', mr: 'अर्जाचा उद्देश' },
  'Present Address (if different)': { hi: 'वर्तमान पता (यदि अलग हो)', mr: 'सध्याचा पत्ता (वेगळा असल्यास)' },
  'Purpose of Verification': { hi: 'सत्यापन का उद्देश्य', mr: 'पडताळणीचा उद्देश' },
  'Employer / Organisation Name': { hi: 'नियोक्ता / संगठन का नाम', mr: 'नियोक्ता / संस्थेचे नाव' },
  "Groom's Full Name": { hi: 'वर का पूरा नाम', mr: 'वराचे पूर्ण नाव' },
  "Bride's Full Name": { hi: 'वधू का पूरा नाम', mr: 'वधूचे पूर्ण नाव' },
  "Groom's Age": { hi: 'वर की आयु', mr: 'वराचे वय' },
  "Bride's Age": { hi: 'वधू की आयु', mr: 'वधूचे वय' },
  'Date of Marriage': { hi: 'विवाह की तिथि', mr: 'लग्नाची तारीख' },
  'Place of Marriage': { hi: 'विवाह स्थल', mr: 'लग्नाचे ठिकाण' },
  'Act Under Which Registration Sought': { hi: 'जिस अधिनियम के तहत पंजीकरण', mr: 'ज्या कायद्यानुसार नोंदणी' },
  "Groom's Address": { hi: 'वर का पता', mr: 'वराचा पत्ता' },
  "Bride's Address": { hi: 'वधू का पता', mr: 'वधूचा पत्ता' },
  'Witness 1 Name & Address': { hi: 'गवाह 1 का नाम और पता', mr: 'साक्षीदार 1 चे नाव आणि पत्ता' },
  'Witness 2 Name & Address': { hi: 'गवाह 2 का नाम और पता', mr: 'साक्षीदार 2 चे नाव आणि पत्ता' },
};

export function getUi(lang) {
  return UI[lang] || UI.en;
}

export function getFieldLabel(field, lang) {
  if (lang === 'en') return field.label;
  const entry = FIELD_LABELS[field.label];
  return entry?.[lang] || field.label;
}

export function sortFieldsForConversation(fields) {
  const required = fields.filter((f) => f.required);
  const optional = fields.filter((f) => !f.required);
  return [...required, ...optional];
}

export function validateFieldAnswer(field, value, lang) {
  const ui = getUi(lang);
  const trimmed = (value || '').trim();

  if (!trimmed) {
    if (field.required) return { valid: false, message: ui.invalidRequired };
    return { valid: true, value: '' };
  }

  if (trimmed.toLowerCase() === 'skip') {
    if (field.required) return { valid: false, message: ui.invalidRequired };
    return { valid: true, value: '' };
  }

  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { valid: false, message: ui.invalidEmail };
  }

  if (field.type === 'tel' && !/^\d{10}$/.test(trimmed.replace(/\D/g, '').slice(-10))) {
    return { valid: false, message: ui.invalidTel };
  }

  if (field.type === 'number' && Number.isNaN(Number(trimmed))) {
    return { valid: false, message: ui.invalidNumber };
  }

  if (field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && !/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(trimmed)) {
    return { valid: false, message: ui.invalidDate };
  }

  if (field.type === 'select' && field.options && !field.options.includes(trimmed)) {
    const match = field.options.find(
      (opt) => opt.toLowerCase() === trimmed.toLowerCase()
    );
    if (!match) return { valid: false, message: ui.invalidRequired };
    return { valid: true, value: match };
  }

  if (field.type === 'tel') {
    return { valid: true, value: trimmed.replace(/\D/g, '').slice(-10) };
  }

  return { valid: true, value: trimmed };
}
