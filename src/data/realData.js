// Real Aesthetic Medical Industry Dataset for Fulcrum Cosmotech Platform

export const REAL_TECHNOLOGIES = [
  {
    id: 'tech-diode-master',
    name: 'Fulcrum Diode Master 808nm',
    category: 'Laser Hair Removal',
    tagline: 'Gold-Standard Triple Wavelength Hair Removal Platform',
    description: 'High-speed triple wavelength (808nm, 755nm Alexandrite, and 1064nm YAG) laser hair removal console with real-time TEC sapphire contact cooling down to -10°C. Engineered for painless, high-frequency treatment across all Fitzpatrick skin types I-VI.',
    imageUrl: '/images/diode.png',
    isProfessionalOnly: true,
    wavelength: '808nm / 755nm / 1064nm',
    powerOutput: '1200W High Peak Power',
    coolingSystem: 'Dual TEC + Sapphire Contact Cooling (-10°C)',
    applications: [
      'Permanent Laser Hair Reduction across Fitzpatrick I-VI',
      'Pseudofolliculitis Barbae (Ingrown Hair Treatment)',
      'Epidermal Pigmentation & Sun Spot Lightening'
    ],
    benefits: [
      'Virtually Painless In-Motion Slide Technique',
      'Fast 10Hz Repetition Rate for Quick Sessions',
      'Safe on Tanned & Darker Skin Tones',
      'Extended Handpiece Lifespan (50 Million Pulses guaranteed)'
    ]
  },
  {
    id: 'tech-cosmofrax-co2',
    name: 'Fulcrum Cosmofrax CO2 Fractional Laser',
    category: 'Fractional Resurfacing',
    tagline: 'Precision Surgical & Micro-Ablative Skin Resurfacing',
    description: 'Advanced 10,600nm RF-excited metal tube CO2 fractional laser system designed for micro-ablative skin resurfacing, deep acne scar remodeling, surgical scar revision, and perioral rhytides treatment.',
    imageUrl: '/images/cosmofrax.png',
    isProfessionalOnly: true,
    wavelength: '10,600nm Fractional CO2 Laser',
    powerOutput: '60W Metal RF Excitation Tube',
    coolingSystem: 'Integrated Air Blast + Chilled Tip',
    applications: [
      'Deep Atrophic Acne Scar Resurfacing (Icepick & Boxcar)',
      'Surgical & Burn Scar Revision',
      'Anti-Aging Wrinkle & Perioral Line Reduction',
      'Stretch Mark (Striae Distensae) Ablation'
    ],
    benefits: [
      'Dramatically Reduced Recovery Downtime (3-5 Days)',
      'Multiple Fractional Scan Shapes (Square, Circle, Hexagon)',
      'Precision Micron Spot Size for Minimal Thermal Spread',
      'Powerful Neocollagenesis & Elastin Induction'
    ]
  },
  {
    id: 'tech-cosmofreeze',
    name: 'Fulcrum CosmoFreeze Cryolipolysis Workstation',
    category: 'Body Contouring & Cryo',
    tagline: '360° Surround Cooling Adipocyte Reduction System',
    description: 'Dual-handle 360-degree surround cooling cryolipolysis station engineered for non-invasive subcutaneous fat layer reduction, body sculpting, and targeted stubborn roll elimination.',
    imageUrl: '/images/cosmofreeze-small.png',
    isProfessionalOnly: true,
    wavelength: 'Controlled Cryo Cooling (-11°C to +5°C)',
    powerOutput: '800W System Power / Dual Vacuum Pump',
    coolingSystem: 'Semiconductor + Water Cooling Circuit',
    applications: [
      'Abdominal & Flank Stubborn Adipocyte Reduction',
      'Thigh & Inner Arm Body Contouring',
      'Submental (Double Chin) Cryo Tightening',
      'Post-Weight Reduction Sculpting'
    ],
    benefits: [
      'Non-Invasive Fat Cell Apoptosis',
      'Dual Handpiece Simultaneous Operation',
      'Integrated Vacuum Thermal Sensors',
      'Zero Anaesthesia & Zero Downtime'
    ]
  },
  {
    id: 'tech-koolvaq',
    name: 'Fulcrum KoolVaq Skin Cryo Cooling Companion',
    category: 'Clinical Companion & Cooling',
    tagline: 'Continuous Forced Cold-Air Thermal Protection Unit',
    description: 'Continuous forced cold-air skin cooling workstation delivering -30°C thermal protection for high-energy laser treatments, RF microneedling, and tattoo removal procedures to maximize patient comfort and prevent epidermal thermal shock.',
    imageUrl: '/images/koolvaq-small.png',
    isProfessionalOnly: true,
    wavelength: 'Sub-Zero Air Blast Delivery',
    powerOutput: '1500L/min Variable Airflow Velocity',
    coolingSystem: 'Heavy-Duty Compressor Cryo Engine (-30°C)',
    applications: [
      'Epidermal Cooling during Laser Hair Removal',
      'Post-Fractional Laser Skin Calming',
      'Tattoo Removal & Vascular Laser Thermal Shield',
      'Topical Anaesthesia Alternative'
    ],
    benefits: [
      'Maintains Patient Comfort During High Fluence Pulses',
      'Adjustable 9-Speed Air Flow Control',
      'Hands-Free Articulated Arm Attachment',
      'Reduces Post-Procedure Erythema & Edema'
    ]
  },
  {
    id: 'tech-cosmosonic-us900',
    name: 'Fulcrum Cosmosonic US-900 Focused Ultrasound',
    category: 'Non-Surgical Facelift & HIFU',
    tagline: 'Precision Diagnostic & SMAS Layer Ultrasonic Console',
    description: 'Precision Focused Ultrasound diagnostic & therapeutic lifting console. Targets 1.5mm, 3.0mm, 4.5mm, and 13mm dermal tissue depths for non-invasive face lifting, submental contouring, and skin tightening.',
    imageUrl: '/images/us900-tr.png',
    isProfessionalOnly: true,
    wavelength: 'Focused Ultrasound (4MHz & 7MHz)',
    powerOutput: '0.1J - 3.0J Adjustable Energy Output',
    coolingSystem: 'Internal Transducer Thermal Protection',
    applications: [
      'SMAS Layer Deep Facial Lifting',
      'Submental Double Chin Tightening',
      'Periorbital Fine Line & Crow’s Feet Smoothing',
      'Decollete & Neck Skin Firming'
    ],
    benefits: [
      'Immediate Visible Lift with Progressive 90-Day Results',
      'Real-Time High-Resolution Ultrasound Depth Imaging',
      'Zero Downtime Non-Surgical Procedure',
      'Precision Multi-Depth Cartridges'
    ]
  },
  {
    id: 'tech-hydroderm-re1',
    name: 'Fulcrum HydroDerm Microdermabrasion System',
    category: 'Medical Hydro-Facial',
    tagline: 'Dual Microdermabrasion & Serum Infusion Workstation',
    description: 'Medical-grade dual micro-dermabrasion and serum hydro-infusion workstation featuring adjustable vacuum pressure gauges, diamond tips, and gentle vortex deep pore extraction.',
    imageUrl: '/images/re1.png',
    isProfessionalOnly: false,
    wavelength: 'Vacuum Micro-Suction (90kPa)',
    powerOutput: '350W Medical Vacuum Pump',
    coolingSystem: 'Integrated Liquid Flow Cooling',
    applications: [
      'Deep Pore Comedone Extraction',
      'Hyper-Keratosis & Epidermal Polishing',
      'Transdermal Serum Solution Infusion',
      'Pre-Peel & Post-Laser Skin Conditioning'
    ],
    benefits: [
      'Instant Patient Radial Glow & Smoothness',
      'Dual Diamond Head + Hydro-Tip Flexibility',
      'Non-Invasive with Zero Downtime',
      'Variable Vacuum Control Dial'
    ]
  },
  {
    id: 'tech-cosmopila-ipl',
    name: 'Fulcrum CosmoPila Multi-Spectrum IPL System',
    category: 'Phototherapy & IPL',
    tagline: 'Multi-Wavelength Intense Pulsed Light Workstation',
    description: 'Multi-wavelength Intense Pulsed Light (IPL) system for photo-rejuvenation, vascular lesion treatment, active acne reduction, and epidermal pigmentation lightening.',
    imageUrl: '/images/cosmopilatelg-small.png',
    isProfessionalOnly: true,
    wavelength: '420nm / 530nm / 590nm / 640nm Cut-Off Filters',
    powerOutput: '50J/cm² Maximum Fluence',
    coolingSystem: 'Integrated Sapphire Crystal Contact Cooling',
    applications: [
      'Diffused Facial Redness & Telangiectasia',
      'Sun Damage & Age Spot Lightening',
      'Active Inflammatory Acne Phototherapy',
      'Collagen Toning & Skin Refinement'
    ],
    benefits: [
      'Interchangeable Precision Cut-off Filters',
      'Large Spot Size for Rapid Treatment',
      'Customizable Pulse Width & Delay Settings',
      'High Safety Rating on Delicate Skin'
    ]
  },
  {
    id: 'tech-thermotherapy-rf',
    name: 'Fulcrum Thermotherapy 5.1 Multi-Polar RF System',
    category: 'RF Skin Tightening',
    tagline: '5-in-1 Thermal Radiofrequency Body Sculpting Unit',
    description: '5-in-1 Multi-polar radiofrequency thermal body sculpting workstation. Stimulates deep neocollagenesis and lymphatic drainage for facial V-shaping, arm tightening, and post-pregnancy skin firming.',
    imageUrl: '/images/bs1.png',
    isProfessionalOnly: true,
    wavelength: '2MHz Multi-Polar RF + Thermal Heat',
    powerOutput: '150W RF Power Output',
    coolingSystem: 'Thermal Temperature Feedback Monitor',
    applications: [
      'Facial V-Line Contouring & Jowl Tightening',
      'Arm & Abdomen Post-Pregnancy Firming',
      'Cellulite Smoothening & Lymphatic Drainage',
      'Dermal Collagen Matrix Remodeling'
    ],
    benefits: [
      '5 Specialized Treatment Probes Included',
      'Painless Thermal Warming Sensation',
      'Immediate Fibroblast Stimulation',
      'Suitable for Face, Neck & Full Body'
    ]
  },
  {
    id: 'tech-microderm-scope',
    name: 'Fulcrum MicroDerm Digital Skin & Hair Scope',
    category: 'Diagnostic & Imaging',
    tagline: 'High-Resolution 200x Polarized Dermatoscope',
    description: 'High-resolution digital dermatoscope with 200x magnification, polarized LED lighting, and AI skin follicle analysis software for pre-treatment clinical diagnosis.',
    imageUrl: '/images/di1.png',
    isProfessionalOnly: false,
    wavelength: 'UV 365nm / Polarized White Light',
    powerOutput: 'USB 3.0 / Wireless HD Connection',
    coolingSystem: 'Solid State LED Engine',
    applications: [
      'Follicular Density & Scalp Analysis',
      'Pigment Depth & Vascularity Diagnosis',
      'Pre & Post-Treatment Clinical Documentation',
      'Patient Consultation Visual Demo'
    ],
    benefits: [
      '200x Optical & Digital Zoom',
      'Instant Patient Report Generation',
      'Polarized Filter Reduces Surface Glare',
      'Lightweight Ergonomic Handpiece'
    ]
  },
  {
    id: 'tech-deluxe-chair',
    name: 'Fulcrum Deluxe Ergonomic Treatment Chair',
    category: 'Clinic Equipment & Furniture',
    tagline: 'Multi-Motor Clinical Examination & Procedure Chair',
    description: 'Multi-motor ergonomic clinical procedure chair with 360° rotation, foot pedal control, memory foam padding, and seamless medical-grade anti-bacterial upholstery.',
    imageUrl: '/images/chair-new-small.png',
    isProfessionalOnly: false,
    wavelength: 'Motorized Height & Back Adjustment',
    powerOutput: 'Heavy-Duty 250kg Weight Capacity',
    coolingSystem: 'Breathable Medical PU Leather',
    applications: [
      'Laser & Light Treatment Positioning',
      'Facial Rejuvenation & Injectables Ergonomics',
      'Minor Clinical Surgical Procedures',
      'Patient Consultation & Comfort'
    ],
    benefits: [
      'Triple Heavy-Duty Linear Actuators',
      'Hand Remote & Foot Controller Included',
      'Seamless Wipe-Clean Sanitation Surface',
      'Fully Flat Recline for Surgical Precision'
    ]
  }
];

