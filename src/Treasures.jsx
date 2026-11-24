// Skogsskatten: symbolerna barnet har samlat på sig. Bara på den egna enheten.
import SymbolIcon from './symbols.jsx';

export default function Treasures({ items = [], newest = null, onRead }) {
  const shown = items.slice(-12);
  return (
    <section className="treasures" aria-label="Din skogsskatt">
      <header className="treasures-head">
        <h2>Din skogsskatt</h2>
        <span className="treasures-count">{items.length}</span>
      </header>
      {items.length === 0 ? (
        <p className="treasures-empty">Klara en bana, så får du en skatt att samla på.</p>
      ) : (
        <div className="treasure-row">
          {shown.map((t, i) => (
            <span
              key={`${t.symbol}-${t.color}-${i}`}
              className={`treasure ${newest && i === shown.length - 1 ? 'fresh' : ''}`}
              title={t.name}
            >
              <SymbolIcon id={t.symbol} color={t.color} />
            </span>
          ))}
        </div>
      )}
      {onRead && items.length > 0 && (
        <button type="button" className="speak-btn small" onClick={onRead} aria-label="Läs upp skogsskatten">
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
            <path d="M16 9 C18 11 18 13 16 15" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </section>
  );
}
