'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { addDays, money, nowTime, today, uid, waLink } from '@/lib/helpers';
import { printReceipt, startCheckout } from '@/lib/checkout';
import { Session } from '@/lib/store';
import { useStore } from './StoreProvider';

export default function MemberPortalClient() {
  const { data, ready, updateData, planName, memberName } = useStore();
  const router = useRouter();
  const [memberId, setMemberId] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!ready || !data) return;
    const s = Session.get();
    const found = s?.type === 'member' && data.members.find(x => x.id === s.id);
    if (!found) {
      router.replace('/login');
      return;
    }
    setMemberId(found.id);
    setSelectedPlanId(prev => prev || found.planId || data.plans[0]?.id || '');
  }, [ready, data, router]);

  const member = data?.members.find(x => x.id === memberId);
  if (!ready || !member) return null;

  const t = today();
  const active = Boolean(member.expiry && member.expiry >= t);
  const left = active
    ? Math.round((new Date(member.expiry) - new Date(t)) / 864e5)
    : 0;
  const pays = data.payments.filter(p => p.memberId === member.id).reverse();
  const visits = data.attendance.filter(a => a.memberId === member.id).reverse();
  const openVisit = visits.find(a => !a.checkOut && a.date === t);

  const handleLogout = () => {
    Session.clear();
    router.push('/login');
  };

  const handlePay = () => {
    const plan = data.plans.find(p => p.id === selectedPlanId);
    if (!plan) return;
    startCheckout({
      member,
      plan,
      onMessage: (text, type) => setAlert({ text, type }),
      onPaid: (method, ref) => {
        const from = member.expiry && member.expiry >= today() ? member.expiry : today();
        const payment = {
          id: uid('PAY-').toUpperCase(),
          memberId: member.id,
          planId: plan.id,
          amount: plan.price,
          date: today(),
          method,
          status: method === 'Razorpay test' ? 'Test (unverified)' : 'Paid',
          ref
        };
        updateData(prev => ({
          ...prev,
          payments: [...prev.payments, payment],
          members: prev.members.map(m =>
            m.id === member.id
              ? {
                  ...m,
                  planId: plan.id,
                  start: m.start || today(),
                  expiry: addDays(from, +plan.days)
                }
              : m
          ),
          mailQueue: [
            ...prev.mailQueue,
            { id: uid('q'), to: member.email, subject: 'Payment receipt', date: today() }
          ]
        }));
        setAlert({ type: 'success', text: 'Payment recorded.' });
      }
    });
  };

  const handleCheck = () => {
    if (openVisit) {
      updateData(prev => ({
        ...prev,
        attendance: prev.attendance.map(a =>
          a.id === openVisit.id ? { ...a, checkOut: nowTime() } : a
        )
      }));
    } else {
      updateData(prev => ({
        ...prev,
        attendance: [
          ...prev.attendance,
          { id: uid('a'), memberId: member.id, date: today(), checkIn: nowTime(), checkOut: '' }
        ]
      }));
    }
  };

  const handleReview = e => {
    e.preventDefault();
    const form = e.currentTarget;
    const text = form.elements.namedItem('text').value.trim();
    const rating = Number(form.elements.namedItem('rating').value);
    if (!text) return;
    updateData(prev => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        { id: uid('r'), name: member.name, text, rating, approved: false }
      ]
    }));
    form.reset();
    setAlert({ type: 'success', text: 'Thanks. Your review is waiting for approval.' });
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
      <div id="portal">
        <div className="d-flex justify-content-between mb-3">
          <h2>Hello, {member.name}</h2>
          <button type="button" className="btn btn-outline-light" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {active && left <= 7 && (
          <div className="alert alert-warning">
            Your membership expires in {left} day(s). Renew below.
          </div>
        )}

        <div className="row g-3">
          <div className="col-lg-4">
            <div className="card h-100">
              <div className="card-body">
                <h3 className="h5">Profile</h3>
                {[
                  ['Email', member.email],
                  ['Phone', member.phone],
                  ['Date of birth', member.dob],
                  ['Gender', member.gender],
                  ['Address', member.address],
                  ['Registered', member.registered]
                ].map(([k, v]) => (
                  <div key={k}>
                    <strong>{k}:</strong> {v}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card kpi h-100">
              <div className="card-body">
                <h3 className="h5">Membership</h3>
                <p>
                  Plan: <strong>{planName(member.planId)}</strong>
                  <br />
                  Expiry: {member.expiry || 'Not started'}
                  <br />
                  Status:{' '}
                  <span className={`badge text-bg-${active ? 'success' : 'danger'}`}>
                    {active ? 'Active' : member.expiry ? 'Expired' : 'Payment pending'}
                  </span>
                  <br />
                  Last payment: {pays[0]?.status || 'None'}
                </p>
                <label className="form-label" htmlFor="buy">
                  Pay or renew
                </label>
                <select
                  id="buy"
                  className="form-select mb-2"
                  value={selectedPlanId}
                  onChange={e => setSelectedPlanId(e.target.value)}
                >
                  {data.plans.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} – {money(p.price)}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-accent" onClick={handlePay}>
                  Pay now
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card h-100">
              <div className="card-body">
                <h3 className="h5">Attendance</h3>
                <button
                  type="button"
                  className="btn btn-light mb-2"
                  disabled={!active}
                  onClick={handleCheck}
                >
                  {openVisit ? 'Check out' : 'Check in'}
                </button>
                {visits.length ? (
                  visits.slice(0, 5).map(a => (
                    <div key={a.id}>
                      {a.date}: {a.checkIn} – {a.checkOut || '…'}
                    </div>
                  ))
                ) : (
                  <p>No visits yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body">
                <h3 className="h5">Workout plan</h3>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {member.workout || 'Not assigned yet.'}
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card h-100">
              <div className="card-body">
                <h3 className="h5">Diet plan</h3>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {member.diet || 'Not assigned yet.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <h3 className="h5 mt-4">Payment history</h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Receipt</th>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pays.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.date}</td>
                  <td>{planName(p.planId)}</td>
                  <td>{money(p.amount)}</td>
                  <td>{p.status}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-light"
                      onClick={() =>
                        printReceipt({
                          payment: p,
                          memberName: memberName(p.memberId),
                          planName: planName(p.planId),
                          onMessage: (text, type) => setAlert({ text, type })
                        })
                      }
                    >
                      Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <a
          className="btn btn-success me-2"
          target="_blank"
          rel="noopener noreferrer"
          href={waLink('Support request from ' + member.name)}
        >
          WhatsApp support
        </a>

        <form id="review" className="mt-4" onSubmit={handleReview}>
          <h3 className="h5">Leave a review</h3>
          <textarea
            name="text"
            className="form-control mb-2"
            aria-label="Your review"
            required
            maxLength={300}
          />
          <select
            name="rating"
            className="form-select w-auto d-inline-block me-2"
            aria-label="Rating"
            defaultValue="5"
          >
            <option>5</option>
            <option>4</option>
            <option>3</option>
            <option>2</option>
            <option>1</option>
          </select>
          <button className="btn btn-light" type="submit">
            Send for approval
          </button>
        </form>
      </div>
    </>
  );
}