export const REAL_PRODUCTS = [
  {
    id: 'prod-hydra-serum',
    name: 'Fulcrum Hydra Glow Serum',
    category: 'Hydration & Barrier Repair',
    size: '30ml / 1.01 fl. oz',
    description: 'Clinical-grade triple molecular weight hyaluronic acid serum fortified with 5% Vitamin B5 (Panthenol) and Centella Asiatica for intensive post-laser hydration and barrier restoration.',
    activeIngredients: ['3% Multi-Weight Hyaluronic Acid', '5% Vitamin B5 (Panthenol)', 'Centella Asiatica Extract', 'Madecassoside'],
    skinType: ['All Skin Types', 'Dehydrated Skin', 'Post-Procedure Treated Skin'],
    usageInstructions: 'Apply 4-5 drops onto clean skin morning and evening. Ideal immediately following clinical facials and light laser therapies.',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    priceRange: 'B2B Professional Pricing Available'
  },
  {
    id: 'prod-brightening-c20',
    name: 'Fulcrum Brightening Serum 20% Vitamin C',
    category: 'Pigmentation & Radiance',
    size: '30ml / 1.01 fl. oz',
    description: 'Stabilized 20% L-Ascorbic Acid combined with 0.5% Ferulic Acid and Vitamin E. Effectively reduces melasma, post-inflammatory hyperpigmentation (PIH), and environmental photo-damage.',
    activeIngredients: ['20% L-Ascorbic Acid', '0.5% Ferulic Acid', '1% Tocopherol (Vitamin E)', 'Alpha Arbutin'],
    skinType: ['Hyperpigmented Skin', 'Dull Skin', 'Sun Damaged Skin'],
    usageInstructions: 'Apply 3-4 drops to face and neck every morning prior to sun protection. Avoid direct contact with broken post-ablative skin.',
    imageUrl: 'https://images.unsplash.com/photo-1608248597359-9686e0154868?auto=format&fit=crop&w=800&q=80',
    priceRange: 'B2B Professional Pricing Available'
  },
  {
    id: 'prod-radiance-cream',
    name: 'Fulcrum Radiance Cream Professional Use',
    category: 'Anti-Aging & Cellular Renewal',
    size: '50g / 1.76 oz',
    description: 'Professional night renewal treatment enriched with biomimetic copper peptides, Niacinamide, and ceramide complex to boost dermal matrix density and smooth texture.',
    activeIngredients: ['Copper Tripeptide-1', '5% Niacinamide', 'Ceramide NP/AP/EOP', 'Squalane'],
    skinType: ['Mature Skin', 'Sagging Skin', 'Fine Lines & Wrinkles'],
    usageInstructions: 'Gently massage a nickel-sized amount onto clean face and neck in upward circular motions at night.',
    imageUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
    priceRange: 'B2B Professional Pricing Available'
  },
  {
    id: 'prod-niacinamide-10',
    name: 'Fulcrum Pore Refining 10% Niacinamide Solution',
    category: 'Acne & Sebum Control',
    size: '30ml / 1.01 fl. oz',
    description: 'Potent oil-regulating serum with 10% Niacinamide, 1% Zinc PCA, and Green Tea Extract to minimize enlarged pores, reduce sebum production, and smooth skin texture.',
    activeIngredients: ['10% Pure Niacinamide', '1% Zinc PCA', 'Green Tea Polyphenols', 'Allantoin'],
    skinType: ['Oily & Acne-Prone Skin', 'Enlarged Pores', 'Blemish-Prone Skin'],
    usageInstructions: 'Dispense 3 drops onto clean skin before creams morning and evening.',
    imageUrl: 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=800&q=80',
    priceRange: 'B2B Professional Pricing Available'
  },
  {
    id: 'prod-uv-shield-50',
    name: 'Fulcrum Advanced UV Defense SPF 50+ PA++++',
    category: 'Sun Protection',
    size: '50ml / 1.69 fl. oz',
    description: 'Broad-spectrum mineral + chemical hybrid sunscreen specifically formulated for post-clinical procedure care. Leaves zero white cast, non-comedogenic, and water-resistant.',
    activeIngredients: ['Zinc Oxide 12%', 'Titanium Dioxide 4%', 'Tinosorb S', 'Ectoin Skin Shield'],
    skinType: ['All Skin Types', 'Sensitive Skin', 'Post-Laser Treated Skin'],
    usageInstructions: 'Apply liberally 15 minutes before sun exposure. Reapply every 2 hours or after swimming.',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    priceRange: 'B2B Professional Pricing Available'
  }
];

