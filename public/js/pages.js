(function () {
  const esc = () => window.RHC_API.escapeHtml;

  function animateCounters(root) {
    const els = root.querySelectorAll('[data-count-to]');
    const lowNet = document.body.classList.contains('low-internet-mode');
    els.forEach((el) => {
      const target = Number(el.getAttribute('data-count-to') || 0);
      if (lowNet || target <= 0) {
        el.textContent = String(target);
        return;
      }
      const duration = 700;
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        el.textContent = String(Math.round(target * p));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function renderDoctorCard(doc, app) {
    const e = esc();
    const feeLabel = doc.consultation_fee === 0 ? 'Free (Govt PHC/Hospital)' : `₹${doc.consultation_fee}`;
    return `
      <article class="card">
        <div class="doc-top">
          <img src="${e(doc.avatar_url)}" alt="${e(doc.name)}" class="doc-avatar" width="72" height="72" />
          <div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <h3 class="card-title" style="margin:0;">${e(doc.name)}</h3>
              ${doc.is_demo ? '<span class="demo-tag">Demo</span>' : ''}
            </div>
            <span class="badge badge-blue mt-1">${e(doc.specialization)}</span>
          </div>
        </div>
        <ul class="doc-meta-list">
          <li>🎓 <strong>Qualification:</strong> ${e(doc.qualification)}</li>
          <li>⏳ <strong>Experience:</strong> ${e(doc.experience_years)} years</li>
          <li>🏥 <strong>Facility:</strong> ${e(doc.hospital_name)}</li>
          <li>🕒 <strong>Schedule:</strong> ${e(doc.consultation_days)} • ${e(doc.availability_hours)}</li>
          <li>🗣️ <strong>Languages:</strong> ${e(doc.languages)} • <strong>Fee:</strong> ${e(feeLabel)}</li>
        </ul>
        <div class="card-footer">
          <span class="badge ${doc.is_available ? 'badge-green' : 'badge-red'}">
            ${doc.is_available ? '● Available' : '● Unavailable'}
          </span>
          <button type="button" class="btn btn-outline btn-sm" data-view-doctor="${doc.id}">View Profile</button>
          <button type="button" class="btn btn-primary btn-sm" data-book-doctor="${doc.id}" ${doc.is_available ? '' : 'disabled'}>
            Book Now
          </button>
        </div>
      </article>
    `;
  }

  function renderHospitalCard(h, userLoc) {
    const e = esc();
    const dist =
      userLoc && window.RHC_MAPS
        ? window.RHC_MAPS.haversineKm(userLoc.lat, userLoc.lng, Number(h.latitude), Number(h.longitude)).toFixed(1)
        : null;
    const dirUrl = window.RHC_MAPS.getDirectionsUrl(h.latitude, h.longitude, h.name);
    return `
      <article class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${e(h.name)}</h3>
            <span class="text-xs text-muted">📍 ${e(h.village_town)}, ${e(h.district)} District</span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <span class="badge badge-blue">${e(h.facility_type)}</span>
            ${h.is_demo ? '<span class="demo-tag">Demo</span>' : ''}
          </div>
        </div>
        <p class="text-sm" style="margin:0 0 8px;">${e(h.address)}</p>
        <p class="text-sm" style="margin:0 0 8px;"><strong>Services:</strong> ${e(h.services)}</p>
        <p class="text-sm text-muted" style="margin:0 0 10px;">🕒 <strong>Hours:</strong> ${e(h.operating_hours)}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          ${h.has_emergency ? '<span class="badge badge-red">24x7 Emergency</span>' : ''}
          ${h.has_ambulance ? '<span class="badge badge-green">Ambulance Linked</span>' : ''}
          ${dist ? `<span class="badge badge-slate">~${dist} km away</span>` : ''}
        </div>
        <div class="card-footer">
          <a href="tel:${e(h.phone)}" class="btn btn-outline btn-sm">📞 ${e(h.phone)}</a>
          <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm">Directions ↗</a>
          <button type="button" class="btn btn-primary btn-sm" data-hosp-doctors="${h.id}">Doctors</button>
        </div>
      </article>
    `;
  }

  // ---------- HOME ----------
  async function renderHome(main, app) {
    const e = esc();
    const t = (k) => window.RHC_I18N.t(k);
    const [statsData, hospData, docData, campData] = await Promise.all([
      window.RHC_API.get('/api/stats/summary'),
      window.RHC_API.get('/api/hospitals'),
      window.RHC_API.get('/api/doctors'),
      window.RHC_API.get('/api/camps')
    ]);

    const totals = statsData.totals || {};
    const featuredHospitals = (hospData.hospitals || []).slice(0, 3);
    const featuredDoctors = (docData.doctors || []).slice(0, 3);
    const nextCamp = (campData.camps || [])[0];

    main.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="hero-badge">🩺 ${e(t('hero.badge'))}</span>
            <h1>${e(t('hero.heading'))}</h1>
            <p class="hero-desc">${e(t('hero.desc'))}</p>

            <form id="home-search-form" class="hero-search">
              <input id="home-search-input" type="search" placeholder="${e(t('hero.searchPlaceholder'))}" aria-label="Search hospitals and doctors" />
              <button type="submit" class="btn btn-primary">${e(t('hero.searchBtn'))}</button>
            </form>

            <div class="hero-quick-actions">
              <a href="#doctors" data-route="doctors" class="btn btn-green btn-lg">👨‍⚕️ ${e(t('hero.btnDoctor'))}</a>
              <a href="#booking" data-route="booking" class="btn btn-outline btn-lg" style="background:#fff;">📅 ${e(t('hero.btnBook'))}</a>
              <a href="#emergency" data-route="emergency" class="btn btn-danger btn-lg">🚨 ${e(t('hero.btnEmergency'))}</a>
            </div>
          </div>

          <div class="hero-card">
            <h2 style="margin:0 0 6px;font-size:1.25rem;">Smart Village Health Features</h2>
            <p class="text-sm" style="margin:0;opacity:0.9;">Built for rural accessibility & low-bandwidth areas</p>
            <div class="hero-feature-list">
              <div class="hero-feature-item">
                <span class="hero-feature-icon">🎙️</span>
                <div><strong>Telugu Voice Navigation</strong><div class="text-xs">Speak or tap Telugu chips to open any service</div></div>
              </div>
              <div class="hero-feature-item">
                <span class="hero-feature-icon">⚡</span>
                <div><strong>Low-Internet Mode</strong><div class="text-xs">Lightweight pages + offline local caching</div></div>
              </div>
              <div class="hero-feature-item">
                <span class="hero-feature-icon">🤖</span>
                <div><strong>Bilingual AI Health Guide</strong><div class="text-xs">General guidance in English & తెలుగు</div></div>
              </div>
              <div class="hero-feature-item">
                <span class="hero-feature-icon">💊</span>
                <div><strong>Jan Aushadhi & Camp Alerts</strong><div class="text-xs">Affordable generic stores & free village camps</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="stats-strip">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-num" data-count-to="${totals.hospitals || 6}">0</div>
              <div class="stat-label">${e(t('stats.hospitals'))}</div>
            </div>
            <div class="stat-card green">
              <div class="stat-num" data-count-to="${totals.doctors || 8}">0</div>
              <div class="stat-label">${e(t('stats.doctors'))}</div>
            </div>
            <div class="stat-card">
              <div class="stat-num" data-count-to="${totals.appointments || 5}">0</div>
              <div class="stat-label">${e(t('stats.appointments'))}</div>
            </div>
            <div class="stat-card green">
              <div class="stat-num" data-count-to="${totals.camps || 4}">0</div>
              <div class="stat-label">${e(t('stats.camps'))}</div>
            </div>
          </div>
        </div>
      </section>

      ${
        nextCamp
          ? `<section class="section" style="padding-bottom:10px;">
              <div class="container">
                <div class="card" style="background:linear-gradient(90deg,#ecfdf5,#eff6ff);border-color:#86efac;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
                    <div>
                      <span class="badge badge-green">⛺ Upcoming Rural Health Camp • ${e(nextCamp.camp_date)}</span>
                      <h3 style="margin:6px 0 4px;">${e(window.RHC_I18N.lang === 'te' ? nextCamp.title_te : nextCamp.title)}</h3>
                      <p class="text-sm text-muted" style="margin:0;">📍 ${e(nextCamp.location)} • 🕒 ${e(nextCamp.timing)} • ${e(nextCamp.services)}</p>
                    </div>
                    <a href="#camps" data-route="camps" class="btn btn-green">View & Register</a>
                  </div>
                </div>
              </div>
            </section>`
          : ''
      }

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title">Featured Hospitals & PHCs <span class="demo-tag">Sample Demo Data</span></h2>
              <p class="section-subtitle">Primary Health Centres, Community Health Centres, and rural district hospitals.</p>
            </div>
            <a href="#hospitals" data-route="hospitals" class="btn btn-outline btn-sm">View All Hospitals →</a>
          </div>
          <div class="grid-3">
            ${featuredHospitals.map((h) => renderHospitalCard(h, null)).join('')}
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title">Featured Doctors <span class="demo-tag">Sample Demo Data</span></h2>
              <p class="section-subtitle">Consult general physicians, pediatricians, gynecologists, and visiting specialists.</p>
            </div>
            <a href="#doctors" data-route="doctors" class="btn btn-outline btn-sm">Explore All Doctors →</a>
          </div>
          <div class="grid-3">
            ${featuredDoctors.map((d) => renderDoctorCard(d, app)).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title">Community Voices & Testimonials <span class="demo-tag">Illustrative Stories</span></h2>
              <p class="section-subtitle">How digital healthcare access reduces travel time and improves preventive care in villages.</p>
            </div>
          </div>
          <div class="grid-3">
            <article class="card">
              <p>“Earlier we used to travel 25 km early morning only to find the specialist was on leave. Now my father checks availability and books his slot from our village.”</p>
              <div class="mt-2"><strong>— Ravi K.</strong> <span class="text-xs text-muted">(Narsapur Village • Demo Story)</span></div>
            </article>
            <article class="card">
              <p>“The Telugu health awareness guides helped mothers in our Anganwadi understand iron tablets, clean drinking water, and 108 delivery transport.”</p>
              <div class="mt-2"><strong>— Padma S., ASHA Volunteer</strong> <span class="text-xs text-muted">(Kowdipally • Demo Story)</span></div>
            </article>
            <article class="card">
              <p>“Low-Internet Mode loads fast even on weak 2G/3G signals in our fields, and Jan Aushadhi directions saved us 60% on monthly diabetes medicines.”</p>
              <div class="mt-2"><strong>— Venkatesh R.</strong> <span class="text-xs text-muted">(Gajwel • Demo Story)</span></div>
            </article>
          </div>
        </div>
      </section>
    `;

    animateCounters(main);

    document.getElementById('home-search-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const q = document.getElementById('home-search-input').value.trim();
      app.state.pendingSearch = q;
      if (/doctor|dr|pediatric|cardio|gynec|ortho|eye|skin|medicine/i.test(q)) {
        app.navigate('doctors');
      } else {
        app.navigate('hospitals');
      }
    });

    bindDirectoryActions(main, app);
  }

  // ---------- ABOUT US ----------
  function renderAbout(main) {
    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>About Rural Healthcare Connect</h1>
          <p>Bridging the healthcare gap between villages, Primary Health Centres, and district specialists through accessible digital tools.</p>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2">
          <article class="card">
            <h2 class="card-title">Why Rural Healthcare Connect?</h2>
            <p>Millions of families living in Indian villages face long travel distances, lack of clarity on doctor availability, crowded hospital queues, language barriers, and low awareness of free government health insurance.</p>
            <p><strong>Rural Healthcare Connect</strong> solves this by bringing hospital discovery, real-time appointment slot booking, bilingual English & Telugu health education, and emergency 112/108 access into one lightweight platform.</p>
          </article>
          <article class="card">
            <h2 class="card-title">Rural Healthcare Challenges We Address</h2>
            <ul class="doc-meta-list" style="font-size:0.96rem;">
              <li>🚗 <strong>Travel & Distance:</strong> Villagers often travel hours without knowing if a doctor or medicine is available.</li>
              <li>🗣️ <strong>Language & Digital Literacy:</strong> Medical portals are rarely designed in simple local languages like Telugu with voice navigation.</li>
              <li>📶 <strong>Weak Connectivity:</strong> Heavy websites fail in rural areas—our Low-Internet Mode works even on minimal bandwidth.</li>
              <li>🏛️ <strong>Underutilized Schemes:</strong> Eligible families miss out on Ayushman Bharat PM-JAY & Aarogyasri benefits due to lack of clear guidance.</li>
            </ul>
          </article>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container grid-3">
          <article class="card">
            <span class="badge badge-blue">Our Mission</span>
            <h3 class="card-title mt-1">Accessible Village Care</h3>
            <p>Make finding trusted healthcare, booking timely doctor visits, and reaching emergency responders effortless for every rural household.</p>
          </article>
          <article class="card">
            <span class="badge badge-green">Our Vision</span>
            <h3 class="card-title mt-1">Healthy, Informed Villages</h3>
            <p>A future where no rural life is lost due to delayed information, unreachable clinics, or preventable water- and vector-borne diseases.</p>
          </article>
          <article class="card">
            <span class="badge badge-blue">Core Objectives</span>
            <h3 class="card-title mt-1">Measurable Impact</h3>
            <p>Prevent double-booked queues, promote affordable Jan Aushadhi generics, announce village health camps, and empower ASHA/rural citizens with bilingual tools.</p>
          </article>
        </div>
      </section>
    `;
  }

  // ---------- HOSPITALS ----------
  async function renderHospitals(main, app) {
    const e = esc();
    const initialQ = app.state.pendingSearch || '';
    app.state.pendingSearch = '';

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Find Nearby Hospitals, PHCs & Clinics <span class="demo-tag" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);">Demo Directory</span></h1>
          <p>Locate Primary Health Centres, Community Health Centres, and emergency hospitals with services, timings, and map directions.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-field">
              <label for="hosp-q">Search Name, Village or Service</label>
              <input id="hosp-q" type="search" value="${e(initialQ)}" placeholder="e.g. Narsapur, Maternity, X-Ray..." />
            </div>
            <div class="filter-field" style="max-width:190px;">
              <label for="hosp-type">Facility Type</label>
              <select id="hosp-type">
                <option value="All">All Facilities</option>
                <option value="PHC">PHC (Primary Health Centre)</option>
                <option value="CHC">CHC (Community Health Centre)</option>
                <option value="Hospital">General / District Hospital</option>
                <option value="Clinic">Rural Clinic</option>
              </select>
            </div>
            <div class="filter-field" style="max-width:180px;">
              <label for="hosp-district">District</label>
              <select id="hosp-district">
                <option value="All">All Districts</option>
                <option value="Medak">Medak</option>
                <option value="Siddipet">Siddipet</option>
                <option value="Vikarabad">Vikarabad</option>
              </select>
            </div>
            <div>
              <label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:0.88rem;padding-bottom:10px;cursor:pointer;">
                <input id="hosp-emerg" type="checkbox" /> 24x7 Emergency Only
              </label>
            </div>
            <button type="button" id="btn-gps-hosp" class="btn btn-green btn-sm">📍 Use My Location</button>
          </div>

          <div class="map-wrapper">
            <div class="map-toolbar">
              <strong>🗺️ Rural Healthcare Facility Map (OpenStreetMap + Offline Vector Mode)</strong>
              <span id="hosp-count-label" class="text-sm text-muted">Loading...</span>
            </div>
            <div id="hospitals-map"></div>
          </div>

          <div id="hospitals-list" class="grid-3"></div>
        </div>
      </section>
    `;

    let userLoc = null;

    async function loadAndRender() {
      const q = document.getElementById('hosp-q').value.trim();
      const type = document.getElementById('hosp-type').value;
      const district = document.getElementById('hosp-district').value;
      const emerg = document.getElementById('hosp-emerg').checked ? '1' : '';
      const params = new URLSearchParams({ q, type, district, emergency: emerg });

      const data = await window.RHC_API.get(`/api/hospitals?${params.toString()}`);
      let hospitals = data.hospitals || [];
      if (userLoc) {
        hospitals = [...hospitals].sort(
          (a, b) =>
            window.RHC_MAPS.haversineKm(userLoc.lat, userLoc.lng, a.latitude, a.longitude) -
            window.RHC_MAPS.haversineKm(userLoc.lat, userLoc.lng, b.latitude, b.longitude)
        );
      }

      document.getElementById('hosp-count-label').textContent = `Showing ${hospitals.length} healthcare facilities`;
      window.RHC_MAPS.renderMap('hospitals-map', hospitals, {
        kind: 'hospital',
        userLoc,
        lowInternet: document.body.classList.contains('low-internet-mode')
      });

      const listEl = document.getElementById('hospitals-list');
      listEl.innerHTML = hospitals.length
        ? hospitals.map((h) => renderHospitalCard(h, userLoc)).join('')
        : '<div class="card">No hospitals matched your filters. Try clearing search filters.</div>';

      bindDirectoryActions(listEl, app);
    }

    ['hosp-q', 'hosp-type', 'hosp-district', 'hosp-emerg'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', loadAndRender);
      document.getElementById(id)?.addEventListener('change', loadAndRender);
    });

    document.getElementById('btn-gps-hosp')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        app.toast('Geolocation is not supported in this browser.', 'error');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          app.toast('Sorted facilities by distance from your location!', 'success');
          loadAndRender();
        },
        () => {
          // Demo center fallback if location permission denied
          userLoc = { lat: 17.74, lng: 78.28 };
          app.toast('Location access denied — using Narsapur village center for distance demo.', 'success');
          loadAndRender();
        }
      );
    });

    await loadAndRender();
  }

  // ---------- DOCTORS ----------
  async function renderDoctors(main, app) {
    const e = esc();
    const initialQ = app.state.pendingSearch || '';
    const filterHospId = app.state.filterHospitalId || '';
    app.state.pendingSearch = '';
    app.state.filterHospitalId = '';

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Find a Doctor <span class="demo-tag" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);">Demo Profiles</span></h1>
          <p>Search verified rural PHC physicians and visiting district specialists by specialization or hospital.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-field">
              <label for="doc-q">Search Doctor, Qualification, or Hospital</label>
              <input id="doc-q" type="search" value="${e(initialQ)}" placeholder="e.g. Anitha, Pediatrics, Medak..." />
            </div>
            <div class="filter-field" style="max-width:220px;">
              <label for="doc-spec">Specialization</label>
              <select id="doc-spec">
                <option value="All">All Specializations</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Gynecology & Obstetrics">Gynecology & Obstetrics</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Ophthalmology">Ophthalmology</option>
                <option value="Dermatology">Dermatology</option>
              </select>
            </div>
            <div>
              <label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:0.88rem;padding-bottom:10px;cursor:pointer;">
                <input id="doc-avail" type="checkbox" checked /> Available for Booking
              </label>
            </div>
          </div>

          <div id="doctors-grid" class="grid-3"></div>
        </div>
      </section>
    `;

    async function loadDoctors() {
      const q = document.getElementById('doc-q').value.trim();
      const specialization = document.getElementById('doc-spec').value;
      const available = document.getElementById('doc-avail').checked ? '1' : '';
      const params = new URLSearchParams({ q, specialization, available });
      if (filterHospId) params.set('hospital_id', filterHospId);

      const data = await window.RHC_API.get(`/api/doctors?${params.toString()}`);
      const docs = data.doctors || [];
      const grid = document.getElementById('doctors-grid');
      grid.innerHTML = docs.length
        ? docs.map((d) => renderDoctorCard(d, app)).join('')
        : '<div class="card">No doctors matched your search criteria.</div>';
      bindDirectoryActions(grid, app);
    }

    ['doc-q', 'doc-spec', 'doc-avail'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', loadDoctors);
      document.getElementById(id)?.addEventListener('change', loadDoctors);
    });

    await loadDoctors();
  }

  // ---------- ONLINE APPOINTMENT BOOKING ----------
  async function renderBooking(main, app) {
    const e = esc();
    const docData = await window.RHC_API.get('/api/doctors?available=1');
    const doctors = docData.doctors || [];
    const selectedDocId = app.state.bookingDoctorId || (doctors[0] ? doctors[0].id : '');
    const today = new Date().toISOString().split('T')[0];
    const tomorrowDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const user = app.state.user;

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Online Appointment Booking</h1>
          <p>Reserve a confirmed consultation slot in seconds. Duplicate bookings for the same doctor and time slot are automatically prevented.</p>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2" style="align-items:start;">
          <div class="card">
            <h2 class="card-title">Book Your Consultation Slot</h2>
            <form id="booking-form" class="mt-2">
              <div class="form-group">
                <label for="book-doctor">1. Select Doctor *</label>
                <select id="book-doctor" required>
                  ${doctors
                    .map(
                      (d) =>
                        `<option value="${d.id}" ${String(d.id) === String(selectedDocId) ? 'selected' : ''}>${e(d.name)} — ${e(d.specialization)} (${e(d.hospital_name)})</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div class="form-group">
                <label for="book-date">2. Select Appointment Date *</label>
                <input id="book-date" type="date" required min="${today}" value="${tomorrowDate}" />
              </div>

              <div class="form-group">
                <label>3. Choose Available Time Slot * <span id="slot-status-note" class="text-xs text-muted"></span></label>
                <div id="slot-grid" class="slot-grid"></div>
                <input id="book-slot" type="hidden" required />
              </div>

              <div class="form-row-2">
                <div class="form-group">
                  <label for="book-name">Patient Full Name *</label>
                  <input id="book-name" type="text" required value="${e(user ? user.name : '')}" placeholder="Enter patient name" />
                </div>
                <div class="form-group">
                  <label for="book-phone">Mobile Number *</label>
                  <input id="book-phone" type="tel" required value="${e(user ? user.phone : '')}" placeholder="10-digit mobile" />
                </div>
              </div>

              <div class="form-row-2">
                <div class="form-group">
                  <label for="book-email">Email (for confirmation)</label>
                  <input id="book-email" type="email" value="${e(user ? user.email : '')}" placeholder="optional@example.com" />
                </div>
                <div class="form-group">
                  <label for="book-village">Village / Town</label>
                  <input id="book-village" type="text" value="${e(user ? user.village : '')}" placeholder="e.g. Narsapur" />
                </div>
              </div>

              <div class="form-group">
                <label for="book-reason">Symptoms / Reason for Visit</label>
                <textarea id="book-reason" rows="2" placeholder="Briefly describe fever, checkup, follow-up, etc."></textarea>
              </div>

              <p id="booking-error" class="form-error hidden"></p>
              <button type="submit" class="btn btn-primary btn-lg btn-block">Confirm Appointment</button>
            </form>
          </div>

          <div style="display:grid;gap:20px;">
            <div id="booking-confirmation-box" class="card hidden" style="border:2px solid var(--green-500);background:var(--green-50);"></div>

            <div class="card">
              <h2 class="card-title">View or Cancel Appointments</h2>
              <p class="text-sm text-muted">
                ${
                  user
                    ? 'Showing your logged-in patient appointments below.'
                    : 'Log in for 1-click access, or look up a booking using your Booking Code and Mobile Number.'
                }
              </p>
              ${
                !user
                  ? `<form id="guest-lookup-form" class="form-row-2 mt-1">
                      <div class="form-group">
                        <label for="lookup-code">Booking Code</label>
                        <input id="lookup-code" type="text" placeholder="e.g. RHC-2026-1001" required />
                      </div>
                      <div class="form-group">
                        <label for="lookup-phone">Mobile Number</label>
                        <input id="lookup-phone" type="tel" placeholder="10-digit mobile" required />
                      </div>
                      <button type="submit" class="btn btn-outline btn-sm" style="grid-column:span 2;">Find Appointment</button>
                    </form>`
                  : ''
              }
              <div id="my-appointments-list" class="mt-2"></div>
            </div>
          </div>
        </div>
      </section>
    `;

    async function refreshSlots() {
      const doctor_id = document.getElementById('book-doctor').value;
      const date = document.getElementById('book-date').value;
      const slotGrid = document.getElementById('slot-grid');
      const hiddenSlot = document.getElementById('book-slot');
      const note = document.getElementById('slot-status-note');
      hiddenSlot.value = '';
      if (!doctor_id || !date) return;

      try {
        const data = await window.RHC_API.get(`/api/appointments/slots?doctor_id=${doctor_id}&date=${date}`);
        note.textContent = `(${data.open_slots.length} open, ${data.booked_slots.length} already booked)`;
        slotGrid.innerHTML = data.all_slots
          .map((slot) => {
            const isBooked = data.booked_slots.includes(slot);
            return `<button type="button" class="slot-btn" data-slot="${e(slot)}" ${isBooked ? 'disabled title="Already booked"' : ''}>${e(slot)}${isBooked ? ' (Booked)' : ''}</button>`;
          })
          .join('');

        slotGrid.querySelectorAll('.slot-btn:not(:disabled)').forEach((btn) => {
          btn.addEventListener('click', () => {
            slotGrid.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            hiddenSlot.value = btn.getAttribute('data-slot');
          });
        });
      } catch (err) {
        slotGrid.innerHTML = `<span class="text-sm text-muted">${e(err.message)}</span>`;
      }
    }

    async function loadUserAppointments(code = '', phone = '') {
      const container = document.getElementById('my-appointments-list');
      if (!container) return;
      if (!app.state.user && (!code || !phone)) {
        container.innerHTML = '<p class="text-sm text-muted">Enter your booking code & mobile above or log in to manage appointments.</p>';
        return;
      }
      try {
        const url = app.state.user
          ? '/api/appointments/my'
          : `/api/appointments/my?booking_code=${encodeURIComponent(code)}&phone=${encodeURIComponent(phone)}`;
        const data = await window.RHC_API.get(url);
        const list = data.appointments || [];
        if (list.length === 0) {
          container.innerHTML = '<p class="text-sm text-muted">No matching appointments found.</p>';
          return;
        }
        container.innerHTML = list
          .map(
            (a) => `
          <div class="card mb-2" style="padding:14px;box-shadow:none;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${e(a.booking_code)}</strong>
              <span class="badge ${a.status === 'confirmed' ? 'badge-green' : a.status === 'cancelled' ? 'badge-red' : 'badge-amber'}">${e(a.status)}</span>
            </div>
            <div class="text-sm mt-1"><strong>${e(a.doctor_name)}</strong> (${e(a.specialization)})</div>
            <div class="text-xs text-muted">🏥 ${e(a.hospital_name)} • 📅 ${e(a.appointment_date)} at ${e(a.time_slot)}</div>
            ${
              a.status !== 'cancelled' && a.status !== 'completed'
                ? `<div class="mt-1"><button type="button" class="btn btn-danger btn-xs" data-cancel-appt="${a.id}" data-code="${e(a.booking_code)}" data-phone="${e(a.patient_phone)}">Cancel Appointment</button></div>`
                : ''
            }
          </div>
        `
          )
          .join('');

        container.querySelectorAll('[data-cancel-appt]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              await window.RHC_API.patch(`/api/appointments/${btn.getAttribute('data-cancel-appt')}/cancel`, {
                booking_code: btn.getAttribute('data-code'),
                phone: btn.getAttribute('data-phone')
              });
              app.toast('Appointment cancelled. Time slot is now released.', 'success');
              await refreshSlots();
              await loadUserAppointments(code, phone);
            } catch (err) {
              app.toast(err.message, 'error');
            }
          });
        });
      } catch (err) {
        container.innerHTML = `<p class="form-error">${e(err.message)}</p>`;
      }
    }

    document.getElementById('book-doctor')?.addEventListener('change', refreshSlots);
    document.getElementById('book-date')?.addEventListener('change', refreshSlots);

    document.getElementById('guest-lookup-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      loadUserAppointments(
        document.getElementById('lookup-code').value.trim(),
        document.getElementById('lookup-phone').value.trim()
      );
    });

    document.getElementById('booking-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const errEl = document.getElementById('booking-error');
      errEl.classList.add('hidden');
      const time_slot = document.getElementById('book-slot').value;
      if (!time_slot) {
        errEl.textContent = 'Please select an available time slot.';
        errEl.classList.remove('hidden');
        return;
      }

      try {
        const res = await window.RHC_API.post('/api/appointments', {
          doctor_id: Number(document.getElementById('book-doctor').value),
          appointment_date: document.getElementById('book-date').value,
          time_slot,
          patient_name: document.getElementById('book-name').value.trim(),
          patient_phone: document.getElementById('book-phone').value.trim(),
          patient_email: document.getElementById('book-email').value.trim(),
          patient_village: document.getElementById('book-village').value.trim(),
          reason: document.getElementById('book-reason').value.trim()
        });

        const a = res.appointment;
        const box = document.getElementById('booking-confirmation-box');
        box.classList.remove('hidden');
        box.innerHTML = `
          <span class="badge badge-green">✓ Appointment Confirmed</span>
          <h3 style="margin:8px 0 6px;">Booking Code: ${e(a.booking_code)}</h3>
          <p class="text-sm" style="margin:0 0 8px;">
            <strong>Patient:</strong> ${e(a.patient_name)} (${e(a.patient_phone)})<br/>
            <strong>Doctor:</strong> ${e(a.doctor_name)} — ${e(a.specialization)}<br/>
            <strong>Hospital:</strong> ${e(a.hospital_name)}<br/>
            <strong>Date & Time:</strong> ${e(a.appointment_date)} at ${e(a.time_slot)}
          </p>
          <p class="text-xs text-muted" style="margin:0 0 10px;">📩 ${e(res.notification_info)}</p>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Appointment Slip</button>
        `;

        app.toast(`Confirmed! Code: ${a.booking_code}`, 'success');
        app.refreshNotifications();
        await refreshSlots();
        await loadUserAppointments(a.booking_code, a.patient_phone);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
        app.toast(err.message, 'error');
      }
    });

    await refreshSlots();
    await loadUserAppointments();
  }

  // ---------- EMERGENCY ----------
  async function renderEmergency(main) {
    const e = esc();
    const data = await window.RHC_API.get('/api/hospitals?emergency=1');
    const emergHospitals = data.hospitals || [];

    main.innerHTML = `
      <section class="emergency-hero">
        <div class="container">
          <span class="badge" style="background:rgba(255,255,255,0.2);color:#fff;">24x7 Rural Emergency Assistance</span>
          <h1 style="margin:10px 0 8px;font-size:clamp(1.8rem,3.4vw,2.6rem);">Immediate Medical Emergency Help</h1>
          <p style="max-width:740px;opacity:0.95;margin:0;">
            In any life-threatening emergency—accident, chest pain, stroke, snakebite, childbirth complications, or severe burns—contact official emergency services directly without waiting.
          </p>

          <div class="emergency-dial-grid">
            <div class="dial-card">
              <span>🇮🇳 India National Emergency</span>
              <div class="dial-number">112</div>
              <p class="text-sm" style="margin:0;">Unified Police, Fire & Medical Emergency Response (24x7 Free)</p>
              <a href="tel:112" class="btn btn-lg" style="background:#fff;color:#b91c1c;margin-top:auto;">📞 Call 112 Now</a>
            </div>
            <div class="dial-card">
              <span>🚑 Free Emergency Ambulance</span>
              <div class="dial-number">108</div>
              <p class="text-sm" style="margin:0;">State 108 Ambulance with EMT Paramedic Support</p>
              <a href="tel:108" class="btn btn-lg" style="background:#fff;color:#b91c1c;margin-top:auto;">📞 Call 108 Ambulance</a>
            </div>
            <div class="dial-card">
              <span>🏥 Rural Health & Maternal Helpline</span>
              <div class="dial-number">104 / 102</div>
              <p class="text-sm" style="margin:0;">104 Medical Advice Helpline & 102 Janani Shishu Transport</p>
              <a href="tel:104" class="btn btn-lg" style="background:#fff;color:#b91c1c;margin-top:auto;">📞 Call 104 Helpline</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2" style="align-items:start;">
          <div class="card">
            <h2 class="card-title">Step-by-Step Emergency Guidance</h2>
            <ol style="padding-left:20px;display:grid;gap:10px;margin:10px 0 0;">
              <li><strong>Dial 112 or 108 immediately:</strong> Stay on the line and speak clearly.</li>
              <li><strong>Share exact village landmarks:</strong> Mention Mandal, Panchayat office, temple, or highway milestone so the ambulance finds you fast.</li>
              <li><strong>Snakebite Do’s & Don’ts:</strong> Keep the limb still and below heart level. Do NOT cut, burn, apply tourniquets, or suck venom.</li>
              <li><strong>Chest pain / Unconsciousness:</strong> Loosen tight clothing, keep airway clear, do not force water if unconscious.</li>
            </ol>
          </div>
          <div class="card" style="background:var(--red-50);border-color:#fecaca;">
            <h2 class="card-title" style="color:var(--red-700);">Important Safety Reminder</h2>
            <p>Do not rely on online booking forms or chat assistants during an acute medical emergency. Always call <strong>112</strong> or <strong>108</strong> or proceed directly to the nearest 24x7 emergency center below.</p>
          </div>
        </div>

        <div class="container mt-3">
          <h2 class="section-title">Nearby 24x7 Emergency Facilities <span class="demo-tag">Sample Demo Directory</span></h2>
          <div class="grid-3 mt-2">
            ${emergHospitals
              .map(
                (h) => `
              <article class="card" style="border-left:4px solid var(--red-600);">
                <div class="card-header">
                  <h3 class="card-title">${e(h.name)}</h3>
                  <span class="badge badge-red">${e(h.facility_type)}</span>
                </div>
                <p class="text-sm" style="margin:0 0 6px;">📍 ${e(h.address)}</p>
                <p class="text-sm" style="margin:0 0 6px;"><strong>Emergency Desk:</strong> ${e(h.emergency_phone || h.phone)}</p>
                <p class="text-sm text-muted" style="margin:0 0 12px;">${e(h.services)}</p>
                <div class="card-footer">
                  <a href="tel:${e(h.phone)}" class="btn btn-danger btn-sm">📞 Call Hospital</a>
                  <a href="${window.RHC_MAPS.getDirectionsUrl(h.latitude, h.longitude, h.name)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Directions ↗</a>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // ---------- HEALTH AWARENESS (EN / TELUGU) ----------
  function renderAwareness(main, app) {
    const e = esc();
    const isTe = window.RHC_I18N.lang === 'te';
    const articles = window.RHC_I18N.AWARENESS_ARTICLES;

    main.innerHTML = `
      <section class="page-banner">
        <div class="container" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
          <div>
            <h1>${isTe ? 'గ్రామీణ ఆరోగ్య అవగాహన' : 'Rural Health Awareness'}</h1>
            <p>${
              isTe
                ? 'గ్రామీణ ప్రజలకు సులభంగా అర్థమయ్యే విధంగా తెలుగు మరియు ఆంగ్ల భాషలలో ఆరోగ్య సమాచారం.'
                : 'Essential preventive healthcare, hygiene, maternal & child health, nutrition, and clean water guides in English & Telugu.'
            }</p>
          </div>
          <button type="button" id="awareness-lang-switch" class="btn btn-lg" style="background:#fff;color:#075985;">
            🌐 ${isTe ? 'Switch to English' : 'తెలుగులో చదవండి (Read in Telugu)'}
          </button>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="grid-2">
            ${articles
              .map((art) => {
                const title = isTe ? art.title_te : art.title;
                const cat = isTe ? art.category_te : art.category;
                const summary = isTe ? art.summary_te : art.summary;
                const pts = isTe ? art.points_te : art.points;
                return `
                  <article class="card">
                    <div class="card-header">
                      <div>
                        <span class="badge badge-green">${art.icon} ${e(cat)}</span>
                        <h2 class="card-title mt-1">${e(title)}</h2>
                      </div>
                      <button type="button" class="btn btn-outline btn-xs" data-speak-article="${e(art.id)}">🔊 Listen</button>
                    </div>
                    <p class="text-sm text-muted" style="margin:0 0 10px;">${e(summary)}</p>
                    <ul style="padding-left:18px;margin:0;display:grid;gap:7px;font-size:0.94rem;">
                      ${pts.map((p) => `<li>${e(p)}</li>`).join('')}
                    </ul>
                  </article>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;

    document.getElementById('awareness-lang-switch')?.addEventListener('click', () => {
      app.toggleLanguage();
    });

    main.querySelectorAll('[data-speak-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-speak-article');
        const art = articles.find((a) => a.id === id);
        if (!art) return;
        const text = isTe
          ? `${art.title_te}. ${art.summary_te}. ${art.points_te.join('. ')}`
          : `${art.title}. ${art.summary}. ${art.points.join('. ')}`;
        window.RHC_ASSISTANT.speakText(text, isTe ? 'te' : 'en');
        app.toast(isTe ? 'తెలుగులో వినిపిస్తోంది...' : 'Reading article aloud...', 'success');
      });
    });
  }

  // ---------- GOVERNMENT SCHEMES ----------
  function renderSchemes(main, app) {
    const e = esc();
    const isTe = window.RHC_I18N.lang === 'te';
    const schemes = window.RHC_I18N.GOVT_SCHEMES;

    main.innerHTML = `
      <section class="page-banner">
        <div class="container" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
          <div>
            <h1>${isTe ? 'ప్రభుత్వ ఆరోగ్య పథకాలు' : 'Government Healthcare Schemes'}</h1>
            <p>${
              isTe
                ? 'ఆయుష్మాన్ భారత్ PM-JAY, ఆరోగ్యశ్రీ మరియు ఇతర ప్రభుత్వ ఆరోగ్య పథకాల అర్హత, ప్రయోజనాలు మరియు అధికారిక లింకులు.'
                : 'Eligibility, cashless benefits, and official application links for Ayushman Bharat PM-JAY and state rural health schemes.'
            }</p>
          </div>
          <button type="button" id="schemes-lang-switch" class="btn btn-lg" style="background:#fff;color:#075985;">
            🌐 ${isTe ? 'Switch to English' : 'తెలుగులో చూడండి (Telugu)'}
          </button>
        </div>
      </section>

      <section class="section">
        <div class="container" style="display:grid;gap:20px;">
          ${schemes
            .map((s) => {
              const name = isTe ? s.name_te : s.name;
              const level = isTe ? s.level_te : s.level;
              const coverage = isTe ? s.coverage_te : s.coverage;
              const elig = isTe ? s.eligibility_te : s.eligibility;
              const bens = isTe ? s.benefits_te : s.benefits;
              return `
                <article class="card">
                  <div class="card-header">
                    <div>
                      <span class="badge badge-blue">${e(level)}</span>
                      <h2 class="card-title mt-1">${e(name)}</h2>
                    </div>
                    <span class="badge badge-green">${e(coverage)}</span>
                  </div>
                  <p class="text-sm" style="margin:0 0 8px;"><strong>${isTe ? 'అర్హత:' : 'Eligibility:'}</strong> ${e(elig)}</p>
                  <p class="text-sm" style="margin:0 0 6px;"><strong>${isTe ? 'ప్రధాన ప్రయోజనాలు:' : 'Key Benefits:'}</strong></p>
                  <ul style="padding-left:20px;margin:0 0 12px;display:grid;gap:5px;font-size:0.93rem;">
                    ${bens.map((b) => `<li>${e(b)}</li>`).join('')}
                  </ul>
                  <p class="text-xs text-muted" style="margin:0 0 12px;"><strong>${isTe ? 'దరఖాస్తు విధానం:' : 'How to Apply:'}</strong> ${e(s.applySteps)}</p>
                  <div class="card-footer" style="padding-top:6px;">
                    <a href="${e(s.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                      ${isTe ? 'అధికారిక వెబ్‌సైట్ తెరవండి ↗' : 'Official Portal & Apply ↗'}
                    </a>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `;

    document.getElementById('schemes-lang-switch')?.addEventListener('click', () => {
      app.toggleLanguage();
    });
  }

  // ---------- PHARMACIES ----------
  async function renderPharmacies(main) {
    const e = esc();
    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Medicine & Pharmacy Locator <span class="demo-tag" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);">Demo Directory</span></h1>
          <p>Locate Jan Aushadhi Kendras (affordable generic medicines up to 80% cheaper) and 24x7 rural medical stores.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-field">
              <label for="pharm-q">Search Medicine, Store, or Village</label>
              <input id="pharm-q" type="search" placeholder="e.g. Insulin, ORS, Narsapur, Jan Aushadhi..." />
            </div>
            <div class="filter-field" style="max-width:230px;">
              <label for="pharm-type">Store Type</label>
              <select id="pharm-type">
                <option value="All">All Pharmacies</option>
                <option value="Jan Aushadhi Kendra">Jan Aushadhi Kendra</option>
                <option value="24x7 Medical Store">24x7 Medical Store</option>
                <option value="Rural Pharmacy">Rural Pharmacy</option>
              </select>
            </div>
            <div>
              <label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:0.88rem;padding-bottom:10px;cursor:pointer;">
                <input id="pharm-24" type="checkbox" /> Open 24x7 Only
              </label>
            </div>
          </div>

          <div class="map-wrapper">
            <div class="map-toolbar">
              <strong>💊 Pharmacy & Jan Aushadhi Map</strong>
              <span id="pharm-count-label" class="text-sm text-muted">Loading...</span>
            </div>
            <div id="pharmacies-map"></div>
          </div>

          <div id="pharmacies-list" class="grid-2"></div>
        </div>
      </section>
    `;

    async function loadPharmacies() {
      const q = document.getElementById('pharm-q').value.trim();
      const type = document.getElementById('pharm-type').value;
      const only24x7 = document.getElementById('pharm-24').checked ? '1' : '';
      const params = new URLSearchParams({ q, type, only24x7 });
      const data = await window.RHC_API.get(`/api/pharmacies?${params.toString()}`);
      const list = data.pharmacies || [];

      document.getElementById('pharm-count-label').textContent = `Showing ${list.length} pharmacies`;
      window.RHC_MAPS.renderMap('pharmacies-map', list, {
        kind: 'pharmacy',
        lowInternet: document.body.classList.contains('low-internet-mode')
      });

      document.getElementById('pharmacies-list').innerHTML = list.length
        ? list
            .map(
              (p) => `
          <article class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${e(p.name)}</h3>
                <span class="text-xs text-muted">📍 ${e(p.address)}</span>
              </div>
              <span class="badge ${p.is_24x7 ? 'badge-green' : 'badge-blue'}">${e(p.store_type)}</span>
            </div>
            <p class="text-sm" style="margin:0 0 8px;"><strong>Available Stock:</strong> ${e(p.medicines_available)}</p>
            <p class="text-sm text-muted" style="margin:0 0 10px;">🕒 ${e(p.operating_hours)}</p>
            <div class="card-footer">
              <a href="tel:${e(p.phone)}" class="btn btn-outline btn-sm">📞 ${e(p.phone)}</a>
              <a href="${window.RHC_MAPS.getDirectionsUrl(p.latitude, p.longitude, p.name)}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm">Directions ↗</a>
            </div>
          </article>
        `
            )
            .join('')
        : '<div class="card">No pharmacies found for your filter.</div>';
    }

    ['pharm-q', 'pharm-type', 'pharm-24'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', loadPharmacies);
      document.getElementById(id)?.addEventListener('change', loadPharmacies);
    });
    await loadPharmacies();
  }

  // ---------- HEALTH CAMPS ----------
  async function renderCamps(main, app) {
    const e = esc();
    const isTe = window.RHC_I18N.lang === 'te';
    const data = await window.RHC_API.get('/api/camps');
    const camps = data.camps || [];
    const user = app.state.user;

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Rural Healthcare Camp Announcements <span class="demo-tag" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);">Demo Schedule</span></h1>
          <p>Free village eye screening, maternal health, immunization drives, and diabetes/BP camps.</p>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2">
          ${camps
            .map(
              (c) => `
            <article class="card">
              <div class="card-header">
                <div>
                  <span class="badge badge-green">⛺ ${e(c.camp_type)} • ${e(c.camp_date)}</span>
                  <h2 class="card-title mt-1">${e(isTe ? c.title_te : c.title)}</h2>
                </div>
                <span class="badge badge-blue">${e(c.registrations_count)} registered</span>
              </div>
              <p class="text-sm" style="margin:0 0 6px;">📍 <strong>Location:</strong> ${e(c.location)} (${e(c.district)})</p>
              <p class="text-sm" style="margin:0 0 6px;">🕒 <strong>Timing:</strong> ${e(c.timing)}</p>
              <p class="text-sm" style="margin:0 0 6px;">🏥 <strong>Organizer:</strong> ${e(c.organizer)}</p>
              <p class="text-sm text-muted" style="margin:0 0 12px;"><strong>Free Services:</strong> ${e(c.services)}</p>

              <form class="camp-reg-form" data-camp-id="${c.id}" style="border-top:1px solid var(--slate-200);padding-top:12px;">
                <div class="form-row-3">
                  <input name="patient_name" type="text" required placeholder="Your Name" value="${e(user ? user.name : '')}" style="padding:8px;border:1px solid var(--slate-300);border-radius:8px;" />
                  <input name="phone" type="tel" required placeholder="10-digit Mobile" value="${e(user ? user.phone : '')}" style="padding:8px;border:1px solid var(--slate-300);border-radius:8px;" />
                  <input name="village" type="text" required placeholder="Village" value="${e(user ? user.village : '')}" style="padding:8px;border:1px solid var(--slate-300);border-radius:8px;" />
                </div>
                <button type="submit" class="btn btn-primary btn-sm mt-1">Register for Free Camp</button>
              </form>
            </article>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    main.querySelectorAll('.camp-reg-form').forEach((form) => {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const campId = form.getAttribute('data-camp-id');
        const fd = new FormData(form);
        try {
          await window.RHC_API.post(`/api/camps/${campId}/register`, {
            patient_name: fd.get('patient_name'),
            phone: fd.get('phone'),
            village: fd.get('village')
          });
          app.toast('Registered for the healthcare camp!', 'success');
          app.refreshNotifications();
          renderCamps(main, app);
        } catch (err) {
          app.toast(err.message, 'error');
        }
      });
    });
  }

  // ---------- RURAL HEALTH STATS ----------
  async function renderStats(main) {
    const data = await window.RHC_API.get('/api/stats/summary');
    const t = data.totals || {};

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Rural Healthcare Statistics Dashboard</h1>
          <p>Live platform metrics across connected hospitals, specialists, rural health camps, and patient appointments.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="stats-grid mb-2">
            <div class="stat-card"><div class="stat-num">${t.hospitals || 0}</div><div class="stat-label">Hospitals & PHCs</div></div>
            <div class="stat-card green"><div class="stat-num">${t.doctors || 0}</div><div class="stat-label">Active Doctors</div></div>
            <div class="stat-card"><div class="stat-num">${t.pharmacies || 0}</div><div class="stat-label">Pharmacies & Jan Aushadhi</div></div>
            <div class="stat-card green"><div class="stat-num">${t.appointments || 0}</div><div class="stat-label">Total Appointments</div></div>
          </div>

          <div class="grid-2 mt-3">
            <div class="chart-card">
              <h3 class="card-title">Appointments by Medical Specialization</h3>
              <div class="chart-canvas-wrap"><canvas id="stats-spec-chart"></canvas></div>
            </div>
            <div class="chart-card">
              <h3 class="card-title">Healthcare Facilities Distribution</h3>
              <div class="chart-canvas-wrap"><canvas id="stats-fac-chart"></canvas></div>
            </div>
          </div>
        </div>
      </section>
    `;

    const spec = data.bySpecialization || [];
    const fac = data.byFacilityType || [];
    window.RHC_CHARTS.renderChart(
      'stats-spec-chart',
      'bar',
      spec.map((s) => s.label),
      spec.map((s) => s.count),
      'Appointments'
    );
    window.RHC_CHARTS.renderChart(
      'stats-fac-chart',
      'doughnut',
      fac.map((f) => f.label),
      fac.map((f) => f.count),
      'Facilities'
    );
  }

  // ---------- CONTACT & FAQ ----------
  function renderContact(main, app) {
    const e = esc();
    const user = app.state.user;
    const faqs = window.RHC_I18N.FAQS;

    main.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <h1>Contact Us, Feedback & FAQ</h1>
          <p>Reach our rural support desk, share clinic feedback, report issues, or browse frequently asked questions.</p>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2" style="align-items:start;">
          <div class="card">
            <h2 class="card-title">Send Message / Feedback / Complaint</h2>
            <form id="contact-form" class="mt-2">
              <div class="form-row-2">
                <div class="form-group">
                  <label for="fb-name">Full Name *</label>
                  <input id="fb-name" type="text" required value="${e(user ? user.name : '')}" />
                </div>
                <div class="form-group">
                  <label for="fb-phone">Mobile Number</label>
                  <input id="fb-phone" type="tel" value="${e(user ? user.phone : '')}" />
                </div>
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label for="fb-email">Email Address *</label>
                  <input id="fb-email" type="email" required value="${e(user ? user.email : '')}" />
                </div>
                <div class="form-group">
                  <label for="fb-category">Category *</label>
                  <select id="fb-category">
                    <option value="feedback">Platform Feedback</option>
                    <option value="contact">General Inquiry</option>
                    <option value="complaint">Hospital / Service Complaint</option>
                  </select>
                </div>
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label for="fb-subject">Subject *</label>
                  <input id="fb-subject" type="text" required placeholder="Brief summary" />
                </div>
                <div class="form-group">
                  <label for="fb-rating">Rating (1-5)</label>
                  <select id="fb-rating">
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Needs Improvement</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label for="fb-message">Message *</label>
                <textarea id="fb-message" rows="4" required placeholder="Write your message, suggestion, or complaint..."></textarea>
              </div>
              <p id="fb-error" class="form-error hidden"></p>
              <div id="fb-success" class="form-success hidden mb-2"></div>
              <button type="submit" class="btn btn-primary btn-block">Submit Message</button>
            </form>
          </div>

          <div style="display:grid;gap:20px;">
            <div class="card">
              <h2 class="card-title">Rural Helpdesk Contact Information</h2>
              <ul class="doc-meta-list" style="font-size:0.96rem;">
                <li>✉️ <strong>Email:</strong> support@ruralhealthconnect.org</li>
                <li>📞 <strong>Community Support Line:</strong> +91 040-2345-6789 (Demo)</li>
                <li>🚨 <strong>Medical Emergency:</strong> <a href="tel:112">112</a> / <a href="tel:108">108</a></li>
                <li>📍 <strong>Hub Office:</strong> Rural Health Resource Center, Medak District (Demo)</li>
              </ul>
            </div>

            <div>
              <h2 class="section-title" style="font-size:1.35rem;margin-bottom:12px;">Frequently Asked Questions</h2>
              ${faqs
                .map(
                  (f, i) => `
                <div class="faq-item ${i === 0 ? 'open' : ''}">
                  <button type="button" class="faq-q"><span>${e(f.q)}</span><span>▾</span></button>
                  <div class="faq-a">${e(f.a)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.parentElement.classList.toggle('open');
      });
    });

    document.getElementById('contact-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const errEl = document.getElementById('fb-error');
      const okEl = document.getElementById('fb-success');
      errEl.classList.add('hidden');
      okEl.classList.add('hidden');
      try {
        const res = await window.RHC_API.post('/api/feedback', {
          name: document.getElementById('fb-name').value.trim(),
          phone: document.getElementById('fb-phone').value.trim(),
          email: document.getElementById('fb-email').value.trim(),
          category: document.getElementById('fb-category').value,
          subject: document.getElementById('fb-subject').value.trim(),
          rating: Number(document.getElementById('fb-rating').value),
          message: document.getElementById('fb-message').value.trim()
        });
        okEl.textContent = res.message;
        okEl.classList.remove('hidden');
        document.getElementById('fb-subject').value = '';
        document.getElementById('fb-message').value = '';
        app.toast('Feedback submitted!', 'success');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    });
  }

  // ---------- SHARED DIRECTORY BUTTON BINDINGS ----------
  function bindDirectoryActions(container, app) {
    container.querySelectorAll('[data-view-doctor]').forEach((btn) => {
      btn.addEventListener('click', () => app.openDoctorModal(btn.getAttribute('data-view-doctor')));
    });
    container.querySelectorAll('[data-book-doctor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.state.bookingDoctorId = btn.getAttribute('data-book-doctor');
        app.navigate('booking');
      });
    });
    container.querySelectorAll('[data-hosp-doctors]').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.state.filterHospitalId = btn.getAttribute('data-hosp-doctors');
        app.navigate('doctors');
      });
    });
  }

  window.RHC_PAGES = {
    home: renderHome,
    about: renderAbout,
    hospitals: renderHospitals,
    doctors: renderDoctors,
    booking: renderBooking,
    emergency: renderEmergency,
    awareness: renderAwareness,
    schemes: renderSchemes,
    pharmacies: renderPharmacies,
    camps: renderCamps,
    stats: renderStats,
    contact: renderContact
  };
})();
