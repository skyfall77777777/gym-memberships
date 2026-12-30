'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { hashPassword } from '@/lib/helpers';
import { Session } from '@/lib/store';
import { useStore } from './StoreProvider';

export default function LoginClient() {
  const { data, ready, updateData } = useStore();
  const router = useRouter();
  const [alert, setAlert] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [loginValidated, setLoginValidated] = useState(false);
  const [resetValidated, setResetValidated] = useState(false);
  const failsRef = useRef(0);

  useEffect(() => {
    if (!ready || !data) return;
    const s = Session.get();
    if (s?.type === 'member' && data.members.some(m => m.id === s.id)) {
      router.replace('/member');
    }
  }, [ready, data, router]);

  const handleLogin = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    setLoginValidated(true);
    if (!form.checkValidity() || !data) return;
    if (failsRef.current >= 5) {
      setAlert({
        type: 'danger',
        text: 'Too many attempts. Reload the page and try again.'
      });
      return;
    }
    const user = form.elements.namedItem('user').value.trim().toLowerCase();
    const pass = form.elements.namedItem('pass').value;
    const m = data.members.find(
      x => x.username.toLowerCase() === user || x.email.toLowerCase() === user
    );
    if (m && m.hash === (await hashPassword(pass, m.salt))) {
      Session.set({ type: 'member', id: m.id });
      router.push('/member');
    } else {
      failsRef.current += 1;
      setAlert({ type: 'danger', text: 'Incorrect username or password.' });
    }
  };

  const handleReset = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    setResetValidated(true);
    if (!form.checkValidity() || !data) return;
    const email = form.elements.namedItem('email').value.trim().toLowerCase();
    const dob = form.elements.namedItem('dob').value;
    const newPassword = form.elements.namedItem('password').value;
    const m = data.members.find(
      x => x.email.toLowerCase() === email && x.dob === dob
    );
    if (!m) {
      setAlert({ type: 'danger', text: 'Those details do not match.' });
      return;
    }
    const hash = await hashPassword(newPassword, m.salt);
    updateData(prev => ({
      ...prev,
      members: prev.members.map(x => (x.id === m.id ? { ...x, hash } : x))
    }));
    form.reset();
    setResetValidated(false);
    setShowReset(false);
    setAlert({ type: 'success', text: 'Password changed. You can log in now.' });
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-5">
        {alert && (
          <div id="msg">
            <div className={`alert alert-${alert.type}`} role="alert">
              {alert.text}
            </div>
          </div>
        )}
        <form
          id="login"
          className={loginValidated ? 'was-validated' : undefined}
          noValidate
          onSubmit={handleLogin}
        >
          <label className="form-label" htmlFor="user">
            Username or email
          </label>
          <input
            id="user"
            name="user"
            className="form-control mb-3"
            required
            autoComplete="username"
          />
          <label className="form-label" htmlFor="pass">
            Password
          </label>
          <input
            id="pass"
            name="pass"
            type="password"
            className="form-control mb-3"
            required
            autoComplete="current-password"
          />
          <button className="btn btn-accent w-100" type="submit">
            Login
          </button>
        </form>
        <button
          type="button"
          className="btn btn-link px-0 mt-2"
          id="forgot"
          onClick={() => setShowReset(s => !s)}
        >
          Forgot password?
        </button>
        <form
          id="reset"
          className={`border rounded p-3${showReset ? '' : ' d-none'}${resetValidated ? ' was-validated' : ''}`}
          noValidate
          onSubmit={handleReset}
        >
          <p className="small">
            Demo reset: confirm your email and date of birth. A live site must
            email a one-time link instead.
          </p>
          <input
            name="email"
            type="email"
            className="form-control mb-2"
            placeholder="Email"
            aria-label="Email"
            required
          />
          <input
            name="dob"
            type="date"
            className="form-control mb-2"
            aria-label="Date of birth"
            required
          />
          <input
            name="password"
            type="password"
            className="form-control mb-2"
            placeholder="New password (8+ characters)"
            aria-label="New password"
            minLength={8}
            required
          />
          <button className="btn btn-light" type="submit">
            Reset password
          </button>
        </form>
      </div>
    </div>
  );
}
