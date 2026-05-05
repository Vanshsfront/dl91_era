'use client';

import { useEffect, useRef } from 'react';
import { CREW } from '../lib/crew';

// TODO: once GhAatak's Spotify URL is added to spotify-targets.js and the fetcher is
// re-run, remove this entry — the auto-generated CREW will include him.
const EXTRA_CREW = [
  {
    slug: 'ghaatak',
    name: 'GHAATAK',
    tag: 'CORE / RAPPERS',
    role: 'ARTIST',
    desc: 'Delhi rapper, DL91 crew.',
    img: '/artists/ghaatak.jpg',
    spotifyUrl: '#',
  },
];

const FULL_CREW = [...CREW, ...EXTRA_CREW];

export default function CrewSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const reveals = sectionRef.current?.querySelectorAll('.reveal');
    if (!reveals) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section className="crew" id="crew" ref={sectionRef}>
      <div className="section__head">
        <span className="section__index">001</span>
        <h2 className="section__title">THE CREW</h2>
        <a className="section__link" href="#crew">VIEW ALL →</a>
      </div>

      <div className="crew__grid">
        {FULL_CREW.map((m, i) => (
          <a
            key={m.slug}
            className={`crew-card reveal reveal-delay-${(i % 4) + 1}`}
            href={m.spotifyUrl || '#'}
            target={m.spotifyUrl && m.spotifyUrl !== '#' ? '_blank' : undefined}
            rel={m.spotifyUrl && m.spotifyUrl !== '#' ? 'noopener noreferrer' : undefined}
          >
            <div className="crew-card__media">
              <img src={m.img} alt={m.name} loading={i < 3 ? 'eager' : 'lazy'} />
            </div>
            <span className="crew-card__index">{String(i + 1).padStart(2, '0')}</span>
            <span className="crew-card__tag">{m.tag}</span>
            <div className="crew-card__overlay" />
            <div className="crew-card__body">
              <div className="crew-card__name">{m.name}</div>
              <div className="crew-card__role">{m.role}</div>
              {m.desc && <p className="crew-card__desc">{m.desc}</p>}
              <span className="crew-card__cta">VIEW PROFILE →</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
