'use client';

import { useRef } from 'react';
import { ALBUMS } from '../lib/albums';

export default function DiscographySection() {
  const trackRef = useRef(null);

  return (
    <section className="disco" id="archive">
      <div className="section__head">
        <span className="section__index">003</span>
        <h2 className="section__title">FULL DISCOGRAPHY</h2>
        <span className="section__hint">SWIPE →</span>
      </div>

      <div className="disco__scroller" ref={trackRef}>
        <div className="disco__track">
          {ALBUMS.map((r, i) => (
            <a
              key={r.slug}
              className="disco__cell"
              href={r.spotifyUrl || '#'}
              target={r.spotifyUrl && r.spotifyUrl !== '#' ? '_blank' : undefined}
              rel={r.spotifyUrl && r.spotifyUrl !== '#' ? 'noopener noreferrer' : undefined}
            >
              <div className="disco__art">
                {r.cover ? (
                  <img src={r.cover} alt={r.title} className="disco__cover" />
                ) : (
                  <span className="disco__index">{String(i + 1).padStart(2, '0')}</span>
                )}
                <div className="disco__art-noise" />
              </div>
              <div className="disco__info">
                <div className="disco__row">
                  <span>{r.year}</span>
                  <span>{r.kind}</span>
                </div>
                <div className="disco__title">{r.title}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
