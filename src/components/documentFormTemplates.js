export const APPLICATION_FORMS = [
  {
    id: 'rti',
    title: 'RTI Application Form',
    hindi: 'सूचना का अधिकार आवेदन',
    category: 'Welfare & Rights',
    tag: 'FORM A',
    act: 'Right to Information Act, 2005',
    desc: 'Standard template to request information from a Public Information Officer (PIO).',
    fields: [
      { name: 'applicantName', label: 'Full Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's / Husband's Name", type: 'text', required: true, col: 2 },
      { name: 'address', label: 'Complete Postal Address', type: 'textarea', required: true, col: 'full' },
      { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, col: 1 },
      { name: 'email', label: 'Email Address', type: 'email', col: 1 },
      { name: 'publicAuthority', label: 'Name of Public Authority / Department', type: 'text', required: true, col: 'full' },
      { name: 'pioName', label: 'Public Information Officer (PIO) Name', type: 'text', col: 2 },
      { name: 'pioAddress', label: 'PIO Office Address', type: 'text', col: 2 },
      {
        name: 'infoSought',
        label: 'Particulars of Information Sought',
        type: 'textarea',
        required: true,
        col: 'full',
        placeholder: 'Describe the records, documents, or information you wish to obtain...'
      },
      { name: 'period', label: 'Time Period of Information', type: 'text', col: 2, placeholder: 'e.g. FY 2023-24' },
      {
        name: 'feeMode',
        label: 'Application Fee Mode',
        type: 'select',
        required: true,
        col: 2,
        options: ['Cash / Court Fee Stamp', 'Demand Draft', 'Indian Postal Order (IPO)']
      }
    ]
  },
  {
    id: 'fir',
    title: 'FIR Application Form',
    hindi: 'प्रथम सूचना रिपोर्ट आवेदन',
    category: 'Police & Justice',
    tag: 'FORM B',
    act: 'Code of Criminal Procedure, 1973 — Section 154',
    desc: 'Template for lodging a First Information Report with the concerned police station.',
    fields: [
      { name: 'complainantName', label: 'Name of Complainant', type: 'text', required: true, col: 2 },
      { name: 'complainantAge', label: 'Age', type: 'number', required: true, col: 1 },
      { name: 'complainantGender', label: 'Gender', type: 'select', required: true, col: 1, options: ['Male', 'Female', 'Other'] },
      { name: 'complainantAddress', label: 'Residential Address', type: 'textarea', required: true, col: 'full' },
      { name: 'complainantMobile', label: 'Contact Number', type: 'tel', required: true, col: 2 },
      { name: 'policeStation', label: 'Police Station Jurisdiction', type: 'text', required: true, col: 2 },
      { name: 'incidentDate', label: 'Date of Incident', type: 'date', required: true, col: 1 },
      { name: 'incidentTime', label: 'Time of Incident', type: 'time', col: 1 },
      { name: 'incidentPlace', label: 'Place of Occurrence', type: 'text', required: true, col: 'full' },
      { name: 'accusedDetails', label: 'Name & Details of Accused (if known)', type: 'textarea', col: 'full' },
      {
        name: 'offenceDescription',
        label: 'Facts of the Case / Offence Description',
        type: 'textarea',
        required: true,
        col: 'full',
        placeholder: 'Narrate the incident in chronological order...'
      },
      { name: 'witnesses', label: 'Names of Witnesses (if any)', type: 'textarea', col: 'full' }
    ]
  },
  {
    id: 'aadhaar',
    title: 'Aadhaar Update Application',
    hindi: 'आधार सुधार आवेदन',
    category: 'Identity & Civil',
    tag: 'FORM C',
    act: 'Aadhaar (Targeted Delivery of Financial and Other Subsidies) Act, 2016',
    desc: 'Application form for correction or update of Aadhaar demographic details.',
    fields: [
      { name: 'aadhaarNumber', label: 'Aadhaar Number (12 digits)', type: 'text', required: true, col: 2 },
      { name: 'fullName', label: 'Full Name (as per Aadhaar)', type: 'text', required: true, col: 2 },
      {
        name: 'updateType',
        label: 'Type of Update Requested',
        type: 'select',
        required: true,
        col: 'full',
        options: ['Name Correction', 'Date of Birth Correction', 'Address Update', 'Mobile Number Update', 'Gender Correction']
      },
      { name: 'currentDetails', label: 'Current Details (as in Aadhaar)', type: 'textarea', required: true, col: 'full' },
      { name: 'correctedDetails', label: 'Corrected / Updated Details', type: 'textarea', required: true, col: 'full' },
      { name: 'mobile', label: 'Registered Mobile Number', type: 'tel', required: true, col: 2 },
      { name: 'supportingDoc', label: 'Supporting Document Attached', type: 'text', col: 2, placeholder: 'e.g. Passport, Voter ID, Ration Card' }
    ]
  },
  {
    id: 'birth-death',
    title: 'Birth / Death Certificate Application',
    hindi: 'जन्म / मृत्यु प्रमाण पत्र आवेदन',
    category: 'Certificates',
    tag: 'FORM D',
    act: 'Registration of Births and Deaths Act, 1969',
    desc: 'Application for issuance of birth or death registration certificate.',
    fields: [
      {
        name: 'certificateType',
        label: 'Certificate Type',
        type: 'select',
        required: true,
        col: 2,
        options: ['Birth Certificate', 'Death Certificate']
      },
      { name: 'registrantName', label: 'Name of Child / Deceased', type: 'text', required: true, col: 2 },
      { name: 'dateOfEvent', label: 'Date of Birth / Death', type: 'date', required: true, col: 1 },
      { name: 'placeOfEvent', label: 'Place of Birth / Death', type: 'text', required: true, col: 1 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'motherName', label: "Mother's Name", type: 'text', required: true, col: 2 },
      { name: 'hospitalName', label: 'Hospital / Institution Name', type: 'text', col: 'full' },
      { name: 'applicantName', label: 'Applicant Name (Relationship)', type: 'text', required: true, col: 2 },
      { name: 'applicantAddress', label: 'Applicant Address', type: 'textarea', required: true, col: 'full' },
      { name: 'copiesRequired', label: 'Number of Certified Copies Required', type: 'number', required: true, col: 1 }
    ]
  },
  {
    id: 'caste',
    title: 'Caste Certificate Application',
    hindi: 'जाति प्रमाण पत्र आवेदन',
    category: 'Certificates',
    tag: 'FORM E',
    act: 'Constitution (Scheduled Castes) Order, 1950',
    desc: 'Application for SC / ST / OBC caste certificate for education and employment.',
    fields: [
      { name: 'applicantName', label: 'Full Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      {
        name: 'category',
        label: 'Category Applied For',
        type: 'select',
        required: true,
        col: 2,
        options: ['Scheduled Caste (SC)', 'Scheduled Tribe (ST)', 'Other Backward Class (OBC)', 'Nomadic Tribe (NT)']
      },
      { name: 'caste', label: 'Caste Name', type: 'text', required: true, col: 2 },
      { name: 'religion', label: 'Religion', type: 'text', required: true, col: 1 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'address', label: 'Permanent Residential Address', type: 'textarea', required: true, col: 'full' },
      { name: 'purpose', label: 'Purpose of Certificate', type: 'text', required: true, col: 'full', placeholder: 'e.g. Admission, Government Job, Scholarship' },
      { name: 'yearsResiding', label: 'Years Residing in State', type: 'number', required: true, col: 1 }
    ]
  },
  {
    id: 'income',
    title: 'Income Certificate Application',
    hindi: 'आय प्रमाण पत्र आवेदन',
    category: 'Certificates',
    tag: 'FORM F',
    act: 'State Revenue Department Rules',
    desc: 'Application for annual income certificate for scholarships and welfare schemes.',
    fields: [
      { name: 'applicantName', label: 'Full Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's / Guardian's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'aadhaar', label: 'Aadhaar Number', type: 'text', col: 1 },
      { name: 'address', label: 'Residential Address', type: 'textarea', required: true, col: 'full' },
      { name: 'annualIncome', label: 'Total Annual Family Income (₹)', type: 'number', required: true, col: 2 },
      { name: 'incomeSource', label: 'Source of Income', type: 'text', required: true, col: 2, placeholder: 'e.g. Agriculture, Salary, Business' },
      { name: 'familyMembers', label: 'Number of Dependent Family Members', type: 'number', required: true, col: 1 },
      { name: 'purpose', label: 'Purpose of Certificate', type: 'text', required: true, col: 1 }
    ]
  },
  {
    id: 'domicile',
    title: 'Domicile Certificate Application',
    hindi: 'अधिवास प्रमाण पत्र आवेदन',
    category: 'Certificates',
    tag: 'FORM G',
    act: 'State Revenue Department Rules',
    desc: 'Application to certify state residency for education and employment quotas.',
    fields: [
      { name: 'applicantName', label: 'Full Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'gender', label: 'Gender', type: 'select', required: true, col: 1, options: ['Male', 'Female', 'Other'] },
      { name: 'address', label: 'Permanent Address in State', type: 'textarea', required: true, col: 'full' },
      { name: 'yearsResiding', label: 'Continuous Years of Residence', type: 'number', required: true, col: 1 },
      { name: 'state', label: 'State of Domicile', type: 'text', required: true, col: 1 },
      { name: 'purpose', label: 'Purpose of Certificate', type: 'text', required: true, col: 'full' }
    ]
  },
  {
    id: 'driving',
    title: 'Driving License Application',
    hindi: 'ड्राइविंग लाइसेंस आवेदन',
    category: 'Identity & Civil',
    tag: 'FORM H',
    act: 'Motor Vehicles Act, 1988 — Form 2',
    desc: 'Learner\'s licence / driving licence application form for citizens.',
    fields: [
      { name: 'applicantName', label: 'Full Name', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'bloodGroup', label: 'Blood Group', type: 'select', col: 1, options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
      { name: 'address', label: 'Permanent Address', type: 'textarea', required: true, col: 'full' },
      {
        name: 'vehicleClass',
        label: 'Class of Vehicle',
        type: 'select',
        required: true,
        col: 2,
        options: ['MCWG (Motorcycle)', 'LMV (Car)', 'HMV (Heavy Vehicle)', 'Transport Vehicle']
      },
      { name: 'rtoOffice', label: 'RTO / Regional Transport Office', type: 'text', required: true, col: 2 },
      { name: 'identificationMark', label: 'Identification Mark', type: 'text', col: 2 },
      { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, col: 1 }
    ]
  },
  {
    id: 'passport',
    title: 'Passport Application Form',
    hindi: 'पासपोर्ट आवेदन पत्र',
    category: 'Identity & Civil',
    tag: 'FORM I',
    act: 'Passports Act, 1967 — Form E',
    desc: 'Standard application for fresh or reissue of Indian passport.',
    fields: [
      { name: 'surname', label: 'Surname', type: 'text', required: true, col: 1 },
      { name: 'givenName', label: 'Given Name', type: 'text', required: true, col: 1 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'placeOfBirth', label: 'Place of Birth', type: 'text', required: true, col: 1 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'motherName', label: "Mother's Name", type: 'text', required: true, col: 2 },
      { name: 'address', label: 'Present Residential Address', type: 'textarea', required: true, col: 'full' },
      {
        name: 'applicationType',
        label: 'Type of Application',
        type: 'select',
        required: true,
        col: 2,
        options: ['Fresh Passport', 'Reissue — Expiry', 'Reissue — Pages Exhausted', 'Tatkaal']
      },
      { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, col: 1 },
      { name: 'email', label: 'Email Address', type: 'email', col: 1 }
    ]
  },
  {
    id: 'pan',
    title: 'PAN Card Application (Form 49A)',
    hindi: 'पैन कार्ड आवेदन',
    category: 'Identity & Civil',
    tag: 'FORM J',
    act: 'Income Tax Act, 1961 — Form 49A',
    desc: 'Application for allotment of Permanent Account Number (PAN).',
    fields: [
      { name: 'lastName', label: 'Last Name / Surname', type: 'text', required: true, col: 1 },
      { name: 'firstName', label: 'First Name', type: 'text', required: true, col: 1 },
      { name: 'middleName', label: 'Middle Name', type: 'text', col: 2 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'gender', label: 'Gender', type: 'select', required: true, col: 1, options: ['Male', 'Female', 'Transgender'] },
      { name: 'address', label: 'Residential Address', type: 'textarea', required: true, col: 'full' },
      { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true, col: 1 },
      { name: 'email', label: 'Email Address', type: 'email', col: 1 },
      { name: 'identityProof', label: 'Proof of Identity Submitted', type: 'text', required: true, col: 2 }
    ]
  },
  {
    id: 'voter',
    title: 'Voter Registration Application (Form 6)',
    hindi: 'मतदाता पंजीकरण आवेदन',
    category: 'Identity & Civil',
    tag: 'FORM K',
    act: 'Representation of the People Act, 1950 — Form 6',
    desc: 'Application for inclusion of name in electoral roll.',
    fields: [
      { name: 'applicantName', label: 'Full Name', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's / Mother's / Husband's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth / Age', type: 'date', required: true, col: 1 },
      { name: 'gender', label: 'Gender', type: 'select', required: true, col: 1, options: ['Male', 'Female', 'Other'] },
      { name: 'address', label: 'Ordinary Residence Address', type: 'textarea', required: true, col: 'full' },
      { name: 'constituency', label: 'Assembly Constituency', type: 'text', required: true, col: 2 },
      { name: 'district', label: 'District', type: 'text', required: true, col: 1 },
      { name: 'state', label: 'State', type: 'text', required: true, col: 1 },
      { name: 'mobile', label: 'Mobile Number', type: 'tel', col: 2 }
    ]
  },
  {
    id: 'legal-aid',
    title: 'Free Legal Aid Application',
    hindi: 'निःशुल्क विधिक सहायता आवेदन',
    category: 'Welfare & Rights',
    tag: 'FORM L',
    act: 'Legal Services Authorities Act, 1987',
    desc: 'Application for free legal services under NALSA for eligible citizens.',
    fields: [
      { name: 'applicantName', label: 'Full Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's / Husband's Name", type: 'text', required: true, col: 2 },
      { name: 'address', label: 'Residential Address', type: 'textarea', required: true, col: 'full' },
      { name: 'mobile', label: 'Contact Number', type: 'tel', required: true, col: 1 },
      { name: 'annualIncome', label: 'Annual Family Income (₹)', type: 'number', required: true, col: 1 },
      {
        name: 'caseNature',
        label: 'Nature of Legal Matter',
        type: 'select',
        required: true,
        col: 2,
        options: ['Criminal Case', 'Civil Dispute', 'Family Matter', 'Labour Dispute', 'Consumer Complaint', 'Other']
      },
      { name: 'courtName', label: 'Court / Forum Name', type: 'text', col: 2 },
      {
        name: 'briefFacts',
        label: 'Brief Facts of the Case',
        type: 'textarea',
        required: true,
        col: 'full',
        placeholder: 'Describe your legal problem and relief sought...'
      }
    ]
  },
  {
    id: 'consumer',
    title: 'Consumer Complaint Application',
    hindi: 'उपभोक्ता शिकायत आवेदन',
    category: 'Welfare & Rights',
    tag: 'FORM M',
    act: 'Consumer Protection Act, 2019',
    desc: 'Complaint form for defective goods or deficient services.',
    fields: [
      { name: 'complainantName', label: 'Name of Complainant', type: 'text', required: true, col: 2 },
      { name: 'complainantAddress', label: 'Address of Complainant', type: 'textarea', required: true, col: 'full' },
      { name: 'oppositeParty', label: 'Name of Opposite Party / Company', type: 'text', required: true, col: 2 },
      { name: 'oppositePartyAddress', label: 'Address of Opposite Party', type: 'textarea', col: 'full' },
      { name: 'productService', label: 'Product / Service Details', type: 'text', required: true, col: 2 },
      { name: 'purchaseDate', label: 'Date of Purchase / Availing Service', type: 'date', required: true, col: 1 },
      { name: 'amountPaid', label: 'Amount Paid (₹)', type: 'number', col: 1 },
      {
        name: 'complaintDetails',
        label: 'Details of Complaint',
        type: 'textarea',
        required: true,
        col: 'full',
        placeholder: 'Describe the defect, deficiency, or unfair trade practice...'
      },
      { name: 'reliefSought', label: 'Relief Sought', type: 'textarea', required: true, col: 'full', placeholder: 'e.g. Refund, Replacement, Compensation' }
    ]
  },
  {
    id: 'land-records',
    title: 'Land Records Application (7/12 Extract)',
    hindi: 'भूमि अभिलेख आवेदन',
    category: 'Certificates',
    tag: 'FORM N',
    act: 'State Land Revenue Code',
    desc: 'Application for certified copy of land records / 7/12 extract / mutation.',
    fields: [
      { name: 'applicantName', label: 'Name of Applicant', type: 'text', required: true, col: 2 },
      { name: 'relation', label: 'Relationship to Land Owner', type: 'text', col: 2 },
      { name: 'surveyNumber', label: 'Survey / Gat Number', type: 'text', required: true, col: 1 },
      { name: 'subDivision', label: 'Sub-Division / Hissa', type: 'text', col: 1 },
      { name: 'village', label: 'Village', type: 'text', required: true, col: 2 },
      { name: 'taluka', label: 'Taluka / Tehsil', type: 'text', required: true, col: 1 },
      { name: 'district', label: 'District', type: 'text', required: true, col: 1 },
      {
        name: 'recordType',
        label: 'Type of Record Requested',
        type: 'select',
        required: true,
        col: 2,
        options: ['7/12 Extract', '8A Extract', 'Mutation Entry', 'Property Card']
      },
      { name: 'purpose', label: 'Purpose of Application', type: 'text', required: true, col: 2 }
    ]
  },
  {
    id: 'police-verify',
    title: 'Police Verification Application',
    hindi: 'पुलिस सत्यापन आवेदन',
    category: 'Police & Justice',
    tag: 'FORM O',
    act: 'State Police Department Rules',
    desc: 'Application for police clearance / character verification certificate.',
    fields: [
      { name: 'applicantName', label: 'Full Name', type: 'text', required: true, col: 2 },
      { name: 'fatherName', label: "Father's Name", type: 'text', required: true, col: 2 },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, col: 1 },
      { name: 'gender', label: 'Gender', type: 'select', required: true, col: 1, options: ['Male', 'Female', 'Other'] },
      { name: 'address', label: 'Permanent Address', type: 'textarea', required: true, col: 'full' },
      { name: 'presentAddress', label: 'Present Address (if different)', type: 'textarea', col: 'full' },
      {
        name: 'purpose',
        label: 'Purpose of Verification',
        type: 'select',
        required: true,
        col: 2,
        options: ['Employment', 'Passport', 'Tenant Verification', 'Visa', 'Other']
      },
      { name: 'employerName', label: 'Employer / Organisation Name', type: 'text', col: 2 },
      { name: 'mobile', label: 'Contact Number', type: 'tel', required: true, col: 1 }
    ]
  },
  {
    id: 'marriage',
    title: 'Marriage Registration Application',
    hindi: 'विवाह पंजीकरण आवेदन',
    category: 'Certificates',
    tag: 'FORM P',
    act: 'Hindu Marriage Act, 1955 / Special Marriage Act, 1954',
    desc: 'Application for registration of marriage and issuance of certificate.',
    fields: [
      { name: 'groomName', label: "Groom's Full Name", type: 'text', required: true, col: 2 },
      { name: 'brideName', label: "Bride's Full Name", type: 'text', required: true, col: 2 },
      { name: 'groomAge', label: "Groom's Age", type: 'number', required: true, col: 1 },
      { name: 'brideAge', label: "Bride's Age", type: 'number', required: true, col: 1 },
      { name: 'marriageDate', label: 'Date of Marriage', type: 'date', required: true, col: 1 },
      { name: 'marriagePlace', label: 'Place of Marriage', type: 'text', required: true, col: 1 },
      {
        name: 'marriageAct',
        label: 'Act Under Which Registration Sought',
        type: 'select',
        required: true,
        col: 'full',
        options: ['Hindu Marriage Act, 1955', 'Special Marriage Act, 1954']
      },
      { name: 'groomAddress', label: "Groom's Address", type: 'textarea', required: true, col: 'full' },
      { name: 'brideAddress', label: "Bride's Address", type: 'textarea', required: true, col: 'full' },
      { name: 'witness1', label: 'Witness 1 Name & Address', type: 'text', required: true, col: 2 },
      { name: 'witness2', label: 'Witness 2 Name & Address', type: 'text', required: true, col: 2 }
    ]
  }
];
