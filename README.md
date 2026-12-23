# Fulcrum Cosmotech B2B Aesthetic Ecosystem Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF.svg)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E.svg)](https://supabase.com/)

A modern, open-source B2B digital ecosystem platform for **Fulcrum Cosmotech**, bringing together medical aesthetic technology, clinical skincare products, FAAAST Academy hands-on education, and turnkey clinic consulting.

---

## 🌟 Key Features

* **100% Real Aesthetic Industry Data:** Accurate clinical specs for Diode Lasers (808nm), CO2 Fractional, 7D HIFU, RF Microneedling, Picosecond Lasers, and professional formulations (*Hydra Glow Serum*, *Vitamin C 20%*, *Peptide Radiance Cream*).
* **Supabase Auth & User Profiles:** Built-in Sign Up, Sign In, Sign Out, session management, role selection (Doctor, Clinic Owner, Aesthetician, Student, Buyer), and user dashboard.
* **4-Slide Auto-Playing Hero Slider:** Features 4 glassmorphism ecosystem cards as specified in the brand design blueprint.
* **Category Filterable Catalogs:** Search and filter technology devices and skincare products with instant UI updates.
* **Multi-Channel Lead Engine:** Direct price quote modal, FAAAST Academy application workflow, clinic consulting scheduler, and pre-filled instant WhatsApp chat link generator.
* **Offline & Demo Resilient:** Integrated client fallback store for seamless demonstration out-of-the-box even prior to configuring live Supabase environment variables.

---

## 🏗️ Technology Stack

* **Frontend:** React 18 + Vite
* **Authentication & Backend:** Supabase JS Client (`@supabase/supabase-js`)
* **Styling:** Modular Vanilla CSS with CSS Custom Properties (`:root` design tokens)
* **Icons:** Lucide React (`lucide-react`)
* **Feedback & FX:** Canvas Confetti (`canvas-confetti`)

---

## ⚡ Quickstart & Local Development

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/codfisconnect/fulcrumCosmotech.git
cd fulcrumCosmotech
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root and fill it in. `VITE_API_URL`
must point at the deployed `server/` API in production; locally it defaults
to `http://localhost:8080`. Supabase values are legacy/optional.

### 3. Run the Backend (Node/Express/Prisma — canonical)
The canonical backend is `server/` (Node 22, Express, Prisma, PostgreSQL).
The Spring Boot `backend/` tree and Supabase schema are legacy and are not
required to run the app.
```bash
cd server
cp .env.example .env   # set DATABASE_URL, DIRECT_URL and a JWT_SECRET (min 32 chars)
npm ci
npx prisma migrate deploy
npm run seed           # catalogue seed
npm run build && npm start   # API on http://localhost:8080, health at /api/health
```
Create the first admin with `ADMIN_EMAIL` / `ADMIN_PASSWORD` set in
`server/.env`, then `npm run seed:admin`; remove the password afterwards.
Razorpay and Cloudinary keys in `server/.env.example` are optional in dev
and required only for live payments/uploads.

### 4. Legacy backends (optional)
`backend/` (Spring Boot) requires a JWT secret in every environment; there
is no default. See `backend/.env.example`. It is kept for reference and is
not the production path.

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Repository Structure

```
fulcrumNew/
├── public/
├── src/
│   ├── components/       # Navbar, Footer, HeroSlider, AuthModal, QuoteModal, DashboardModal
│   ├── context/          # AuthContext (Supabase + Local fallback session provider)
│   ├── data/             # Real aesthetic industry medical & skincare dataset
│   ├── lib/              # Supabase client setup & local store fallback
│   ├── pages/            # HomePage, TechnologyPage, ProductsPage, AcademyPage, ConsultingPage, AboutPage, ContactPage
│   ├── styles/           # CSS design system & tokens
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   └── schema.sql        # Open-source Supabase database schema & seed scripts
├── .env.example
├── LICENSE               # MIT Open-Source License
├── package.json
├── README.md
└── vite.config.js
```

---

## 📄 Open-Source License

This project is licensed under the terms of the [MIT License](LICENSE).

---

## Email OTP login (live serverless backend)

Account creation/sign-in is email OTP first (sign up: name + email ->
OTP; sign in: email -> OTP, unknown email asks for a name and creates
the account), with email + password as the secondary option. Existing
password accounts can also sign in with an email OTP (matched by
email, password kept).

Real OTP email needs one provider configured in Vercel environment
variables (never commit values):

- Brevo (preferred): `BREVO_API_KEY` and `EMAIL_FROM`
  (optional `EMAIL_FROM_NAME`), or
- SMTP: `SMTP_HOST`, `SMTP_PORT` (465 implicit TLS / 587 STARTTLS),
  `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM`
  (optional `EMAIL_FROM_NAME`).

`EMAIL_FROM` may be `Fulcrum <no-reply@example.com>` or a plain
address, and must be a verified sender/domain with the provider.
Without a provider, email OTP request returns
`503 EMAIL_OTP_NOT_CONFIGURED` and the UI directs users to the
password option (no fake send, OTP never returned). `OTP_TEST_MODE=1`
is a local-test-only hook that returns the OTP in the response; never
enable it in production. The old phone OTP endpoints remain in the
API but are dormant — the UI no longer offers phone OTP.
