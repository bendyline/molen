/**
 * National Heroes Stadium: an oval bowl with an open white concrete frame and a ring of forty
 * curved roof petals, each with a gold stripe down its middle. The long sides face east and west
 * (+X and -X). y = 0 is the playing field; the entrance deck runs around the bowl five metres above.
 */
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#6a864c',
    name: 'Field and track',
    roughness: 0.93,
  },
  glass: { slot: 'window', localRef: 'palette:#476575', name: 'Facade glazing', roughness: 0.4 },
};

const white = rgb('dedcd2'),
  shade = rgb('b7b5ab'),
  panel = rgb('a5a298'),
  paving = rgb('bdb6a6'),
  base = rgb('a39f94'),
  back = rgb('6c6b66'),
  dark = rgb('3e4346');
const cream = rgb('e8dcc6'),
  creamFar = rgb('e6d6b6'),
  gold = rgb('d9ab3f'),
  lining = rgb('cbc3b2'),
  steel = rgb('56595b');
const orange = rgb('dc8a2f'),
  glass = rgb('4c6171');
const grass = rgb('5f8a3f'),
  bank = rgb('7d8a55'),
  track = rgb('b45a41'),
  apron = rgb('7fbcb0'),
  line = rgb('e4e2d6'),
  mint = rgb('cfdcd2');
const seatBlue = rgb('3f6ea6'),
  seatRed = rgb('b8433a'),
  seatOrange = rgb('d0643c');

const BAYS = 40;
const BAY = (Math.PI * 2) / BAYS;
const DECK = 5;
const FOOT = -7.6;

/** Point on the oval with half axes rx, rz. */
const at = (rx, rz, y, t) => [rx * Math.cos(t), y, rz * Math.sin(t)];
/** Strip between two curves; it faces outward or up when `lo` lies outside or below `hi`. */
const strip = (out, slot, lo, hi, a, b, color) =>
  quad4(out, slot, lo(b), lo(a), hi(a), hi(b), color);
