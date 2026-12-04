'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '../../config/categories';

const ICONS: Record<string, string> = {
  'tandoor-equipment':              'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
  'burners-gas-stoves':             'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z',
  'commercial-cooking-ranges':      'M4 7h16M4 12h16M4 17h16M2 7h2M2 12h2M2 17h2M20 7h2M20 12h2M20 17h2',
  'fryers-griddles':                'M3 3h4v4H3zM8.5 3h4v4h-4zM14 3h4v4h-4zM3 8.5h4v4H3zM8.5 8.5h4v4h-4zM14 8.5h4v4h-4zM3 14h7v7H3zM10 14h7v7h-7zM17 14h4v7h-4z',
  'stainless-steel-fabrication':    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
  'food-preparation-machines':      'M12 2a10 10 0 1 0 10 10M12 8v4l3 3M2 12h4M12 2v4',
  'food-warming-display':           'M8 2h8M5 7h14l-1 11H6L5 7zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  'refrigeration-equipment':        'M8 2v20M16 2v20M2 12h20M2 6h4M18 6h4M2 18h4M18 18h4',
  'exhaust-ventilation':            'M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 1 14 16H2',
  'kitchen-accessories-spare-parts':'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  'bakery-pizza-equipment':         'M4 2h16a2 2 0 0 1 2 2v18H2V4a2 2 0 0 1 2-2zM2 8h20M6 12h4M14 12h4M6 16h4M14 16h4',
  'dishwashing-cleaning':           'M4 12V8a8 8 0 0 1 16 0v4M2 12h20M6 12v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7',
  'storage-material-handling':      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',
  'beverage-equipment':             'M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zm4-4h1m6 0h1m-5 0h1',
};

const ARCH_COLORS = [
  '#f5ece0', '#e4f0e4', '#deeaf5', '#f5e0e0', '#ede0f5',
  '#f5ede0', '#ddf0f5', '#e4f5e4', '#f5e8de', '#e8e0f5',
  '#ddf5f5', '#f5dded', '#f0eadc', '#dde8f5',
];

const ICON_COLORS = [
  '#c3a268', '#5a9460', '#3d7cb8', '#b05858', '#7a5fc0',
  '#c37a3a', '#2a8fa8', '#5a8b50', '#b07050', '#6050a8',
  '#3a8080', '#a05870', '#c3a268', '#3d7cb8',
];

export function CategoryShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const wrap = trackRef.current;
    if (!section || !wrap) return;

    const track = wrap.firstElementChild as HTMLElement | null;
    if (!track) return;

    const MOBILE_BP = 768;
    let rafId: number;

    function getHeaderH() {
      const h = document.querySelector('.sh') as HTMLElement | null;
      const a = document.querySelector('.ann-bar') as HTMLElement | null;
      return (h?.offsetHeight ?? 70) + (a?.offsetHeight ?? 0);
    }

    function computeLayout() {
      if (window.innerWidth <= MOBILE_BP) {
        section!.style.height = '';
        track!.style.transform = '';
        return;
      }
      const headerH = getHeaderH();
      const availH = window.innerHeight - headerH;
      // section height = visible area + horizontal overflow = full scroll range
      const extraX = Math.max(0, track!.scrollWidth - window.innerWidth + 120);
      section!.style.height = `${availH + extraX}px`;
    }

    function onScroll() {
      if (window.innerWidth <= MOBILE_BP) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const headerH = getHeaderH();
        // how far user has scrolled into the sticky zone
        const scrolledIn = headerH - section!.getBoundingClientRect().top;
        if (scrolledIn <= 0) {
          track!.style.transform = 'translateX(0px)';
          return;
        }
        const extraX = Math.max(0, track!.scrollWidth - window.innerWidth + 120);
        const maxScroll = extraX; // section height = availH + extraX, maxScroll = extraX
        const progress = Math.min(scrolledIn / maxScroll, 1);
        track!.style.transform = `translateX(${-progress * extraX}px)`;
      });
    }

    // double rAF ensures CSS is applied and scrollWidth is accurate before measuring
    requestAnimationFrame(() => requestAnimationFrame(computeLayout));

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      computeLayout();
      onScroll();
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', computeLayout);
      cancelAnimationFrame(rafId);
      if (section) section.style.height = '';
      if (track) track.style.transform = '';
    };
  }, []);

  return (
    <section ref={sectionRef} className="cshow" aria-labelledby="cshow-heading">
      <div className="cshow__sticky">

        {/* Header */}
        <div className="cshow__header container">
          <div className="cshow__header-left">
            <span className="eyebrow">What We Offer</span>
            <h2 id="cshow-heading" className="section-title">Browse All Categories</h2>
            <p className="section-subtitle">
              From authentic clay tandoors to full commercial kitchen setups, all made in Ahmedabad.
            </p>
          </div>
          <Link href="/shop" className="cshow__viewall-btn">
            Shop All
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>

        {/* Scroll track — wrapper handles native scroll on mobile, track is the flex row */}
        <div className="cshow__scroll-wrap" ref={trackRef}>
        <div className="cshow__track">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="cshow__card"
            >
              {/* Arch */}
              <div
                className="cshow__arch"
                style={{ background: ARCH_COLORS[i % ARCH_COLORS.length] }}
              >
                {cat.image ? (
                  <img src={cat.image} alt="" className="cshow__img" loading="lazy" />
                ) : (
                  <span
                    className="cshow__icon"
                    aria-hidden="true"
                    style={{ color: ICON_COLORS[i % ICON_COLORS.length] }}
                  >
                    {ICONS[cat.slug] && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" width="58" height="58">
                        <path d={ICONS[cat.slug]} />
                      </svg>
                    )}
                  </span>
                )}
              </div>

              {/* Label */}
              <div className="cshow__info">
                <h3 className="cshow__name">{cat.name}</h3>
                <span className="cshow__viewlink">
                  View All
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17L17 7M7 7h10v10"/>
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
        </div>

      </div>
    </section>
  );
}
