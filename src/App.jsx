import { useCallback, useEffect, useRef, useState } from 'react';
import Kotten from './Kotten.jsx';
import Grodan from './Grodan.jsx';
import SymbolIcon from './symbols.jsx';
import TaskRow from './TaskRow.jsx';
import Dots from './Dots.jsx';
import LevelArt from './LevelArt.jsx';
import Treasures from './Treasures.jsx';
import { newTreasure } from './forest.js';
import { makeSpots } from './spots.js';
import {
  TRACKS,
  GOAL,
  makeTask,
  taskSpeech,
  hintFor,
  praise,
  loadSave,
  writeSave,
  tone,
  speak,
  stopSpeech,
} from './game.js';

// Skolappar's snippet (kotten.js from skolappar.org, loaded in index.html) counts rounds for
// class mode; nothing else is sent.
const report = (name, value) => window.skolappar?.event(name, value);

// Kotten börjar på vänstra stranden och ska över bäcken till Grodan.
const START = { wide: { x: 9, y: 66 }, tall: { x: 8, y: 88 } };
const FRIEND = { wide: { x: 91, y: 46 }, tall: { x: 52, y: 14 } };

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

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M8 5 L19 12 L8 19 Z" fill="currentColor" strokeLinejoin="round" />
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

function StoneShape() {
  return (
    <svg viewBox="0 0 100 84" className="stone-svg" aria-hidden="true">
      <path
        d="M14 62 C4 46 12 22 32 14 C50 6 76 8 88 24 C98 38 94 60 78 70 C58 82 26 78 14 62 Z"
        fill="var(--stone)"
        stroke="var(--stone-edge)"
        strokeWidth="4"
      />
      <path d="M28 26 C36 18 52 16 62 20" stroke="var(--stone-light)" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Stone({ label, state, onPick, slot, index, children }) {
  return (
    <button
      type="button"
      className={`stone ${state || ''}`}
      style={{ left: `${slot.x}%`, top: `${slot.y}%`, '--delay': `${index * 80}ms` }}
      onClick={() => onPick(index)}
      aria-label={label}
    >
      <span className="stone-inner">
        <StoneShape />
        {children}
        {state === 'right' && <span className="stone-mark ok" aria-hidden="true">✓</span>}
        {state === 'wrong' && <span className="stone-mark no" aria-hidden="true">✗</span>}
      </span>
    </button>
  );
}

export default function App() {
  const wide = useWide();
  const shape = wide ? 'wide' : 'tall';
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState('start');
  const [level, setLevel] = useState(TRACKS[0].levels[0]);
  const [task, setTask] = useState(null);
  const [spots, setSpots] = useState([]);
  const [progress, setProgress] = useState(0);
  const [heat, setHeat] = useState(0);
  const [streak, setStreak] = useState(0);
  const [tries, setTries] = useState(0);
  const [pos, setPos] = useState(START.wide);
  const [perch, setPerch] = useState(null);
  const [mood, setMood] = useState('vantar');
  const [hopping, setHopping] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [gift, setGift] = useState(null);
  const [stoneState, setStoneState] = useState({});
  const [locked, setLocked] = useState(false);
  const timers = useRef([]);
  const firstTry = useRef(0); // tasks right at the first try this crossing, for the round report
  const sceneRef = useRef(null);
  const boxRef = useRef({ w: 0, h: 0 });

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

  // Scenens storlek i pixlar behövs för att stenarna ska hamna lagom långt ifrån
  // varandra. Första gången scenen finns läggs stenarna om.
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return undefined;
    const measure = () => {
      const before = boxRef.current;
      boxRef.current = { w: el.clientWidth, h: el.clientHeight };
      if (!before.w && boxRef.current.w && screen === 'play' && !locked) {
        setSpots(makeSpots(START[shape], FRIEND[shape], wide, boxRef.current));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [screen, shape, wide, locked]);

  // Vid rotation: banan ritas om från stranden, så scenen alltid hänger ihop.
  useEffect(() => {
    if (screen === 'play' && !locked) {
      setPos(START[shape]);
      setSpots(makeSpots(START[shape], FRIEND[shape], wide, boxRef.current));
      setPerch(null);
    }
  }, [wide]); // eslint-disable-line react-hooks/exhaustive-deps

  const startLevel = useCallback(
    (l) => {
      clearTimers();
      const start = START[shape];
      const first = makeTask(l, 0);
      setLevel(l);
      setTask(first);
      // Scenen mäts om när den dyker upp igen, så stenarna inte ärver gamla mått.
      boxRef.current = { w: 0, h: 0 };
      setSpots(makeSpots(start, FRIEND[shape], wide, boxRef.current));
      setProgress(0);
      setHeat(0);
      setStreak(0);
      setTries(0);
      setPos(start);
      setPerch(null);
      setMood('granskar');
      setFeedback(null);
      setGift(null);
      setStoneState({});
      setLocked(false);
      setHopping(false);
      setScreen('play');
      firstTry.current = 0;
      report('round_start');
      const track = TRACKS.find((t) => t.levels.some((x) => x.id === l.id));
      if (track) report('level', track.levels.findIndex((x) => x.id === l.id) + 1);
      if (save.sound) speak(taskSpeech(first));
    },
    [clearTimers, save.sound, shape, wide],
  );

  const goHome = useCallback(() => {
    clearTimers();
    stopSpeech();
    setScreen('start');
    setTask(null);
    setFeedback(null);
    setStoneState({});
  }, [clearTimers]);

  const toggleSound = () => {
    if (save.sound) stopSpeech();
    setSave((s) => ({ ...s, sound: !s.sound }));
  };

  const onPick = (index) => {
    if (locked || !task || screen !== 'play') return;

    const chosen = task.options[index];
    const isRight = task.kind === 'math' ? chosen === task.answer : Boolean(chosen?.correct);

    if (isRight) {
      const landing = spots[index] || START[shape];
      setLocked(true);
      setStoneState({ [index]: 'right' });
      setMood('godkand');
      setHopping(true);
      setPos(landing);
      setPerch(landing);
      const next = progress + 1;
      if (tries === 0) firstTry.current += 1;
      if (next >= GOAL) report('round_done', Math.round((100 * firstTry.current) / GOAL));
      const newStreak = tries === 0 ? streak + 1 : 0;
      // Tre rätt i rad utan att gissa: Kotten jublar lite extra.
      const cheer = newStreak > 0 && newStreak % 3 === 0;
      setFeedback({ kind: 'ok', text: cheer ? `${newStreak} i rad! Snyggt!` : praise() });
      tone(cheer ? [[660, 0.1], [880, 0.1], [1047, 0.22]] : [[660, 0.12], [880, 0.2]], save.sound);
      const newHeat = newStreak >= 3 ? Math.min(2, heat + 1) : heat;

      later(() => {
        setHopping(false);
        if (next >= GOAL) {
          setPos(FRIEND[shape]);
          setMood('jublar');
          setFeedback({ kind: 'ok', text: 'Äntligen framme! Hej Grodan!' });
          tone([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.3]], save.sound);
          const found = newTreasure();
          setGift(found);
          setSave((s) => ({
            ...s,
            stars: { ...s.stars, [level.id]: (s.stars[level.id] || 0) + 1 },
            treasures: [...(s.treasures || []), found].slice(-40),
          }));
          later(() => setScreen('win'), 1000);
        } else {
          setProgress(next);
          setStreak(newStreak);
          setHeat(newHeat);
          setTries(0);
          setTask(makeTask(level, newHeat, task));
          setSpots(makeSpots(landing, FRIEND[shape], wide, boxRef.current));
          setMood('vantar');
          setFeedback(null);
          setStoneState({});
          setLocked(false);
        }
      }, 950);
    } else {
      const newTries = tries + 1;
      setTries(newTries);
      report('hint');
      setStreak(0);
      if (newTries >= 3) setHeat((h) => Math.max(0, h - 1));
      setStoneState({ [index]: 'wrong' });
      setMood('forsok');
      setFeedback({ kind: 'no', text: hintFor(task, newTries) });
      tone([[220, 0.25]], save.sound);
      later(() => {
        setStoneState((s) => (s[index] === 'wrong' ? {} : s));
        setMood('vantar');
      }, 700);
    }
  };

  const readTask = () => task && speak(taskSpeech(task));
  const how = 'Tryck på rätt sten och hoppa till Grodan!';
  const allLevels = TRACKS.flatMap((t) => t.levels);
  const nextLevel = allLevels.find((l) => !(save.stars[l.id] > 0)) || allLevels[0];
  const started = allLevels.some((l) => save.stars[l.id] > 0);

  return (
    <div className="game">
      {screen === 'start' && (
        <main className="start">
          <header className="start-head">
            <div>
              <h1>Kottens skogshopp</h1>
              <p className="tagline">Hoppa över bäcken till Grodan!</p>
            </div>
            <button type="button" className="round-btn" onClick={toggleSound} aria-pressed={save.sound} aria-label={save.sound ? 'Stäng av ljud' : 'Sätt på ljud'}>
              <SoundIcon on={save.sound} />
            </button>
          </header>

          <div className="how">
            <span className="how-art" aria-hidden="true">
              <span className="how-stone"><StoneShape /><SymbolIcon id="stjarna" color="#f4c95d" /></span>
              <span className="how-arrow">→</span>
              <Grodan className="how-grodan" />
              <span className="how-arrow">→</span>
              <SymbolIcon id="bar" color="#d95f8a" className="how-treasure" />
            </span>
            <span className="how-text">{how}</span>
            <button type="button" className="speak-btn" onClick={() => speak(how)} aria-label="Lyssna på instruktionen">
              <PlayIcon />
            </button>
          </div>

          <button type="button" className="big-btn continue-btn" onClick={() => startLevel(nextLevel)}>
            <PlayIcon />
            {started ? `Fortsätt: ${nextLevel.name}` : 'Börja spela'}
          </button>

          <h2 className="start-heading">
            {started ? 'Välj bana' : 'Fyra banor att hoppa'}
          </h2>

          <div className="tracks">
            {TRACKS.map((track) => (
              <section key={track.id} className={`track ${track.id}`}>
                <header className="track-head">
                  <span className="track-badge" aria-hidden="true">
                    {track.id === 'match' ? (
                      <SymbolIcon id="fjarl" color="#9b6bc4" />
                    ) : track.id === 'pattern' ? (
                      <span className="track-pattern">
                        <SymbolIcon id="lov" color="#6aa05e" />
                        <SymbolIcon id="blom" color="#e3b341" />
                        <SymbolIcon id="lov" color="#6aa05e" />
                      </span>
                    ) : track.id === 'count' ? (
                      <Dots n={4} color="#4f86c6" />
                    ) : (
                      <span className="track-number">1+1</span>
                    )}
                  </span>
                  <h2 className="track-name">{track.name}</h2>
                </header>
                <div className="levels">
                  {track.levels.map((l) => (
                    <button key={l.id} type="button" className="level-card" onClick={() => startLevel(l)} aria-label={`${l.name}. ${l.info}`}>
                      <span className="level-name">{l.name}</span>
                      <LevelArt level={l} />
                      <span className="level-stars" aria-label={`${save.stars[l.id] || 0} stjärnor`}>
                        <Star />
                        <span>{save.stars[l.id] || 0}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <Treasures
            items={save.treasures}
            onRead={() => speak(`Du har samlat ${save.treasures.length === 0 ? 'inga skatter i skogen.' : `${save.treasures.length} ${save.treasures.length === 1 ? 'skatt' : 'skatter'} i skogen.`}`)}
          />

          <p className="rostkredit"><a href="larare.html#rosten">Röst: ElevenLabs</a></p>

          <details className="vuxen">
            <summary>För dig som är vuxen</summary>
            <p>
              Kottens skogshopp tränar taluppfattning och mönster igenkänning enligt Lgr22:
              centralt innehåll MA.1–3.1.1 (naturliga tal och deras egenskaper), MA.1–3.1.6
              (rimlighetsbedömning) och MA.1–3.2.3 (geometriska mönster). Tänkt för förskoleklass
              till årskurs 2.
            </p>
            <p>
              Fyra banor: räkna (plus och minus), hitta samma symbol, fortsätt mönstret och samma
              antal. Barnet får ett tydligt svar direkt, ett försök till och stjärnor som sparas på
              enheten. Inget konto, ingen spårning och inget skickas någonstans – framsteg ligger i
              webbläsarens localStorage. Alla repliker är inlästa på svenska och spelas från appens
              egna filer, så appen fungerar utan internet.
            </p>
            <p>
              Rösten är gjord med ElevenLabs. Mer om rösten, källor och licenser finns på{' '}
              <a href="larare.html">sidan för lärare</a>. Version 6 · uppdaterad 4 december 2026.
            </p>
            <p><a href="https://www.skolappar.org/app/kottens-skogshopp">Mer om appen på Skolappar</a></p>
          </details>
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

          <TaskRow task={task} onRead={readTask} />

          <section ref={sceneRef} className={`scene ${shape}`} aria-label="Bäcken med stenar och Grodan på andra sidan">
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

            {perch && (
              <div className="perch-stone" style={{ left: `${perch.x}%`, top: `${perch.y}%` }} aria-hidden="true">
                <StoneShape />
              </div>
            )}

            <div
              className={`friend ${progress >= GOAL - 3 ? 'near' : ''}`}
              style={{ left: `${FRIEND[shape].x}%`, top: `${FRIEND[shape].y}%` }}
            >
              <span className="friend-glow" aria-hidden="true" />
              <Grodan />
            </div>

            {task.options.map((option, i) => (
              <Stone
                key={`${progress}-${i}`}
                index={i}
                slot={spots[i] || START[shape]}
                state={stoneState[i]}
                onPick={onPick}
                label={task.kind === 'math' ? `Sten med talet ${option}` : task.kind === 'count' ? (option.kind === 'num' ? `Sten med siffran ${option.n}` : `Sten med ${option.n} prickar`) : `Sten med ${option.name}`}
              >
                {task.kind === 'count' ? (
                  option.kind === 'num' ? <span className="stone-number">{option.n}</span> : <span className="stone-dots"><Dots n={option.n} color="#4f86c6" /></span>
                ) : task.kind !== 'math' ? (
                  <SymbolIcon id={option.symbol} color={option.color} mirror={option.mirror} className="stone-symbol" />
                ) : (
                  <span className="stone-number">{option}</span>
                )}
              </Stone>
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
              ) : task.kind === 'pattern' ? (
                'Vad kommer nu?'
              ) : task.kind === 'match' ? (
                'Hitta samma!'
              ) : task.kind === 'count' ? (
                'Samma antal!'
              ) : (
                'Räkna!'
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
            <Kotten mood="jublar" />
            <Grodan className="win-friend" />
            <Star className="win-star" />
          </div>
          <h2>Du klarade det!</h2>
          <p>High five! Kotten är framme hos Grodan.</p>
          {gift && (
            <p className="win-gift">
              <span className="gift-symbol" aria-hidden="true">
                <SymbolIcon id={gift.symbol} color={gift.color} />
              </span>
              Ny skatt: {gift.name}!
            </p>
          )}
          <p className="win-stars">
            <Star /> Stjärnor i {level.name}: <strong>{save.stars[level.id] || 0}</strong>
          </p>
          <div className="win-buttons">
            <button type="button" className="big-btn" onClick={() => startLevel(level)}>Spela igen</button>
            <button type="button" className="big-btn alt" onClick={goHome}>Byt bana</button>
          </div>
          <button type="button" className="speak-btn" onClick={() => speak(`Du klarade det! Kotten är framme hos Grodan. Du fick en stjärna${gift ? ` och hittade ${gift.name} till skogsskatten` : ''}!`)} aria-label="Läs upp">
            <SpeakerIcon />
          </button>
        </main>
      )}
    </div>
  );
}