const oval = (rx, rz, y) => (t) => at(rx, rz, typeof y === 'function' ? y(t) : y, t);
const around = (n, draw) => {
  for (let i = 0; i < n; i++) draw((i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n, i);
};
const smooth = (lo, hi, v) => {
  const x = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  return x * x * (3 - 2 * x);
};
/** 1 on the long sides, 0 at the ends. */
const side = (t) => Math.cos(t) ** 2;

/**
 * One roof petal from its drooping tip (row 0) to the inner ring (row 5). Each row gives the half
 * axes and height at the rib between two petals and along the middle of the petal.
 */
const petal = [
  { rib: [122.5, 145.5], mid: [128.6, 151.6], y: [28, 3], ym: [23.8, 1.8] },
  { rib: [124, 147], mid: [130, 153], y: [28.8, 3.4], ym: [28, 3] },
  { rib: [121.5, 144.5], mid: [126.6, 149.6], y: [30, 4.4], ym: [33.6, 4.6] },
  { rib: [112, 135], mid: [114.6, 137.6], y: [32.4, 5.8], ym: [37, 6] },
  { rib: [101, 123], mid: [101.6, 123.6], y: [34.6, 7.2], ym: [38, 7.2] },
  { rib: [90, 111], mid: [90, 111], y: [36, 8], ym: [37.4, 8] },
];
function petalPoint(row, bay, v, inset = 0) {
  const r = petal[row],
    t = (bay + 0.5 + v / 2) * BAY,
    b = 1 - v * v,
    s = side(t);
  const mix = (p, q) => p + (q - p) * b;
  return at(
    mix(r.rib[0], r.mid[0]) - inset,
    mix(r.rib[1], r.mid[1]) - inset,
    mix(r.y[0] + r.y[1] * s, r.ym[0] + r.ym[1] * s) - inset * 0.7,
    t,
  );
}

function roof(out, detail) {
  const rows = [
    [0, 2, 5],
    [0, 2, 3, 5],
    [0, 1, 2, 3, 5],
    [0, 1, 2, 3, 4, 5],
  ][detail];
  const stripe = 0.1;
  const cuts = [
    [-1, 0, 1],
    [-1, -stripe, stripe, 1],
    [-1, -0.6, -stripe, stripe, 0.6, 1],
    [-1, -0.75, -0.45, -stripe, stripe, 0.45, 0.75, 1],
  ][detail];
  const underRows = [[0, 5], [0, 3, 5], [0, 3, 5], [0, 1, 2, 3, 4, 5]][detail];
  const underCuts = [[-1, 1], [-1, 0, 1], cuts, cuts][detail];
  // The far levels close the petals without a separate lip; the farthest one ends them level. The street
  // level still has the lip at the drooping tip, but none along the inner ring.
  const inset = (row) => ((detail < 2 && row === 0) || (detail < 3 && row === 5) ? 0 : 0.6);
  const topPoint = (row, k, v) => {
    const p = petalPoint(row, k, v);
    if (detail === 0 && row === 5)
      p[1] = (petalPoint(row, k, -1)[1] * (1 - v) + petalPoint(row, k, 1)[1] * (1 + v)) / 2;
    return p;
  };
  const isStripe = (a, b) => a === -stripe && b === stripe;
  for (let k = 0; k < BAYS; k++) {
    for (let j = 0; j + 1 < cuts.length; j++) {
      const [a, b] = [cuts[j], cuts[j + 1]];
      for (let i = 0; i + 1 < rows.length; i++) {
        const p = (row, v) => topPoint(rows[row], k, v);
        const color = isStripe(a, b) ? gold : detail === 0 ? creamFar : cream;
        quad4(out, 'roof', p(i, b), p(i, a), p(i + 1, a), p(i + 1, b), color);
      }
      if (detail > 1) {
        const lip = (inset, v) => petalPoint(0, k, v, inset);
        quad4(out, 'roof', lip(0.6, b), lip(0.6, a), lip(0, a), lip(0, b), isStripe(a, b) ? gold : shade);
      }
      if (detail > 2) {
        const lip = (inset, v) => petalPoint(5, k, v, inset);
        quad4(out, 'roof', lip(0, b), lip(0, a), lip(0.6, a), lip(0.6, b), isStripe(a, b) ? gold : shade);
      }
    }
    for (let j = 0; j + 1 < underCuts.length; j++) {
      const [a, b] = [underCuts[j], underCuts[j + 1]];
      for (let i = 0; i + 1 < underRows.length; i++) {
        const p = (row, v) => petalPoint(underRows[row], k, v, inset(row));
        const color = isStripe(a, b) ? gold : lining;
        quad4(out, 'roof', p(i + 1, b), p(i + 1, a), p(i, a), p(i, b), color);
      }
    }
  }
}

/** Square bar between two points; faces around it are drawn, the ends are hidden in other parts. */
function bar(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]);
  const len = Math.hypot(...d);
  const u = Math.abs(d[1]) > 0.9 * len ? [1, 0, 0] : [0, 1, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const unit = (p) => p.map((v) => v / Math.hypot(...p));
  const s = unit(cross(d, u)),
    r = unit(cross(s, d));
  const corner = (p, i, j) => p.map((v, k) => v + (s[k] * i + r[k] * j) * (w / 2));
  const ring = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % 4]];
    quad4(out, slot, corner(a, ...p), corner(a, ...q), corner(b, ...q), corner(b, ...p), color);
  }
}

