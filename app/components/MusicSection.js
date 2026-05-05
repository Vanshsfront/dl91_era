'use client';

import { useEffect, useRef, useState } from 'react';
import { ALBUMS } from '../lib/albums';

// TODO: once Studio's Spotify URL is added to spotify-targets.js and the fetcher
// is re-run, remove this entry — the auto-generated ALBUMS will include it.
const EXTRA_ALBUMS = [
  {
    slug: 'studio',
    title: 'Studio',
    artist: 'DL91 Era',
    kind: 'SINGLE',
    year: '2026',
    cover: '/albums/studio.jpg',
    embedSrc: '',
    spotifyUrl: '#',
  },
];

const FULL_ALBUMS = [...EXTRA_ALBUMS, ...ALBUMS];

export default function MusicSection() {
  const sectionRef = useRef(null);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const reveals = sectionRef.current?.querySelectorAll('.reveal');
    if (!reveals) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      }),
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    reveals.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const drops = [...FULL_ALBUMS]
    .sort((a, b) => String(b.year).localeCompare(String(a.year)))
    .slice(0, 3);

  return (
    <section className="drops" id="music" ref={sectionRef}>
      <div className="section__head">
        <span className="section__index">002</span>
        <h2 className="section__title">LATEST DROPS</h2>
        <a className="section__link" href="#archive">ALL RELEASES →</a>
      </div>

      <div className="drops__grid">
        {drops.map((d, i) => (
          <article key={d.slug} className={`drop reveal reveal-delay-${i + 1}`}>
            <div className="drop__art">
              {d.cover ? (
                <img src={d.cover} alt={d.title} className="drop__cover" />
              ) : (
                <div className="drop__art-fallback" data-id={String(i + 1).padStart(2, '0')} />
              )}
              <div className="drop__art-glow" />
              <button
                type="button"
                className="drop__play"
                onClick={() => setOpenId(openId === d.slug ? null : d.slug)}
                aria-label={`Play ${d.title}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </button>
              <span className="drop__tag">{d.kind}</span>
            </div>
            <div className="drop__meta">
              <div className="drop__row">
                <span className="drop__date">{d.year}</span>
                <span className="drop__id">/{String(i + 1).padStart(3, '0')}</span>
              </div>
              <h3 className="drop__title">{d.title}</h3>
              <p className="drop__artist">{d.artist}</p>
              {openId === d.slug && d.embedSrc && (
                <iframe
                  className="drop__embed"
                  src={d.embedSrc}
                  width="100%"
                  height="80"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              )}
              {openId === d.slug && !d.embedSrc && (
                <p className="drop__hint">Spotify embed unavailable yet — drop the URL into <code>spotify-targets.js</code>.</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
