# IronPulse Fitness – Next.js App

Migrated from the original static HTML, CSS, and JavaScript demo into **Next.js (App Router)** with React and Bootstrap 5.

The original static files are preserved in [`temp-static/`](./temp-static/).

## Routes
| Next.js route | Original file |
| --- | --- |
| `/` | `temp-static/index.html` |
| `/about` | `temp-static/about.html` |
| `/services` | `temp-static/services.html` |
| `/plans` | `temp-static/plans.html` |
| `/schedule` | `temp-static/schedule.html` |
| `/trainers` | `temp-static/trainers.html` |
| `/gallery` | `temp-static/gallery.html` |
| `/contact` | `temp-static/contact.html` |
| `/trial` | `temp-static/trial.html` |
| `/register` | `temp-static/register.html` |
| `/login` | `temp-static/login.html` |
| `/member` | `temp-static/member.html` |
| `/admin` | `temp-static/admin.html` |
| `/privacy` | `temp-static/privacy.html` |
| `/terms` | `temp-static/terms.html` |

## Structure
- `app/` – App Router pages, root layout, favicon (`icon.svg`), global theme styles (`globals.css`)
- `components/` – Shared UI (`SiteHeader`, `SiteFooter`, `PageHead`, `PlanCard`, `StoreProvider`) and interactive client components
- `lib/` – Brand config (`config.js`), localStorage/sessionStorage layer (`store.js`), helpers (`helpers.js`), and demo/Razorpay test checkout (`checkout.js`)
- `temp-static/` – Original HTML, CSS, and JS files moved here for reference

## Run
```bash
npm install
npm run dev
```
Open http://localhost:3000

Production build:
```bash
npm run build
npm start
```

## Demo accounts (local testing only)
- Member: `member` / `Member@123`
- Admin: `admin` / `Admin@123`
- Staff: `staff` / `Staff@123` (no delete, plans, payments or revenue)

## Important limits
This is a demo, not a system to run a real gym on:
- Data lives in one browser (`localStorage` / `sessionStorage`). Visitors and staff do not share it.
- Logins and roles can be bypassed using browser developer tools. Do not enter real member details.
- Payments are simulated, or Razorpay *test* mode without signature verification. Never put a Razorpay key secret in client files.
- Emails are queued on screen only; WhatsApp and email reminders are sent by hand.
- Replace sample contacts, reviews, achievements, trainers, prices, and policies before publishing.
