const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('../server/auth');

const DB_PATH = path.join(__dirname, 'rural_healthcare.sqlite');

function formatFutureDate(daysAhead) {
  const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function initDatabase() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);

  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'patient' CHECK(role IN ('patient', 'admin')),
      village TEXT DEFAULT '',
      district TEXT DEFAULT '',
      age INTEGER DEFAULT NULL,
      gender TEXT DEFAULT '',
      blood_group TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hospitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      facility_type TEXT NOT NULL DEFAULT 'Hospital' CHECK(facility_type IN ('Hospital', 'Clinic', 'PHC', 'CHC')),
      address TEXT NOT NULL,
      village_town TEXT NOT NULL,
      district TEXT NOT NULL,
      phone TEXT NOT NULL,
      emergency_phone TEXT DEFAULT '',
      services TEXT NOT NULL,
      operating_hours TEXT NOT NULL,
      has_emergency INTEGER NOT NULL DEFAULT 0,
      has_ambulance INTEGER NOT NULL DEFAULT 0,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialization TEXT NOT NULL,
      qualification TEXT NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 1,
      hospital_id INTEGER NOT NULL,
      hospital_name TEXT NOT NULL,
      languages TEXT NOT NULL DEFAULT 'English, Telugu',
      consultation_days TEXT NOT NULL DEFAULT 'Mon - Sat',
      availability_hours TEXT NOT NULL DEFAULT '09:00 AM - 01:00 PM',
      available_slots TEXT NOT NULL,
      consultation_fee INTEGER NOT NULL DEFAULT 0,
      avatar_url TEXT NOT NULL,
      bio TEXT NOT NULL,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT NOT NULL UNIQUE,
      patient_id INTEGER NULL,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      patient_email TEXT DEFAULT '',
      patient_village TEXT DEFAULT '',
      doctor_id INTEGER NOT NULL,
      hospital_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      reason TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'pending', 'completed', 'cancelled')),
      notification_sent INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_slot
      ON appointments(doctor_id, appointment_date, time_slot)
      WHERE status != 'cancelled';

    CREATE TABLE IF NOT EXISTS pharmacies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      store_type TEXT NOT NULL,
      address TEXT NOT NULL,
      village_town TEXT NOT NULL,
      phone TEXT NOT NULL,
      operating_hours TEXT NOT NULL,
      medicines_available TEXT NOT NULL,
      is_24x7 INTEGER NOT NULL DEFAULT 0,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS health_camps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      title_te TEXT NOT NULL,
      camp_type TEXT NOT NULL,
      location TEXT NOT NULL,
      district TEXT NOT NULL,
      camp_date TEXT NOT NULL,
      timing TEXT NOT NULL,
      organizer TEXT NOT NULL,
      services TEXT NOT NULL,
      registrations_count INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS camp_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      camp_id INTEGER NOT NULL,
      user_id INTEGER NULL,
      patient_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      village TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (camp_id) REFERENCES health_camps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'feedback' CHECK(category IN ('contact', 'feedback', 'complaint')),
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      rating INTEGER DEFAULT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'reviewed', 'resolved')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NULL,
      title TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      message TEXT NOT NULL,
      message_te TEXT DEFAULT '',
      channel TEXT NOT NULL DEFAULT 'in-app' CHECK(channel IN ('in-app', 'sms-sim', 'email-sim')),
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  seedInitialData(db);
  return db;
}

