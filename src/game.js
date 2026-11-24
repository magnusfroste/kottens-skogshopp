// Spelmotor för Kottens skogshopp: nivåer, uppgifter, ljud och sparande.

export const LEVELS = [
  { id: 1, name: 'Plus till 10', info: 'Addition upp till 10', op: '+', max: 10 },
  { id: 2, name: 'Plus till 20', info: 'Addition upp till 20', op: '+', max: 20 },
  { id: 3, name: 'Minus till 10', info: 'Subtraktion upp till 10', op: '−', max: 10 },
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

export function makeTask(level, heat, previous) {
  let task;
  let guard = 0;
  do {
    const { a, b, answer } = makeNumbers(level, heat);
    task = { a, b, op: level.op, answer, options: makeOptions(answer, level), text: `${a} ${level.op} ${b}` };
    guard++;
  } while (previous && task.text === previous.text && guard < 20);
  return task;
}

export function taskSpeech(task) {
  const word = task.op === '+' ? 'plus' : 'minus';
  return `${task.a} ${word} ${task.b}. Vad blir det?`;
}

export function hintFor(task, tries) {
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
const DEFAULTS = { stars: { 1: 0, 2: 0, 3: 0 }, sound: true };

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