// Spelmotor för Kottens skogshopp: nivåer, uppgifter, ljud och sparande.

export const LEVELS = [
  { id: 1, track: 'math', name: 'Plus till 10', info: 'Addition upp till 10', op: '+', max: 10 },
  { id: 2, track: 'math', name: 'Plus till 20', info: 'Addition upp till 20', op: '+', max: 20 },
  { id: 3, track: 'math', name: 'Minus till 10', info: 'Subtraktion upp till 10', op: '−', max: 10 },
];

// Skogens symboler – används av symbolbanan (likhetsträning).
export const SYMBOLS = [
  { id: 'lov', def: 'lövet', chiral: true },
  { id: 'fjad', def: 'fjädern', chiral: true },
  { id: 'fjarl', def: 'fjärilen', chiral: true },
  { id: 'blom', def: 'blomman', chiral: false },
  { id: 'svamp', def: 'svampen', chiral: false },
  { id: 'ollon', def: 'ekollonet', chiral: false },
  { id: 'bar', def: 'blåbäret', chiral: false },
  { id: 'stjarna', def: 'stjärnan', chiral: false },
];

export const MATCH_COLORS = ['#e07a5f', '#6aa05e', '#4f86c6', '#e3b341', '#9b6bc4', '#d95f8a'];

export const MATCH_LEVELS = [
  { id: 'm1', track: 'match', heat: 0, name: 'Likadana', info: 'Hitta samma symbol' },
  { id: 'm2', track: 'match', heat: 1, name: 'Samma färg', info: 'Form och färg ska stämma' },
  { id: 'm3', track: 'match', heat: 2, name: 'Spegelvänd', info: 'Leta noga – en är spegelvänd' },
];

export const TRACKS = [
  { id: 'math', name: 'Bana 1 · Sifferslingan', info: 'Räkna plus och minus – sten för sten mot Grodan.', levels: LEVELS },
  { id: 'match', name: 'Bana 2 · Symbolstigen', info: 'Hitta den sten som har samma symbol som Kotten visar.', levels: MATCH_LEVELS },
];

export const GOAL = 10;

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rnd(arr.length)];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// heat: 0 = lätt, 1 = lagom, 2 = svårare. Följer barnet.
function makeNumbers(level, heat) {
  if (level.op === '+') {
    const cap = heat === 0 ? Math.min(5, level.max) : heat === 1 ? Math.min(10, level.max) : level.max;
    const sum = 2 + rnd(cap - 1);
    const a = 1 + rnd(sum - 1);
    return { a, b: sum - a, answer: sum };
  }
  const cap = heat === 0 ? 5 : level.max;
  const a = 2 + rnd(cap - 1);
  const b = 1 + rnd(a);
  return { a, b, answer: a - b };
}

function makeOptions(answer, level) {
  const near = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3, answer + 10, answer - 10];
  const set = new Set([answer]);
  for (const n of shuffle(near)) {
    if (set.size >= 4) break;
    if (n >= 0 && n <= level.max) set.add(n);
  }
  while (set.size < 4) set.add(rnd(level.max + 1));
  return shuffle([...set]);
}

// Symbolbanan: barnet ska hitta stenen som är likadan som den Kotten visar.
// Några lockar med samma form men annan färg, och på svåraste nivån en
// spegelvänd kopia – som alltså inte är likadan.
function makeMatchTask(level, previous) {
  const heat = level.heat || 0;
  let symbol;
  let color;
  let guard = 0;
  do {
    symbol = pick(SYMBOLS);
    color = pick(MATCH_COLORS);
    guard++;
  } while (
    previous &&
    previous.kind === 'match' &&
    previous.target.symbol === symbol.id &&
    previous.target.color === color &&
    guard < 20
  );

  const target = { symbol: symbol.id, name: symbol.def, color, mirror: false, correct: true };
  const options = [target];
  const seen = new Set([`${symbol.id}|${color}|0`]);

  const add = (option) => {
    const key = `${option.symbol}|${option.color}|${option.mirror ? 1 : 0}`;
    if (seen.has(key) || options.length >= 4) return;
    seen.add(key);
    options.push(option);
  };

  if (heat >= 2 && symbol.chiral) {
    add({ symbol: symbol.id, name: symbol.def, color, mirror: true });
  }
  if (heat >= 1) {
    add({ symbol: symbol.id, name: symbol.def, color: pick(MATCH_COLORS.filter((c) => c !== color)), mirror: false });
  }
  let fill = 0;
  while (options.length < 4 && fill < 80) {
    fill++;
    const other = pick(SYMBOLS);
    if (other.id === symbol.id) continue;
    add({ symbol: other.id, name: other.def, color: pick(MATCH_COLORS), mirror: false });
  }

  return { kind: 'match', level: level.id, target, options: shuffle(options), text: `lika som ${symbol.def}` };
}

