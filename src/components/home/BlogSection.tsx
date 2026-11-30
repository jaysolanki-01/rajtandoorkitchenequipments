'use client';
import Link from 'next/link';
import { BLOG_POSTS } from '../../config/blog';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function BlogSection() {
  const posts = BLOG_POSTS.slice(0, 3);

  return (
    <section className="blog-sec" aria-labelledby="blog-heading">
      <div className="container">

        <div className="blog-sec__head">
          <div className="blog-sec__head-left">
            <span className="eyebrow">From Our Kitchen</span>
            <h2 id="blog-heading" className="section-title">Tips, Guides &amp; News</h2>
            <p className="section-subtitle">Expert advice on tandoors, commercial kitchens, and equipment — straight from Ahmedabad.</p>
          </div>
          <Link href="/blog" className="blog-sec__viewall">
            View All Articles
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>

        <div className="blog-sec__grid">
          {posts.map((post, i) => (
            <article key={post.slug} className={`blog-card${i === 0 ? ' blog-card--featured' : ''}`}>
              <Link href={`/blog/${post.slug}`} className="blog-card__img-wrap" tabIndex={-1} aria-hidden="true">
                <div className="blog-card__img-bg">
                  <span className="blog-card__cat-pill">{post.category}</span>
                </div>
              </Link>
              <div className="blog-card__body">
                <div className="blog-card__meta">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span className="blog-card__dot" aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="blog-card__title">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="blog-card__excerpt">{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`} className="blog-card__read">
                  Read Article
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}