/** The steel ring along the inner edge of the roof and the ribs that carry the petals. */
function steelwork(out, detail) {
  const top = (t) => 36.3 + 8 * side(t);
  const low = (t) => 33.8 + 8 * side(t);
  if (detail < 2) {
    around(detail ? BAYS : BAYS / 2, (a, b) => {
      const edge = (t) => top(t) - 0.4;
      strip(out, 'trim', oval(89.9, 110.9, edge), oval(89.9, 110.9, low), a, b, steel);
    });
    return;
  }
  const n = BAYS * 2;
  around(n, (a, b, i) => {
    const up = i % 2 === 0;
    // The street level draws the two chords in pieces of twice the length.
    if (detail > 2 || up) {
      const c = detail > 2 ? b : 2 * b - a;
      bar(out, 'trim', at(88.8, 109.8, top(a), a), at(88.8, 109.8, top(c), c), 0.7, steel);
      bar(out, 'trim', at(88.8, 109.8, low(a), a), at(88.8, 109.8, low(c), c), 0.7, steel);
    }
    bar(
      out,
      'trim',
      at(88.8, 109.8, up ? low(a) : top(a), a),
      at(88.8, 109.8, up ? top(b) : low(b), b),
      0.36,
      steel,
    );
  });
  for (let k = 0; k < BAYS; k++) {
    const t = k * BAY,
      s = side(t);
    const root = at(119.4, 142.4, 25, t),
      knee = at(118, 141, 30.4 + 4.6 * s, t),
      lip = at(122, 145, 27.4 + 3 * s, t),
      crown = at(101, 123, 33.6 + 7.2 * s, t),
      ring = at(89.2, 110.2, 34.4 + 8 * s, t);
    bar(out, 'trim', root, knee, 0.8, white);
    if (detail > 2) bar(out, 'trim', root, lip, 0.42, steel);
    bar(out, 'trim', knee, crown, 0.8, steel);
    bar(out, 'trim', crown, ring, 0.8, steel);
    if (detail > 2) bar(out, 'trim', root, crown, 0.42, steel);
  }
}

const PORTALS = [1, 4, -2, -5];
/** Top of the glazed middle; the highest storey above it stays open. */
const HEAD = 20.6;
/** Bays from the middle of a long side that carry glass (0) or an orange portal (1). */
function front(k) {
  const m = ((k % 20) + 20) % 20;
  const j = m >= 10 ? m - 20 : m;
  if (j === 0 || j === -1) return 'glass';
  if (PORTALS.includes(j)) return 'portal';
  return j === 2 || j === 3 || j === -3 || j === -4 ? 'louvers' : 'frame';
}

function wall(out, detail) {
  const n = detail === 0 ? BAYS / 2 : detail === 1 ? BAYS : BAYS * 2;
  const beams = [
    [9.6, 10.5],
    [13.4, 14.3],
    [18.4, 19.4],
    [24, 25.4],
  ];
  if (detail === 0) {
    // On the long sides the last rows stand higher than the frame; the wall hides their back.
    const top = (t) => Math.max(25.4, rearTop(t));
    around(n, (a, b) => {
      const ring = (y) => oval(120.9, 143.9, y);
      strip(out, 'concrete', ring(DECK), ring(9.6), a, b, back);
      strip(out, 'concrete', ring(9.6), ring(14.3), a, b, white);
      strip(out, 'concrete', ring(14.3), ring(22.6), a, b, back);
      strip(out, 'concrete', ring(22.6), ring(top), a, b, white);
      // Inner side, seen across the bowl over the low ends of the stands.
      strip(out, 'concrete', oval(120.7, 143.7, top), oval(120.7, 143.7, 20.8), a, b, shade);
    });
    return;
  }
  // Rear of the stands, in the shade behind the frame.
  around(BAYS, (a, b) => {
    strip(out, 'concrete', oval(113, 136, DECK), oval(113, 136, rearTop), a, b, back);
  });
  around(n, (a, b) => {
    for (const [i, [y0, y1]] of beams.entries()) {
      strip(out, 'concrete', oval(120.9, 143.9, y0), oval(120.9, 143.9, y1), a, b, white);
      const floor = i === 0 || i === 2;
      const inner = floor ? [113, 136] : [119.5, 142.5];
      if (i === 3) strip(out, 'concrete', oval(119.5, 142.5, y1), oval(119.5, 142.5, y0), a, b, white);
      if (detail > 1) strip(out, 'concrete', oval(...inner, y0), oval(120.9, 143.9, y0), a, b, shade);
      // The gallery floors run back to the rear of the stands; from the air one looks down on them.
      if (i === 2 || detail > 1)
        strip(out, 'concrete', oval(120.9, 143.9, y1), oval(...inner, y1), a, b, white);
    }
    strip(out, 'concrete', oval(120.3, 143.3, 10.5), oval(120.3, 143.3, 13.4), a, b, panel);
  });
  for (let i = 0; i < BAYS * 2; i++) {
    const t = (i * BAY) / 2;
    const p = at(120.75, 143.75, 0, t),
      q = at(120.75, 143.75, 0, t + 0.001);
    const F = facade([p[0], p[2]], [p[0] - q[0], p[2] - q[2]]);
    const spans =
      detail === 1
        ? [[DECK, 24]]
        : [
            [DECK, 9.6],
            [14.3, 18.4],
            [19.4, 24],
          ];
    for (const [y0, y1] of spans) {
      const P = (u, y, d) => F.P(u, y, d);
      quad4(out, 'concrete', P(-0.7, y0, 0), P(0.7, y0, 0), P(0.7, y1, 0), P(-0.7, y1, 0), white);
      if (detail > 1 || i % 2 === 0) {
        quad4(out, 'concrete', P(-0.7, y0, -1.2), P(-0.7, y0, 0), P(-0.7, y1, 0), P(-0.7, y1, -1.2), shade);
        quad4(out, 'concrete', P(0.7, y0, 0), P(0.7, y0, -1.2), P(0.7, y1, -1.2), P(0.7, y1, 0), shade);
      }
      // The inner side of the open storey shows across the bowl.
      if (detail > 2 || y1 === 24)
        quad4(out, 'concrete', P(0.7, y0, -1.2), P(-0.7, y0, -1.2), P(-0.7, y1, -1.2), P(0.7, y1, -1.2), shade);
    }
    if (detail < 2) continue;
    if (front(Math.floor(i / 2)) === 'louvers') {
      // Between the portals white louvers close the first two galleries.
      const slats = detail > 2 ? 12 : 6;
      for (let j = 0; j < slats; j++) {
        const y = 10.9 + ((18.2 - 10.9) * j) / slats;
        const face = (h) => oval(121.05, 144.05, h);
        strip(out, 'trim', face(y), face(y + 3.6 / slats), t, t + BAY / 2, white);
      }
      continue;
    }
    // The zigzag balustrade of the first gallery.
    const zigs = detail > 2 ? 8 : 4;
    for (let z = 0; z < zigs; z++) {
      const a = t + ((z + 0.08) * BAY) / 2 / zigs,
        b = t + ((z + 0.92) * BAY) / 2 / zigs,
        w = 0.0014;
      const [lo, hi] = z % 2 ? [13.4, 10.5] : [10.5, 13.4];
      const r = (y, u) => at(120.7, 143.7, y, u);
      const c = [r(lo, a + w), r(lo, a - w), r(hi, b - w), r(hi, b + w)];
      if (z % 2) quad4(out, 'concrete', c[3], c[2], c[1], c[0], white);
      else quad4(out, 'concrete', ...c, white);
    }
  }
}

