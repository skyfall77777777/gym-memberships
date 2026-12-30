'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { today, uid, waLink } from '@/lib/helpers';
import { useStore } from './StoreProvider';

export default function ContactClient() {
  const { updateData } = useStore();
  const searchParams = useSearchParams();
  const [subject, setSubject] = useState('');
  const [validated, setValidated] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    setSubject(searchParams.get('subject') || '');
  }, [searchParams]);

  const handleSubmit = e => {
    e.preventDefault();
    const form = e.currentTarget;
    setValidated(true);
    if (!form.checkValidity()) {
      setAlert({
        type: 'danger',
        text: 'Please complete every field (10-digit phone, message of 10+ characters).'
      });
      return;
    }
    const fd = new FormData(form);
    const entry = Object.fromEntries(
      [...fd.entries()].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    updateData(prev => ({
      ...prev,
      enquiries: [
        ...prev.enquiries,
        { id: uid('e'), date: today(), status: 'New', ...entry }
      ]
    }));
    form.reset();
    setSubject('');
    setValidated(false);
    setAlert({
      type: 'success',
      text: 'Enquiry saved. In this demo it appears in the admin dashboard of this browser only.'
    });
  };

  return (
    <>
      <div className="row g-4">
        <div className="col-lg-5" id="info">
          <h2>Find us</h2>
          <p>{CONFIG.address}</p>
          <p>
            <a href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}>{CONFIG.phone}</a>
            <br />
            <a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a>
          </p>
          <a
            className="btn btn-success mb-3"
            href={waLink('Hi, I would like to know more.')}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp
          </a>
          <h3 className="h5">Opening hours</h3>
          {CONFIG.hours.map(([d, h]) => (
            <div key={d}>
              {d}: {h}
            </div>
          ))}
        </div>
        <div className="col-lg-7">
          {alert && (
            <div id="msg">
              <div className={`alert alert-${alert.type}`} role="alert">
                {alert.text}
              </div>
            </div>
          )}
          <form
            id="enq"
            className={`row g-3${validated ? ' was-validated' : ''}`}
            noValidate
            onSubmit={handleSubmit}
          >
            <div className="col-md-6">
              <label className="form-label" htmlFor="name">
                Name
              </label>
              <input className="form-control" id="name" name="name" type="text" required />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="phone">
                Phone
              </label>
              <input
                className="form-control"
                id="phone"
                name="phone"
                type="tel"
                required
                pattern="[0-9]{10}"
                title="10 digits"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input className="form-control" id="email" name="email" type="email" required />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="subject">
                Subject
              </label>
              <input
                className="form-control"
                id="subject"
                name="subject"
                type="text"
                required
                value={subject}
                onChange={e => setSubject(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="message">
                Message
              </label>
              <textarea
                className="form-control"
                id="message"
                name="message"
                rows={4}
                required
                minLength={10}
                maxLength={600}
              />
            </div>
            <div className="col-12">
              <button className="btn btn-accent" type="submit">
                Send enquiry
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="ratio ratio-21x9 mt-4" id="map">
        <iframe
          title="Gym location map"
          loading="lazy"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(CONFIG.mapQuery)}&output=embed`}
        />
      </div>
    </>
  );
}
