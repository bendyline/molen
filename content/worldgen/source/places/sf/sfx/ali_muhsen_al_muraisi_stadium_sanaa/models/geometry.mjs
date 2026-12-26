/**
 * Ali Muhsen Al-Muraisi Stadium in the Al-Thawra Sports City of Sanaa. No openly licensed
 * photograph shows it, so the model rests on the mapped outline and on open satellite scenes of
 * 2021 and 2022: an oval of raked terraces in blocks of yellow, violet, orange and white seats, a
 * red athletics ground with a pitch of dry grass, and a white roof over the western main stand.
 * Heights and the plain outer wall are estimates.
 *
 * Meters. The origin lies on the running track level in the middle of the pitch. Local +Z points
 * to the south end, local +X to the eastern terrace.
 */
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.9 },
  seats: { graph: 'plaster_lime', slot: 'foundation', metallic: 0, roughness: 0.8 },
  ground: { graph: 'earth_adobe', slot: 'trim', metallic: 0, roughness: 0.95 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.1, roughness: 0.55 },
};
const wall = rgb('b9ad99'),
  rib = rgb('a99d8a'),
  step = rgb('c0b6a6'),
  yellow = rgb('d8c062'),
  violet = rgb('b3a0c2'),
  orange = rgb('cd7f58'),
  white = rgb('e2dccd'),
  track = rgb('b9573c'),
  pitch = rgb('a98a57'),
  line = rgb('ddd6c6'),
  sheet = rgb('e8e6df'),
  steel = rgb('8f8f8c'),
  shade = rgb('6d675e');
const tint = (c, k) => c.map((v) => v * k);

/** Outer edge of the terraces: straight sides of 110 m and half-oval ends. */
const HALF = 83.6,
  END = 69,
  LONG = 55,
  DEPTH = 24,
  LOW = 1.3,
  RIM = 8,
  FOOT = -4.5;
const LENGTH = 612.8;
const around = (inset, a) => {
  // a in quarters of the oval: 0..1 northeast end, 1..2 east side, 2..3 south end and so on.
  const p = HALF - inset,
    q = END - inset;
  if (a < 1) return [p * Math.sin((a * Math.PI) / 2), -LONG - q * Math.cos((a * Math.PI) / 2)];
  if (a < 2) return [p, -LONG + 2 * LONG * (a - 1)];
  if (a < 4) return [p * Math.cos(((a - 2) * Math.PI) / 2), LONG + q * Math.sin(((a - 2) * Math.PI) / 2)];
  if (a < 5) return [-p, LONG - 2 * LONG * (a - 4)];
  return [-p * Math.cos(((a - 5) * Math.PI) / 2), -LONG - q * Math.sin(((a - 5) * Math.PI) / 2)];
};
/** Distances along the middle row where the seat color changes, read from the satellite scenes. */
const BLOCKS = [
  [5, yellow], [25, orange], [42, violet], [56, yellow], [72, orange], [104, yellow], [127, violet],
  [143, orange], [165, violet], [180, yellow], [209, orange], [232, yellow], [246, violet], [261, orange],
  [277, yellow], [300, violet], [318, orange], [341, violet], [357, yellow], [384, orange], [398, yellow],
  [436, white], [494, yellow], [522, orange], [538, yellow], [556, violet], [579, orange], [598, violet],
];
const NOTCHES = [
  [55.1, -76.3],
  [62.3, 70.7],
  [-57.3, 73.8],
  [-63.5, -70.5],
];
const NOTCH = 2.2,
  CUT = 12.5;
