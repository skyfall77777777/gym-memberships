const nowTime = () => new Date().toTimeString().slice(0, 5);

function activate(member, plan, method, ref) {
  // renewing early extends from the current expiry date
  const from = member.expiry && member.expiry >= today() ? member.expiry : today();
  Store.data.payments.push({ id: uid('PAY-').toUpperCase(), memberId: member.id, planId: plan.id, amount: plan.price, date: today(), method, status: method === 'Razorpay test' ? 'Test (unverified)' : 'Paid', ref });
  Object.assign(member, { planId: plan.id, start: member.start || today(), expiry: addDays(from, +plan.days) });
  Store.data.mailQueue.push({ id: uid('q'), to: member.email, subject: 'Payment receipt', date: today() });
  Store.save();
}

function checkout(member, plan, done) {
  const key = CONFIG.razorpayTestKey;
  if (!key) {
    if (confirm(`DEMO PAYMENT (no money moves)\n${plan.name}: ${money(plan.price)}\n\nMark as paid?`)) { activate(member, plan, 'Simulated'); done(); }
    return;
  }
  if (!key.startsWith('rzp_test_')) return toast('This demo only accepts Razorpay test keys. Live payments need a server.', 'danger');
  const open = () => new Razorpay({
    key, amount: plan.price * 100, currency: 'INR', name: CONFIG.brand, description: plan.name,
    prefill: { name: member.name, email: member.email, contact: member.phone },
    handler: r => { activate(member, plan, 'Razorpay test', r.razorpay_payment_id); done(); }
  }).open();
  if (window.Razorpay) return open();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = open;
  s.onerror = () => toast('Could not load Razorpay.', 'danger');
  document.head.append(s);
}

function receipt(p) {
  const w = window.open('', '_blank');
  if (!w) return toast('Allow pop-ups to print the receipt.', 'warning');
  w.document.write(`<title>Receipt ${esc(p.id)}</title><body style="font-family:sans-serif;padding:2rem"><h2>${esc(CONFIG.brand)}</h2><h3>Receipt (demo)</h3>
  <p>No: ${esc(p.id)}<br>Date: ${esc(p.date)}<br>Member: ${esc(memberName(p.memberId))}<br>Plan: ${esc(planName(p.planId))}<br>Amount: ${money(p.amount)}<br>Method: ${esc(p.method)}<br>Status: ${esc(p.status)}</p></body>`);
  w.document.close(); w.focus(); w.print();
}

PAGES.login = () => {
  const s = Session.get();
  if (s?.type === 'member' && Store.find('members', s.id)) return location.replace('member.html');
  let fails = 0;
  $('#forgot').onclick = () => $('#reset').classList.toggle('d-none');
  $('#login').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target;
    if (!validForm(f)) return;
    if (fails >= 5) return toast('Too many attempts. Reload the page and try again.', 'danger');
    const user = f.user.value.trim().toLowerCase();
    const m = Store.data.members.find(x => x.username.toLowerCase() === user || x.email.toLowerCase() === user);
    if (m && m.hash === await hashPassword(f.pass.value, m.salt)) { Session.set({ type: 'member', id: m.id }); location.href = 'member.html'; }
    else { fails++; toast('Incorrect username or password.', 'danger'); }
  });
  $('#reset').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target;
    if (!validForm(f)) return;
    const m = Store.data.members.find(x => x.email.toLowerCase() === f.email.value.trim().toLowerCase() && x.dob === f.dob.value);
    if (!m) return toast('Those details do not match.', 'danger');
    m.hash = await hashPassword(f.password.value, m.salt); Store.save(); f.reset(); f.classList.add('d-none');
    toast('Password changed. You can log in now.');
  });
};

