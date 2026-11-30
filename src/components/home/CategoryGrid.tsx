'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '../../config/categories';

/* ─── Category meta ──────────────────────────────────────────── */

const ICONS: Record<string, string> = {
  'tandoor-equipment':              'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
  'burners-gas-stoves':             'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z',
  'commercial-cooking-ranges':      'M4 7h16M4 12h16M4 17h16M2 7h2M2 12h2M2 17h2M20 7h2M20 12h2M20 17h2',
  'fryers-griddles':                'M3 3h4v4H3zM8.5 3h4v4h-4zM14 3h4v4h-4zM3 8.5h4v4H3zM8.5 8.5h4v4h-4zM14 8.5h4v4h-4zM3 14h4v7H3zM8.5 14h7v7h-7zM14 14h7v7h-7z',
  'stainless-steel-fabrication':    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  'food-preparation-machines':      'M2 12h20M12 2v20M4.93 4.93l14.14 14.14M4.93 19.07 19.07 4.93',
  'food-warming-display':           'M8 2h8M5 7h14l-1 11H6L5 7zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  'refrigeration-equipment':        'M8 2v20M16 2v20M2 12h20M2 6h4M18 6h4M2 18h4M18 18h4',
  'exhaust-ventilation':            'M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 1 14 16H2',
  'kitchen-accessories-spare-parts':'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  'bakery-pizza-equipment':         'M4 2h16a2 2 0 0 1 2 2v18H2V4a2 2 0 0 1 2-2zM2 8h20M6 12h4M14 12h4M6 16h4M14 16h4',
  'dishwashing-cleaning':           'M4 12V8a8 8 0 0 1 16 0v4M2 12h20M6 12v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7',
  'storage-material-handling':      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',
  'beverage-equipment':             'M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zm4-4h1m6 0h1m-5 0h1',
};

const SHORT_DESC: Record<string, string> = {
  'tandoor-equipment':              'Clay, gas, electric & custom tandoors',
  'burners-gas-stoves':             'High-pressure burners for every cuisine',
  'commercial-cooking-ranges':      'Indian, Chinese & multi-burner ranges',
  'fryers-griddles':                'Deep fryers, flat tops & char grills',
  'stainless-steel-fabrication':    'Work tables, sinks & custom steelwork',
  'food-preparation-machines':      'Dough kneaders, cutters & mixers',
  'food-warming-display':           'Bain-maries, buffet counters & warmers',
  'refrigeration-equipment':        'Chillers, freezers & cold rooms',
  'exhaust-ventilation':            'Hoods, ducts & kitchen ventilation',
  'kitchen-accessories-spare-parts':'Tools, skewers & replacement parts',
  'bakery-pizza-equipment':         'Ovens, sheeters & proofing cabinets',
  'dishwashing-cleaning':           'Commercial dishwashers & glass washers',
  'storage-material-handling':      'Shelves, racks & ingredient bins',
  'beverage-equipment':             'Coffee urns, dispensers & blenders',
};

/* ─── Hooks ──────────────────────────────────────────────────── */

function useStaggerReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold: 0.06 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, vis };
}

/* ─── Card ───────────────────────────────────────────────────── */

function CatCard({ cat, index, featured }: { cat: (typeof CATEGORIES)[0]; index: number; featured?: boolean }) {
  const href = `/shop?category=${cat.slug}`;
  const icon = ICONS[cat.slug];
  const desc = SHORT_DESC[cat.slug] ?? '';

  return (
    <Link
      href={href}
      className={`ccat-card${featured ? ' ccat-card--featured' : ''}`}
      style={{ animationDelay: `${index * 0.055}s` }}
    >
      <div className="ccat-card__top">
        <span className="ccat-card__count">{cat.products.length} products</span>
        {icon && (
          <span className="ccat-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
              <path d={icon}/>
            </svg>
          </span>
        )}
      </div>
      <h3 className="ccat-card__name">{cat.name}</h3>
      <p className="ccat-card__desc">{desc}</p>

      {featured && (
        <ul className="ccat-card__products" aria-label="Sample products">
          {cat.products.slice(0, 4).map(p => (
            <li key={p.slug}>{p.name}</li>
          ))}
          {cat.products.length > 4 && <li className="ccat-card__more">+{cat.products.length - 4} more</li>}
        </ul>
      )}

      <span className="ccat-card__arrow" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12 14 0M13 6l6 6-6 6" />
        </svg>
      </span>
      <div className="ccat-card__glow" aria-hidden="true" />
    </Link>
  );
}

/* ─── Section ────────────────────────────────────────────────── */

export function CategoryGrid() {
  const { ref, vis } = useStaggerReveal();
  const featured = CATEGORIES[0];
  const rest = CATEGORIES.slice(1);

  return (
    <section className="ccat" aria-labelledby="ccat-heading">
      <div className="container">

        {/* Header */}
        <div className={`ccat__head${vis ? ' ccat__head--vis' : ''}`} ref={ref}>
          <div className="ccat__head-left">
            <span className="ccat__eyebrow">Product Range</span>
            <h2 className="ccat__h2" id="ccat-heading">
              Every piece your kitchen needs,<br />
              <em>under one roof</em>
            </h2>
          </div>
          <div className="ccat__head-right">
            <span className="ccat__count-num">14</span>
            <span className="ccat__count-label">Equipment<br />Categories</span>
          </div>
        </div>

        {/* Grid */}
        <div className={`ccat__grid${vis ? ' ccat__grid--vis' : ''}`}>

          {/* Featured — Tandoor Equipment (wide card) */}
          <CatCard cat={featured} index={0} featured />

          {/* Remaining 13 */}
          {rest.map((cat, i) => (
            <CatCard key={cat.slug} cat={cat} index={i + 1} />
          ))}

        </div>

        {/* Footer CTA */}
        <div className={`ccat__footer${vis ? ' ccat__footer--vis' : ''}`}>
          <Link href="/shop" className="ccat__all-btn">
            Browse all products
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12 14 0M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
