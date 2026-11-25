// Var stenarna får stiga upp: dammens form och avstånd i pixlar.
// Dammen är en rundad "blob" mitt i scenen. Stenarna får bara stiga upp inom den
// ellips som ligger säkert innanför vattnet, så ingen sten hamnar på gräset.
const POND = {
  wide: { cx: 54, cy: 61, a: 30, b: 26, floor: 13 },
  tall: { cx: 54, cy: 56, a: 29.5, b: 26, floor: 16 },
};

// Fyra nya stenar stiger upp ur vattnet – alltid närmare Grodan än Kotten själv,
// så att varje hopp bär honom framåt mot kompisen. Stenarna sprids ut så att de
// inte ligger ovanpå varandra och inte heller under Kotten.
// Storleken på en sten i pixlar, samma formel som i CSS: clamp(60px, 14vmin, 118px).
function stoneSize() {
  const vmin = Math.min(window.innerWidth || 800, window.innerHeight || 600);
  return Math.min(118, Math.max(60, vmin * 0.14));
}

export function makeSpots(from, to, wide, box = { w: 0, h: 0 }) {
  const pond = wide ? POND.wide : POND.tall;
  const stay = Math.hypot(from.x - to.x, from.y - to.y);
  const target = Math.max(pond.floor, stay * 0.8);

  const ahead = [];
  const behind = [];
  // Kotten är bredare än en procentrad säger: räkna avståndet i pixlar så att
  // ingen sten hamnar under honom, även på en låg och bred skärm.
  const clear = stoneSize();
  const px = box.w ? box.w / 100 : 8;
  const py = box.h ? box.h / 100 : 5;
  // Kotten står med fötterna i punkten, så kroppen når en bit uppåt.
  const bodyY = from.y - (clear * 0.55) / py;
  // Hela stenen ska få plats inne i scenen, annars klipps svaret av i kanten.
  const edge = clear / 2 + 4;
  const keepOut = kottenBox(edge);
  const friendOut = friendBox(edge);
  for (let x = 16; x <= 86; x += 2) {
    for (let y = 26; y <= 87; y += 2) {
      if (box.w && box.h) {
        const cx = x * px;
        const cy = y * py;
        if (cx < edge || cx > box.w - edge || cy < edge || cy > box.h - edge) continue;
        if (keepOut && cx > keepOut.x0 && cx < keepOut.x1 && cy > keepOut.y0 && cy < keepOut.y1) continue;
        if (friendOut && cx > friendOut.x0 && cx < friendOut.x1 && cy > friendOut.y0 && cy < friendOut.y1) continue;
      }
      const ex = (x - pond.cx) / pond.a;
      const ey = (y - pond.cy) / pond.b;
      if (ex * ex + ey * ey > 1) continue;
      const toFriend = Math.hypot(x - to.x, y - to.y);
      const toKotten = Math.min(
        Math.hypot((x - from.x) * px, (y - from.y) * py),
        Math.hypot((x - from.x) * px, (y - bodyY) * py),
      );
      if (toFriend < pond.floor || toKotten < clear) continue;
      (toFriend <= stay ? ahead : behind).push({ x, y, toFriend });
    }
  }

  ahead.sort((p, q) => Math.abs(p.toFriend - target) - Math.abs(q.toFriend - target));
  const first = shuffled(ahead.slice(0, 16));
  const order = [...first, ...ahead.slice(16), ...behind];

  // Stenarna får inte ligga ovanpå varandra. Avståndet räknas om från pixlar till
  // procent, för en procent är olika många pixlar på bredden och höjden.
  const want = stoneSize() * 1.2;
  const gx = box.w ? Math.min(30, (want / box.w) * 100) : wide ? 14 : 20;
  const gy = box.h ? Math.min(38, (want / box.h) * 100) : wide ? 22 : 14;
  const out = [];
  for (const k of [1, 0.9, 0.8]) {
    for (const p of order) {
      if (out.some((q) => Math.abs(p.x - q.x) < gx * k && Math.abs(p.y - q.y) < gy * k)) continue;
      out.push({ x: p.x, y: p.y });
      if (out.length === 4) return out;
    }
  }
  return out;
}

// Kottens verkliga ruta i scenen, med marginal – där får ingen sten ligga.
function kottenBox(pad) {
  const scene = typeof document !== 'undefined' && document.querySelector('.scene');
  const kotten = scene && scene.querySelector('.kotten svg');
  if (!kotten) return null;
  const s = scene.getBoundingClientRect();
  const r = kotten.getBoundingClientRect();
  return { x0: r.left - s.left - pad, x1: r.right - s.left + pad, y0: r.top - s.top - pad, y1: r.bottom - s.top + pad };
}

// Grodan står på andra stranden – ingen sten får lägga sig över honom.
function friendBox(pad) {
  const scene = typeof document !== 'undefined' && document.querySelector('.scene');
  const friend = scene && scene.querySelector('.friend');
  if (!friend) return null;
  const s = scene.getBoundingClientRect();
  const r = friend.getBoundingClientRect();
  return {
    x0: r.left - s.left - pad,
    x1: r.right - s.left + pad,
    y0: r.top - s.top - pad,
    y1: r.bottom - s.top + pad,
  };
}

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
