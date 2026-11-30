'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

const STATS = [
  { value: '500+',      label: 'Happy Clients'       },
  { value: '14',        label: 'Product Categories'  },
  { value: '20+',       label: 'Years of Experience' },
  { value: 'Pan India', label: 'Delivery'            },
];

const CATEGORIES = [
  'Tandoor Equipment', 'Gas Ranges', 'Refrigeration',
  'Fryers & Griddles', 'SS Fabrication', 'Exhaust Systems',
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  /* Subtle parallax on mouse move */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const glow1 = section.querySelector<HTMLDivElement>('.hero2__glow--1');
    const glow2 = section.querySelector<HTMLDivElement>('.hero2__glow--2');
    if (!glow1 || !glow2) return;

    const onMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      const { innerWidth: w, innerHeight: h } = window;
      const rx = (x / w - 0.5) * 40;
      const ry = (y / h - 0.5) * 30;
      glow1.style.transform = `translate(${rx * 0.6}px, ${ry * 0.6}px)`;
      glow2.style.transform = `translate(${-rx * 0.4}px, ${-ry * 0.4}px)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <section ref={sectionRef} className="hero2" aria-label="Raj Tandoor — Commercial Kitchen Equipment">

      {/* Background atmosphere */}
      <div className="hero2__bg" aria-hidden="true">
        <div className="hero2__glow hero2__glow--1" />
        <div className="hero2__glow hero2__glow--2" />
        <div className="hero2__grid-lines" />
      </div>

      {/* Main content */}
      <div className="container hero2__inner">

        {/* Left: text */}
        <div className="hero2__content">
          <span className="hero2__eyebrow">
            <span className="hero2__eyebrow-dot" aria-hidden="true" />
            Trusted by 500+ Restaurants Across India
          </span>

          <h1 className="hero2__headline">
            Commercial Kitchen<br />
            Equipment{' '}
            <span className="hero2__headline-em">Built to Last</span>
          </h1>

          <p className="hero2__sub">
            From authentic clay tandoors to full commercial kitchen setups —
            Raj Tandoor delivers professional-grade equipment for restaurants,
            hotels, cloud kitchens, and catering businesses.
          </p>

          <div className="hero2__ctas">
            <Link href="/shop" className="hero2__btn-primary">
              Browse Products
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <Link href="/contact?type=quote" className="hero2__btn-outline">
              Request a Quote
            </Link>
          </div>

          {/* Category pills */}
          <div className="hero2__pills" aria-label="Product categories">
            {CATEGORIES.map(c => (
              <span key={c} className="hero2__pill">{c}</span>
            ))}
          </div>
        </div>

        {/* Right: decorative visual */}
        <div className="hero2__visual" aria-hidden="true">
          {/* Tandoor silhouette SVG */}
          <div className="hero2__tandoor-wrap">
            <svg className="hero2__tandoor-svg" viewBox="0 0 320 420" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Glow behind */}
              <ellipse cx="160" cy="380" rx="120" ry="22" fill="rgba(195,162,104,0.18)"/>

              {/* Flames */}
              <g className="hero2__flames">
                <path d="M160 100 C155 80 140 70 148 50 C140 65 125 60 130 42 C118 58 115 75 125 90 C110 78 112 55 100 48 C108 68 95 82 105 100 C95 88 88 72 90 55 C80 75 85 95 100 108" fill="rgba(195,162,104,0.5)" />
                <path d="M160 100 C165 78 178 68 172 48 C180 63 195 58 190 40 C202 56 205 73 195 88 C210 76 208 53 220 46 C212 66 225 80 215 98 C225 86 232 70 230 53 C240 73 235 93 220 106" fill="rgba(195,162,104,0.4)" />
                <path d="M148 110 C150 85 158 72 160 55 C162 72 170 85 172 110" fill="rgba(195,162,104,0.7)" />
              </g>

              {/* Tandoor body */}
              <path d="M80 160 Q75 130 90 115 Q110 100 160 100 Q210 100 230 115 Q245 130 240 160 L238 300 Q238 340 200 355 Q180 362 160 362 Q140 362 120 355 Q82 340 82 300 Z" fill="rgba(30,20,10,0.9)" stroke="rgba(195,162,104,0.5)" strokeWidth="1.5"/>

              {/* Rim/lip */}
              <ellipse cx="160" cy="160" rx="82" ry="22" fill="#1a1005" stroke="rgba(195,162,104,0.6)" strokeWidth="1.5"/>
              <ellipse cx="160" cy="160" rx="68" ry="16" fill="rgba(10,8,4,0.95)" stroke="rgba(195,162,104,0.3)" strokeWidth="1"/>

              {/* Inner glow */}
              <ellipse cx="160" cy="175" rx="55" ry="10" fill="rgba(195,162,104,0.12)"/>

              {/* Body texture lines */}
              <path d="M86 200 Q160 192 234 200" stroke="rgba(195,162,104,0.12)" strokeWidth="1"/>
              <path d="M84 230 Q160 222 236 230" stroke="rgba(195,162,104,0.1)" strokeWidth="1"/>
              <path d="M83 260 Q160 252 237 260" stroke="rgba(195,162,104,0.08)" strokeWidth="1"/>
              <path d="M84 290 Q160 283 236 290" stroke="rgba(195,162,104,0.07)" strokeWidth="1"/>

              {/* Handles */}
              <rect x="62" y="230" width="22" height="40" rx="4" fill="rgba(195,162,104,0.2)" stroke="rgba(195,162,104,0.4)" strokeWidth="1"/>
              <rect x="236" y="230" width="22" height="40" rx="4" fill="rgba(195,162,104,0.2)" stroke="rgba(195,162,104,0.4)" strokeWidth="1"/>

              {/* Base ring */}
              <ellipse cx="160" cy="358" rx="82" ry="12" fill="#1a1005" stroke="rgba(195,162,104,0.4)" strokeWidth="1.5"/>
              <rect x="110" y="358" width="100" height="14" rx="2" fill="rgba(195,162,104,0.15)" stroke="rgba(195,162,104,0.3)" strokeWidth="1"/>

              {/* Gold shimmer on body */}
              <path d="M105 140 Q130 130 160 128 Q190 130 215 140" stroke="rgba(195,162,104,0.5)" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M90 160 Q120 148 160 146 Q200 148 230 160" stroke="rgba(195,162,104,0.3)" strokeWidth="1" strokeLinecap="round"/>
            </svg>

            {/* Floating label badges */}
            <div className="hero2__badge hero2__badge--1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              Premium Grade
            </div>
            <div className="hero2__badge hero2__badge--2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              ISI Certified
            </div>
            <div className="hero2__badge hero2__badge--3">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              Free Delivery
            </div>
          </div>
        </div>

      </div>

      {/* Stats strip */}
      <div className="hero2__stats" aria-label="Key statistics">
        <div className="container hero2__stats-inner">
          {STATS.map((s, i) => (
            <div key={s.label} className="hero2__stat">
              {i > 0 && <div className="hero2__stat-sep" aria-hidden="true" />}
              <span className="hero2__stat-val">{s.value}</span>
              <span className="hero2__stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll hint */}
      <div className="hero2__scroll" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero2__scroll-line" />
      </div>

    </section>
  );
}
