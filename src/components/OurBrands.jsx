import React from 'react';
import xfoliate from '../assets/brands/xfoliate.webp';
import faaast from '../assets/brands/faaast.webp';
import xproDrs from '../assets/brands/xpro-drs.webp';
import evaqlin from '../assets/brands/evaqlin.webp';
import evacuare from '../assets/brands/evacuare.webp';
import evaqrio from '../assets/brands/evaqrio.webp';
import './OurBrands.css';

// Six registered client brands (Salman, 1 Jan 2027). Logos are the
// light-background versions supplied by the client, cropped tightly
// and used exactly as supplied — never recoloured or redrawn.
const BRANDS = [
  { name: 'Xfoliate', logo: xfoliate },
  { name: 'FAAAST', logo: faaast },
  { name: 'XPRO-DRS', logo: xproDrs },
  { name: 'Evaqlin', logo: evaqlin },
  { name: 'Evacuare', logo: evacuare },
  { name: 'evaqrio', logo: evaqrio },
];

const BrandRow = ({ ariaHidden = false }) => (
  <div className="our-brands-row" aria-hidden={ariaHidden || undefined}>
    {BRANDS.map((brand) => (
      <div className="our-brands-tile" key={brand.name}>
        <img src={brand.logo} alt={ariaHidden ? '' : `${brand.name} logo`} loading="lazy" />
      </div>
    ))}
  </div>
);

export const OurBrands = () => (
  <section className="our-brands-section" aria-label="Our Brands">
    <div className="container">
      <div className="section-header">
        <span className="text-eyebrow">OUR BRANDS</span>
        <h2 className="heading-lg">Our Brands</h2>
      </div>
    </div>
    <div className="our-brands-marquee">
      <div className="our-brands-track">
        <BrandRow />
        <BrandRow ariaHidden />
      </div>
    </div>
  </section>
);
