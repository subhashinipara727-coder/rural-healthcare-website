(function () {
  const TRANSLATIONS = {
    en: {
      'utility.demoNotice': 'Hackathon Demo Mode • Sample Regional Directory',
      'utility.lowInternet': 'Low-Internet Mode',
      'utility.lowInternetActive': 'Low-Internet Mode Active (Lightweight)',
      'utility.voiceNav': 'Telugu Voice',
      'utility.call112': 'Emergency: 112',
      'brand.tagline': 'Smart Rural Health Platform',
      'nav.home': 'Home',
      'nav.hospitals': 'Hospitals',
      'nav.doctors': 'Doctors',
      'nav.booking': 'Book',
      'nav.emergency': 'Emergency',
      'nav.awareness': 'Awareness',
      'nav.schemes': 'Schemes',
      'nav.services': 'Services',
      'nav.pharmacies': 'Medicine & Pharmacies',
      'nav.camps': 'Health Camps',
      'nav.stats': 'Rural Health Stats',
      'nav.about': 'About Us',
      'nav.contact': 'Contact & FAQ',
      'nav.admin': 'Admin',
      'nav.login': 'Login / Register',
      'nav.logout': 'Logout',
      'auth.login': 'Login',
      'auth.register': 'Register',
      'voice.title': 'Telugu & English Voice Navigation',
      'notif.title': 'Health Alerts & Reminders',
      'ai.launcher': 'AI Health Assistant',
      'ai.subtitle': 'General Health Info (EN / తెలుగు)',
      'ai.disclaimer': 'Provides general health information only. Does NOT provide medical diagnoses or replace a doctor. For emergencies call 112.',
      'footer.about': 'Empowering villages with digital access to nearby hospitals, verified schedules, online appointments, emergency response, and bilingual health education.',
      'footer.quickLinks': 'Quick Access',
      'footer.community': 'Community & Care',
      'footer.helpline': 'Emergency & Support',
      'hero.badge': 'Digital Health Bridge for Rural Communities',
      'hero.heading': 'Quality Healthcare for Every Village',
      'hero.desc': 'Find nearby Primary Health Centres, consult qualified doctors, book queue-free appointments, locate affordable generic medicines, and access bilingual Telugu & English health guidance.',
      'hero.searchPlaceholder': 'Search village, hospital, PHC, or doctor specialization...',
      'hero.searchBtn': 'Search',
      'hero.btnDoctor': 'Find a Doctor',
      'hero.btnBook': 'Book Appointment',
      'hero.btnEmergency': 'Emergency Help (112)',
      'stats.hospitals': 'Connected Hospitals & PHCs',
      'stats.doctors': 'Specialist & PHC Doctors',
      'stats.appointments': 'Appointments Facilitated',
      'stats.camps': 'Active Rural Health Camps'
    },
    te: {
      'utility.demoNotice': 'హ్యాకథాన్ డెమో మోడ్ • నమూనా ప్రాంతీయ డైరెక్టరీ',
      'utility.lowInternet': 'లో-ఇంటర్నెట్ మోడ్',
      'utility.lowInternetActive': 'లో-ఇంటర్నెట్ మోడ్ సక్రియం (తక్కువ డేటా)',
      'utility.voiceNav': 'తెలుగు వాయిస్',
      'utility.call112': 'అత్యవసర సహాయం: 112',
      'brand.tagline': 'స్మార్ట్ గ్రామీణ ఆరోగ్య వేదిక',
      'nav.home': 'హోమ్',
      'nav.hospitals': 'ఆసుపత్రులు',
      'nav.doctors': 'డాక్టర్లు',
      'nav.booking': 'అపాయింట్‌మెంట్',
      'nav.emergency': 'అత్యవసర సేవలు',
      'nav.awareness': 'ఆరోగ్య అవగాహన',
      'nav.schemes': 'ప్రభుత్వ పథకాలు',
      'nav.services': 'సేవలు',
      'nav.pharmacies': 'మందుల షాపులు',
      'nav.camps': 'ఆరోగ్య శిబిరాలు',
      'nav.stats': 'గ్రామీణ గణాంకాలు',
      'nav.about': 'మా గురించి',
      'nav.contact': 'సంప్రదించండి',
      'nav.admin': 'అడ్మిన్',
      'nav.login': 'లాగిన్ / నమోదు',
      'nav.logout': 'లాగ్అవుట్',
      'auth.login': 'లాగిన్',
      'auth.register': 'కొత్త ఖాతా',
      'voice.title': 'తెలుగు & ఇంగ్లీష్ వాయిస్ నావిగేషన్',
      'notif.title': 'ఆరోగ్య హెచ్చరికలు & సూచనలు',
      'ai.launcher': 'AI ఆరోగ్య సహాయకుడు',
      'ai.subtitle': 'సాధారణ ఆరోగ్య సమాచారం (తెలుగు / EN)',
      'ai.disclaimer': 'ఇది కేవలం సాధారణ ఆరోగ్య సమాచారం మాత్రమే అందిస్తుంది. వైద్య నిర్ధారణ లేదా డాక్టర్ సలహాకు ప్రత్యామ్నాయం కాదు. అత్యవసరమైతే 112 కు కాల్ చేయండి.',
      'footer.about': 'గ్రామీణ ప్రజలకు సమీప ఆసుపత్రులు, డాక్టర్ల సమయాలు, ఆన్‌లైన్ అపాయింట్‌మెంట్లు, అత్యవసర సేవలు మరియు తెలుగులో ఆరోగ్య సమాచారాన్ని సులభంగా అందించే వేదిక.',
      'footer.quickLinks': 'త్వరిత సేవలు',
      'footer.community': 'ప్రజా ఆరోగ్యం',
      'footer.helpline': 'అత్యవసర & సహాయ నంబర్లు',
      'hero.badge': 'గ్రామీణ సమాజాల కోసం డిజిటల్ ఆరోగ్య వారధి',
      'hero.heading': 'ప్రతి గ్రామానికి నాణ్యమైన వైద్య సేవలు',
      'hero.desc': 'సమీప ప్రాథమిక ఆరోగ్య కేంద్రాలు (PHC), డాక్టర్ల వివరాలు తెలుసుకోండి. వరుసలో నిలబడకుండా ఆన్‌లైన్ అపాయింట్‌మెంట్ బుక్ చేసుకోండి మరియు ప్రభుత్వ పథకాల వివరాలు తెలుగులో తెలుసుకోండి.',
      'hero.searchPlaceholder': 'గ్రామం, ఆసుపత్రి, PHC లేదా డాక్టర్ విభాగం వెతకండి...',
      'hero.searchBtn': 'వెతకండి',
      'hero.btnDoctor': 'డాక్టర్‌ను వెతకండి',
      'hero.btnBook': 'అపాయింట్‌మెంట్ బుక్ చేయండి',
      'hero.btnEmergency': 'అత్యవసర సహాయం (112)',
      'stats.hospitals': 'అనుసంధాన ఆసుపత్రులు & PHCలు',
      'stats.doctors': 'అందుబాటులో ఉన్న డాక్టర్లు',
      'stats.appointments': 'నమోదైన అపాయింట్‌మెంట్లు',
      'stats.camps': 'గ్రామీణ ఉచిత ఆరోగ్య శిబిరాలు'
    }
  };

  const AWARENESS_ARTICLES = [
    {
      id: 'rural-diseases',
      category: 'Common Rural Diseases',
      category_te: 'సాధారణ గ్రామీణ వ్యాధులు',
      icon: '🦟',
      title: 'Preventing Seasonal Fevers, Dengue, Malaria & Snakebites',
      title_te: 'సీజనల్ జ్వరాలు, డెంగ్యూ, మలేరియా మరియు పాముకాటు నివారణ',
      summary: 'Recognize early symptoms of vector-borne fevers and learn immediate safe actions before reaching a PHC.',
      summary_te: 'దోమల వల్ల వచ్చే జ్వరాల లక్షణాలను ముందుగానే గుర్తించి PHCకి వెళ్లేలోపు తీసుకోవాల్సిన జాగ్రత్తలు.',
      points: [
        'Empty stagnant water in pots, coolers, tyres, and cattle troughs every week.',
        'Sleep under insecticide-treated mosquito nets and wear full sleeves at dusk.',
        'Never ignore fever lasting more than 24 hours; get a rapid blood test at your nearest PHC.',
        'For snakebites: Keep the person calm, immobilize the limb, avoid cutting or sucking the wound, and rush immediately to a PHC/CHC for anti-venom.'
      ],
      points_te: [
        'ఇంటి చుట్టూ కుండీలు, టైర్లు, పశువుల తొట్లలో నీరు నిల్వ ఉండకుండా ప్రతి వారం శుభ్రం చేయండి.',
        'రాత్రివేళల్లో దోమతెరలు వాడండి మరియు సాయంత్రం పొడవాటి దుస్తులు ధరించండి.',
        '24 గంటలకు పైగా జ్వరం ఉంటే నిర్లక్ష్యం చేయకుండా వెంటనే సమీప PHCలో రక్త పరీక్ష చేయించుకోండి.',
        'పాముకాటు జరిగితే రోగిని కదలనివ్వకుండా ప్రశాంతంగా ఉంచి, గాయాన్ని కోయకుండా లేదా కట్టకుండా వెంటనే సమీప PHC/ఆసుపత్రికి తీసుకెళ్లండి.'
      ]
    },
    {
      id: 'personal-hygiene',
      category: 'Personal Hygiene',
      category_te: 'వ్యక్తిగత పరిశుభ్రత',
      icon: '🧼',
      title: 'Handwashing, Sanitation & Daily Hygiene Habits',
      title_te: 'చేతులు కడుక్కోవడం, పారిశుధ్యం మరియు రోజువారీ శుభ్రత',
      summary: 'Simple handwashing and sanitation practices prevent nearly half of rural diarrheal and skin infections.',
      summary_te: 'సరైన పద్ధతిలో చేతులు కడుక్కోవడం ద్వారా విరేచనాలు మరియు చర్మ వ్యాధులను చాలా వరకు అరికట్టవచ్చు.',
      points: [
        'Wash hands with soap and clean water for 20 seconds before eating, cooking, and after using the toilet.',
        'Use household toilets and keep surroundings free from open waste.',
        'Trim fingernails weekly and bathe daily after agricultural fieldwork to prevent fungal infections.',
        'Maintain menstrual hygiene using clean sanitary pads and change every 4–6 hours.'
      ],
      points_te: [
        'భోజనానికి ముందు, వంట చేసే ముందు మరియు మరుగుదొడ్డి ఉపయోగించిన తర్వాత సబ్బుతో 20 సెకన్లు చేతులు శుభ్రంగా కడుక్కోండి.',
        'బహిరంగ మలవిసర్జన మాని ఇంట్లోని మరుగుదొడ్డినే ఉపయోగించండి.',
        'పొలం పనుల తర్వాత ప్రతిరోజూ స్నానం చేసి, గోళ్లను ఎప్పటికప్పుడు కత్తిరించుకోవాలి.',
        'రుతుక్రమ సమయంలో శుభ్రమైన శానిటరీ ప్యాడ్లు ఉపయోగించి ప్రతి 4-6 గంటలకు మార్చుకోవాలి.'
      ]
    },
    {
      id: 'maternal-child',
      category: 'Maternal & Child Healthcare',
      category_te: 'మాతా మరియు శిశు ఆరోగ్యం',
      icon: '🤱',
      title: 'Safe Pregnancy, Iron Intake & Newborn Care',
      title_te: 'సురక్షిత గర్భధారణ, రక్తహీనత నివారణ మరియు నవజాత శిశు సంరక్షణ',
      summary: 'Regular antenatal checkups and institutional delivery protect both mother and baby.',
      summary_te: 'క్రమం తప్పకుండా గర్భిణి పరీక్షలు మరియు ఆసుపత్రిలో ప్రసవం తల్లి బిడ్డల ప్రాణాలను కాపాడతాయి.',
      points: [
        'Complete at least 4 antenatal checkups at your PHC or Anganwadi center.',
        'Take prescribed Iron & Folic Acid (IFA) tablets and calcium regularly to prevent anemia.',
        'Choose institutional delivery at a PHC/CHC or Government Hospital—free 108 transport is available.',
        'Initiate breastfeeding within 1 hour of birth and exclusively breastfeed for the first 6 months.'
      ],
      points_te: [
        'గర్భిణీ స్త్రీలు సమీప PHC లేదా అంగన్‌వాడీ కేంద్రంలో కనీసం 4 సార్లు ఆరోగ్య పరీక్షలు చేయించుకోవాలి.',
        'రక్తహీనత నివారణకు వైద్యులు సూచించిన ఐరన్, ఫోలిక్ యాసిడ్ మరియు కాల్షియం మాత్రలు క్రమం తప్పకుండా వేసుకోవాలి.',
        'ఆసుపత్రిలోనే సురక్షిత ప్రసవం చేయించుకోండి — ఇందుకోసం ఉచిత 108 అంబులెన్స్ సేవ అందుబాటులో ఉంది.',
        'బిడ్డ పుట్టిన గంటలోపే తల్లిపాలు ప్రారంభించి, మొదటి 6 నెలలు కేవలం తల్లిపాలు మాత్రమే ఇవ్వాలి.'
      ]
    },
    {
      id: 'nutrition',
      category: 'Nutrition & Healthy Food',
      category_te: 'పోషకాహారం & ఆరోగ్యకరమైన ఆహారం',
      icon: '🥗',
      title: 'Balanced Rural Diet with Local Millets & Greens',
      title_te: 'చిరుధాన్యాలు, ఆకుకూరలతో సమతుల్య పోషకాహారం',
      summary: 'Affordable village foods like ragi, jowar, drumstick leaves, and pulses build strong immunity.',
      summary_te: 'మన గ్రామాలలో దొరికే రాగులు, జొన్నలు, మునగాకు, పప్పులతో తక్కువ ఖర్చుతో సంపూర్ణ పోషణ పొందవచ్చు.',
      points: [
        'Include iron-rich greens (palak, drumstick/munagaku, amaranth) with lemon or vitamin C for better absorption.',
        'Use millets (ragi, jowar, bajra) alongside rice for sustained energy and blood sugar control.',
        'Give growing children eggs, milk, soaked groundnuts, and seasonal fruits daily.',
        'Reduce excessive salt, packaged snacks, and reused frying oil.'
      ],
      points_te: [
        'మునగాకు, పాలకూర, తోటకూర వంటి ఆకుకూరలను నిమ్మరసంతో కలిపి తీసుకుంటే శరీరానికి ఐరన్ బాగా అందుతుంది.',
        'బియ్యంతో పాటు రాగులు, జొన్నలు, సజ్జలు ఆహారంలో చేర్చుకోవడం వల్ల మధుమేహం అదుపులో ఉండి శక్తి లభిస్తుంది.',
        'ఎదిగే పిల్లలకు గుడ్లు, పాలు, నానబెట్టిన వేరుశెనగలు మరియు కాలానుగుణ పండ్లు ఇవ్వాలి.',
        'అతిగా ఉప్పు, ప్యాకెట్ చిరుతిళ్లు మరియు మళ్లీ మళ్లీ వాడిన నూనెను తగ్గించాలి.'
      ]
    },
    {
      id: 'vaccination',
      category: 'Vaccination Awareness',
      category_te: 'టీకాలపై అవగాహన',
      icon: '💉',
      title: 'Essential Childhood & Maternal Immunizations',
      title_te: 'పిల్లలు మరియు గర్భిణీలకు తప్పనిసరి టీకాలు',
      summary: 'Free government vaccines protect children from polio, measles, diphtheria, tuberculosis, and tetanus.',
      summary_te: 'ప్రభుత్వ ఆరోగ్య కేంద్రాలలో ఉచితంగా వేసే టీకాలు పిల్లలను ప్రమాదకర వ్యాధుల నుండి రక్షిస్తాయి.',
      points: [
        'Keep the Mother and Child Protection (MCP) card safe and follow every scheduled dose.',
        'Birth vaccines (BCG, OPV-0, Hep-B) should be given immediately after delivery.',
        'Follow 6, 10, 14-week and 9-month immunization dates at your Village Health & Nutrition Day.',
        'Mild fever after a vaccine is normal; consult your ANM/ASHA worker if symptoms persist.'
      ],
      points_te: [
        'తల్లి మరియు శిశు సంరక్షణ (MCP) కార్డును భద్రంగా ఉంచి ప్రతి టీకా తేదీని పాటించండి.',
        'బిడ్డ పుట్టిన వెంటనే BCG, పోలియో, హెపటైటిస్-B టీకాలు తప్పనిసరిగా వేయించాలి.',
        '6, 10, 14 వారాలు మరియు 9 నెలల వయసులో గ్రామ ఆరోగ్య దినోత్సవం నాడు ఉచిత టీకాలు వేయించండి.',
        'టీకా వేసిన తర్వాత స్వల్ప జ్వరం రావడం సహజం; ఎక్కువగా ఉంటే ANM లేదా ఆశా వర్కర్‌ను సంప్రదించండి.'
      ]
    },
    {
      id: 'clean-water',
      category: 'Clean Drinking Water',
      category_te: 'శుభ్రమైన త్రాగునీరు',
      icon: '💧',
      title: 'Safe Drinking Water & Cholera/Typhoid Prevention',
      title_te: 'సురక్షిత త్రాగునీరు మరియు కలరా/టైఫాయిడ్ నివారణ',
      summary: 'Boiling, filtering, and safe storage stop water-borne illnesses during monsoon and summer.',
      summary_te: 'నీటిని మరిగించి, వడపోసి శుభ్రంగా నిల్వ చేయడం ద్వారా నీటి ద్వారా వచ్చే వ్యాధులను ఆపవచ్చు.',
      points: [
        'Boil drinking water for at least 1–2 minutes during monsoon or whenever tap water looks cloudy.',
        'Store water in clean covered vessels and use a long-handled ladle instead of dipping hands.',
        'Keep ORS packets ready at home; prepare 1 packet in 1 litre of safe water for dehydration.',
        'Report leaking water pipelines near drains to your Gram Panchayat immediately.'
      ],
      points_te: [
        'వర్షాకాలంలో లేదా నీరు మబ్బుగా కనిపించినప్పుడు కనీసం 1-2 నిమిషాలు నీటిని మరిగించి చల్లార్చి తాగాలి.',
        'త్రాగునీటిని మూత ఉన్న శుభ్రమైన పాత్రలో నిల్వ చేసి, చేతులు ముంచకుండా పొడవాటి గరిటెతో తీసుకోవాలి.',
        'విరేచనాలు లేదా వాంతులు అయితే 1 లీటరు శుభ్రమైన నీటిలో 1 ORS ప్యాకెట్ కలిపి వెంటనే తాగించండి.',
        'డ్రైనేజీల పక్కన త్రాగునీటి పైపులు లీక్ అవుతుంటే వెంటనే గ్రామ పంచాయతీకి తెలియజేయండి.'
      ]
    },
    {
      id: 'preventive-care',
      category: 'Preventive Healthcare',
      category_te: 'ముందస్తు ఆరోగ్య సంరక్షణ',
      icon: '🩺',
      title: 'Annual BP, Diabetes & Cancer Screenings after Age 30',
      title_te: '30 ఏళ్లు దాటిన తర్వాత బిపి, షుగర్ మరియు ఆరోగ్య పరీక్షలు',
      summary: 'Silent conditions like high blood pressure and diabetes are easily controlled when detected early.',
      summary_te: 'అధిక రక్తపోటు మరియు మధుమేహం వంటి వ్యాధులను ముందుగానే గుర్తిస్తే సులభంగా అదుపులో ఉంచవచ్చు.',
      points: [
        'Check blood pressure and fasting/random blood sugar every 6 months at your nearest PHC.',
        'Walk at least 30 minutes daily and avoid tobacco, gutkha, and alcohol.',
        'Women aged 30+ should participate in free PHC breast and cervical screening camps.',
        'Never stop prescribed BP or diabetes tablets suddenly without consulting a doctor.'
      ],
      points_te: [
        '30 ఏళ్లు దాటిన ప్రతి ఒక్కరూ ప్రతి 6 నెలలకు ఒకసారి PHCలో ఉచిత బిపి మరియు షుగర్ పరీక్షలు చేయించుకోవాలి.',
        'రోజూ కనీసం 30 నిమిషాలు నడవాలి మరియు పొగాకు, గుట్కా, మద్యానికి దూరంగా ఉండాలి.',
        '30 ఏళ్లు దాటిన మహిళలు PHCలో జరిగే ఉచిత స్క్రీనింగ్ శిబిరాలలో పాల్గొనాలి.',
        'డాక్టర్ సలహా లేకుండా బిపి లేదా షుగర్ మందులను అకస్మాత్తుగా ఆపవద్దు.'
      ]
    }
  ];

  const GOVT_SCHEMES = [
    {
      id: 'pmjay',
      name: 'Ayushman Bharat – PM-JAY',
      name_te: 'ఆయుష్మాన్ భారత్ – ప్రధానమంత్రి జన ఆరోగ్య యోజన (PM-JAY)',
      level: 'Central Government',
      level_te: 'కేంద్ర ప్రభుత్వం',
      coverage: 'Up to ₹5,00,000 per family/year cashless hospital care',
      coverage_te: 'ప్రతి కుటుంబానికి సంవత్సరానికి ₹5,00,000 వరకు ఉచిత నగదు రహిత వైద్య చికిత్స',
      eligibility: 'Economically vulnerable rural & urban families listed in SECC 2011 database, and all senior citizens aged 70+ (under Vaya Vandana extension).',
      eligibility_te: 'SECC-2011 జాబితాలో ఉన్న అర్హులైన గ్రామీణ కుటుంబాలు మరియు 70 ఏళ్లు పైబడిన సీనియర్ సిటిజన్లు అందరూ అర్హులు.',
      benefits: [
        'Cashless treatment at empaneled public and private hospitals across India.',
        'Covers 1,900+ procedures including heart surgery, orthopedics, dialysis, maternity, and cancer care.',
        'Includes 3 days pre-hospitalization and 15 days post-hospitalization medicine/diagnostics.'
      ],
      benefits_te: [
        'దేశవ్యాప్తంగా అనుబంధ ప్రభుత్వ మరియు ప్రైవేట్ ఆసుపత్రులలో నగదు రహిత చికిత్స.',
        'గుండె శస్త్రచికిత్సలు, ఎముకల ఆపరేషన్లు, డయాలసిస్, ప్రసవం, క్యాన్సర్ వంటి 1,900+ చికిత్సలకు వర్తిస్తుంది.',
        'ఆసుపత్రిలో చేరడానికి 3 రోజుల ముందు మరియు డిశ్చార్జ్ అయిన 15 రోజుల తర్వాత మందులు, పరీక్షలు ఉచితం.'
      ],
      url: 'https://pmjay.gov.in/',
      applySteps: 'Verify eligibility at beneficiary.nha.gov.in or visit your nearest PHC / CSC center with Aadhaar & Ration Card.'
    },
    {
      id: 'aarogyasri',
      name: 'Rajiv Aarogyasri / Dr. YSR Aarogyasri (State Health Insurance)',
      name_te: 'రాజీవ్ ఆరోగ్యశ్రీ / డా. వైఎస్ఆర్ ఆరోగ్యశ్రీ (రాష్ట్ర ప్రభుత్వ పథకం)',
      level: 'State Government (Telangana & Andhra Pradesh)',
      level_te: 'రాష్ట్ర ప్రభుత్వం (తెలంగాణ & ఆంధ్రప్రదేశ్)',
      coverage: 'Up to ₹10–25 Lakhs cashless tertiary treatment (as per state norms)',
      coverage_te: 'రాష్ట్ర నిబంధనల ప్రకారం ₹10 లక్షల నుండి ₹25 లక్షల వరకు ఉచిత నగదు రహిత చికిత్స',
      eligibility: 'White Ration Card / BPL families residing in Telangana or Andhra Pradesh.',
      eligibility_te: 'తెలంగాణ లేదా ఆంధ్రప్రదేశ్‌లో తెల్ల రేషన్ కార్డు (BPL) ఉన్న ప్రతి కుటుంబం అర్హులు.',
      benefits: [
        'Covers major surgeries, trauma care, NICU newborn care, and chronic conditions.',
        'Dedicated Aarogya Mithra helpdesks inside network hospitals to guide rural patients.',
        'Follow-up medicines and post-operative consultations covered.'
      ],
      benefits_te: [
        'పెద్ద శస్త్రచికిత్సలు, ప్రమాద అత్యవసర చికిత్సలు, నవజాత శిశు ICU మరియు దీర్ఘకాలిక వ్యాధులకు ఉచిత వైద్యం.',
        'గ్రామీణ రోగులకు సహాయం చేయడానికి ఆసుపత్రులలో ఆరోగ్య మిత్ర హెల్ప్‌డెస్క్‌లు ఉంటాయి.',
        'ఆపరేషన్ తర్వాత ఫాలో-అప్ మందులు మరియు పరీక్షలు కూడా ఉచితంగా అందుతాయి.'
      ],
      url: 'https://aarogyasri.telangana.gov.in/',
      applySteps: 'Carry your White Ration Card and Aadhaar Card to the Aarogya Mithra desk at any network hospital.'
    },
    {
      id: 'pmmvy',
      name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
      name_te: 'ప్రధానమంత్రి మాతృ వందన యోజన (PMMVY)',
      level: 'Central Government',
      level_te: 'కేంద్ర ప్రభుత్వం',
      coverage: '₹5,000 Direct Benefit Transfer (DBT) for first child (₹6,000 for 2nd girl child)',
      coverage_te: 'మొదటి బిడ్డకు ₹5,000 (రెండవ ఆడబిడ్డకు ₹6,000) నేరుగా బ్యాంక్ ఖాతాలో ఆర్థిక సహాయం',
      eligibility: 'Pregnant women and lactating mothers aged 19+ for nutrition & wage compensation.',
      eligibility_te: '19 ఏళ్లు పైబడిన గర్భిణీ స్త్రీలు మరియు పాలిచ్చే తల్లులు అర్హులు.',
      benefits: [
        'Supports nutritious diet and rest during pregnancy and after childbirth.',
        'Money transferred directly to the mother’s Aadhaar-linked bank account.'
      ],
      benefits_te: [
        'గర్భధారణ సమయంలో పోషకాహారం మరియు విశ్రాంతి కోసం ఆర్థిక భరోసా.',
        'సొమ్ము నేరుగా తల్లి ఆధార్ అనుసంధాన బ్యాంకు ఖాతాలో జమ అవుతుంది.'
      ],
      url: 'https://pmmvy.wcd.gov.in/',
      applySteps: 'Register at your local Anganwadi Center or PHC with MCP Card, Aadhaar, and bank passbook.'
    },
    {
      id: 'jsy',
      name: 'Janani Suraksha Yojana (JSY) & 108 Maternal Transport',
      name_te: 'జననీ సురక్ష యోజన (JSY) & ఉచిత 108 ప్రసవ రవాణా',
      level: 'National Health Mission (NHM)',
      level_te: 'జాతీయ ఆరోగ్య మిషన్',
      coverage: '₹1,400 rural cash incentive + free hospital delivery & transport',
      coverage_te: 'గ్రామీణ ప్రాంతాల్లో ₹1,400 ప్రోత్సాహకం + ఉచిత ప్రసవం & అంబులెన్స్',
      eligibility: 'All pregnant women delivering in Government PHCs/CHCs/Hospitals or accredited centers.',
      eligibility_te: 'ప్రభుత్వ ఆసుపత్రులలో ప్రసవం చేయించుకునే గ్రామీణ గర్భిణీ స్త్రీలందరూ అర్హులు.',
      benefits: [
        'Encourages safe institutional delivery with skilled doctors and nurses.',
        'Zero-cost medicines, diagnostics, diet, and drop-back transport under JSSK.'
      ],
      benefits_te: [
        'నిపుణులైన డాక్టర్ల పర్యవేక్షణలో సురక్షిత ప్రసవాన్ని ప్రోత్సహిస్తుంది.',
        'మందులు, పరీక్షలు, భోజనం మరియు ఇంటికి తిరిగి పంపే రవాణా కూడా పూర్తిగా ఉచితం.'
      ],
      url: 'https://nhm.gov.in/',
      applySteps: 'Contact your village ASHA worker or ANM at the PHC to register early in pregnancy.'
    },
    {
      id: 'abha',
      name: 'Ayushman Bharat Health Account (ABHA ID)',
      name_te: 'ఆయుష్మాన్ భారత్ హెల్త్ అకౌంట్ (ABHA డిజిటల్ హెల్త్ కార్డు)',
      level: 'National Health Authority',
      level_te: 'నేషనల్ హెల్త్ అథారిటీ',
      coverage: 'Free 14-digit digital health ID to store prescriptions & lab reports',
      coverage_te: 'మెడికల్ రిపోర్టులు మరియు ప్రిస్క్రిప్షన్లు భద్రపరచుకోవడానికి ఉచిత 14-అంకెల డిజిటల్ ఆరోగ్య కార్డు',
      eligibility: 'Every citizen of India with Aadhaar or Mobile Number.',
      eligibility_te: 'ఆధార్ లేదా మొబైల్ నంబర్ ఉన్న భారతీయ పౌరులందరూ ఉచితంగా పొందవచ్చు.',
      benefits: [
        'Paperless sharing of medical history across village PHCs and district hospitals.',
        'Faster OPD registration via Scan & Share QR code at government hospitals.'
      ],
      benefits_te: [
        'గ్రామ PHC నుండి జిల్లా ఆసుపత్రి వరకు పాత రిపోర్టులు పేపర్ లేకుండానే సులభంగా చూపించవచ్చు.',
        'ప్రభుత్వ ఆసుపత్రులలో QR కోడ్ స్కాన్ ద్వారా త్వరగా OP చీటీ పొందవచ్చు.'
      ],
      url: 'https://abha.abdm.gov.in/',
      applySteps: 'Create online at abha.abdm.gov.in using Aadhaar OTP or at any PHC registration counter.'
    }
  ];

  const FAQS = [
    {
      q: 'How do I book a doctor appointment without standing in a long hospital queue?',
      a: 'Go to the "Book" page, select a doctor, pick an available date and open time slot, enter your contact details, and submit. You will immediately get a Booking Code (e.g. RHC-2026-XXXX) and simulated confirmation alert.'
    },
    {
      q: 'Can two patients book the same doctor and time slot?',
      a: 'No. Our system checks availability in real time and enforces a database uniqueness rule so once a time slot is booked for a doctor and date, it cannot be double-booked unless cancelled.'
    },
    {
      q: 'How does Low-Internet Mode help rural villagers?',
      a: 'Clicking "Low-Internet Mode" at the top switches the website to a lightweight view that disables heavy animations, avoids loading external map tiles, uses compact local SVG icons, and caches directory data locally.'
    },
    {
      q: 'Are the doctors and hospitals listed here real or demo data?',
      a: 'For this hackathon showcase, the regional hospitals, doctors, pharmacies, and health camps are clearly labeled as Demo Sample Data. Emergency numbers (112, 108, 104) and official Government Scheme links (pmjay.gov.in, abha.abdm.gov.in, nhm.gov.in) are real.'
    },
    {
      q: 'Can the AI Healthcare Assistant diagnose my illness?',
      a: 'No. The AI Healthcare Assistant only offers general wellness, prevention, and navigation guidance in English and Telugu. Always consult a qualified doctor or call 112 in an emergency.'
    }
  ];

  window.RHC_I18N = {
    lang: localStorage.getItem('rhc_lang') || 'en',
    TRANSLATIONS,
    AWARENESS_ARTICLES,
    GOVT_SCHEMES,
    FAQS,
    t(key) {
      const dict = TRANSLATIONS[this.lang] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || key;
    },
    setLang(nextLang) {
      this.lang = nextLang === 'te' ? 'te' : 'en';
      localStorage.setItem('rhc_lang', this.lang);
      document.documentElement.lang = this.lang;
      this.applyStaticTranslations();
    },
    applyStaticTranslations() {
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        el.textContent = this.t(key);
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.setAttribute('placeholder', this.t(key));
      });
      const langLabel = document.getElementById('lang-label');
      if (langLabel) {
        langLabel.textContent = this.lang === 'te' ? 'English / తెలుగు' : 'తెలుగు / EN';
      }
    }
  };
})();
