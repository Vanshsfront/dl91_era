import { CREW } from '../lib/crew';

function Bolt() {
  return (
    <svg className="marquee__bolt" width="14" height="20" viewBox="0 0 24 32" aria-hidden="true">
      <path d="M14 0 L0 18 H10 L8 32 L24 12 H14 Z" />
    </svg>
  );
}

export default function MarqueeSection() {
  const names = CREW.map((c) => c.name);
  const filler = ['DL91', 'NEW DELHI', 'UNDERGROUND', 'STAY RAW'];
  const items = names.length ? [...names, ...filler] : filler;

  const Track = () => (
    <span className="marquee__track-inner">
      {items.concat(items).map((n, i) => (
        <span key={`${n}-${i}`} className="marquee__chunk">
          <span className="marquee__name">{n}</span>
          <Bolt />
        </span>
      ))}
    </span>
  );

  return (
    <section className="marquee marquee--artists" aria-hidden="true">
      <div className="marquee__track">
        <Track />
        <Track />
      </div>
    </section>
  );
}
