import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient, ProductAudience } from '@prisma/client';

// tsx does not load server/.env the way the Prisma CLI does; without this
// the documented `npm run seed` fails with DATABASE_URL not found.
dotenv.config();

const prisma = new PrismaClient();

const categories = [
  { slug: 'facial-serum', name: 'FACIAL SERUM', description: 'Skincare serums for personal routine use.', sortOrder: 10 },
  { slug: 'brightening-serum', name: 'BRIGHTENING SERUM', description: 'Brightening skincare products for personal routine use.', sortOrder: 20 },
  { slug: 'renewal-cream', name: 'RENEWAL CREAM', description: 'Moisturizing and renewal skincare creams.', sortOrder: 30 },
  { slug: 'professional-peel', name: 'PROFESSIONAL PEEL', description: 'Professional-use peel reserved for approved medical professionals.', sortOrder: 40 },
] as const;

const products = [
  {
    slug: 'fulcrum-xfoliate-l-caffeine-l-serum',
    name: 'Fulcrum Xfoliate L-CAFFEINE-L Serum',
    categorySlug: 'facial-serum',
    pricePaise: 199900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/caffeine-hero.jpg',
    description: 'Clinical-grade L-Caffeine-L de-puffing and clarifying serum. Formulated with pure Caffeine, Lactic Acid, and multi-molecular weight Hyaluronic Acid to eliminate facial congestion, reduce puffiness, and smooth skin texture.',
    activeIngredients: ['Caffeine Extract 5%', 'Lactic Acid 3%', 'Triple Hyaluronic Acid', 'Niacinamide 2%'],
    skinTypes: ['Tired & Dull Skin', 'Congested Pores', 'All Skin Types', 'Post-Treatment Skin'],
    usageInstructions: 'Apply 3-4 drops onto clean face and neck morning and evening prior to heavy creams.',
    featured: true,
  },
  {
    slug: 'fulcrum-xfoliate-c-vit-brightening-serum',
    name: 'Fulcrum Xfoliate C VIT Brightening Serum',
    categorySlug: 'brightening-serum',
    pricePaise: 239900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/cvit-hero.jpg',
    description: 'Stabilized 3-O-Ethyl Ascorbic Acid Vitamin C brightening serum fortified with Hyaluronic Acid and botanical radiance boosters. Effectively fades melasma, sun spots, and post-acne hyperpigmentation.',
    activeIngredients: ['3-O-Ethyl Ascorbic Acid 15%', 'Hyaluronic Acid 2%', 'Ferulic Acid 0.5%', 'Alpha Arbutin'],
    skinTypes: ['Hyperpigmented Skin', 'Uneven Skin Tone', 'Sun Damaged Skin', 'Dull Skin'],
    usageInstructions: 'Dispense 4 drops every morning onto face and neck prior to applying moisturizer and SPF 50+.',
    featured: true,
  },
  {
    slug: 'fulcrum-radiance-cellular-renewal-cream',
    name: 'Fulcrum Radiance Cellular Renewal Cream',
    categorySlug: 'renewal-cream',
    pricePaise: 219900,
    size: '50g / 1.76 oz',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/cream-hero.jpg',
    description: 'Biomimetic Copper Tripeptide night renewal cream fortified with 5% Niacinamide and Ceramide NP/AP/EOP complex to boost dermal density, repair skin barrier, and smooth fine lines.',
    activeIngredients: ['Copper Tripeptide-1', 'Niacinamide 5%', 'Ceramide Complex (NP/AP/EOP)', 'Plant Squalane'],
    skinTypes: ['Mature & Dry Skin', 'Fine Lines & Wrinkles', 'Compromised Barrier', 'Post-Peel Skin'],
    usageInstructions: 'Gently massage a nickel-sized amount over clean face and neck in upward circular motions at night.',
    featured: true,
  },
  {
    slug: 'fulcrum-xfoliate-mandi50-serum',
    name: 'Fulcrum Xfoliate MANDI-50 Serum',
    categorySlug: 'facial-serum',
    pricePaise: 219900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/mandi50-hero.jpg',
    description: 'Clinical-grade MANDI-50 gentle exfoliating solution. Specially formulated with Mandelic Acid and Tea Tree oil for acne-prone, congested, and uneven skin to clear surface blemishes, minimize redness, and smooth texture.',
    activeIngredients: ['Mandelic Acid 10%', 'Tea Tree Oil 1%', 'Salicylic Acid (BHA) 0.5%', 'Centella Asiatica (Cica) Extract'],
    skinTypes: ['Acne-Prone Skin', 'Uneven Skin Tone', 'Congested Pores', 'Sensitive Skin'],
    usageInstructions: 'Apply 2-3 drops to clean, dry skin in the evening. Gently pat until fully absorbed. Start using 2-3 times a week, gradually increasing to daily use. Always follow with sunscreen during daytime.',
    featured: false,
  },
  {
    slug: 'fulcrum-xfoliate-albright-serum',
    name: 'Fulcrum Xfoliate AL-BRIGHT Serum',
    categorySlug: 'brightening-serum',
    pricePaise: 249900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/albright-hero.jpg',
    description: 'High-potency AL-BRIGHT skin clarifying serum combining Alpha Arbutin and Lactic Acid. Specially engineered to fade stubborn hyperpigmentation, dark spots, and melasma while restoring smooth skin tone.',
    activeIngredients: ['Alpha Arbutin 2%', 'Lactic Acid 5%', 'Hyaluronic Acid 1%', 'Licorice Root Extract'],
    skinTypes: ['Hyperpigmented Skin', 'Uneven Skin Tone', 'Dull Complexion', 'All Fitzpatrick Skin Types'],
    usageInstructions: 'Apply 2-3 drops onto clean, dry skin after cleansing. Gently pat until fully absorbed. Suitable for daily use, preferably in the evening. Follow with moisturizer and broad-spectrum sunscreen (SPF 50+) during the day.',
    featured: false,
  },
  {
    slug: 'fulcrum-xfoliate-hexacomplex-peel',
    name: 'Fulcrum Xfoliate HEXA-COMPLEX Peel',
    categorySlug: 'professional-peel',
    pricePaise: 319900,
    size: '50 ml',
    audience: ProductAudience.PROFESSIONAL,
    image: '/images/products/hexacomplex-hero.jpg',
    description: 'Professional-grade HEXA-COMPLEX resurfacing peel formulated with AHA, BHA, and PHA. Designed for weekly clinical resurfacing to clear congestion, refine pores, and boost cellular turnover.',
    activeIngredients: ['AHA Complex (Glycolic + Lactic) 25%', 'BHA (Salicylic Acid) 2%', 'PHA (Gluconolactone) 5%', 'Centella Asiatica & Aloe Vera Extract'],
    skinTypes: ['Dull & Rough Skin', 'Acne Scars & Marks', 'Weekly Resurfacing Treatment', 'Experienced Acid Users'],
    usageInstructions: 'Apply a thin layer on clean, dry face, avoiding the eye area. Leave on for no more than 10 minutes, then rinse thoroughly with lukewarm water. Use once a week in the evening. Neutralize with cool water if tingling is intense. Always use sunscreen the following day.',
    featured: false,
  },
  {
    slug: 'fulcrum-xfoliate-salimandi-serum',
    name: 'Fulcrum Xfoliate SALI-MANDI Serum',
    categorySlug: 'facial-serum',
    pricePaise: 229900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/salimandi-hero.jpg',
    description: 'Double-action SALI-MANDI clarifying serum featuring Salicylic Acid and Mandelic Acid. Targeted to dissolve pore-clogging sebum, reduce active blemishes, and clear acne-prone skin.',
    activeIngredients: ['Salicylic Acid (BHA) 2%', 'Mandelic Acid (AHA) 5%', 'Zinc PCA 1%', 'Niacinamide 2%'],
    skinTypes: ['Acne-Prone & Oily Skin', 'Congested Pores & Blackheads', 'Uneven Skin Texture', 'Blemish-Prone Skin'],
    usageInstructions: 'Apply 2-3 drops to clean, dry skin, focusing on congested areas or active breakouts. Use once daily in the evening. Follow with a lightweight moisturizer and sunscreen during the day.',
    featured: false,
  },
  {
    slug: 'fulcrum-xfoliate-kclear-serum',
    name: 'Fulcrum Xfoliate K-CLEAR Serum',
    categorySlug: 'brightening-serum',
    pricePaise: 239900,
    size: '50 ml',
    audience: ProductAudience.PERSONAL,
    image: '/images/products/kclear-hero.jpg',
    description: 'Advanced pigment correction solution incorporating Kojic Acid, AHA, and BHA. Specifically formulated to fade stubborn post-inflammatory hyperpigmentation, sun damage, and acne blemishes.',
    activeIngredients: ['Kojic Acid Dipalmitate 2%', 'Glycolic Acid (AHA) 3%', 'Salicylic Acid (BHA) 1%', 'Niacinamide 3%'],
    skinTypes: ['Hyperpigmented Skin', 'Stubborn Acne Marks & Scars', 'Dull & Uneven Complexion', 'All Skin Types'],
    usageInstructions: 'Apply 2-3 drops onto clean, dry face in the evening, concentrating on areas with dark spots or pigmentation. Gently pat until absorbed. Always wear sunscreen (SPF 50+) during the day.',
    featured: false,
  },
] as const;

