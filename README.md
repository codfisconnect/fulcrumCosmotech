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
must point at the deployed backend in production; locally it defaults to
`http://localhost:8080`. The Supabase values are only needed if Supabase is used.

### 3. Deploy Supabase Database Schema
Copy and execute the contents of [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor. This initializes tables for `profiles`, `technologies`, `products`, `academy_courses`, `clinic_consultings`, `quote_requests`, `academy_applications`, and `enquiries` with Row Level Security (RLS) enabled.

### 4. Run the Backend (Spring Boot)
The backend requires a JWT secret in every environment; there is no default.
```bash
cd backend
export JWT_SECRET="$(openssl rand -base64 48)"
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```
The `dev` profile uses in-memory H2. For production use the `prod` profile with
`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` and
`SPRING_DATASOURCE_PASSWORD` set (see `backend/.env.example`). To create the
first admin account, also set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` for
one start, then remove them.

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
