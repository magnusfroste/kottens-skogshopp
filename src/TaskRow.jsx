// Uppgiften högst upp i spelet: räknetal, jämförelsesymbol eller mönsterrad.
import SymbolIcon from './symbols.jsx';
import Dots from './Dots.jsx';

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
      <path d="M16 9 C18 11 18 13 16 15 M18.5 6.5 C21.5 9.5 21.5 14.5 18.5 17.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function TaskRow({ task, onRead }) {
  return (
    <section className="task-row" aria-live="polite">
      {task.kind === 'pattern' && (
        <div className="pattern-task">
          <div className="pattern-row">
            {task.shown.map((s, i) => (
              <span className="pattern-item" key={i}>
                <SymbolIcon id={s.symbol} color={s.color} />
              </span>
            ))}
            <span className="pattern-item slot" aria-label="Här saknas en symbol">
              ?
            </span>
          </div>
          <p className="task pattern-question">Vad kommer nu?</p>
        </div>
      )}

      {task.kind === 'match' && (
        <div className="match-task">
          <span className="match-symbol" aria-hidden="true">
            <SymbolIcon id={task.target.symbol} color={task.target.color} mirror={task.target.mirror} />
          </span>
          <p className="task match-question">Hitta samma!</p>
        </div>
      )}

      {task.kind === 'count' && (
        <div className="count-task">
          <span className="count-target" key={`${task.target.kind}-${task.target.n}`}>
            {task.target.kind === 'num' ? <span className="count-num">{task.target.n}</span> : <Dots n={task.target.n} color="#4f86c6" />}
          </span>
        </div>
      )}

      {task.kind === 'math' && (
        <p className="task">
          {task.a} {task.op} {task.b} <span className="task-eq">= ?</span>
        </p>
      )}

      <button type="button" className="speak-btn big" onClick={onRead} aria-label="Läs upp uppgiften">
        <SpeakerIcon />
      </button>
    </section>
  );
}
