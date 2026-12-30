/* One generic table + form handles every record type. Field: [key, label, type, required] */
const planOpts = () => Store.data.plans.map(p => [p.id, p.name]);
const memberOpts = () => Store.data.members.map(m => [m.id, m.name]);
const SECTIONS = {
  members: { title: 'Members', cols: ['name', 'phone', 'planId', 'expiry'], fields: [['name', 'Name', 'text', 1], ['username', 'Username', 'text', 1], ['email', 'Email', 'email', 1], ['phone', 'Phone (10 digits)', 'tel', 1], ['dob', 'Date of birth', 'date', 1], ['gender', 'Gender', ['Female', 'Male', 'Other', 'Prefer not to say'], 1], ['address', 'Address', 'textarea'], ['registered', 'Registration date', 'date', 1], ['planId', 'Plan', planOpts, 1], ['start', 'Start date', 'date'], ['expiry', 'Expiry date', 'date'], ['newPassword', 'Set password (8+, blank = keep)', 'password'], ['workout', 'Workout plan', 'textarea'], ['diet', 'Diet plan', 'textarea']] },
  trainers: { title: 'Trainers', cols: ['name', 'specialization', 'experience'], fields: [['name', 'Name', 'text', 1], ['specialization', 'Specialization', 'text', 1], ['experience', 'Experience (years)', 'number', 1], ['qualifications', 'Qualifications', 'text', 1], ['photo', 'Photo path or URL', 'text']] },
  plans: { title: 'Plans', adminOnly: true, cols: ['name', 'price', 'days'], fields: [['name', 'Name', 'text', 1], ['price', 'Price (₹)', 'number', 1], ['days', 'Duration (days)', 'number', 1], ['benefits', 'Benefits (separate with ;)', 'textarea', 1]] },
  payments: { title: 'Payments', adminOnly: true, cols: ['date', 'memberId', 'planId', 'amount', 'method', 'status'], fields: [['memberId', 'Member', memberOpts, 1], ['planId', 'Plan', planOpts, 1], ['amount', 'Amount (₹)', 'number', 1], ['date', 'Date', 'date', 1], ['method', 'Method', ['Cash', 'UPI', 'Card', 'Simulated', 'Razorpay test'], 1], ['status', 'Status', ['Paid', 'Pending', 'Failed', 'Refunded', 'Test (unverified)'], 1]] },
  attendance: { title: 'Attendance', cols: ['date', 'memberId', 'checkIn', 'checkOut'], fields: [['memberId', 'Member', memberOpts, 1], ['date', 'Date', 'date', 1], ['checkIn', 'Check-in', 'time', 1], ['checkOut', 'Check-out', 'time']] },
  enquiries: { title: 'Enquiries', cols: ['date', 'name', 'phone', 'subject', 'status'], fields: [['name', 'Name', 'text', 1], ['phone', 'Phone', 'tel'], ['email', 'Email', 'email'], ['subject', 'Subject', 'text'], ['message', 'Message', 'textarea'], ['date', 'Date', 'date'], ['status', 'Status', ['New', 'Replied', 'Closed'], 1]] },
  testimonials: { title: 'Reviews', cols: ['name', 'text', 'rating', 'approved'], fields: [['name', 'Name', 'text', 1], ['text', 'Review', 'textarea', 1], ['rating', 'Rating (1-5)', 'number', 1], ['approved', 'Show on website', ['No', 'Yes'], 1]] }
};
const LABELS = { planId: 'Plan', memberId: 'Member', checkIn: 'In', checkOut: 'Out' };
const show = (k, v) => k === 'planId' ? planName(v) : k === 'memberId' ? memberName(v) : (k === 'price' || k === 'amount') ? money(v) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v;
let user, tab = 'overview';

const expiring = () => Store.data.members.filter(m => m.expiry && m.expiry <= addDays(today(), 7));

function download(name, rows) {
  // leading = + - @ is neutralised so spreadsheets do not run it as a formula
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = name + '-' + today() + '.csv'; a.click(); URL.revokeObjectURL(a.href);
}

function exportSection(key) {
  const c = SECTIONS[key], f = c.fields.filter(x => x[2] !== 'password');
  download(key, [f.map(x => x[1]), ...Store.data[key].map(r => f.map(([k]) => k === 'planId' ? planName(r[k]) : k === 'memberId' ? memberName(r[k]) : r[k]))]);
}

