import { CONFIG } from './config';

export const today = () => {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};

export const addDays = (iso, n) => {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const uid = (p = '') =>
  p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const nowTime = () => new Date().toTimeString().slice(0, 5);

export const esc = v =>
  String(v ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');

export const waLink = (text, num = CONFIG.whatsapp) =>
  `https://wa.me/${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export function placeholder(label, i = 0) {
  const colors = ['#1b1c21', '#2a1114', '#141821', '#221a1a', '#101114'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${colors[i % 5]}"/><path d="M290 270h220M290 225v90M325 205v130M475 205v130M510 225v90" stroke="#e5242a" stroke-width="22" stroke-linecap="round"/><text x="400" y="430" fill="#fff" font-family="sans-serif" font-size="38" text-anchor="middle">${esc(label)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export async function hashPassword(pw, salt) {
  const text = salt + ':' + pw;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (const c of text) h = (h * 33 ^ c.charCodeAt(0)) >>> 0;
  return 'x' + h.toString(16);
}
