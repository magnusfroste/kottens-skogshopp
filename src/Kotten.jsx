// Kotten: Skolappars figur – samma Kotten som på skolappar.org, hämtad som SVG och visad med <img>.
// Filerna i public/kotten/ kommer från https://www.skolappar.org/kotten/<mood>.svg (fria att använda).
// mood: 'hej' (välkommen) | 'vantar' (barnets tur) | 'granskar' (ny fråga, titta noga)
//     | 'godkand' (rätt svar) | 'jublar' (nivå klar) | 'forsok' (prova igen) | 'sover' (paus)
const FILE = {
  hej: 'hej',
  vantar: 'vantar',
  granskar: 'granskar',
  godkand: 'godkand',
  jublar: 'jublar',
  forsok: 'forsok',
  sover: 'sover',
  // gamla namn, så inget går sönder
  glad: 'vantar',
  hopp: 'godkand',
  fel: 'forsok',
  stjarna: 'jublar',
};

export default function Kotten({ mood = 'vantar', className = '' }) {
  const file = FILE[mood] || 'vantar';
  return (
    <img
      className={`kotten-svg mood-${file} ${className}`}
      src={`${import.meta.env.BASE_URL}kotten/${file}.svg`}
      alt="Kotten"
    />
  );
}
