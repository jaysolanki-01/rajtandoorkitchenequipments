'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { seo, brand } from '../config/site';

/* ── 3D tilt card ────────────────────────────────────────────────────────── */
function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateZ(12px) scale(1.025)`;
    el.style.transition = 'transform 0.08s linear';
  };
  const handleLeave = () => {
    if (ref.current) { ref.current.style.transform = ''; ref.current.style.transition = 'transform 0.45s cubic-bezier(0.22,0.61,0.36,1)'; }
  };
  return <div ref={ref} className={className} onMouseMove={handleMove} onMouseLeave={handleLeave}>{children}</div>;
}

/* ── Rising ember / spark canvas ─────────────────────────────────────────── */
function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    type Particle = { x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number; maxLife: number; hue: number };
    const particles: Particle[] = [];

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const spawn = () => {
      const maxLife = 80 + Math.random() * 100;
      particles.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 8,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(0.6 + Math.random() * 1.8),
        size: 1 + Math.random() * 2.5,
        alpha: 0,
        life: 0,
        maxLife,
        hue: 35 + Math.random() * 25,
      });
    };

    let frame = 0;
    let raf: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (frame % 2 === 0 && particles.length < 90) spawn();
      frame++;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(p.life * 0.08) * 0.4;
        p.y += p.vy;
        p.vy *= 0.998;
        p.life++;
        const prog = p.life / p.maxLife;
        p.alpha = prog < 0.15 ? prog / 0.15 : 1 - (prog - 0.15) / 0.85;

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.75;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
        g.addColorStop(0, `hsl(${p.hue},100%,80%)`);
        g.addColorStop(0.5, `hsl(${p.hue - 10},85%,55%)`);
        g.addColorStop(1, `hsla(${p.hue},70%,40%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.life >= p.maxLife) particles.splice(i, 1);
      }
      raf = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={canvasRef} className="ab-hero__canvas" aria-hidden="true" />;
}

/* ── Word-split animated headline ────────────────────────────────────────── */
function HeroTitle() {
  const line1 = ['Built', 'in'];
  const line2 = ['Delivered', 'to', 'the'];
  return (
    <h1 className="ab-hero__title" aria-label="Built in Gujarat, Delivered to the World.">
      <span className="ab-hero__title-line">
        {line1.map((w, i) => (
          <span key={w} className="ab-hero__word" style={{ '--wi': i } as React.CSSProperties}>{w}</span>
        ))}
        <span className="ab-hero__word ab-hero__word--gold" style={{ '--wi': 2 } as React.CSSProperties}>Gujarat</span>
        <span className="ab-hero__word" style={{ '--wi': 3 } as React.CSSProperties}>,</span>
      </span>
      <span className="ab-hero__title-line">
        {line2.map((w, i) => (
          <span key={w} className="ab-hero__word" style={{ '--wi': i + 4 } as React.CSSProperties}>{w}</span>
        ))}
        <span className="ab-hero__word ab-hero__word--gold" style={{ '--wi': 7 } as React.CSSProperties}>World</span>
        <span className="ab-hero__word" style={{ '--wi': 8 } as React.CSSProperties}>.</span>
      </span>
    </h1>
  );
}

/* ── Founder photo avatar ────────────────────────────────────────────────── */
function FounderAvatar() {
  return (
    <div className="ab-founder__avatar">
      <img
        src="/images/zuber-mansuri-founder.png"
        alt="Zuber Mansuri, Founder of Raj Tandoor & Kitchen Equipment"
        className="ab-founder__avatar-img"
        width={220}
        height={280}
        loading="lazy"
      />
    </div>
  );
}

