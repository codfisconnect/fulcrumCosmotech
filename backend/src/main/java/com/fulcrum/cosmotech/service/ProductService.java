package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.model.Product;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final List<Product> products = new ArrayList<>();

    public ProductService() {
        initializeSampleData();
    }

    public List<Product> getAllProducts() {
        return products;
    }

    public Optional<Product> getProductById(String id) {
        return products.stream()
                .filter(p -> p.getId().equalsIgnoreCase(id))
                .findFirst();
    }

    private void initializeSampleData() {
        products.add(new Product(
                "serum-caffeine",
                "fulcrum-xfoliate-l-caffeine-l-serum",
                "Fulcrum Xfoliate L-CAFFEINE-L Serum",
                "FACIAL SERUM",
                new BigDecimal("1999"),
                "₹ 1,999",
                "/images/products/caffeine-hero.jpg",
                "Clinical-grade L-Caffeine-L de-puffing and clarifying serum. Formulated with pure Caffeine, Lactic Acid, and multi-molecular weight Hyaluronic Acid to eliminate facial congestion, reduce puffiness, and smooth skin texture.",
                "50 ml",
                true,
                List.of("Caffeine Extract 5%", "Lactic Acid 3%", "Triple Hyaluronic Acid", "Niacinamide 2%"),
                List.of("De-puffs and clarifies tired or congested facial contours", "Exfoliates dead epidermal micro-cells smoothly", "Restores deep dermal hydration & moisture barrier", "Formulated specifically for post-procedure skin calming"),
                List.of("Tired & Dull Skin", "Congested Pores", "All Skin Types", "Post-Treatment Skin"),
                "Apply 3-4 drops onto clean face and neck morning and evening prior to heavy creams."
        ));

        products.add(new Product(
                "serum-cvit",
                "fulcrum-xfoliate-c-vit-brightening-serum",
                "Fulcrum Xfoliate C VIT Brightening Serum",
                "BRIGHTENING SERUM",
                new BigDecimal("2399"),
                "₹ 2,399",
                "/images/products/cvit-hero.jpg",
                "Stabilized 3-O-Ethyl Ascorbic Acid Vitamin C brightening serum fortified with Hyaluronic Acid and botanical radiance boosters. Effectively fades melasma, sun spots, and post-acne hyperpigmentation.",
                "50 ml",
                true,
                List.of("3-O-Ethyl Ascorbic Acid 15%", "Hyaluronic Acid 2%", "Ferulic Acid 0.5%", "Alpha Arbutin"),
                List.of("High-potency stabilized Vitamin C brightens uneven skin tone", "Inhibits melanin synthesis and fades dark spots", "Provides intense antioxidant defense against urban pollution", "Delivers immediate glass-skin luminosity and hydration"),
                List.of("Hyperpigmented Skin", "Uneven Skin Tone", "Sun Damaged Skin", "Dull Skin"),
                "Dispense 4 drops every morning onto face and neck prior to applying moisturizer and SPF 50+."
        ));

        products.add(new Product(
                "cream-radiance",
                "fulcrum-radiance-cellular-renewal-cream",
                "Fulcrum Radiance Cellular Renewal Cream",
                "RENEWAL CREAM",
                new BigDecimal("2199"),
                "₹ 2,199",
                "/images/products/cream-hero.jpg",
                "Biomimetic Copper Tripeptide night renewal cream fortified with 5% Niacinamide and Ceramide NP/AP/EOP complex to boost dermal density, repair skin barrier, and smooth fine lines.",
                "50g / 1.76 oz",
                true,
                List.of("Copper Tripeptide-1", "Niacinamide 5%", "Ceramide Complex (NP/AP/EOP)", "Plant Squalane"),
                List.of("Stimulates collagen & elastin matrix synthesis overnight", "Restores lipid barrier function to prevent transepidermal water loss", "Smooths fine lines, wrinkles, and rough surface texture", "Nourishes dry and compromised post-laser skin"),
                List.of("Mature & Dry Skin", "Fine Lines & Wrinkles", "Compromised Barrier", "Post-Peel Skin"),
                "Gently massage a nickel-sized amount over clean face and neck in upward circular motions at night."
        ));

        products.add(new Product(
                "serum-mandi50",
                "fulcrum-xfoliate-mandi50-serum",
                "Fulcrum Xfoliate MANDI-50 Serum",
                "FACIAL SERUM",
                new BigDecimal("2199"),
                "₹ 2,199",
                "/images/products/mandi50-hero.jpg",
                "Clinical-grade MANDI-50 gentle exfoliating solution. Specially formulated with Mandelic Acid and Tea Tree oil for acne-prone, congested, and uneven skin to clear surface blemishes, minimize redness, and smooth texture.",
                "50 ml",
                true,
                List.of("Mandelic Acid 10%", "Tea Tree Oil 1%", "Salicylic Acid (BHA) 0.5%", "Centella Asiatica (Cica) Extract"),
                List.of("Provides gentle surface exfoliation without micro-irritation", "Unclogs pores and minimizes the appearance of acne lesions", "Refines skin texture and boosts overall skin clarity", "Soothes redness and inflammation associated with breakouts"),
                List.of("Acne-Prone Skin", "Uneven Skin Tone", "Congested Pores", "Sensitive Skin"),
                "Apply 2-3 drops to clean, dry skin in the evening. Gently pat until fully absorbed. Start using 2-3 times a week, gradually increasing to daily use. Always follow with sunscreen during daytime."
        ));

        products.add(new Product(
                "serum-albright",
                "fulcrum-xfoliate-albright-serum",
                "Fulcrum Xfoliate AL-BRIGHT Serum",
                "BRIGHTENING SERUM",
                new BigDecimal("2499"),
                "₹ 2,499",
                "/images/products/albright-hero.jpg",
                "High-potency AL-BRIGHT skin clarifying serum combining Alpha Arbutin and Lactic Acid. Specially engineered to fade stubborn hyperpigmentation, dark spots, and melasma while restoring smooth skin tone.",
                "50 ml",
                true,
                List.of("Alpha Arbutin 2%", "Lactic Acid 5%", "Hyaluronic Acid 1%", "Licorice Root Extract"),
                List.of("Visibly brightens skin and enhances overall radiance", "Reduces the appearance of stubborn dark spots and melasma", "Evens out skin tone and improves skin texture", "Exfoliates gently while maintaining optimal hydration"),
                List.of("Hyperpigmented Skin", "Uneven Skin Tone", "Dull Complexion", "All Fitzpatrick Skin Types"),
                "Apply 2-3 drops onto clean, dry skin after cleansing. Gently pat until fully absorbed. Suitable for daily use, preferably in the evening. Follow with moisturizer and broad-spectrum sunscreen (SPF 50+) during the day."
        ));

        products.add(new Product(
                "serum-hexacomplex",
                "fulcrum-xfoliate-hexacomplex-peel",
                "Fulcrum Xfoliate HEXA-COMPLEX Peel",
                "PROFESSIONAL PEEL",
                new BigDecimal("3199"),
                "₹ 3,199",
                "/images/products/hexacomplex-hero.jpg",
                "Professional-grade HEXA-COMPLEX resurfacing peel formulated with AHA, BHA, and PHA. Designed for weekly clinical resurfacing to clear congestion, refine pores, and boost cellular turnover.",
                "50 ml",
                true,
                List.of("AHA Complex (Glycolic + Lactic) 25%", "BHA (Salicylic Acid) 2%", "PHA (Gluconolactone) 5%", "Centella Asiatica & Aloe Vera Extract"),
                List.of("Provides deep chemical exfoliation to resurface skin texture", "Fades hyperpigmentation, acne marks, and age spots", "Clears congestion and refines appearance of enlarged pores", "Enhances cellular turnover for a youthful, healthy glow"),
                List.of("Dull & Rough Skin", "Acne Scars & Marks", "Weekly Resurfacing Treatment", "Experienced Acid Users"),
                "Apply a thin layer on clean, dry face, avoiding the eye area. Leave on for no more than 10 minutes, then rinse thoroughly with lukewarm water. Use once a week in the evening. Neutralize with cool water if tingling is intense. Always use sunscreen the following day."
        ));

        products.add(new Product(
                "serum-salimandi",
                "fulcrum-xfoliate-salimandi-serum",
                "Fulcrum Xfoliate SALI-MANDI Serum",
                "FACIAL SERUM",
                new BigDecimal("2299"),
                "₹ 2,299",
                "/images/products/salimandi-hero.jpg",
                "Double-action SALI-MANDI clarifying serum featuring Salicylic Acid and Mandelic Acid. Targeted to dissolve pore-clogging sebum, reduce active blemishes, and clear acne-prone skin.",
                "50 ml",
                true,
                List.of("Salicylic Acid (BHA) 2%", "Mandelic Acid (AHA) 5%", "Zinc PCA 1%", "Niacinamide 2%"),
                List.of("Deeply clarifies pores and regulates sebum production", "Reduces active acne breakouts and blackheads", "Exfoliates dead skin cells to prevent pore clogging", "Soothes inflammation and smooths rough skin texture"),
                List.of("Acne-Prone & Oily Skin", "Congested Pores & Blackheads", "Uneven Skin Texture", "Blemish-Prone Skin"),
                "Apply 2-3 drops to clean, dry skin, focusing on congested areas or active breakouts. Use once daily in the evening. Follow with a lightweight moisturizer and sunscreen during the day."
        ));

        products.add(new Product(
                "serum-kclear",
                "fulcrum-xfoliate-kclear-serum",
                "Fulcrum Xfoliate K-CLEAR Serum",
                "BRIGHTENING SERUM",
                new BigDecimal("2399"),
                "₹ 2,399",
                "/images/products/kclear-hero.jpg",
                "Advanced pigment correction solution incorporating Kojic Acid, AHA, and BHA. Specifically formulated to fade stubborn post-inflammatory hyperpigmentation, sun damage, and acne blemishes.",
                "50 ml",
                true,
                List.of("Kojic Acid Dipalmitate 2%", "Glycolic Acid (AHA) 3%", "Salicylic Acid (BHA) 1%", "Niacinamide 3%"),
                List.of("Fades dark spots, sun damage, and acne-induced pigmentation", "Visibly brightens and unifies uneven skin tone", "Refines skin texture and minimizes blemishes", "Supports cellular turnover for a fresh, luminous complexion"),
                List.of("Hyperpigmented Skin", "Stubborn Acne Marks & Scars", "Dull & Uneven Complexion", "All Skin Types"),
                "Apply 2-3 drops onto clean, dry face in the evening, concentrating on areas with dark spots or pigmentation. Gently pat until absorbed. Always wear sunscreen (SPF 50+) during the day."
        ));
    }
}
