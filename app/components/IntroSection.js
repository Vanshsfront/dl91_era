'use client';

import { useEffect, useRef } from 'react';

export default function IntroSection() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reveals = el.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );
    reveals.forEach((r) => obs.observe(r));
    return () => obs.disconnect();
  }, []);

  return (
    <section className="intro" ref={ref} id="intro">
      <div className="intro__inner">
        <div className="intro__meta reveal">
          <span className="intro__meta-dot" />
          <span>NEW DELHI · UNDERGROUND · EST. 2024</span>
        </div>
        <p className="intro__sub reveal reveal-delay-2">
          Underground hip-hop collective out of Delhi.
          We don&apos;t chase the culture — we shape it.
        </p>
        <div className="intro__cta reveal reveal-delay-3">
          <a href="#music" className="btn-brutal">
            <span>LISTEN</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </a>
          <a href="#crew" className="btn-brutal-outline">ARTISTS</a>
        </div>
      </div>
    </section>
  );
}