/** The orange portals and the glazed middle of both long sides. */
function entrances(out, detail) {
  for (let k = 0; k < BAYS; k++) {
    const kind = front(k);
    if (kind === 'frame' || kind === 'louvers') continue;
    const chord = (r, pad) => {
      const a = at(120.9 + r, 143.9 + r, 0, (k + pad) * BAY),
        b = at(120.9 + r, 143.9 + r, 0, (k + 1 - pad) * BAY);
      const F = facade([b[0], b[2]], [a[0] - b[0], a[2] - b[2]]);
      return [F, Math.hypot(a[0] - b[0], a[2] - b[2])];
    };
    if (kind === 'glass') {
      const [F, w] = chord(0.9, 0);
      const pane = (u0, u1, y0, y1, d, slot, color) =>
        quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
      if (detail === 0) {
        pane(0, w, DECK, 9.2, 0.3, 'trim', orange);
        pane(0, w, 9.2, HEAD, 0.3, 'glass', glass);
        continue;
      }
      fbox(out, 'trim', F, 0, w, DECK, 9.2, -1, 0, orange);
      fbox(out, 'glass', F, 0, w, 9.2, HEAD, -1, 0.5, glass, { bottom: true });
      if (detail > 1) pane(w * 0.08, w * 0.92, 6.4, 8, 0.06, 'glass', dark);
      if (detail > 1) {
        const fins = detail > 2 ? 10 : 6;
        for (let i = 0; i <= fins; i++) {
          const u = (w * i) / fins;
          fbox(out, 'trim', F, Math.max(0, u - 0.12), Math.min(w, u + 0.12), 9.2, HEAD, 0.4, 0.72, shade);
        }
        for (const y of [11.4, 13.7, 16, 18.3]) fbox(out, 'trim', F, 0, w, y, y + 0.18, 0.4, 0.62, shade);
      }
      continue;
    }
    const [F, w] = chord(0.4, 0.02);
    const top = 19.2,
      jamb = w * 0.27;
    if (detail === 0) {
      const P = F.P;
      quad4(out, 'trim', P(0, DECK, 2.6), P(w, DECK, 2.6), P(w, top, 2.6), P(0, top, 2.6), orange);
      quad4(out, 'trim', P(0, DECK, -0.6), P(0, DECK, 2.6), P(0, top, 2.6), P(0, top, -0.6), orange);
      quad4(out, 'trim', P(w, DECK, 2.6), P(w, DECK, -0.6), P(w, top, -0.6), P(w, top, 2.6), orange);
      quad4(out, 'trim', P(0, top, 2.6), P(w, top, 2.6), P(w, top, -0.6), P(0, top, -0.6), orange);
      continue;
    }
    fbox(out, 'trim', F, 0, jamb, DECK, top, -1.2, 2.8, orange);
    fbox(out, 'trim', F, w - jamb, w, DECK, top, -1.2, 2.8, orange);
    fbox(out, 'trim', F, jamb, w - jamb, 15.6, top, -1.2, 2.8, orange, { bottom: true });
    const P = F.P;
    quad4(out, 'glass', P(jamb, DECK, 0.4), P(w - jamb, DECK, 0.4), P(w - jamb, 15.6, 0.4), P(jamb, 15.6, 0.4), glass);
    if (detail > 1)
      for (const y of [8.4, 12]) fbox(out, 'trim', F, jamb, w - jamb, y, y + 0.7, 0.2, 1, white, { bottom: true });
  }
}

