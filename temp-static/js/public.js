const planCards = list => list.map(p => `<div class="col-md-6 col-lg-4"><div class="card card-hover plan h-100 ${p.name === 'Yearly' ? 'featured' : ''}"><div class="card-body d-flex flex-column">
  <h3 class="h5">${esc(p.name)}</h3><div class="price">${money(p.price)}</div><p class="text-muted">${esc(p.days)} days</p>
  <ul>${p.benefits.split(';').map(b => `<li>${esc(b.trim())}</li>`).join('')}</ul>
  <a class="btn btn-accent mt-auto" href="register.html?plan=${encodeURIComponent(p.id)}">Choose ${esc(p.name)}</a></div></div></div>`).join('');

PAGES.index = () => {
  if (CONFIG.heroImage) {
    const img = new Image();
    img.alt = ''; img.onload = () => $('#heroArt').replaceChildren(img); // artwork stays if the file is missing
    img.src = CONFIG.heroImage;
  }
  $('#intro').innerHTML = imgTag('', 'Our training floor', 1, 'img-fluid rounded-4');
  $('#highlights').innerHTML = planCards(Store.data.plans.slice(0, 3)) + '<div><a class="btn btn-outline-light" href="plans.html">Compare all plans</a></div>';
  const items = Store.data.testimonials.filter(t => t.approved);
  $('#reviews').innerHTML = `<div class="carousel-inner text-center px-5">${items.map((t, i) => `<div class="carousel-item ${i ? '' : 'active'}"><div class="p-4"><div class="text-accent fs-4" aria-label="${+t.rating} out of 5">${'★'.repeat(+t.rating)}</div><p class="fs-5">${esc(t.text)}</p><strong>${esc(t.name)}</strong></div></div>`).join('')}</div>
    <button class="carousel-control-prev" type="button" data-bs-target="#reviews" data-bs-slide="prev"><span class="carousel-control-prev-icon"></span><span class="visually-hidden">Previous</span></button>
    <button class="carousel-control-next" type="button" data-bs-target="#reviews" data-bs-slide="next"><span class="carousel-control-next-icon"></span><span class="visually-hidden">Next</span></button>`;
};

PAGES.plans = () => {
  const { plans } = Store.data;
  $('#plans').innerHTML = planCards(plans);
  const rows = [['Price', p => money(p.price)], ['Duration', p => p.days + ' days'], ['Cost per day', p => money(Math.round(p.price / p.days))], ['Benefits', p => p.benefits]];
  $('#compare').innerHTML = `<thead><tr><th></th>${plans.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, f]) => `<tr><th>${n}</th>${plans.map(p => `<td>${esc(f(p))}</td>`).join('')}</tr>`).join('')}</tbody>`;
};

PAGES.trainers = () => {
  const list = Store.data.trainers;
  $('#spec').innerHTML = '<option value="">All specializations</option>' + [...new Set(list.map(t => t.specialization))].map(s => `<option>${esc(s)}</option>`).join('');
  const draw = () => {
    const q = $('#q').value.toLowerCase(), s = $('#spec').value;
    const found = list.filter(t => (!s || t.specialization === s) && (t.name + t.qualifications + t.specialization).toLowerCase().includes(q));
    $('#trainers').innerHTML = found.map((t, i) => `<div class="col-md-6 col-lg-4"><div class="card card-hover h-100 overflow-hidden">${imgTag(t.photo, t.name, i, 'avatar')}<div class="card-body"><h3 class="h5">${esc(t.name)}</h3><span class="badge text-bg-dark">${esc(t.specialization)}</span><p class="mt-2 mb-0">${esc(t.experience)} years experience<br>${esc(t.qualifications)}</p></div></div></div>`).join('') || '<p>No trainers match your search.</p>';
  };
  $('#q').addEventListener('input', draw); $('#spec').addEventListener('change', draw); draw();
};