/* ── Scroll-reveal hook ─────────────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ── Animated counter ───────────────────────────────────────────────────── */
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const { ref, visible } = useInView(0.5);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const duration = 1600;
    const step = 16;
    const inc = to / (duration / step);
    const timer = setInterval(() => {
      start += inc;
      if (start >= to) { setVal(to); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, step);
    return () => clearInterval(timer);
  }, [visible, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ── Section wrapper with reveal ────────────────────────────────────────── */
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useInView();
  return (
    <div ref={ref} className={`ab-reveal${visible ? ' ab-reveal--in' : ''} ${className}`} style={{ '--ab-delay': `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
export function AboutPage() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  }, []);

  return (
    <>
      <title>{`About Us | ${seo.title}`}</title>
      <meta name="description" content="Learn about Raj Tandoor & Kitchen Equipment, suppliers of stainless-steel tandoors and professional kitchen equipment for commercial kitchens." />
      <link rel="canonical" href={`${seo.siteUrl}/about`} />

      <main id="main" tabIndex={-1} className="ab-page">

        {/* ── 1. HERO ─────────────────────────────────────────────────── */}
        <section ref={heroRef} className="ab-hero" aria-label="About us hero" onMouseMove={handleMouseMove}>
          {/* Layers */}
          <EmberCanvas />
          <div className="ab-hero__bg" aria-hidden="true">
            <div
              className="ab-hero__bg-glow"
              style={{ transform: `translate(${mouse.x * -30}px, ${mouse.y * -20}px)` }}
            />
            <div
              className="ab-hero__bg-grid"
              style={{ transform: `translate(${mouse.x * -18}px, ${mouse.y * -12}px)` }}
            />
          </div>

          <div className="ab-hero__inner container">
            {/* Badge */}
            <div className="ab-hero__badge">
              <span className="ab-hero__badge-ring" aria-hidden="true" />
              <span className="ab-hero__badge-dot" />
              Raj Tandoor &amp; Kitchen Equipment · Est. 2021
            </div>

            {/* Animated title */}
            <HeroTitle />

            {/* Subtitle with reveal */}
            <p className="ab-hero__sub">
              <strong>Raj Tandoor &amp; Kitchen Equipment</strong> — Ahmedabad's leading commercial tandoor manufacturer, supplying restaurants, hotels, and catering businesses across India since 2021.
            </p>

            {/* CTAs with glow */}
            <div className="ab-hero__actions">
              <Link href="/shop" className="btn btn--gold btn--lg ab-hero__btn-primary ab-hero__btn-glow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                Explore Products
              </Link>
              <Link href="/contact" className="btn btn--outline ab-hero__btn-secondary">Get in Touch</Link>
            </div>
          </div>
          {/* Stats bar */}
          <div className="ab-stats-bar">
            <div className="container">
              <div className="ab-stats-bar__grid">
                <div className="ab-stats-bar__item">
                  <strong className="ab-stats-bar__num"><Counter to={600} suffix="+" /></strong>
                  <span className="ab-stats-bar__label">Restaurants Served</span>
                </div>
                <div className="ab-stats-bar__divider" aria-hidden="true" />
                <div className="ab-stats-bar__item">
                  <strong className="ab-stats-bar__num"><Counter to={20} suffix="+" /></strong>
                  <span className="ab-stats-bar__label">Product Variants</span>
                </div>
                <div className="ab-stats-bar__divider" aria-hidden="true" />
                <div className="ab-stats-bar__item">
                  <strong className="ab-stats-bar__num">Since 2021</strong>
                  <span className="ab-stats-bar__label">Ahmedabad, Gujarat</span>
                </div>
                <div className="ab-stats-bar__divider" aria-hidden="true" />
                <div className="ab-stats-bar__item">
                  <strong className="ab-stats-bar__num">Pan-India</strong>
                  <span className="ab-stats-bar__label">Delivery &amp; Installation</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. OUR STORY ─────────────────────────────────────────────── */}
        <section className="ab-story" aria-labelledby="story-h2">
          <div className="container ab-story__inner">
            <Reveal className="ab-story__text">
              <span className="ab-label">Our Story · Est. 2021</span>
              <h2 id="story-h2" className="ab-h2">Where Tradition Meets<br />Commercial Excellence</h2>
              <p className="ab-story__para">
                <strong>Raj Tandoor &amp; Kitchen Equipment</strong> was founded in 2021 in Ahmedabad, Gujarat,
                with a simple conviction: commercial kitchens deserve equipment built for the relentless pace
                of professional cooking. We set out to manufacture tandoors and kitchen equipment that marry
                centuries-old clay-fired techniques with the durability demanded by modern food-service operations.
              </p>
              <p className="ab-story__para">
                From our manufacturing base in Ahmedabad, Raj Tandoor stainless-steel tandoors and commercial kitchen
                equipment now serve restaurants, hotels, dhabas, and catering businesses right across India — trusted
                for consistent performance, hygienic construction, and low-maintenance operation.
              </p>
              <div className="ab-story__highlights">
                <div className="ab-story__hl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  Clay-lined chamber for authentic results
                </div>
                <div className="ab-story__hl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  Stainless-steel outer shell for hygiene &amp; longevity
                </div>
                <div className="ab-story__hl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  Built for the rigours of commercial kitchens
                </div>
                <div className="ab-story__hl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  Pan-India delivery for all order sizes
                </div>
              </div>
            </Reveal>
            <Reveal delay={120} className="ab-story__visual">
              <div className="ab-story__img-wrap">
                <img src="/images/raj-tandoor-product.webp" alt="Raj Tandoor stainless steel commercial tandoor" className="ab-story__img" width={560} height={560} loading="lazy" />
                <div className="ab-story__img-badge">
                  <span>🔥</span>
                  <span>Commercial<br />Grade</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 3. FOUNDER PROFILE ───────────────────────────────────────── */}
        <section className="ab-founder" aria-labelledby="founder-h2">
          <div className="container">
            <Reveal>
              <span className="ab-label">The Person Behind the Brand</span>
              <h2 id="founder-h2" className="ab-h2">Meet the Founder</h2>
            </Reveal>
            <Reveal delay={80}>
              <div className="ab-founder__card">
                <div className="ab-founder__card-left">
                  <FounderAvatar />
                  <div className="ab-founder__id">
                    <h3 className="ab-founder__name">Zuber Mansuri</h3>
                    <p className="ab-founder__role">Founder &amp; Director</p>
                    <p className="ab-founder__company">Raj Tandoor &amp; Kitchen Equipment</p>
                    <div className="ab-founder__meta">
                      <span className="ab-founder__meta-tag">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        Ahmedabad, Gujarat
                      </span>
                      <span className="ab-founder__meta-tag">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        Founded 2021
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ab-founder__card-right">
                  <blockquote className="ab-founder__quote">
                    <svg className="ab-founder__quote-mark" width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
                    <p>
                      I started Raj Tandoor because I saw commercial kitchens settling for equipment
                      that wasn't built for them. Every dhaba owner, every hotel chef, every caterer
                      deserves a tandoor that works as hard as they do — built to last, built to perform,
                      built right here in Gujarat.
                    </p>
                    <footer>— Zuber Mansuri, Founder</footer>
                  </blockquote>
                  <div className="ab-founder__pillars">
                    <div className="ab-founder__pillar">
                      <strong>Vision</strong>
                      <p>Make Raj Tandoor &amp; Kitchen Equipment the most trusted name in commercial kitchen equipment across India.</p>
                    </div>
                    <div className="ab-founder__pillar">
                      <strong>Approach</strong>
                      <p>Every product is sourced, tested, and backed personally — no compromise on build quality or after-sales support.</p>
                    </div>
                    <div className="ab-founder__pillar">
                      <strong>Reach</strong>
                      <p>From a base in Ahmedabad, Raj Tandoor now serves 600+ commercial kitchens pan-India, with direct consultation on every order.</p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 5. WHAT WE OFFER ─────────────────────────────────────────── */}
        <section className="ab-offer" aria-labelledby="offer-h2">
          <div className="container">
            <Reveal>
              <span className="ab-label">What We Offer</span>
              <h2 id="offer-h2" className="ab-h2 ab-h2--center">Products Built for Professionals</h2>
              <p className="ab-offer__intro">
                Every product in our range is designed from the ground up for commercial use,
                not scaled-up home appliances, but purpose-built professional equipment.
              </p>
            </Reveal>
            <div className="ab-offer__grid">
              {[
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2z"/>
                      <path d="M12 6v6l4 2"/>
                    </svg>
                  ),
                  title: 'Tandoors',
                  desc: 'Stainless-steel cylindrical tandoors with clay-lined chambers. Available in multiple sizes for restaurants, hotels, and catering operations.',
                  link: '/tandoors',
                  color: '#c3a268',
                },
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="7" width="20" height="14" rx="2"/>
                      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                      <line x1="12" y1="12" x2="12" y2="16"/>
                      <line x1="10" y1="14" x2="14" y2="14"/>
                    </svg>
                  ),
                  title: 'Kitchen Equipment',
                  desc: 'Professional commercial kitchen equipment for high-volume food service. Contact us to discuss specifications and availability.',
                  link: '/kitchen-equipment',
                  color: '#374b7f',
                },
                {
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
                    </svg>
                  ),
                  title: 'Accessories',
                  desc: 'Skewers, maintenance tools, and essential accessories for professional tandoor operation and upkeep.',
                  link: '/shop?category=accessories',
                  color: '#56c4d5',
                },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 100}>
                  <Link href={item.link} className="ab-offer__card">
                    <div className="ab-offer__card-icon" style={{ '--ab-icon-color': item.color } as React.CSSProperties}>
                      {item.icon}
                    </div>
                    <h3 className="ab-offer__card-title">{item.title}</h3>
                    <p className="ab-offer__card-desc">{item.desc}</p>
                    <span className="ab-offer__card-link">
                      Explore {item.title}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. WHY CHOOSE US ─────────────────────────────────────────── */}
        <section className="ab-why" aria-labelledby="why-h2">
          <div className="ab-why__bg-pattern" aria-hidden="true" />
          <div className="container">
            <Reveal>
              <div className="ab-why__header">
                <span className="ab-label ab-label--gold">Why Choose Us</span>
                <h2 id="why-h2" className="ab-h2 ab-h2--center ab-h2--light">The Raj Tandoor Difference</h2>
                <p className="ab-why__intro">
                  Six reasons commercial kitchens across India trust us for their tandoor and equipment needs.
                </p>
              </div>
            </Reveal>
            <div className="ab-why__grid">
              {([
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="28" width="36" height="14" rx="3"/><rect x="14" y="18" width="20" height="12" rx="2"/><rect x="20" y="10" width="8" height="10" rx="1.5"/><line x1="12" y1="42" x2="12" y2="38"/><line x1="36" y1="42" x2="36" y2="38"/></svg>,
                  title: 'Commercial-Grade Build',
                  desc: 'Every product is engineered for daily commercial kitchen use, not scaled-up domestic adaptations.',
                  tag: 'Pro-grade',
                },
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 4l14 6v12c0 9-7 16-14 18C17 38 10 31 10 22V10l14-6z"/><polyline points="17 24 22 29 31 20"/></svg>,
                  title: 'Hygienic Stainless Steel',
                  desc: 'Food-safe stainless-steel exteriors are easy to clean, corrosion-resistant, and health-code compliant.',
                  tag: 'Hygienic',
                },
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M24 6C18 16 14 20 14 28a10 10 0 0 0 20 0c0-5-2-10-10-22z"/><path d="M20 34c-1-3 1-6 4-9-2 5 0 8 2 9"/></svg>,
                  title: 'Authentic Clay Chamber',
                  desc: 'Traditional clay lining delivers genuine tandoor flavour and heat retention chefs depend on.',
                  tag: 'Authentic',
                },
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="24" width="12" height="16" rx="2"/><rect x="18" y="16" width="12" height="24" rx="2"/><rect x="28" y="8" width="12" height="32" rx="2"/><line x1="6" y1="40" x2="42" y2="40"/></svg>,
                  title: 'Multiple Size Options',
                  desc: 'From countertop models to large floor tandoors, the right size for every kitchen and volume.',
                  tag: 'Flexible',
                },
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="18" width="28" height="20" rx="3"/><path d="M30 24h8l6 8v6h-4"/><circle cx="10" cy="40" r="4"/><circle cx="36" cy="40" r="4"/><path d="M2 28h28"/></svg>,
                  title: 'Pan-India Delivery',
                  desc: 'We deliver across India. Contact us to discuss delivery timelines and logistics for your location.',
                  tag: 'Nationwide',
                },
                {
                  svg: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="24" cy="16" r="8"/><path d="M8 44c0-8.8 7.2-16 16-16s16 7.2 16 16"/><path d="M32 10c3 1.5 5 4.5 5 8"/><path d="M11 10c-3 1.5-5 4.5-5 8"/></svg>,
                  title: 'Expert Consultation',
                  desc: 'Our team works with you on requirements, recommending the right configuration and specifications.',
                  tag: 'Support',
                },
              ] as { svg: React.ReactNode; title: string; desc: string; tag: string }[]).map((item, i) => (
                <Reveal key={item.title} delay={i * 90} className="ab-why__card-wrap">
                  <TiltCard className="ab-why__card">
                    <div className="ab-why__card-top">
                      <div className="ab-why__icon-ring" aria-hidden="true">
                        <div className="ab-why__icon-inner">
                          {item.svg}
                        </div>
                      </div>
                      <span className="ab-why__tag">{item.tag}</span>
                    </div>
                    <h3 className="ab-why__card-title">{item.title}</h3>
                    <p className="ab-why__card-desc">{item.desc}</p>
                    <div className="ab-why__card-bar" />
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 5. OUR PROCESS ───────────────────────────────────────────── */}
        <section className="ab-process" aria-labelledby="process-h2">
          <div className="container">
            <Reveal>
              <span className="ab-label">How We Work</span>
              <h2 id="process-h2" className="ab-h2 ab-h2--center">From Enquiry to Kitchen</h2>
              <p className="ab-process__intro">
                We make it simple to get the right equipment for your commercial kitchen.
              </p>
            </Reveal>
            <div className="ab-process__steps">
              {[
                { n: '01', title: 'Send an Enquiry', desc: 'Share your kitchen requirements, volume needs, and space constraints through our contact form or enquiry page.' },
                { n: '02', title: 'Get a Recommendation', desc: 'Our team reviews your needs and recommends the right product size and configuration, with full specifications and pricing.' },
                { n: '03', title: 'Confirm & Deliver', desc: 'Once you confirm your order, we arrange packaging and pan-India delivery to your kitchen.' },
              ].map((step, i) => (
                <Reveal key={step.n} delay={i * 120}>
                  <div className="ab-process__step">
                    <div className="ab-process__step-num">{step.n}</div>
                    <div className="ab-process__step-line" aria-hidden="true" />
                    <h3 className="ab-process__step-title">{step.title}</h3>
                    <p className="ab-process__step-desc">{step.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 6. QUALITY PROMISE ───────────────────────────────────────── */}
        <section className="ab-promise" aria-labelledby="promise-h2">
          <div className="container ab-promise__inner">
            <Reveal className="ab-promise__content">
              <span className="ab-label ab-label--light">Our Commitment</span>
              <h2 id="promise-h2" className="ab-h2 ab-h2--light">Quality You Can Count On</h2>
              <p className="ab-promise__text">
                We supply to commercial kitchens where downtime is not an option.
                That's why every tandoor and piece of equipment we offer is selected for durability,
                ease of maintenance, and consistent performance under daily professional use.
              </p>
              <div className="ab-promise__pillars">
                <div className="ab-promise__pillar">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Durable Construction
                </div>
                <div className="ab-promise__pillar">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  Low Maintenance
                </div>
                <div className="ab-promise__pillar">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  Consistent Performance
                </div>
              </div>
            </Reveal>
            <Reveal delay={100} className="ab-promise__visual">
              <div className="ab-promise__quote">
                <svg className="ab-promise__quote-mark" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
                <p className="ab-promise__quote-text">
                  Professional kitchens need equipment that performs every single service,
                  every single day. That's the standard we build to.
                </p>
                <span className="ab-promise__quote-attr">Raj Tandoor &amp; Kitchen Equipment</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 7. WHO WE SERVE ──────────────────────────────────────────── */}
        <section className="ab-serve" aria-labelledby="serve-h2">
          <div className="container">
            <Reveal>
              <span className="ab-label">Who We Serve</span>
              <h2 id="serve-h2" className="ab-h2 ab-h2--center">Trusted Across the Industry</h2>
            </Reveal>
            <div className="ab-serve__grid">
              {[
                { d: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7', label: 'Restaurants' },
                { d: 'M4 2h16a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM9 22v-5h6v5M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2', label: 'Hotels' },
                { d: 'M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6zM6 17h12', label: 'Catering Businesses' },
                { d: 'M2 20h20M4 20V8h16v12M4 8V4h16v4M8 12h2M14 12h2M8 16h2M14 16h2M11 20v-4h2v4', label: 'Institutional Kitchens' },
                { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z', label: 'Cloud Kitchens' },
                { d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z', label: 'Event Caterers' },
              ].map((s, i) => (
                <Reveal key={s.label} delay={i * 60}>
                  <div className="ab-serve__item">
                    <span className="ab-serve__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d={s.d}/>
                      </svg>
                    </span>
                    <span className="ab-serve__label">{s.label}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── 8. GLOBAL REACH ─────────────────────────────────────────── */}
        <section className="ab-reach" aria-labelledby="reach-h2">
          <div className="container">
            <Reveal>
              <span className="ab-label">Global Reach</span>
              <h2 id="reach-h2" className="ab-h2 ab-h2--center">From Gujarat, to the World</h2>
              <p className="ab-reach__sub">
                Engineered in Ahmedabad, our tandoors and commercial kitchen equipment reach
                restaurants, hotels, and cloud kitchens across India and international markets.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <div className="ab-reach__globe-wrap">
                <div className="ab-reach__globe-inner">
                  <svg className="ab-reach__map" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <defs>
                      <radialGradient id="earthGlow" cx="68%" cy="43%" r="50%">
                        <stop offset="0%" stopColor="rgba(195,162,104,0.1)"/>
                        <stop offset="100%" stopColor="rgba(0,0,0,0)"/>
                      </radialGradient>
                    </defs>
                    <rect width="800" height="400" fill="url(#earthGlow)"/>
                    {/* Graticule lines */}
                    {[80,130,200,270,340].map(y => (
                      <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
                    ))}
                    {[133,267,400,533,667].map(x => (
                      <line key={x} x1={x} y1="0" x2={x} y2="400" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
                    ))}
                    {/* Greenland */}
                    <path d="M252,36 L298,28 L336,38 L342,54 L325,67 L290,70 L255,60Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* North America */}
                    <path d="M85,68 L192,60 L262,88 L268,120 L258,158 L238,196 L190,215 L158,218 L115,195 L82,155 L70,110Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* South America */}
                    <path d="M155,228 L218,222 L248,258 L248,302 L232,348 L205,370 L174,362 L148,330 L142,290 L148,256Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Europe */}
                    <path d="M355,78 L412,68 L455,80 L462,110 L445,130 L418,135 L386,122 L362,100Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Africa */}
                    <path d="M380,145 L428,138 L462,152 L468,188 L460,225 L445,265 L428,300 L408,318 L378,312 L350,290 L340,255 L344,220 L356,188 L366,162Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Arabian Peninsula */}
                    <path d="M462,148 L496,140 L530,148 L542,170 L532,196 L510,206 L485,200 L464,180Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Main Asia */}
                    <path d="M462,68 L548,56 L640,56 L714,70 L744,100 L740,140 L718,165 L680,180 L638,192 L598,196 L558,192 L522,180 L490,162 L468,138 L455,108Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* India — highlighted gold */}
                    <path d="M548,138 L580,128 L618,138 L625,155 L615,172 L598,182 L578,190 L560,184 L546,172 L538,155Z" fill="rgba(195,162,104,0.2)" stroke="rgba(195,162,104,0.55)" strokeWidth="1"/>
                    {/* SE Asia */}
                    <path d="M638,180 L668,172 L692,185 L700,208 L682,225 L656,228 L636,215Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Japan */}
                    <path d="M705,108 L718,102 L730,110 L728,128 L714,133 L704,124Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Australia */}
                    <path d="M645,268 L715,258 L762,278 L770,315 L748,348 L715,358 L672,352 L648,328 L635,302Z" fill="rgba(100,140,180,0.12)" stroke="rgba(100,140,180,0.25)" strokeWidth="0.5"/>
                    {/* Delivery route tracks (static faint) */}
                    <path d="M560,160 Q542,148 522,145" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    <path d="M560,160 Q488,98 400,88" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    <path d="M560,160 Q392,42 230,100" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    <path d="M560,160 Q598,163 632,180" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    <path d="M560,160 Q662,235 730,290" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    <path d="M560,160 Q522,195 480,210" stroke="rgba(195,162,104,0.12)" strokeWidth="1" fill="none" strokeDasharray="3,6"/>
                    {/* Animated route — UAE */}
                    <path d="M560,160 Q542,148 522,145" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,30">
                      <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.2s" repeatCount="indefinite"/>
                    </path>
                    {/* Animated route — UK */}
                    <path d="M560,160 Q488,98 400,88" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,34">
                      <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2s" repeatCount="indefinite"/>
                    </path>
                    {/* Animated route — USA */}
                    <path d="M560,160 Q392,42 230,100" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,38">
                      <animate attributeName="stroke-dashoffset" from="0" to="-44" dur="2.8s" repeatCount="indefinite"/>
                    </path>
                    {/* Animated route — SE Asia */}
                    <path d="M560,160 Q598,163 632,180" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,30">
                      <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1s" repeatCount="indefinite"/>
                    </path>
                    {/* Animated route — Australia */}
                    <path d="M560,160 Q662,235 730,290" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,34">
                      <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2.2s" repeatCount="indefinite"/>
                    </path>
                    {/* Animated route — Africa */}
                    <path d="M560,160 Q522,195 480,210" stroke="rgba(195,162,104,0.75)" strokeWidth="1.5" fill="none" strokeDasharray="6,30">
                      <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.4s" repeatCount="indefinite"/>
                    </path>
                    {/* Destination dots */}
                    <circle cx="522" cy="145" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.2s" repeatCount="indefinite" begin="0.3s"/>
                    </circle>
                    <circle cx="400" cy="88" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.5s" repeatCount="indefinite" begin="0.6s"/>
                    </circle>
                    <circle cx="230" cy="100" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.8s" repeatCount="indefinite" begin="0.9s"/>
                    </circle>
                    <circle cx="632" cy="180" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.1s" repeatCount="indefinite" begin="0.2s"/>
                    </circle>
                    <circle cx="730" cy="290" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.4s" repeatCount="indefinite" begin="0.7s"/>
                    </circle>
                    <circle cx="480" cy="210" r="3.5" fill="rgba(195,162,104,0.85)">
                      <animate attributeName="r" values="2.5;5;2.5" dur="2.3s" repeatCount="indefinite" begin="0.4s"/>
                    </circle>
                    {/* Origin — Ahmedabad pulsing rings */}
                    <circle cx="560" cy="160" r="14" fill="none" stroke="rgba(195,162,104,0.3)" strokeWidth="1">
                      <animate attributeName="r" values="10;20;10" dur="2.5s" repeatCount="indefinite"/>
                      <animate attributeName="opacity" values="0.4;0;0.4" dur="2.5s" repeatCount="indefinite"/>
                    </circle>
                    <circle cx="560" cy="160" r="8" fill="none" stroke="rgba(195,162,104,0.5)" strokeWidth="1.5">
                      <animate attributeName="r" values="6;12;6" dur="2.5s" repeatCount="indefinite" begin="0.3s"/>
                      <animate attributeName="opacity" values="0.6;0;0.6" dur="2.5s" repeatCount="indefinite" begin="0.3s"/>
                    </circle>
                    <circle cx="560" cy="160" r="5" fill="rgba(195,162,104,1)"/>
                    {/* Labels */}
                    <text x="570" y="156" fontSize="8" fill="rgba(195,162,104,0.9)" fontFamily="system-ui,sans-serif" fontWeight="600">Ahmedabad</text>
                    <text x="528" y="143" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">UAE</text>
                    <text x="380" y="84" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">UK</text>
                    <text x="208" y="97" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">USA</text>
                    <text x="638" y="176" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">SE Asia</text>
                    <text x="736" y="288" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">AUS</text>
                    <text x="488" y="208" fontSize="6.5" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">Africa</text>
                  </svg>
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="ab-reach__stats">
                {[
                  { num: '25+', label: 'Indian States' },
                  { num: '5+', label: 'Countries' },
                  { num: '600+', label: 'Clients Served' },
                  { num: 'Since 2021', label: 'Est. Ahmedabad' },
                ].map(s => (
                  <div key={s.label} className="ab-reach__stat">
                    <span className="ab-reach__stat-num">{s.num}</span>
                    <span className="ab-reach__stat-label">{s.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="ab-reach__tags">
                {['Pan-India Delivery', 'UAE', 'Saudi Arabia', 'Kuwait', 'UK', 'USA', 'Canada', 'Nepal', 'Bangladesh', 'Sri Lanka'].map(t => (
                  <span key={t} className="ab-reach__tag">{t}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 9. CTA ───────────────────────────────────────────────────── */}
        <section className="ab-cta" aria-labelledby="cta-h2">
          <div className="ab-cta__bg" aria-hidden="true" />
          <div className="container ab-cta__inner">
            <Reveal>
              <h2 id="cta-h2" className="ab-cta__title">Ready to Equip Your Kitchen?</h2>
              <p className="ab-cta__sub">
                Browse our range of commercial tandoors and kitchen equipment, or get in touch
                to discuss your specific requirements with our team.
              </p>
              <div className="ab-cta__actions">
                <Link href="/shop" className="btn btn--gold btn--lg">Browse All Products</Link>
                <Link href="/request-quote" className="btn btn--outline ab-cta__btn-outline">Request a Quote</Link>
                <Link href="/contact" className="btn btn--outline ab-cta__btn-outline">Contact Us</Link>
              </div>
            </Reveal>
          </div>
        </section>

      </main>
    </>
  );
}
