'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import IntroSection from './components/IntroSection';
import MarqueeSection from './components/MarqueeSection';
import CrewSection from './components/CrewSection';
import MusicSection from './components/MusicSection';
import DiscographySection from './components/DiscographySection';
import ManifestoSection from './components/ManifestoSection';
import MerchSection from './components/MerchSection';
import Footer from './components/Footer';

export default function Home() {
  const blurRef = useRef(null);

  useEffect(() => {
    // Lenis-driven smooth/inertial scroll. Native scroll-behavior:smooth conflicts; CSS
    // already kept harmless, lenis just intercepts wheel/touch and animates window.scroll.
    const lenis = new Lenis({
      lerp: 0.10,
      smoothWheel: true,
      smoothTouch: false,
      wheelMultiplier: 1,
    });
    let raf = 0;
    const tick = (t) => { lenis.raf(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);

    // Bottom blur — toggle 'is-scrolling' while scroll deltas are coming in.
    let idleTimer = null;
    const onScroll = () => {
      const el = blurRef.current;
      if (el && !el.classList.contains('is-scrolling')) el.classList.add('is-scrolling');
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (el) el.classList.remove('is-scrolling');
      }, 320);
    };
    lenis.on('scroll', onScroll);

    return () => {
      cancelAnimationFrame(raf);
      if (idleTimer) clearTimeout(idleTimer);
      lenis.destroy();
    };
  }, []);

  return (
    <main>
      <Navbar />
      <HeroSection />
      <IntroSection />
      <MarqueeSection />
      <CrewSection />
      <MusicSection />
      <DiscographySection />
      <ManifestoSection />
      <MerchSection />
      <Footer />
      <div className="scroll-blur" ref={blurRef} aria-hidden="true" />
    </main>
  );
}
