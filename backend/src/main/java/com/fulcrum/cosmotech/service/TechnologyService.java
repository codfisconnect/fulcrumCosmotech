package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.model.Technology;
import com.fulcrum.cosmotech.model.Technology.GalleryImage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TechnologyService {

    private final List<Technology> technologies = new ArrayList<>();

    public TechnologyService() {
        initializeSampleData();
    }

    public List<Technology> getAllTechnologies() {
        return technologies;
    }

    public Optional<Technology> getTechnologyByIdOrSlug(String idOrSlug) {
        return technologies.stream()
                .filter(t -> t.getId().equalsIgnoreCase(idOrSlug) || t.getSlug().equalsIgnoreCase(idOrSlug))
                .findFirst();
    }

    private void initializeSampleData() {
        technologies.add(new Technology(
                "tech-diode-master",
                "fulcrum-diode-master-808nm",
                "Fulcrum Diode Master 808nm",
                "Laser Hair Removal",
                "Gold-Standard Triple Wavelength Hair Removal Platform",
                "High-speed triple wavelength (808nm, 755nm Alexandrite, and 1064nm YAG) laser hair removal console with real-time TEC sapphire contact cooling down to -10°C. Engineered for painless, high-frequency treatment across all Fitzpatrick skin types I-VI.",
                "/images/products/diode-front.png",
                "/images/products/diode-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/diode-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/diode-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/diode-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/diode-angle.png")
                ),
                true,
                "808nm / 755nm / 1064nm",
                "1200W High Peak Power",
                "Dual TEC + Sapphire Contact Cooling (-10°C)",
                List.of(
                        "Permanent Laser Hair Reduction across Fitzpatrick I-VI",
                        "Pseudofolliculitis Barbae (Ingrown Hair Treatment)",
                        "Epidermal Pigmentation & Sun Spot Lightening"
                ),
                List.of(
                        "Virtually Painless In-Motion Slide Technique",
                        "Fast 10Hz Repetition Rate for Quick Sessions",
                        "Safe on Tanned & Darker Skin Tones",
                        "Extended Handpiece Lifespan (50 Million Pulses guaranteed)"
                )
        ));

        technologies.add(new Technology(
                "tech-cosmofrax-co2",
                "fulcrum-cosmoflux-co2-fractional-laser",
                "Fulcrum Cosmofrax CO2 Fractional Laser",
                "Fractional Resurfacing",
                "Precision Surgical & Micro-Ablative Skin Resurfacing",
                "Advanced 10,600nm RF-excited metal tube CO2 fractional laser system designed for micro-ablative skin resurfacing, deep acne scar remodeling, surgical scar revision, and perioral rhytides treatment.",
                "/images/products/cosmofrax-front.png",
                "/images/products/cosmofrax-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/cosmofrax-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/cosmofrax-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/cosmofrax-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/cosmofrax-angle.png")
                ),
                true,
                "10,600nm Fractional CO2 Laser",
                "60W Metal RF Excitation Tube",
                "Integrated Air Blast + Chilled Tip",
                List.of(
                        "Deep Atrophic Acne Scar Resurfacing (Icepick & Boxcar)",
                        "Surgical & Burn Scar Revision",
                        "Anti-Aging Wrinkle & Perioral Line Reduction",
                        "Stretch Mark (Striae Distensae) Ablation"
                ),
                List.of(
                        "Dramatically Reduced Recovery Downtime (3-5 Days)",
                        "Multiple Fractional Scan Shapes (Square, Circle, Hexagon)",
                        "Precision Micron Spot Size for Minimal Thermal Spread",
                        "Powerful Neocollagenesis & Elastin Induction"
                )
        ));

        technologies.add(new Technology(
                "tech-cosmofreeze",
                "fulcrum-cosmofreeze-cryolipolysis-workstation",
                "Fulcrum CosmoFreeze Cryolipolysis Workstation",
                "Body Contouring & Cryo",
                "360° Surround Cooling Adipocyte Reduction System",
                "Dual-handle 360-degree surround cooling cryolipolysis station engineered for non-invasive subcutaneous fat layer reduction, body sculpting, and targeted stubborn roll elimination.",
                "/images/products/cosmofreeze-front.png",
                "/images/products/cosmofreeze-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/cosmofreeze-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/cosmofreeze-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/cosmofreeze-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/cosmofreeze-angle.png")
                ),
                true,
                "Controlled Cryo Cooling (-11°C to +5°C)",
                "800W System Power / Dual Vacuum Pump",
                "Semiconductor + Water Cooling Circuit",
                List.of(
                        "Abdominal & Flank Stubborn Adipocyte Reduction",
                        "Thigh & Inner Arm Body Contouring",
                        "Submental (Double Chin) Cryo Tightening",
                        "Post-Weight Reduction Sculpting"
                ),
                List.of(
                        "Non-Invasive Fat Cell Apoptosis",
                        "Dual Handpiece Simultaneous Operation",
                        "Integrated Vacuum Thermal Sensors",
                        "Zero Anaesthesia & Zero Downtime"
                )
        ));

        technologies.add(new Technology(
                "tech-koolvaq",
                "fulcrum-koolvaq-skin-cryo-cooling",
                "Fulcrum KoolVaq Skin Cryo Cooling Companion",
                "Clinical Companion & Cooling",
                "Continuous Forced Cold-Air Thermal Protection Unit",
                "Continuous forced cold-air skin cooling workstation delivering -30°C thermal protection for high-energy laser treatments, RF microneedling, and tattoo removal procedures.",
                "/images/products/koolvaq-front.png",
                "/images/products/koolvaq-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/koolvaq-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/koolvaq-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/koolvaq-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/koolvaq-angle.png")
                ),
                true,
                "Sub-Zero Air Blast Delivery",
                "1500L/min Variable Airflow Velocity",
                "Heavy-Duty Compressor Cryo Engine (-30°C)",
                List.of(
                        "Epidermal Cooling during Laser Hair Removal",
                        "Post-Fractional Laser Skin Calming",
                        "Tattoo Removal & Vascular Laser Thermal Shield",
                        "Topical Anaesthesia Alternative"
                ),
                List.of(
                        "Maintains Patient Comfort During High Fluence Pulses",
                        "Adjustable 9-Speed Air Flow Control",
                        "Hands-Free Articulated Arm Attachment",
                        "Reduces Post-Procedure Erythema & Edema"
                )
        ));

        technologies.add(new Technology(
                "tech-cosmosonic-us900",
                "fulcrum-cosmosonic-us900-focused-ultrasound",
                "Fulcrum Cosmosonic US-900 Focused Ultrasound",
                "Non-Surgical Facelift & HIFU",
                "Precision Diagnostic & SMAS Layer Ultrasonic Console",
                "Precision Focused Ultrasound diagnostic & therapeutic lifting console. Targets 1.5mm, 3.0mm, 4.5mm, and 13mm dermal tissue depths for non-invasive face lifting.",
                "/images/products/us900-front.png",
                "/images/products/us900-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/us900-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/us900-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/us900-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/us900-angle.png")
                ),
                true,
                "Focused Ultrasound (4MHz & 7MHz)",
                "0.1J - 3.0J Adjustable Energy Output",
                "Internal Transducer Thermal Protection",
                List.of(
                        "SMAS Layer Deep Facial Lifting",
                        "Submental Double Chin Tightening",
                        "Periorbital Fine Line & Crow’s Feet Smoothing",
                        "Decollete & Neck Skin Firming"
                ),
                List.of(
                        "Immediate Visible Lift with Progressive 90-Day Results",
                        "Real-Time High-Resolution Ultrasound Depth Imaging",
                        "Zero Downtime Non-Surgical Procedure",
                        "Precision Multi-Depth Cartridges"
                )
        ));

        technologies.add(new Technology(
                "tech-hydroderm-re1",
                "fulcrum-hydroderm-microdermabrasion",
                "Fulcrum HydroDerm Microdermabrasion System",
                "Medical Hydro-Facial",
                "Dual Microdermabrasion & Serum Infusion Workstation",
                "Medical-grade dual micro-dermabrasion and serum hydro-infusion workstation featuring adjustable vacuum pressure gauges, diamond tips, and gentle vortex deep pore extraction.",
                "/images/products/hydroderm-front.png",
                "/images/products/hydroderm-front.png",
                List.of(
                        new GalleryImage(1, "Front View", "/images/products/hydroderm-front.png"),
                        new GalleryImage(2, "Side / 3⁄4 Angle", "/images/products/hydroderm-side.png"),
                        new GalleryImage(3, "Back View", "/images/products/hydroderm-back.png"),
                        new GalleryImage(4, "Rear 3⁄4 Angle", "/images/products/hydroderm-angle.png")
                ),
                false,
                "Vacuum Micro-Suction (90kPa)",
                "350W Medical Vacuum Pump",
                "Integrated Liquid Flow Cooling",
                List.of(
                        "Deep Point Comedone Extraction",
                        "Hyper-Keratosis & Epidermal Polishing",
                        "Transdermal Serum Solution Infusion",
                        "Pre-Peel & Post-Laser Skin Conditioning"
                ),
                List.of(
                        "Instant Patient Radial Glow & Smoothness",
                        "Dual Diamond Head + Hydro-Tip Flexibility",
                        "Non-Invasive with Zero Downtime",
                        "Variable Vacuum Control Dial"
                )
        ));
    }
}
