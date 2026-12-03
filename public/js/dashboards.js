(function () {
  const esc = () => window.RHC_API.escapeHtml;

  // ---------- PATIENT DASHBOARD ----------
  async function renderPatientDashboard(main, app) {
    const e = esc();
    const user = app.state.user;
    if (!user) {
      main.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:540px;">
            <div class="card" style="text-align:center;">
              <h2 class="card-title">Patient Login Required</h2>
              <p class="text-muted">Please log in or register to view your personal health profile, upcoming appointments, and history.</p>
              <button type="button" id="dash-open-login" class="btn btn-primary mt-1">Login / Register</button>
            </div>
          </div>
        </section>
      `;
      document.getElementById('dash-open-login')?.addEventListener('click', () => app.openAuthModal('login'));
      return;
    }

    const [apptData, notifData] = await Promise.all([
      window.RHC_API.get('/api/appointments/my'),
      window.RHC_API.get('/api/notifications')
    ]);
    const appointments = apptData.appointments || [];
    const upcoming = appointments.filter((a) => a.status === 'confirmed' || a.status === 'pending');
    const history = appointments.filter((a) => a.status === 'completed' || a.status === 'cancelled');
    const notifications = notifData.notifications || [];

    main.innerHTML = `
      <section class="page-banner">
        <div class="container" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h1>Welcome, ${e(user.name)}</h1>
            <p>Village: ${e(user.village || 'Not set')} • District: ${e(user.district || 'Not set')} • Blood Group: ${e(user.blood_group || 'Not set')}</p>
          </div>
          <a href="#booking" data-route="booking" class="btn btn-lg" style="background:#fff;color:#075985;">+ Book New Appointment</a>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="stats-grid mb-2">
            <div class="stat-card"><div class="stat-num">${upcoming.length}</div><div class="stat-label">Upcoming Appointments</div></div>
            <div class="stat-card green"><div class="stat-num">${history.length}</div><div class="stat-label">Past / Cancelled</div></div>
            <div class="stat-card"><div class="stat-num">${notifications.length}</div><div class="stat-label">Health Alerts</div></div>
            <div class="stat-card green"><div class="stat-num">${e(user.blood_group || '—')}</div><div class="stat-label">Blood Group</div></div>
          </div>

          <div class="grid-2 mt-3" style="align-items:start;">
            <div class="card">
              <h2 class="card-title">Personal Profile & Contact Details</h2>
              <form id="profile-update-form" class="mt-2">
                <div class="form-row-2">
                  <div class="form-group">
                    <label for="prof-name">Full Name</label>
                    <input id="prof-name" type="text" required value="${e(user.name)}" />
                  </div>
                  <div class="form-group">
                    <label for="prof-phone">Mobile Number</label>
                    <input id="prof-phone" type="tel" required value="${e(user.phone)}" />
                  </div>
                </div>
                <div class="form-row-2">
                  <div class="form-group">
                    <label for="prof-village">Village / Town</label>
                    <input id="prof-village" type="text" value="${e(user.village || '')}" />
                  </div>
                  <div class="form-group">
                    <label for="prof-district">District</label>
                    <input id="prof-district" type="text" value="${e(user.district || '')}" />
                  </div>
                </div>
                <div class="form-row-3">
                  <div class="form-group">
                    <label for="prof-age">Age</label>
                    <input id="prof-age" type="number" min="1" max="120" value="${e(user.age || '')}" />
                  </div>
                  <div class="form-group">
                    <label for="prof-gender">Gender</label>
                    <select id="prof-gender">
                      <option value="">Select</option>
                      <option value="Female" ${user.gender === 'Female' ? 'selected' : ''}>Female</option>
                      <option value="Male" ${user.gender === 'Male' ? 'selected' : ''}>Male</option>
                      <option value="Other" ${user.gender === 'Other' ? 'selected' : ''}>Other</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label for="prof-blood">Blood Group</label>
                    <select id="prof-blood">
                      <option value="">Select</option>
                      ${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
                        .map((bg) => `<option value="${bg}" ${user.blood_group === bg ? 'selected' : ''}>${bg}</option>`)
                        .join('')}
                    </select>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary">Save Profile Changes</button>
              </form>
            </div>

            <div class="card">
              <h2 class="card-title">Quick Healthcare Resources</h2>
              <p class="text-sm text-muted">Access rural services, bilingual articles, and government schemes.</p>
              <div style="display:grid;gap:10px;margin-top:10px;">
                <a href="#awareness" data-route="awareness" class="btn btn-outline">📖 Read Health Awareness (English & తెలుగు)</a>
                <a href="#schemes" data-route="schemes" class="btn btn-outline">🏛️ Check Ayushman Bharat & State Schemes</a>
                <a href="#pharmacies" data-route="pharmacies" class="btn btn-outline">💊 Find Jan Aushadhi Affordable Medicines</a>
                <a href="#emergency" data-route="emergency" class="btn btn-danger">🚨 24x7 Emergency Help (112 / 108)</a>
              </div>
            </div>
          </div>

          <div class="card mt-3">
            <h2 class="card-title">Upcoming Appointments</h2>
            ${
              upcoming.length
                ? `<div class="table-wrap mt-2">
                    <table class="data-table">
                      <thead><tr><th>Code</th><th>Doctor</th><th>Hospital</th><th>Date & Time</th><th>Status</th><th>Action</th></tr></thead>
                      <tbody>
                        ${upcoming
                          .map(
                            (a) => `
                          <tr>
                            <td><strong>${e(a.booking_code)}</strong></td>
                            <td>${e(a.doctor_name)}<br/><span class="text-xs text-muted">${e(a.specialization)}</span></td>
                            <td>${e(a.hospital_name)}</td>
                            <td>${e(a.appointment_date)}<br/><span class="text-xs">${e(a.time_slot)}</span></td>
                            <td><span class="badge badge-green">${e(a.status)}</span></td>
                            <td><button type="button" class="btn btn-danger btn-xs" data-pdash-cancel="${a.id}">Cancel</button></td>
                          </tr>
                        `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
                : '<p class="text-muted mt-1">You have no upcoming appointments. Book one anytime!</p>'
            }
          </div>

          <div class="card mt-3">
            <h2 class="card-title">Appointment History</h2>
            ${
              history.length
                ? `<div class="table-wrap mt-2">
                    <table class="data-table">
                      <thead><tr><th>Code</th><th>Doctor</th><th>Hospital</th><th>Date & Time</th><th>Status</th></tr></thead>
                      <tbody>
                        ${history
                          .map(
                            (a) => `
                          <tr>
                            <td>${e(a.booking_code)}</td>
                            <td>${e(a.doctor_name)} (${e(a.specialization)})</td>
                            <td>${e(a.hospital_name)}</td>
                            <td>${e(a.appointment_date)} • ${e(a.time_slot)}</td>
                            <td><span class="badge ${a.status === 'completed' ? 'badge-blue' : 'badge-red'}">${e(a.status)}</span></td>
                          </tr>
                        `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
                : '<p class="text-muted mt-1">No past or cancelled appointments yet.</p>'
            }
          </div>
        </div>
      </section>
    `;

    document.getElementById('profile-update-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try {
        const res = await window.RHC_API.put('/api/auth/profile', {
          name: document.getElementById('prof-name').value.trim(),
          phone: document.getElementById('prof-phone').value.trim(),
          village: document.getElementById('prof-village').value.trim(),
          district: document.getElementById('prof-district').value.trim(),
          age: document.getElementById('prof-age').value,
          gender: document.getElementById('prof-gender').value,
          blood_group: document.getElementById('prof-blood').value
        });
        app.setUser(res.user);
        app.toast('Profile updated successfully!', 'success');
        renderPatientDashboard(main, app);
      } catch (err) {
        app.toast(err.message, 'error');
      }
    });

    main.querySelectorAll('[data-pdash-cancel]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await window.RHC_API.patch(`/api/appointments/${btn.getAttribute('data-pdash-cancel')}/cancel`, {});
          app.toast('Appointment cancelled.', 'success');
          renderPatientDashboard(main, app);
        } catch (err) {
          app.toast(err.message, 'error');
        }
      });
    });
  }

  // ---------- ADMIN DASHBOARD ----------
  async function renderAdminDashboard(main, app) {
    const e = esc();
    const user = app.state.user;
    if (!user || user.role !== 'admin') {
      main.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:560px;">
            <div class="card" style="text-align:center;">
              <h2 class="card-title">Admin Role Access Restricted</h2>
              <p class="text-muted">Only authorized administrators can access hospital, doctor, patient, and analytics controls.</p>
              <button type="button" id="admin-open-login" class="btn btn-primary mt-1">Sign In as Admin</button>
            </div>
          </div>
        </section>
      `;
      document.getElementById('admin-open-login')?.addEventListener('click', () => app.openAuthModal('login'));
      return;
    }

    const activeTab = app.state.adminTab || 'analytics';
    const [overview, doctorsData, hospitalsData, apptsData, patientsData, feedbackData] = await Promise.all([
      window.RHC_API.get('/api/admin/overview'),
      window.RHC_API.get('/api/doctors'),
      window.RHC_API.get('/api/hospitals'),
      window.RHC_API.get('/api/admin/appointments'),
      window.RHC_API.get('/api/admin/patients'),
      window.RHC_API.get('/api/admin/feedback')
    ]);

    const t = overview.totals || {};
    const doctors = doctorsData.doctors || [];
    const hospitals = hospitalsData.hospitals || [];
    const appointments = apptsData.appointments || [];
    const patients = patientsData.patients || [];
    const feedback = feedbackData.feedback || [];

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Admin Healthcare Management Dashboard</h1>
          <p>Manage doctors, hospitals, patient records, appointments, community feedback, and rural analytics.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="stats-grid mb-2">
            <div class="stat-card"><div class="stat-num">${t.patients || 0}</div><div class="stat-label">Registered Patients</div></div>
            <div class="stat-card green"><div class="stat-num">${t.doctors || 0}</div><div class="stat-label">Total Doctors</div></div>
            <div class="stat-card"><div class="stat-num">${t.hospitals || 0}</div><div class="stat-label">Total Hospitals & PHCs</div></div>
            <div class="stat-card green"><div class="stat-num">${t.appointments || 0}</div><div class="stat-label">Total Appointments</div></div>
          </div>

          <div class="dash-tabs mt-3">
            <button type="button" class="dash-tab ${activeTab === 'analytics' ? 'active' : ''}" data-admin-tab="analytics">📊 Analytics & Alerts</button>
            <button type="button" class="dash-tab ${activeTab === 'doctors' ? 'active' : ''}" data-admin-tab="doctors">🩺 Manage Doctors (${doctors.length})</button>
            <button type="button" class="dash-tab ${activeTab === 'hospitals' ? 'active' : ''}" data-admin-tab="hospitals">🏥 Manage Hospitals (${hospitals.length})</button>
            <button type="button" class="dash-tab ${activeTab === 'appointments' ? 'active' : ''}" data-admin-tab="appointments">📅 Appointments (${appointments.length})</button>
            <button type="button" class="dash-tab ${activeTab === 'patients' ? 'active' : ''}" data-admin-tab="patients">👥 Patients (${patients.length})</button>
            <button type="button" class="dash-tab ${activeTab === 'feedback' ? 'active' : ''}" data-admin-tab="feedback">💬 Feedback (${feedback.length})</button>
          </div>

          <div id="admin-tab-body"></div>
        </div>
      </section>
    `;

    main.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.state.adminTab = btn.getAttribute('data-admin-tab');
        renderAdminDashboard(main, app);
      });
    });

    const bodyEl = document.getElementById('admin-tab-body');

    if (activeTab === 'analytics') {
      bodyEl.innerHTML = `
        <div class="grid-2">
          <div class="chart-card">
            <h3 class="card-title">Appointments by Status</h3>
            <div class="chart-canvas-wrap"><canvas id="adm-status-chart"></canvas></div>
          </div>
          <div class="chart-card">
            <h3 class="card-title">Appointments by Specialization</h3>
            <div class="chart-canvas-wrap"><canvas id="adm-spec-chart"></canvas></div>
          </div>
          <div class="chart-card">
            <h3 class="card-title">Hospital Facility Types</h3>
            <div class="chart-canvas-wrap"><canvas id="adm-fac-chart"></canvas></div>
          </div>
          <div class="chart-card">
            <h3 class="card-title">Daily Appointment Trend</h3>
            <div class="chart-canvas-wrap"><canvas id="adm-trend-chart"></canvas></div>
          </div>
        </div>

        <div class="card mt-3">
          <h3 class="card-title">📢 Broadcast Rural Health Awareness Notification</h3>
          <form id="admin-broadcast-form" class="form-row-2 mt-1">
            <div class="form-group">
              <label for="bc-title">Alert Title (English)</label>
              <input id="bc-title" type="text" required placeholder="e.g. Vaccination Drive Tomorrow" />
            </div>
            <div class="form-group">
              <label for="bc-title-te">Alert Title (Telugu optional)</label>
              <input id="bc-title-te" type="text" placeholder="ఉదా: రేపు ఉచిత టీకా కార్యక్రమం" />
            </div>
            <div class="form-group" style="grid-column:span 2;">
              <label for="bc-msg">Message</label>
              <input id="bc-msg" type="text" required placeholder="Enter alert details for rural users..." />
            </div>
            <button type="submit" class="btn btn-green">Send Community Alert</button>
          </form>
        </div>
      `;

      const ch = overview.charts || {};
      window.RHC_CHARTS.renderChart('adm-status-chart', 'doughnut', (ch.statusBreakdown || []).map((x) => x.label), (ch.statusBreakdown || []).map((x) => x.count));
      window.RHC_CHARTS.renderChart('adm-spec-chart', 'bar', (ch.specBreakdown || []).map((x) => x.label), (ch.specBreakdown || []).map((x) => x.count), 'Appointments');
      window.RHC_CHARTS.renderChart('adm-fac-chart', 'pie', (ch.facilityBreakdown || []).map((x) => x.label), (ch.facilityBreakdown || []).map((x) => x.count));
      window.RHC_CHARTS.renderChart('adm-trend-chart', 'line', (ch.dailyTrend || []).map((x) => x.label), (ch.dailyTrend || []).map((x) => x.count), 'Bookings');

      document.getElementById('admin-broadcast-form')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        try {
          await window.RHC_API.post('/api/admin/notifications', {
            title: document.getElementById('bc-title').value.trim(),
            title_te: document.getElementById('bc-title-te').value.trim(),
            message: document.getElementById('bc-msg').value.trim()
          });
          app.toast('Community alert broadcast sent!', 'success');
          app.refreshNotifications();
          ev.target.reset();
        } catch (err) {
          app.toast(err.message, 'error');
        }
      });
    } else if (activeTab === 'doctors') {
      bodyEl.innerHTML = `
        <div class="card mb-2">
          <h3 class="card-title">Add New Doctor Profile</h3>
          <form id="admin-add-doc" class="form-row-3 mt-1">
            <div class="form-group"><label>Doctor Name *</label><input name="name" required placeholder="Dr. Name" /></div>
            <div class="form-group"><label>Specialization *</label><input name="specialization" required placeholder="e.g. General Medicine" /></div>
            <div class="form-group"><label>Qualification *</label><input name="qualification" required placeholder="e.g. MBBS, MD" /></div>
            <div class="form-group"><label>Experience (Years)</label><input name="experience_years" type="number" min="0" value="5" /></div>
            <div class="form-group"><label>Hospital *</label>
              <select name="hospital_id" required>
                ${hospitals.map((h) => `<option value="${h.id}">${e(h.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Availability Hours</label><input name="availability_hours" value="09:00 AM - 01:00 PM" /></div>
            <div class="form-group" style="grid-column:span 2;"><label>Time Slots (comma separated)</label><input name="available_slots" value="09:00 AM, 10:00 AM, 11:00 AM, 12:00 PM" /></div>
            <div class="form-group"><label>Fee (₹, 0 = Free)</label><input name="consultation_fee" type="number" min="0" value="0" /></div>
            <button type="submit" class="btn btn-primary">Add Doctor</button>
          </form>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Doctor</th><th>Specialization</th><th>Hospital</th><th>Hours</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${doctors
                .map(
                  (d) => `
                <tr>
                  <td><strong>${e(d.name)}</strong><br/><span class="text-xs text-muted">${e(d.qualification)} (${d.experience_years}y)</span></td>
                  <td>${e(d.specialization)}</td>
                  <td>${e(d.hospital_name)}</td>
                  <td>${e(d.availability_hours)}</td>
                  <td><span class="badge ${d.is_available ? 'badge-green' : 'badge-red'}">${d.is_available ? 'Available' : 'Paused'}</span></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-outline btn-xs" data-toggle-doc="${d.id}" data-avail="${d.is_available ? 0 : 1}">${d.is_available ? 'Pause' : 'Activate'}</button>
                    <button type="button" class="btn btn-danger btn-xs" data-del-doc="${d.id}">Delete</button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('admin-add-doc')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          await window.RHC_API.post('/api/admin/doctors', Object.fromEntries(fd.entries()));
          app.toast('Doctor added!', 'success');
          renderAdminDashboard(main, app);
        } catch (err) {
          app.toast(err.message, 'error');
        }
      });

      bodyEl.querySelectorAll('[data-toggle-doc]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await window.RHC_API.put(`/api/admin/doctors/${btn.getAttribute('data-toggle-doc')}`, {
            is_available: btn.getAttribute('data-avail') === '1'
          });
          app.toast('Doctor availability updated.', 'success');
          renderAdminDashboard(main, app);
        });
      });

      bodyEl.querySelectorAll('[data-del-doc]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await window.RHC_API.del(`/api/admin/doctors/${btn.getAttribute('data-del-doc')}`);
          app.toast('Doctor removed.', 'success');
          renderAdminDashboard(main, app);
        });
      });
    } else if (activeTab === 'hospitals') {
      bodyEl.innerHTML = `
        <div class="card mb-2">
          <h3 class="card-title">Add New Hospital / PHC / Clinic</h3>
          <form id="admin-add-hosp" class="form-row-3 mt-1">
            <div class="form-group"><label>Facility Name *</label><input name="name" required placeholder="e.g. Toopran PHC" /></div>
            <div class="form-group"><label>Type *</label>
              <select name="facility_type">
                <option value="PHC">PHC</option><option value="CHC">CHC</option>
                <option value="Hospital">Hospital</option><option value="Clinic">Clinic</option>
              </select>
            </div>
            <div class="form-group"><label>Phone *</label><input name="phone" required placeholder="Phone number" /></div>
            <div class="form-group"><label>Village / Town *</label><input name="village_town" required placeholder="Village" /></div>
            <div class="form-group"><label>District *</label><input name="district" required placeholder="District" /></div>
            <div class="form-group"><label>Operating Hours</label><input name="operating_hours" value="08:00 AM - 04:00 PM" /></div>
            <div class="form-group" style="grid-column:span 2;"><label>Address *</label><input name="address" required placeholder="Full address" /></div>
            <div class="form-group"><label>Services</label><input name="services" value="OPD, Immunization, First Aid" /></div>
            <button type="submit" class="btn btn-primary">Add Facility</button>
          </form>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>Location</th><th>Phone</th><th>Actions</th></tr></thead>
            <tbody>
              ${hospitals
                .map(
                  (h) => `
                <tr>
                  <td><strong>${e(h.name)}</strong><br/><span class="text-xs text-muted">${e(h.services)}</span></td>
                  <td><span class="badge badge-blue">${e(h.facility_type)}</span></td>
                  <td>${e(h.village_town)}, ${e(h.district)}</td>
                  <td>${e(h.phone)}</td>
                  <td><button type="button" class="btn btn-danger btn-xs" data-del-hosp="${h.id}">Delete</button></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('admin-add-hosp')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          await window.RHC_API.post('/api/admin/hospitals', Object.fromEntries(fd.entries()));
          app.toast('Hospital added!', 'success');
          renderAdminDashboard(main, app);
        } catch (err) {
          app.toast(err.message, 'error');
        }
      });

      bodyEl.querySelectorAll('[data-del-hosp]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await window.RHC_API.del(`/api/admin/hospitals/${btn.getAttribute('data-del-hosp')}`);
          app.toast('Hospital deleted.', 'success');
          renderAdminDashboard(main, app);
        });
      });
    } else if (activeTab === 'appointments') {
      bodyEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Code</th><th>Patient</th><th>Doctor & Hospital</th><th>Date / Slot</th><th>Status</th><th>Manage</th></tr></thead>
            <tbody>
              ${appointments
                .map(
                  (a) => `
                <tr>
                  <td><strong>${e(a.booking_code)}</strong></td>
                  <td>${e(a.patient_name)}<br/><span class="text-xs text-muted">📞 ${e(a.patient_phone)} • ${e(a.patient_village || '—')}</span></td>
                  <td>${e(a.doctor_name)}<br/><span class="text-xs text-muted">${e(a.hospital_name)}</span></td>
                  <td>${e(a.appointment_date)}<br/><span class="text-xs">${e(a.time_slot)}</span></td>
                  <td><span class="badge ${a.status === 'confirmed' ? 'badge-green' : a.status === 'completed' ? 'badge-blue' : a.status === 'cancelled' ? 'badge-red' : 'badge-amber'}">${e(a.status)}</span></td>
                  <td>
                    <select data-appt-status="${a.id}" style="padding:5px;border-radius:6px;border:1px solid var(--slate-300);">
                      ${['confirmed', 'pending', 'completed', 'cancelled']
                        .map((st) => `<option value="${st}" ${a.status === st ? 'selected' : ''}>${st}</option>`)
                        .join('')}
                    </select>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      bodyEl.querySelectorAll('[data-appt-status]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          await window.RHC_API.patch(`/api/admin/appointments/${sel.getAttribute('data-appt-status')}`, {
            status: sel.value
          });
          app.toast('Appointment status updated.', 'success');
          renderAdminDashboard(main, app);
        });
      });
    } else if (activeTab === 'patients') {
      bodyEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Name</th><th>Contact</th><th>Village & District</th><th>Details</th><th>Appointments</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${patients
                .map(
                  (p) => `
                <tr>
                  <td><strong>${e(p.name)}</strong></td>
                  <td>${e(p.phone)}<br/><span class="text-xs text-muted">${e(p.email)}</span></td>
                  <td>${e(p.village || '—')}, ${e(p.district || '—')}</td>
                  <td>${p.age ? `${p.age}y` : '—'} • ${e(p.gender || '—')} • ${e(p.blood_group || '—')}</td>
                  <td>${p.appointment_count}</td>
                  <td><span class="badge ${p.status === 'active' ? 'badge-green' : 'badge-red'}">${e(p.status)}</span></td>
                  <td>
                    <button type="button" class="btn btn-outline btn-xs" data-toggle-pat="${p.id}" data-next="${p.status === 'active' ? 'inactive' : 'active'}">
                      ${p.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      bodyEl.querySelectorAll('[data-toggle-pat]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await window.RHC_API.patch(`/api/admin/patients/${btn.getAttribute('data-toggle-pat')}`, {
            status: btn.getAttribute('data-next')
          });
          app.toast('Patient account status updated.', 'success');
          renderAdminDashboard(main, app);
        });
      });
    } else if (activeTab === 'feedback') {
      bodyEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>From</th><th>Category</th><th>Subject & Message</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              ${feedback
                .map(
                  (f) => `
                <tr>
                  <td><strong>${e(f.name)}</strong><br/><span class="text-xs text-muted">${e(f.email)}</span></td>
                  <td><span class="badge ${f.category === 'complaint' ? 'badge-red' : 'badge-blue'}">${e(f.category)}</span></td>
                  <td><strong>${e(f.subject)}</strong><br/><span class="text-sm">${e(f.message)}</span></td>
                  <td><span class="badge ${f.status === 'resolved' ? 'badge-green' : f.status === 'reviewed' ? 'badge-blue' : 'badge-amber'}">${e(f.status)}</span></td>
                  <td>
                    <select data-fb-status="${f.id}" style="padding:5px;border-radius:6px;border:1px solid var(--slate-300);">
                      ${['new', 'reviewed', 'resolved']
                        .map((st) => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${st}</option>`)
                        .join('')}
                    </select>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      bodyEl.querySelectorAll('[data-fb-status]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          await window.RHC_API.patch(`/api/admin/feedback/${sel.getAttribute('data-fb-status')}`, {
            status: sel.value
          });
          app.toast('Feedback status updated.', 'success');
          renderAdminDashboard(main, app);
        });
      });
    }
  }

  window.RHC_DASHBOARDS = {
    dashboard: renderPatientDashboard,
    admin: renderAdminDashboard
  };
})();