const rearTop = (t) => 21 + 7 * smooth(0.36, 0.56, side(t));
function bowl(out, detail) {
  const n = [BAYS / 2, BAYS, BAYS * 2, BAYS * 2][detail];
  const tiers = [
    // The far levels start the seats at the pitch wall instead of behind its coping.
    { from: detail < 2 ? [62, 98, 3.4] : [63, 99, 3.4], to: [88.5, 119, 11.6], rows: [1, 2, 4, 10][detail] },
    { from: [90, 120.5, 14.2], to: detail === 1 ? [113, 136, null] : [112.6, 135.6, null], rows: [1, 2, 4, 10][detail] },
  ];
  const inner = oval(62, 98, 0);
  around(n, (a, b, i) => {
    const wallTop = oval(62, 98, 3.4);
    strip(out, 'concrete', wallTop, inner, a, b, mint);
    if (detail > 1) strip(out, 'concrete', oval(63, 99, 3.4), wallTop, a, b, mint);
    if (detail > 1 && i % 2 === 0) {
      const pad = (b - a) * 0.22;
      const low = oval(61.93, 97.93, 0.3),
        high = oval(61.93, 97.93, 2.6);
      strip(out, 'glass', high, low, a + pad, b - pad, dark);
    }
    for (const [j, tier] of tiers.entries()) {
      const [r0, z0, y0] = tier.from,
        [r1, z1] = tier.to;
      const end = (t) => (tier.to[2] === null ? rearTop(t) - (detail === 1 ? 0 : 1) : tier.to[2]);
      const ring = (f, up) => (t) =>
        at(r0 + (r1 - r0) * f, z0 + (z1 - z0) * f, y0 + (end(t) - y0) * up, t);
      const { rows } = tier;
      for (let r = 0; r < rows; r++) {
        const f0 = r / rows,
          f1 = (r + 1) / rows;
        const share = (r + 0.5) / rows;
        const seat = j === 0 ? (rows > 1 && share < 0.34 ? seatOrange : seatBlue) : seatRed;
        const aisle = detail > 1 && i % 8 === 0;
        if (rows === 1) {
          strip(out, 'trim', ring(1, 1), ring(0, 0), a, b, seat);
          continue;
        }
        const color = aisle ? shade : seat;
        strip(out, aisle ? 'concrete' : 'trim', ring(f1, f1), ring(f0, f1), a, b, color);
        strip(out, 'concrete', ring(f0, f1), ring(f0, f0), a, b, aisle ? panel : seat);
      }
    }
    // Front of the upper tier: a white parapet over the shaded gallery behind the lower tier.
    const lowerBack = oval(88.5, 119, 11.6),
      gallery = oval(90, 120.5, 12.8),
      upper = oval(90, 120.5, 14.2);
    if (detail === 0) strip(out, 'concrete', upper, lowerBack, a, b, white);
    else {
      strip(out, 'concrete', gallery, lowerBack, a, b, back);
      strip(out, 'concrete', upper, gallery, a, b, white);
    }
    // Rim behind the last row.
    if (detail > 1) {
      strip(out, 'concrete', oval(112.6, 135.6, rearTop), oval(112.6, 135.6, (t) => rearTop(t) - 1), a, b, white);
      strip(out, 'concrete', oval(113, 136, rearTop), oval(112.6, 135.6, rearTop), a, b, white);
    }
  });
}

