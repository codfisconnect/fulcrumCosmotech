-- =====================================================================
-- FULCRUM COSMOTECH B2B PLATFORM DATABASE SCHEMA & SEED DATA
-- Fully Open-Sourced Supabase Schema with Authentication & RLS
-- =====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USER PROFILES TABLE (Linked with Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  clinic_name TEXT,
  role TEXT DEFAULT 'Doctor' CHECK (role IN ('Doctor', 'Clinic Owner', 'Aesthetician', 'Student', 'Product Buyer', 'Business Partner')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by owner" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 3. MEDICAL AESTHETIC TECHNOLOGIES TABLE
CREATE TABLE IF NOT EXISTS public.technologies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  tagline TEXT,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_professional_only BOOLEAN DEFAULT TRUE,
  wavelength TEXT,
  power_output TEXT,
  cooling_system TEXT,
  applications TEXT[],
  benefits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Technologies viewable by everyone" ON public.technologies FOR SELECT USING (true);

-- 4. PROFESSIONAL SKINCARE PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  size TEXT NOT NULL,
  description TEXT NOT NULL,
  active_ingredients TEXT[],
  skin_type TEXT[],
  usage_instructions TEXT,
  image_url TEXT NOT NULL,
  price_range TEXT DEFAULT 'Contact for B2B Pricing',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products viewable by everyone" ON public.products FOR SELECT USING (true);

-- 5. FAAAST ACADEMY COURSES TABLE
CREATE TABLE IF NOT EXISTS public.academy_courses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  level TEXT NOT NULL,
  duration TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  description TEXT NOT NULL,
  curriculum TEXT[],
  hands_on_ratio TEXT DEFAULT '80% Practical Hands-on',
  certification TEXT NOT NULL,
  next_batch TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.academy_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Academy courses viewable by everyone" ON public.academy_courses FOR SELECT USING (true);

-- 6. CLINIC CONSULTING SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.clinic_consultings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  service_title TEXT NOT NULL,
  summary TEXT NOT NULL,
  deliverables TEXT[],
  duration TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.clinic_consultings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Consulting services viewable by everyone" ON public.clinic_consultings FOR SELECT USING (true);

-- 7. B2B QUOTE REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.quote_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  clinic_name TEXT,
  city TEXT,
  interested_device TEXT NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Contacted', 'Proposal Sent', 'Completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quote requests" ON public.quote_requests FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Anyone can submit quote requests" ON public.quote_requests FOR INSERT WITH CHECK (true);

-- 8. FAAAST ACADEMY APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.academy_applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  qualification TEXT NOT NULL,
  course_title TEXT NOT NULL,
  city TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.academy_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own applications" ON public.academy_applications FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Anyone can submit applications" ON public.academy_applications FOR INSERT WITH CHECK (true);

-- 9. GENERAL CONTACT ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit enquiries" ON public.enquiries FOR INSERT WITH CHECK (true);

-- =====================================================================
-- SEED DATA (REAL AESTHETIC MEDICAL EQUIPMENT & PRODUCTS)
-- =====================================================================

INSERT INTO public.technologies (name, category, tagline, description, image_url, wavelength, power_output, cooling_system, applications, benefits) VALUES
(
  'Fulcrum Diode Master 808nm',
  'Laser Hair Removal',
  'Gold-Standard Triple Wavelength Hair Removal Platform',
  'The Fulcrum Diode Master combines 808nm, 755nm Alexandrite, and 1064nm YAG wavelengths for painless, high-speed permanent hair reduction across all Fitzpatrick skin types (I-VI). Features real-time contact sapphire cooling to -10°C.',
  'https://images.unsplash.com/photo-1512290900676-26c2a5a545b6?auto=format&fit=crop&w=800&q=80',
  '808nm / 755nm / 1064nm',
  '1200W High Peak Power',
  'Dual Tec + Sapphire Contact Cooling (-10°C)',
  ARRAY['Permanent Laser Hair Reduction', 'Treatment of Pseudofolliculitis Barbae', 'Epidermal Pigmentation Reduction'],
  ARRAY['Virtually Painless In-Motion Technology', 'Fast 10Hz Repetition Rate', 'Safe for Tanned Skin', 'Long Handpiece Lifespan (50M Pulses)']
),
(
  'Fulcrum CO2 UltraPulse Fractional Laser',
  'Fractional Resurfacing',
  'Precision Surgical & Micro-Ablative Skin Resurfacing',
  'State-of-the-art 10,600nm RF-excited CO2 fractional laser engineered for severe acne scarring, deep rhytids, surgical incisions, and vaginal rejuvenation. Delivers ultra-short pulse widths to minimize thermal side damage.',
  'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
  '10,600nm Fractional CO2',
  '60W RF Metal Tube',
  'Integrated Air Blast Cooling',
  ARRAY['Deep Acne Scar Resurfacing', 'Surgical Scar Revision', 'Anti-Aging Wrinkle Reduction', 'Stretch Mark Ablation'],
  ARRAY['Short Recovery Down-time', 'Multiple Fractional Scan Patterns', 'Precision Micron Spot Size', 'Collagen Remodeling']
),
(
  'Fulcrum 7D HIFU Contour Ultra',
  'Non-Surgical Facelift',
  'Micro and Macro Focused Ultrasound Dual Engine',
  'High-Intensity Focused Ultrasound system engineered for non-surgical face lifting, SMAS layer tightening, jawline contouring, and targeted body adipocyte reduction with 7 interchangeable depth cartridges (1.5mm to 13mm).',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
  'Focused Ultrasound (2MHz & 4MHz & 7MHz)',
  '0.1J - 3.0J Energy Level',
  'Internal Transducer Thermal Protection',
  ARRAY['SMAS Layer Face Lifting', 'Double Chin Submental Tightening', 'Periorbital Fine Line Reduction', 'Abdominal & Thigh Body Sculpting'],
  ARRAY['Zero Downtime Procedure', 'Immediate & Progressive 90-Day Results', 'Ultra-Fast Shot Frequency', 'High Patient Comfort']
),
(
  'Fulcrum RF MicroNeedle Pro (Gold Pin)',
  'Skin Tightening & Microneedling',
  'Insulated & Non-Insulated Fractional RF Microneedling',
  'Combines vacuum-assisted Gold Micro-needling with bipolar fractional RF energy to stimulate elastin and collagen deep within the dermis. Features adjustable needle depth from 0.5mm to 3.5mm.',
  'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80',
  '2MHz Bipolar Radiofrequency',
  '50W Maximum RF Power',
  'Cooling Air Assist',
  ARRAY['Open Pores Reduction', 'Atrophic Acne Scars Repair', 'Skin Laxity & Sagging Tightening', 'Active Acne Management'],
  ARRAY['25/49 Gold-Plated Micro-needles', 'Stepless Mechanical Depth Control', 'Vacuum Suction for Precise Penetration', 'Suitable for Delicate Areas']
);

INSERT INTO public.products (name, category, size, description, active_ingredients, skin_type, usage_instructions, image_url) VALUES
(
  'Fulcrum Hydra Glow Serum',
  'Hydration & Barrier Repair',
  '30ml / 1.01 fl. oz',
  'Clinical-grade triple molecular weight hyaluronic acid serum fortified with Vitamin B5 (Panthenol) and Centella Asiatica for intensive post-laser hydration and barrier restoration.',
  ARRAY['3% Multi-Weight Hyaluronic Acid', '5% Vitamin B5 (Panthenol)', 'Centella Asiatica Extract', 'Madecassoside'],
  ARRAY['All Skin Types', 'Dehydrated Skin', 'Post-Procedure Treated Skin'],
  'Apply 4-5 drops onto clean skin morning and evening. Ideal immediately following clinical facials and light laser therapies.',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
),
(
  'Fulcrum Brightening Serum 20% Vitamin C',
  'Pigmentation & Radiance',
  '30ml / 1.01 fl. oz',
  'Stabilized 20% L-Ascorbic Acid combined with 0.5% Ferulic Acid and Vitamin E. Effectively reduces melasma, post-inflammatory hyperpigmentation (PIH), and environmental photo-damage.',
  ARRAY['20% L-Ascorbic Acid', '0.5% Ferulic Acid', '1% Tocopherol (Vitamin E)', 'Alpha Arbutin'],
  ARRAY['Hyperpigmented Skin', 'Dull Skin', 'Sun Damaged Skin'],
  'Apply 3-4 drops to face and neck every morning prior to sun protection. Avoid direct contact with broken post-ablative skin.',
  'https://images.unsplash.com/photo-1608248597359-9686e0154868?auto=format&fit=crop&w=800&q=80'
),
(
  'Fulcrum Radiance Cream Professional Use',
  'Anti-Aging & Cellular Renewal',
  '50g / 1.76 oz',
  'Professional night renewal treatment enriched with biomimetic copper peptides, Niacinamide, and ceramide complex to boost dermal matrix density and smooth texture.',
  ARRAY['Copper Tripeptide-1', '5% Niacinamide', 'Ceramide NP/AP/EOP', 'Squalane'],
  ARRAY['Mature Skin', 'Sagging Skin', 'Fine Lines & Wrinkles'],
  'Gently massage a nickel-sized amount onto clean face and neck in upward circular motions at night.',
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80'
);