const MIDDLE = (() => {
  const n = 2400,
    s = [0];
  let a = around(14, 0);
  for (let i = 1; i <= n; i++) {
    const b = around(14, (6 * i) / n);
    s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    a = b;
  }
  return s.map((v) => (v * LENGTH) / s[n]);
})();
const quarterAt = (d) => {
  const i = Math.max(1, MIDDLE.findIndex((v) => v >= d));
  const t = (d - MIDDLE[i - 1]) / (MIDDLE[i] - MIDDLE[i - 1]);
  return (6 * (i - 1 + t)) / (MIDDLE.length - 1);
};
/** Gangways cut into the lower rows, as distances along the middle row: the four mapped notches. */
const GATES = NOTCHES.map(([x, z]) => {
  let best = [1e9, 0];
  for (let i = 0; i < MIDDLE.length; i++) {
    const p = around(14, (6 * i) / (MIDDLE.length - 1)),
      d = Math.hypot(p[0] - x, p[1] - z);
    if (d < best[0]) best = [d, MIDDLE[i]];
  }
  // Keep a gangway and its walls inside one block, clear of the stair at the block's start.
  for (const [b] of BLOCKS) {
    if (best[1] >= b && best[1] < b + NOTCH + 2) return b + NOTCH + 2;
    if (best[1] < b && best[1] > b - NOTCH - 0.6) return b - NOTCH - 0.6;
  }
  return best[1];
});
/** Stations round the oval: every color change plus steps short enough for the curve. */
function stations(tier) {
  const out = [];
  for (const [i, [d, color]] of BLOCKS.entries()) {
    const e = i + 1 < BLOCKS.length ? BLOCKS[i + 1][0] : LENGTH + BLOCKS[0][0],
      long = [60, 14, 7][tier],
      straight = (v) => around(0, quarterAt(v % LENGTH))[1] ** 2 < LONG ** 2;
    const cuts = tier === 0 ? [] : GATES.filter((g) => g - NOTCH > d && g + NOTCH < e).map((g) => [g - NOTCH, g + NOTCH]);
    let from = d;
    for (const [u, v, cut] of [...cuts.flatMap(([g, h]) => [[null, g, false], [g, h, true]]), [null, e, false]]) {
      const w = u ?? from,
        n = cut || (straight(w) && straight(v)) ? 1 : Math.max(1, Math.round((v - w) / long));
      for (let k = 0; k < n; k++) out.push({ a: quarterAt((w + ((v - w) * k) / n) % LENGTH), color, first: w === d && k === 0, cut });
      from = v;
    }
  }
  return out;
}

