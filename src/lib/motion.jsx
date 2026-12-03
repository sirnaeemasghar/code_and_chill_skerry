import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(Flip, ScrollTrigger);

export { gsap, Flip, ScrollTrigger };

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * SplitHeading: splits an h1 into word/char spans and animates them in via GSAP
 */
export function SplitHeading({ text, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const chars = el.querySelectorAll('.ch');
    if (!chars.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.032,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
    }, el);
    return () => ctx.revert();
  }, [text]);

  const words = String(text || '').split(' ');
  return (
    <h1 ref={ref} className={className} data-split="true">
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="word">
            {word.split('').map((ch, ci) => (
              <span key={ci} className="ch">
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </h1>
  );
}

/**
 * Animates route view entrance (cards, KPIs, lanes, rows)
 */
export function useViewEnter(deps = []) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 1.24, ease: 'expo.out', clearProps: 'transform,opacity' }
      );
      const items = el.querySelectorAll('.stat, .card, .pcard, .mcard, .lane');
      if (items.length) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 14, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.1,
            stagger: 0.05,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/**
 * Animated progress meter using GSAP scaleX
 */
export function Meter({ value = 0, max = 100, tone = '', className = '' }) {
  const barRef = useRef(null);
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.transform = `scaleX(${pct})`;
      return;
    }
    gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: pct, duration: 1.9, delay: 0.2, ease: 'expo.out' }
    );
  }, [pct]);

  const toneClass = tone ? `is-${tone}` : '';
  return (
    <div className={`meter ${toneClass} ${className}`.trim()}>
      <i ref={barRef} style={{ transform: `scaleX(${pct})` }} />
    </div>
  );
}

/**
 * Morphing clip-path indicator for Segmented Control & Tabs
 */
export function useMorphIndicator(containerRef, indicatorRef, activeSelector, deps = [], mode = 'inset') {
  useEffect(() => {
    const container = containerRef.current;
    const ind = indicatorRef.current;
    if (!container || !ind) return;

    const update = () => {
      const active = container.querySelector(activeSelector);
      if (!active) {
        ind.style.opacity = '0';
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0) return;

      const top = Math.max(0, aRect.top - cRect.top);
      const left = Math.max(0, aRect.left - cRect.left);
      const right = Math.max(0, cRect.right - aRect.right);
      const bottom = Math.max(0, cRect.bottom - aRect.bottom);

      if (mode === 'sidebar') {
        const clip = `inset(${top}px ${right}px ${bottom}px ${left}px round 14px)`;
        if (prefersReducedMotion()) {
          ind.style.opacity = '1';
          ind.style.clipPath = clip;
        } else {
          gsap.to(ind, {
            opacity: 1,
            clipPath: clip,
            duration: 0.84,
            ease: 'expo.out',
          });
        }
      } else if (mode === 'tab') {
        const clip = `inset(0px ${right}px 0px ${left}px)`;
        if (prefersReducedMotion()) {
          ind.style.opacity = '1';
          ind.style.clipPath = clip;
        } else {
          gsap.to(ind, {
            opacity: 1,
            clipPath: clip,
            duration: 0.76,
            ease: 'expo.out',
          });
        }
      } else {
        const clip = `inset(${top - 3}px ${right - 3}px ${bottom - 3}px ${left - 3}px round 999px)`;
        if (prefersReducedMotion()) {
          ind.style.opacity = '1';
          ind.style.clipPath = clip;
        } else {
          gsap.to(ind, {
            opacity: 1,
            clipPath: clip,
            duration: 0.72,
            ease: 'expo.out',
          });
        }
      }
    };

    const raf = requestAnimationFrame(update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Sparkline SVG with GSAP stroke-dashoffset draw-in
 */
export function Sparkline({ points = [], width = 200, height = 36, className = 'spark' }) {
  const pathRef = useRef(null);
  const min = Math.min(...points, 0);
  const max = Math.max(...points, 1);
  const span = max - min || 1;
  const stepX = points.length > 1 ? width / (points.length - 1) : width;

  const d = points
    .map((val, i) => {
      const x = +(i * stepX).toFixed(1);
      const y = +(height - 4 - ((val - min) / span) * (height - 8)).toFixed(1);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');

  const areaD = points.length ? `${d} L${width},${height} L0,${height} Z` : '';

  useEffect(() => {
    const el = pathRef.current;
    if (!el || prefersReducedMotion()) return;
    const len = el.getTotalLength?.() || 220;
    gsap.fromTo(
      el,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.8, ease: 'power2.out' }
    );
  }, [d]);

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {areaD && <path d={areaD} fill="var(--accent-soft)" opacity="0.5" />}
      <path ref={pathRef} className="spark__line" d={d} />
    </svg>
  );
}

/**
 * Continuous wave animation for Time Tracker and Promo Card
 */
export function useWaveMotion(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(el, {
        xPercent: -50,
        duration: 28,
        repeat: -1,
        ease: 'none',
      });
    }, el);
    return () => ctx.revert();
  }, [ref]);
}

/**
 * Circular View Transition helper for Theme Switching
 */
export function applyThemeWithTransition(nextTheme, originEvent) {
  const root = document.documentElement;
  const apply = () => {
    if (nextTheme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', nextTheme === 'dark' ? '#0f1518' : '#fcfcfd');
  };

  if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
    apply();
    return;
  }

  let x = window.innerWidth / 2;
  let y = 40;
  if (originEvent?.currentTarget?.getBoundingClientRect) {
    const r = originEvent.currentTarget.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  } else if (typeof originEvent?.clientX === 'number') {
    x = originEvent.clientX;
    y = originEvent.clientY;
  } else {
    const btn = document.querySelector('.tools__theme');
    if (btn) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
  }

  const maxR = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  root.classList.add('is-theming');
  const transition = document.startViewTransition(() => {
    apply();
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`],
        },
        {
          duration: 960,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {});

  transition.finished.finally(() => {
    root.classList.remove('is-theming');
  });
}

/**
 * Popover entrance (Alerts, Account menu)
 */
export function usePopoverEnter(ref, itemSelector) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.92, y: -8, transformOrigin: 'top right' },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.6,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
      if (itemSelector) {
        const items = el.querySelectorAll(itemSelector);
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 5 },
            {
              opacity: 1,
              y: 0,
              duration: 0.52,
              stagger: 0.04,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Modal / Command Finder entrance
 */
export function useModalEnter(backdropRef, panelRef, itemSelector = null) {
  useEffect(() => {
    const back = backdropRef.current;
    const panel = panelRef.current;
    if (!back || !panel || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.48, ease: 'power2.out' });
      gsap.fromTo(
        panel,
        { opacity: 0, scale: 0.95, y: -10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.68,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
      if (itemSelector) {
        const items = panel.querySelectorAll(itemSelector);
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 6 },
            {
              opacity: 1,
              y: 0,
              duration: 0.48,
              stagger: 0.036,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }
    });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Drawer slide-in entrance
 */
export function useDrawerEnter(backdropRef, drawerRef) {
  useEffect(() => {
    const back = backdropRef.current;
    const drawer = drawerRef.current;
    if (!back || !drawer || prefersReducedMotion()) return;
    const isMobile = window.innerWidth <= 760;
    const ctx = gsap.context(() => {
      gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.48, ease: 'power2.out' });
      gsap.fromTo(
        drawer,
        isMobile ? { y: 48, opacity: 0 } : { x: 48, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.76,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        }
      );
    });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Toast spring entrance
 */
export function useToastEnter(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(
      el,
      { y: 18, scale: 0.92, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
