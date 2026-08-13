# Fulcrum Cosmotech - Comprehensive Product Requirements Document (PRD)

**Document Version:** 1.0.0  
**Project Title:** Fulcrum Cosmotech B2B Aesthetic Ecosystem Platform  
**Target Delivery:** Production-Ready Client Demo & Scalable Frontend Architecture  
**Status:** Approved for Implementation  
**Author:** Technical Product Architecture Team  

---

## 1. Executive Summary

**Fulcrum Cosmotech** is a premier B2B aesthetic technology and professional services provider. This Product Requirements Document (PRD) defines the specification for building a responsive digital ecosystem platform. The platform positions Fulcrum Cosmotech not merely as an equipment vendor, but as a complete 360-degree aesthetic ecosystem partner for doctors, clinic owners, aesthetic practitioners, students, and beauty business operators.

The digital platform brings together four primary operational pillars into a unified experience:
1. **Advanced Aesthetic Technology** (Medical & Clinical Devices)
2. **Premium Professional Products** (Clinical Skincare & Consumables)
3. **FAAAST Academy** (Hands-on Training, Certification & Career Placement)
4. **Clinic Consulting & Business Support** (Turnkey Clinic Setup, Technology Selection & Operational Support)

---

## 2. Product Vision & Business Objectives

### 2.1 Product Vision
To establish Fulcrum Cosmotech as the most trusted, technology-led B2B aesthetic ecosystem in the market by delivering a digital experience that mirrors the luxury, precision, and technological sophistication of the medical aesthetics industry.

### 2.2 Core Business Goals
* **Elevate Brand Credibility:** Establish an authoritative digital presence for clinic owners, dermatologists, plastic surgeons, and aesthetic professionals.
* **Streamline Product & Technology Discovery:** Enable seamless exploration of high-tech devices and professional skincare formulations.
* **Lead Generation & Conversion:** Convert high-intent B2B visitors into qualified leads via direct Quote Requests, Consultation Bookings, WhatsApp, and Direct Phone actions.
* **Drive FAAAST Academy Enrollment:** Boost admissions for specialized hands-on aesthetic training programs and workshops.
* **Promote Turnkey Clinic Consulting:** Attract new clinic setup projects and equipment upgrade consultations.
* **Provide Future-Proof Scalability:** Build a modular React + Vite architecture ready for future CMS, CRM, LMS, and API integrations.

---

## 3. Visual Design System & Brand Aesthetics

Based on UI analysis of the official visual design assets:

```
+-------------------------------------------------------------------------+
|                              COLOR PALETTE                              |
+--------------------------+--------------------+-------------------------+
| Token                    | Hex Code           | Application             |
+--------------------------+--------------------+-------------------------+
| Fulcrum Deep Blue (Prim) | #0F4C81 / #0B4DA2  | Headings, Primary Buttons|
| Vibrant Accent Orange    | #F36F21 / #FF6B00  | CTAs, Badges, Highlights|
| Pure White / Light Ice   | #FFFFFF / #F0F6FF  | Backgrounds, Cards      |
| Soft Neutral Slate       | #64748B / #334155  | Body Text, Subtitles    |
| Border / Divider Blue    | #E2E8F0 / #DBEAFE  | Card Outlines, Glass    |
+--------------------------+--------------------+-------------------------+
```

### 3.1 Design Principles
* **Medical Corporate Luxury:** Clean whitespace, soft ice-blue gradients (`#F0F6FF` to `#FFFFFF`), crisp borders, and soft drop shadows.
* **Glassmorphism & Micro-Cards:** Subtle frosted-glass backdrop filters for highlighted features and key value propositions.
* **Typography:** Modern, clean sans-serif typeface (e.g., *Inter* or *Plus Jakarta Sans*):
  * **Hero Headline:** 56px / 64px, Extra Bold (`Powering the Future of Aesthetics.`)
  * **Section Headings:** 32px / 40px, Bold (`Fulcrum Deep Blue`)
  * **Body Text:** 16px / 24px, Regular (`Neutral Slate`)
* **Interactive Micro-Animations:**
  * Auto-playing smooth Hero Slider with manual dot/arrow navigation.
  * Hover-lift effects (+4px Y-translation, subtle glow) on feature cards and product cards.
  * Pulse effect on primary CTA buttons (`Get a Quote`, `Explore Technology`).

---

## 4. Target Users & Action Matrix

