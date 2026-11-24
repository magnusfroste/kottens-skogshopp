// Skogens symboler, ritade som SVG. Alla passar i samma ruta (100 x 100) så att
// barnet kan jämföra dem på stenarna: form, färg och spegelvändning.
const EDGE = 'rgba(38, 46, 34, 0.35)';

function Leaf({ color }) {
  return (
    <>
      <path d="M50 6 C80 26 88 60 50 94 C12 60 20 26 50 6 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M50 20 V88 M50 44 L34 32 M50 44 L66 32 M50 62 L36 52 M50 62 L64 52" stroke={EDGE} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Feather({ color }) {
  return (
    <>
      <path d="M62 8 C86 26 84 60 52 90 C34 72 32 44 46 24 C50 16 56 11 62 8 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M58 18 L44 86 M56 34 L42 30 M52 48 L38 44 M49 62 L36 58" stroke={EDGE} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Butterfly({ color }) {
  return (
    <>
      <path d="M48 46 C40 20 16 12 12 28 C8 44 28 54 46 56 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M52 46 C60 20 84 12 88 28 C92 44 72 54 54 56 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M46 58 C30 62 24 80 34 86 C44 90 48 74 49 62 Z" fill={color} opacity="0.8" stroke={EDGE} strokeWidth="3" />
      <path d="M54 58 C70 62 76 80 66 86 C56 90 52 74 51 62 Z" fill={color} opacity="0.8" stroke={EDGE} strokeWidth="3" />
      <rect x="46" y="40" width="8" height="40" rx="4" fill="#4a3d31" />
      <path d="M48 40 C44 30 40 26 34 24 M52 40 C56 30 60 26 66 24" stroke="#4a3d31" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Flower({ color }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <>
      {petals.map((deg) => (
        <ellipse key={deg} cx="50" cy="28" rx="15" ry="21" fill={color} stroke={EDGE} strokeWidth="3" transform={`rotate(${deg} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="14" fill="#f7d774" stroke={EDGE} strokeWidth="3" />
    </>
  );
}

function Mushroom({ color }) {
  return (
    <>
      <path d="M38 52 H62 V74 C62 84 56 90 50 90 C44 90 38 84 38 74 Z" fill="#f3e6cd" stroke={EDGE} strokeWidth="3" />
      <path d="M12 52 C12 26 30 10 50 10 C70 10 88 26 88 52 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <circle cx="36" cy="34" r="6" fill="#fff8ea" opacity="0.85" />
      <circle cx="58" cy="28" r="5" fill="#fff8ea" opacity="0.85" />
      <circle cx="68" cy="42" r="4" fill="#fff8ea" opacity="0.85" />
    </>
  );
}

function Acorn({ color }) {
  return (
    <>
      <path d="M28 44 C28 68 38 90 50 90 C62 90 72 68 72 44 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M22 44 C22 28 34 18 50 18 C66 18 78 28 78 44 Z" fill="#8a6a45" stroke={EDGE} strokeWidth="3" />
      <path d="M50 18 V8 M50 10 L60 8" stroke="#6e5436" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  );
}

function Berry({ color }) {
  return (
    <>
      <path d="M50 26 C68 26 82 42 82 60 C82 78 68 90 50 90 C32 90 18 78 18 60 C18 42 32 26 50 26 Z" fill={color} stroke={EDGE} strokeWidth="3" />
      <path d="M50 30 L56 18 L44 20 Z" fill="#4f7f4a" stroke={EDGE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M52 28 C56 18 68 14 76 20 C70 30 60 32 52 28 Z" fill="#6aa05e" stroke={EDGE} strokeWidth="3" />
      <circle cx="38" cy="52" r="6" fill="#ffffff" opacity="0.6" />
    </>
  );
}

function StarShape({ color }) {
  return (
    <path
      d="M50 8 L62 36 L92 40 L70 60 L76 90 L50 74 L24 90 L30 60 L8 40 L38 36 Z"
      fill={color}
      stroke={EDGE}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

const DRAW = {
  lov: Leaf,
  fjad: Feather,
  fjarl: Butterfly,
  blom: Flower,
  svamp: Mushroom,
  ollon: Acorn,
  bar: Berry,
  stjarna: StarShape,
};

export default function SymbolIcon({ id, color = '#6aa05e', mirror = false, className = '' }) {
  const Draw = DRAW[id] || Leaf;
  return (
    <svg viewBox="0 0 100 100" className={`symbol-svg ${className}`} aria-hidden="true">
      <g transform={mirror ? 'translate(100 0) scale(-1 1)' : undefined}>
        <Draw color={color} />
      </g>
    </svg>
  );
}