const up = (out, slot, a, b, c, d, color) => quad4(out, slot, a, b, c, d, color);
function terraces(out, tier) {
  const S = stations(tier),
    rows = [1, 5, 18][tier],
    at = (inset, s, y) => {
      const [x, z] = around(inset, s.a);
      return [x, y, z];
    };
  for (let i = 0; i < S.length; i++) {
    const s = S[i],
      t = S[(i + 1) % S.length];
    // Outer wall and rim walk.
    quad4(out, 'concrete', at(0, t, FOOT), at(0, s, FOOT), at(0, s, RIM + 1), at(0, t, RIM + 1), wall);
    quad4(out, 'concrete', at(0.4, s, RIM), at(0.4, t, RIM), at(0.4, t, RIM + 1), at(0.4, s, RIM + 1), wall);
    up(out, 'concrete', at(0, s, RIM + 1), at(0.4, s, RIM + 1), at(0.4, t, RIM + 1), at(0, t, RIM + 1), rib);
    up(out, 'concrete', at(0.4, s, RIM), at(2.4, s, RIM), at(2.4, t, RIM), at(0.4, t, RIM), step);
    // Front wall toward the track.
    if (!s.cut) quad4(out, 'concrete', at(DEPTH, s, FOOT), at(DEPTH, t, FOOT), at(DEPTH, t, LOW), at(DEPTH, s, LOW), wall);
    if (tier === 0) {
      up(out, 'seats', at(2.4, s, RIM), at(DEPTH, s, LOW), at(DEPTH, t, LOW), at(2.4, t, RIM), s.color);
      continue;
    }
    const w = (DEPTH - 2.4) / rows,
      h = (RIM - LOW) / rows;
    const last = s.cut ? Math.round((CUT - 2.4) / w) : rows;
    if (s.cut) {
      // Back wall with a dark doorway, floor and side walls of the gangway.
      const p = 2.4 + last * w,
        y = RIM - last * h;
      quad4(out, 'concrete', at(p, s, FOOT), at(p, t, FOOT), at(p, t, y), at(p, s, y), wall);
      const m = { a: s.a + (t.a - s.a) * 0.2 },
        k = { a: s.a + (t.a - s.a) * 0.8 };
      quad4(out, 'concrete', at(p + 0.06, m, 0.05), at(p + 0.06, k, 0.05), at(p + 0.06, k, 2.5), at(p + 0.06, m, 2.5), shade);
      up(out, 'ground', at(p, s, 0), at(DEPTH, s, 0), at(DEPTH, t, 0), at(p, t, 0), track);
      for (let r = last; r < rows; r++) {
        const q = 2.4 + r * w,
          e = RIM - (r + 1) * h;
        quad4(out, 'concrete', at(q + w, s, FOOT), at(q, s, FOOT), at(q, s, e), at(q + w, s, e), wall);
        quad4(out, 'concrete', at(q, t, FOOT), at(q + w, t, FOOT), at(q + w, t, e), at(q, t, e), wall);
      }
    }
    for (let r = 0; r < last; r++) {
      const p = 2.4 + r * w,
        y = RIM - (r + 1) * h;
      quad4(out, 'concrete', at(p, s, y), at(p, t, y), at(p, t, y + h), at(p, s, y + h), tint(s.color, 0.8));
      up(out, 'seats', at(p, s, y), at(p + w, s, y), at(p + w, t, y), at(p, t, y), s.color);
    }
    if (tier === 2 && s.first) {
      // Stair between two blocks.
      const u = { a: s.a },
        v = { a: (s.a + 0.018) % 6 };
      for (let r = 0; r < rows; r++) {
        const p = 2.4 + r * w,
          y = RIM - (r + 1) * h;
        up(out, 'concrete', at(p + 0.05, u, y + 0.2), at(p + w * 0.5, u, y + 0.2), at(p + w * 0.5, v, y + 0.2), at(p + 0.05, v, y + 0.2), step);
        quad4(out, 'concrete', at(p + w * 0.5, u, y), at(p + w * 0.5, v, y), at(p + w * 0.5, v, y + 0.2), at(p + w * 0.5, u, y + 0.2), tint(step, 0.85));
        up(out, 'concrete', at(p + w * 0.5, u, y + 0.05), at(p + w, u, y + 0.05), at(p + w, v, y + 0.05), at(p + w * 0.5, v, y + 0.05), step);
      }
    }
  }
  if (tier < 2) return;
  // Even ribs on the outer wall.
  const n = 64;
  for (let i = 0; i < n; i++) {
    const a = quarterAt((LENGTH * (i + 0.5)) / n),
      p = around(0, a - 0.004),
      q = around(0, a + 0.004),
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      m = around(0, a),
      o = [t[1], -t[0]],
      P = (u, d, y) => [m[0] + t[0] * u + o[0] * d, y, m[1] + t[1] * u + o[1] * d];
    const g = 0.35,
      d = 0.5,
      y = RIM + 0.6;
    quad4(out, 'concrete', P(g, d, FOOT), P(-g, d, FOOT), P(-g, d, y), P(g, d, y), rib);
    quad4(out, 'concrete', P(-g, d, FOOT), P(-g, 0, FOOT), P(-g, 0, y), P(-g, d, y), rib);
    quad4(out, 'concrete', P(g, 0, FOOT), P(g, d, FOOT), P(g, d, y), P(g, 0, y), rib);
    quad4(out, 'concrete', P(g, d, y), P(-g, d, y), P(-g, 0, y), P(g, 0, y), rib);
  }
}