| Target User Segment | Primary Need / Goal | Intended Platform Action | Key Conversion Point |
| :--- | :--- | :--- | :--- |
| **Doctors & Aesthetic Specialists** | High-performance medical aesthetic devices, technical specs, research backing | Browse Technology → View Device Specs → Request Quote | `Get a Quote` / `Book Demo` |
| **Clinic Owners & Directors** | Turnkey clinic setup, ROI models, maintenance & consulting support | Explore Clinic Consulting → Schedule Business Meeting | `Request Consultation` |
| **Aspiring Aesthetic Practitioners & Students** | Certified hands-on training, workshops, career placement | Explore FAAAST Academy → View Curriculum → Submit Application | `Apply Now` / `Enquire` |
| **Procurement Officers & Product Buyers** | Clinical-grade skincare products, serums, bulk supplies | Browse Product Catalogue → Check Usage Guidelines | `Enquire via WhatsApp` |
| **Distributors & Business Partners** | Commercial partnerships, territory distribution rights | Review Company Profile & Certifications | `Contact Fulcrum` Form |

---

## 5. Information Architecture & Sitemap

```
Fulcrum Cosmotech Digital Ecosystem
├── 1.0 Home Page
│   ├── Hero Slider (4 Dynamic Slides)
│   ├── Quick Feature Cards (Academy, Tech, Products, Consulting)
│   ├── Ecosystem Overview Pillar Section
│   ├── Featured Technology Showcase
│   ├── Professional Skincare Catalogue Highlights
│   ├── FAAAST Academy Spotlight
│   ├── Clinic Consulting Banner
│   ├── Trust & Credibility Metrics
│   ├── Doctor / Client Testimonials
│   └── Multi-Action Conversion CTA Banner
├── 2.0 Technology Module
│   ├── Technology Directory (Filterable by Category)
│   └── Device Detail Page (Specs, Applications, Clinical Results, Quote CTA)
├── 3.0 Products Module
│   ├── Professional Skincare Catalogue (Category Filters)
│   └── Product Detail Page (Ingredients, Usage, WhatsApp Direct Order)
├── 4.0 FAAAST Academy Module
│   ├── Academy Landing Page & Vision
│   ├── Course & Workshop Listings
│   ├── Certification & Placement Assistance
│   └── Student Application / Enquiry Modal
├── 5.0 Clinic Consulting & Support
│   ├── Turnkey Clinic Setup Services
│   ├── Equipment Selection & Financial Guidance
│   └── Consultation Booking Request Form
├── 6.0 About Us Page
│   ├── Company Overview & Mission
│   ├── Leadership & Expert Team
│   └── Quality Certifications & Compliance
└── 7.0 Contact Us Page
    ├── Multi-Branch Contact Info & Interactive Map
    ├── Comprehensive Enquiry Form (Quote / Consultation / General)
    └── Direct Phone & WhatsApp Instant Connect
```

---

## 6. Detailed Page & Module Specifications

### 6.1 Header & Navigation (Global)
* **Top Bar (Utility Nav):**
  * Phone Direct Link: `+91 44 94443 01936` (Click-to-Call enabled).
  * Quick CTA: `Get a Quote` (Orange Pill Button).
* **Main Header:**
  * Logo: Fulcrum Cosmotech high-resolution SVG logo with brand mark.
  * Menu Links: `Home`, `Technology`, `Products`, `FAAAST Academy`, `About Us`, `Contact Us`.
  * Mobile Behavior: Hamburger drawer menu with slide-in animation and sticky headers.

### 6.2 Homepage Requirements

#### 6.2.1 Hero Banner (As Analyzed from Visual Asset)
* **Eyebrow Tagline:** `ADVANCED TECHNOLOGY • PROFESSIONAL RESULTS` (Orange, uppercase, tracked text).
* **Main Headline:** `Powering the Future of Aesthetics.` (Bold Fulcrum Blue).
* **Sub-Headline:** `Discover advanced aesthetic technology designed to help professionals deliver precision, performance and exceptional results.`
* **Dual Action Buttons:**
  1. Primary CTA: `Explore Technology →` (Solid Blue, smooth hover transition).
  2. Secondary CTA: `Get a Quote →` (Outlined Orange with Arrow icon).
* **Floating 4 Pillars Feature Cards (Glassmorphism):**
  * **Card 1: FAAAST Academy:** "Hands-on training by industry experts" (Icon: Graduation Cap).
  * **Card 2: Advanced Technology:** "Cutting-edge devices for better outcomes" (Icon: Medical Device).
  * **Card 3: Premium Products:** "Professional skincare for every need" (Icon: Skincare Bottle).
  * **Card 4: Clinic Consulting:** "End-to-end business growth support" (Icon: Doctor/Clinic).
