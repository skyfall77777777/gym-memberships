'use client';

import Link from 'next/link';
import { CONFIG, NAV_LINKS } from '@/lib/config';
import { waLink } from '@/lib/helpers';

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <>
      <footer className="site-footer pt-5 pb-3">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-3">
              <h5>{CONFIG.brand}</h5>
              <p>Train hard. Recover well. Stay consistent.</p>
              {Object.entries(CONFIG.social).map(([name, url]) => (
                <a
                  key={name}
                  className="me-3"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name}
                </a>
              ))}
            </div>
            <div className="col-md-3">
              <h6>Quick links</h6>
              {NAV_LINKS.map(([href, label]) => (
                <div key={href}>
                  <Link href={href}>{label}</Link>
                </div>
              ))}
              <div>
                <Link href="/admin">Admin</Link>
              </div>
            </div>
            <div className="col-md-3">
              <h6>Opening hours</h6>
              {CONFIG.hours.map(([days, hours]) => (
                <p className="mb-2" key={days}>
                  {days}
                  <br />
                  {hours}
                </p>
              ))}
            </div>
            <div className="col-md-3">
              <h6>Contact</h6>
              <p>
                {CONFIG.address}
                <br />
                {CONFIG.phone}
                <br />
                {CONFIG.email}
              </p>
              <Link href="/privacy">Privacy Policy</Link> ·{' '}
              <Link href="/terms">Terms</Link>
            </div>
          </div>
          <hr />
          <p className="small mb-0">
            © {year} {CONFIG.brand} · Demo site, data stays in this browser.
          </p>
        </div>
      </footer>
      <nav className="mobile-bar d-md-none" aria-label="Quick actions">
        <a href={`tel:${CONFIG.phone.replace(/\s/g, '')}`}>Call</a>
        <Link href="/trial">Free trial</Link>
        <Link href="/register">Join now</Link>
      </nav>
      <a
        className="wa-float"
        href={waLink('Hi, I have a question about membership.')}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
    </>
  );
}