/** Red ground, pitch and its standard marks. */
function field(out, tier) {
  const n = [8, 16, 36][tier],
    ring = [];
  for (const [a, b] of [
    [0, 1],
    [2, 4],
    [5, 6],
  ])
    for (let i = 0; i <= (n * (b - a)) / 2; i++) ring.push(around(DEPTH, a + (2 * i) / n - (i === n && b === 6 ? 1e-9 : 0)));
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3) tri(out, 'ground', [0, 0, 0], [q[0], 0, q[1]], [p[0], 0, p[1]], track);
  }
  const flat = (x0, x1, z0, z1, y, color) =>
    quad4(out, 'ground', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  const X = 35.5,
    Z = 55.7;
  flat(-X, X, -Z, Z, 0.05, pitch);
  if (tier < 2) return;
  const w = 0.12,
    x = 33,
    z = 52,
    y = 0.09;
  for (const s of [-1, 1]) {
    flat(s * x - w, s * x + w, -z, z, y, line);
    flat(-x + w, x - w, s * z - w, s * z + w, y, line);
    for (const [u, v] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      const e = s * (z - v);
      flat(-u, u, e - w, e + w, y, line);
      for (const k of [-1, 1]) flat(k * u - w, k * u + w, Math.min(e + s * w, s * (z - w)), Math.max(e + s * w, s * (z - w)), y, line);
    }
    // Goal frames.
    for (const k of [-1, 1]) abox(out, 'roof', [k * 3.66 - 0.06, 0, s * z - 0.06], [k * 3.66 + 0.06, 2.44, s * z + 0.06], sheet, { bottom: false });
    abox(out, 'roof', [-3.6, 2.38, s * z - 0.06], [3.6, 2.5, s * z + 0.06], sheet);
  }
  flat(-x + w, x - w, -w, w, y, line);
  const m = 32;
  for (let i = 0; i < m; i++) {
    const p = (r, k) => [r * Math.cos((2 * Math.PI * k) / m), y + 0.04, r * Math.sin((2 * Math.PI * k) / m)];
    quad4(out, 'ground', p(9.27, i + 1), p(9.27, i), p(9.03, i), p(9.03, i + 1), line);
  }
}

/** White roof over the main stand on closed back and end walls. */
function mainStand(out, tier) {
  const x0 = -82,
    x1 = -58,
    z0 = -36,
    z1 = 26,
    back = 12.4,
    front = 14.4,
    thick = 0.45,
    y = (x) => back + ((front - back) * (x - x0)) / (x1 - x0);
  const P = (x, z, d) => [x, y(x) + d, z];
  quad4(out, 'roof', P(x0, z1, thick), P(x1, z1, thick), P(x1, z0, thick), P(x0, z0, thick), sheet);
  quad4(out, 'roof', P(x0, z0, 0), P(x1, z0, 0), P(x1, z1, 0), P(x0, z1, 0), tint(sheet, 0.8));
  quad4(out, 'roof', P(x1, z1, 0), P(x1, z0, 0), P(x1, z0, thick), P(x1, z1, thick), sheet);
  quad4(out, 'roof', P(x0, z0, 0), P(x0, z1, 0), P(x0, z1, thick), P(x0, z0, thick), sheet);
  quad4(out, 'roof', P(x0, z1, 0), P(x1, z1, 0), P(x1, z1, thick), P(x0, z1, thick), sheet);
  quad4(out, 'roof', P(x1, z0, 0), P(x0, z0, 0), P(x0, z0, thick), P(x1, z0, thick), sheet);
  // Back wall between the rim and the roof.
  abox(out, 'concrete', [-81.6, RIM - 0.2, z0 + 0.6], [-81.1, y(-81.1) - 0.02, z1 - 0.6], wall, { bottom: false });
  if (tier === 0) return;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const z = z0 + 1 + ((z1 - z0 - 2) * i) / (n - 1);
    if (tier === 2) {
      // Sloping beam under the roof.
      const b = (x, d, k) => [x, y(x) - d, z + k];
      const deep = (x) => 0.1 + (1.5 * (x1 - 1 - x)) / (x1 - x0);
      for (const k of [-1, 1]) {
        const q = [b(-81, deep(-81), 0.15 * k), b(x1 - 1, deep(x1 - 1), 0.15 * k), b(x1 - 1, -0.05, 0.15 * k), b(-81, -0.05, 0.15 * k)];
        quad4(out, 'roof', ...(k > 0 ? q : q.reverse()), steel);
      }
      quad4(out, 'roof', b(-81, deep(-81), -0.15), b(x1 - 1, deep(x1 - 1), -0.15), b(x1 - 1, deep(x1 - 1), 0.15), b(-81, deep(-81), 0.15), shade);
    }
    const g = -74,
      foot = RIM - ((HALF + g - 2.4) * (RIM - LOW)) / (DEPTH - 2.4) - 0.6;
    abox(out, 'roof', [g - 0.2, foot, z - 0.2], [g + 0.2, y(g) - 0.02, z + 0.2], steel, { bottom: false });
  }
}

function build(out, tier) {
  terraces(out, tier);
  field(out, tier);
  mainStand(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 24000 });
