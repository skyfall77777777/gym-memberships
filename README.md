# IronPulse Fitness – gym website demo (HTML, CSS, JavaScript, Bootstrap)

## Files
    index, about, plans, services, trainers, gallery, register,
    login, member, contact, admin, privacy, terms   (.html)
    css/style.css   theme (dark, red accent)
    js/config.js   hero photo, your brand, contacts, map, Razorpay test key
    js/store.js    data and sample records
    js/common.js   header, footer, helpers
    js/public.js   public pages
    js/member.js   login, member portal, payments
    js/admin.js    dashboard
    js/extras.js   timetable, free trial, BMI (schedule.html, trial.html)

## Run
Unzip and open index.html. Internet is needed for Bootstrap, the map and Razorpay.
Or run `python -m http.server 8000` here and open http://localhost:8000

## Demo accounts (local testing only)
- Member: member / Member@123
- Admin:  admin / Admin@123
- Staff:  staff / Staff@123 (no delete, plans, payments or revenue)

## Publish
Upload the folder contents to any static host (Netlify, GitHub Pages, Cloudflare Pages,
or your host's public_html), then point your domain at it in the host's domain settings.

## Important limits
This is a demo, not a system to run a real gym on:
- Data lives in one browser. Visitors and staff do not share it, so you will not receive
  their registrations or enquiries.
- Logins and roles can be bypassed by anyone using browser developer tools. Do not enter
  real member details.
- Payments are simulated, or Razorpay *test* mode without signature verification.
  Never put a Razorpay key secret in these files.
- Emails are queued on screen only; WhatsApp and email reminders are sent by hand.
- There is no MySQL database. A live system needs a server (for example the PHP + MySQL
  version in the original specification).
- Before publishing: replace sample contacts, reviews, achievements, trainers, prices and
  policies, and remove the demo accounts and their on-page hints.
