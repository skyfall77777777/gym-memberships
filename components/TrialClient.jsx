'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { today, uid } from '@/lib/helpers';
import { useStore } from './StoreProvider';

export default function TrialClient() {
  const { updateData } = useStore();
  const searchParams = useSearchParams();
  const classNames = useMemo(
    () => [...new Set(CONFIG.timetable.map(c => c[2])), 'Gym floor'],
    []
  );
  const [cls, setCls] = useState('');
  const [minDate, setMinDate] = useState('');
  const [validated, setValidated] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    setMinDate(today());
  }, []);

  useEffect(() => {
    const param = searchParams.get('class') || '';
    if (classNames.includes(param)) setCls(param);
  }, [searchParams, classNames]);

  const handleSubmit = e => {
    e.preventDefault();
    const form = e.currentTarget;
    setValidated(true);
    if (!form.checkValidity()) {
      setAlert({
        type: 'danger',
        text: 'Please complete every field with a 10-digit phone and a date from today.'
      });
      return;
    }
    const fd = new FormData(form);
    const d = Object.fromEntries(
      [...fd.entries()].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    updateData(prev => ({
      ...prev,
      enquiries: [
        ...prev.enquiries,
        {
          id: uid('e'),
          date: today(),
          status: 'New',
          name: d.name,
          phone: d.phone,
          email: d.email,
          subject: 'Free trial: ' + d.cls,
          message: 'Preferred date: ' + d.visit
        }
      ]
    }));
    form.reset();
    setCls('');
    setValidated(false);
    setAlert({
      type: 'success',
      text: 'Trial request saved. In this demo it shows under Enquiries in this browser only.'
    });
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        {alert && (
          <div id="msg">
            <div className={`alert alert-${alert.type}`} role="alert">
              {alert.text}
            </div>
          </div>
        )}
        <form
          id="trial"
          className={`row g-3${validated ? ' was-validated' : ''}`}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="col-md-6">
            <label className="form-label" htmlFor="name">
              Name
            </label>
            <input
              className="form-control"
              id="name"
              name="name"
              type="text"
              required
              maxLength={60}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="phone">
              Phone (10 digits)
            </label>
            <input
              className="form-control"
              id="phone"
              name="phone"
              type="tel"
              required
              pattern="[0-9]{10}"
            />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="email">
              Email
            </label>
            <input className="form-control" id="email" name="email" type="email" required />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="visit">
              Preferred date
            </label>
            <input
              className="form-control"
              id="visit"
              name="visit"
              type="date"
              required
              min={minDate}
            />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="cls">
              Class or area
            </label>
            <select
              className="form-select"
              id="cls"
              name="cls"
              required
              value={cls}
              onChange={e => setCls(e.target.value)}
            >
              <option value="">Choose…</option>
              {classNames.map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <button className="btn btn-accent btn-lg" type="submit">
              Request my trial
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