* **Hero Media Asset Showcase:**
  * Medical-grade aesthetic console with multi-handpiece attachments and touch display UI.
  * Co-branded professional skincare line (*Hydra Glow Serum 30ml*, *Brightening Serum 30ml*, *Radiance Cream 50g*).
  * Aesthetic model visual emphasizing clear, treated skin.

#### 6.2.2 Ecosystem & Showcase Sections
* **Trust Metrics Counter:** Animated stats highlighting Clinics Served (e.g., 500+), Devices Installed (1,000+), Certified Trainees (2,500+), Industry Experience Years.
* **Featured Technology Carousel:** Interactive cards showing flagship laser, RF, and body contouring machines with key specs and `Request Quote` trigger.
* **Professional Skincare Showcase:** Grid display of professional skincare formulations categorized by skin treatment type.
* **FAAAST Academy Banner:** Program highlights, upcoming workshop schedules, live demo announcements, and `Apply Now` trigger.
* **Testimonials:** Verified doctor & clinic owner quotes with clinic name, photo, and rating.

---

### 6.3 Technology Module
* **Category Segmentation:** Lasers, Radiofrequency (RF), Body Contouring, Facial Rejuvenation, Diagnostic Systems.
* **Professional Restriction Notice:** Badges highlighting `"Professional Medical Use Only"` to enforce B2B compliance.
* **Device Detail View:**
  * High-res multi-angle image gallery.
  * Key technical specifications table (Wavelength, Power, Spot Size, Cooling System).
  * Treatment applications & clinical benefits list.
  * Downloads tab for product brochures (PDF format).
  * Lead Action: `Request Clinical Demo` and `Get Price Quote`.

---

### 6.4 Products Module
* **Catalog Organization:** Anti-Aging, Hydration & Barrier Repair, Brightening & Pigmentation, Post-Procedure Care.
* **Product Detail Page:**
  * Product images, net volume, formulation profile.
  * Key Active Ingredients & Clinical Application protocols.
  * Direct Order / Enquiry Trigger: Direct integration button to open WhatsApp with pre-filled message: `"Hi Fulcrum Cosmotech, I would like to enquire about [Product Name]."`.

---

### 6.5 FAAAST Academy Module
* **Educational Proposition:** Skill enhancement programs for dermatologists, cosmetologists, and aesthetic technicians.
* **Course Detail Cards:** Course Title, Duration, Eligibility, Key Modules, Certification Type.
* **Career Support Section:** Placement assistance information, alumni success stories.
* **Application Workflow:** Clean step-by-step application form collecting Name, Profession, Qualification, Preferred Course, and City.

---

### 6.6 Clinic Consulting & Turnkey Support
* **Service Offerings:**
  1. Complete Clinic Setup & Space Design Guidance.
  2. Technology Portfolio Selection & Financial Feasibility Analysis.
  3. Staff Training & Clinical Protocol Implementation.
  4. Marketing & Patient Acquisition Consulting.
* **Action CTA:** `Book a Business Consultation` modal with calendar pickers.

---

## 7. Multi-Channel Lead Generation & Capture Engine

To maximize conversion across all user journeys, the platform implements a 4-tier lead capture framework:

```
                             [ PLATFORM VISITOR ]
                                      |
         +----------------------------+----------------------------+
         |                            |                            |
  [ 1. Quote Modal ]       [ 2. WhatsApp Direct ]     [ 3. Consultation Form ]
  - Device specific        - Instant chat             - Clinic setup / B2B
  - Price & specs          - Pre-filled enquiry       - Scheduled call
```

### Form Field Validation Matrix
* **Required Fields:** Full Name, Professional Role (Doctor / Clinic Owner / Aesthetician / Student), Email Address, Mobile Number, Interested Category / Machine.
* **Real-Time UX:** Input masks for phone numbers, inline validation error messages, dynamic submit loading state, and modal success state upon completion.

---

## 8. Technical Architecture & Component Structure

### 8.1 Recommended Tech Stack
* **Core Framework:** React 18+ with Vite (for lightning-fast bundling & development).
* **Styling Framework:** Modular Vanilla CSS3 / CSS Modules with central custom properties (`:root` variables).
* **Icons:** Lucide-React / React-Icons (medical & corporate set).
* **Carousels & Motion:** Swiper.js (for Hero & Product sliders), Framer Motion (for reveal animations).
* **Form Handling:** React Hook Form with Zod validation.

