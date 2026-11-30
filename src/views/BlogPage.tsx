'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { seo } from '../config/site';

type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
};

const POSTS: Post[] = [
  {
    slug: 'how-to-season-a-new-clay-tandoor',
    title: 'How to Season a New Clay Tandoor for the First Time',
    excerpt: 'Proper seasoning extends the life of your tandoor and ensures authentic flavour from day one. Follow these steps before your first commercial service.',
    category: 'Tips & Care',
    date: 'Nov 2025',
    readTime: '5 min',
    image: '/images/raj-tandoor-product.webp',
  },
  {
    slug: 'choosing-the-right-commercial-gas-stove',
    title: 'Choosing the Right Commercial Gas Stove for Your Restaurant',
    excerpt: 'Single burner, double burner, or a full cooking range? We break down what capacity, BTU, and build quality mean for your kitchen throughput.',
    category: 'Buying Guide',
    date: 'Oct 2025',
    readTime: '7 min',
    image: '/images/raj-tandoor-product.webp',
  },
  {
    slug: 'stainless-steel-kitchen-equipment-maintenance',
    title: '5 Essential Maintenance Tips for Stainless Steel Kitchen Equipment',
    excerpt: 'Commercial SS equipment lasts decades with correct care. Learn how to prevent corrosion, maintain shine, and avoid costly repairs.',
    category: 'Maintenance',
    date: 'Oct 2025',
    readTime: '4 min',
    image: '/images/raj-tandoor-product.webp',
  },
  {
    slug: 'understanding-btu-commercial-kitchen',
    title: 'Understanding BTU: What It Means for Your Commercial Kitchen',
    excerpt: "BTU determines how fast and how hot your burners get. Here's how to calculate the right output for your volume without overpaying for capacity you don't need.",
    category: 'Education',
    date: 'Sep 2025',
    readTime: '6 min',
    image: '/images/raj-tandoor-product.webp',
  },
  {
    slug: 'tandoor-vs-gas-oven-roti-production',
    title: 'Tandoor vs Gas Oven: Which is Better for Commercial Roti Production?',
    excerpt: 'Both produce excellent bread, but they suit very different operations. We compare speed, texture, fuel cost, and maintenance overhead.',
    category: 'Comparison',
    date: 'Sep 2025',
    readTime: '8 min',
    image: '/images/raj-tandoor-product.webp',
  },
  {
    slug: 'cloud-kitchen-equipment-checklist',
    title: 'Setting Up a Cloud Kitchen: Essential Equipment Checklist',
    excerpt: "Opening a delivery-only kitchen? Here's the compact, high-output equipment setup that lets you maximise output from a small footprint.",
    category: 'Business Tips',
    date: 'Aug 2025',
    readTime: '6 min',
    image: '/images/raj-tandoor-product.webp',
  },
];

const CAT_COLORS: Record<string, string> = {
  'Tips & Care':   '#16a34a',
  'Buying Guide':  '#0369a1',
  'Maintenance':   '#d97706',
  'Education':     '#7c3aed',
  'Comparison':    '#be185d',
  'Business Tips': '#0f766e',
};

const ALL_CATS = ['All', ...Array.from(new Set(POSTS.map(p => p.category)))];

function ClockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  );
}

