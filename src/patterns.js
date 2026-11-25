// Mönsterleden: barnet ser en rad symboler och väljer den som kommer härnäst.
// Vartannat (AB), dubbla (AAB/ABB) och tre sorter (ABC) – mönster tränar
// samma tanke som talföljder, men utan siffror.
import { SYMBOLS, MATCH_COLORS, pick, rnd, shuffle, makeSymbol, sameSymbol } from './forest.js';

export const PATTERN_LEVELS = [
  { id: 'p1', track: 'pattern', name: 'Vartannat', info: 'löv, blomma, löv …', shape: 'AB', colors: 1 },
  { id: 'p2', track: 'pattern', name: 'Dubbla', info: 'löv, löv, blomma …', shape: 'AAB', colors: 1 },
  { id: 'p3', track: 'pattern', name: 'Tre sorter', info: 'löv, blomma, bär …', shape: 'ABC', colors: 2 },
  { id: 'p4', track: 'pattern', name: 'Fyra sorters bär', info: 'löv, blomma, bär …', colors: 3, shape: 'ABCD' },
];

const RULES = { AB: [0, 1], AAB: [0, 0, 1], ABB: [0, 1, 1], ABC: [0, 1, 2], ABCD: [0, 1, 2, 3] };

// Raden som visas: hela varv plus en bit, så svaret aldrig står sist i raden.
const shownFor = (shape, heat) => {
  const rule = RULES[shape];
  const len = rule.length * 2 + (heat > 0 ? 1 : 0) + (heat > 1 ? 1 : 0);
  return { rule, len };
};

export function makePatternTask(level, heat, previous) {
  const shape = level.shape === 'AAB' && rnd(2) === 0 ? 'ABB' : level.shape;
  const { rule, len } = shownFor(shape, heat);
  const count = Math.min(rule.length, SYMBOLS.length); // en symbol per plats – också för fyra sorter (ABCD)

  let parts;
  let shown;
  for (let attempt = 0; attempt < 12; attempt++) {
    const symbols = shuffle(SYMBOLS).slice(0, count);
    // På nivå 3 får samma form två färger – då måste barnet se både form och färg.
    const colors = shuffle(MATCH_COLORS);
    parts = symbols.map((s, i) => makeSymbol(s, level.colors > 1 ? colors[i % colors.length] : colors[0]));
    shown = Array.from({ length: len }, (_, i) => parts[rule[i % rule.length]]);
    if (!previous?.shown || previous.shown[0].symbol !== shown[0].symbol) break;
  }

  const answer = parts[rule[len % rule.length]];
  const options = [{ ...answer, correct: true }];
  const add = (o) => {
    if (options.length < 4 && !options.some((x) => sameSymbol(x, o))) options.push({ ...o, correct: false });
  };

  // Fel som lockar: rätt symboler men fel plats i mönstret.
  shuffle(parts.filter((p) => !sameSymbol(p, answer))).forEach(add);
  // Sedan samma form i fel färg, och en form som inte finns i mönstret.
  const twin = SYMBOLS.find((s) => s.id === answer.symbol);
  shuffle(MATCH_COLORS.filter((c) => c !== answer.color)).forEach((c) => add(makeSymbol(twin, c)));
  shuffle(SYMBOLS.filter((s) => !parts.some((p) => p.symbol === s.id))).forEach((s) =>
    add(makeSymbol(s, pick(MATCH_COLORS))),
  );

  return { kind: 'pattern', shape, rule, shown, answer, options: shuffle(options), heat };
}

export function patternSpeech(t) {
  const row = t.shown.map((s) => s.def).join(', ');
  return `Titta på mönstret: ${row}. Vad kommer härnäst? Tryck på stenen som kommer härnäst.`;
}

export function patternHint(t, tries) {
  const beat = t.rule.map((i) => t.shown[i].def).join(', ');
  if (tries >= 3) return `Det är ${t.answer.name} som kommer nu. Hitta den stenen!`;
  if (tries === 2) return `Mönstret börjar om hela tiden: ${beat}. Vad kommer efter ${t.shown[t.shown.length - 1].def}?`;
  return 'Nästan! Säg mönstret högt för dig själv och se vad som kommer härnäst.';
}
