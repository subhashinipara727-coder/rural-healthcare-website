const assert = require('node:assert');
const { server, db } = require('../server/server');

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  let failed = false;

  try {
    // 1. Static assets & SPA shell
    let r = await fetch(`${base}/`);
    assert.strictEqual(r.status, 200);
    const html = await r.text();
    assert.ok(html.includes('Quality Healthcare for Every Village') || html.includes('Rural Healthcare Connect'));

    for (const asset of ['/css/styles.css', '/assets/logo.svg', '/assets/doctors/doc1.svg', '/js/app.js']) {
      r = await fetch(`${base}${asset}`);
      assert.strictEqual(r.status, 200, `Expected 200 for ${asset}`);
    }

    // 2. Public endpoints
    r = await fetch(`${base}/api/health`);
    assert.strictEqual(r.status, 200);

    r = await fetch(`${base}/api/hospitals`);
    const hosp = await r.json();
    assert.ok(hosp.hospitals.length >= 6);

    r = await fetch(`${base}/api/doctors`);
    const docs = await r.json();
    assert.ok(docs.doctors.length >= 8);

    r = await fetch(`${base}/api/pharmacies`);
    const pharms = await r.json();
    assert.ok(pharms.pharmacies.length >= 4);

    r = await fetch(`${base}/api/camps`);
    const camps = await r.json();
    assert.ok(camps.camps.length >= 4);

    // 3. RBAC unauthenticated check
    r = await fetch(`${base}/api/admin/overview`);
    assert.strictEqual(r.status, 401);

    // 4. Register new patient & profile update
    const testEmail = `test_${Date.now()}@village.demo`;
    r = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Villager',
        email: testEmail,
        phone: '9876501234',
        password: 'Password123',
        village: 'Narsapur',
        district: 'Medak'
      })
    });
    assert.strictEqual(r.status, 201);
    const regData = await r.json();
    const patientToken = regData.token;
    assert.strictEqual(regData.user.role, 'patient');

    // Patient blocked from Admin route
    r = await fetch(`${base}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${patientToken}` }
    });
    assert.strictEqual(r.status, 403);

    // 5. Appointment booking & duplicate slot prevention
    const futureDate = new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0];
    const docId = docs.doctors[0].id;
    const slot = docs.doctors[0].available_slots[0];

    r = await fetch(`${base}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${patientToken}` },
      body: JSON.stringify({
        doctor_id: docId,
        appointment_date: futureDate,
        time_slot: slot,
        patient_name: 'Test Villager',
        patient_phone: '9876501234',
        reason: 'Fever check'
      })
    });
    assert.strictEqual(r.status, 201);
    const appt1 = await r.json();

    // Check slot is marked booked
    r = await fetch(`${base}/api/appointments/slots?doctor_id=${docId}&date=${futureDate}`);
    const slotInfo = await r.json();
    assert.ok(slotInfo.booked_slots.includes(slot));

    // Duplicate booking attempt -> 409 Conflict
    r = await fetch(`${base}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${patientToken}` },
      body: JSON.stringify({
        doctor_id: docId,
        appointment_date: futureDate,
        time_slot: slot,
        patient_name: 'Duplicate Patient',
        patient_phone: '9876509999'
      })
    });
    assert.strictEqual(r.status, 409);

    // Cancel appointment & verify slot reopens
    r = await fetch(`${base}/api/appointments/${appt1.appointment.id}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${patientToken}` },
      body: JSON.stringify({})
    });
    assert.strictEqual(r.status, 200);

    r = await fetch(`${base}/api/appointments/slots?doctor_id=${docId}&date=${futureDate}`);
    const slotInfoAfter = await r.json();
    assert.ok(!slotInfoAfter.booked_slots.includes(slot));

    // Cleanup test user & cancelled appointment
    db.prepare('DELETE FROM notifications WHERE user_id = ?').run(regData.user.id);
    db.prepare('DELETE FROM appointments WHERE id = ?').run(appt1.appointment.id);
    db.prepare('DELETE FROM users WHERE email = ?').run(testEmail);

    // 6. Admin login & CRUD verification
    r = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@ruralhealth.demo', password: 'Admin@123' })
    });
    assert.strictEqual(r.status, 200);
    const adm = await r.json();
    assert.strictEqual(adm.user.role, 'admin');

    r = await fetch(`${base}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${adm.token}` }
    });
    assert.strictEqual(r.status, 200);
    const ov = await r.json();
    assert.ok(ov.totals.doctors >= 8);
    assert.ok(ov.totals.hospitals >= 6);

    // Add & delete test doctor
    r = await fetch(`${base}/api/admin/doctors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adm.token}` },
      body: JSON.stringify({
        name: 'Dr. Temp Verification',
        specialization: 'General Medicine',
        qualification: 'MBBS',
        experience_years: 3,
        hospital_id: hosp.hospitals[0].id
      })
    });
    assert.strictEqual(r.status, 201);
    const newDoc = await r.json();

    r = await fetch(`${base}/api/admin/doctors/${newDoc.doctor.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adm.token}` }
    });
    assert.strictEqual(r.status, 200);

    console.log('ALL E2E API, RBAC, BOOKING & ADMIN TESTS PASSED');
  } catch (err) {
    failed = true;
    console.error('TEST FAILED:', err);
  } finally {
    server.close();
    db.close();
    process.exit(failed ? 1 : 0);
  }
});
