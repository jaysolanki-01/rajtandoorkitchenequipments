'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { seo } from '../config/site';
import { BLOG_POSTS as STATIC_POSTS } from '../config/blogContent';
import { fetchPublishedPosts, type PublicBlogPost } from '../lib/supabase/db';

const CAT_COLORS: Record<string, string> = {
  'Tips & Care':   '#16a34a',
  'Buying Guide':  '#0369a1',
  'Maintenance':   '#d97706',
  'Education':     '#7c3aed',
  'Comparison':    '#be185d',
  'Business Tips': '#0f766e',
};

const STATIC: PublicBlogPost[] = STATIC_POSTS.map(p => ({
  id: p.slug, slug: p.slug, title: p.title, excerpt: p.excerpt,
  category: p.category, date: p.date, readTime: p.readTime,
  image: p.image, body: p.body,
}));

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  );
}

export function BlogPage() {
  const [posts, setPosts]       = useState<PublicBlogPost[]>(STATIC);
  const [active, setActive]     = useState('All');
  const [filterStuck, setStuck] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchPublishedPosts().then(data => { if (data.length > 0) setPosts(data); }).catch(() => {});
  }, []);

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

  const allCats     = ['All', ...Array.from(new Set(posts.map(p => p.category)))];
  const categories  = allCats.filter(c => c !== 'All');
  const visible     = active === 'All' ? posts : posts.filter(p => p.category === active);
  const [featured, ...rest] = visible;
  const catCount    = (cat: string) =>
    cat === 'All' ? posts.length : posts.filter(p => p.category === cat).length;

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
            <div className="blg-hero__glow blg-hero__glow--3" />
          </div>

          <div className="container blg-hero__inner">
            <div className="blg-hero__rule" aria-hidden="true" />
            <span className="blg-hero__kicker">Kitchen &amp; Tandoor Journal</span>
            <h1 className="blg-hero__h1">
              Expert <em>Insights</em>
            </h1>
            <p className="blg-hero__sub">
              Equipment care, buying guides, and commercial kitchen best
              practices — from Raj Tandoor, Ahmedabad.
            </p>
            {categories.length > 0 && (
              <div className="blg-hero__topics" aria-label="Browse topics">
                {categories.map(cat => (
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
            )}
          </div>

          <div className="blg-hero__stats">
            <div className="container blg-hero__stats-row">
              <div className="blg-hero__stat">
                <span className="blg-hero__stat-n">{posts.length}</span>
                <span className="blg-hero__stat-l">Articles</span>
              </div>
              <div className="blg-hero__stat-sep" aria-hidden="true" />
              <div className="blg-hero__stat">
                <span className="blg-hero__stat-n">{categories.length}</span>
                <span className="blg-hero__stat-l">Topics</span>
              </div>
              <div className="blg-hero__stat-sep" aria-hidden="true" />
              <div className="blg-hero__stat">
                <span className="blg-hero__stat-n">15+</span>
                <span className="blg-hero__stat-l">Years Experience</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Sticky filter ──────────────────────────────────── */}
        <div
          ref={filterRef}
          className={`blg-filter-wrap${filterStuck ? ' blg-filter-wrap--stuck' : ''}`}
        >
          <div className="container blg-filter" role="group" aria-label="Filter by category">
            {allCats.map(cat => (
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

          {/* ── Featured article (cinematic overlay) ──────── */}
          {featured && (
            <article className="blg-featured" aria-label="Featured article">
              <img src={featured.image} alt={featured.title} className="blg-featured__img" loading="eager" />
              <div className="blg-featured__overlay" aria-hidden="true" />
              <div className="blg-featured__header">
                <span className="blg-featured__badge">Featured</span>
                <span
                  className="blg-featured__cat"
                  style={{ background: CAT_COLORS[featured.category] ?? 'var(--rt-gold)' }}
                >
                  {featured.category}
                </span>
              </div>
              <div className="blg-featured__body">
                <div className="blg-featured__meta">
                  <span>{featured.date}</span>
                  <span className="blg-dot" aria-hidden="true" />
                  <span>{featured.readTime} read</span>
                </div>
                <h2 className="blg-featured__title">{featured.title}</h2>
                <p className="blg-featured__excerpt">{featured.excerpt}</p>
                <Link href={`/blog/${featured.slug}`} className="blg-featured__link">
                  Read Article <ArrowIcon />
                </Link>
              </div>
            </article>
          )}

          {/* ── More articles ──────────────────────────────── */}
          {rest.length > 0 && (
            <>
              <div className="blg-section-hd" aria-hidden="true">
                <span>More Articles</span>
              </div>
              <ul className="blg-grid" role="list">
                {rest.map(post => (
                  <li
                    key={post.slug}
                    className="blg-card"
                    style={{ '--cat-clr': CAT_COLORS[post.category] ?? 'var(--rt-gold)' } as React.CSSProperties}
                  >
                    <Link href={`/blog/${post.slug}`} className="blg-card__img-wrap" tabIndex={-1} aria-hidden="true">
                      <img src={post.image} alt="" className="blg-card__img" loading="lazy" />
                    </Link>
                    <div className="blg-card__body">
                      <span
                        className="blg-card__cat"
                        style={{ color: CAT_COLORS[post.category] ?? 'var(--rt-gold)' }}
                      >
                        {post.category}
                      </span>
                      <h2 className="blg-card__title">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>
                      <p className="blg-card__excerpt">{post.excerpt}</p>
                      <div className="blg-card__footer">
                        <span className="blg-card__date">{post.date}</span>
                        <Link href={`/blog/${post.slug}`} className="blg-card__link" aria-label={`Read: ${post.title}`}>
                          Read <ArrowIcon />
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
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
                <Link href="/contact" className="btn btn--outline" style={{ color: 'rgba(255,255,255,0.85)', borderColor: 'rgba(255,255,255,0.3)' }}>Talk to Us</Link>
              </div>
            </div>
          </div>

        </div>
      </main>

      <style>{`
        /* ── Hero ── */
        .blg-hero {
          position: relative; overflow: hidden;
          background: var(--rt-charcoal);
          margin-top: calc(-1 * (var(--header-h, 70px) + var(--ann-h, 40px)));
          padding-top: calc(var(--header-h, 70px) + var(--ann-h, 40px));
        }
        .blg-hero__bg { position: absolute; inset: 0; pointer-events: none; }
        .blg-hero__glow {
          position: absolute; border-radius: 50%;
          filter: blur(90px);
        }
        .blg-hero__glow--1 {
          width: 640px; height: 640px; top: -220px; right: -120px;
          background: radial-gradient(circle, rgba(195,162,104,0.22) 0%, transparent 70%);
        }
        .blg-hero__glow--2 {
          width: 400px; height: 400px; bottom: -80px; left: 5%;
          background: radial-gradient(circle, rgba(195,162,104,0.1) 0%, transparent 70%);
        }
        .blg-hero__glow--3 {
          width: 300px; height: 300px; top: 30%; left: 55%;
          background: radial-gradient(circle, rgba(195,162,104,0.07) 0%, transparent 70%);
        }

        .blg-hero__inner {
          position: relative;
          display: flex; flex-direction: column; align-items: center;
          text-align: center;
          padding-top: clamp(4.5rem, 8vw, 7rem);
          padding-bottom: clamp(3rem, 5vw, 4.5rem);
        }
        .blg-hero__rule {
          width: 48px; height: 1px;
          background: var(--rt-gold);
          margin-bottom: 1.5rem;
          flex-shrink: 0;
        }
        .blg-hero__kicker {
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.18em;
          text-transform: uppercase; color: var(--rt-gold);
          margin-bottom: 1.25rem;
        }
        .blg-hero__h1 {
          font-family: var(--font-heading);
          font-size: clamp(3rem, 7vw, 5.5rem);
          font-weight: 700; line-height: 1.05; letter-spacing: -0.03em;
          color: #fff; margin: 0 0 1.25rem;
        }
        .blg-hero__h1 em { font-style: italic; color: var(--rt-gold); }
        .blg-hero__sub {
          font-size: clamp(0.9rem, 1.4vw, 1rem);
          color: rgba(255,255,255,0.5);
          line-height: 1.8; max-width: 46ch; margin: 0 0 2.5rem;
        }
        .blg-hero__topics {
          display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center;
        }
        .blg-hero__topic {
          padding: 0.4rem 1.1rem; border-radius: 100px;
          font-size: 0.74rem; font-weight: 600; cursor: pointer;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,0.6);
          transition: all 0.18s; letter-spacing: 0.02em;
        }
        .blg-hero__topic:hover,
        .blg-hero__topic[aria-pressed="true"] {
          background: var(--cat-color, var(--rt-gold));
          border-color: var(--cat-color, var(--rt-gold));
          color: #fff;
        }

        /* Stats strip */
        .blg-hero__stats {
          position: relative;
          border-top: 1px solid rgba(255,255,255,0.07);
          padding: 1.5rem 0;
        }
        .blg-hero__stats-row {
          display: flex; align-items: center; justify-content: center;
        }
        .blg-hero__stat {
          display: flex; flex-direction: column; align-items: center;
          padding: 0 3rem;
        }
        .blg-hero__stat-sep {
          width: 1px; height: 30px;
          background: rgba(255,255,255,0.1);
          flex-shrink: 0;
        }
        .blg-hero__stat-n {
          font-family: var(--font-heading);
          font-size: 1.8rem; font-weight: 700;
          color: var(--rt-gold); line-height: 1; margin-bottom: 0.2rem;
        }
        .blg-hero__stat-l {
          font-size: 0.68rem; letter-spacing: 0.12em; text-transform: uppercase;
          color: rgba(255,255,255,0.35); font-weight: 500;
        }

        /* ── Filter bar ── */
        .blg-filter-wrap {
          position: sticky; top: var(--header-h, 64px); z-index: 50;
          background: var(--rt-bg);
          border-bottom: 1px solid transparent;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .blg-filter-wrap--stuck {
          border-bottom-color: var(--rt-border);
          box-shadow: 0 2px 16px rgba(0,0,0,0.06);
        }
        .blg-filter {
          display: flex; flex-wrap: nowrap; gap: 0.35rem;
          padding: 0.85rem 0;
          overflow-x: auto; scrollbar-width: none;
        }
        .blg-filter::-webkit-scrollbar { display: none; }
        .blg-filter__btn {
          display: inline-flex; align-items: center; gap: 0.45rem;
          padding: 0.4rem 1.1rem; border-radius: 100px;
          font-size: 0.78rem; font-weight: 500;
          border: 1px solid var(--rt-border);
          background: transparent; color: var(--rt-text2);
          cursor: pointer; transition: all 0.18s;
          white-space: nowrap; letter-spacing: 0.01em;
        }
        .blg-filter__btn:hover { border-color: var(--rt-charcoal); color: var(--rt-charcoal); }
        .blg-filter__btn--on {
          background: var(--rt-charcoal); border-color: var(--rt-charcoal);
          color: #fff; font-weight: 600;
        }
        .blg-filter__count {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 18px; height: 18px; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; padding: 0 4px;
          background: rgba(0,0,0,0.07); color: inherit;
        }
        .blg-filter__btn--on .blg-filter__count { background: rgba(255,255,255,0.15); }

        /* ── Body ── */
        .blg-body { padding: 3rem 0 5rem; }
        .blg-empty { text-align: center; color: var(--rt-text2); padding: 4rem 0; font-size: 0.95rem; }
        .blg-dot {
          display: inline-block; width: 3px; height: 3px;
          border-radius: 50%; background: currentColor; opacity: 0.4; vertical-align: middle;
        }

        /* ── Featured article (cinematic overlay) ── */
        .blg-featured {
          position: relative; overflow: hidden;
          border-radius: 20px;
          height: clamp(400px, 44vw, 560px);
          margin-bottom: 2.75rem;
          display: block;
        }
        .blg-featured__img {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          display: block;
        }
        .blg-featured:hover .blg-featured__img { transform: scale(1.04); }
        .blg-featured__overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            to top,
            rgba(2,1,3,0.97) 0%,
            rgba(2,1,3,0.75) 35%,
            rgba(2,1,3,0.25) 60%,
            transparent 100%
          );
        }
        .blg-featured__header {
          position: absolute; top: 1.5rem; left: 1.75rem;
          display: flex; align-items: center; gap: 0.5rem; z-index: 1;
        }
        .blg-featured__badge {
          padding: 0.3rem 0.9rem; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--rt-gold); border: 1px solid rgba(195,162,104,0.4);
          background: rgba(2,1,3,0.55); backdrop-filter: blur(6px);
        }
        .blg-featured__cat {
          padding: 0.3rem 0.9rem; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
          color: #fff;
        }
        .blg-featured__body {
          position: absolute; bottom: 0; left: 0; right: 0;
          z-index: 1; padding: 2.5rem 2.75rem 2.75rem;
        }
        .blg-featured__meta {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.78rem; color: rgba(255,255,255,0.45); margin-bottom: 0.85rem;
        }
        .blg-featured__title {
          font-family: var(--font-heading);
          font-size: clamp(1.6rem, 3vw, 2.4rem);
          font-weight: 700; line-height: 1.2; letter-spacing: -0.025em;
          color: #fff; margin: 0 0 0.9rem; max-width: 60ch;
        }
        .blg-featured__excerpt {
          font-size: 0.95rem; color: rgba(255,255,255,0.6);
          line-height: 1.72; margin: 0 0 1.5rem; max-width: 55ch;
        }
        .blg-featured__link {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.84rem; font-weight: 700;
          color: var(--rt-charcoal); background: var(--rt-gold);
          text-decoration: none; padding: 0.65rem 1.5rem;
          border-radius: 8px; transition: background 0.18s, gap 0.18s;
        }
        .blg-featured__link:hover { background: var(--rt-gold-h); gap: 0.75rem; }

        /* ── Section heading ── */
        .blg-section-hd {
          display: flex; align-items: center; gap: 1rem;
          font-size: 0.7rem; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase;
          color: var(--rt-text3); margin-bottom: 1.5rem;
        }
        .blg-section-hd::after {
          content: ''; flex: 1; height: 1px; background: var(--rt-border);
        }

        /* ── Post grid ── */
        .blg-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem; list-style: none; padding: 0; margin: 0 0 3.5rem;
        }
        .blg-card {
          display: flex; flex-direction: column;
          border-radius: 12px; overflow: hidden;
          background: var(--rt-bg);
          box-shadow: 0 1px 4px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04);
          transition: box-shadow 0.22s, transform 0.22s;
          border-top: 3px solid var(--cat-clr, var(--rt-gold));
        }
        .blg-card:hover {
          box-shadow: 0 6px 24px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.05);
          transform: translateY(-4px);
        }
        .blg-card__img-wrap {
          display: block; position: relative;
          aspect-ratio: 16/9; overflow: hidden;
          background: var(--rt-bg2); text-decoration: none;
        }
        .blg-card__img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.55s ease; display: block;
        }
        .blg-card:hover .blg-card__img { transform: scale(1.06); }
        .blg-card__body {
          flex: 1; display: flex; flex-direction: column;
          padding: 1.4rem 1.5rem 1.6rem;
        }
        .blg-card__cat {
          display: block;
          font-size: 0.67rem; font-weight: 700; letter-spacing: 0.11em;
          text-transform: uppercase; margin-bottom: 0.6rem;
        }
        .blg-card__title {
          font-family: var(--font-heading);
          font-size: 1.15rem; font-weight: 700;
          color: var(--rt-charcoal); line-height: 1.3;
          margin: 0 0 0.6rem;
        }
        .blg-card__title a {
          text-decoration: none; color: inherit; transition: color 0.15s;
        }
        .blg-card__title a:hover { color: var(--rt-gold); }
        .blg-card__excerpt {
          font-size: 0.84rem; color: var(--rt-text2);
          line-height: 1.65; margin: 0 0 1.25rem; flex: 1;
        }
        .blg-card__footer {
          display: flex; align-items: center; justify-content: space-between;
          margin-top: auto;
        }
        .blg-card__date { font-size: 0.74rem; color: var(--rt-text3); }
        .blg-card__link {
          display: inline-flex; align-items: center; gap: 0.35rem;
          font-size: 0.78rem; font-weight: 700;
          color: var(--rt-gold); text-decoration: none; transition: gap 0.18s;
        }
        .blg-card__link:hover { gap: 0.6rem; }

        /* ── CTA ── */
        .blg-cta__inner {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between;
          gap: 2.5rem; flex-wrap: wrap;
          background: linear-gradient(135deg, #0c0804 0%, #1a1208 50%, #0f0a05 100%);
          border: 1px solid rgba(195,162,104,0.1);
          border-radius: 20px; padding: 3rem;
        }
        .blg-cta__inner::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(195,162,104,0.5), transparent);
        }
        .blg-cta__text { flex: 1; }
        .blg-cta__eyebrow {
          display: block; font-size: 0.7rem; font-weight: 700;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--rt-gold); margin-bottom: 0.6rem;
        }
        .blg-cta__heading {
          font-family: var(--font-heading);
          font-size: clamp(1.4rem, 2.5vw, 2.1rem);
          font-weight: 700; color: #fff; margin: 0 0 0.6rem; letter-spacing: -0.02em;
        }
        .blg-cta__sub {
          font-size: 0.9rem; color: rgba(255,255,255,0.45);
          line-height: 1.7; margin: 0; max-width: 50ch;
        }
        .blg-cta__actions {
          display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .blg-featured { height: clamp(360px, 50vw, 460px); }
          .blg-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .blg-hero__stat { padding: 0 2rem; }
          .blg-featured { height: clamp(320px, 60vw, 420px); }
          .blg-featured__excerpt { display: none; }
          .blg-featured__body { padding: 1.75rem 2rem 2rem; }
        }
        @media (max-width: 640px) {
          .blg-hero__h1 { font-size: 2.6rem; }
          .blg-hero__stat { padding: 0 1.25rem; }
          .blg-featured__body { padding: 1.5rem 1.5rem 1.75rem; }
          .blg-grid { grid-template-columns: 1fr; }
          .blg-cta__inner { padding: 2rem 1.5rem; }
        }
        @media (max-width: 440px) {
          .blg-hero__stats-row { gap: 0; }
          .blg-hero__stat { padding: 0 0.9rem; }
          .blg-hero__stat-sep { height: 24px; }
        }
      `}</style>
    </>
  );
}
