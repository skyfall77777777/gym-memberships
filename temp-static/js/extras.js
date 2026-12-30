/* Timetable, free trial booking and BMI calculator */
PAGES.schedule = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const draw = day => {
    $$('#days button').forEach(b => b.className = 'btn ' + (b.textContent === day ? 'btn-accent' : 'btn-outline-light'));
    $('#classes').innerHTML = CONFIG.timetable.filter(c => c[0].includes(day)).sort((a, b) => a[1].localeCompare(b[1]))
      .map(([, time, name, coach]) => `<tr><td>${esc(time)}</td><td>${esc(name)}</td><td>${esc(coach)}</td><td class="text-end"><a class="btn btn-sm btn-outline-light" href="trial.html?class=${encodeURIComponent(name)}">Try it</a></td></tr>`).join('');
  };
  $('#days').innerHTML = days.map(d => `<button type="button">${d}</button>`).join('');
  $('#days').onclick = e => e.target.tagName === 'BUTTON' && draw(e.target.textContent);
  draw(days[(new Date().getDay() + 6) % 7] || 'Mon'); // Sunday shows Monday
};

PAGES.trial = () => {
  const names = [...new Set(CONFIG.timetable.map(c => c[2])), 'Gym floor'];
  $('#cls').innerHTML = '<option value="">Choose…</option>' + names.map(n => `<option>${esc(n)}</option>`).join('');
  $('#cls').value = new URLSearchParams(location.search).get('class') || '';
  $('#visit').min = today();
  $('#trial').onsubmit = e => {
    e.preventDefault(); const f = e.target;
    if (!validForm(f)) return toast('Please complete every field with a 10-digit phone and a date from today.', 'danger');
    const d = formData(f);
    Store.data.enquiries.push({ id: uid('e'), date: today(), status: 'New', name: d.name, phone: d.phone, email: d.email, subject: 'Free trial: ' + d.cls, message: 'Preferred date: ' + d.visit });
    Store.save(); f.reset(); f.classList.remove('was-validated');
    toast('Trial request saved. In this demo it shows under Enquiries in this browser only.');
  };
};

/* the home page already has a setup function, so extend it */
const homeSetup = PAGES.index;
PAGES.index = () => {
  homeSetup?.();
  $('#bmi').onsubmit = e => {
    e.preventDefault();
    if (!validForm(e.target)) return $('#bmiOut').textContent = 'Enter height 100–250 cm and weight 30–300 kg.';
    const v = Math.round($('#kg').value / ($('#cm').value / 100) ** 2 * 10) / 10;
    const band = v < 18.5 ? 'underweight' : v < 25 ? 'healthy range' : v < 30 ? 'overweight' : 'obesity range';
    $('#bmiOut').textContent = `Your BMI is ${v} (${band}, standard WHO bands).`;
  };
};