### 8.2 Project Structure Blueprint
```
src/
├── assets/
│   ├── brand/       # Logos, icons, graphics
│   ├── devices/     # High-res machine images
│   ├── products/    # Skincare product imagery
│   └── hero/        # Hero background assets
├── components/
│   ├── common/      # Navbar, Footer, Button, Card, Badge, Modal
│   ├── home/        # HeroSlider, PillarsGrid, TechShowcase, AcademyBanner
│   ├── tech/        # TechCard, TechSpecTable, QuoteModal
│   ├── products/    # ProductCard, WhatsAppButton
│   └── academy/     # CourseCard, ApplicationForm
├── styles/
│   ├── main.css     # Global reset, typography, css variables
│   ├── tokens.css   # Color palette, spacing, shadows
│   └── modules/     # Component specific styles
├── data/            # Mock dataset for Tech, Products, Courses, Testimonials
├── pages/           # Home, Technology, Products, Academy, Consulting, About, Contact
└── App.jsx
```

---

## 9. Non-Functional Requirements (NFRs)

* **Performance:** Google Lighthouse score > 90 for Desktop, > 85 for Mobile. Page load time < 2.0s on 4G networks.
* **SEO Optimization:**
  * Semantic HTML5 markup (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
  * Unique `<title>` and `<meta name="description">` tags per route.
  * Structured JSON-LD Schema data for Medical Device Business & Training Academy.
* **Mobile First & Responsiveness:** Fully responsive down to 320px screen width. Zero horizontal scrolling. Touch-optimized slider swipes and tap targets (> 48px).
* **Accessibility (WCAG 2.1 AA):** Minimum contrast ratio 4.5:1 for normal text, keyboard tab navigation support, visible focus rings, aria-labels on icon buttons.
* **Security & Data Privacy:** SSL enforcement, client-side input sanitization, non-exposure of API credentials.

---

## 10. Feature Prioritization & Release Roadmap

```
+-------------------------------------------------------------------------+
|                              MVP SCOPE MATRIX                           |
+-------------------+-----------------------------------------------------+
| Phase             | Deliverables & Features                             |
+-------------------+-----------------------------------------------------+
| P0 (Must-Have)    | - Responsive Navbar with Logo & CTAs                |
|                   | - 4-Slide Hero Banner with Glassmorphism Cards      |
|                   | - Core Page Layouts (Home, Tech, Products, Academy) |
|                   | - Lead Capture Forms & Quote Modals                 |
|                   | - Responsive Mobile Navigation                      |
+-------------------+-----------------------------------------------------+
| P1 (Should-Have)  | - Detailed Device Spec Pages with PDF Download      |
|                   | - WhatsApp Instant Enquiry Integration              |
|                   | - Interactive Category Filtering for Products       |
|                   | - Smooth Reveal-on-Scroll Motion Animations         |
+-------------------+-----------------------------------------------------+
| P2 (Future Expansion)| - Admin CMS for Device & Product Management      |
|                   | - User Login Portal for Doctors/Distributors        |
|                   | - FAAAST Academy Student Registration & LMS         |
|                   | - Full E-Commerce / Online Payment Gateway          |
+-------------------+-----------------------------------------------------+
```

---

## 11. Acceptance Criteria & Verification Protocol

1. **Brand Consistency:** Web interface exactly matches the visual palette (Fulcrum Blue `#0B4DA2` + Accent Orange `#F36F21`) as demonstrated in the visual screenshot.
2. **Hero Interactivity:** Hero slider automatically transitions between slides, responds to manual clicks, and maintains layout integrity on mobile screens.
3. **Pillar Visibility:** All 4 ecosystem pillars (*Advanced Technology*, *Premium Products*, *FAAAST Academy*, *Clinic Consulting*) are visibly highlighted and interactive on the homepage.
4. **Lead Capture Reliability:** Submitting any form (`Get a Quote`, `Book Consultation`, `Academy Application`) validates inputs and displays a clear success modal/notification.
5. **WhatsApp Integration:** Clicking WhatsApp CTA opens a direct WhatsApp chat window populated with the appropriate enquiry text.
6. **Code Quality & Build:** Codebase compiles cleanly without TypeScript/React warnings, console errors, or broken image paths.

---

## 12. Conclusion & Summary

The **Fulcrum Cosmotech Digital Ecosystem Platform** is specified to deliver an aesthetic B2B experience that drives lead generation, elevates brand authority, and seamlessly connects technology, products, education, and consulting into one coherent platform.

*Document finalized and ready for development implementation.*
