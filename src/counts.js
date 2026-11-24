// Antalsstigen: barnet ser en mängd prickar eller en siffra och hittar samma antal.
// Först prickar mot prickar, sedan siffra mot prickar och till slut prickar mot siffra.
import { rnd, shuffle } from './forest.js';

export const COUNT_LEVELS = [
  { id: 'a1', track: 'count', name: 'Samma antal', info: 'lika många prickar', max: 5, target: 'dots', options: 'dots' },
  { id: 'a2', track: 'count', name: 'Siffra till prickar', info: 'hitta mängden', max: 10, target: 'num', options: 'dots' },
  { id: 'a3', track: 'count', name: 'Prickar till siffra', info: 'hitta siffran', max: 10, target: 'dots', options: 'num' },
];

export function makeCountTask(level, heat, previous) {
  const cap = heat === 0 ? Math.min(5, level.max) : heat === 1 ? Math.min(8, level.max) : level.max;
  let n;
  do {
    n = 1 + rnd(cap);
  } while (previous && n === previous.answer);

  const options = [{ n, kind: level.options, correct: true }];
  const add = (m) => {
    if (options.length < 4 && m >= 1 && m <= cap && !options.some((o) => o.n === m)) {
      options.push({ n: m, kind: level.options, correct: false });
    }
  };
  // Fel som lockar: mängder nära rätt, så barnet måste räkna eller se efter.
  shuffle([1, -1, 2, -2, 3, -3]).forEach((d) => add(n + d));
  while (options.length < 4) add(1 + rnd(cap));

  return {
    kind: 'count',
    target: { n, kind: level.target },
    answer: n,
    options: shuffle(options),
    heat,
  };
}

export function countSpeech(t) {
  if (t.target.kind === 'num') return `Siffran ${t.target.n}. Hitta stenen med ${t.target.n} prickar.`;
  return t.options[0].kind === 'num'
    ? 'Räkna prickarna. Hitta siffran som visar lika många.'
    : 'Räkna prickarna. Hitta stenen med lika många prickar.';
}

export function countHint(t, tries) {
  const word = t.options[0].kind === 'num' ? 'siffran' : 'stenen med';
  if (tries >= 3) return `Det är ${t.answer}. Hitta ${word} ${t.answer}!`;
  if (tries === 2) return 'Peka och räkna långsamt: ett, två, tre … Jämför med stenarna.';
  return 'Nästan! Räkna en gång till.';
}