PAGES.member = () => {
  const s = Session.get(), m = s?.type === 'member' && Store.find('members', s.id);
  if (!m) return location.replace('login.html');
  const draw = () => {
    const active = m.expiry && m.expiry >= today();
    const left = active ? Math.round((new Date(m.expiry) - new Date(today())) / 864e5) : 0;
    const pays = Store.data.payments.filter(p => p.memberId === m.id).reverse();
    const visits = Store.data.attendance.filter(a => a.memberId === m.id).reverse();
    const open = visits.find(a => !a.checkOut && a.date === today());
    $('#portal').innerHTML = `
    <div class="d-flex justify-content-between mb-3"><h2>Hello, ${esc(m.name)}</h2><button class="btn btn-outline-light" id="logout">Logout</button></div>
    ${active && left <= 7 ? `<div class="alert alert-warning">Your membership expires in ${left} day(s). Renew below.</div>` : ''}
    <div class="row g-3">
      <div class="col-lg-4"><div class="card h-100"><div class="card-body"><h3 class="h5">Profile</h3>${[['Email', m.email], ['Phone', m.phone], ['Date of birth', m.dob], ['Gender', m.gender], ['Address', m.address], ['Registered', m.registered]].map(([k, v]) => `<div><strong>${k}:</strong> ${esc(v)}</div>`).join('')}</div></div></div>
      <div class="col-lg-4"><div class="card kpi h-100"><div class="card-body"><h3 class="h5">Membership</h3><p>Plan: <strong>${esc(planName(m.planId))}</strong><br>Expiry: ${esc(m.expiry || 'Not started')}<br>Status: <span class="badge text-bg-${active ? 'success' : 'danger'}">${active ? 'Active' : m.expiry ? 'Expired' : 'Payment pending'}</span><br>Last payment: ${esc(pays[0]?.status || 'None')}</p>
        <label class="form-label" for="buy">Pay or renew</label><select id="buy" class="form-select mb-2">${Store.data.plans.map(p => `<option value="${esc(p.id)}" ${p.id === m.planId ? 'selected' : ''}>${esc(p.name)} – ${money(p.price)}</option>`).join('')}</select><button class="btn btn-accent" id="pay">Pay now</button></div></div></div>
      <div class="col-lg-4"><div class="card h-100"><div class="card-body"><h3 class="h5">Attendance</h3><button class="btn btn-light mb-2" id="check" ${active ? '' : 'disabled'}>${open ? 'Check out' : 'Check in'}</button>${visits.slice(0, 5).map(a => `<div>${esc(a.date)}: ${esc(a.checkIn)} – ${esc(a.checkOut || '…')}</div>`).join('') || '<p>No visits yet.</p>'}</div></div></div>
      <div class="col-md-6"><div class="card h-100"><div class="card-body"><h3 class="h5">Workout plan</h3><p style="white-space:pre-line">${esc(m.workout || 'Not assigned yet.')}</p></div></div></div>
      <div class="col-md-6"><div class="card h-100"><div class="card-body"><h3 class="h5">Diet plan</h3><p style="white-space:pre-line">${esc(m.diet || 'Not assigned yet.')}</p></div></div></div>
    </div>
    <h3 class="h5 mt-4">Payment history</h3><div class="table-responsive"><table class="table"><tr><th>Receipt</th><th>Date</th><th>Plan</th><th>Amount</th><th>Status</th><th></th></tr>${pays.map(p => `<tr><td>${esc(p.id)}</td><td>${esc(p.date)}</td><td>${esc(planName(p.planId))}</td><td>${money(p.amount)}</td><td>${esc(p.status)}</td><td><button class="btn btn-sm btn-outline-light" data-receipt="${esc(p.id)}">Print</button></td></tr>`).join('')}</table></div>
    <a class="btn btn-success me-2" target="_blank" rel="noopener" href="${waLink('Support request from ' + m.name)}">WhatsApp support</a>
    <form id="review" class="mt-4"><h3 class="h5">Leave a review</h3><textarea name="text" class="form-control mb-2" aria-label="Your review" required maxlength="300"></textarea><select name="rating" class="form-select w-auto d-inline-block me-2" aria-label="Rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select><button class="btn btn-light">Send for approval</button></form>`;
    $('#logout').onclick = () => { Session.clear(); location.href = 'login.html'; };
    $('#pay').onclick = () => checkout(m, Store.find('plans', $('#buy').value), () => { draw(); toast('Payment recorded.'); });
    $('#check').onclick = () => {
      if (open) open.checkOut = nowTime(); else Store.data.attendance.push({ id: uid('a'), memberId: m.id, date: today(), checkIn: nowTime(), checkOut: '' });
      Store.save(); draw();
    };
    $$('[data-receipt]').forEach(b => b.onclick = () => receipt(Store.find('payments', b.dataset.receipt)));
    $('#review').onsubmit = e => {
      e.preventDefault(); const d = formData(e.target);
      if (!d.text) return;
      Store.data.testimonials.push({ id: uid('r'), name: m.name, text: d.text, rating: +d.rating, approved: false });
      Store.save(); e.target.reset(); toast('Thanks. Your review is waiting for approval.');
    };
  };
  draw();
};