function openEditor(key, id, readOnly) {
  const c = SECTIONS[key], row = id ? Store.find(key, id) : { date: today(), registered: today() };
  const input = ([k, label, type, req]) => {
    let v = row[k] ?? ''; if (typeof v === 'boolean') v = v ? 'Yes' : 'No';
    const at = `class="form-control" id="f_${k}" name="${k}" ${req ? 'required' : ''} ${readOnly ? 'disabled' : ''}`;
    let el;
    if (Array.isArray(type) || typeof type === 'function') {
      const opts = typeof type === 'function' ? type() : type.map(o => [o, o]);
      el = `<select ${at}><option value="">Choose…</option>${opts.map(([val, text]) => `<option value="${esc(val)}" ${val === v ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>`;
    } else if (type === 'textarea') el = `<textarea ${at} rows="3">${esc(v)}</textarea>`;
    else el = `<input ${at} type="${type}" value="${esc(v)}" ${type === 'number' ? 'min="0"' : ''} ${type === 'tel' && key === 'members' ? 'pattern="[0-9]{10}"' : ''} ${type === 'password' ? 'minlength="8" autocomplete="new-password"' : ''}>`;
    return `<div class="${type === 'textarea' ? 'col-12' : 'col-md-6'}"><label class="form-label" for="f_${k}">${label}</label>${el}</div>`;
  };
  $('#eTitle').textContent = (readOnly ? 'View ' : id ? 'Edit ' : 'Add ') + c.title;
  $('#eBody').innerHTML = `<div id="eMsg"></div><form id="eForm" class="row g-3" novalidate>${c.fields.filter(f => !(readOnly && f[2] === 'password')).map(input).join('')}${readOnly ? '' : '<div class="col-12"><button class="btn btn-accent">Save</button></div>'}</form>`;
  const modal = bootstrap.Modal.getOrCreateInstance('#editor');
  $('#eForm').onsubmit = async e => {
    e.preventDefault();
    if (!validForm(e.target)) return;
    const d = formData(e.target), rid = id || uid(key[0]);
    ['price', 'days', 'amount', 'experience', 'rating'].forEach(k => { if (k in d) d[k] = +d[k]; });
    if (key === 'testimonials') { d.approved = d.approved === 'Yes'; d.rating = Math.min(5, Math.max(1, Math.round(d.rating))); }
    if (key === 'plans' && d.days < 1) return toast('Duration must be at least 1 day.', 'danger', '#eMsg');
    if (key === 'members') {
      const clash = Store.data.members.some(m => m.id !== rid && (m.username.toLowerCase() === d.username.toLowerCase() || m.email.toLowerCase() === d.email.toLowerCase()));
      if (clash) return toast('Username or email already in use.', 'danger', '#eMsg');
      const pw = e.target.newPassword.value; delete d.newPassword;
      if (!id && !pw) return toast('Set a password for a new member.', 'danger', '#eMsg');
      if (pw) Object.assign(d, { salt: rid, hash: await hashPassword(pw, rid) });
    }
    if (id) Object.assign(row, d); else Store.data[key].push({ id: rid, ...d });
    Store.save(); modal.hide(); render();
  };
  modal.show();
}

function remove(key, id) {
  if (user.role !== 'admin' || !confirm('Delete this record?')) return;
  if (key === 'plans' && Store.data.members.some(m => m.planId === id)) return toast('Members still use this plan.', 'warning');
  Store.data[key] = Store.data[key].filter(x => x.id !== id);
  if (key === 'members') Store.data.attendance = Store.data.attendance.filter(a => a.memberId !== id); // payments are kept for accounts
  Store.save(); render();
}

function overview() {
  const d = Store.data, month = today().slice(0, 7);
  const paid = d.payments.filter(p => p.status === 'Paid');
  const sum = a => a.reduce((t, p) => t + +p.amount, 0);
  const kpis = [['Active members', d.members.filter(m => m.expiry >= today()).length], ['Attendance today', d.attendance.filter(a => a.date === today()).length], ['Pending renewals', expiring().length]];
  if (user.role === 'admin') kpis.push(['Revenue this month', money(sum(paid.filter(p => p.date.startsWith(month))))], ['Total revenue', money(sum(paid))]);
  return `<div class="row g-3 mb-4">${kpis.map(([k, v]) => `<div class="col-sm-6 col-lg"><div class="card kpi"><div class="card-body"><div class="text-muted">${k}</div><div class="price">${v}</div></div></div></div>`).join('')}</div>
  <h3 class="h5">Renewal reminders (expired or due within 7 days)</h3><div class="table-responsive"><table class="table"><tr><th>Member</th><th>Expiry</th><th>Remind</th></tr>${expiring().map(m => {
    const text = `Hi ${m.name}, your ${CONFIG.brand} membership expiry date is ${m.expiry}. Please renew.`;
    return `<tr><td>${esc(m.name)}</td><td>${esc(m.expiry)}</td><td><a class="btn btn-sm btn-success me-1" target="_blank" rel="noopener" href="${waLink(text, '91' + m.phone)}">WhatsApp</a><a class="btn btn-sm btn-outline-light" href="mailto:${esc(m.email)}?subject=Membership%20renewal&body=${encodeURIComponent(text)}">Email</a></td></tr>`;
  }).join('') || '<tr><td colspan="3">Nothing due.</td></tr>'}</table></div>
  <h3 class="h5">Email queue (not sent: needs a server)</h3>${d.mailQueue.slice(-5).reverse().map(q => `<div>${esc(q.date)} · ${esc(q.to)} · ${esc(q.subject)}</div>`).join('') || '<p>Empty.</p>'}
  ${user.role === 'admin' ? '<button class="btn btn-outline-danger mt-4 no-print" data-act="reset">Reset demo data</button>' : ''}`;
}

function table(key) {
  const c = SECTIONS[key], admin = user.role === 'admin';
  return `<div class="d-flex flex-wrap gap-2 mb-3 no-print"><input class="form-control w-auto" id="search" placeholder="Search" aria-label="Search"><button class="btn btn-accent" data-act="add">Add</button><button class="btn btn-outline-light" data-act="csv">Download CSV</button><button class="btn btn-outline-light" data-act="print">Print</button></div>
  <h2 class="h4">${c.title}</h2><div class="table-responsive"><table class="table table-hover align-middle"><thead><tr>${c.cols.map(k => `<th>${LABELS[k] || k[0].toUpperCase() + k.slice(1)}</th>`).join('')}<th class="no-print">Actions</th></tr></thead><tbody>${[...Store.data[key]].reverse().map(r => `<tr>${c.cols.map(k => `<td>${esc(show(k, r[k]))}</td>`).join('')}<td class="no-print text-nowrap" data-id="${esc(r.id)}"><button class="btn btn-sm btn-outline-secondary" data-act="view">View</button> <button class="btn btn-sm btn-outline-light" data-act="edit">Edit</button> ${admin ? '<button class="btn btn-sm btn-outline-danger" data-act="del">Delete</button>' : ''}</td></tr>`).join('')}</tbody></table></div>`;
}

function render() {
  const tabs = ['overview', ...Object.keys(SECTIONS).filter(k => user.role === 'admin' || !SECTIONS[k].adminOnly)];
  $('#app').innerHTML = `<div class="d-flex justify-content-between mb-3 no-print"><span>Signed in as <strong>${esc(user.username)}</strong> (${esc(user.role)})</span><button class="btn btn-sm btn-outline-light" data-act="logout">Logout</button></div>
  <ul class="nav nav-pills mb-3">${tabs.map(t => `<li class="nav-item"><button class="nav-link ${t === tab ? 'active' : 'text-body'}" data-tab="${t}">${t === 'overview' ? 'Overview' : SECTIONS[t].title}</button></li>`).join('')}</ul>
  ${tab === 'overview' ? overview() : table(tab)}`;
  const s = $('#search');
  if (s) s.oninput = () => $$('#app tbody tr').forEach(tr => tr.hidden = !tr.textContent.toLowerCase().includes(s.value.toLowerCase()));
}

function loginForm() {
  $('#app').innerHTML = `<form id="al" class="mx-auto" style="max-width:360px"><label class="form-label" for="u">Username</label><input id="u" class="form-control mb-3" required><label class="form-label" for="p">Password</label><input id="p" type="password" class="form-control mb-3" required><button class="btn btn-accent w-100">Admin login</button></form>`;
  $('#al').onsubmit = async e => {
    e.preventDefault();
    const a = Store.data.staff.find(x => x.username === $('#u').value.trim());
    if (!a || a.hash !== await hashPassword($('#p').value, a.salt)) return toast('Incorrect username or password.', 'danger');
    Session.set({ type: 'staff', id: a.username }); $('#msg').innerHTML = ''; user = a; render();
  };
}

PAGES.admin = () => {
  $('#app').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; $('#msg').innerHTML = ''; return render(); }
    const id = b.closest('[data-id]')?.dataset.id;
    ({ add: () => openEditor(tab), edit: () => openEditor(tab, id), view: () => openEditor(tab, id, true), del: () => remove(tab, id),
      csv: () => exportSection(tab), print: () => window.print(), reset: () => confirm('Erase all demo changes?') && Store.reset(),
      logout: () => { Session.clear(); location.reload(); } })[b.dataset.act]?.();
  });
  const s = Session.get();
  user = s?.type === 'staff' && Store.data.staff.find(x => x.username === s.id);
  user ? render() : loginForm();
};
