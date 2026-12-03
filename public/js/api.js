(function () {
  async function request(url, options = {}) {
    const opts = {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };
    if (options.body !== undefined) {
      opts.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
    }

    try {
      const res = await fetch(url, opts);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || `Request failed (${res.status})`);
        err.status = res.status;
        throw err;
      }
      if (opts.method === 'GET' && url.startsWith('/api/')) {
        try {
          localStorage.setItem(`rhc_cache_${url}`, JSON.stringify(data));
        } catch {
          // ignore quota errors
        }
      }
      return data;
    } catch (err) {
      if (opts.method === 'GET' && !err.status) {
        const cached = localStorage.getItem(`rhc_cache_${url}`);
        if (cached) {
          return JSON.parse(cached);
        }
      }
      throw err;
    }
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.RHC_API = {
    request,
    escapeHtml,
    get: (url) => request(url, { method: 'GET' }),
    post: (url, body) => request(url, { method: 'POST', body }),
    put: (url, body) => request(url, { method: 'PUT', body }),
    patch: (url, body) => request(url, { method: 'PATCH', body }),
    del: (url) => request(url, { method: 'DELETE' })
  };
})();
