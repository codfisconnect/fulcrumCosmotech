package com.fulcrum.cosmotech.config;

import com.fulcrum.cosmotech.model.Product;
import com.fulcrum.cosmotech.model.Technology;
import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.ProductRepository;
import com.fulcrum.cosmotech.repository.TechnologyRepository;
import com.fulcrum.cosmotech.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final TechnologyRepository technologyRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           ProductRepository productRepository,
                           TechnologyRepository technologyRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.technologyRepository = technologyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedUsers();
        seedTechnologies();
        seedProducts();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            // Seed Admin
            User admin = User.builder()
                    .email("admin@fulcrum.com")
                    .passwordHash(passwordEncoder.encode("adminpassword"))
                    .fullName("System Administrator")
                    .phone("+91 99999 88888")
                    .clinicName("Fulcrum Cosmotech")
                    .role("admin")
                    .build();
            userRepository.save(admin);

            // Seed B2B User
            User practitioner = User.builder()
                    .email("user@fulcrum.com")
                    .passwordHash(passwordEncoder.encode("userpassword"))
                    .fullName("Dr. Rajesh Varma")
                    .phone("+91 98765 43210")
                    .clinicName("Aura Medical Aesthetics")
                    .role("Doctor")
                    .build();
            userRepository.save(practitioner);

            System.out.println("Seeded Default Accounts: admin@fulcrum.com / user@fulcrum.com");
        }
    }

    private void seedTechnologies() {
        if (technologyRepository.count() == 0) {
            technologyRepository.save(Technology.builder()
                    .name("Fulcrum Diode Master 808nm")
                    .slug("fulcrum-diode-master-808nm")
                    .category("Laser Hair Removal")
                    .tagline("Gold-Standard Triple Wavelength Hair Removal Platform")
                    .description("High-speed triple wavelength (808nm, 755nm Alexandrite, and 1064nm YAG) laser hair removal console with real-time TEC sapphire contact cooling down to -10°C. Engineered for painless, high-frequency treatment across all Fitzpatrick skin types I-VI.")
                    .imageUrl("/images/products/diode-front.png")
                    .isProfessionalOnly(true)
                    .wavelength("808nm / 755nm / 1064nm")
                    .powerOutput("1200W High Peak Power")
                    .coolingSystem("Dual TEC + Sapphire Contact Cooling (-10°C)")
                    .applications(Arrays.asList(
                            "Permanent Laser Hair Reduction across Fitzpatrick I-VI",
                            "Pseudofolliculitis Barbae (Ingrown Hair Treatment)",
                            "Epidermal Pigmentation & Sun Spot Lightening"
                    ))
                    .benefits(Arrays.asList(
                            "Virtually Painless In-Motion Slide Technique",
                            "Fast 10Hz Repetition Rate for Quick Sessions",
                            "Safe on Tanned & Darker Skin Tones",
                            "Extended Handpiece Lifespan (50 Million Pulses guaranteed)"
                    ))
                    .build());

            technologyRepository.save(Technology.builder()
                    .name("Fulcrum Cosmofrax CO2 Fractional Laser")
                    .slug("fulcrum-cosmoflux-co2-fractional-laser")
                    .category("Fractional Resurfacing")
                    .tagline("Precision Surgical & Micro-Ablative Skin Resurfacing")
                    .description("Advanced 10,600nm RF-excited metal tube CO2 fractional laser system designed for micro-ablative skin resurfacing, deep acne scar remodeling, surgical scar revision, and perioral rhytides treatment.")
                    .imageUrl("/images/products/cosmofrax-front.png")
                    .isProfessionalOnly(true)
                    .wavelength("10,600nm Fractional CO2 Laser")
                    .powerOutput("60W Metal RF Excitation Tube")
                    .coolingSystem("Integrated Air Blast + Chilled Tip")
                    .applications(Arrays.asList(
                            "Deep Atrophic Acne Scar Resurfacing (Icepick & Boxcar)",
                            "Surgical & Burn Scar Revision",
                            "Anti-Aging Wrinkle & Perioral Line Reduction",
                            "Stretch Mark (Striae Distensae) Ablation"
                    ))
                    .benefits(Arrays.asList(
                            "Dramatically Reduced Recovery Downtime (3-5 Days)",
                            "Multiple Fractional Scan Shapes (Square, Circle, Hexagon)",
                            "Precision Micron Spot Size for Minimal Thermal Spread",
                            "Powerful Neocollagenesis & Elastin Induction"
                    ))
                    .build());

            technologyRepository.save(Technology.builder()
                    .name("Fulcrum CosmoFreeze Cryolipolysis Workstation")
                    .slug("fulcrum-cosmofreeze-cryolipolysis-workstation")
                    .category("Body Contouring & Cryo")
                    .tagline("360° Surround Cooling Adipocyte Reduction System")
                    .description("Dual-handle 360-degree surround cooling cryolipolysis station engineered for non-invasive subcutaneous fat layer reduction, body sculpting, and targeted stubborn roll elimination.")
                    .imageUrl("/images/products/cosmofreeze-front.png")
                    .isProfessionalOnly(true)
                    .wavelength("Controlled Cryo Cooling (-11°C to +5°C)")
                    .powerOutput("800W System Power / Dual Vacuum Pump")
                    .coolingSystem("Semiconductor + Water Cooling Circuit")
                    .applications(Arrays.asList(
                            "Abdominal & Flank Stubborn Adipocyte Reduction",
                            "Thigh & Inner Arm Body Contouring",
                            "Submental (Double Chin) Cryo Tightening",
                            "Post-Weight Reduction Sculpting"
                    ))
                    .benefits(Arrays.asList(
                            "Non-Invasive Fat Cell Apoptosis",
                            "Dual Handpiece Simultaneous Operation",
                            "Integrated Vacuum Thermal Sensors",
                            "Zero Anaesthesia & Zero Downtime"
                    ))
                    .build());

            technologyRepository.save(Technology.builder()
                    .name("Fulcrum KoolVaq Skin Cryo Cooling Companion")
                    .slug("fulcrum-koolvaq-skin-cryo-cooling")
                    .category("Clinical Companion & Cooling")
                    .tagline("Continuous Forced Cold-Air Thermal Protection Unit")
                    .description("Continuous forced cold-air skin cooling workstation delivering -30°C thermal protection for high-energy laser treatments, RF microneedling, and tattoo removal procedures.")
                    .imageUrl("/images/products/koolvaq-front.png")
                    .isProfessionalOnly(true)
                    .wavelength("Sub-Zero Air Blast Delivery")
                    .powerOutput("1500L/min Variable Airflow Velocity")
                    .coolingSystem("Heavy-Duty Compressor Cryo Engine (-30°C)")
                    .applications(Arrays.asList(
                            "Epidermal Cooling during Laser Hair Removal",
                            "Post-Fractional Laser Skin Calming",
                            "Tattoo Removal & Vascular Laser Thermal Shield",
                            "Topical Anaesthesia Alternative"
                    ))
                    .benefits(Arrays.asList(
                            "Maintains Patient Comfort During High Fluence Pulses",
                            "Adjustable 9-Speed Air Flow Control",
                            "Hands-Free Articulated Arm Attachment",
                            "Reduces Post-Procedure Erythema & Edema"
                    ))
                    .build());

            System.out.println("Seeded Technologies Catalogue");
        }
    }

    private void seedProducts() {
        if (productRepository.count() == 0) {
            productRepository.save(Product.builder()
                    .name("Fulcrum Xfoliate L-CAFFEINE-L Serum")
                    .slug("fulcrum-xfoliate-l-caffeine-l-serum")
                    .category("FACIAL SERUM")
                    .price(BigDecimal.valueOf(1999))
                    .size("50 ml")
                    .description("Clinical-grade L-Caffeine-L de-puffing and clarifying serum. Formulated with pure Caffeine, Lactic Acid, and multi-molecular weight Hyaluronic Acid to eliminate facial congestion, reduce puffiness, and smooth skin texture.")
                    .imageUrl("/images/products/caffeine-hero.jpg")
                    .inStock(true)
                    .activeIngredients(Arrays.asList("Caffeine Extract 5%", "Lactic Acid 3%", "Triple Hyaluronic Acid", "Niacinamide 2%"))
                    .skinType(Arrays.asList("Tired & Dull Skin", "Congested Pores", "All Skin Types", "Post-Treatment Skin"))
                    .usageInstructions("Apply 3-4 drops onto clean face and neck morning and evening prior to heavy creams.")
                    .build());

            productRepository.save(Product.builder()
                    .name("Fulcrum Xfoliate C VIT Brightening Serum")
                    .slug("fulcrum-xfoliate-c-vit-brightening-serum")
                    .category("BRIGHTENING SERUM")
                    .price(BigDecimal.valueOf(2399))
                    .size("50 ml")
                    .description("Stabilized 3-O-Ethyl Ascorbic Acid Vitamin C brightening serum fortified with Hyaluronic Acid and botanical radiance boosters. Effectively fades melasma, sun spots, and post-acne hyperpigmentation.")
                    .imageUrl("/images/products/cvit-hero.jpg")
                    .inStock(true)
                    .activeIngredients(Arrays.asList("3-O-Ethyl Ascorbic Acid 15%", "Hyaluronic Acid 2%", "Ferulic Acid 0.5%", "Alpha Arbutin"))
                    .skinType(Arrays.asList("Hyperpigmented Skin", "Uneven Skin Tone", "Sun Damaged Skin", "Dull Skin"))
                    .usageInstructions("Dispense 4 drops every morning onto face and neck prior to applying moisturizer and SPF 50+.")
                    .build());

            productRepository.save(Product.builder()
                    .name("Fulcrum Radiance Cellular Renewal Cream")
                    .slug("fulcrum-radiance-cellular-renewal-cream")
                    .category("RENEWAL CREAM")
                    .price(BigDecimal.valueOf(2199))
                    .size("50g / 1.76 oz")
                    .description("Biomimetic Copper Tripeptide night renewal cream fortified with 5% Niacinamide and Ceramide NP/AP/EOP complex to boost dermal density, repair skin barrier, and smooth fine lines.")
                    .imageUrl("/images/products/cream-hero.jpg")
                    .inStock(true)
                    .activeIngredients(Arrays.asList("Copper Tripeptide-1", "Niacinamide 5%", "Ceramide Complex (NP/AP/EOP)", "Plant Squalane"))
                    .skinType(Arrays.asList("Mature & Dry Skin", "Fine Lines & Wrinkles", "Compromised Barrier", "Post-Peel Skin"))
                    .usageInstructions("Gently massage a nickel-sized amount over clean face and neck in upward circular motions at night.")
                    .build());

            productRepository.save(Product.builder()
                    .name("Fulcrum Xfoliate MANDI-50 Serum")
                    .slug("fulcrum-xfoliate-mandi50-serum")
                    .category("FACIAL SERUM")
                    .price(BigDecimal.valueOf(2199))
                    .size("50 ml")
                    .description("Clinical-grade MANDI-50 gentle exfoliating solution. Specially formulated with Mandelic Acid and Tea Tree oil for acne-prone, congested, and uneven skin to clear surface blemishes, minimize redness, and smooth texture.")
                    .imageUrl("/images/products/mandi50-hero.jpg")
                    .inStock(true)
                    .activeIngredients(Arrays.asList("Mandelic Acid 10%", "Tea Tree Oil 1%", "Salicylic Acid (BHA) 0.5%", "Centella Asiatica (Cica) Extract"))
                    .skinType(Arrays.asList("Acne-Prone Skin", "Uneven Skin Tone", "Congested Pores", "Sensitive Skin"))
                    .usageInstructions("Apply 2-3 drops to clean, dry skin in the evening. Gently pat until fully absorbed. Start using 2-3 times a week, gradually increasing to daily use. Always follow with sunscreen during daytime.")
                    .build());

            productRepository.save(Product.builder()
                    .name("Fulcrum Xfoliate AL-BRIGHT Serum")
                    .slug("fulcrum-xfoliate-albright-serum")
                    .category("BRIGHTENING SERUM")
                    .price(BigDecimal.valueOf(2499))
                    .size("50 ml")
                    .description("High-potency AL-BRIGHT skin clarifying serum combining Alpha Arbutin and Lactic Acid. Specially engineered to fade stubborn hyperpigmentation, dark spots, and melasma while restoring smooth skin tone.")
                    .imageUrl("/images/products/albright-hero.jpg")
                    .inStock(true)
                    .activeIngredients(Arrays.asList("Alpha Arbutin 2%", "Lactic Acid 5%", "Hyaluronic Acid 1%", "Licorice Root Extract"))
                    .skinType(Arrays.asList("Hyperpigmented Skin", "Uneven Skin Tone", "Dull Complexion", "All Fitzpatrick Skin Types"))
                    .usageInstructions("Apply 2-3 drops onto clean, dry skin after cleansing. Gently pat until fully absorbed. Suitable for daily use, preferably in the evening. Follow with moisturizer and broad-spectrum sunscreen (SPF 50+) during the day.")
                    .build());

            System.out.println("Seeded Skincare Products Catalogue");
        }
    }
}
