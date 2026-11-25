// Kotten: Skolappars kotte – glad liten kotte med stora ögon, ritad som SVG.
// mood: 'glad' | 'hopp' | 'fel' | 'stjarna'
export default function Kotten({ mood = 'glad', className = '' }) {
  const happy = mood === 'hopp' || mood === 'stjarna';

  return (
    <svg viewBox="0 0 64 64" className={`kotten-svg mood-${mood} ${className}`} role="img" aria-label="Kotten, en glad liten kotte">
      {/* kroppen – samma kotte som på skolappar.com */}
      <path d="M32 3 C43 10 56 24 56 39 C56 53 45 61 32 61 C19 61 8 53 8 39 C8 24 21 10 32 3 Z" fill="#9c6434" />
      <path d="M19 22 Q25 31 32 22 Q39 31 45 22" fill="none" stroke="#6b3f1c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* ansikte */}
      <g className="kotten-face">
        <ellipse cx="32" cy="42" rx="19" ry="15" fill="#e6bb85" />
        {mood === 'stjarna' ? (
          <g stroke="#1c1408" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M20 41 Q23.5 37 27 41" />
            <path d="M37 41 Q40.5 37 44 41" />
          </g>
        ) : (
          <g>
            <ellipse cx="23.5" cy="41" rx="6.5" ry="7.5" fill="#fff" />
            <ellipse cx="40.5" cy="41" rx="6.5" ry="7.5" fill="#fff" />
            <ellipse cx={mood === 'fel' ? 22.7 : 23.5} cy="41" rx="3.6" ry="5.6" fill="#1c1408" />
            <ellipse cx={mood === 'fel' ? 39.7 : 40.5} cy="41" rx="3.6" ry="5.6" fill="#1c1408" />
            <circle cx="22" cy="38.5" r="1.7" fill="#fff" />
            <circle cx="39" cy="38.5" r="1.7" fill="#fff" />
          </g>
        )}
        {mood === 'fel' ? (
          <path d="M27 51 Q32 48 37 51" stroke="#1c1408" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        ) : happy ? (
          <path d="M27 49 Q32 55 37 49" stroke="#1c1408" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ) : null}
      </g>
    </svg>
  );
}