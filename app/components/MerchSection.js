// Real DL91 FM merch shots; once on-store URLs exist, swap href and prices.
const TILES = [
  { id: '001', label: 'TEE',         img: '/merch/tee.jpg' },
  { id: '002', label: 'LONG SLEEVE', img: '/merch/long-sleeve.jpg' },
  { id: '003', label: 'CAP',         img: '/merch/cap.jpg' },
  { id: '004', label: 'HOODIE',      img: '/merch/hoodie.jpg' },
];

export default function MerchSection() {
  return (
    <section className="merch" id="merch">
      <div className="merch__media">
        <div className="merch__grid">
          {TILES.map((t) => (
            <div key={t.id} className="merch__tile" data-id={`/ ${t.id}`}>
              <img src={t.img} alt={t.label} className="merch__tile-img" loading="lazy" />
              <span className="merch__tile-label">{t.label}</span>
              <span className="merch__tile-price">₹—</span>
            </div>
          ))}
        </div>
        <span className="merch__badge">DROP 003</span>
      </div>
      <div className="merch__copy">
        <span className="merch__label">{'// MERCH'}</span>
        <h2 className="merch__title">
          WEAR THE<br />MOVEMENT
        </h2>
        <p className="merch__desc">
          Limited runs. Cut, printed and shipped from Delhi. Each piece is a
          marker — when the rack is empty, it&apos;s gone for good.
        </p>
        <a className="btn-brutal" href="#merch">
          <span>SHOP MERCH</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </section>
  );
}
