// Uppläsning med riktiga svenska röster: färdiga mp3-filer i public/ljud/.
// Inga röster från webbläsaren (speechSynthesis) – bara new Audio, startat från ett tryck.

const EN = ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
  'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton', 'tjugo'];
const NUMS = [...EN];
for (let i = 21; i <= 40; i += 1) {
  const tio = i < 30 ? 'tjugo' : i === 30 ? 'trettio' : i < 40 ? 'trettio' : 'fyrtio';
  NUMS[i] = i % 10 === 0 ? tio : tio + EN[i % 10];
}

// Text som barnet hör. Varje rad blir en mp3 (se public/ljud/lines.json).
export const LINES = [
  ...NUMS.map((text, i) => [`n${i}`, text]),
  ['plus', 'plus'],
  ['minus', 'minus'],
  ['vadblir', 'Vad blir det?'],
  ['likadan', 'Hitta den sten som är likadan som'],
  ['def-lov', 'lövet'],
  ['def-fjad', 'fjädern'],
  ['def-fjarl', 'fjärilen'],
  ['def-blom', 'blomman'],
  ['def-svamp', 'svampen'],
  ['def-ollon', 'ekollonet'],
  ['def-bar', 'blåbäret'],
  ['def-stjarna', 'stjärnan'],
  ['f-roda', 'röda'],
  ['f-grona', 'gröna'],
  ['f-bla', 'blå'],
  ['f-gula', 'gula'],
  ['f-lila', 'lila'],
  ['f-rosa', 'rosa'],
  ['monster', 'Titta på mönstret:'],
  ['vadkommer', 'Vad kommer härnäst? Tryck på stenen som kommer härnäst.'],
  ['siffran', 'Siffran'],
  ['medsamma', 'Hitta stenen med samma siffra.'],
  ['hittastenmed', 'Hitta stenen med'],
  ['prickar', 'prickar.'],
  ['rakna1', 'Räkna prickarna. Hitta siffran som visar lika många.'],
  ['rakna2', 'Räkna prickarna. Hitta stenen med lika många prickar.'],
  ['how', 'Tryck på rätt sten och hoppa till Grodan!'],
  ['duharsamlat', 'Du har samlat'],
  ['skatt0', 'inga skatter i skogen.'],
  ['skatt1', 'skatt i skogen.'],
  ['skattn', 'skatter i skogen.'],
  ['klart0', 'Du klarade det! Kotten är framme hos Grodan. Du fick en stjärna!'],
  ['klart1', 'Du klarade det! Kotten är framme hos Grodan. Du fick en stjärna och hittade'],
  ['tilskatten', 'till skogsskatten!'],
];

// Hela uttryck och meningar, inspelade i ett stycke: ord som sys ihop ett och ett låter hackigt
// (varje klipp har eget tonfall och egen tystnad). Tredje värdet är det som sägs, när det skiljer sig.
const WHOLE = [];
for (let s = 2; s <= 20; s += 1) {
  for (let a = 1; a < s; a += 1) WHOLE.push([`e${a}p${s - a}`, `${a} plus ${s - a}`, `${NUMS[a]} plus ${NUMS[s - a]}`]);
}
for (let a = 2; a <= 20; a += 1) {
  for (let b = 1; b <= a; b += 1) WHOLE.push([`e${a}m${b}`, `${a} minus ${b}`, `${NUMS[a]} minus ${NUMS[b]}`]);
}
for (let n = 1; n <= 10; n += 1) {
  WHOLE.push([`cn${n}`, `Siffran ${n}. Hitta stenen med samma siffra.`, `Siffran ${NUMS[n]}. Hitta stenen med samma siffra.`]);
  WHOLE.push([`cd${n}`, `Siffran ${n}. Hitta stenen med ${n} prickar.`,
    n === 1 ? 'Siffran ett. Hitta stenen med en prick.' : `Siffran ${NUMS[n]}. Hitta stenen med ${NUMS[n]} prickar.`]);
}
for (const [id, def] of [['lov', 'lövet'], ['fjad', 'fjädern'], ['fjarl', 'fjärilen'], ['blom', 'blomman'],
  ['svamp', 'svampen'], ['ollon', 'ekollonet'], ['bar', 'blåbäret'], ['stjarna', 'stjärnan']]) {
  WHOLE.push([`ml-${id}`, `Hitta den sten som är likadan som ${def}.`]);
}
LINES.push(...WHOLE);

const TABLE = [...LINES].sort((a, b) => b[1].length - a[1].length);

// Gör om en mening till en följd av ljudklipp. Allt som inte finns hoppas över.
export function clipIds(text) {
  let rest = ` ${text}`.replace(/\s+/g, ' ').trim();
  const ids = [];
  let guard = 0;
  while (rest && guard < 80) {
    guard += 1;
    rest = rest.replace(/^[\s,.!?:;…–-]+/, '');
    if (!rest) break;
    const hit = TABLE.find(([, t]) => rest.toLowerCase().startsWith(t.toLowerCase()));
    if (hit) {
      ids.push(hit[0]);
      rest = rest.slice(hit[1].length);
      continue;
    }
    const num = rest.match(/^(\d+)/);
    if (num && NUMS[Number(num[1])]) {
      ids.push(`n${Number(num[1])}`);
      rest = rest.slice(num[1].length);
      continue;
    }
    const sp = rest.indexOf(' ');
    rest = sp === -1 ? '' : rest.slice(sp + 1);
  }
  return ids;
}

const base = (import.meta.env && import.meta.env.BASE_URL) || '/';
// Kö: en replik klipps aldrig av. En replik (flera klipp efter varandra) som kommer medan en
// annan hörs väntar på sin tur; högst 2 väntar (den äldsta släpps) och samma replik ställs inte i
// kö två gånger i rad. stopSpeech() (hem, ljud av) stoppar och tömmer kön.
let current = null;
let currentKey = null;
let startedAt = 0;
let queue = [];

export function stopSpeech() {
  queue = [];
  if (current) {
    try { current.pause(); } catch {}
  }
  current = null;
  currentKey = null;
}

function idle() {
  return !current || current.ended || (current.paused && Date.now() - startedAt > 1000);
}

function startClips(ids) {
  // alla klipp hämtas direkt, så nästa börjar utan paus när det förra är slut
  const clips = ids.map((id) => {
    const a = new Audio(`${base}ljud/${id}.mp3`);
    a.preload = 'auto';
    return a;
  });
  currentKey = ids.join(' ');
  let i = 0;
  const next = () => {
    if (i >= clips.length) {
      current = null;
      currentKey = null;
      const n = queue.shift();
      if (n) startClips(n);
      return;
    }
    const audio = clips[i];
    i += 1;
    current = audio;
    startedAt = Date.now();
    const done = () => { if (current === audio) next(); };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(() => setTimeout(done, 0));
  };
  next();
}

export function playClips(ids) {
  if (!ids || !ids.length) return;
  if (idle()) {
    queue = [];
    startClips(ids);
    return;
  }
  const key = ids.join(' ');
  const last = queue.length ? queue[queue.length - 1].join(' ') : currentKey;
  if (last === key) return;
  queue.push(ids);
  if (queue.length > 2) queue.shift();
}

export function speak(text) {
  playClips(clipIds(text));
}
