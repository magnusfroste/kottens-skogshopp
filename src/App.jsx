import { useCallback, useEffect, useRef, useState } from 'react';
import Kotten from './Kotten.jsx';
import {
  LEVELS,
  GOAL,
  makeTask,
  taskSpeech,
  hintFor,
  praise,
  loadSave,
  writeSave,
  tone,
  speak,
} from './game.js';

// Platser i scenen, i procent. Liggande och stående läge.
const SLOTS = {
  wide: [
    { x: 32, y: 62 },
    { x: 48, y: 42 },
    { x: 64, y: 66 },
    { x: 80, y: 46 },
  ],
  tall: [
    { x: 34, y: 70 },
    { x: 70, y: 70 },
    { x: 34, y: 42 },
    { x: 70, y: 42 },
  ],
};
const HOME = { wide: { x: 9, y: 66 }, tall: { x: 10, y: 88 } };
const GOAL_POS = { wide: { x: 94, y: 52 }, tall: { x: 91, y: 16 } };

function useWide() {
  const query = '(min-aspect-ratio: 1/1)';
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return wide;
}

function Star({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={`star-svg ${className}`} aria-hidden="true">
      <path
        d="M20 3 L25 14.5 L37.5 16 L28.5 24.5 L31 37 L20 30.8 L9 37 L11.5 24.5 L2.5 16 L15 14.5 Z"
        fill="#f4c95d"
        stroke="#d9a13b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Tree({ style }) {
  return (
    <svg viewBox="0 0 60 90" className="tree" style={style} aria-hidden="true">
      <rect x="26" y="66" width="8" height="20" rx="3" fill="#7c5a3a" />
      <path d="M30 4 L48 34 L12 34 Z" fill="#4f7f4a" />
      <path d="M30 20 L52 54 L8 54 Z" fill="#5b8f54" />
      <path d="M30 38 L56 74 L4 74 Z" fill="#6aa05e" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 9 H8 L13 4 V20 L8 15 H4 Z" fill="currentColor" />
      <path d="M16 8 Q19 12 16 16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M18.5 5.5 Q23 12 18.5 18.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 9 H8 L13 4 V20 L8 15 H4 Z" fill="currentColor" />
      {on ? (
        <path d="M16 8 Q19 12 16 16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M16 9 L22 15 M22 9 L16 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

function Stone({ value, state, onPick, slot }) {
  return (
    <button
      type="button"
      className={`stone ${state || ''}`}
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
      onClick={() => onPick(value)}
      aria-label={`Sten med talet ${value}`}
    >
      <svg viewBox="0 0 100 84" className="stone-svg" aria-hidden="true">
        <path
          d="M14 62 C4 46 12 22 32 14 C50 6 76 8 88 24 C98 38 94 60 78 70 C58 82 26 78 14 62 Z"
          fill="var(--stone)"
          stroke="var(--stone-edge)"
          strokeWidth="4"
        />
        <path d="M28 26 C36 18 52 16 62 20" stroke="var(--stone-light)" strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>
      <span className="stone-number">{value}</span>
      {state === 'right' && <span className="stone-mark ok" aria-hidden="true">✓</span>}
      {state === 'wrong' && <span className="stone-mark no" aria-hidden="true">✗</span>}
    </button>
  );
}

export default function App() {
  const wide = useWide();
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState('start');
  const [level, setLevel] = useState(LEVELS[0]);
  const [task, setTask] = useState(null);
  const [progress, setProgress] = useState(0);
  const [heat, setHeat] = useState(0);
  const [streak, setStreak] = useState(0);
  const [tries, setTries] = useState(0);
  const [pos, setPos] = useState(HOME.wide);
  const [mood, setMood] = useState('glad');
  const [hopping, setHopping] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [stoneState, setStoneState] = useState({});
  const [locked, setLocked] = useState(false);
  const timers = useRef([]);

  const later = useCallback((fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);
  useEffect(() => writeSave(save), [save]);

  // Vid rotation: Kotten tillbaka till sin plats, så scenen alltid hänger ihop.
  useEffect(() => {
    if (screen === 'play' && !locked) setPos(HOME[wide ? 'wide' : 'tall']);
  }, [wide]); // eslint-disable-line react-hooks/exhaustive-deps

  const startLevel = useCallback(
    (l) => {
      clearTimers();
      const first = makeTask(l, 0);
      setLevel(l);
      setTask(first);
      setProgress(0);
      setHeat(0);
      setStreak(0);
      setTries(0);
      setPos(HOME[wide ? 'wide' : 'tall']);
      setMood('glad');
      setFeedback(null);
      setStoneState({});
      setLocked(false);
      setScreen('play');
      if (save.sound) speak(taskSpeech(first));
    },
    [clearTimers, save.sound, wide],
  );

  const goHome = useCallback(() => {
    clearTimers();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setScreen('start');
    setTask(null);
    setFeedback(null);
    setStoneState({});
  }, [clearTimers]);

  const toggleSound = () => setSave((s) => ({ ...s, sound: !s.sound }));

  const onPick = (value) => {
    if (locked || !task || screen !== 'play') return;
    const index = task.options.indexOf(value);
    const shape = wide ? 'wide' : 'tall';

    if (value === task.answer) {
      setLocked(true);
      setStoneState({ [index]: 'right' });
      setMood('hopp');
      setHopping(true);
      setPos(SLOTS[shape][index]);
      setFeedback({ kind: 'ok', text: praise() });
      tone([[660, 0.12], [880, 0.2]], save.sound);

      const next = progress + 1;
      const newStreak = tries === 0 ? streak + 1 : 0;
      const newHeat = newStreak >= 3 ? Math.min(2, heat + 1) : heat;

      later(() => {
        setHopping(false);
        if (next >= GOAL) {
          setPos(GOAL_POS[shape]);
          setMood('stjarna');
          tone([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.3]], save.sound);
          setSave((s) => ({ ...s, stars: { ...s.stars, [level.id]: (s.stars[level.id] || 0) + 1 } }));
          later(() => setScreen('win'), 800);
        } else {
          setProgress(next);
          setStreak(newStreak);
          setHeat(newHeat);
          setTries(0);
          setTask(makeTask(level, newHeat, task));
          setPos(HOME[shape]);
          setMood('glad');
          setFeedback(null);
          setStoneState({});
          setLocked(false);
        }
      }, 950);
    } else {
      const newTries = tries + 1;
      setTries(newTries);
      setStreak(0);
      if (newTries >= 3) setHeat((h) => Math.max(0, h - 1));
      setStoneState({ [index]: 'wrong' });
      setMood('fel');
      setFeedback({ kind: 'no', text: hintFor(task, newTries) });
      tone([[220, 0.25]], save.sound);
      later(() => {
        setStoneState((s) => (s[index] === 'wrong' ? {} : s));
        setMood('glad');
      }, 700);
    }
  };

  const readTask = () => task && speak(taskSpeech(task));
  const shape = wide ? 'wide' : 'tall';

  return (
    <div className="game">
      {screen === 'start' && (
        <main className="start">
          <header className="start-head">
            <div className="start-kotten">
              <Kotten mood="glad" />
            </div>
            <div>
              <h1>Kottens skogshopp</h1>
              <p className="tagline">Hjälp Kotten över bäcken!</p>
            </div>
            <button type="button" className="round-btn" onClick={toggleSound} aria-pressed={save.sound} aria-label={save.sound ? 'Stäng av ljud' : 'Sätt på ljud'}>
              <SoundIcon on={save.sound} />
            </button>
          </header>

          <p className="how">
            Tryck på stenen med rätt svar, så hoppar Kotten dit. Tio rätt och Kotten är framme!
            <button type="button" className="speak-btn" onClick={() => speak('Tryck på stenen med rätt svar, så hoppar Kotten dit. Tio rätt och Kotten är framme!')} aria-label="Läs upp instruktionen">
              <SpeakerIcon />
            </button>
          </p>

          <div className="levels">
            {LEVELS.map((l) => (
              <button key={l.id} type="button" className="level-card" onClick={() => startLevel(l)}>
                <span className="level-name">{l.name}</span>
                <span className="level-info">{l.info}</span>
                <span className="level-stars" aria-label={`${save.stars[l.id] || 0} stjärnor`}>
                  <Star />
                  <span>{save.stars[l.id] || 0}</span>
                </span>
              </button>
            ))}
          </div>
        </main>
      )}

      {screen === 'play' && task && (
        <main className="play">
          <header className="topbar">
            <button type="button" className="round-btn" onClick={goHome} aria-label="Tillbaka till startsidan">
              <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
                <path d="M12 3 L21 11 H18 V20 H14 V14 H10 V20 H6 V11 H3 Z" fill="currentColor" />
              </svg>
            </button>
            <span className="level-label">{level.name}</span>
            <button type="button" className="round-btn" onClick={toggleSound} aria-pressed={save.sound} aria-label={save.sound ? 'Stäng av ljud' : 'Sätt på ljud'}>
              <SoundIcon on={save.sound} />
            </button>
          </header>

          <section className="task-row" aria-live="polite">
            <p className="task">
              {task.a} {task.op} {task.b} <span className="task-eq">= ?</span>
            </p>
            <button type="button" className="speak-btn big" onClick={readTask} aria-label="Läs upp uppgiften">
              <SpeakerIcon />
            </button>
          </section>

          <section className={`scene ${shape}`} aria-label="Bäcken med stenar">
            <div className="sun" aria-hidden="true" />
            <div className="trees" aria-hidden="true">
              <Tree style={{ left: '2%', width: '9%' }} />
              <Tree style={{ left: '14%', width: '7%' }} />
              <Tree style={{ left: '38%', width: '8%' }} />
              <Tree style={{ left: '62%', width: '7%' }} />
              <Tree style={{ left: '84%', width: '9%' }} />
            </div>
            <div className="water" aria-hidden="true">
              <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="waves">
                <path d="M6 18 Q14 14 22 18 T38 18 T54 18 T70 18 T86 18" />
                <path d="M12 34 Q20 30 28 34 T44 34 T60 34 T76 34 T92 34" />
                <path d="M8 48 Q16 44 24 48 T40 48 T56 48 T72 48 T88 48" />
              </svg>
            </div>
            <div className="goal" style={{ left: `${GOAL_POS[shape].x}%`, top: `${GOAL_POS[shape].y}%` }} aria-hidden="true">
              <Star className="goal-star" />
            </div>

            {task.options.map((value, i) => (
              <Stone key={`${progress}-${i}`} value={value} slot={SLOTS[shape][i]} state={stoneState[i]} onPick={onPick} />
            ))}

            <div className={`kotten ${hopping ? 'hopping' : ''} ${mood === 'fel' ? 'shaking' : ''}`} style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
              <div className="kotten-shadow" aria-hidden="true" />
              <Kotten mood={mood} />
            </div>
          </section>

          <footer className="bottombar">
            <p className={`feedback ${feedback ? feedback.kind : ''}`} aria-live="polite">
              {feedback ? (
                <>
                  <span className="mark" aria-hidden="true">{feedback.kind === 'ok' ? '✓' : '✗'}</span> {feedback.text}
                </>
              ) : (
                'Var är rätt svar?'
              )}
            </p>
            <div className="progress" role="status" aria-label={`${progress} av ${GOAL} rätt`}>
              <span className="progress-text">Rätt: {progress} av {GOAL}</span>
              <span className="dots" aria-hidden="true">
                {Array.from({ length: GOAL }, (_, i) => (
                  <span key={i} className={`dot ${i < progress ? 'done' : ''}`} />
                ))}
              </span>
            </div>
          </footer>
        </main>
      )}

      {screen === 'win' && (
        <main className="win">
          <div className="win-kotten">
            <Kotten mood="stjarna" />
            <Star className="win-star" />
          </div>
          <h2>Du klarade det!</h2>
          <p>Kotten kom över bäcken. Du fick en stjärna!</p>
          <p className="win-stars">
            <Star /> Stjärnor i {level.name}: <strong>{save.stars[level.id] || 0}</strong>
          </p>
          <div className="win-buttons">
            <button type="button" className="big-btn" onClick={() => startLevel(level)}>Spela igen</button>
            <button type="button" className="big-btn alt" onClick={goHome}>Välj nivå</button>
          </div>
          <button type="button" className="speak-btn" onClick={() => speak('Du klarade det! Kotten kom över bäcken. Du fick en stjärna!')} aria-label="Läs upp">
            <SpeakerIcon />
          </button>
        </main>
      )}
    </div>
  );
}