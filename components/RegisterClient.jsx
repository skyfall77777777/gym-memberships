'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { addDays, hashPassword, money, today, uid } from '@/lib/helpers';
import { Session } from '@/lib/store';
import { useStore } from './StoreProvider';

export default function RegisterClient() {
  const { data, updateData } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [planId, setPlanId] = useState('');
  const [regDate, setRegDate] = useState('');
  const [maxDob, setMaxDob] = useState('');
  const [validated, setValidated] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const t = today();
    setRegDate(t);
    setMaxDob(addDays(t, -365 * 12));
  }, []);

  useEffect(() => {
    setPlanId(searchParams.get('plan') || '');
  }, [searchParams]);

  const syncConfirmValidity = form => {
    const pw = form.elements.namedItem('password');
    const cf = form.elements.namedItem('confirm');
    if (pw && cf) {
      cf.setCustomValidity(cf.value === pw.value ? '' : 'Passwords do not match');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!data) return;
    const form = e.currentTarget;
    syncConfirmValidity(form);
    setValidated(true);
    if (!form.checkValidity()) {
      setAlert({
        type: 'danger',
        text: 'Please correct the highlighted fields (age 12+, 10-digit phone, matching passwords).'
      });
      return;
    }
    const fd = new FormData(form);
    const d = Object.fromEntries(
      [...fd.entries()].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    const low = s => String(s).toLowerCase();
    if (
      data.members.some(
        m => low(m.username) === low(d.username) || low(m.email) === low(d.email)
      )
    ) {
      setAlert({
        type: 'danger',
        text: 'That username or email is already registered.'
      });
      return;
    }
    const id = uid('m');
    const password = form.elements.namedItem('password').value;
    delete d.password;
    delete d.confirm;
    const hash = await hashPassword(password, id);
    updateData(prev => ({
      ...prev,
      members: [
        ...prev.members,
        { ...d, id, start: '', expiry: '', workout: '', diet: '', salt: id, hash }
      ],
      mailQueue: [
        ...prev.mailQueue,
        {
          id: uid('q'),
          to: d.email,
          subject: 'Welcome to ' + CONFIG.brand,
          date: today()
        }
      ]
    }));
    Session.set({ type: 'member', id });
    router.push('/member');
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-9">
        {alert && (
          <div id="msg">
            <div className={`alert alert-${alert.type}`} role="alert">
              {alert.text}
            </div>
          </div>
        )}
        <form
          id="reg"
          className={`row g-3${validated ? ' was-validated' : ''}`}
          noValidate
          onInput={e => syncConfirmValidity(e.currentTarget)}
          onSubmit={handleSubmit}
        >
          <div className="col-md-6">
            <label className="form-label" htmlFor="name">
              Full name
            </label>
            <input
              className="form-control"
              id="name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="dob">
              Date of birth
            </label>
            <input
              className="form-control"
              id="dob"
              name="dob"
              type="date"
              required
              max={maxDob}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="gender">
              Gender
            </label>
            <select className="form-select" id="gender" name="gender" required defaultValue="">
              <option value="">Choose…</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
              <option>Prefer not to say</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="phone">
              Phone number
            </label>
            <input
              className="form-control"
              id="phone"
              name="phone"
              type="tel"
              required
              pattern="[0-9]{10}"
              title="10 digits"
              autoComplete="tel"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="email">
              Email address
            </label>
            <input
              className="form-control"
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="planId">
              Membership plan
            </label>
            <select
              className="form-select"
              id="planId"
              name="planId"
              required
              value={planId}
              onChange={e => setPlanId(e.target.value)}
            >
              <option value="">Choose…</option>
              {(data?.plans || []).map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} – {money(p.price)}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="address">
              Address
            </label>
            <textarea
              className="form-control"
              id="address"
              name="address"
              required
              maxLength={250}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="registered">
              Registration date
            </label>
            <input
              className="form-control"
              id="registered"
              name="registered"
              type="date"
              required
              readOnly
              value={regDate}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="username">
              Username
            </label>
            <input
              className="form-control"
              id="username"
              name="username"
              type="text"
              required
              pattern="[A-Za-z0-9_]{3,20}"
              title="3-20 letters, numbers or _"
              autoComplete="username"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="password">
              Password (8+ characters)
            </label>
            <input
              className="form-control"
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="confirm">
              Confirm password
            </label>
            <input
              className="form-control"
              id="confirm"
              name="confirm"
              type="password"
              required
              autoComplete="new-password"
            />
          </div>
          <div className="col-12">
            <button className="btn btn-accent btn-lg" type="submit">
              Submit registration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
