import dotenv from 'dotenv';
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
        stock: 0,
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

    const existingImage = await prisma.productImage.findFirst({
      where: { productId: saved.id, url: product.image },
      select: { id: true },
    });
    if (!existingImage) {
      await prisma.productImage.create({
        data: {
          productId: saved.id,
          url: product.image,
          altText: saved.name,
          sortOrder: 0,
        },
      });
    }
  }

  console.log('Seeded ' + categories.length + ' product categories and ' + products.length + ' products.');
  console.log('Product stock was initialized to zero where products were new; existing stock levels were preserved.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
