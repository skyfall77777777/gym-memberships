'use client';

import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config';
import { addDays, hashPassword, money, today, uid, waLink } from '@/lib/helpers';
import { Session } from '@/lib/store';
import { useStore } from './StoreProvider';

const SECTIONS = {
  members: {
    title: 'Members',
    cols: ['name', 'phone', 'planId', 'expiry'],
    fields: [
      ['name', 'Name', 'text', true],
      ['username', 'Username', 'text', true],
      ['email', 'Email', 'email', true],
      ['phone', 'Phone (10 digits)', 'tel', true],
      ['dob', 'Date of birth', 'date', true],
      ['gender', 'Gender', ['Female', 'Male', 'Other', 'Prefer not to say'], true],
      ['address', 'Address', 'textarea', false],
      ['registered', 'Registration date', 'date', true],
      ['planId', 'Plan', 'planOpts', true],
      ['start', 'Start date', 'date', false],
      ['expiry', 'Expiry date', 'date', false],
      ['newPassword', 'Set password (8+, blank = keep)', 'password', false],
      ['workout', 'Workout plan', 'textarea', false],
      ['diet', 'Diet plan', 'textarea', false]
    ]
  },
  trainers: {
    title: 'Trainers',
    cols: ['name', 'specialization', 'experience'],
    fields: [
      ['name', 'Name', 'text', true],
      ['specialization', 'Specialization', 'text', true],
      ['experience', 'Experience (years)', 'number', true],
      ['qualifications', 'Qualifications', 'text', true],
      ['photo', 'Photo path or URL', 'text', false]
    ]
  },
  plans: {
    title: 'Plans',
    adminOnly: true,
    cols: ['name', 'price', 'days'],
    fields: [
      ['name', 'Name', 'text', true],
      ['price', 'Price (₹)', 'number', true],
      ['days', 'Duration (days)', 'number', true],
      ['benefits', 'Benefits (separate with ;)', 'textarea', true]
    ]
  },
  payments: {
    title: 'Payments',
    adminOnly: true,
    cols: ['date', 'memberId', 'planId', 'amount', 'method', 'status'],
    fields: [
      ['memberId', 'Member', 'memberOpts', true],
      ['planId', 'Plan', 'planOpts', true],
      ['amount', 'Amount (₹)', 'number', true],
      ['date', 'Date', 'date', true],
      ['method', 'Method', ['Cash', 'UPI', 'Card', 'Simulated', 'Razorpay test'], true],
      ['status', 'Status', ['Paid', 'Pending', 'Failed', 'Refunded', 'Test (unverified)'], true]
    ]
  },
  attendance: {
    title: 'Attendance',
    cols: ['date', 'memberId', 'checkIn', 'checkOut'],
    fields: [
      ['memberId', 'Member', 'memberOpts', true],
      ['date', 'Date', 'date', true],
      ['checkIn', 'Check-in', 'time', true],
      ['checkOut', 'Check-out', 'time', false]
    ]
  },
  enquiries: {
    title: 'Enquiries',
    cols: ['date', 'name', 'phone', 'subject', 'status'],
    fields: [
      ['name', 'Name', 'text', true],
      ['phone', 'Phone', 'tel', false],
      ['email', 'Email', 'email', false],
      ['subject', 'Subject', 'text', false],
      ['message', 'Message', 'textarea', false],
      ['date', 'Date', 'date', false],
      ['status', 'Status', ['New', 'Replied', 'Closed'], true]
    ]
  },
  testimonials: {
    title: 'Reviews',
    cols: ['name', 'text', 'rating', 'approved'],
    fields: [
      ['name', 'Name', 'text', true],
      ['text', 'Review', 'textarea', true],
      ['rating', 'Rating (1-5)', 'number', true],
      ['approved', 'Show on website', ['No', 'Yes'], true]
    ]
  }
};

const LABELS = {
  planId: 'Plan',
  memberId: 'Member',
  checkIn: 'In',
  checkOut: 'Out'
};