export function makeTask(level, heat, previous) {
  if (level.track === 'match') return makeMatchTask(level, previous);

  let task;
  let guard = 0;
  do {
    const { a, b, answer } = makeNumbers(level, heat);
    task = { kind: 'math', a, b, op: level.op, answer, options: makeOptions(answer, level), text: `${a} ${level.op} ${b}` };
    guard++;
  } while (previous && previous.kind === 'math' && task.text === previous.text && guard < 20);
  return task;
}

export function taskSpeech(task) {
  if (task.kind === 'match') {
    return `Hitta den sten som är likadan som ${task.target.name}.`;
  }
  const word = task.op === '+' ? 'plus' : 'minus';
  return `${task.a} ${word} ${task.b}. Vad blir det?`;
}

export function hintFor(task, tries) {
  if (task.kind === 'match') {
    if (tries >= 3) return `Ledtråd: leta efter ${task.target.name} i samma färg.`;
    return 'Nästan! Titta på formen och färgen.';
  }
  if (tries >= 3) {
    return task.op === '+'
      ? `Ledtråd: svaret är större än ${task.a}.`
      : `Ledtråd: svaret är mindre än ${task.a}.`;
  }
  return task.op === '+'
    ? `Nästan! Börja på ${task.a} och räkna ${task.b} steg framåt.`
    : `Nästan! Börja på ${task.a} och räkna ${task.b} steg bakåt.`;
}

export const PRAISE = ['Bra!', 'Rätt!', 'Fint hoppat!', 'Du kan!', 'Snyggt!'];
export const praise = () => pick(PRAISE);

// --- Sparande i webbläsaren (stjärnor per nivå) ---
const KEY = 'kottens-skogshopp';
const DEFAULTS = { stars: { 1: 0, 2: 0, 3: 0, m1: 0, m2: 0, m3: 0 }, sound: true };

export function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== 'object') return { ...DEFAULTS, stars: { ...DEFAULTS.stars } };
    return {
      stars: { ...DEFAULTS.stars, ...(raw.stars || {}) },
      sound: raw.sound !== false,
    };
  } catch {
    return { ...DEFAULTS, stars: { ...DEFAULTS.stars } };
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // privat läge – spelet fungerar ändå
  }
}

// --- Ljud utan filer (Web Audio) ---
let ctx;
export function tone(notes, on = true) {
  if (!on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    let at = ctx.currentTime;
    for (const [hz, s] of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.15, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + s);
      o.connect(g).connect(ctx.destination);
      o.start(at);
      o.stop(at + s);
      at += s * 0.8;
    }
  } catch {
    // ljud stöds inte – spelet fungerar ändå
  }
}

// --- Uppläsning på svenska (startar alltid från ett tryck) ---
function swedishVoice() {
  if (!('speechSynthesis' in window)) return null;
  return speechSynthesis.getVoices().find((v) => /^sv/i.test(v.lang)) || null;
}

export function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = swedishVoice();
  if (voice) u.voice = voice;
  u.lang = 'sv-SE';
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // Gör röstlistan varm så svenska rösten hinns hittas till första trycket.
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.('voiceschanged', () => speechSynthesis.getVoices());
}