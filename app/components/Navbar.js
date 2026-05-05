'use client';

import { useEffect, useState } from 'react';

const LINKS = [
  { id: 'crew', label: 'ARTISTS' },
  { id: 'music', label: 'MUSIC' },
  { id: 'merch', label: 'MERCH' },
  { id: 'events', label: 'EVENTS' },
  { id: 'archive', label: 'ARCHIVE' },
  { id: 'about', label: 'ABOUT' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setOpen(false);
  };

  return (
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`} id="nav">
      <div className="nav__inner">
        <button
          className="nav__brand"
          onClick={() => scrollTo('hero')}
          aria-label="DL91 home"
        >
          {/* Slot for the 3D OBJ logo that materializes from particles in the hero scene.
              The actual rendering happens in HeroSection's WebGL canvas, anchored to
              this slot's screen rect; the slot itself just reserves the layout space. */}
          <span className="nav__logo-slot" aria-hidden="true" />
          <span className="nav__brand-text">
            DL91<span className="nav__brand-accent">/ERA</span>
          </span>
        </button>

        <ul className="nav__links">
          {LINKS.map((l) => (
            <li key={l.id}>
              <button
                className="nav__link glitch"
                data-text={l.label}
                onClick={() => scrollTo(l.id)}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <button
          className={`nav__burger ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div className={`nav__drawer ${open ? 'is-open' : ''}`}>
        {LINKS.map((l) => (
          <button key={l.id} className="nav__drawer-link" onClick={() => scrollTo(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
