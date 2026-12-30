'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CONFIG, NAV_LINKS, TOP_LINKS } from '@/lib/config';

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [first, ...rest] = CONFIG.brand.split(' ');

  const closeMenu = () => {
    const el = document.getElementById('menu');
    if (el && window.bootstrap?.Offcanvas) {
      const instance = window.bootstrap.Offcanvas.getInstance(el);
      instance?.hide();
    }
  };

  return (
    <>
      <a className="visually-hidden-focusable btn btn-light" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="container-fluid d-flex align-items-center gap-3">
          <Link className="brand me-auto" href="/">
            <i aria-hidden="true" />
            <span>
              {first}
              <small>{rest.join(' ')}</small>
            </span>
          </Link>
          <nav className="top-links d-none d-xl-flex me-auto" aria-label="Main">
            {TOP_LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={pathname === href ? 'active' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link className="login-link d-none d-sm-flex" href="/login">
            Member login <b aria-hidden="true">→</b>
          </Link>
          <button
            className="menu-btn"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#menu"
            aria-label="Open menu"
          >
            ☰
          </button>
        </div>
      </header>
      <div className="offcanvas offcanvas-end" tabIndex={-1} id="menu" aria-label="Menu">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">Menu</h5>
          <button
            className="btn-close"
            type="button"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          />
        </div>
        <div className="offcanvas-body">
          <ul className="navbar-nav">
            {NAV_LINKS.map(([href, label]) => (
              <li className="nav-item" key={href}>
                <Link
                  href={href}
                  onClick={closeMenu}
                  className={`nav-link${pathname === href ? ' active' : ''}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="btn btn-accent mt-3" href="/register" onClick={closeMenu}>
            Join Now
          </Link>
        </div>
      </div>
    </>
  );
}
