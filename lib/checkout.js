'use client';

import { CONFIG } from './config';
import { esc, money } from './helpers';

export function startCheckout({ member, plan, onPaid, onMessage }) {
  const key = CONFIG.razorpayTestKey;
  if (!key) {
    if (window.confirm(`DEMO PAYMENT (no money moves)\n${plan.name}: ${money(plan.price)}\n\nMark as paid?`)) {
      onPaid('Simulated');
    }
    return;
  }
  if (!key.startsWith('rzp_test_')) {
    onMessage?.('This demo only accepts Razorpay test keys. Live payments need a server.', 'danger');
    return;
  }
  const open = () => new window.Razorpay({
    key,
    amount: plan.price * 100,
    currency: 'INR',
    name: CONFIG.brand,
    description: plan.name,
    prefill: { name: member.name, email: member.email, contact: member.phone },
    handler: r => onPaid('Razorpay test', r.razorpay_payment_id)
  }).open();

  if (window.Razorpay) return open();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = open;
  s.onerror = () => onMessage?.('Could not load Razorpay.', 'danger');
  document.head.append(s);
}

export function printReceipt({ payment, memberName, planName, onMessage }) {
  const w = window.open('', '_blank');
  if (!w) {
    onMessage?.('Allow pop-ups to print the receipt.', 'warning');
    return;
  }
  w.document.write(
    `<title>Receipt ${esc(payment.id)}</title>` +
    `<body style="font-family:sans-serif;padding:2rem">` +
    `<h2>${esc(CONFIG.brand)}</h2><h3>Receipt (demo)</h3>` +
    `<p>No: ${esc(payment.id)}<br>Date: ${esc(payment.date)}<br>` +
    `Member: ${esc(memberName)}<br>Plan: ${esc(planName)}<br>` +
    `Amount: ${money(payment.amount)}<br>Method: ${esc(payment.method)}<br>` +
    `Status: ${esc(payment.status)}</p></body>`
  );
  w.document.close();
  w.focus();
  w.print();
}
