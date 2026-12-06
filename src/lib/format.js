export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || name;
}

export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

export function timeAgo(iso) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day');
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// Deterministic, pleasant gradient per user.
const GRADIENTS = [
  ['#7c6cff', '#b06cff'],
  ['#22d3ee', '#3b82f6'],
  ['#f472b6', '#fb7185'],
  ['#34d399', '#10b981'],
  ['#fbbf24', '#f97316'],
  ['#60a5fa', '#818cf8'],
  ['#a78bfa', '#ec4899'],
  ['#2dd4bf', '#22d3ee'],
];

export function gradientFor(id = 0) {
  // Numbers pick a colour directly; string ids (the hard-coded users) are hashed.
  const n = typeof id === 'number' ? id : [...String(id)].reduce((h, c) => h * 31 + c.charCodeAt(0), 7);
  const [a, b] = GRADIENTS[Math.abs(n) % GRADIENTS.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}