// Devices/technologies shown on the Technology page. Mirrors the local
// catalogue in src/data/realData.js (REAL_TECHNOLOGIES).
const technologies = [
  {
    "slug": "fulcrum-diode-master-808nm",
    "name": "Fulcrum Diode Master 808nm",
    "category": "Laser Hair Removal",
    "tagline": "Gold-Standard Triple Wavelength Hair Removal Platform",
    "description": "High-speed triple wavelength (808nm, 755nm Alexandrite, and 1064nm YAG) laser hair removal console with real-time TEC sapphire contact cooling down to -10°C. Engineered for painless, high-frequency treatment across all Fitzpatrick skin types I-VI.",
    "imageUrl": "/images/products/diode-front.png",
    "wavelength": "808nm / 755nm / 1064nm",
    "powerOutput": "1200W High Peak Power",
    "coolingSystem": "Dual TEC + Sapphire Contact Cooling (-10°C)",
    "applications": [
      "Permanent Laser Hair Reduction across Fitzpatrick I-VI",
      "Pseudofolliculitis Barbae (Ingrown Hair Treatment)",
      "Epidermal Pigmentation & Sun Spot Lightening"
    ],
    "benefits": [
      "Virtually Painless In-Motion Slide Technique",
      "Fast 10Hz Repetition Rate for Quick Sessions",
      "Safe on Tanned & Darker Skin Tones",
      "Extended Handpiece Lifespan (50 Million Pulses guaranteed)"
    ],
    "isProfessionalOnly": true
  },
  {
    "slug": "fulcrum-cosmoflux-co2-fractional-laser",
    "name": "Fulcrum Cosmofrax CO2 Fractional Laser",
    "category": "Fractional Resurfacing",
    "tagline": "Precision Surgical & Micro-Ablative Skin Resurfacing",
    "description": "Advanced 10,600nm RF-excited metal tube CO2 fractional laser system designed for micro-ablative skin resurfacing, deep acne scar remodeling, surgical scar revision, and perioral rhytides treatment.",
    "imageUrl": "/images/products/cosmofrax-front.png",
    "wavelength": "10,600nm Fractional CO2 Laser",
    "powerOutput": "60W Metal RF Excitation Tube",
    "coolingSystem": "Integrated Air Blast + Chilled Tip",
    "applications": [
      "Deep Atrophic Acne Scar Resurfacing (Icepick & Boxcar)",
      "Surgical & Burn Scar Revision",
      "Anti-Aging Wrinkle & Perioral Line Reduction",
      "Stretch Mark (Striae Distensae) Ablation"
    ],
    "benefits": [
      "Dramatically Reduced Recovery Downtime (3-5 Days)",
      "Multiple Fractional Scan Shapes (Square, Circle, Hexagon)",
      "Precision Micron Spot Size for Minimal Thermal Spread",
      "Powerful Neocollagenesis & Elastin Induction"
    ],
    "isProfessionalOnly": true
  },
  {
    "slug": "fulcrum-cosmofreeze-cryolipolysis-workstation",
    "name": "Fulcrum CosmoFreeze Cryolipolysis Workstation",
    "category": "Body Contouring & Cryo",
    "tagline": "360° Surround Cooling Adipocyte Reduction System",
    "description": "Dual-handle 360-degree surround cooling cryolipolysis station engineered for non-invasive subcutaneous fat layer reduction, body sculpting, and targeted stubborn roll elimination.",
    "imageUrl": "/images/products/cosmofreeze-front.png",
    "wavelength": "Controlled Cryo Cooling (-11°C to +5°C)",
    "powerOutput": "800W System Power / Dual Vacuum Pump",
    "coolingSystem": "Semiconductor + Water Cooling Circuit",
    "applications": [
      "Abdominal & Flank Stubborn Adipocyte Reduction",
      "Thigh & Inner Arm Body Contouring",
      "Submental (Double Chin) Cryo Tightening",
      "Post-Weight Reduction Sculpting"
    ],
    "benefits": [
      "Non-Invasive Fat Cell Apoptosis",
      "Dual Handpiece Simultaneous Operation",
      "Integrated Vacuum Thermal Sensors",
      "Zero Anaesthesia & Zero Downtime"
    ],
    "isProfessionalOnly": true
  },
  {
    "slug": "fulcrum-koolvaq-skin-cryo-cooling",
    "name": "Fulcrum KoolVaq Skin Cryo Cooling Companion",
    "category": "Clinical Companion & Cooling",
    "tagline": "Continuous Forced Cold-Air Thermal Protection Unit",
    "description": "Continuous forced cold-air skin cooling workstation delivering -30°C thermal protection for high-energy laser treatments, RF microneedling, and tattoo removal procedures.",
    "imageUrl": "/images/products/koolvaq-front.png",
    "wavelength": "Sub-Zero Air Blast Delivery",
    "powerOutput": "1500L/min Variable Airflow Velocity",
    "coolingSystem": "Heavy-Duty Compressor Cryo Engine (-30°C)",
    "applications": [
      "Epidermal Cooling during Laser Hair Removal",
      "Post-Fractional Laser Skin Calming",
      "Tattoo Removal & Vascular Laser Thermal Shield",
      "Topical Anaesthesia Alternative"
    ],
    "benefits": [
      "Maintains Patient Comfort During High Fluence Pulses",
      "Adjustable 9-Speed Air Flow Control",
      "Hands-Free Articulated Arm Attachment",
      "Reduces Post-Procedure Erythema & Edema"
    ],
    "isProfessionalOnly": true
  },
  {
    "slug": "fulcrum-cosmosonic-us900-focused-ultrasound",
    "name": "Fulcrum Cosmosonic US-900 Focused Ultrasound",
    "category": "Non-Surgical Facelift & HIFU",
    "tagline": "Precision Diagnostic & SMAS Layer Ultrasonic Console",
    "description": "Precision Focused Ultrasound diagnostic & therapeutic lifting console. Targets 1.5mm, 3.0mm, 4.5mm, and 13mm dermal tissue depths for non-invasive face lifting.",
    "imageUrl": "/images/products/us900-front.png",
    "wavelength": "Focused Ultrasound (4MHz & 7MHz)",
    "powerOutput": "0.1J - 3.0J Adjustable Energy Output",
    "coolingSystem": "Internal Transducer Thermal Protection",
    "applications": [
      "SMAS Layer Deep Facial Lifting",
      "Submental Double Chin Tightening",
      "Periorbital Fine Line & Crow’s Feet Smoothing",
      "Decollete & Neck Skin Firming"
    ],
    "benefits": [
      "Immediate Visible Lift with Progressive 90-Day Results",
      "Real-Time High-Resolution Ultrasound Depth Imaging",
      "Zero Downtime Non-Surgical Procedure",
      "Precision Multi-Depth Cartridges"
    ],
    "isProfessionalOnly": true
  },
  {
    "slug": "fulcrum-hydroderm-microdermabrasion",
    "name": "Fulcrum HydroDerm Microdermabrasion System",
    "category": "Medical Hydro-Facial",
    "tagline": "Dual Microdermabrasion & Serum Infusion Workstation",
    "description": "Medical-grade dual micro-dermabrasion and serum hydro-infusion workstation featuring adjustable vacuum pressure gauges, diamond tips, and gentle vortex deep pore extraction.",
    "imageUrl": "/images/products/hydroderm-front.png",
    "wavelength": "Vacuum Micro-Suction (90kPa)",
    "powerOutput": "350W Medical Vacuum Pump",
    "coolingSystem": "Integrated Liquid Flow Cooling",
    "applications": [
      "Deep Pore Comedone Extraction",
      "Hyper-Keratosis & Epidermal Polishing",
      "Transdermal Serum Solution Infusion",
      "Pre-Peel & Post-Laser Skin Conditioning"
    ],
    "benefits": [
      "Instant Patient Radial Glow & Smoothness",
      "Dual Diamond Head + Hydro-Tip Flexibility",
      "Non-Invasive with Zero Downtime",
      "Variable Vacuum Control Dial"
    ],
    "isProfessionalOnly": false
  }
] as const;