export const REAL_ACADEMY_COURSES = [
  {
    id: 'course-laser-therapies',
    title: 'Mastercourse in Clinical Laser & Light-Based Therapies',
    level: 'Advanced Masterclass',
    duration: '3 Days Intensive (24 Hours)',
    eligibility: 'MBBS, MD, BDS, BAMS, BHMS & Certified Dermatologists',
    description: 'Hands-on practical training covering hair removal lasers, fractional resurfacing, Q-switched tattoo removal, RF microneedling, and patient safety protocols with live model demonstrations.',
    curriculum: [
      'Laser Physics & Tissue Interactions',
      '808nm Diode Hair Removal Parameter Customization',
      'Fractional CO2 & Erbium Resurfacing Techniques',
      'Picosecond & Q-Switched Pigment & Tattoo Protocols',
      'Complication Management & Post-Laser Care'
    ],
    handsOnRatio: '80% Practical Hands-on Training',
    certification: 'Fulcrum FAAAST Academy Clinical Laser Certification',
    nextBatch: '15th - 17th September 2026'
  },
  {
    id: 'course-medical-cosmetology',
    title: 'Advanced Diploma in Medical Cosmetology',
    level: 'Comprehensive Professional Diploma',
    duration: '6 Months (Weekend Hybrid)',
    eligibility: 'Medical Doctors, Aesthetic Practitioners & Cosmetologists',
    description: 'Complete 360-degree cosmetology curriculum including medical chemical peels, hydro-facials, microneedling, mesotherapy, PRP therapy, and aesthetic clinic operational management.',
    curriculum: [
      'Skin Anatomy, Diagnostics & Dermatoscopy',
      'Glycolic, Salicylic & TCA Chemical Peel Protocols',
      'Autologous PRP & Growth Factor Concentrate Therapy',
      'Mesotherapy for Hair Loss & Skin Brightening',
      'Clinic Operations, Inventory & Patient Retention'
    ],
    handsOnRatio: '70% Live Clinical Demonstration & Practice',
    certification: 'International Diploma in Medical Cosmetology',
    nextBatch: '1st October 2026'
  },
  {
    id: 'course-hifu-body-contouring',
    title: 'Precision 7D HIFU & Non-Surgical Body Sculpting',
    level: 'Specialized Workshop',
    duration: '2 Days (16 Hours)',
    eligibility: 'Aesthetic Physicians, Clinic Owners & Practitioners',
    description: 'Specialized focus on non-invasive face lifting using 7D HIFU, facial anatomy mapping, SMAS layer targeting, and body fat reduction protocols.',
    curriculum: [
      'SMAS Layer Ultrasound Vector Mapping',
      'Submental & Jawline Contouring Protocols',
      'Cartridge Selection (1.5mm to 13.0mm)',
      'Patient Consultation & Realistic Expectation Setting'
    ],
    handsOnRatio: '85% Hands-on Model Practice',
    certification: 'FAAAST Certified HIFU Specialist',
    nextBatch: '22nd September 2026'
  }
];

