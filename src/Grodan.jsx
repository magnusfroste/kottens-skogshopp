// Grodan: Kottens bästa kompis, som väntar på andra sidan bäcken.
export default function Grodan({ className = '' }) {
  return (
    <svg viewBox="0 0 110 96" className={`grodan-svg ${className}`} role="img" aria-label="Grodan, Kottens bästa kompis">
      <ellipse cx="55" cy="84" rx="40" ry="9" fill="#5fa3bd" opacity="0.35" />
      <ellipse cx="55" cy="80" rx="34" ry="10" fill="#6aa05e" />
      <path d="M55 70 L66 80 L55 90 Z" fill="#8fb98a" opacity="0.5" />
      <ellipse cx="30" cy="70" rx="12" ry="8" fill="#79b263" />
      <ellipse cx="80" cy="70" rx="12" ry="8" fill="#79b263" />
      <ellipse cx="27" cy="74" rx="8" ry="4" fill="#6aa05e" />
      <ellipse cx="83" cy="74" rx="8" ry="4" fill="#6aa05e" />
      <ellipse cx="55" cy="56" rx="27" ry="22" fill="#86bd6f" />
      <ellipse cx="55" cy="64" rx="17" ry="12" fill="#d9edc3" />
      <circle cx="42" cy="31" r="12" fill="#86bd6f" />
      <circle cx="68" cy="31" r="12" fill="#86bd6f" />
      <circle cx="42" cy="30" r="9" fill="#f7fbf0" />
      <circle cx="68" cy="30" r="9" fill="#f7fbf0" />
      <circle cx="43" cy="31" r="4.6" fill="#33402c" />
      <circle cx="69" cy="31" r="4.6" fill="#33402c" />
      <circle cx="44.6" cy="29.4" r="1.6" fill="#fff" />
      <circle cx="70.6" cy="29.4" r="1.6" fill="#fff" />
      <ellipse cx="36" cy="52" rx="5" ry="3.5" fill="#e8a087" opacity="0.5" />
      <ellipse cx="74" cy="52" rx="5" ry="3.5" fill="#e8a087" opacity="0.5" />
      <path d="M45 56 Q55 65 65 56" stroke="#3d2817" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}