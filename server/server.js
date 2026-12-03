const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const { initDatabase } = require('../database/db');
const { hashPassword, verifyPassword, signToken, getAuthUser } = require('./auth');
const {
  cleanStr,
  isValidEmail,
  isValidPhone,
  isValidDateStr,
  getTodayLocalISO,
  validatePassword
} = require('./validators');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const db = initDatabase();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function setAuthCookie(res, token) {
  const maxAge = 7 * 24 * 60 * 60;
  return `rhc_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

function clearAuthCookie() {
  return 'rhc_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0';
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    const MAX_BYTES = 1024 * 512; // 512KB
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function parseDoctorRow(row) {
  if (!row) return null;
  let slots = [];
  try {
    slots = JSON.parse(row.available_slots || '[]');
  } catch {
    slots = [];
  }
  return {
    ...row,
    available_slots: Array.isArray(slots) ? slots : [],
    is_available: Boolean(row.is_available),
    is_demo: Boolean(row.is_demo)
  };
}

function requireAuth(req, res) {
  const user = getAuthUser(req, db);
  if (!user) {
    sendJson(res, 401, { error: 'Authentication required. Please log in.' });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    sendJson(res, 403, { error: 'Admin access required.' });
    return null;
  }
  return user;
}

function generateBookingCode() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  const rand = crypto.randomBytes(1).toString('hex').toUpperCase();
  return `RHC-${year}-${suffix}${rand}`;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method.toUpperCase();

  // Healthcheck
  if (method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', service: 'Rural Healthcare Connect' });
  }

  // ---------- AUTHENTICATION ----------
  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await readJsonBody(req);
    const name = cleanStr(body.name, 120);
    const email = cleanStr(body.email, 160).toLowerCase();
    const phone = cleanStr(body.phone, 20);
    const password = String(body.password || '');
    const village = cleanStr(body.village, 120);
    const district = cleanStr(body.district, 120);
    const age = body.age ? Number(body.age) : null;
    const gender = cleanStr(body.gender, 20);
    const blood_group = cleanStr(body.blood_group, 10);

    if (name.length < 2) return sendJson(res, 400, { error: 'Full name must be at least 2 characters.' });
    if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    if (!isValidPhone(phone)) return sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
    const passErr = validatePassword(password);
    if (passErr) return sendJson(res, 400, { error: passErr });

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return sendJson(res, 409, { error: 'An account with this email already exists.' });
    }

    const passwordHash = hashPassword(password);
    const info = db
      .prepare(
        `INSERT INTO users (name, email, phone, password_hash, role, village, district, age, gender, blood_group, status)
         VALUES (?, ?, ?, ?, 'patient', ?, ?, ?, ?, ?, 'active')`
      )
      .run(name, email, phone, passwordHash, village, district, Number.isFinite(age) ? age : null, gender, blood_group);

    const user = db
      .prepare(
        'SELECT id, name, email, phone, role, village, district, age, gender, blood_group, status, created_at FROM users WHERE id = ?'
      )
      .get(info.lastInsertRowid);

    const token = signToken(user);
    return sendJson(res, 201, { user, token }, { 'Set-Cookie': setAuthCookie(res, token) });
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    const email = cleanStr(body.email, 160).toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email and password are required.' });
    }

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !verifyPassword(password, row.password_hash)) {
      return sendJson(res, 401, { error: 'Invalid email or password.' });
    }
    if (row.status !== 'active') {
      return sendJson(res, 403, { error: 'This account is currently inactive. Contact admin support.' });
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      village: row.village,
      district: row.district,
      age: row.age,
      gender: row.gender,
      blood_group: row.blood_group,
      status: row.status,
      created_at: row.created_at
    };
    const token = signToken(user);
    return sendJson(res, 200, { user, token }, { 'Set-Cookie': setAuthCookie(res, token) });
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearAuthCookie() });
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    const user = getAuthUser(req, db);
    return sendJson(res, 200, { user: user || null });
  }

  if (method === 'PUT' && pathname === '/api/auth/profile') {
    const user = requireAuth(req, res);
    if (!user) return;
    const body = await readJsonBody(req);
    const name = cleanStr(body.name || user.name, 120);
    const phone = cleanStr(body.phone || user.phone, 20);
    const village = cleanStr(body.village !== undefined ? body.village : user.village, 120);
    const district = cleanStr(body.district !== undefined ? body.district : user.district, 120);
    const age = body.age !== undefined && body.age !== '' ? Number(body.age) : user.age;
    const gender = cleanStr(body.gender !== undefined ? body.gender : user.gender, 20);
    const blood_group = cleanStr(body.blood_group !== undefined ? body.blood_group : user.blood_group, 10);

    if (name.length < 2) return sendJson(res, 400, { error: 'Name must be at least 2 characters.' });
    if (!isValidPhone(phone)) return sendJson(res, 400, { error: 'Please enter a valid 10-digit phone number.' });

    db.prepare(
      `UPDATE users SET name = ?, phone = ?, village = ?, district = ?, age = ?, gender = ?, blood_group = ? WHERE id = ?`
    ).run(name, phone, village, district, Number.isFinite(age) ? age : null, gender, blood_group, user.id);

    const updated = db
      .prepare(
        'SELECT id, name, email, phone, role, village, district, age, gender, blood_group, status, created_at FROM users WHERE id = ?'
      )
      .get(user.id);
    return sendJson(res, 200, { user: updated });
  }

  // ---------- PUBLIC SUMMARY & DIRECTORIES ----------
  if (method === 'GET' && pathname === '/api/stats/summary') {
    const hospitalsCount = db.prepare('SELECT COUNT(*) AS c FROM hospitals').get().c;
    const doctorsCount = db.prepare('SELECT COUNT(*) AS c FROM doctors').get().c;
    const patientsCount = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'patient'").get().c;
    const appointmentsCount = db.prepare('SELECT COUNT(*) AS c FROM appointments').get().c;
    const pharmaciesCount = db.prepare('SELECT COUNT(*) AS c FROM pharmacies').get().c;
    const campsCount = db.prepare('SELECT COUNT(*) AS c FROM health_camps').get().c;
    const districtsCount = db.prepare('SELECT COUNT(DISTINCT district) AS c FROM hospitals').get().c;

    const bySpecialization = db
      .prepare(
        `SELECT d.specialization AS label, COUNT(a.id) AS count
         FROM doctors d
         LEFT JOIN appointments a ON a.doctor_id = d.id AND a.status != 'cancelled'
         GROUP BY d.specialization
         ORDER BY count DESC`
      )
      .all();

    const byFacilityType = db
      .prepare('SELECT facility_type AS label, COUNT(*) AS count FROM hospitals GROUP BY facility_type')
      .all();

    return sendJson(res, 200, {
      totals: {
        hospitals: hospitalsCount,
        doctors: doctorsCount,
        patients: patientsCount,
        appointments: appointmentsCount,
        pharmacies: pharmaciesCount,
        camps: campsCount,
        districts: districtsCount
      },
      bySpecialization,
      byFacilityType
    });
  }

  if (method === 'GET' && pathname === '/api/hospitals') {
    const q = cleanStr(urlObj.searchParams.get('q'), 100).toLowerCase();
    const type = cleanStr(urlObj.searchParams.get('type'), 40);
    const district = cleanStr(urlObj.searchParams.get('district'), 80);
    const emergency = urlObj.searchParams.get('emergency');

    let rows = db.prepare('SELECT * FROM hospitals ORDER BY has_emergency DESC, id ASC').all();
    if (q) {
      rows = rows.filter((h) =>
        `${h.name} ${h.village_town} ${h.district} ${h.address} ${h.services}`.toLowerCase().includes(q)
      );
    }
    if (type && type !== 'All') {
      rows = rows.filter((h) => h.facility_type === type);
    }
    if (district && district !== 'All') {
      rows = rows.filter((h) => h.district.toLowerCase() === district.toLowerCase());
    }
    if (emergency === '1' || emergency === 'true') {
      rows = rows.filter((h) => h.has_emergency === 1);
    }
    return sendJson(res, 200, {
      hospitals: rows.map((h) => ({
        ...h,
        has_emergency: Boolean(h.has_emergency),
        has_ambulance: Boolean(h.has_ambulance),
        is_demo: Boolean(h.is_demo)
      }))
    });
  }

  if (method === 'GET' && pathname === '/api/doctors') {
    const q = cleanStr(urlObj.searchParams.get('q'), 100).toLowerCase();
    const specialization = cleanStr(urlObj.searchParams.get('specialization'), 80);
    const hospitalId = urlObj.searchParams.get('hospital_id');
    const availableOnly = urlObj.searchParams.get('available');

    let rows = db.prepare('SELECT * FROM doctors ORDER BY is_available DESC, id ASC').all();
    if (q) {
      rows = rows.filter((d) =>
        `${d.name} ${d.specialization} ${d.hospital_name} ${d.qualification}`.toLowerCase().includes(q)
      );
    }
    if (specialization && specialization !== 'All') {
      rows = rows.filter((d) => d.specialization.toLowerCase() === specialization.toLowerCase());
    }
    if (hospitalId) {
      rows = rows.filter((d) => String(d.hospital_id) === String(hospitalId));
    }
    if (availableOnly === '1' || availableOnly === 'true') {
      rows = rows.filter((d) => d.is_available === 1);
    }
    return sendJson(res, 200, { doctors: rows.map(parseDoctorRow) });
  }

  const docMatch = pathname.match(/^\/api\/doctors\/(\d+)$/);
  if (method === 'GET' && docMatch) {
    const doc = db.prepare('SELECT * FROM doctors WHERE id = ?').get(Number(docMatch[1]));
    if (!doc) return sendJson(res, 404, { error: 'Doctor not found.' });
    const hospital = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(doc.hospital_id);
    return sendJson(res, 200, { doctor: parseDoctorRow(doc), hospital });
  }

  if (method === 'GET' && pathname === '/api/pharmacies') {
    const q = cleanStr(urlObj.searchParams.get('q'), 100).toLowerCase();
    const type = cleanStr(urlObj.searchParams.get('type'), 60);
    const only24x7 = urlObj.searchParams.get('only24x7');
    let rows = db.prepare('SELECT * FROM pharmacies ORDER BY is_24x7 DESC, id ASC').all();
    if (q) {
      rows = rows.filter((p) =>
        `${p.name} ${p.village_town} ${p.address} ${p.medicines_available}`.toLowerCase().includes(q)
      );
    }
    if (type && type !== 'All') {
      rows = rows.filter((p) => p.store_type === type);
    }
    if (only24x7 === '1' || only24x7 === 'true') {
      rows = rows.filter((p) => p.is_24x7 === 1);
    }
    return sendJson(res, 200, {
      pharmacies: rows.map((p) => ({ ...p, is_24x7: Boolean(p.is_24x7), is_demo: Boolean(p.is_demo) }))
    });
  }

  if (method === 'GET' && pathname === '/api/camps') {
    const rows = db.prepare('SELECT * FROM health_camps ORDER BY camp_date ASC').all();
    return sendJson(res, 200, { camps: rows.map((c) => ({ ...c, is_demo: Boolean(c.is_demo) })) });
  }

  const campRegMatch = pathname.match(/^\/api\/camps\/(\d+)\/register$/);
  if (method === 'POST' && campRegMatch) {
    const campId = Number(campRegMatch[1]);
    const camp = db.prepare('SELECT * FROM health_camps WHERE id = ?').get(campId);
    if (!camp) return sendJson(res, 404, { error: 'Health camp not found.' });

    const body = await readJsonBody(req);
    const authUser = getAuthUser(req, db);
    const patient_name = cleanStr(body.patient_name || (authUser && authUser.name), 140);
    const phone = cleanStr(body.phone || (authUser && authUser.phone), 20);
    const village = cleanStr(body.village || (authUser && authUser.village), 120);

    if (patient_name.length < 2) return sendJson(res, 400, { error: 'Please enter your name.' });
    if (!isValidPhone(phone)) return sendJson(res, 400, { error: 'Please enter a valid 10-digit phone number.' });
    if (!village) return sendJson(res, 400, { error: 'Please enter your village name.' });

    db.prepare(
      'INSERT INTO camp_registrations (camp_id, user_id, patient_name, phone, village) VALUES (?, ?, ?, ?, ?)'
    ).run(campId, authUser ? authUser.id : null, patient_name, phone, village);
    db.prepare('UPDATE health_camps SET registrations_count = registrations_count + 1 WHERE id = ?').run(campId);

    if (authUser) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, title_te, message, message_te, channel)
         VALUES (?, ?, ?, ?, ?, 'in-app')`
      ).run(
        authUser.id,
        `Camp Registration: ${camp.title}`,
        `శిబిరం నమోదు: ${camp.title_te}`,
        `You are registered for ${camp.title} on ${camp.camp_date} at ${camp.location}.`,
        `${camp.camp_date} తేదీన ${camp.location} వద్ద జరిగే ${camp.title_te} శిబిరానికి మీ పేరు నమోదు చేయబడింది.`
      );
    }

    const updatedCamp = db.prepare('SELECT * FROM health_camps WHERE id = ?').get(campId);
    return sendJson(res, 201, {
      message: 'Successfully registered for the healthcare camp!',
      camp: updatedCamp
    });
  }

  // ---------- APPOINTMENTS ----------
  if (method === 'GET' && pathname === '/api/appointments/slots') {
    const doctorId = Number(urlObj.searchParams.get('doctor_id'));
    const date = cleanStr(urlObj.searchParams.get('date'), 20);
    if (!doctorId || !isValidDateStr(date)) {
      return sendJson(res, 400, { error: 'Valid doctor_id and date (YYYY-MM-DD) are required.' });
    }
    const doc = db.prepare('SELECT * FROM doctors WHERE id = ?').get(doctorId);
    if (!doc) return sendJson(res, 404, { error: 'Doctor not found.' });

    const parsed = parseDoctorRow(doc);
    const booked = db
      .prepare(
        `SELECT time_slot FROM appointments
         WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'`
      )
      .all(doctorId, date)
      .map((r) => r.time_slot);

    return sendJson(res, 200, {
      doctor_id: doctorId,
      date,
      is_available: parsed.is_available,
      all_slots: parsed.available_slots,
      booked_slots: booked,
      open_slots: parsed.is_available ? parsed.available_slots.filter((s) => !booked.includes(s)) : []
    });
  }

  if (method === 'POST' && pathname === '/api/appointments') {
    const body = await readJsonBody(req);
    const authUser = getAuthUser(req, db);

    const doctor_id = Number(body.doctor_id);
    const appointment_date = cleanStr(body.appointment_date, 20);
    const time_slot = cleanStr(body.time_slot, 30);
    const patient_name = cleanStr(body.patient_name || (authUser && authUser.name), 140);
    const patient_phone = cleanStr(body.patient_phone || (authUser && authUser.phone), 20);
    const patient_email = cleanStr(body.patient_email || (authUser && authUser.email), 160);
    const patient_village = cleanStr(body.patient_village || (authUser && authUser.village), 120);
    const reason = cleanStr(body.reason, 255);

    if (!doctor_id) return sendJson(res, 400, { error: 'Please select a doctor.' });
    if (!isValidDateStr(appointment_date)) return sendJson(res, 400, { error: 'Please choose a valid appointment date.' });
    if (appointment_date < getTodayLocalISO()) {
      return sendJson(res, 400, { error: 'Appointment date cannot be in the past.' });
    }
    if (!time_slot) return sendJson(res, 400, { error: 'Please select a consultation time slot.' });
    if (patient_name.length < 2) return sendJson(res, 400, { error: 'Patient full name is required.' });
    if (!isValidPhone(patient_phone)) return sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
    if (patient_email && !isValidEmail(patient_email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }

    const docRow = db.prepare('SELECT * FROM doctors WHERE id = ?').get(doctor_id);
    if (!docRow) return sendJson(res, 404, { error: 'Selected doctor was not found.' });
    const doctor = parseDoctorRow(docRow);
    if (!doctor.is_available) {
      return sendJson(res, 409, { error: 'This doctor is currently unavailable for new bookings.' });
    }
    if (!doctor.available_slots.includes(time_slot)) {
      return sendJson(res, 400, { error: 'Selected time slot is not part of this doctor’s consultation schedule.' });
    }

    // Check duplicate booking cleanly before insert (unique index also enforces atomically)
    const duplicate = db
      .prepare(
        `SELECT id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND time_slot = ? AND status != 'cancelled'`
      )
      .get(doctor_id, appointment_date, time_slot);
    if (duplicate) {
      return sendJson(res, 409, {
        error: 'This doctor and time slot is already booked. Please choose another available slot.'
      });
    }

    const booking_code = generateBookingCode();
    try {
      const info = db
        .prepare(
          `INSERT INTO appointments (
            booking_code, patient_id, patient_name, patient_phone, patient_email,
            patient_village, doctor_id, hospital_id, appointment_date, time_slot, reason, status, notification_sent
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 1)`
        )
        .run(
          booking_code,
          authUser ? authUser.id : null,
          patient_name,
          patient_phone,
          patient_email,
          patient_village,
          doctor.id,
          doctor.hospital_id,
          appointment_date,
          time_slot,
          reason
        );

      if (authUser) {
        db.prepare(
          `INSERT INTO notifications (user_id, title, title_te, message, message_te, channel)
           VALUES (?, ?, ?, ?, ?, 'sms-sim')`
        ).run(
          authUser.id,
          `Appointment Confirmed (${booking_code})`,
          `అపాయింట్‌మెంట్ నిర్ధారించబడింది (${booking_code})`,
          `Simulated SMS/Email sent to ${patient_phone}: ${doctor.name} at ${doctor.hospital_name} on ${appointment_date} at ${time_slot}.`,
          `${patient_phone} కు SMS/ఇమెయిల్ పంపబడింది: ${doctor.hospital_name}లో ${doctor.name} గారితో ${appointment_date}న ${time_slot} కు అపాయింట్‌మెంట్ నిర్ధారించబడింది.`
        );
      }

      const created = db
        .prepare(
          `SELECT a.*, d.name AS doctor_name, d.specialization, d.qualification, h.name AS hospital_name, h.address AS hospital_address, h.phone AS hospital_phone
           FROM appointments a
           JOIN doctors d ON a.doctor_id = d.id
           JOIN hospitals h ON a.hospital_id = h.id
           WHERE a.id = ?`
        )
        .get(info.lastInsertRowid);

      return sendJson(res, 201, {
        appointment: created,
        notification_info: `Simulated SMS & Email confirmation queued for ${patient_phone}${patient_email ? ' / ' + patient_email : ''}.`
      });
    } catch (err) {
      if (String(err.message).includes('UNIQUE')) {
        return sendJson(res, 409, {
          error: 'This slot was just booked by another patient. Please pick another time.'
        });
      }
      throw err;
    }
  }

  if (method === 'GET' && pathname === '/api/appointments/my') {
    const authUser = getAuthUser(req, db);
    const bookingCode = cleanStr(urlObj.searchParams.get('booking_code'), 30).toUpperCase();
    const phone = cleanStr(urlObj.searchParams.get('phone'), 20);

    if (authUser) {
      const rows = db
        .prepare(
          `SELECT a.*, d.name AS doctor_name, d.specialization, d.qualification, h.name AS hospital_name, h.address AS hospital_address, h.phone AS hospital_phone
           FROM appointments a
           JOIN doctors d ON a.doctor_id = d.id
           JOIN hospitals h ON a.hospital_id = h.id
           WHERE a.patient_id = ?
           ORDER BY a.appointment_date DESC, a.id DESC`
        )
        .all(authUser.id);
      return sendJson(res, 200, { appointments: rows });
    }

    if (bookingCode && phone) {
      const rows = db
        .prepare(
          `SELECT a.*, d.name AS doctor_name, d.specialization, d.qualification, h.name AS hospital_name, h.address AS hospital_address, h.phone AS hospital_phone
           FROM appointments a
           JOIN doctors d ON a.doctor_id = d.id
           JOIN hospitals h ON a.hospital_id = h.id
           WHERE UPPER(a.booking_code) = ? AND a.patient_phone = ?
           ORDER BY a.id DESC`
        )
        .all(bookingCode, phone);
      return sendJson(res, 200, { appointments: rows });
    }

    return sendJson(res, 401, {
      error: 'Please log in or provide both booking code and mobile number to look up your appointment.'
    });
  }

  const cancelMatch = pathname.match(/^\/api\/appointments\/(\d+)\/cancel$/);
  if (method === 'PATCH' && cancelMatch) {
    const apptId = Number(cancelMatch[1]);
    const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(apptId);
    if (!appt) return sendJson(res, 404, { error: 'Appointment not found.' });

    const authUser = getAuthUser(req, db);
    const body = await readJsonBody(req);
    const bookingCode = cleanStr(body.booking_code, 30).toUpperCase();
    const phone = cleanStr(body.phone, 20);

    const isOwner = authUser && appt.patient_id === authUser.id;
    const isAdmin = authUser && authUser.role === 'admin';
    const isGuestVerified =
      bookingCode && phone && appt.booking_code.toUpperCase() === bookingCode && appt.patient_phone === phone;

    if (!isOwner && !isAdmin && !isGuestVerified) {
      return sendJson(res, 403, { error: 'You are not authorized to cancel this appointment.' });
    }
    if (appt.status === 'cancelled') {
      return sendJson(res, 400, { error: 'This appointment is already cancelled.' });
    }
    if (appt.status === 'completed') {
      return sendJson(res, 400, { error: 'Completed appointments cannot be cancelled.' });
    }

    db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(apptId);
    if (appt.patient_id) {
      db.prepare(
        `INSERT INTO notifications (user_id, title, title_te, message, message_te, channel)
         VALUES (?, ?, ?, ?, ?, 'in-app')`
      ).run(
        appt.patient_id,
        `Appointment Cancelled (${appt.booking_code})`,
        `అపాయింట్‌మెంట్ రద్దు చేయబడింది (${appt.booking_code})`,
        `Your appointment on ${appt.appointment_date} (${appt.time_slot}) has been cancelled. The slot is now open.`,
        `${appt.appointment_date} (${appt.time_slot}) నాటి మీ అపాయింట్‌మెంట్ రద్దు చేయబడింది.`
      );
    }
    return sendJson(res, 200, { message: 'Appointment cancelled successfully.', id: apptId, status: 'cancelled' });
  }

  // ---------- NOTIFICATIONS & FEEDBACK ----------
  if (method === 'GET' && pathname === '/api/notifications') {
    const authUser = getAuthUser(req, db);
    const rows = authUser
      ? db
          .prepare('SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY id DESC LIMIT 25')
          .all(authUser.id)
      : db.prepare('SELECT * FROM notifications WHERE user_id IS NULL ORDER BY id DESC LIMIT 20').all();
    return sendJson(res, 200, { notifications: rows });
  }

  const notifReadMatch = pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
  if (method === 'POST' && notifReadMatch) {
    const id = Number(notifReadMatch[1]);
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id);
    return sendJson(res, 200, { ok: true });
  }

  if (method === 'POST' && pathname === '/api/feedback') {
    const body = await readJsonBody(req);
    const authUser = getAuthUser(req, db);
    const name = cleanStr(body.name || (authUser && authUser.name), 140);
    const email = cleanStr(body.email || (authUser && authUser.email), 160);
    const phone = cleanStr(body.phone || (authUser && authUser.phone), 20);
    const category = ['contact', 'feedback', 'complaint'].includes(body.category) ? body.category : 'feedback';
    const subject = cleanStr(body.subject, 180);
    const message = cleanStr(body.message, 2000);
    const rating = body.rating ? Math.min(5, Math.max(1, Number(body.rating))) : null;

    if (name.length < 2) return sendJson(res, 400, { error: 'Please enter your name.' });
    if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    if (subject.length < 3) return sendJson(res, 400, { error: 'Please provide a brief subject.' });
    if (message.length < 5) return sendJson(res, 400, { error: 'Please enter your message or feedback.' });

    const info = db
      .prepare(
        `INSERT INTO feedback (user_id, name, email, phone, category, subject, message, rating, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')`
      )
      .run(authUser ? authUser.id : null, name, email, phone, category, subject, message, rating);

    return sendJson(res, 201, {
      id: info.lastInsertRowid,
      message: 'Thank you! Your message has been submitted to the Rural Healthcare Connect team.'
    });
  }

  // ---------- ADMIN DASHBOARD ROUTES ----------
  if (method === 'GET' && pathname === '/api/admin/overview') {
    const admin = requireAdmin(req, res);
    if (!admin) return;

    const totalPatients = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'patient'").get().c;
    const totalDoctors = db.prepare('SELECT COUNT(*) AS c FROM doctors').get().c;
    const totalHospitals = db.prepare('SELECT COUNT(*) AS c FROM hospitals').get().c;
    const totalAppointments = db.prepare('SELECT COUNT(*) AS c FROM appointments').get().c;
    const totalFeedback = db.prepare('SELECT COUNT(*) AS c FROM feedback').get().c;
    const openFeedback = db.prepare("SELECT COUNT(*) AS c FROM feedback WHERE status = 'new'").get().c;

    const statusBreakdown = db
      .prepare('SELECT status AS label, COUNT(*) AS count FROM appointments GROUP BY status')
      .all();

    const specBreakdown = db
      .prepare(
        `SELECT d.specialization AS label, COUNT(a.id) AS count
         FROM doctors d
         LEFT JOIN appointments a ON a.doctor_id = d.id
         GROUP BY d.specialization
         ORDER BY count DESC`
      )
      .all();

    const facilityBreakdown = db
      .prepare('SELECT facility_type AS label, COUNT(*) AS count FROM hospitals GROUP BY facility_type')
      .all();

    const dailyTrend = db
      .prepare(
        `SELECT appointment_date AS label, COUNT(*) AS count
         FROM appointments
         GROUP BY appointment_date
         ORDER BY appointment_date ASC
         LIMIT 12`
      )
      .all();

    return sendJson(res, 200, {
      totals: {
        patients: totalPatients,
        doctors: totalDoctors,
        hospitals: totalHospitals,
        appointments: totalAppointments,
        feedback: totalFeedback,
        openFeedback
      },
      charts: {
        statusBreakdown,
        specBreakdown,
        facilityBreakdown,
        dailyTrend
      }
    });
  }

  if (method === 'GET' && pathname === '/api/admin/patients') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const patients = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.village, u.district, u.age, u.gender, u.blood_group, u.status, u.created_at,
                COUNT(a.id) AS appointment_count
         FROM users u
         LEFT JOIN appointments a ON a.patient_id = u.id
         WHERE u.role = 'patient'
         GROUP BY u.id
         ORDER BY u.id DESC`
      )
      .all();
    return sendJson(res, 200, { patients });
  }

  const adminPatientMatch = pathname.match(/^\/api\/admin\/patients\/(\d+)$/);
  if (method === 'PATCH' && adminPatientMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const patientId = Number(adminPatientMatch[1]);
    const body = await readJsonBody(req);
    const status = body.status === 'inactive' ? 'inactive' : 'active';
    const row = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'patient'").get(patientId);
    if (!row) return sendJson(res, 404, { error: 'Patient not found.' });
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, patientId);
    return sendJson(res, 200, { id: patientId, status });
  }

  if (method === 'POST' && pathname === '/api/admin/doctors') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const body = await readJsonBody(req);
    const name = cleanStr(body.name, 140);
    const specialization = cleanStr(body.specialization, 100);
    const qualification = cleanStr(body.qualification, 160);
    const experience_years = Math.max(0, Number(body.experience_years || 1));
    const hospital_id = Number(body.hospital_id);
    const languages = cleanStr(body.languages || 'Telugu, English', 120);
    const consultation_days = cleanStr(body.consultation_days || 'Mon - Sat', 120);
    const availability_hours = cleanStr(body.availability_hours || '09:00 AM - 01:00 PM', 100);
    const slotsRaw = Array.isArray(body.available_slots)
      ? body.available_slots
      : String(body.available_slots || '09:00 AM, 10:00 AM, 11:00 AM, 12:00 PM')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const consultation_fee = Math.max(0, Number(body.consultation_fee || 0));
    const bio = cleanStr(body.bio || 'Rural healthcare specialist dedicated to community care.', 500);

    if (!name || !specialization || !qualification || !hospital_id) {
      return sendJson(res, 400, { error: 'Doctor name, specialization, qualification, and hospital are required.' });
    }
    const hospital = db.prepare('SELECT id, name FROM hospitals WHERE id = ?').get(hospital_id);
    if (!hospital) return sendJson(res, 400, { error: 'Selected hospital does not exist.' });

    const avatarList = ['/assets/doctors/doc1.svg', '/assets/doctors/doc2.svg', '/assets/doctors/doc3.svg', '/assets/doctors/doc4.svg'];
    const avatar_url = cleanStr(body.avatar_url, 255) || avatarList[Math.floor(Math.random() * avatarList.length)];

    const info = db
      .prepare(
        `INSERT INTO doctors (name, specialization, qualification, experience_years, hospital_id, hospital_name, languages, consultation_days, availability_hours, available_slots, consultation_fee, avatar_url, bio, is_available, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0)`
      )
      .run(
        name,
        specialization,
        qualification,
        experience_years,
        hospital.id,
        hospital.name,
        languages,
        consultation_days,
        availability_hours,
        JSON.stringify(slotsRaw),
        consultation_fee,
        avatar_url,
        bio
      );

    const created = db.prepare('SELECT * FROM doctors WHERE id = ?').get(info.lastInsertRowid);
    return sendJson(res, 201, { doctor: parseDoctorRow(created) });
  }

  const adminDocMatch = pathname.match(/^\/api\/admin\/doctors\/(\d+)$/);
  if (method === 'PUT' && adminDocMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const docId = Number(adminDocMatch[1]);
    const existing = db.prepare('SELECT * FROM doctors WHERE id = ?').get(docId);
    if (!existing) return sendJson(res, 404, { error: 'Doctor not found.' });

    const body = await readJsonBody(req);
    const name = cleanStr(body.name || existing.name, 140);
    const specialization = cleanStr(body.specialization || existing.specialization, 100);
    const qualification = cleanStr(body.qualification || existing.qualification, 160);
    const experience_years =
      body.experience_years !== undefined ? Math.max(0, Number(body.experience_years)) : existing.experience_years;
    const hospital_id = body.hospital_id ? Number(body.hospital_id) : existing.hospital_id;
    const hospital = db.prepare('SELECT id, name FROM hospitals WHERE id = ?').get(hospital_id);
    const hospital_name = hospital ? hospital.name : existing.hospital_name;
    const availability_hours = cleanStr(body.availability_hours || existing.availability_hours, 100);
    const is_available = body.is_available !== undefined ? (body.is_available ? 1 : 0) : existing.is_available;
    const consultation_fee =
      body.consultation_fee !== undefined ? Math.max(0, Number(body.consultation_fee)) : existing.consultation_fee;

    db.prepare(
      `UPDATE doctors SET name = ?, specialization = ?, qualification = ?, experience_years = ?, hospital_id = ?, hospital_name = ?, availability_hours = ?, consultation_fee = ?, is_available = ? WHERE id = ?`
    ).run(
      name,
      specialization,
      qualification,
      experience_years,
      hospital_id,
      hospital_name,
      availability_hours,
      consultation_fee,
      is_available,
      docId
    );
    const updated = db.prepare('SELECT * FROM doctors WHERE id = ?').get(docId);
    return sendJson(res, 200, { doctor: parseDoctorRow(updated) });
  }

  if (method === 'DELETE' && adminDocMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const docId = Number(adminDocMatch[1]);
    const existing = db.prepare('SELECT id FROM doctors WHERE id = ?').get(docId);
    if (!existing) return sendJson(res, 404, { error: 'Doctor not found.' });
    db.prepare('DELETE FROM doctors WHERE id = ?').run(docId);
    return sendJson(res, 200, { deleted: true, id: docId });
  }

  if (method === 'POST' && pathname === '/api/admin/hospitals') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const body = await readJsonBody(req);
    const name = cleanStr(body.name, 180);
    const facility_type = ['Hospital', 'Clinic', 'PHC', 'CHC'].includes(body.facility_type)
      ? body.facility_type
      : 'Hospital';
    const address = cleanStr(body.address, 255);
    const village_town = cleanStr(body.village_town, 120);
    const district = cleanStr(body.district, 120);
    const phone = cleanStr(body.phone, 30);
    const emergency_phone = cleanStr(body.emergency_phone || phone, 30);
    const services = cleanStr(body.services || 'General OPD, First Aid', 400);
    const operating_hours = cleanStr(body.operating_hours || '09:00 AM - 05:00 PM', 120);
    const has_emergency = body.has_emergency ? 1 : 0;
    const has_ambulance = body.has_ambulance ? 1 : 0;
    const latitude = Number.isFinite(Number(body.latitude)) ? Number(body.latitude) : 17.85;
    const longitude = Number.isFinite(Number(body.longitude)) ? Number(body.longitude) : 78.35;

    if (!name || !address || !village_town || !district || !phone) {
      return sendJson(res, 400, { error: 'Hospital name, address, village/town, district, and phone are required.' });
    }

    const info = db
      .prepare(
        `INSERT INTO hospitals (name, facility_type, address, village_town, district, phone, emergency_phone, services, operating_hours, has_emergency, has_ambulance, latitude, longitude, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        name,
        facility_type,
        address,
        village_town,
        district,
        phone,
        emergency_phone,
        services,
        operating_hours,
        has_emergency,
        has_ambulance,
        latitude,
        longitude
      );
    const created = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(info.lastInsertRowid);
    return sendJson(res, 201, { hospital: created });
  }

  const adminHospMatch = pathname.match(/^\/api\/admin\/hospitals\/(\d+)$/);
  if (method === 'PUT' && adminHospMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const id = Number(adminHospMatch[1]);
    const existing = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(id);
    if (!existing) return sendJson(res, 404, { error: 'Hospital not found.' });
    const body = await readJsonBody(req);
    db.prepare(
      `UPDATE hospitals SET name = ?, facility_type = ?, address = ?, village_town = ?, district = ?, phone = ?, services = ?, operating_hours = ?, has_emergency = ?, has_ambulance = ? WHERE id = ?`
    ).run(
      cleanStr(body.name || existing.name, 180),
      ['Hospital', 'Clinic', 'PHC', 'CHC'].includes(body.facility_type) ? body.facility_type : existing.facility_type,
      cleanStr(body.address || existing.address, 255),
      cleanStr(body.village_town || existing.village_town, 120),
      cleanStr(body.district || existing.district, 120),
      cleanStr(body.phone || existing.phone, 30),
      cleanStr(body.services || existing.services, 400),
      cleanStr(body.operating_hours || existing.operating_hours, 120),
      body.has_emergency !== undefined ? (body.has_emergency ? 1 : 0) : existing.has_emergency,
      body.has_ambulance !== undefined ? (body.has_ambulance ? 1 : 0) : existing.has_ambulance,
      id
    );
    return sendJson(res, 200, { hospital: db.prepare('SELECT * FROM hospitals WHERE id = ?').get(id) });
  }

  if (method === 'DELETE' && adminHospMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const id = Number(adminHospMatch[1]);
    const existing = db.prepare('SELECT id FROM hospitals WHERE id = ?').get(id);
    if (!existing) return sendJson(res, 404, { error: 'Hospital not found.' });
    db.prepare('DELETE FROM hospitals WHERE id = ?').run(id);
    return sendJson(res, 200, { deleted: true, id });
  }

  if (method === 'GET' && pathname === '/api/admin/appointments') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const rows = db
      .prepare(
        `SELECT a.*, d.name AS doctor_name, d.specialization, h.name AS hospital_name
         FROM appointments a
         JOIN doctors d ON a.doctor_id = d.id
         JOIN hospitals h ON a.hospital_id = h.id
         ORDER BY a.appointment_date DESC, a.id DESC`
      )
      .all();
    return sendJson(res, 200, { appointments: rows });
  }

  const adminApptMatch = pathname.match(/^\/api\/admin\/appointments\/(\d+)$/);
  if (method === 'PATCH' && adminApptMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const id = Number(adminApptMatch[1]);
    const body = await readJsonBody(req);
    const status = body.status;
    if (!['confirmed', 'pending', 'completed', 'cancelled'].includes(status)) {
      return sendJson(res, 400, { error: 'Invalid appointment status.' });
    }
    const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    if (!existing) return sendJson(res, 404, { error: 'Appointment not found.' });
    db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
    return sendJson(res, 200, { id, status });
  }

  if (method === 'GET' && pathname === '/api/admin/feedback') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const rows = db.prepare('SELECT * FROM feedback ORDER BY id DESC').all();
    return sendJson(res, 200, { feedback: rows });
  }

  const adminFbMatch = pathname.match(/^\/api\/admin\/feedback\/(\d+)$/);
  if (method === 'PATCH' && adminFbMatch) {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const id = Number(adminFbMatch[1]);
    const body = await readJsonBody(req);
    const status = ['new', 'reviewed', 'resolved'].includes(body.status) ? body.status : 'reviewed';
    db.prepare('UPDATE feedback SET status = ? WHERE id = ?').run(status, id);
    return sendJson(res, 200, { id, status });
  }

  if (method === 'POST' && pathname === '/api/admin/notifications') {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const body = await readJsonBody(req);
    const title = cleanStr(body.title, 180);
    const title_te = cleanStr(body.title_te || body.title, 220);
    const message = cleanStr(body.message, 500);
    const message_te = cleanStr(body.message_te || body.message, 600);
    if (!title || !message) return sendJson(res, 400, { error: 'Alert title and message are required.' });
    const info = db
      .prepare(
        `INSERT INTO notifications (user_id, title, title_te, message, message_te, channel) VALUES (NULL, ?, ?, ?, ?, 'in-app')`
      )
      .run(title, title_te, message, message_te);
    return sendJson(res, 201, { notification: db.prepare('SELECT * FROM notifications WHERE id = ?').get(info.lastInsertRowid) });
  }

  return sendJson(res, 404, { error: 'API endpoint not found.' });
}

function serveStatic(req, res, pathname) {
  let relPath = pathname === '/' ? '/index.html' : pathname;
  try {
    relPath = decodeURIComponent(relPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback for client routes
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading asset');
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime,
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
      return;
    }
    serveStatic(req, res, urlObj.pathname);
  } catch (err) {
    if (err && err.message === 'INVALID_JSON') {
      sendJson(res, 400, { error: 'Malformed JSON request body.' });
      return;
    }
    if (err && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Request payload is too large.' });
      return;
    }
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Internal server error. Please try again.' });
    }
  }
});

if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Rural Healthcare Connect server running at http://127.0.0.1:${PORT}`);
  });
}

module.exports = { server, db };
