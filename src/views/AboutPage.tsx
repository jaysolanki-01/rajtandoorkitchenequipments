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
   GLOBE
   ═══════════════════════════════════════════════════════════════════════════ */
function ReachGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 920, H = 460;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    const R = 196, cx = W * 0.515, cy = H / 2;
    const LON0 = 72 * Math.PI / 180, LAT0 = 20 * Math.PI / 180;

    function proj(lon: number, lat: number): [number, number] | null {
      const l = lon * Math.PI / 180, p = lat * Math.PI / 180;
      const dot = Math.sin(LAT0) * Math.sin(p) + Math.cos(LAT0) * Math.cos(p) * Math.cos(l - LON0);
      if (dot < 0) return null;
      const x = R * Math.cos(p) * Math.sin(l - LON0);
      const y = -R * (Math.cos(LAT0) * Math.sin(p) - Math.sin(LAT0) * Math.cos(p) * Math.cos(l - LON0));
      return [cx + x, cy + y];
    }

    function drawPoly(coords: [number, number][], fill: string, stroke?: string, sw = 0.6) {
      const pts: [number, number][] = [];
      for (const [lon, lat] of coords) {
        const p = proj(lon, lat);
        if (p) pts.push(p);
      }
      if (pts.length < 3) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke(); }
    }

    function gcPts(lon1: number, lat1: number, lon2: number, lat2: number, n = 60): [number, number][] {
      const toR = (d: number) => d * Math.PI / 180;
      const p1 = toR(lat1), l1 = toR(lon1), p2 = toR(lat2), l2 = toR(lon2);
      const x1 = Math.cos(p1)*Math.cos(l1), y1 = Math.cos(p1)*Math.sin(l1), z1 = Math.sin(p1);
      const x2 = Math.cos(p2)*Math.cos(l2), y2 = Math.cos(p2)*Math.sin(l2), z2 = Math.sin(p2);
      const angle = Math.acos(Math.max(-1, Math.min(1, x1*x2+y1*y2+z1*z2)));
      const result: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const s = angle === 0 ? 0 : Math.sin(angle);
        const a = s === 0 ? 1 - t : Math.sin((1-t)*angle)/s;
        const b = s === 0 ? t : Math.sin(t*angle)/s;
        const x = a*x1+b*x2, y = a*y1+b*y2, z = a*z1+b*z2;
        const lat = Math.atan2(z, Math.sqrt(x*x+y*y)) * 180/Math.PI;
        const lon = Math.atan2(y, x) * 180/Math.PI;
        const pp = proj(lon, lat);
        if (pp) result.push(pp);
      }
      return result;
    }

    const LAND = 'rgba(90,120,160,0.18)';
    const LAND_S = 'rgba(100,140,180,0.3)';
    const INDIA_F = 'rgba(195,162,104,0.22)';
    const INDIA_S = 'rgba(195,162,104,0.6)';

    const AFRICA: [number,number][] = [[-5,36],[12,37],[25,37],[37,30],[42,22],[44,12],[43,0],[40,-5],[35,-12],[28,-20],[20,-35],[14,-35],[10,-28],[8,-5],[2,5],[-2,4],[-8,4],[-16,10],[-18,14],[-16,20],[-12,24],[-8,28],[-5,32]];
    const EUROPE: [number,number][] = [[-10,36],[0,37],[10,38],[20,38],[30,46],[38,47],[28,56],[18,60],[8,58],[-2,56],[-6,50],[-8,44],[-5,40]];
    const ARABIA: [number,number][] = [[37,22],[43,16],[50,12],[58,20],[60,22],[56,26],[50,30],[43,30],[38,26]];
    const ASIA: [number,number][] = [[26,38],[38,47],[48,47],[60,48],[70,53],[90,55],[110,54],[128,52],[135,46],[138,36],[130,30],[126,22],[118,20],[110,18],[102,10],[100,2],[104,-6],[110,-8],[115,-4],[120,8],[124,16],[128,24],[130,30],[120,38],[108,50],[90,55],[70,53],[60,48],[50,44],[38,47]];
    const INDIA: [number,number][] = [[68,23],[72,34],[76,34],[80,32],[84,28],[88,26],[92,22],[88,18],[82,14],[78,10],[76,8],[80,10],[76,8],[72,8],[68,22],[66,24],[68,23]];
    const AUS: [number,number][] = [[114,-22],[120,-20],[128,-14],[134,-12],[138,-12],[136,-16],[130,-12],[124,-16],[118,-20],[114,-22],[112,-26],[114,-32],[120,-34],[126,-34],[134,-36],[140,-38],[148,-38],[152,-28],[152,-24],[148,-20],[142,-10],[136,-14],[130,-12],[124,-16],[118,-20],[114,-22]];
    const SE_ASIA: [number,number][] = [[100,10],[104,2],[108,-6],[115,-8],[120,-4],[118,4],[112,8],[106,16],[100,20],[96,16],[98,10]];
    const E_AFRICA: [number,number][] = [[36,-5],[40,-2],[44,8],[42,12],[38,16],[36,10],[34,2],[34,-6],[36,-10],[36,-5]];

    const ROUTES = [
      { lon: 55, lat: 25 },
      { lon: -0.1, lat: 51.5 },
      { lon: 102, lat: 15 },
      { lon: 134, lat: -26 },
      { lon: 38, lat: -1 },
    ];
    const LABELS: { lon: number; lat: number; text: string }[] = [
      { lon: 55, lat: 25, text: 'UAE' },
      { lon: -0.1, lat: 51.5, text: 'UK' },
      { lon: 106, lat: 14, text: 'SE Asia' },
      { lon: 136, lat: -24, text: 'AUS' },
      { lon: 40, lat: -2, text: 'Africa' },
    ];
    const ORIGIN = { lon: 72.6, lat: 23.0 };

    let frame = 0, rafId: number;

    function draw(fr: number) {
      ctx.clearRect(0, 0, W, H);

      // atmosphere
      const atm = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.18);
      atm.addColorStop(0, 'rgba(80,120,200,0.14)');
      atm.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2); ctx.fill();

      // ocean
      const ocean = ctx.createRadialGradient(cx - R*0.25, cy - R*0.3, 0, cx, cy, R);
      ocean.addColorStop(0, '#1a2a4a');
      ocean.addColorStop(0.6, '#0f1a30');
      ocean.addColorStop(1, '#06101e');
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = ocean; ctx.fillRect(cx-R, cy-R, R*2, R*2);

      // graticule
      ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 0.5;
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts: [number,number][] = [];
        for (let lon = -180; lon <= 180; lon += 2) { const p = proj(lon, lat); if (p) pts.push(p); }
        if (pts.length > 1) { ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); }
      }
      for (let lon = -150; lon <= 180; lon += 30) {
        const pts: [number,number][] = [];
        for (let lat = -80; lat <= 80; lat += 2) { const p = proj(lon, lat); if (p) pts.push(p); }
        if (pts.length > 1) { ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); }
      }

      // continents
      drawPoly(AFRICA, LAND, LAND_S);
      drawPoly(EUROPE, LAND, LAND_S);
      drawPoly(ARABIA, LAND, LAND_S);
      drawPoly(ASIA, LAND, LAND_S, 0.4);
      drawPoly(SE_ASIA, LAND, LAND_S);
      drawPoly(E_AFRICA, LAND, LAND_S, 0.4);
      drawPoly(AUS, LAND, LAND_S);
      drawPoly(INDIA, INDIA_F, INDIA_S, 1);

      // routes
      for (const dest of ROUTES) {
        const pts = gcPts(ORIGIN.lon, ORIGIN.lat, dest.lon, dest.lat);
        if (pts.length < 2) continue;
        // faint base
        ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
        for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
        ctx.strokeStyle = 'rgba(195,162,104,0.12)'; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.stroke();
        // animated dash
        const totalLen = pts.length;
        const dashLen = Math.floor(totalLen * 0.12);
        const offset = fr % totalLen;
        ctx.beginPath();
        for (let k = 0; k < dashLen; k++) {
          const idx = (offset + k) % totalLen;
          if (k === 0) ctx.moveTo(pts[idx][0], pts[idx][1]);
          else ctx.lineTo(pts[idx][0], pts[idx][1]);
        }
        ctx.strokeStyle = 'rgba(195,162,104,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.setLineDash([]);

        // destination dot
        const dp = proj(dest.lon, dest.lat);
        if (dp) {
          const pulse = 2.5 + 1.5 * Math.sin(fr * 0.06 + dest.lon);
          ctx.beginPath(); ctx.arc(dp[0], dp[1], pulse, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(195,162,104,0.9)'; ctx.fill();
          ctx.beginPath(); ctx.arc(dp[0], dp[1], pulse + 3 + 2*Math.sin(fr*0.05), 0, Math.PI*2);
          ctx.strokeStyle = 'rgba(195,162,104,0.3)'; ctx.lineWidth = 0.8; ctx.stroke();
        }
      }

      // origin dot + rings
      const op = proj(ORIGIN.lon, ORIGIN.lat);
      if (op) {
        for (let ring = 0; ring < 2; ring++) {
          const r = 10 + ring * 7 + 8 * Math.sin(fr * 0.07 + ring * 1.2);
          const alpha = 0.4 * Math.abs(Math.sin(fr * 0.07 + ring * 1.2));
          ctx.beginPath(); ctx.arc(op[0], op[1], r, 0, Math.PI*2);
          ctx.strokeStyle = `rgba(195,162,104,${alpha})`; ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(op[0], op[1], 5, 0, Math.PI*2);
        ctx.fillStyle = '#c3a268'; ctx.fill();
        ctx.beginPath(); ctx.arc(op[0], op[1], 3, 0, Math.PI*2);
        ctx.fillStyle = '#fff'; ctx.fill();
      }

      ctx.restore();

      // edge shadow for 3D depth
      const edge = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
      edge.addColorStop(0, 'rgba(0,0,0,0)');
      edge.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.clip();
      ctx.fillStyle = edge; ctx.fillRect(cx-R, cy-R, R*2, R*2);
      ctx.restore();

      // specular highlight
      const spec = ctx.createRadialGradient(cx - R*0.35, cy - R*0.4, 0, cx - R*0.2, cy - R*0.25, R*0.65);
      spec.addColorStop(0, 'rgba(255,255,255,0.09)');
      spec.addColorStop(0.4, 'rgba(255,255,255,0.03)');
      spec.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.clip();
      ctx.fillStyle = spec; ctx.fillRect(cx-R, cy-R, R*2, R*2);
      ctx.restore();

      // labels
      ctx.font = '600 9px system-ui,sans-serif';
      ctx.textBaseline = 'middle';
      for (const lb of LABELS) {
        const p = proj(lb.lon, lb.lat);
        if (p) {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillText(lb.text, p[0] + 7, p[1]);
        }
      }
      if (op) {
        ctx.font = '700 9px system-ui,sans-serif';
        ctx.fillStyle = 'rgba(195,162,104,0.95)';
        ctx.fillText('Ahmedabad', op[0] + 8, op[1] - 2);
      }
    }

    function animate() { frame++; draw(frame); rafId = requestAnimationFrame(animate); }
    animate();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: '920px', display: 'block', margin: '0 auto', aspectRatio: '2/1' }}
      aria-hidden="true"
    />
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
              <h2 id="story-h2" className="ab-h2">Where Tradition Meets<br /><span className="ab-story__gold">Commercial Excellence</span></h2>
              <p className="ab-story__para">
                Founded in 2021 in Ahmedabad, Gujarat, we set out to build tandoors and kitchen equipment that marry
                centuries-old clay-fired techniques with the durability demanded by modern food-service operations.
              </p>
              <p className="ab-story__para">
                Today, 600+ commercial kitchens across India — from restaurants and hotels to cloud kitchens and
                catering businesses — trust Raj Tandoor for consistent performance and low-maintenance reliability.
              </p>
              <div className="ab-story__highlights">
                {([
                  { icon: 'M12 2c0 0-5 4.5-5 9a5 5 0 0 0 10 0c0-4.5-5-9-5-9z', title: 'Clay-Lined Chamber', desc: 'Authentic results with every cook' },
                  { icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', title: 'Stainless-Steel Shell', desc: 'Hygienic, durable, long-lasting' },
                  { icon: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z', title: 'Commercial Grade', desc: 'Built for professional kitchen demands' },
                  { icon: 'M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3M9 17h8m4 0h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 19.52 8H15M9 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M19 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0', title: 'Pan-India Delivery', desc: 'Direct to your kitchen, anywhere' },
                ] as { icon: string; title: string; desc: string }[]).map((f, i) => (
                  <div key={i} className="ab-story__hl">
                    <div className="ab-story__hl-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d={f.icon} />
                      </svg>
                    </div>
                    <div>
                      <strong className="ab-story__hl-title">{f.title}</strong>
                      <p className="ab-story__hl-desc">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={120} className="ab-story__visual">
              <div className="ab-story__img-wrap">
                <div className="ab-story__img-stat" aria-hidden="true">
                  <span className="ab-story__img-stat-num">600+</span>
                  <span className="ab-story__img-stat-label">Kitchens Served</span>
                </div>
                <img src="/images/raj-tandoor-product.webp" alt="Raj Tandoor stainless steel commercial tandoor" className="ab-story__img" width={560} height={560} loading="lazy" />
                <div className="ab-story__img-badge">
                  <span aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
                    </svg>
                  </span>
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
                <div className="ab-reach__globe-scene">
                  <div className="ab-reach__globe-inner">
                    <img
                      src="/images/global-reach.webp"
                      alt="Global reach map showing export routes from Ahmedabad to UAE, USA, Germany, Brazil and Australia"
                      className="ab-reach__globe-img"
                      width={1456}
                      height={816}
                      loading="lazy"
                    />
                    <div className="ab-reach__globe-shine" aria-hidden="true" />
                  </div>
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

        {/* ── 9. Equipment Showcase ───────────────────────────────────── */}
        <section className="ab-equip" aria-labelledby="equip-h2">
          <div className="container">
            <Reveal>
              <div className="ab-equip__head">
                <span className="ab-label">What We Manufacture</span>
                <h2 id="equip-h2" className="ab-h2">Our Commercial Kitchen Equipment Range</h2>
                <p className="ab-equip__sub">
                  From high-heat cooking stations to cold storage and stainless steel fabrication — every product is built at our Ahmedabad facility for demanding professional kitchens.
                </p>
              </div>
            </Reveal>
            <ul className="ab-equip__grid" role="list">
              {[
                { name: 'Commercial Gas Range',       cat: 'Cooking Ranges',     icon: 'M4 7h16M4 12h16M4 17h16M2 7h2M2 12h2M2 17h2M20 7h2M20 12h2M20 17h2',                                                                    img: '/images/raj-tandoor-product.webp' },
                { name: 'Two Burner Range',           cat: 'Cooking Ranges',     icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zM8 10h8v2H8z M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z', img: '/images/raj-tandoor-product.webp' },
                { name: 'Flat Top Griddle',           cat: 'Fryers & Griddles',  icon: 'M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z',                                                                                               img: '/images/raj-tandoor-product.webp' },
                { name: 'Salamander Grill',           cat: 'Cooking Ranges',     icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h3M19 12h3M12 2v3M12 19v3',                                                              img: '/images/raj-tandoor-product.webp' },
                { name: 'Tilting Braising Pan',       cat: 'Cooking Ranges',     icon: 'M4 8h16a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1zM8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',                   img: '/images/raj-tandoor-product.webp' },
                { name: 'Visi Cooler',                cat: 'Refrigeration',      icon: 'M8 2v20M16 2v20M2 12h20M2 6h4M18 6h4M2 18h4M18 18h4',                                                                                  img: '/images/raj-tandoor-product.webp' },
                { name: 'Stainless Steel Work Table', cat: 'SS Fabrication',     icon: 'M3 5h18v3H3zM3 8h18v11H3zM7 8v11M12 8v11M17 8v11',                                                                                     img: '/images/raj-tandoor-product.webp' },
                { name: 'Utility Trolley',            cat: 'Storage & Handling', icon: 'M5 17H3a2 2 0 0 1-2-2V5h18v10a2 2 0 0 1-2 2h-2M9 17h6M9 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',       img: '/images/raj-tandoor-product.webp' },
                { name: 'Dish Landing Table',         cat: 'SS Fabrication',     icon: 'M3 5h18v3H3zM3 8h18v11H3z',                                                                                                             img: '/images/raj-tandoor-product.webp' },
                { name: 'Service Trolley',            cat: 'Storage & Handling', icon: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',          img: '/images/raj-tandoor-product.webp' },
              ].map((p, i) => (
                <li key={p.name}>
                  <Reveal delay={i * 30}>
                    <div className="ab-equip-card">
                      <div className="ab-equip-card__img-wrap">
                        <img src={p.img} alt={p.name} className="ab-equip-card__img" width={400} height={400} loading="lazy" />
                        <div className="ab-equip-card__overlay" />
                        <span className="ab-equip-card__icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                            <path d={p.icon} />
                          </svg>
                        </span>
                      </div>
                      <div className="ab-equip-card__body">
                        <span className="ab-equip-card__cat">{p.cat}</span>
                        <h3 className="ab-equip-card__name">{p.name}</h3>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal delay={80}>
              <div className="ab-equip__footer">
                <Link href="/shop" className="btn btn--gold btn--lg">View All Equipment</Link>
                <Link href="/contact?type=quote" className="btn btn--outline ab-equip__quote-btn">Request a Quote</Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 10. CTA ──────────────────────────────────────────────────── */}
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
