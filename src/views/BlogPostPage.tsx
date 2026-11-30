'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BLOG_POSTS, getPostBySlug } from '../config/blogContent';
import { fetchPostBySlug, fetchPublishedPosts, type PublicBlogPost } from '../lib/supabase/db';

const CAT_COLORS: Record<string, string> = {
  'Tips & Care':   '#16a34a',
  'Buying Guide':  '#0369a1',
  'Maintenance':   '#d97706',
  'Education':     '#7c3aed',
  'Comparison':    '#be185d',
  'Business Tips': '#0f766e',
};

function staticToPublic(p: ReturnType<typeof getPostBySlug>): PublicBlogPost | null {
  if (!p) return null;
  return { id: p.slug, slug: p.slug, title: p.title, excerpt: p.excerpt, category: p.category, date: p.date, readTime: p.readTime, image: p.image, body: p.body };
}

function BackIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5M12 19l-7-7 7-7"/>
    </svg>
  );
}

export function BlogPostPage({ slug }: { slug: string }) {
  const [post, setPost] = useState<PublicBlogPost | null>(() => staticToPublic(getPostBySlug(slug)));
  const [allPosts, setAllPosts] = useState<PublicBlogPost[]>(
    BLOG_POSTS.map(p => ({ id: p.slug, slug: p.slug, title: p.title, excerpt: p.excerpt, category: p.category, date: p.date, readTime: p.readTime, image: p.image, body: p.body }))
  );
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetchPostBySlug(slug).then(p => { if (p) setPost(p); }).catch(() => {});
    fetchPublishedPosts().then(all => { if (all.length > 0) setAllPosts(all); }).catch(() => {});
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const scrolled = el.scrollTop || document.body.scrollTop;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!post) {
    return (
      <main id="main" tabIndex={-1} className="page-main">
        <div className="container" style={{ maxWidth: 740, paddingTop: '4rem', paddingBottom: '4rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Article not found</h1>
          <Link href="/blog" style={{ color: 'var(--rt-gold)', fontWeight: 600 }}>← Back to Blog</Link>
        </div>
      </main>
    );
  }

  const related = allPosts.filter(p => p.slug !== post.slug && p.category === post.category).slice(0, 2);
  const others  = related.length < 2
    ? [...related, ...allPosts.filter(p => p.slug !== post.slug && p.category !== post.category)].slice(0, 2)
    : related;

  return (
    <>
      <title>{`${post.title} | Raj Tandoor Blog`}</title>
      <meta name="description" content={post.excerpt} />
      <link rel="canonical" href={`https://rajtandoorkitchenequipments.vercel.app/blog/${post.slug}`} />

      {/* Reading progress bar */}
      <div className="bpa-progress" style={{ width: `${progress}%` }} aria-hidden="true" />

      <main id="main" tabIndex={-1} className="page-main">

        {/* Breadcrumb */}
        <nav className="breadcrumb container" aria-label="Breadcrumb">
          <ol role="list">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li aria-current="page">{post.category}</li>
          </ol>
        </nav>

        {/* Cinematic hero */}
        <section className="bpa-hero" aria-label={post.title}>
          <img src={post.image} alt="" className="bpa-hero__img" loading="eager" aria-hidden="true" />
          <div className="bpa-hero__overlay" aria-hidden="true" />
          <div className="container bpa-hero__body">
            <span
              className="bpa-hero__cat"
              style={{ background: CAT_COLORS[post.category] ?? 'var(--rt-gold)' }}
            >
              {post.category}
            </span>
            <h1 className="bpa-hero__title">{post.title}</h1>
            <div className="bpa-hero__meta">
              <span>{post.date}</span>
              <span className="bpa-dot" aria-hidden="true" />
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              <span>{post.readTime} read</span>
            </div>
          </div>
        </section>

        {/* Article + sidebar */}
        <div className="container bpa-layout">

          <article className="bpa-article" aria-label={post.title}>

            {/* Lead paragraph */}
            {post.excerpt && (
              <p className="bpa-lead">{post.excerpt}</p>
            )}

            {/* Body blocks */}
            {post.body.map((block, i) => {
              switch (block.type) {
                case 'h2':
                  return <h2 key={i} className="bpa-h2">{block.text}</h2>;
                case 'h3':
                  return <h3 key={i} className="bpa-h3">{block.text}</h3>;
                case 'p':
                  return <p key={i} className="bpa-p">{block.text}</p>;
                case 'ul':
                  return (
                    <ul key={i} className="bpa-list">
                      {block.items?.map((it, j) => <li key={j}>{it}</li>)}
                    </ul>
                  );
                case 'ol':
                  return (
                    <ol key={i} className="bpa-list bpa-list--ol">
                      {block.items?.map((it, j) => <li key={j}>{it}</li>)}
                    </ol>
                  );
                case 'tip':
                  return (
                    <div key={i} className="bpa-tip" role="note">
                      <svg className="bpa-tip__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
                      </svg>
                      <p>{block.text}</p>
                    </div>
                  );
                default:
                  return null;
              }
            })}

            {/* Footer */}
            <div className="bpa-footer">
              <Link href="/blog" className="bpa-back">
                <BackIcon /> All Articles
              </Link>
              <div className="bpa-share" aria-label="Share">
                <span className="bpa-share__label">Share</span>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(post.title + ' - https://rajtandoorkitchenequipments.vercel.app/blog/' + post.slug)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="bpa-share__btn" aria-label="Share on WhatsApp"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
                </a>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="bpa-sidebar" aria-label="Sidebar">

            <div className="bpa-sidebar__cta">
              <div className="bpa-sidebar__cta-rule" aria-hidden="true" />
              <p className="bpa-sidebar__cta-title">Need expert advice?</p>
              <p className="bpa-sidebar__cta-sub">Talk to our team about the right equipment for your kitchen — no commitment required.</p>
              <Link href="/contact?type=quote" className="btn btn--gold" style={{ width: '100%', justifyContent: 'center', marginBottom: '0.6rem' }}>Request a Quote</Link>
              <a href="tel:+919687860303" className="btn btn--outline" style={{ width: '100%', justifyContent: 'center' }}>Call Us Now</a>
            </div>

            {others.length > 0 && (
              <div className="bpa-sidebar__related">
                <p className="bpa-sidebar__related-title">Related Articles</p>
                {others.map(p => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="bpa-rel-card">
                    <img src={p.image} alt={p.title} className="bpa-rel-card__img" loading="lazy" />
                    <div className="bpa-rel-card__body">
                      <span className="bpa-rel-card__cat" style={{ color: CAT_COLORS[p.category] ?? 'var(--rt-gold)' }}>
                        {p.category}
                      </span>
                      <p className="bpa-rel-card__title">{p.title}</p>
                      <span className="bpa-rel-card__time">{p.readTime} read</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

          </aside>
        </div>
      </main>

      <style>{`
        /* ── Progress bar ── */
        .bpa-progress {
          position: fixed; top: 0; left: 0; z-index: 200;
          height: 2px; background: var(--rt-gold);
          transition: width 0.12s linear;
          pointer-events: none;
        }

        /* ── Hero ── */
        .bpa-hero {
          position: relative; overflow: hidden;
          height: clamp(400px, 48vw, 580px);
        }
        .bpa-hero__img {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover; display: block;
        }
        .bpa-hero__overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            to top,
            rgba(2,1,3,0.97) 0%,
            rgba(2,1,3,0.72) 40%,
            rgba(2,1,3,0.2) 65%,
            transparent 100%
          );
        }
        .bpa-hero__body {
          position: absolute; bottom: 0; left: 0; right: 0;
          padding-bottom: clamp(2rem, 4vw, 3rem);
        }
        .bpa-hero__cat {
          display: inline-block;
          padding: 0.3rem 0.9rem; border-radius: 100px;
          font-size: 0.65rem; font-weight: 700; color: #fff;
          letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 1rem;
        }
        .bpa-hero__title {
          font-family: var(--font-heading);
          font-size: clamp(1.9rem, 4.5vw, 3.2rem);
          font-weight: 700; line-height: 1.15; letter-spacing: -0.025em;
          color: #fff; margin: 0 0 1rem; max-width: 70ch;
        }
        .bpa-hero__meta {
          display: flex; align-items: center; gap: 0.45rem;
          font-size: 0.82rem; color: rgba(255,255,255,0.45);
        }
        .bpa-dot {
          display: inline-block; width: 3px; height: 3px;
          border-radius: 50%; background: currentColor; opacity: 0.5; vertical-align: middle;
        }

        /* ── Layout ── */
        .bpa-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 300px;
          gap: 3.5rem; padding-top: 3rem; padding-bottom: 5rem;
          align-items: start;
        }

        /* ── Article ── */
        .bpa-lead {
          font-family: var(--font-heading);
          font-size: clamp(1.05rem, 1.8vw, 1.2rem);
          font-style: italic; color: var(--rt-text2);
          line-height: 1.8; margin: 0 0 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid var(--rt-border);
        }
        .bpa-h2 {
          font-family: var(--font-heading);
          font-size: clamp(1.3rem, 2.5vw, 1.75rem);
          font-weight: 700; letter-spacing: -0.02em;
          color: var(--rt-charcoal);
          margin: 2.75rem 0 0.8rem; line-height: 1.25;
        }
        .bpa-h3 {
          font-family: var(--font-heading);
          font-size: 1.2rem; font-weight: 700;
          color: var(--rt-charcoal); margin: 2rem 0 0.6rem;
        }
        .bpa-p {
          font-size: 1.025rem; color: #2d2d2d;
          line-height: 1.85; margin: 0 0 1.4rem;
        }
        .bpa-list {
          margin: 0 0 1.4rem 1.5rem; padding: 0;
          display: flex; flex-direction: column; gap: 0.6rem;
        }
        .bpa-list li {
          font-size: 1rem; color: #2d2d2d; line-height: 1.75;
        }
        .bpa-list--ol { list-style-type: decimal; }
        .bpa-tip {
          display: flex; align-items: flex-start; gap: 0.9rem;
          background: rgba(195,162,104,0.07);
          border-left: 3px solid var(--rt-gold);
          border-radius: 0 12px 12px 0;
          padding: 1.1rem 1.4rem; margin: 1.75rem 0;
        }
        .bpa-tip__icon { flex-shrink: 0; color: var(--rt-gold); margin-top: 2px; }
        .bpa-tip p { margin: 0; font-size: 0.95rem; color: #444; line-height: 1.78; }

        .bpa-footer {
          display: flex; align-items: center; justify-content: space-between;
          border-top: 1px solid var(--rt-border);
          margin-top: 3rem; padding-top: 1.75rem;
          flex-wrap: wrap; gap: 1rem;
        }
        .bpa-back {
          display: inline-flex; align-items: center; gap: 0.4rem;
          font-size: 0.84rem; font-weight: 600; color: var(--rt-text2);
          text-decoration: none; transition: color 0.15s;
        }
        .bpa-back:hover { color: var(--rt-gold); }
        .bpa-share { display: flex; align-items: center; gap: 0.65rem; }
        .bpa-share__label { font-size: 0.78rem; color: var(--rt-text2); }
        .bpa-share__btn {
          display: flex; align-items: center; justify-content: center;
          width: 34px; height: 34px; border-radius: 50%;
          background: #25d366; color: #fff;
          transition: transform 0.18s, background 0.18s;
        }
        .bpa-share__btn:hover { background: #20b858; transform: scale(1.08); }

        /* ── Sidebar ── */
        .bpa-sidebar {
          position: sticky;
          top: calc(var(--header-h, 64px) + 1.5rem);
          display: flex; flex-direction: column; gap: 1.25rem;
        }
        .bpa-sidebar__cta {
          position: relative; overflow: hidden;
          background: linear-gradient(145deg, #0c0804 0%, #1a1208 100%);
          border: 1px solid rgba(195,162,104,0.1);
          border-radius: 16px; padding: 1.6rem;
        }
        .bpa-sidebar__cta-rule {
          position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(195,162,104,0.5), transparent);
        }
        .bpa-sidebar__cta-title {
          font-family: var(--font-heading);
          font-size: 1.2rem; font-weight: 700; color: #fff;
          margin: 0 0 0.5rem;
        }
        .bpa-sidebar__cta-sub {
          font-size: 0.83rem; color: rgba(255,255,255,0.45);
          line-height: 1.65; margin: 0 0 1.25rem;
        }
        .bpa-sidebar__cta .btn--outline {
          color: rgba(255,255,255,0.75);
          border-color: rgba(255,255,255,0.2);
        }
        .bpa-sidebar__cta .btn--outline:hover {
          color: #fff;
          border-color: rgba(255,255,255,0.45);
          background: rgba(255,255,255,0.06);
        }
        .bpa-sidebar__related {
          background: var(--rt-bg);
          border: 1px solid var(--rt-border);
          border-radius: 16px; padding: 1.4rem;
        }
        .bpa-sidebar__related-title {
          font-size: 0.68rem; font-weight: 700; letter-spacing: 0.13em;
          text-transform: uppercase; color: var(--rt-text3);
          margin: 0 0 1.1rem;
        }
        .bpa-rel-card {
          display: flex; gap: 0.9rem; padding: 0.85rem 0;
          border-top: 1px solid var(--rt-border); text-decoration: none;
          transition: opacity 0.15s;
        }
        .bpa-rel-card:first-of-type { border-top: none; padding-top: 0; }
        .bpa-rel-card:hover { opacity: 0.75; }
        .bpa-rel-card__img {
          width: 72px; height: 60px; object-fit: cover;
          border-radius: 8px; flex-shrink: 0;
        }
        .bpa-rel-card__body { display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
        .bpa-rel-card__cat { font-size: 0.63rem; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; }
        .bpa-rel-card__title {
          font-size: 0.82rem; font-weight: 600; color: var(--rt-charcoal);
          line-height: 1.4; margin: 0;
          display: -webkit-box; -webkit-line-clamp: 2;
          -webkit-box-orient: vertical; overflow: hidden;
        }
        .bpa-rel-card__time { font-size: 0.7rem; color: var(--rt-text3); }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .bpa-layout { grid-template-columns: 1fr; gap: 2.5rem; }
          .bpa-sidebar { position: static; }
        }
        @media (max-width: 640px) {
          .bpa-hero { height: clamp(320px, 60vw, 440px); }
          .bpa-hero__title { font-size: 1.75rem; }
          .bpa-layout { padding-top: 2rem; padding-bottom: 3.5rem; }
        }
      `}</style>
    </>
  );
}
