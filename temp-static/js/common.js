const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const planName = id => Store.find('plans', id)?.name || '—';
const memberName = id => Store.find('members', id)?.name || 'Deleted member';
const waLink = (text, num = CONFIG.whatsapp) => `https://wa.me/${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
const NAV = [['index', 'Home'], ['about', 'About'], ['plans', 'Plans'], ['schedule', 'Timetable'], ['services', 'Services'], ['trainers', 'Trainers'], ['gallery', 'Gallery'], ['contact', 'Contact'], ['login', 'Login']];
const PAGES = {}; // each page registers its own setup function

/* SVG placeholder, so a missing photo never breaks the layout */
function placeholder(label, i = 0) {
  const colors = ['#1b1c21', '#2a1114', '#141821', '#221a1a', '#101114'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${colors[i % 5]}"/><path d="M290 270h220M290 225v90M325 205v130M475 205v130M510 225v90" stroke="#e5242a" stroke-width="22" stroke-linecap="round"/><text x="400" y="430" fill="#fff" font-family="sans-serif" font-size="38" text-anchor="middle">${esc(label)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function imgTag(src, label, i, cls) {
  return `<img class="${cls}" src="${esc(src || placeholder(label, i))}" alt="${esc(label)}" loading="lazy" data-fallback="${esc(placeholder(label, i))}">`;
}
document.addEventListener('error', e => {
  const el = e.target;
  if (el.tagName === 'IMG' && el.dataset.fallback && el.src !== el.dataset.fallback) el.src = el.dataset.fallback;
}, true);

function toast(msg, type = 'success', target = '#msg') {
  const box = $(target);
  if (box) box.innerHTML = `<div class="alert alert-${type}" role="alert">${esc(msg)}</div>`;
}
const formData = form => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
function validForm(form) { form.classList.add('was-validated'); return form.checkValidity(); }

function layout() {
  const page = document.body.dataset.page;
  const links = NAV.map(([p, t]) => `<li class="nav-item"><a class="nav-link ${p === page ? 'active' : ''}" href="${p}.html">${t}</a></li>`).join('');
  const [first, ...rest] = CONFIG.brand.split(' ');
  const top = [['services', 'Programs'], ['plans', 'Membership'], ['schedule', 'Timetable'], ['trainers', 'Trainers'], ['about', 'About'], ['contact', 'Contact']];
  document.body.insertAdjacentHTML('afterbegin', `
  <a class="visually-hidden-focusable btn btn-light" href="#content">Skip to content</a>
  <header class="topbar"><div class="container-fluid d-flex align-items-center gap-3">
    <a class="brand me-auto" href="index.html"><i aria-hidden="true"></i><span>${esc(first)}<small>${esc(rest.join(' '))}</small></span></a>
    <nav class="top-links d-none d-xl-flex me-auto" aria-label="Main">${top.map(([p, t]) => `<a class="${p === page ? 'active' : ''}" href="${p}.html">${t}</a>`).join('')}</nav>
    <a class="login-link d-none d-sm-flex" href="login.html">Member login <b aria-hidden="true">→</b></a>
    <button class="menu-btn" type="button" data-bs-toggle="offcanvas" data-bs-target="#menu" aria-label="Open menu">☰</button>
  </div></header>
  <div class="offcanvas offcanvas-end" tabindex="-1" id="menu" aria-label="Menu">
    <div class="offcanvas-header"><h5 class="offcanvas-title">Menu</h5><button class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button></div>
    <div class="offcanvas-body"><ul class="navbar-nav">${links}</ul><a class="btn btn-accent mt-3" href="register.html">Join Now</a></div>
  </div>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="site-footer pt-5 pb-3"><div class="container"><div class="row g-4">
    <div class="col-md-3"><h5>${esc(CONFIG.brand)}</h5><p>Train hard. Recover well. Stay consistent.</p>${Object.entries(CONFIG.social).map(([n, u]) => `<a class="me-3" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>
    <div class="col-md-3"><h6>Quick links</h6>${NAV.map(([p, t]) => `<div><a href="${p}.html">${t}</a></div>`).join('')}<div><a href="admin.html">Admin</a></div></div>
    <div class="col-md-3"><h6>Opening hours</h6>${CONFIG.hours.map(([d, h]) => `<p class="mb-2">${d}<br>${h}</p>`).join('')}</div>
    <div class="col-md-3"><h6>Contact</h6><p>${esc(CONFIG.address)}<br>${esc(CONFIG.phone)}<br>${esc(CONFIG.email)}</p><a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms</a></div>
  </div><hr><p class="small mb-0">© ${new Date().getFullYear()} ${esc(CONFIG.brand)} · Demo site, data stays in this browser.</p></div></footer>
  <nav class="mobile-bar d-md-none" aria-label="Quick actions"><a href="tel:${esc(CONFIG.phone.replace(/\s/g, ''))}">Call</a><a href="trial.html">Free trial</a><a href="register.html">Join now</a></nav>
  <a class="wa-float" href="${waLink('Hi, I have a question about membership.')}" target="_blank" rel="noopener">WhatsApp</a>`);
}

document.addEventListener('DOMContentLoaded', async () => {
  await Store.init();
  layout();
  PAGES[document.body.dataset.page]?.();
});
