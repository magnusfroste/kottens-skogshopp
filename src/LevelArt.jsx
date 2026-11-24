// Lilla bilden på varje nivåkort: visar vad banan går ut på utan en mening text.
import SymbolIcon from './symbols.jsx';
import Dots from './Dots.jsx';

export default function LevelArt({ level }) {
  const id = level.id;
  if (level.track === 'math') {
    return <span className="level-art art-math" aria-hidden="true">{id === '3' ? '5−2' : id === '2' ? '7+5' : '2+1'}</span>;
  }
  if (level.track === 'match') {
    return (
      <span className="level-art" aria-hidden="true">
        {id === '3' ? (
          <>
            <SymbolIcon id="fjarl" color="#9b6bc4" />
            <SymbolIcon id="fjarl" color="#9b6bc4" mirror />
          </>
        ) : id === '2' ? (
          <>
            <SymbolIcon id="lov" color="#6aa05e" />
            <SymbolIcon id="lov" color="#e07a5f" />
          </>
        ) : (
          <>
            <SymbolIcon id="lov" color="#6aa05e" />
            <SymbolIcon id="lov" color="#6aa05e" />
          </>
        )}
      </span>
    );
  }
  if (level.track === 'pattern') {
    const row = id === 'p3' ? ['lov', 'blom', 'bar'] : id === 'p2' ? ['lov', 'lov', 'blom'] : ['lov', 'blom', 'lov'];
    const colors = ['#6aa05e', '#d95f8a', '#4f86c6'];
    return (
      <span className="level-art" aria-hidden="true">
        {row.map((s, i) => <SymbolIcon key={i} id={s} color={colors[i % 3]} />)}
      </span>
    );
  }
  if (level.track === 'count') {
    return (
      <span className="level-art" aria-hidden="true">
        {id === 'a2' ? (
          <>
            <span className="art-num">4</span>
            <Dots n={4} />
          </>
        ) : id === 'a3' ? (
          <>
            <Dots n={5} />
            <span className="art-num">5</span>
          </>
        ) : (
          <Dots n={3} />
        )}
      </span>
    );
  }
  return null;
}
