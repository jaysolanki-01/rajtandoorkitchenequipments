'use client';
import { useState } from 'react';
import Link from 'next/link';
import { seo, brand, contact } from '../config/site';

const CATEGORIES = [
  { name: 'Tandoor Equipment', desc: 'Clay pot, gas & electric tandoors for restaurants, dhabas and cloud kitchens.', href: '/shop?category=tandoor-equipment', icon: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z' },
  { name: 'Commercial Cooking Ranges', desc: 'Indian, Chinese & multi-burner ranges built for high-volume, all-day service.', href: '/shop?category=commercial-cooking-ranges', icon: 'M4 7h16M4 12h16M4 17h16M2 7h2M2 12h2M2 17h2M20 7h2M20 12h2M20 17h2' },
  { name: 'Burners & Gas Stoves', desc: 'High-pressure commercial burners for every cuisine style.', href: '/shop?category=burners-gas-stoves', icon: 'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z' },
  { name: 'Stainless Steel Fabrication', desc: 'Custom work tables, sinks, counters and steelwork made to spec.', href: '/shop?category=stainless-steel-fabrication', icon: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' },
  { name: 'Exhaust & Ventilation', desc: 'Kitchen hoods, ducts and ventilation systems for safe, comfortable kitchens.', href: '/shop?category=exhaust-ventilation', icon: 'M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 1 14 16H2' },
  { name: 'Refrigeration Equipment', desc: 'Chillers, deep freezers and cold rooms for ingredient storage.', href: '/shop?category=refrigeration-equipment', icon: 'M8 2v20M16 2v20M2 12h20M2 6h4M18 6h4M2 18h4M18 18h4' },
  { name: 'Food Preparation Machines', desc: 'Dough kneaders, meat mincers, cutters and mixers.', href: '/shop?category=food-preparation-machines', icon: 'M2 12h20M12 2v20M4.93 4.93l14.14 14.14M4.93 19.07 19.07 4.93' },
  { name: 'Bakery & Pizza Equipment', desc: 'Deck ovens, sheeters, proofers and pizza preparation equipment.', href: '/shop?category=bakery-pizza-equipment', icon: 'M4 2h16a2 2 0 0 1 2 2v18H2V4a2 2 0 0 1 2-2zM2 8h20M6 12h4M14 12h4M6 16h4M14 16h4' },
];

const WHY = [
  { title: 'Manufactured in Ahmedabad', desc: 'Every piece of equipment is manufactured at our Piplaj facility in Ahmedabad, Gujarat — giving you direct access to the maker, not a middleman.', icon: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
  { title: 'ISI Certified Quality', desc: 'Our tandoors and commercial equipment meet ISI quality standards, built for the demands of professional kitchen environments.', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4' },
  { title: 'Custom Fabrication', desc: 'Non-standard dimensions, layouts or configurations are no problem — we fabricate to your exact spec using commercial-grade stainless steel.', icon: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' },
  { title: 'Pan-India Delivery', desc: 'We deliver and install across all major Indian cities and tier-2 towns. International shipping available to UAE, UK, SE Asia and beyond.', icon: 'M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3M9 17h8m4 0h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 19.52 8H15M9 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M19 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0' },
  { title: '500+ Businesses Equipped', desc: 'From single-outlet restaurants to 50-location chains and five-star hotel kitchens, we have set up over 500 commercial kitchens across India.', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
  { title: 'B2B Volume Pricing', desc: 'Chain restaurants, hotel groups and cloud kitchen operators get dedicated pricing tiers, account management and fast-turnaround orders.', icon: 'M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2zM7 7h.01' },
];

const FAQS = [
  { q: 'Where is Raj Tandoor & Kitchen Equipment located?', a: `We are based in Ahmedabad, Gujarat — at ${contact.address}, Piplaj, Pirana Road, Ahmedabad. All equipment is designed and manufactured at this facility.` },
  { q: 'Do you supply equipment outside Ahmedabad?', a: 'Yes. We deliver and install across all Indian states and major cities. We also export to UAE, UK, South East Asia, Australia and other international markets on request.' },
  { q: 'Can I get custom-sized equipment?', a: 'Absolutely. Custom fabrication is a core part of what we do. Share your kitchen dimensions and requirements and we will fabricate to your exact specification using commercial-grade stainless steel.' },
  { q: 'What is the lead time for an order?', a: 'Standard lead time is 2–3 weeks from confirmed order. For stocked items, delivery can be arranged within 7 business days. Bulk or project orders are quoted with a custom timeline.' },
  { q: 'Do you offer installation and after-sales support?', a: 'Yes — professional installation is included with our equipment, along with staff training. We also provide a 1-year product warranty and after-sales support.' },
  { q: 'What types of businesses do you supply to?', a: 'We work with restaurants, restaurant chains, hotel groups, cloud kitchens, catering businesses, institutional canteens (schools, hospitals, corporate), bakeries, QSR brands and dhabas.' },
];

export function CommercialKitchenManufacturerPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const toggleFaq = (i: number) => setOpenFaq(v => v === i ? null : i);
  const PAGE_URL = `${seo.siteUrl}/commercial-kitchen-equipment-manufacturer-ahmedabad`;
  const TITLE = 'Commercial Kitchen Equipment Manufacturer in Ahmedabad | Raj Tandoor';
  const DESC = 'Raj Tandoor & Kitchen Equipment — Ahmedabad-based manufacturer of commercial kitchen equipment. Tandoors, cooking ranges, stainless steel fabrication, ventilation, refrigeration and more. 500+ kitchens equipped across India.';

  return (
    <>
      <title>{TITLE}</title>
      <meta name="description" content={DESC} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESC} />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:image" content={`${seo.siteUrl}/images/commercial-kitchen.webp`} />
      <meta name="twitter:card" content="summary_large_image" />

      {/* LocalBusiness structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: brand.fullName,
          description: DESC,
          url: seo.siteUrl,
          telephone: contact.phone,
          email: contact.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: contact.address,
            addressLocality: contact.city,
            addressRegion: contact.state,
            addressCountry: 'IN',
          },
          geo: { '@type': 'GeoCoordinates', latitude: 22.9834, longitude: 72.5667 },
          sameAs: [],
          hasMap: contact.mapShareUrl,
          openingHoursSpecification: [],
          image: `${seo.siteUrl}/images/raj-tandoor-product.webp`,
          priceRange: '₹₹',
          servesCuisine: 'Commercial Kitchen Equipment',
        })}}
      />

      <main id="main" tabIndex={-1}>

        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className="ckm-hero">
          <div className="ckm-hero__bg" aria-hidden="true">
            <img src="/images/commercial-kitchen.webp" alt="" className="ckm-hero__bg-img" />
            <div className="ckm-hero__bg-overlay" />
          </div>
          <div className="container ckm-hero__inner">
            <nav className="breadcrumb ckm-breadcrumb" aria-label="Breadcrumb">
              <ol role="list">
                <li><Link href="/">Home</Link></li>
                <li aria-current="page">Commercial Kitchen Equipment Manufacturer in Ahmedabad</li>
              </ol>
            </nav>
            <div className="ckm-hero__content">
              <span className="ckm-eyebrow">Ahmedabad, Gujarat · Est. 2009</span>
              <h1 className="ckm-h1">
                Commercial Kitchen Equipment<br />
                <span className="ckm-h1__gold">Manufacturer in Ahmedabad</span>
              </h1>
              <p className="ckm-hero__sub">
                {brand.fullName} designs and manufactures professional kitchen equipment at our Ahmedabad facility — tandoors, cooking ranges, stainless steel fabrication, exhaust systems and 14 equipment categories, all built for demanding commercial use.
              </p>
              <div className="ckm-hero__ctas">
                <Link href="/contact?type=quote" className="btn btn--gold btn--lg">Get a Free Quote</Link>
                <a
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}?text=Hi%2C%20I%20am%20looking%20for%20commercial%20kitchen%20equipment`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn--outline-light btn--lg"
                >
                  WhatsApp Us
                </a>
              </div>
              <div className="ckm-hero__stats">
                {[
                  { n: '500+', l: 'Kitchens Equipped' },
                  { n: '14+', l: 'Equipment Categories' },
                  { n: '15+', l: 'Years Experience' },
                  { n: 'ISI', l: 'Certified Products' },
                ].map(s => (
                  <div key={s.l} className="ckm-hero__stat">
                    <span className="ckm-hero__stat-n">{s.n}</span>
                    <span className="ckm-hero__stat-l">{s.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── INTRO ────────────────────────────────────────────── */}
        <section className="ckm-intro">
          <div className="container ckm-intro__inner">
            <div className="ckm-intro__text">
              <h2 className="ckm-h2">Your Complete Commercial Kitchen Partner in Ahmedabad</h2>
              <p>
                Based in Piplaj, Ahmedabad, {brand.fullName} manufactures and supplies a full range of commercial kitchen equipment to restaurants, hotels, cloud kitchens, catering companies, institutional canteens and food businesses across India and internationally.
              </p>
              <p>
                Every piece of equipment we make is built for heavy commercial use — high-output burners, ISI-certified tandoors, custom stainless steel fabrication, industrial ventilation and cold storage. We work directly with restaurant owners, hotel F&amp;B teams and kitchen consultants to deliver exactly what a professional kitchen needs.
              </p>
              <div className="ckm-intro__actions">
                <Link href="/shop" className="btn btn--gold">Browse All Equipment</Link>
                <Link href="/b2b" className="btn btn--outline">B2B &amp; Bulk Orders</Link>
              </div>
            </div>
            <div className="ckm-intro__aside">
              <div className="ckm-address-card">
                <h3 className="ckm-address-card__title">Our Ahmedabad Factory</h3>
                <address className="ckm-address-card__addr">
                  {contact.address},<br />
                  Piplaj, Pirana Road,<br />
                  {contact.city}, {contact.state}
                </address>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="ckm-address-card__phone">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="16" height="16" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.44 2 2 0 0 1 3.62 1.25h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.84a16 16 0 0 0 6 6l.86-.86a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.72 16z"/>
                  </svg>
                  {contact.phone}
                </a>
                <a
                  href={contact.mapShareUrl}
                  target="_blank" rel="noopener noreferrer"
                  className="ckm-address-card__map-link"
                >
                  View on Google Maps →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── EQUIPMENT CATEGORIES ─────────────────────────────── */}
        <section className="ckm-cats">
          <div className="container">
            <div className="ckm-section-head">
              <h2 className="ckm-h2">Commercial Kitchen Equipment We Manufacture</h2>
              <p className="ckm-section-sub">14 categories of professional-grade equipment, all available for enquiry and bulk supply.</p>
            </div>
            <ul className="ckm-cats__grid" role="list">
              {CATEGORIES.map(cat => (
                <li key={cat.name}>
                  <Link href={cat.href} className="ckm-cat-card">
                    <span className="ckm-cat-card__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                        <path d={cat.icon}/>
                      </svg>
                    </span>
                    <h3 className="ckm-cat-card__name">{cat.name}</h3>
                    <p className="ckm-cat-card__desc">{cat.desc}</p>
                    <span className="ckm-cat-card__arrow" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                        <path d="m5 12 14 0M13 6l6 6-6 6"/>
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="ckm-cats__footer">
              <Link href="/shop" className="btn btn--gold btn--lg">View All 14 Categories</Link>
            </div>
          </div>
        </section>

        {/* ── WHY CHOOSE US ────────────────────────────────────── */}
        <section className="ckm-why">
          <div className="container">
            <div className="ckm-section-head">
              <h2 className="ckm-h2">Why Businesses Choose Raj Tandoor</h2>
              <p className="ckm-section-sub">From a single restaurant in Ahmedabad to hotel chains across India — here is what sets us apart.</p>
            </div>
            <ul className="ckm-why__grid" role="list">
              {WHY.map(w => (
                <li key={w.title} className="ckm-why-card">
                  <span className="ckm-why-card__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                      <path d={w.icon}/>
                    </svg>
                  </span>
                  <h3 className="ckm-why-card__title">{w.title}</h3>
                  <p className="ckm-why-card__desc">{w.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CTA BAND ─────────────────────────────────────────── */}
        <section className="ckm-cta-band">
          <div className="container ckm-cta-band__inner">
            <div className="ckm-cta-band__copy">
              <h2 className="ckm-cta-band__h2">Ready to equip your commercial kitchen?</h2>
              <p className="ckm-cta-band__sub">Share your requirements and we will get a detailed quote to you within 24 hours. No obligation, no spam.</p>
            </div>
            <div className="ckm-cta-band__actions">
              <Link href="/contact?type=quote" className="btn btn--gold btn--lg">Request a Quote</Link>
              <Link href="/b2b" className="btn btn--outline-light btn--lg">Learn About B2B</Link>
            </div>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────── */}
        <section className="ckm-faq">
          <div className="container ckm-faq__inner">
            <div className="ckm-section-head">
              <h2 className="ckm-h2">Frequently Asked Questions</h2>
              <p className="ckm-section-sub">Common questions about our commercial kitchen equipment and services.</p>
            </div>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: FAQS.map(f => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              })}}
            />
            <div className="ckm-faq__list">
              {FAQS.map((f, i) => (
                <div key={f.q} className={`ckm-faq__item${openFaq === i ? ' ckm-faq__item--open' : ''}`}>
                  <h3 className="ckm-faq__q-wrap">
                    <button
                      type="button"
                      className="ckm-faq__btn"
                      aria-expanded={openFaq === i}
                      aria-controls={`ckm-faq-panel-${i}`}
                      onClick={() => toggleFaq(i)}
                    >
                      <span>{f.q}</span>
                      <svg className="ckm-faq__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
                        <polyline points={openFaq === i ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                      </svg>
                    </button>
                  </h3>
                  <div
                    id={`ckm-faq-panel-${i}`}
                    role="region"
                    className="ckm-faq__panel"
                    hidden={openFaq !== i}
                  >
                    <p className="ckm-faq__a">{f.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <style dangerouslySetInnerHTML={{ __html: `
/* ── Commercial Kitchen Manufacturer Page ─────────────────── */
.ckm-hero {
  position: relative; min-height: 540px;
  display: flex; align-items: flex-end;
  overflow: hidden; padding-bottom: 0;
}
.ckm-hero__bg { position: absolute; inset: 0; }
.ckm-hero__bg-img { width: 100%; height: 100%; object-fit: cover; object-position: center 35%; }
.ckm-hero__bg-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, rgba(2,1,3,0.55) 0%, rgba(2,1,3,0.75) 60%, rgba(2,1,3,0.95) 100%);
}
.ckm-hero__inner { position: relative; z-index: 1; padding-top: clamp(5rem,10vw,8rem); padding-bottom: clamp(3rem,6vw,5rem); }
.ckm-breadcrumb { margin-bottom: 2rem; }
.ckm-breadcrumb ol { display: flex; flex-wrap: wrap; gap: 0 0.5rem; list-style: none; padding: 0; margin: 0; }
.ckm-breadcrumb li { font-size: 0.75rem; color: rgba(255,255,255,0.45); }
.ckm-breadcrumb li + li::before { content: '/'; margin-right: 0.5rem; }
.ckm-breadcrumb a { color: rgba(255,255,255,0.55); text-decoration: none; }
.ckm-breadcrumb a:hover { color: var(--rt-gold); }
.ckm-hero__content { max-width: 760px; }
.ckm-eyebrow {
  display: inline-block; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em;
  text-transform: uppercase; color: var(--rt-gold); margin-bottom: 1rem;
  padding: 0.3rem 0.9rem; border: 1px solid rgba(195,162,104,0.3); border-radius: 100px;
}
.ckm-h1 {
  font-size: clamp(2rem,4.5vw,3.5rem); font-weight: 900; letter-spacing: -0.04em;
  line-height: 1.08; color: #fff; margin: 0 0 1.25rem;
}
.ckm-h1__gold { color: var(--rt-gold); }
.ckm-hero__sub { font-size: 1.05rem; color: rgba(255,255,255,0.65); line-height: 1.72; max-width: 600px; margin: 0 0 2rem; }
.ckm-hero__ctas { display: flex; gap: 0.875rem; flex-wrap: wrap; margin-bottom: 2.5rem; }
.btn--outline-light { border-color: rgba(255,255,255,0.3); color: rgba(255,255,255,0.8); background: transparent; }
.btn--outline-light:hover { border-color: rgba(255,255,255,0.6); color: #fff; background: rgba(255,255,255,0.07); }
.ckm-hero__stats { display: flex; flex-wrap: wrap; gap: 2rem 3rem; }
.ckm-hero__stat { display: flex; flex-direction: column; gap: 0.2rem; }
.ckm-hero__stat-n { font-size: clamp(1.5rem,2.5vw,2rem); font-weight: 900; color: var(--rt-gold); letter-spacing: -0.03em; line-height: 1; }
.ckm-hero__stat-l { font-size: 0.72rem; color: rgba(255,255,255,0.45); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }

/* Intro */
.ckm-intro { padding: clamp(4rem,7vw,7rem) 0; background: #fff; }
.ckm-intro__inner { display: grid; grid-template-columns: 1fr 320px; gap: 4rem; align-items: start; }
.ckm-h2 { font-size: clamp(1.6rem,3vw,2.4rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.18; color: var(--rt-charcoal); margin: 0 0 1.25rem; }
.ckm-intro__text p { font-size: 1rem; color: #555; line-height: 1.78; margin: 0 0 1rem; }
.ckm-intro__actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.75rem; }
.ckm-address-card {
  background: var(--rt-bg2); border-radius: 16px; padding: 1.75rem;
  border: 1.5px solid var(--rt-border);
}
.ckm-address-card__title { font-size: 1rem; font-weight: 700; color: var(--rt-charcoal); margin: 0 0 0.75rem; }
.ckm-address-card__addr { font-size: 0.9rem; color: #555; line-height: 1.65; font-style: normal; margin: 0 0 1.25rem; }
.ckm-address-card__phone {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.95rem; font-weight: 600; color: var(--rt-charcoal);
  text-decoration: none; margin-bottom: 1rem;
}
.ckm-address-card__phone:hover { color: var(--rt-gold); }
.ckm-address-card__map-link { font-size: 0.85rem; color: var(--rt-gold); text-decoration: none; font-weight: 600; }
.ckm-address-card__map-link:hover { text-decoration: underline; }

/* Section headers */
.ckm-section-head { text-align: center; max-width: 640px; margin: 0 auto clamp(2.5rem,4vw,3.5rem); }
.ckm-section-sub { font-size: 1rem; color: #666; line-height: 1.72; margin: 0.75rem 0 0; }

/* Equipment categories */
.ckm-cats { padding: clamp(4rem,7vw,7rem) 0; background: var(--rt-bg2); }
.ckm-cats .ckm-h2 { color: var(--rt-charcoal); }
.ckm-cats__grid {
  list-style: none; padding: 0; margin: 0;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem;
}
.ckm-cat-card {
  display: flex; flex-direction: column; gap: 0.6rem;
  padding: 1.5rem; border-radius: 14px;
  background: #fff; border: 1.5px solid var(--rt-border);
  text-decoration: none;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.18s;
}
.ckm-cat-card:hover {
  border-color: var(--rt-gold); box-shadow: 0 8px 24px rgba(195,162,104,0.12);
  transform: translateY(-3px);
}
.ckm-cat-card__icon { color: var(--rt-gold); display: flex; }
.ckm-cat-card__name { font-size: 0.95rem; font-weight: 700; color: var(--rt-charcoal); margin: 0; line-height: 1.3; }
.ckm-cat-card__desc { font-size: 0.8rem; color: #666; line-height: 1.6; margin: 0; flex: 1; }
.ckm-cat-card__arrow { color: var(--rt-gold); display: flex; margin-top: 0.5rem; }
.ckm-cats__footer { text-align: center; margin-top: clamp(2rem,4vw,3rem); }

/* Why choose us */
.ckm-why { padding: clamp(4rem,7vw,7rem) 0; background: #fff; }
.ckm-why__grid {
  list-style: none; padding: 0; margin: 0;
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem;
}
.ckm-why-card { display: flex; flex-direction: column; gap: 0.75rem; }
.ckm-why-card__icon {
  width: 48px; height: 48px; border-radius: 12px;
  background: rgba(195,162,104,0.08); border: 1px solid rgba(195,162,104,0.2);
  color: var(--rt-gold); display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.ckm-why-card__title { font-size: 1rem; font-weight: 700; color: var(--rt-charcoal); margin: 0; line-height: 1.3; }
.ckm-why-card__desc { font-size: 0.875rem; color: #555; line-height: 1.72; margin: 0; }

/* CTA band */
.ckm-cta-band { padding: clamp(3.5rem,6vw,5rem) 0; background: var(--rt-charcoal); }
.ckm-cta-band__inner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; flex-wrap: wrap; }
.ckm-cta-band__copy { max-width: 560px; }
.ckm-cta-band__h2 { font-size: clamp(1.4rem,2.5vw,2rem); font-weight: 800; color: #fff; letter-spacing: -0.03em; margin: 0 0 0.6rem; line-height: 1.2; }
.ckm-cta-band__sub { font-size: 0.95rem; color: rgba(255,255,255,0.5); line-height: 1.65; margin: 0; }
.ckm-cta-band__actions { display: flex; gap: 0.875rem; flex-wrap: wrap; }

/* FAQ accordion */
.ckm-faq { padding: clamp(4rem,7vw,7rem) 0; background: var(--rt-bg2); }
.ckm-faq .ckm-h2 { color: var(--rt-charcoal); }
.ckm-faq__inner { max-width: 820px; margin: 0 auto; }
.ckm-faq__list { display: flex; flex-direction: column; }
.ckm-faq__item { border-bottom: 1px solid var(--rt-border); }
.ckm-faq__item:first-child { border-top: 1px solid var(--rt-border); }
.ckm-faq__q-wrap { margin: 0; }
.ckm-faq__btn {
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  gap: 1rem; padding: 1.25rem 0; background: none; border: none; cursor: pointer;
  text-align: left; font-size: 1rem; font-weight: 700; color: var(--rt-charcoal);
  line-height: 1.4;
}
.ckm-faq__btn:hover { color: var(--rt-gold); }
.ckm-faq__chevron { flex-shrink: 0; color: var(--rt-gold); transition: transform 0.2s; }
.ckm-faq__item--open .ckm-faq__chevron { transform: rotate(180deg); }
.ckm-faq__panel { padding-bottom: 1.25rem; }
.ckm-faq__a { font-size: 0.925rem; color: #555; line-height: 1.72; margin: 0; }

/* Responsive */
@media (max-width: 1024px) {
  .ckm-cats__grid { grid-template-columns: repeat(3, 1fr); }
  .ckm-why__grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .ckm-intro__inner { grid-template-columns: 1fr; gap: 2.5rem; }
  .ckm-cats__grid { grid-template-columns: repeat(2, 1fr); }
  .ckm-cta-band__inner { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 540px) {
  .ckm-cats__grid { grid-template-columns: 1fr; }
  .ckm-why__grid { grid-template-columns: 1fr; }
  .ckm-hero__ctas { flex-direction: column; }
  .ckm-hero__stats { gap: 1.25rem 2rem; }
}
      `}} />
    </>
  );
}