/** Outline of a running track lane at distance r from the two curve centres. */
function lane(r, y, steps) {
  const points = [];
  for (const sign of [1, -1])
    for (let i = 0; i <= steps; i++) {
      const a = (Math.PI * i) / steps;
      points.push([sign * r * Math.cos(a), y, sign * (42.2 + r * Math.sin(a))]);
    }
  return points.reverse();
}
function field(out, detail) {
  const n = [20, 40, 80, 80][detail];
  const floor = [];
  around(n, (a) => floor.push(at(62, 98, 0, a)));
  fan(out, 'field', floor.reverse(), apron);
  const steps = [6, 10, 16, 16][detail];
  fan(out, 'field', lane(46.3, 0.05, steps), track);
  const flat = (x0, x1, z0, z1, y, color) =>
    quad4(out, 'field', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  // The grass keeps clear of the inner lane on the curves.
  const lawn = [[-36, 46], [-33, 57.5], [33, 57.5], [36, 46], [36, -46], [33, -57.5], [-33, -57.5], [-36, -46]];
  fan(out, 'field', lawn.map(([x, z]) => [x, 0.1, z]), grass);
  if (detail < 2) return;
  const loop = (r) => {
    const a = lane(r - 0.09, 0.1, steps),
      b = lane(r + 0.09, 0.1, steps);
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      quad4(out, 'field', b[i], b[j], a[j], a[i], line);
    }
  };
  // Lane lines on the curves and straights beside the grass.
  for (const r of detail > 2 ? [37.7, 38.9, 40.1, 41.3, 42.5, 43.7, 44.9] : [38.9, 41.3, 43.7]) loop(r);
  const [px, pz, w, y] = [33.3, 54.3, 0.16, 0.15];
  const frame = (x, z0, z1) => {
    flat(-x, x, z0 - w, z0 + w, y, line);
    flat(-x, x, z1 - w, z1 + w, y, line);
    flat(-x - w, -x + w, z0 + w, z1 - w, y, line);
    flat(x - w, x + w, z0 + w, z1 - w, y, line);
  };
  frame(px, -pz, pz);
  flat(-px + w, px - w, -w, w, y, line);
  for (const s of [-1, 1]) {
    const inner = pz - 16.5;
    flat(-20.15, 20.15, s * inner - w, s * inner + w, y, line);
    for (const x of [-20.15, 20.15])
      flat(x - w, x + w, s > 0 ? inner + w : -pz + w, s > 0 ? pz - w : -inner - w, y, line);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12;
    strip(out, 'field', oval(9.3, 9.3, y + 0.04), oval(9, 9, y + 0.04), a, b, line);
  }
}