export const REAL_CONSULTING_SERVICES = [
  {
    id: 'consult-turnkey-clinic',
    serviceTitle: 'Turnkey Aesthetic Clinic Setup & Launch',
    summary: 'End-to-end guidance for doctors and investors looking to launch a state-of-the-art aesthetic clinic from floor layout design to medical device procurement.',
    deliverables: [
      'Clinic Floor Plan Layout & Ergonomic Treatment Room Design',
      'Custom Technology Selection & Financial ROI Modeling',
      'Regulatory Compliance & Medical License Checklist',
      'Staff Hiring Assistance & Clinical Protocol SOP Manuals'
    ],
    duration: '4 to 8 Weeks Turnkey Project'
  },
  {
    id: 'consult-technology-upgrade',
    serviceTitle: 'Technology Portfolio Audit & ROI Optimization',
    summary: 'Evaluate existing clinic machinery, identify high-yield aesthetic equipment gaps, trade-in legacy systems, and maximize device utilization rates.',
    deliverables: [
      'Existing Equipment Utilization & Maintenance Audit',
      'Market Demand Analysis for Your Local Catchment Area',
      'Device Trade-in & Upgrade Financial Structuring',
      'Operator Training & Parameter Optimization'
    ],
    duration: '1 to 2 Weeks Audit'
  },
  {
    id: 'consult-staff-training',
    serviceTitle: 'Clinical Staff Protocol & Patient Care Training',
    summary: 'On-site hands-on coaching for your nurses, aesthetic technicians, and doctors to elevate clinical precision, safety, and patient satisfaction scores.',
    deliverables: [
      'On-site Live Patient Treatment Shadowing',
      'Standardized Treatment Consent & Medical Record Forms',
      'Emergency Complication Handling SOPs',
      'Cross-Selling Skincare & Maintenance Package Protocols'
    ],
    duration: '3 Days On-Site Coaching'
  }
];

export const REAL_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Dr. Ananya Sharma, MD (Dermatology)',
    clinic: 'Aura Aesthetics & Laser Center, New Delhi',
    quote: 'Investing in the Fulcrum Diode Master 808nm was the best decision for our practice. Patient satisfaction is up 40% due to the pain-free sapphire cooling, and Fulcrum’s after-sales support is unmatched.',
    rating: 5
  },
  {
    id: 'test-2',
    name: 'Dr. Rajesh Varma, Plastic & Reconstructive Surgeon',
    clinic: 'Varma Cosmetic Surgery Clinic, Gurugram',
    quote: 'The Fulcrum Cosmofrax CO2 Laser gives me surgical precision for acne scars and skin resurfacing with minimal downtime. The FAAAST Academy also trained our junior doctors flawlessly.',
    rating: 5
  },
  {
    id: 'test-3',
    name: 'Dr. Priya Nair, Cosmetic Physician',
    clinic: 'Lumiere Skin Institute, Bengaluru',
    quote: 'Fulcrum’s turnkey consulting helped me open my second clinic branch within 60 days. From machine selection to staff SOPs, their team delivered 100% real results.',
    rating: 5
  }
];
