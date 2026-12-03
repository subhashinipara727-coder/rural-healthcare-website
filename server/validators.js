function cleanStr(val, maxLen = 250) {
  if (val === null || val === undefined) return '';
  return String(val).trim().slice(0, maxLen);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanStr(email, 160));
}

function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[\s\-+()]/g, '');
  return /^\d{10,13}$/.test(digits);
}

function isValidDateStr(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

function getTodayLocalISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function validatePassword(password) {
  const p = String(password || '');
  if (p.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (p.length > 100) {
    return 'Password must be 100 characters or fewer.';
  }
  return null;
}

module.exports = {
  cleanStr,
  isValidEmail,
  isValidPhone,
  isValidDateStr,
  getTodayLocalISO,
  validatePassword
};