async function main() {
  const categoryIds = new Map<string, string>();

  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: { ...category, isActive: true },
      update: { name: category.name, description: category.description, sortOrder: category.sortOrder, isActive: true },
      select: { id: true },
    });
    categoryIds.set(category.slug, saved.id);
  }

  for (const product of products) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) throw new Error('Missing category for ' + product.slug);

    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        categoryId,
        pricePaise: product.pricePaise,
        stock: 50,
        size: product.size,
        activeIngredients: [...product.activeIngredients],
        skinTypes: [...product.skinTypes],
        usageInstructions: product.usageInstructions,
        audience: product.audience,
        isFeatured: product.featured,
        isActive: true,
      },
      update: {
        name: product.name,
        description: product.description,
        categoryId,
        pricePaise: product.pricePaise,
        size: product.size,
        activeIngredients: [...product.activeIngredients],
        skinTypes: [...product.skinTypes],
        usageInstructions: product.usageInstructions,
        audience: product.audience,
        isFeatured: product.featured,
        isActive: true,
        // Deliberately preserve stock values entered by an administrator.
      },
      select: { id: true, name: true },
    });

    const galleryUrls = [product.image];
    const base = product.image.replace(/-hero\.(jpg|png)$/, '');
    if (base !== product.image) {
      for (const suffix of ['packaging', 'ingredients', 'texture']) {
        const candidate = base + '-' + suffix + '.jpg';
        if (existsSync(join(process.cwd(), '..', 'public', candidate))) galleryUrls.push(candidate);
      }
    }
    for (const [sortOrder, url] of galleryUrls.entries()) {
    const existingImage = await prisma.productImage.findFirst({
      where: { productId: saved.id, url },
      select: { id: true },
    });
    if (!existingImage) {
      await prisma.productImage.create({
        data: {
          productId: saved.id,
          url,
          altText: saved.name,
          sortOrder,
        },
      });
    }
    }
  }

  for (const technology of technologies) {
    const data = {
      name: technology.name,
      category: technology.category,
      tagline: technology.tagline,
      description: technology.description,
      imageUrl: technology.imageUrl,
      wavelength: technology.wavelength,
      powerOutput: technology.powerOutput,
      coolingSystem: technology.coolingSystem,
      applications: [...technology.applications],
      benefits: [...technology.benefits],
      isProfessionalOnly: technology.isProfessionalOnly,
      isActive: true,
    };
    await prisma.technology.upsert({
      where: { slug: technology.slug },
      create: { slug: technology.slug, ...data },
      update: data,
    });
  }

  console.log('Seeded ' + categories.length + ' product categories, ' + products.length + ' products and ' + technologies.length + ' technologies.');
  console.log('Product stock was initialized to 50 where products were new; existing stock levels were preserved.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
