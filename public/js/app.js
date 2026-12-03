(function () {
  const esc = () => window.RHC_API.escapeHtml;

  const app = {
    state: {
      route: 'home',
      user: null,
      pendingSearch: '',
      filterHospitalId: '',
      bookingDoctorId: '',
      adminTab: 'analytics',
      lowInternet: localStorage.getItem('rhc_low_net') === '1'
    },

    toast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      el.className = `toast ${type}`;
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => el.remove(), 3600);
    },

    setUser(user) {
      this.state.user = user || null;
      const dashLink = document.getElementById('nav-dashboard-link');
      const adminLink = document.getElementById('nav-admin-link');
      const authOpen = document.getElementById('btn-auth-open');
      const logoutBtn = document.getElementById('btn-logout');
      const nameSpan = document.getElementById('nav-user-name');

      if (user) {
        authOpen?.classList.add('hidden');
        logoutBtn?.classList.remove('hidden');
        dashLink?.classList.remove('hidden');
        if (nameSpan) nameSpan.textContent = user.name.split(' ')[0];
        if (user.role === 'admin') {
          adminLink?.classList.remove('hidden');
        } else {
          adminLink?.classList.add('hidden');
        }
      } else {
        authOpen?.classList.remove('hidden');
        logoutBtn?.classList.add('hidden');
        dashLink?.classList.add('hidden');
        adminLink?.classList.add('hidden');
      }
    },

    applyLowInternetMode(enabled) {
      this.state.lowInternet = Boolean(enabled);
      localStorage.setItem('rhc_low_net', enabled ? '1' : '0');
      document.body.classList.toggle('low-internet-mode', enabled);
      document.getElementById('low-net-banner')?.classList.toggle('hidden', !enabled);
      document.getElementById('btn-low-internet')?.classList.toggle('active', enabled);
    },

    toggleLanguage() {
      const next = window.RHC_I18N.lang === 'en' ? 'te' : 'en';
      window.RHC_I18N.setLang(next);
      this.renderRoute();
    },

    openAuthModal(tab = 'login') {
      const modal = document.getElementById('auth-modal');
      modal?.classList.remove('hidden');
      this.switchAuthTab(tab);
    },

    closeAuthModal() {
      document.getElementById('auth-modal')?.classList.add('hidden');
    },

    switchAuthTab(tab) {
      document.querySelectorAll('[data-auth-tab]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-auth-tab') === tab);
      });
      document.getElementById('login-form')?.classList.toggle('hidden', tab !== 'login');
      document.getElementById('register-form')?.classList.toggle('hidden', tab !== 'register');
      document.getElementById('login-error')?.classList.add('hidden');
      document.getElementById('register-error')?.classList.add('hidden');
    },

    async openDoctorModal(doctorId) {
      const e = esc();
      const modal = document.getElementById('doctor-modal');
      const body = document.getElementById('doctor-modal-body');
      modal?.classList.remove('hidden');
      body.innerHTML = '<div class="loading-state"><div class="spinner"></div></div>';
      try {
        const data = await window.RHC_API.get(`/api/doctors/${doctorId}`);
        const d = data.doctor;
        const h = data.hospital;
        const feeText = d.consultation_fee === 0 ? 'Free (Govt PHC/Hospital)' : `₹${d.consultation_fee}`;
        body.innerHTML = `
          <div class="doc-top">
            <img src="${e(d.avatar_url)}" alt="${e(d.name)}" class="doc-avatar" width="84" height="84" />
            <div>
              <h3 style="margin:0 0 4px;">${e(d.name)} ${d.is_demo ? '<span class="demo-tag">Demo</span>' : ''}</h3>
              <span class="badge badge-blue">${e(d.specialization)}</span>
              <div class="text-sm text-muted mt-1">${e(d.qualification)} • ${d.experience_years} years experience</div>
            </div>
          </div>
          <p>${e(d.bio)}</p>
          <ul class="doc-meta-list">
            <li>🏥 <strong>Hospital:</strong> ${e(d.hospital_name)}</li>
            <li>📍 <strong>Address:</strong> ${e(h ? h.address : '')}</li>
            <li>🗓️ <strong>Consultation Days:</strong> ${e(d.consultation_days)}</li>
            <li>🕒 <strong>Hours:</strong> ${e(d.availability_hours)}</li>
            <li>🗣️ <strong>Languages:</strong> ${e(d.languages)}</li>
            <li>💰 <strong>Consultation Fee:</strong> ${e(feeText)}</li>
          </ul>
          <div class="mt-2" style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" id="modal-book-btn" class="btn btn-primary" ${d.is_available ? '' : 'disabled'}>📅 Book Appointment with ${e(d.name)}</button>
            <button type="button" id="modal-close-btn2" class="btn btn-ghost">Close</button>
          </div>
        `;
        document.getElementById('modal-book-btn')?.addEventListener('click', () => {
          modal.classList.add('hidden');
          this.state.bookingDoctorId = d.id;
          this.navigate('booking');
        });
        document.getElementById('modal-close-btn2')?.addEventListener('click', () => modal.classList.add('hidden'));
      } catch (err) {
        body.innerHTML = `<p class="form-error">${e(err.message)}</p>`;
      }
    },

    async refreshNotifications() {
      const e = esc();
      try {
        const data = await window.RHC_API.get('/api/notifications');
        const list = data.notifications || [];
        const unread = list.filter((n) => !n.is_read).length;
        const badge = document.getElementById('notif-badge');
        if (badge) {
          badge.textContent = String(unread);
          badge.classList.toggle('hidden', unread === 0);
        }
        const listEl = document.getElementById('notif-list');
        if (listEl) {
          const isTe = window.RHC_I18N.lang === 'te';
          listEl.innerHTML = list.length
            ? list
                .map(
                  (n) => `
              <div class="notif-item ${n.is_read ? '' : 'unread'}" data-notif-id="${n.id}">
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <strong>${e(isTe && n.title_te ? n.title_te : n.title)}</strong>
                  <span class="badge badge-slate">${e(n.channel)}</span>
                </div>
                <p class="text-sm mt-1" style="margin-bottom:4px;">${e(isTe && n.message_te ? n.message_te : n.message)}</p>
                <span class="text-xs text-muted">${e(n.created_at)}</span>
              </div>
            `
                )
                .join('')
            : '<p class="text-muted">No alerts right now.</p>';

          listEl.querySelectorAll('[data-notif-id]').forEach((item) => {
            item.addEventListener('click', async () => {
              const id = item.getAttribute('data-notif-id');
              await window.RHC_API.post(`/api/notifications/${id}/read`, {});
              item.classList.remove('unread');
              this.refreshNotifications();
            });
          });
        }
      } catch {
        // ignore
      }
    },

    navigate(route) {
      const cleanRoute = route || 'home';
      this.state.route = cleanRoute;
      if (window.location.hash !== `#${cleanRoute}`) {
        window.location.hash = cleanRoute;
      } else {
        this.renderRoute();
      }
      document.getElementById('main-nav')?.classList.remove('open');
      document.querySelector('.nav-dropdown')?.classList.remove('open');
    },

    async renderRoute() {
      const hashRoute = (window.location.hash || '#home').replace('#', '').split('?')[0] || 'home';
      this.state.route = hashRoute;

      document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
        link.classList.toggle('active', link.getAttribute('data-route') === hashRoute);
      });

      const main = document.getElementById('app-main');
      if (!main) return;

      const renderer = window.RHC_PAGES[hashRoute] || window.RHC_DASHBOARDS[hashRoute] || window.RHC_PAGES.home;
      try {
        await renderer(main, this);
        window.scrollTo({ top: 0, behavior: this.state.lowInternet ? 'auto' : 'smooth' });
      } catch (err) {
        main.innerHTML = `<div class="container section"><div class="card"><p class="form-error">Failed to load page: ${esc()(err.message)}</p></div></div>`;
      }
    },

    bindGlobalEvents() {
      // Hash & route click delegation
      window.addEventListener('hashchange', () => this.renderRoute());

      document.body.addEventListener('click', (ev) => {
        const routeEl = ev.target.closest('[data-route]');
        if (routeEl) {
          ev.preventDefault();
          this.navigate(routeEl.getAttribute('data-route'));
        }
      });

      // Mobile menu & dropdown
      const mobileBtn = document.getElementById('mobile-menu-btn');
      const mainNav = document.getElementById('main-nav');
      mobileBtn?.addEventListener('click', () => {
        const open = mainNav.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', String(open));
      });

      const dropTrigger = document.getElementById('more-menu-btn');
      dropTrigger?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const parent = dropTrigger.closest('.nav-dropdown');
        const open = parent.classList.toggle('open');
        dropTrigger.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', () => {
        document.querySelector('.nav-dropdown')?.classList.remove('open');
      });

      // Utility toggles
      document.getElementById('btn-lang-toggle')?.addEventListener('click', () => this.toggleLanguage());
      document.getElementById('btn-low-internet')?.addEventListener('click', () => {
        this.applyLowInternetMode(!this.state.lowInternet);
        this.toast(
          this.state.lowInternet
            ? 'Low-Internet Mode enabled (lightweight vector maps & offline cache).'
            : 'Standard Rich Mode enabled.',
          'success'
        );
        this.renderRoute();
      });

      // Auth modal
      document.getElementById('btn-auth-open')?.addEventListener('click', () => this.openAuthModal('login'));
      document.getElementById('auth-modal-close')?.addEventListener('click', () => this.closeAuthModal());
      document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
        btn.addEventListener('click', () => this.switchAuthTab(btn.getAttribute('data-auth-tab')));
      });

      document.getElementById('fill-demo-patient')?.addEventListener('click', () => {
        document.getElementById('login-email').value = 'ravi.kumar@village.demo';
        document.getElementById('login-password').value = 'Patient@123';
      });
      document.getElementById('fill-demo-admin')?.addEventListener('click', () => {
        document.getElementById('login-email').value = 'admin@ruralhealth.demo';
        document.getElementById('login-password').value = 'Admin@123';
      });

      document.getElementById('login-form')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const errEl = document.getElementById('login-error');
        errEl.classList.add('hidden');
        try {
          const res = await window.RHC_API.post('/api/auth/login', {
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
          });
          this.setUser(res.user);
          this.closeAuthModal();
          this.refreshNotifications();
          this.toast(`Welcome back, ${res.user.name}!`, 'success');
          this.navigate(res.user.role === 'admin' ? 'admin' : 'dashboard');
        } catch (err) {
          errEl.textContent = err.message;
          errEl.classList.remove('hidden');
        }
      });

      document.getElementById('register-form')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const errEl = document.getElementById('register-error');
        errEl.classList.add('hidden');
        try {
          const res = await window.RHC_API.post('/api/auth/register', {
            name: document.getElementById('reg-name').value.trim(),
            phone: document.getElementById('reg-phone').value.trim(),
            email: document.getElementById('reg-email').value.trim(),
            password: document.getElementById('reg-password').value,
            village: document.getElementById('reg-village').value.trim(),
            district: document.getElementById('reg-district').value.trim(),
            age: document.getElementById('reg-age').value,
            gender: document.getElementById('reg-gender').value,
            blood_group: document.getElementById('reg-blood').value
          });
          this.setUser(res.user);
          this.closeAuthModal();
          this.refreshNotifications();
          this.toast('Account created! Welcome to Rural Healthcare Connect.', 'success');
          this.navigate('dashboard');
        } catch (err) {
          errEl.textContent = err.message;
          errEl.classList.remove('hidden');
        }
      });

      document.getElementById('btn-logout')?.addEventListener('click', async () => {
        await window.RHC_API.post('/api/auth/logout', {});
        this.setUser(null);
        this.refreshNotifications();
        this.toast('Logged out successfully.', 'success');
        this.navigate('home');
      });

      // Doctor modal close
      document.getElementById('doctor-modal-close')?.addEventListener('click', () => {
        document.getElementById('doctor-modal')?.classList.add('hidden');
      });

      // Notifications drawer
      const notifDrawer = document.getElementById('notif-drawer');
      document.getElementById('btn-notifications')?.addEventListener('click', () => {
        notifDrawer?.classList.remove('hidden');
        this.refreshNotifications();
      });
      document.getElementById('notif-close')?.addEventListener('click', () => notifDrawer?.classList.add('hidden'));
      document.getElementById('btn-enable-browser-notif')?.addEventListener('click', async () => {
        if (!('Notification' in window)) {
          this.toast('Browser notifications are not supported on this device.', 'error');
          return;
        }
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('Rural Healthcare Connect', {
            body: 'Health awareness & appointment alerts are now enabled!'
          });
          this.toast('Browser alerts enabled!', 'success');
        } else {
          this.toast('Notification permission was not granted.', 'error');
        }
      });
    },

    async init() {
      window.RHC_I18N.setLang(window.RHC_I18N.lang);
      this.applyLowInternetMode(this.state.lowInternet);
      this.bindGlobalEvents();
      window.RHC_ASSISTANT.initAssistantAndVoice((route) => this.navigate(route));

      try {
        const me = await window.RHC_API.get('/api/auth/me');
        this.setUser(me.user);
      } catch {
        this.setUser(null);
      }

      await this.refreshNotifications();
      await this.renderRoute();
    }
  };

  document.addEventListener('DOMContentLoaded', () => app.init());
})();
