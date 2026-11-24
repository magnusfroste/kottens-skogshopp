// Skogens delar: symbolerna, färgerna och små slump-hjälpare.
// Inget React här, så uppgifterna går att provköra från node.

export const rnd = (n) => Math.floor(Math.random() * n);
export const pick = (arr) => arr[rnd(arr.length)];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const MATCH_COLORS = ['#e07a5f', '#6aa05e', '#4f86c6', '#e3b341', '#9b6bc4', '#d95f8a'];

const COLOR_WORD = {
  '#e07a5f': 'röda',
  '#6aa05e': 'gröna',
  '#4f86c6': 'blå',
  '#e3b341': 'gula',
  '#9b6bc4': 'lila',
  '#d95f8a': 'rosa',
};

// chiral = spegelvändningen syns, så den får bli ett eget alternativ på nivå 3.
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

// Barnet ska kunna höra skillnaden också: "gröna lövet", inte bara "lövet".
export function symbolName(s) {
  return `${COLOR_WORD[s.color] || ''} ${s.def}`.trim();
}

export function makeSymbol(symbol, color) {
  const s = { symbol: symbol.id, def: symbol.def, color: color || pick(MATCH_COLORS) };
  return { ...s, name: symbolName(s), mirror: false };
}

// Skogsskatten: varje klarad omgång ger en symbol att samla på.
export function newTreasure() {
  return makeSymbol(pick(SYMBOLS), pick(MATCH_COLORS));
}

export const sameSymbol = (a, b) =>
  a.symbol === b.symbol && a.color === b.color && Boolean(a.mirror) === Boolean(b.mirror);