function downloadCsv(name, rows) {
  // leading = + - @ is neutralised so spreadsheets do not run it as a formula
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], {
      type: 'text/csv'
    })
  );
  a.download = `${name}-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function AdminDashboardClient() {
  const { data, ready, updateData, resetData, planName, memberName } = useStore();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState(null);
  const [modalAlert, setModalAlert] = useState(null);
  const [editor, setEditor] = useState(null); // { key, id, readOnly }
  const [formValidated, setFormValidated] = useState(false);

  useEffect(() => {
    if (!ready || !data) return;
    const s = Session.get();
    if (s?.type === 'staff') {
      const found = data.staff.find(x => x.username === s.id);
      if (found) setUser(found);
    }
  }, [ready, data]);

  if (!ready || !data) return null;

  const formatCell = (k, v) => {
    if (k === 'planId') return planName(v);
    if (k === 'memberId') return memberName(v);
    if (k === 'price' || k === 'amount') return money(v);
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    return v ?? '';
  };

  const handleLogin = async e => {
    e.preventDefault();
    const u = e.currentTarget.elements.namedItem('u').value.trim();
    const p = e.currentTarget.elements.namedItem('p').value;
    const found = data.staff.find(x => x.username === u);
    if (!found || found.hash !== (await hashPassword(p, found.salt))) {
      setAlert({ type: 'danger', text: 'Incorrect username or password.' });
      return;
    }
    Session.set({ type: 'staff', id: found.username });
    setAlert(null);
    setUser(found);
  };

  const handleLogout = () => {
    Session.clear();
    setUser(null);
    setTab('overview');
    setAlert(null);
  };

  const handleReset = async () => {
    if (!window.confirm('Erase all demo changes?')) return;
    await resetData();
    setUser(null);
    setTab('overview');
  };

  const openEditor = (key, id = null, readOnly = false) => {
    setModalAlert(null);
    setFormValidated(false);
    setEditor({ key, id, readOnly });
    setTimeout(() => {
      const el = document.getElementById('editor');
      if (el && window.bootstrap?.Modal) {
        window.bootstrap.Modal.getOrCreateInstance(el).show();
      }
    }, 0);
  };

  const closeEditor = () => {
    const el = document.getElementById('editor');
    if (el && window.bootstrap?.Modal) {
      window.bootstrap.Modal.getInstance(el)?.hide();
    }
    setEditor(null);
  };

  const handleSave = async e => {
    e.preventDefault();
    if (!editor) return;
    const form = e.currentTarget;
    setFormValidated(true);
    if (!form.checkValidity()) return;

    const { key, id } = editor;
    const fd = new FormData(form);
    const d = Object.fromEntries(
      [...fd.entries()].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    const rid = id || uid(key[0]);

    ['price', 'days', 'amount', 'experience', 'rating'].forEach(k => {
      if (k in d) d[k] = +d[k];
    });
    if (key === 'testimonials') {
      d.approved = d.approved === 'Yes';
      d.rating = Math.min(5, Math.max(1, Math.round(d.rating)));
    }
    if (key === 'plans' && d.days < 1) {
      setModalAlert({ type: 'danger', text: 'Duration must be at least 1 day.' });
      return;
    }
    if (key === 'members') {
      const clash = data.members.some(
        m =>
          m.id !== rid &&
          (m.username.toLowerCase() === d.username.toLowerCase() ||
            m.email.toLowerCase() === d.email.toLowerCase())
      );
      if (clash) {
        setModalAlert({ type: 'danger', text: 'Username or email already in use.' });
        return;
      }
      const pw = form.elements.namedItem('newPassword').value;
      delete d.newPassword;
      if (!id && !pw) {
        setModalAlert({ type: 'danger', text: 'Set a password for a new member.' });
        return;
      }
      if (pw) {
        d.salt = rid;
        d.hash = await hashPassword(pw, rid);
      }
    }

    updateData(prev => ({
      ...prev,
      [key]: id
        ? prev[key].map(row => (row.id === id ? { ...row, ...d } : row))
        : [...prev[key], { id: rid, ...d }]
    }));
    closeEditor();
  };

  const handleDelete = (key, id) => {
    if (user?.role !== 'admin' || !window.confirm('Delete this record?')) return;
    if (key === 'plans' && data.members.some(m => m.planId === id)) {
      setAlert({ type: 'warning', text: 'Members still use this plan.' });
      return;
    }
    updateData(prev => ({
      ...prev,
      [key]: prev[key].filter(x => x.id !== id),
      attendance:
        key === 'members'
          ? prev.attendance.filter(a => a.memberId !== id)
          : prev.attendance
    }));
  };

  const exportSection = key => {
    const c = SECTIONS[key];
    const f = c.fields.filter(x => x[2] !== 'password');
    downloadCsv(key, [
      f.map(x => x[1]),
      ...data[key].map(r =>
        f.map(([k]) =>
          k === 'planId' ? planName(r[k]) : k === 'memberId' ? memberName(r[k]) : r[k]
        )
      )
    ]);
  };

  if (!user) {
    return (
      <>
        {alert && (
          <div id="msg">
            <div className={`alert alert-${alert.type}`} role="alert">
              {alert.text}
            </div>
          </div>
        )}
        <div id="app">
          <form
            id="al"
            className="mx-auto"
            style={{ maxWidth: 360 }}
            onSubmit={handleLogin}
          >
            <label className="form-label" htmlFor="u">
              Username
            </label>
            <input id="u" name="u" className="form-control mb-3" required />
            <label className="form-label" htmlFor="p">
              Password
            </label>
            <input
              id="p"
              name="p"
              type="password"
              className="form-control mb-3"
              required
            />
            <button className="btn btn-accent w-100" type="submit">
              Admin login
            </button>
          </form>
        </div>
      </>
    );
  }

  const tabs = [
    'overview',
    ...Object.keys(SECTIONS).filter(k => user.role === 'admin' || !SECTIONS[k].adminOnly)
  ];
  const t = today();
  const expiring = data.members.filter(m => m.expiry && m.expiry <= addDays(t, 7));
  const month = t.slice(0, 7);
  const paid = data.payments.filter(p => p.status === 'Paid');
  const sum = arr => arr.reduce((acc, p) => acc + +p.amount, 0);

  const kpis = [
    ['Active members', data.members.filter(m => m.expiry >= t).length],
    ['Attendance today', data.attendance.filter(a => a.date === t).length],
    ['Pending renewals', expiring.length]
  ];
  if (user.role === 'admin') {
    kpis.push(
      ['Revenue this month', money(sum(paid.filter(p => p.date.startsWith(month))))],
      ['Total revenue', money(sum(paid))]
    );
  }

  const activeSection = tab !== 'overview' ? SECTIONS[tab] : null;
  const rows = activeSection
    ? [...data[tab]].reverse().filter(r => {
        if (!search.trim()) return true;
        const text = activeSection.cols
          .map(k => String(formatCell(k, r[k])))
          .join(' ')
          .toLowerCase();
        return text.includes(search.trim().toLowerCase());
      })
    : [];

  const editConfig = editor ? SECTIONS[editor.key] : null;
  const editRow =
    editor && editor.id
      ? data[editor.key].find(r => r.id === editor.id) || {}
      : { date: t, registered: t };

  const getOptions = type => {
    if (type === 'planOpts') return data.plans.map(p => [p.id, p.name]);
    if (type === 'memberOpts') return data.members.map(m => [m.id, m.name]);
    return type.map(o => [o, o]);
  };

  return (
    <>
      {alert && (
        <div id="msg">
          <div className={`alert alert-${alert.type}`} role="alert">
            {alert.text}
          </div>
        </div>
      )}
      <div id="app">
        <div className="d-flex justify-content-between mb-3 no-print">
          <span>
            Signed in as <strong>{user.username}</strong> ({user.role})
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <ul className="nav nav-pills mb-3">
          {tabs.map(k => (
            <li className="nav-item" key={k}>
              <button
                type="button"
                className={`nav-link ${k === tab ? 'active' : 'text-body'}`}
                onClick={() => {
                  setTab(k);
                  setSearch('');
                  setAlert(null);
                }}
              >
                {k === 'overview' ? 'Overview' : SECTIONS[k].title}
              </button>
            </li>
          ))}
        </ul>

        {tab === 'overview' ? (
          <>
            <div className="row g-3 mb-4">
              {kpis.map(([k, v]) => (
                <div className="col-sm-6 col-lg" key={k}>
                  <div className="card kpi">
                    <div className="card-body">
                      <div className="text-muted">{k}</div>
                      <div className="price">{v}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="h5">Renewal reminders (expired or due within 7 days)</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Expiry</th>
                    <th>Remind</th>
                  </tr>
                </thead>
                <tbody>
                  {expiring.length ? (
                    expiring.map(m => {
                      const text = `Hi ${m.name}, your ${CONFIG.brand} membership expiry date is ${m.expiry}. Please renew.`;
                      return (
                        <tr key={m.id}>
                          <td>{m.name}</td>
                          <td>{m.expiry}</td>
                          <td>
                            <a
                              className="btn btn-sm btn-success me-1"
                              target="_blank"
                              rel="noopener noreferrer"
                              href={waLink(text, '91' + m.phone)}
                            >
                              WhatsApp
                            </a>
                            <a
                              className="btn btn-sm btn-outline-light"
                              href={`mailto:${m.email}?subject=Membership%20renewal&body=${encodeURIComponent(text)}`}
                            >
                              Email
                            </a>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3}>Nothing due.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <h3 className="h5">Email queue (not sent: needs a server)</h3>
            {data.mailQueue.length ? (
              data.mailQueue
                .slice(-5)
                .reverse()
                .map(q => (
                  <div key={q.id}>
                    {q.date} · {q.to} · {q.subject}
                  </div>
                ))
            ) : (
              <p>Empty.</p>
            )}

            {user.role === 'admin' && (
              <button
                type="button"
                className="btn btn-outline-danger mt-4 no-print"
                onClick={handleReset}
              >
                Reset demo data
              </button>
            )}
          </>
        ) : (
          <>
            <div className="d-flex flex-wrap gap-2 mb-3 no-print">
              <input
                className="form-control w-auto"
                id="search"
                placeholder="Search"
                aria-label="Search"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => openEditor(tab)}
              >
                Add
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => exportSection(tab)}
              >
                Download CSV
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => window.print()}
              >
                Print
              </button>
            </div>

            <h2 className="h4">{activeSection.title}</h2>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    {activeSection.cols.map(k => (
                      <th key={k}>{LABELS[k] || k[0].toUpperCase() + k.slice(1)}</th>
                    ))}
                    <th className="no-print">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id}>
                      {activeSection.cols.map(k => (
                        <td key={k}>{formatCell(k, r[k])}</td>
                      ))}
                      <td className="no-print text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => openEditor(tab, r.id, true)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-light me-1"
                          onClick={() => openEditor(tab, r.id, false)}
                        >
                          Edit
                        </button>
                        {user.role === 'admin' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(tab, r.id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="modal fade" id="editor" tabIndex={-1} aria-labelledby="eTitle">
        <div className="modal-dialog modal-lg modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="eTitle">
                {editConfig
                  ? `${editor.readOnly ? 'View ' : editor.id ? 'Edit ' : 'Add '}${editConfig.title}`
                  : ''}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
                onClick={() => setEditor(null)}
              />
            </div>
            <div className="modal-body" id="eBody">
              {modalAlert && (
                <div className={`alert alert-${modalAlert.type}`} role="alert">
                  {modalAlert.text}
                </div>
              )}
              {editor && editConfig && (
                <form
                  key={`${editor.key}-${editor.id || 'new'}-${editor.readOnly}`}
                  className={`row g-3${formValidated ? ' was-validated' : ''}`}
                  noValidate
                  onSubmit={handleSave}
                >
                  {editConfig.fields
                    .filter(f => !(editor.readOnly && f[2] === 'password'))
                    .map(([k, label, type, req]) => {
                      let v = editRow[k] ?? '';
                      if (typeof v === 'boolean') v = v ? 'Yes' : 'No';
                      const isSelect = Array.isArray(type) || type === 'planOpts' || type === 'memberOpts';
                      return (
                        <div className={type === 'textarea' ? 'col-12' : 'col-md-6'} key={k}>
                          <label className="form-label" htmlFor={`f_${k}`}>
                            {label}
                          </label>
                          {isSelect ? (
                            <select
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              required={req}
                              disabled={editor.readOnly}
                              defaultValue={v}
                            >
                              <option value="">Choose…</option>
                              {getOptions(type).map(([val, text]) => (
                                <option key={val} value={val}>
                                  {text}
                                </option>
                              ))}
                            </select>
                          ) : type === 'textarea' ? (
                            <textarea
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              rows={3}
                              required={req}
                              disabled={editor.readOnly}
                              defaultValue={v}
                            />
                          ) : (
                            <input
                              className="form-control"
                              id={`f_${k}`}
                              name={k}
                              type={type}
                              required={req}
                              disabled={editor.readOnly}
                              defaultValue={v}
                              min={type === 'number' ? 0 : undefined}
                              pattern={
                                type === 'tel' && editor.key === 'members'
                                  ? '[0-9]{10}'
                                  : undefined
                              }
                              minLength={type === 'password' ? 8 : undefined}
                              autoComplete={type === 'password' ? 'new-password' : undefined}
                            />
                          )}
                        </div>
                      );
                    })}
                  {!editor.readOnly && (
                    <div className="col-12">
                      <button className="btn btn-accent" type="submit">
                        Save
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