PAGES.gallery = () => {
  /* To use real photos, set src, e.g. { cat:'Equipment', title:'Racks', src:'images/racks.jpg' } */
  const items = [
    ['Interior', 'Main floor'], ['Interior', 'Reception'], ['Equipment', 'Squat racks'], ['Equipment', 'Cardio machines'],
    ['Workouts', 'Group session'], ['Workouts', 'Yoga class'], ['Trainers', 'Coaching'], ['Events', 'Lifting meet'],
    ['Before/After', 'Before (sample)'], ['Before/After', 'After (sample)']
  ].map(([cat, title], i) => ({ cat, title, src: placeholder(title, i) }));
  let shown = items, at = 0;
  const show = i => { at = (i + shown.length) % shown.length; $('#big').src = shown[at].src; $('#big').alt = $('#cap').textContent = shown[at].title; };
  const draw = cat => {
    shown = cat === 'All' ? items : items.filter(x => x.cat === cat);
    $('#grid').innerHTML = shown.map((x, i) => `<div class="col-6 col-md-4 col-lg-3"><button class="gallery-item" data-i="${i}">${imgTag(x.src, x.title, i, 'gallery-img rounded-3')}</button></div>`).join('');
    $$('#filters button').forEach(b => b.className = 'btn ' + (b.textContent === cat ? 'btn-accent' : 'btn-outline-light'));
  };
  $('#filters').innerHTML = ['All', ...new Set(items.map(x => x.cat))].map(c => `<button type="button">${c}</button>`).join('');
  $('#filters').addEventListener('click', e => e.target.tagName === 'BUTTON' && draw(e.target.textContent));
  $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { show(+b.dataset.i); bootstrap.Modal.getOrCreateInstance('#box').show(); } });
  $('#prev').onclick = () => show(at - 1); $('#next').onclick = () => show(at + 1);
  draw('All');
};

PAGES.register = () => {
  const form = $('#reg');
  $('#planId').innerHTML = '<option value="">Choose…</option>' + Store.data.plans.map(p => `<option value="${esc(p.id)}">${esc(p.name)} – ${money(p.price)}</option>`).join('');
  $('#planId').value = new URLSearchParams(location.search).get('plan') || '';
  $('#registered').value = today(); $('#dob').max = addDays(today(), -365 * 12);
  const match = () => $('#confirm').setCustomValidity($('#confirm').value === $('#password').value ? '' : 'Passwords do not match');
  form.addEventListener('input', match);
  form.addEventListener('submit', async e => {
    e.preventDefault(); match();
    if (!validForm(form)) return toast('Please correct the highlighted fields (age 12+, 10-digit phone, matching passwords).', 'danger');
    const d = formData(form), low = s => s.toLowerCase();
    if (Store.data.members.some(m => low(m.username) === low(d.username) || low(m.email) === low(d.email))) return toast('That username or email is already registered.', 'danger');
    const id = uid('m'), password = form.password.value; delete d.password; delete d.confirm;
    Store.data.members.push({ ...d, id, start: '', expiry: '', workout: '', diet: '', salt: id, hash: await hashPassword(password, id) });
    Store.data.mailQueue.push({ id: uid('q'), to: d.email, subject: 'Welcome to ' + CONFIG.brand, date: today() });
    Store.save(); Session.set({ type: 'member', id }); location.href = 'member.html';
  });
};

PAGES.contact = () => {
  $('#info').innerHTML = `<h2>Find us</h2><p>${esc(CONFIG.address)}</p><p><a href="tel:${esc(CONFIG.phone.replace(/\s/g, ''))}">${esc(CONFIG.phone)}</a><br><a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a></p>
    <a class="btn btn-success mb-3" href="${waLink('Hi, I would like to know more.')}" target="_blank" rel="noopener">Chat on WhatsApp</a><h3 class="h5">Opening hours</h3>${CONFIG.hours.map(([d, h]) => `<div>${d}: ${h}</div>`).join('')}`;
  $('#map').innerHTML = `<iframe title="Gym location map" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(CONFIG.mapQuery)}&output=embed"></iframe>`;
  $('#subject').value = new URLSearchParams(location.search).get('subject') || '';
  $('#enq').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (!validForm(f)) return toast('Please complete every field (10-digit phone, message of 10+ characters).', 'danger');
    Store.data.enquiries.push({ id: uid('e'), date: today(), status: 'New', ...formData(f) });
    Store.save(); f.reset(); f.classList.remove('was-validated');
    toast('Enquiry saved. In this demo it appears in the admin dashboard of this browser only.');
  });
};