function seedInitialData(db) {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount > 0) return;

  // 1. Seed Demo Users (Admin + Demo Patients)
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role, village, district, age, gender, blood_group, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
  `);

  const adminPass = hashPassword('Admin@123');
  const patientPass = hashPassword('Patient@123');

  insertUser.run(
    'Dr. S. Prabhakar (Admin)',
    'admin@ruralhealth.demo',
    '9848000100',
    adminPass,
    'admin',
    'Medak Town',
    'Medak',
    42,
    'Male',
    'O+',
  );

  const p1 = insertUser.run(
    'Ravi Kumar Goud',
    'ravi.kumar@village.demo',
    '9876543210',
    patientPass,
    'patient',
    'Narsapur',
    'Medak',
    34,
    'Male',
    'B+',
  ).lastInsertRowid;

  const p2 = insertUser.run(
    'Lakshmi Devi',
    'lakshmi.devi@village.demo',
    '9876543211',
    patientPass,
    'patient',
    'Kowdipally',
    'Medak',
    28,
    'Female',
    'O+',
  ).lastInsertRowid;

  const p3 = insertUser.run(
    'Venkatesh Rao',
    'venkatesh.rao@village.demo',
    '9876543212',
    patientPass,
    'patient',
    'Gajwel',
    'Siddipet',
    52,
    'Male',
    'A+',
  ).lastInsertRowid;

  // 2. Seed Demo Hospitals, PHCs, CHCs & Clinics
  const insertHospital = db.prepare(`
    INSERT INTO hospitals (name, facility_type, address, village_town, district, phone, emergency_phone, services, operating_hours, has_emergency, has_ambulance, latitude, longitude, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const h1 = insertHospital.run(
    'Narsapur Primary Health Centre (PHC)',
    'PHC',
    'Main Road, Near Gram Panchayat Office, Narsapur',
    'Narsapur',
    'Medak',
    '08458-221104',
    '108',
    'OPD, Maternal Care, Immunization, Basic Lab Tests, Snakebite First Aid, Free Essential Medicines',
    '08:00 AM - 04:00 PM (24x7 Delivery Ward)',
    1,
    1,
    17.7385,
    78.2825
  ).lastInsertRowid;

  const h2 = insertHospital.run(
    'Siddipet Rural Community Health Centre (CHC)',
    'CHC',
    'Hospital Cross Road, Siddipet Rural',
    'Siddipet',
    'Siddipet',
    '08457-230200',
    '112 / 108',
    '24x7 Emergency, General Medicine, Pediatrics, X-Ray, Blood Bank, Maternity & Newborn Care',
    'Open 24 Hours',
    1,
    1,
    18.1019,
    78.8521
  ).lastInsertRowid;

  const h3 = insertHospital.run(
    'Medak District Area Hospital',
    'Hospital',
    'Station Road, Medak',
    'Medak',
    'Medak',
    '08452-220108',
    '112 / 08452-220999',
    'Emergency Trauma, Cardiology, Orthopedics, Dialysis, Surgery, ICU, PM-JAY Cashless Desk',
    'Open 24 Hours',
    1,
    1,
    18.0466,
    78.2608
  ).lastInsertRowid;

  const h4 = insertHospital.run(
    'Grama Aarogya Maternal & Child Clinic',
    'Clinic',
    'Bus Stand Lane, Gajwel',
    'Gajwel',
    'Siddipet',
    '08454-231445',
    '08454-231445',
    'Antenatal Checkups, Pediatric Vaccination, Nutrition Counseling, Ultrasound Referral',
    '09:00 AM - 06:00 PM (Mon - Sat)',
    0,
    0,
    17.8492,
    78.6815
  ).lastInsertRowid;

  const h5 = insertHospital.run(
    'Vikarabad Rural General Hospital',
    'Hospital',
    'Ananthagiri Road, Vikarabad',
    'Vikarabad',
    'Vikarabad',
    '08416-252333',
    '112 / 108',
    '24x7 Emergency, Ophthalmology, Orthopedics, General Surgery, Aarogyasri Help Desk',
    'Open 24 Hours',
    1,
    1,
    17.3381,
    77.9047
  ).lastInsertRowid;

  const h6 = insertHospital.run(
    'Kowdipally Sub-Center & Rural Clinic',
    'PHC',
    'Temple Street, Kowdipally Village',
    'Kowdipally',
    'Medak',
    '08458-245112',
    '108',
    'Fever & Malaria Screening, ORS & Dehydration Care, BP/Diabetes Check, Asha Support',
    '08:30 AM - 02:30 PM (Mon - Sat)',
    0,
    1,
    17.8554,
    78.1743
  ).lastInsertRowid;

  // 3. Seed Demo Doctors (clearly marked is_demo = 1)
  const insertDoctor = db.prepare(`
    INSERT INTO doctors (name, specialization, qualification, experience_years, hospital_id, hospital_name, languages, consultation_days, availability_hours, available_slots, consultation_fee, avatar_url, bio, is_available, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
  `);

  const d1 = insertDoctor.run(
    'Dr. Anitha Reddy',
    'General Medicine',
    'MBBS, MD (General Medicine)',
    11,
    h1,
    'Narsapur Primary Health Centre (PHC)',
    'Telugu, English, Hindi',
    'Mon - Sat',
    '09:00 AM - 01:00 PM',
    JSON.stringify(['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM']),
    0,
    '/assets/doctors/doc1.svg',
    'Dedicated rural primary care physician focusing on seasonal fevers, hypertension, diabetes management, and preventive village health.'
  ).lastInsertRowid;

  const d2 = insertDoctor.run(
    'Dr. Ramesh Babu',
    'Pediatrics',
    'MBBS, DCH (Pediatrics)',
    9,
    h2,
    'Siddipet Rural Community Health Centre (CHC)',
    'Telugu, English',
    'Mon - Sat',
    '09:30 AM - 02:00 PM',
    JSON.stringify(['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:30 PM', '01:00 PM']),
    0,
    '/assets/doctors/doc2.svg',
    'Child health specialist experienced in rural immunization programs, childhood nutrition, and acute respiratory care.'
  ).lastInsertRowid;

  const d3 = insertDoctor.run(
    'Dr. Padmavathi Devi',
    'Gynecology & Obstetrics',
    'MBBS, MS (OBG)',
    14,
    h4,
    'Grama Aarogya Maternal & Child Clinic',
    'Telugu, English',
    'Mon - Sat',
    '10:00 AM - 04:00 PM',
    JSON.stringify(['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM']),
    150,
    '/assets/doctors/doc3.svg',
    'Senior obstetrician guiding expectant mothers in rural mandals through safe antenatal care, anemia prevention, and institutional deliveries.'
  ).lastInsertRowid;

  const d4 = insertDoctor.run(
    'Dr. Karthikeya Sharma',
    'Cardiology',
    'MBBS, MD, DM (Cardiology)',
    12,
    h3,
    'Medak District Area Hospital',
    'Telugu, English, Hindi',
    'Mon, Wed, Fri, Sat',
    '10:00 AM - 02:00 PM',
    JSON.stringify(['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM']),
    0,
    '/assets/doctors/doc4.svg',
    'Visiting district cardiologist conducting heart screening clinics, ECG evaluation, and PM-JAY cardiac care referrals.'
  ).lastInsertRowid;

  const d5 = insertDoctor.run(
    'Dr. Srinivasulu Naidu',
    'Orthopedics',
    'MBBS, MS (Orthopedics)',
    10,
    h5,
    'Vikarabad Rural General Hospital',
    'Telugu, English',
    'Tue - Sat',
    '09:00 AM - 01:00 PM',
    JSON.stringify(['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:30 AM', '12:00 PM']),
    0,
    '/assets/doctors/doc5.svg',
    'Orthopedic surgeon supporting farm-related injuries, joint pain management, and fracture rehabilitation for rural workers.'
  ).lastInsertRowid;

  const d6 = insertDoctor.run(
    'Dr. Kavitha Kumari',
    'Ophthalmology',
    'MBBS, MS (Ophthalmology)',
    8,
    h5,
    'Vikarabad Rural General Hospital',
    'Telugu, English',
    'Mon - Fri',
    '09:30 AM - 01:30 PM',
    JSON.stringify(['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '12:00 PM', '12:30 PM']),
    0,
    '/assets/doctors/doc6.svg',
    'Eye specialist leading rural cataract screening camps, diabetic retinopathy checks, and school vision programs.'
  ).lastInsertRowid;

  const d7 = insertDoctor.run(
    'Dr. Naveen Chandra',
    'Dermatology',
    'MBBS, DDVL',
    7,
    h2,
    'Siddipet Rural Community Health Centre (CHC)',
    'Telugu, English',
    'Mon, Tue, Thu, Sat',
    '11:00 AM - 03:00 PM',
    JSON.stringify(['11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM', '02:30 PM']),
    100,
    '/assets/doctors/doc2.svg',
    'Treats agricultural skin allergies, fungal infections, water-borne rashes, and chronic skin conditions in rural communities.'
  ).lastInsertRowid;

  const d8 = insertDoctor.run(
    'Dr. Swapna Latha',
    'General Medicine',
    'MBBS, DNB (Family Medicine)',
    6,
    h6,
    'Kowdipally Sub-Center & Rural Clinic',
    'Telugu, English',
    'Mon - Sat',
    '08:30 AM - 01:30 PM',
    JSON.stringify(['08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '11:00 AM', '11:30 AM']),
    0,
    '/assets/doctors/doc1.svg',
    'Community family physician working closely with ASHA and ANM workers on village hygiene, water safety, and chronic disease follow-ups.'
  ).lastInsertRowid;

  // 4. Seed Sample Appointments
  const insertAppt = db.prepare(`
    INSERT INTO appointments (booking_code, patient_id, patient_name, patient_phone, patient_email, patient_village, doctor_id, hospital_id, appointment_date, time_slot, reason, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tomorrow = formatFutureDate(1);
  const inThreeDays = formatFutureDate(3);
  const lastWeek = formatFutureDate(-5);
  const tenDaysAgo = formatFutureDate(-10);

  insertAppt.run('RHC-2026-1001', p1, 'Ravi Kumar Goud', '9876543210', 'ravi.kumar@village.demo', 'Narsapur', d1, h1, tomorrow, '09:30 AM', 'Routine blood pressure & fever checkup', 'confirmed');
  insertAppt.run('RHC-2026-1002', p2, 'Lakshmi Devi', '9876543211', 'lakshmi.devi@village.demo', 'Kowdipally', d3, h4, inThreeDays, '10:30 AM', 'Antenatal monthly checkup', 'confirmed');
  insertAppt.run('RHC-2026-1003', p1, 'Ravi Kumar Goud', '9876543210', 'ravi.kumar@village.demo', 'Narsapur', d4, h3, lastWeek, '10:00 AM', 'Chest discomfort screening', 'completed');
  insertAppt.run('RHC-2026-1004', p3, 'Venkatesh Rao', '9876543212', 'venkatesh.rao@village.demo', 'Gajwel', d5, h5, inThreeDays, '10:00 AM', 'Knee pain follow-up', 'pending');
  insertAppt.run('RHC-2026-1005', p2, 'Lakshmi Devi', '9876543211', 'lakshmi.devi@village.demo', 'Kowdipally', d2, h2, tenDaysAgo, '11:00 AM', 'Child immunization consultation', 'completed');

  // 5. Seed Pharmacies & Jan Aushadhi Kendras
  const insertPharmacy = db.prepare(`
    INSERT INTO pharmacies (name, store_type, address, village_town, phone, operating_hours, medicines_available, is_24x7, latitude, longitude, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  insertPharmacy.run(
    'Pradhan Mantri Bhartiya Jan Aushadhi Kendra - Narsapur',
    'Jan Aushadhi Kendra',
    'Near PHC Main Gate, Narsapur',
    'Narsapur',
    '9848112233',
    '08:00 AM - 09:00 PM',
    'Generic Diabetes, BP, Antibiotics, ORS, Iron/Folic Acid, Paracetamol (up to 80% lower cost)',
    0,
    17.7398,
    78.2840
  );

  insertPharmacy.run(
    'Sri Sai 24x7 Rural Medicals',
    '24x7 Medical Store',
    'Hospital Cross Road, Siddipet',
    'Siddipet',
    '9848223344',
    'Open 24 Hours',
    'Emergency Injections, Insulin, Pediatric Syrups, Nebulizer Kits, First Aid & Surgical Supplies',
    1,
    18.1032,
    78.8535
  );

  insertPharmacy.run(
    'Jan Aushadhi Kendra - Medak Town',
    'Jan Aushadhi Kendra',
    'Opposite Area Hospital, Medak',
    'Medak',
    '9848334455',
    '07:30 AM - 10:00 PM',
    'Cardiac Generics, Vitamin Supplements, Inhalers, Maternal Nutrition Kits, Thyroid Medicines',
    0,
    18.0475,
    78.2621
  );

  insertPharmacy.run(
    'Grama Jeevan Pharmacy',
    'Rural Pharmacy',
    'Panchayat Road, Kowdipally',
    'Kowdipally',
    '9848445566',
    '08:00 AM - 08:30 PM',
    'Fever & Cold Relief, ORS Packets, Antiseptic Creams, Mosquito Repellents, BP Monitors',
    0,
    17.8562,
    78.1755
  );

  // 6. Seed Health Camps
  const insertCamp = db.prepare(`
    INSERT INTO health_camps (title, title_te, camp_type, location, district, camp_date, timing, organizer, services, registrations_count, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  insertCamp.run(
    'Free Mega Eye Screening & Cataract Camp',
    'ఉచిత కంటి పరీక్ష మరియు క్యాటరాక్ట్ శిబిరం',
    'Eye Care',
    'Narsapur ZP High School Grounds, Narsapur',
    'Medak',
    formatFutureDate(2),
    '09:00 AM - 03:00 PM',
    'Vikarabad Rural Hospital & District Blindness Control Society',
    'Free Vision Testing, Reading Glasses Distribution, Cataract Surgery Referral',
    42
  );

  insertCamp.run(
    'Maternal, Child Health & Anemia Awareness Camp',
    'మాతా శిశు ఆరోగ్యం మరియు రక్తహీనత అవగాహన శిబిరం',
    'Maternal & Child',
    'Anganwadi Center-2, Kowdipally',
    'Medak',
    formatFutureDate(5),
    '09:30 AM - 02:00 PM',
    'Narsapur PHC & ICDS Anganwadi Team',
    'Hemoglobin Testing, Iron-Folic Tablets, Antenatal Checkup, Child Growth Tracking',
    28
  );

  insertCamp.run(
    'Mission Indradhanush Rural Vaccination Drive',
    'మిషన్ ఇంద్రధనుష్ గ్రామీణ టీకా కార్యక్రమం',
    'Vaccination',
    'Gajwel Gram Panchayat Hall, Gajwel',
    'Siddipet',
    formatFutureDate(8),
    '08:30 AM - 04:00 PM',
    'Siddipet CHC & National Health Mission',
    'BCG, Polio, DPT, Measles-Rubella, Hepatitis-B & Maternal Tetanus Vaccines',
    64
  );

  insertCamp.run(
    'Diabetes, Hypertension & Heart Checkup Camp',
    'మధుమేహం, రక్తపోటు మరియు గుండె ఆరోగ్య శిబిరం',
    'General Checkup',
    'Siddipet Community Hall, Siddipet',
    'Siddipet',
    formatFutureDate(12),
    '09:00 AM - 02:30 PM',
    'Medak District Area Hospital Cardiology Unit',
    'Free Random Blood Sugar, BP Check, ECG Screening, Diet Counseling',
    51
  );

  // 7. Seed Feedback
  const insertFeedback = db.prepare(`
    INSERT INTO feedback (user_id, name, email, phone, category, subject, message, rating, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFeedback.run(
    p1,
    'Ravi Kumar Goud',
    'ravi.kumar@village.demo',
    '9876543210',
    'feedback',
    'Very helpful Telugu awareness section',
    'My parents could easily read the Telugu articles on clean drinking water and book a PHC slot without standing in queue.',
    5,
    'reviewed'
  );

  insertFeedback.run(
    null,
    'Saritha Devi',
    'saritha@example.demo',
    '9900112233',
    'complaint',
    'Request for evening clinic hours in Kowdipally',
    'Many farm workers return after 5 PM. Please add a 2-hour evening OPD slot twice a week at Kowdipally clinic.',
    4,
    'new'
  );

  // 8. Seed Health Awareness Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, title, title_te, message, message_te, channel, is_read)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `);

  insertNotif.run(
    null,
    'Monsoon Dengue & Malaria Alert',
    'వర్షాకాలం డెంగ్యూ & మలేరియా హెచ్చరిక',
    'Avoid stagnant water around homes and cattle sheds. Visit your nearest PHC immediately if high fever lasts over 24 hours.',
    'ఇళ్ల చుట్టూ నీరు నిల్వ ఉండకుండా చూడండి. 24 గంటలకు పైగా జ్వరం ఉంటే వెంటనే సమీప PHCని సంప్రదించండి.',
    'in-app'
  );

  insertNotif.run(
    null,
    'Free Eye Camp in Narsapur in 2 Days',
    'రెండు రోజుల్లో నర్సాపూర్‌లో ఉచిత కంటి శిబిరం',
    'Bring Aadhaar card for free cataract screening and reading glasses at Narsapur ZP High School.',
    'ఉచిత కంటి పరీక్ష మరియు కళ్లద్దాల కోసం నర్సాపూర్ ZP హైస్కూల్ వద్ద జరిగే శిబిరానికి ఆధార్ కార్డుతో రండి.',
    'in-app'
  );

  insertNotif.run(
    p1,
    'Appointment Confirmed: RHC-2026-1001',
    'అపాయింట్‌మెంట్ నిర్ధారించబడింది: RHC-2026-1001',
    `Reminder: Your consultation with Dr. Anitha Reddy at Narsapur PHC is confirmed for ${tomorrow} at 09:30 AM.`,
    `గుర్తు: నర్సాపూర్ PHCలో డా. అనితా రెడ్డితో మీ అపాయింట్‌మెంట్ ${tomorrow} ఉదయం 09:30 గంటలకు నిర్ధారించబడింది.`,
    'sms-sim'
  );
}

module.exports = {
  initDatabase,
  formatFutureDate
};
