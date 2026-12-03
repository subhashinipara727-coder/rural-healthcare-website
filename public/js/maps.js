(function () {
  let activeLeafletMap = null;

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getDirectionsUrl(lat, lng, name) {
    const q = encodeURIComponent(`${lat},${lng} (${name})`);
    return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  }

  function getOsmUrl(lat, lng) {
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=14/${lat}/${lng}`;
  }

  function renderInteractiveSvgMap(container, items, kind = 'hospital', userLoc = null) {
    if (!container) return;
    if (!items || items.length === 0) {
      container.innerHTML = `<div class="svg-map-box" style="display:flex;align-items:center;justify-content:center;color:#475569;font-weight:700;">No locations match current filters.</div>`;
      return;
    }

    const lats = items.map((i) => Number(i.latitude));
    const lngs = items.map((i) => Number(i.longitude));
    if (userLoc) {
      lats.push(userLoc.lat);
      lngs.push(userLoc.lng);
    }
    const minLat = Math.min(...lats) - 0.08;
    const maxLat = Math.max(...lats) + 0.08;
    const minLng = Math.min(...lngs) - 0.08;
    const maxLng = Math.max(...lngs) + 0.08;

    const project = (lat, lng) => {
      const x = ((lng - minLng) / Math.max(0.01, maxLng - minLng)) * 780 + 60;
      const y = 330 - ((lat - minLat) / Math.max(0.01, maxLat - minLat)) * 270;
      return { x: Math.round(x), y: Math.round(y) };
    };

    const esc = window.RHC_API.escapeHtml;
    const pinsSvg = items
      .map((item, idx) => {
        const pt = project(Number(item.latitude), Number(item.longitude));
        const color =
          kind === 'pharmacy'
            ? item.is_24x7
              ? '#059669'
              : '#0284c7'
            : item.has_emergency
            ? '#dc2626'
            : '#0284c7';
        const shortName = esc(item.village_town || item.name).slice(0, 18);
        return `
          <g class="svg-pin" data-idx="${idx}" style="cursor:pointer;">
            <circle cx="${pt.x}" cy="${pt.y}" r="14" fill="${color}" fill-opacity="0.18"/>
            <circle cx="${pt.x}" cy="${pt.y}" r="8" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
            <rect x="${pt.x - 48}" y="${pt.y + 12}" width="96" height="20" rx="6" fill="#ffffff" stroke="#cbd5e1"/>
            <text x="${pt.x}" y="${pt.y + 26}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${shortName}</text>
          </g>
        `;
      })
      .join('');

    let userSvg = '';
    if (userLoc) {
      const upt = project(userLoc.lat, userLoc.lng);
      userSvg = `
        <g>
          <circle cx="${upt.x}" cy="${upt.y}" r="16" fill="#059669" fill-opacity="0.22"/>
          <circle cx="${upt.x}" cy="${upt.y}" r="7" fill="#059669" stroke="#fff" stroke-width="2"/>
          <text x="${upt.x}" y="${upt.y - 12}" text-anchor="middle" font-size="11" font-weight="800" fill="#047857">You</text>
        </g>
      `;
    }

    container.innerHTML = `
      <div class="svg-map-box">
        <svg viewBox="0 0 900 380" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Lightweight Rural Healthcare Map">
          <defs>
            <pattern id="grid" width="45" height="45" patternUnits="userSpaceOnUse">
              <path d="M 45 0 L 0 0 0 45" fill="none" stroke="#cbd5e1" stroke-opacity="0.45" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="900" height="380" fill="url(#grid)" />
          <path d="M 40 280 Q 260 190 480 230 T 860 110" fill="none" stroke="#93c5fd" stroke-width="6" stroke-dasharray="10 6" opacity="0.7"/>
          <path d="M 110 70 Q 380 140 620 290" fill="none" stroke="#86efac" stroke-width="4" opacity="0.65"/>
          ${userSvg}
          ${pinsSvg}
        </svg>
        <div id="svg-map-popup" class="svg-map-legend" style="top:12px;bottom:auto;right:12px;left:auto;max-width:300px;display:none;"></div>
        <div class="svg-map-legend">
          <span>🔴 ${kind === 'pharmacy' ? 'Standard' : '24x7 Emergency'}</span>
          <span>🔵 ${kind === 'pharmacy' ? 'Jan Aushadhi / Rural Store' : 'PHC / Clinic'}</span>
          <span>🟢 ${kind === 'pharmacy' ? '24x7 Store' : 'Your Location'}</span>
          <span class="text-muted">Lightweight Offline Vector Map (Click any pin)</span>
        </div>
      </div>
    `;

    const popup = container.querySelector('#svg-map-popup');
    container.querySelectorAll('.svg-pin').forEach((pin) => {
      pin.addEventListener('click', () => {
        const item = items[Number(pin.getAttribute('data-idx'))];
        if (!item || !popup) return;
        popup.style.display = 'block';
        popup.innerHTML = `
          <div>
            <strong>${esc(item.name)}</strong><br/>
            <span class="text-xs text-muted">${esc(item.address)}</span><br/>
            <span class="text-xs">📞 ${esc(item.phone)}</span><br/>
            <a class="text-xs" href="${getDirectionsUrl(item.latitude, item.longitude, item.name)}" target="_blank" rel="noopener noreferrer">Open Directions ↗</a>
          </div>
        `;
      });
    });
  }

  function renderMap(containerId, items, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const { kind = 'hospital', userLoc = null, lowInternet = false } = options;

    if (activeLeafletMap) {
      try {
        activeLeafletMap.remove();
      } catch {
        // ignore
      }
      activeLeafletMap = null;
    }

    if (lowInternet || typeof window.L === 'undefined') {
      renderInteractiveSvgMap(container, items, kind, userLoc);
      return;
    }

    try {
      container.innerHTML = `<div id="${containerId}-leaflet" class="map-canvas"></div>`;
      const mapEl = document.getElementById(`${containerId}-leaflet`);
      const center = userLoc
        ? [userLoc.lat, userLoc.lng]
        : items.length
        ? [Number(items[0].latitude), Number(items[0].longitude)]
        : [17.85, 78.35];

      const map = window.L.map(mapEl).setView(center, 9);
      activeLeafletMap = map;

      const tileLayer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18
      });

      let tileErrorCount = 0;
      tileLayer.on('tileerror', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 4) {
          // Graceful fallback to vector map if offline / tiles blocked
          try {
            map.remove();
          } catch {}
          activeLeafletMap = null;
          renderInteractiveSvgMap(container, items, kind, userLoc);
        }
      });
      tileLayer.addTo(map);

      const esc = window.RHC_API.escapeHtml;
      const bounds = [];

      if (userLoc) {
        bounds.push([userLoc.lat, userLoc.lng]);
        window.L.circleMarker([userLoc.lat, userLoc.lng], {
          radius: 9,
          fillColor: '#059669',
          color: '#ffffff',
          weight: 3,
          fillOpacity: 1
        })
          .bindPopup('<strong>Your Current Location</strong>')
          .addTo(map);
      }

      items.forEach((item) => {
        const lat = Number(item.latitude);
        const lng = Number(item.longitude);
        bounds.push([lat, lng]);
        const color =
          kind === 'pharmacy'
            ? item.is_24x7
              ? '#059669'
              : '#0284c7'
            : item.has_emergency
            ? '#dc2626'
            : '#0284c7';

        const marker = window.L.circleMarker([lat, lng], {
          radius: 9,
          fillColor: color,
          color: '#ffffff',
          weight: 2.5,
          fillOpacity: 0.95
        }).addTo(map);

        marker.bindPopup(`
          <div style="min-width:190px">
            <strong>${esc(item.name)}</strong><br/>
            <small>${esc(item.address)}</small><br/>
            <small>📞 ${esc(item.phone)}</small><br/>
            <a href="${getDirectionsUrl(lat, lng, item.name)}" target="_blank" rel="noopener noreferrer">Get Directions ↗</a>
          </div>
        `);
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [30, 30] });
      }
    } catch {
      renderInteractiveSvgMap(container, items, kind, userLoc);
    }
  }

  window.RHC_MAPS = {
    haversineKm,
    getDirectionsUrl,
    getOsmUrl,
    renderMap
  };
})();