export function BlogPage() {
  const [active, setActive]       = useState('All');
  const [filterStuck, setStuck]   = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = filterRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting),
      { rootMargin: '-1px 0px 0px 0px', threshold: 1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const visible = active === 'All' ? POSTS : POSTS.filter(p => p.category === active);
  const [featured, ...rest] = visible;

  const catCount = (cat: string) =>
    cat === 'All' ? POSTS.length : POSTS.filter(p => p.category === cat).length;

  return (
    <>
      <title>{`Kitchen & Tandoor Blog | ${seo.title}`}</title>
      <meta name="description" content="Tips, buying guides, maintenance advice and industry insights for commercial kitchen and tandoor equipment from Raj Tandoor." />
      <link rel="canonical" href={`${seo.siteUrl}/blog`} />

      <main id="main" tabIndex={-1} className="page-main">

        {/* ── Hero ───────────────────────────────────────────── */}
        <section className="blg-hero" aria-label="Blog">
          <div className="blg-hero__bg" aria-hidden="true">
            <div className="blg-hero__glow blg-hero__glow--1" />
            <div className="blg-hero__glow blg-hero__glow--2" />
          </div>
          <div className="container blg-hero__inner">
            <div className="blg-hero__copy">
              <span className="blg-hero__kicker">
                <span className="blg-hero__kicker-dot" aria-hidden="true" />
                {POSTS.length} Articles Published
              </span>
              <h1 className="blg-hero__h1">
                Kitchen &amp; Tandoor<br />
                <em>Insights</em>
              </h1>
              <p className="blg-hero__sub">
                Expert tips on equipment care, buying guides, and commercial kitchen best
                practices — straight from Raj Tandoor, Ahmedabad.
              </p>
            </div>
            <div className="blg-hero__topics" aria-label="Topics">
              {ALL_CATS.filter(c => c !== 'All').map(cat => (
                <button
                  key={cat}
                  className="blg-hero__topic"
                  style={{ '--cat-color': CAT_COLORS[cat] } as React.CSSProperties}
                  onClick={() => setActive(cat)}
                  aria-pressed={active === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Sticky filter ──────────────────────────────────── */}
        <div
          ref={filterRef}
          className={`blg-filter-wrap${filterStuck ? ' blg-filter-wrap--stuck' : ''}`}
        >
          <div className="container blg-filter" role="group" aria-label="Filter by category">
            {ALL_CATS.map(cat => (
              <button
                key={cat}
                className={`blg-filter__btn${active === cat ? ' blg-filter__btn--on' : ''}`}
                onClick={() => setActive(cat)}
                aria-pressed={active === cat}
              >
                {cat}
                <span className="blg-filter__count">{catCount(cat)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="container blg-body">

          {visible.length === 0 && (
            <p className="blg-empty">No articles in this category yet.</p>
          )}

          {/* ── Featured card ──────────────────────────────── */}
          {featured && (
            <article className="blg-featured">
              <div className="blg-featured__img-wrap">
                <img src={featured.image} alt={featured.title} className="blg-featured__img" loading="eager" />
                <span
                  className="blg-featured__cat"
                  style={{ background: CAT_COLORS[featured.category] ?? 'var(--rt-gold)' }}
                >
                  {featured.category}
                </span>
              </div>
              <div className="blg-featured__body">
                <span className="blg-featured__badge">Featured Article</span>
                <div className="blg-featured__meta">
                  <span>{featured.date}</span>
                  <span className="blg-dot" aria-hidden="true" />
                  <ClockIcon />
                  <span>{featured.readTime} read</span>
                </div>
                <h2 className="blg-featured__title">{featured.title}</h2>
                <p className="blg-featured__excerpt">{featured.excerpt}</p>
                <Link href={`/blog/${featured.slug}`} className="blg-featured__link">
                  Read Full Article
                  <ArrowIcon />
                </Link>
              </div>
            </article>
          )}

          {/* ── Post grid ──────────────────────────────────── */}
          {rest.length > 0 && (
            <ul className="blg-grid" role="list">
              {rest.map(post => (
                <li key={post.slug} className="blg-card">
                  <Link href={`/blog/${post.slug}`} className="blg-card__img-wrap" tabIndex={-1} aria-hidden="true">
                    <img src={post.image} alt="" className="blg-card__img" loading="lazy" />
                    <span
                      className="blg-card__cat"
                      style={{ background: CAT_COLORS[post.category] ?? 'var(--rt-gold)' }}
                    >
                      {post.category}
                    </span>
                  </Link>
                  <div className="blg-card__body">
                    <div className="blg-card__meta">
                      <span>{post.date}</span>
                      <span className="blg-dot" aria-hidden="true" />
                      <ClockIcon />
                      <span>{post.readTime} read</span>
                    </div>
                    <h2 className="blg-card__title">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                    <p className="blg-card__excerpt">{post.excerpt}</p>
                    <Link href={`/blog/${post.slug}`} className="blg-card__link" aria-label={`Read: ${post.title}`}>
                      Read Article <ArrowIcon />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* ── CTA strip ──────────────────────────────────── */}
          <div className="blg-cta" role="complementary" aria-label="Get in touch">
            <div className="blg-cta__inner">
              <div className="blg-cta__text">
                <span className="blg-cta__eyebrow">Still have questions?</span>
                <p className="blg-cta__heading">Get personalised equipment advice</p>
                <p className="blg-cta__sub">Our team in Ahmedabad is happy to advise on specifications, capacity, and budget — no commitment needed.</p>
              </div>
              <div className="blg-cta__actions">
                <Link href="/contact?type=quote" className="btn btn--gold">Request a Quote</Link>
                <Link href="/contact" className="btn btn--outline">Talk to Us</Link>
              </div>
            </div>
          </div>

        </div>
      </main>

      <style>{`
        /* ── Blog Hero ── */
        .blg-hero {
          position: relative; overflow: hidden;
          background: var(--rt-charcoal);
          padding: clamp(4rem, 7vw, 6rem) 0 clamp(3rem, 5vw, 4.5rem);
        }
        .blg-hero__bg { position: absolute; inset: 0; pointer-events: none; }
        .blg-hero__glow {
          position: absolute; border-radius: 50%;
          filter: blur(80px); opacity: 0.18;
        }
        .blg-hero__glow--1 {
          width: 500px; height: 500px; top: -120px; right: -80px;
          background: radial-gradient(circle, var(--rt-gold) 0%, transparent 70%);
        }
        .blg-hero__glow--2 {
          width: 300px; height: 300px; bottom: -60px; left: 10%;
          background: radial-gradient(circle, #c3a26840 0%, transparent 70%);
        }
        .blg-hero__inner {
          position: relative; display: flex;
          align-items: center; justify-content: space-between;
          gap: 3rem; flex-wrap: wrap;
        }
        .blg-hero__copy { flex: 1; min-width: 280px; }
        .blg-hero__kicker {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--rt-gold);
          margin-bottom: 1.1rem;
        }
        .blg-hero__kicker-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--rt-gold);
          animation: blg-pulse 2s ease-in-out infinite;
        }
        @keyframes blg-pulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.5; transform: scale(1.3); }
        }
        .blg-hero__h1 {
          font-family: var(--font-heading);
          font-size: clamp(2.4rem, 5vw, 4rem);
          font-weight: 700; line-height: 1.1; letter-spacing: -0.03em;
          color: #fff; margin: 0 0 1rem;
        }
        .blg-hero__h1 em {
          font-style: italic; color: var(--rt-gold);
        }
        .blg-hero__sub {
          font-size: 1rem; color: rgba(255,255,255,0.6);
          line-height: 1.75; max-width: 50ch; margin: 0;
        }
        .blg-hero__topics {
          display: flex; flex-wrap: wrap; gap: 0.6rem;
          align-items: flex-start; padding-top: 0.5rem;
        }
        .blg-hero__topic {
          padding: 0.4rem 1rem; border-radius: 100px;
          font-size: 0.78rem; font-weight: 600; cursor: pointer;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06);
          color: rgba(255,255,255,0.75);
          transition: all 0.18s;
        }
        .blg-hero__topic:hover,
        .blg-hero__topic[aria-pressed="true"] {
          background: var(--cat-color, var(--rt-gold));
          border-color: var(--cat-color, var(--rt-gold));
          color: #fff;
        }

        /* ── Filter bar ── */
        .blg-filter-wrap {
          position: sticky; top: var(--header-h, 64px); z-index: 50;
          background: var(--rt-bg); border-bottom: 1px solid transparent;
          transition: border-color 0.2s, box-shadow 0.2s;
          padding: 0;
        }
        .blg-filter-wrap--stuck {
          border-bottom-color: var(--rt-border);
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .blg-filter {
          display: flex; flex-wrap: wrap; gap: 0.4rem;
          padding: 0.9rem 0;
          overflow-x: auto; scrollbar-width: none;
        }
        .blg-filter::-webkit-scrollbar { display: none; }
        .blg-filter__btn {
          display: inline-flex; align-items: center; gap: 0.4rem;
          padding: 0.4rem 1rem; border-radius: 100px;
          font-size: 0.8rem; font-weight: 500;
          border: 1px solid var(--rt-border);
          background: var(--rt-bg); color: var(--rt-text2);
          cursor: pointer; transition: all 0.18s;
          white-space: nowrap;
        }
        .blg-filter__btn:hover { border-color: var(--rt-gold); color: var(--rt-gold); }
        .blg-filter__btn--on { background: var(--rt-gold); border-color: var(--rt-gold); color: #fff; font-weight: 600; }
        .blg-filter__count {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 18px; height: 18px; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; padding: 0 4px;
          background: rgba(0,0,0,0.08); color: inherit;
        }
        .blg-filter__btn--on .blg-filter__count { background: rgba(255,255,255,0.25); }

        /* ── Body ── */
        .blg-body { padding: 2.5rem 0 4rem; }
        .blg-empty { text-align: center; color: var(--rt-text2); padding: 3rem 0; }
        .blg-dot {
          display: inline-block; width: 3px; height: 3px;
          border-radius: 50%; background: currentColor; opacity: 0.4;
          vertical-align: middle;
        }

        /* ── Featured article ── */
        .blg-featured {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 0; border-radius: 16px; overflow: hidden;
          border: 1px solid var(--rt-border);
          margin-bottom: 2.5rem;
          background: var(--rt-bg);
          box-shadow: 0 4px 24px rgba(0,0,0,0.06);
          transition: box-shadow 0.22s, transform 0.22s;
        }
        .blg-featured:hover { box-shadow: 0 12px 40px rgba(0,0,0,0.11); transform: translateY(-2px); }
        .blg-featured__img-wrap {
          position: relative; overflow: hidden;
          aspect-ratio: auto; min-height: 320px;
        }
        .blg-featured__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; display: block; }
        .blg-featured:hover .blg-featured__img { transform: scale(1.04); }
        .blg-featured__cat {
          position: absolute; top: 1rem; left: 1rem;
          padding: 0.25rem 0.75rem; border-radius: 100px;
          font-size: 0.68rem; font-weight: 700; color: #fff;
          letter-spacing: 0.05em; text-transform: uppercase;
        }
        .blg-featured__body {
          padding: 2.5rem 2.25rem;
          display: flex; flex-direction: column; justify-content: center;
        }
        .blg-featured__badge {
          display: inline-block; font-size: 0.68rem; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--rt-gold); margin-bottom: 1rem;
        }
        .blg-featured__meta {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.78rem; color: var(--rt-text2); margin-bottom: 0.9rem;
        }
        .blg-featured__title {
          font-family: var(--font-heading);
          font-size: clamp(1.4rem, 2.5vw, 2rem);
          font-weight: 700; line-height: 1.25; letter-spacing: -0.02em;
          color: var(--rt-charcoal); margin: 0 0 0.9rem;
        }
        .blg-featured__excerpt {
          font-size: 0.95rem; color: var(--rt-text2);
          line-height: 1.75; margin: 0 0 1.5rem; flex: 1;
        }
        .blg-featured__link {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.88rem; font-weight: 700;
          color: #fff; background: var(--rt-gold);
          text-decoration: none; padding: 0.65rem 1.4rem;
          border-radius: 8px; width: fit-content;
          transition: background 0.18s, gap 0.18s;
        }
        .blg-featured__link:hover { background: #b08d55; gap: 0.75rem; }

        /* ── Post grid ── */
        .blg-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem; list-style: none; padding: 0; margin: 0 0 3rem;
        }
        .blg-card {
          display: flex; flex-direction: column;
          border: 1px solid var(--rt-border);
          border-radius: 14px; overflow: hidden;
          background: var(--rt-bg);
          transition: box-shadow 0.22s, transform 0.22s;
        }
        .blg-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.09); transform: translateY(-3px); }
        .blg-card__img-wrap {
          display: block; position: relative;
          aspect-ratio: 16/9; overflow: hidden;
          background: var(--rt-bg2); text-decoration: none;
        }
        .blg-card__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; display: block; }
        .blg-card:hover .blg-card__img { transform: scale(1.04); }
        .blg-card__cat {
          position: absolute; top: 0.75rem; left: 0.75rem;
          padding: 0.2rem 0.65rem; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; color: #fff;
          letter-spacing: 0.04em; text-transform: uppercase;
        }
        .blg-card__body {
          flex: 1; display: flex; flex-direction: column;
          padding: 1.25rem 1.4rem 1.5rem;
        }
        .blg-card__meta {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.74rem; color: var(--rt-text2); margin-bottom: 0.65rem;
        }
        .blg-card__title {
          font-family: var(--font-heading);
          font-size: 1.1rem; font-weight: 700;
          color: var(--rt-charcoal); line-height: 1.35;
          margin: 0 0 0.6rem;
        }
        .blg-card__title a {
          text-decoration: none; color: inherit;
          transition: color 0.15s;
        }
        .blg-card__title a:hover { color: var(--rt-gold); }
        .blg-card__excerpt {
          font-size: 0.84rem; color: var(--rt-text2);
          line-height: 1.65; margin: 0 0 1.1rem; flex: 1;
        }
        .blg-card__link {
          display: inline-flex; align-items: center; gap: 0.4rem;
          font-size: 0.8rem; font-weight: 600;
          color: var(--rt-gold); text-decoration: none;
          margin-top: auto; transition: gap 0.18s;
        }
        .blg-card__link:hover { gap: 0.65rem; }

        /* ── CTA ── */
        .blg-cta__inner {
          display: flex; align-items: center; justify-content: space-between;
          gap: 2rem; background: var(--rt-charcoal);
          border-radius: 16px; padding: 2.5rem 2.5rem;
          flex-wrap: wrap;
          background: linear-gradient(135deg, #0c0804 0%, #1a1208 100%);
          border: 1px solid rgba(195,162,104,0.15);
        }
        .blg-cta__text { flex: 1; }
        .blg-cta__eyebrow {
          display: block; font-size: 0.72rem; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--rt-gold); margin-bottom: 0.5rem;
        }
        .blg-cta__heading {
          font-family: var(--font-heading);
          font-size: clamp(1.3rem, 2.5vw, 1.9rem);
          font-weight: 700; color: #fff;
          margin: 0 0 0.5rem; letter-spacing: -0.02em;
        }
        .blg-cta__sub {
          font-size: 0.9rem; color: rgba(255,255,255,0.5);
          line-height: 1.65; margin: 0; max-width: 48ch;
        }
        .blg-cta__actions {
          display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .blg-hero__topics { display: none; }
          .blg-hero__inner { justify-content: flex-start; }
          .blg-featured { grid-template-columns: 1fr; }
          .blg-featured__img-wrap { min-height: 240px; }
          .blg-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .blg-hero__h1 { font-size: 2.1rem; }
          .blg-featured__body { padding: 1.5rem; }
          .blg-grid { grid-template-columns: 1fr; }
          .blg-cta__inner { padding: 1.75rem 1.5rem; }
        }
      `}</style>
    </>
  );
}
