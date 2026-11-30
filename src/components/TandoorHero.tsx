'use client';
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { chapters, links } from '../config/content';
import { callouts, chapterAnchors } from '../animation/storyConfig';
import { sceneState, storyBus } from '../animation/storyStore';
import { applyRestingComposition, buildStoryTimeline, gsap, ScrollTrigger } from '../animation/buildStoryTimeline';
import { hasWebGL, useLayoutMode, useReducedMotion } from '../hooks/useEnvironment';
import { ScrollStory } from './ScrollStory';
import { FeatureCallout } from './FeatureCallout';
import { ProductFallback } from './ProductFallback';

// The 3D scene (three.js + R3F) is code-split so it never blocks the first render.
const TandoorScene = lazy(() => import('../three/TandoorScene'));

/** If WebGL throws at runtime, keep the photo instead of a broken stage. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const calloutLabel = (id: string) => {
  for (const ch of chapters) {
    const f = ch.features?.find((x) => x.id === id);
    if (f) return f;
  }
  return null;
};

export function TandoorHero() {
  const mode = useLayoutMode();
  const reduced = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const webgl = useMemo(() => hasWebGL(), []) && !webglFailed;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const chapterEls = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [loadScene, setLoadScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(storyBus.sceneReady);

  const registerChapter = useCallback((i: number, el: HTMLElement | null) => {
    chapterEls.current[i] = el;
  }, []);

  // Start loading the 3D bundle once the page has painted.
  useEffect(() => {
    if (!webgl) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(() => setLoadScene(true), { timeout: 600 });
    } else {
      const t = setTimeout(() => setLoadScene(true), 200);
      return () => clearTimeout(t);
    }
  }, [webgl]);

  useEffect(() => {
    storyBus.stageEl = stageRef.current;
    const onReady = () => setSceneReady(true);
    storyBus.readyListeners.add(onReady);
    return () => {
      storyBus.readyListeners.delete(onReady);
      storyBus.stageEl = null;
    };
  }, []);

  // Time-based reveal once the first lit frame exists (independent of scroll).
  useEffect(() => {
    if (!sceneReady) return;
    const tween = gsap.to(sceneState, {
      intro: 1,
      duration: reduced ? 0 : 2.6,
      ease: 'power2.out',
      onUpdate: () => storyBus.invalidate(),
    });
    return () => {
      tween.kill();
    };
  }, [sceneReady, reduced]);

  // The scroll timeline — rebuilt when the layout or motion preference changes.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const els = chapterEls.current.filter((e): e is HTMLElement => !!e);
    if (reduced) {
      storyBus.calloutsEnabled = false;
      applyRestingComposition(mode);
      return;
    }
    const tl = buildStoryTimeline({
      section,
      mode,
      chapterEls: els,
      fallbackImg: webgl ? null : fallbackRef.current,
      progressEl: progressRef.current,
      onChapterChange: setActive,
    });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      const inners = [...storyBus.calloutEls.values()].map((el) => el.firstElementChild);
      gsap.set([...els, ...inners, fallbackRef.current].filter(Boolean), { clearProps: 'all' });
    };
  }, [mode, reduced, webgl]);

  // Recalculate trigger positions after fonts load (heights may change).
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  const FLOAT_PRODUCTS = [
    { name: 'Commercial Gas Range',      x: '5%',  y: '18%', delay: '0s',    dur: '6.2s' },
    { name: 'Two Burner Range',          x: '78%', y: '12%', delay: '0.8s',  dur: '7s'   },
    { name: 'Flat Top Griddle',          x: '3%',  y: '58%', delay: '1.4s',  dur: '5.8s' },
    { name: 'Salamander Grill',          x: '80%', y: '65%', delay: '0.3s',  dur: '6.6s' },
    { name: 'Tilting Braising Pan',      x: '8%',  y: '82%', delay: '2.1s',  dur: '7.4s' },
    { name: 'Visi Cooler',               x: '74%', y: '82%', delay: '1.7s',  dur: '5.5s' },
    { name: 'Stainless Steel Work Table',x: '28%', y: '8%',  delay: '0.5s',  dur: '8s'   },
    { name: 'Utility Trolley',           x: '55%', y: '88%', delay: '2.6s',  dur: '6.8s' },
    { name: 'Dish Landing Table',        x: '62%', y: '22%', delay: '1.1s',  dur: '7.2s' },
    { name: 'Service Trolley',           x: '38%', y: '75%', delay: '1.9s',  dur: '6s'   },
  ];

  const goToChapter = (i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (distance * chapterAnchors[i]) / 100, behavior: reduced ? 'auto' : 'smooth' });
  };

  const showCallouts = mode !== 'stacked' && webgl && !reduced;
  const motion = reduced ? 'reduced' : 'full';

  return (
    <section
      ref={sectionRef}
      id="top"
      className="hero"
      data-layout={mode}
      data-motion={motion}
      data-callouts={showCallouts ? 'on' : 'off'}
      data-active={active}
      aria-label="Raj Tandoor product story"
    >
      <div className="hero__sticky">
        <div ref={stageRef} className="stage">
          <div className="stage__atmosphere" aria-hidden="true" />
          <ProductFallback ref={fallbackRef} hidden={webgl} mode={webgl ? 'poster' : 'fallback'} />
          {webgl && loadScene && (
            <SceneBoundary onError={() => setWebglFailed(true)}>
              <Suspense fallback={null}>
                <div className={`stage__canvas-wrap${sceneReady ? ' is-ready' : ''}`}>
                  <TandoorScene mode={mode} />
                </div>
              </Suspense>
            </SceneBoundary>
          )}
          {showCallouts && (
            <div className={`callout-layer${sceneReady ? ' is-ready' : ''}`} aria-hidden="true">
              {callouts.map((c) => {
                const f = calloutLabel(c.id);
                return f ? <FeatureCallout key={c.id} config={c} label={f.label} index={f.index} compact={mode === 'tablet'} /> : null;
              })}
            </div>
          )}
          <div className="stage__vignette" aria-hidden="true" />

          {/* Gujarat state silhouette — decorative geographic identity mark */}
          <div className="stage__gujarat" aria-hidden="true">
            <svg viewBox="0 0 380 490" fill="none" xmlns="http://www.w3.org/2000/svg" className="stage__gujarat-svg">
              <path
                d="M 350,30 L 230,22 L 148,26 C 108,28 65,42 38,78 C 16,108 12,152 30,188 C 46,218 78,232 98,252 C 78,278 56,308 44,342 C 34,370 44,408 72,430 C 100,452 142,456 168,440 C 192,426 206,402 214,374 L 232,350 C 248,372 258,402 268,430 C 278,456 300,476 328,476 C 356,476 374,456 378,430 L 382,362 C 384,328 374,290 362,256 C 350,222 348,184 356,150 C 364,116 370,72 354,44 Z"
                stroke="rgba(195,162,104,0.55)"
                strokeWidth="1.5"
                strokeLinejoin="round"
                fill="rgba(195,162,104,0.055)"
              />
              {/* Ahmedabad dot */}
              <circle cx="295" cy="210" r="4" fill="rgba(195,162,104,0.8)" />
              <circle cx="295" cy="210" r="8" fill="none" stroke="rgba(195,162,104,0.4)" strokeWidth="1" />
              <text x="302" y="207" fontSize="11" fill="rgba(195,162,104,0.7)" fontFamily="system-ui,sans-serif" fontWeight="600" letterSpacing="0.04em">Ahmedabad</text>
            </svg>
          </div>

          {/* Floating product name pills */}
          <div className="stage__float-bg" aria-hidden="true">
            {FLOAT_PRODUCTS.map((p) => (
              <span
                key={p.name}
                className="stage__float-pill"
                style={{
                  left: p.x,
                  top: p.y,
                  animationDelay: p.delay,
                  animationDuration: p.dur,
                }}
              >
                <svg width="6" height="6" viewBox="0 0 6 6" fill="none" aria-hidden="true">
                  <circle cx="3" cy="3" r="2.5" fill="rgba(195,162,104,0.9)" />
                </svg>
                {p.name}
              </span>
            ))}
          </div>
        </div>

        <div className="hero__content">
          <ScrollStory registerChapter={registerChapter} />
        </div>

        {!reduced && (
          <>
            <nav className="chapter-nav" aria-label="Product story chapters">
              <div className="chapter-nav__track" aria-hidden="true">
                <div ref={progressRef} className="chapter-nav__progress" />
              </div>
              <ol>
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={i === active ? 'is-active' : undefined}
                      aria-current={i === active ? 'step' : undefined}
                      onClick={() => goToChapter(i)}
                    >
                      <span className="chapter-nav__dot" aria-hidden="true" />
                      <span className="chapter-nav__label">{c.navLabel}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
<a className="skip-story" href={links.exploreTandoors}>
              Skip the product story
            </a>
          </>
        )}
      </div>
    </section>
  );
}