/** Bottom of the four flights, in the order east-south, west-south, west-north, east-north. */
const flights = [
  [3, -1.2],
  [17, -0.4],
  [23, -5],
  [37, -2.6],
];
function deck(out, detail) {
  const n = [BAYS / 2, BAYS, BAYS * 2, BAYS * 2][detail];
  const edge = [131.5, 154.5];
  const open = (a, b) => flights.some(([k]) => Math.abs((a + b) / 2 / BAY - k) < 0.5);
  around(n, (a, b, i) => {
    strip(out, 'concrete', oval(...edge, FOOT), oval(...edge, DECK), a, b, base);
    strip(out, 'concrete', oval(...edge, DECK), oval(113, 136, DECK), a, b, paving);
    if (detail === 0 || open(a, b)) return;
    const [r, z] = edge;
    strip(out, 'concrete', oval(r + 0.05, z + 0.05, DECK - 0.7), oval(r + 0.05, z + 0.05, 6.1), a, b, white);
    if (detail > 1) strip(out, 'concrete', oval(r - 0.35, z - 0.35, 6.1), oval(r - 0.35, z - 0.35, DECK), a, b, white);
    if (detail > 1) strip(out, 'concrete', oval(r + 0.05, z + 0.05, 6.1), oval(r - 0.35, z - 0.35, 6.1), a, b, white);
    if (detail > 1 || i % 2) {
      const pad = (b - a) * 0.16;
      strip(out, 'glass', oval(r + 0.06, z + 0.06, 0.6), oval(r + 0.06, z + 0.06, 3.6), a + pad, b - pad, dark);
    }
  });
  if (detail === 0) return;
  // The north end stands on filled ground: a grassed bank slopes down from the deck. Its foot stays
  // below the ground all along, and both ends run out against the wall.
  const reach = (t) => 13 * smooth(0.6, 0.78, -Math.sin(t));
  around(n, (a, b) => {
    if (reach(a) + reach(b) === 0) return;
    const low = (t) => at(edge[0] + 0.2 + reach(t), edge[1] + 0.2 + reach(t), FOOT + 0.2, t);
    const high = oval(edge[0] + 0.2, edge[1] + 0.2, DECK - 0.9);
    strip(out, 'field', low, high, a, b, bank);
  });
  for (const [k, bottom] of flights) {
    const p = at(...edge, 0, (k + 0.5) * BAY),
      q = at(...edge, 0, (k - 0.5) * BAY);
    const F = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]);
    const w = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const steps = detail === 1 ? 1 : Math.round((DECK - bottom) / (detail > 2 ? 0.34 : 0.8));
    const run = (DECK - bottom) * 2;
    if (detail === 1) {
      quad4(out, 'concrete', F.P(0, bottom, run), F.P(w, bottom, run), F.P(w, DECK, 0), F.P(0, DECK, 0), paving);
    } else
      for (let i = 0; i < steps; i++) {
        const y0 = bottom + ((DECK - bottom) * i) / steps,
          y1 = bottom + ((DECK - bottom) * (i + 1)) / steps,
          d1 = run * (1 - i / steps),
          d0 = run * (1 - (i + 1) / steps);
        quad4(out, 'concrete', F.P(0, y0, d1), F.P(w, y0, d1), F.P(w, y1, d1), F.P(0, y1, d1), shade);
        quad4(out, 'concrete', F.P(0, y1, d1), F.P(w, y1, d1), F.P(w, y1, d0), F.P(0, y1, d0), paving);
      }
    quad4(out, 'concrete', F.P(0, FOOT, run), F.P(w, FOOT, run), F.P(w, bottom, run), F.P(0, bottom, run), base);
    // Sloping white side walls that stand a little above the steps.
    for (const [u0, u1] of [
      [-0.5, 0.1],
      [w - 0.1, w + 0.5],
    ]) {
      const P = (u, y, d) => F.P(u, y, d);
      const [lo, hi] = [bottom + 1, DECK + 1.1];
      quad4(out, 'concrete', P(u1, FOOT, run), P(u1, FOOT, -0.4), P(u1, hi, -0.4), P(u1, lo, run), white);
      quad4(out, 'concrete', P(u0, FOOT, -0.4), P(u0, FOOT, run), P(u0, lo, run), P(u0, hi, -0.4), white);
      quad4(out, 'concrete', P(u0, lo, run), P(u1, lo, run), P(u1, hi, -0.4), P(u0, hi, -0.4), white);
      quad4(out, 'concrete', P(u0, FOOT, run), P(u1, FOOT, run), P(u1, lo, run), P(u0, lo, run), white);
    }
  }
}

function build(out, detail) {
  field(out, detail);
  bowl(out, detail);
  deck(out, detail);
  wall(out, detail);
  entrances(out, detail);
  steelwork(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
