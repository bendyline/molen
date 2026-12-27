/**
 * The Temple of the Sun at Pachacamac (Inca, about 1470-1533): a trapezoid of six terraces, 174 m along its front to the sea, on the
 * highest hill of the sanctuary; walls of quarried stone below and adobe above, half buried under their own rubble and sand, with the
 * broken rooms on the terraces, the row of niches on the front, the gate and steps on the land side and what is left of the two
 * buildings on the top.
 *
 * Frame (footprint.json, heading -47.8 degrees): +Z faces the sea (southwest), the origin is the middle of the temple; Y = 0 is the
 * foot of the lowest wall. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_drywall', roughness: 0.95 },
  sand: { slot: 'roof', graph: 'stucco', roughness: 0.98 },
};

const ADOBE = rgb('b4946a'),
  STONE = rgb('a48d68'),
  RUBBLE = rgb('a98f68'),
  SAND = rgb('c0a880'),
  RED = rgb('a8704c'),
  DARK = rgb('4a3a28');

/** The corners of the lowest wall: west, south, east and north of the hill. */
const BASE = [[-91, 64.6], [83.2, 64.6], [78.4, -47.7], [-63.6, -84.7]];
const TOPS = [3.4, 6.6, 9.8, 12.6, 15.2, 17.6];
/** How far each terrace stands back from the one below, on the front, the southeast, the land side and the northwest. */
const BACK = [[0, 0, 0, 0], [9, 6, 8, 4], [18, 12, 16, 8.5], [27, 18, 23, 13.5], [36, 25, 29, 19], [45, 32, 35, 25]];
const COUNTS = [[2, 1, 1, 2], [6, 4, 5, 5], [24, 16, 20, 20], [72, 48, 60, 60]];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
const hash = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth noise from 0 to 1 along a line, one new value every `run` meters. */
const noise = (s, run, k) => {
  const i = Math.floor(s / run),
    f = s / run - i,
    w = f * f * (3 - 2 * f);
  return hash(i, k) * (1 - w) + hash(i + 1, k) * w;
};

/** The four corners of terrace k, its sides moved in and cut with each other. */
function corners(k) {
  const lines = BASE.map((a, i) => {
    const b = BASE[(i + 1) % 4],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = [-d[1], d[0]];
    return { p: [a[0] - n[0] * BACK[k][i], a[1] - n[1] * BACK[k][i]], d, n, l };
  });
  return lines.map((m, i) => {
    const o = lines[(i + 3) % 4],
      q = o.d[0] * m.d[1] - o.d[1] * m.d[0],
      t = ((m.p[0] - o.p[0]) * m.d[1] - (m.p[1] - o.p[1]) * m.d[0]) / q;
    return { at: [o.p[0] + o.d[0] * t, o.p[1] + o.d[1] * t], n: m.n };
  });
}
const RINGS = range(6).map(corners);

/** Where a wall has fallen: 0 it stands, 1 it is a slope of rubble. The niche wall and the gate stand. */
function fallen(k, side, t) {
  const x = RINGS[k][side].at[0] + (RINGS[k][(side + 1) % 4].at[0] - RINGS[k][side].at[0]) * t;
  if (side === 0 && k === 4 && x > -50 && x < -8) return 0;
  if (side === 2 && k === 0 && Math.abs(t - 0.55) < 0.12) return 0;
  const v = noise((side * 1.37 + t) * 160, 15, k + 3) - (k === 1 ? 0.12 : k === 5 ? -0.12 : 0);
  return Math.min(1, Math.max(0, (v - 0.4) * 4.5));
}

/** Points round terrace k, `move(side, t)` giving the distance out from its edge and the height. */
function loop(k, detail, move) {
  const pts = [];
  for (const side of range(4)) {
    const n = COUNTS[detail][side],
      a = RINGS[k][side],
      b = RINGS[k][(side + 1) % 4],
      prev = RINGS[k][(side + 3) % 4].n;
    for (const i of range(n)) {
      const t = i / n,
        [d, y] = move(side, t),
        c = [a.at[0] + (b.at[0] - a.at[0]) * t, a.at[1] + (b.at[1] - a.at[1]) * t];
      // At a corner the point moves along both sides' normals.
      const u = i ? a.n : [(a.n[0] + prev[0]) / (1 + a.n[0] * prev[0] + a.n[1] * prev[1]), (a.n[1] + prev[1]) / (1 + a.n[0] * prev[0] + a.n[1] * prev[1])];
      pts.push([c[0] + u[0] * d, y, c[1] + u[1] * d]);
    }
  }
  return pts;
}

/** The faces between two loops, the lower or outer one first. */
function skin(out, slot, lo, hi, color) {
  const n = lo.length;
  for (const i of range(n)) {
    const j = (i + 1) % n,
      c = color(i / n);
    tri(out, slot, lo[i], lo[j], hi[j], c);
    tri(out, slot, lo[i], hi[j], hi[i], c);
  }
}

function hill(out, detail) {
  const at = (u) => {
    const n = COUNTS[detail],
      total = n[0] + n[1] + n[2] + n[3];
    let i = Math.round(u * total),
      s = 0;
    while (i >= n[s] && s < 3) i -= n[s++];
    return [s, i / n[s]];
  };
  let low = null;
  for (const k of range(6)) {
    const y0 = k ? TOPS[k - 1] : 0,
      h = TOPS[k] - y0,
      f = (s, t) => fallen(k, s, t),
      grain = (s, t) => noise((s + t) * 160, 5, k + 40);
    const tint = (base) => (u) => {
      const [s, t] = at(u),
        r = f(s, t);
      const wall = mix(base, RED, (noise((s + t) * 160, 9, k + 20) - 0.6) * 1.3);
      return mix(wall, RUBBLE, r).map((v) => v * (0.92 + 0.16 * hash(Math.round(u * 997), k)));
    };
    const foot = loop(k, detail, (s, t) => [0.3 + f(s, t) * 3.4, y0 - (k ? 0.1 : 0.6) + grain(s, t) * 0.5]);
    const top = loop(k, detail, (s, t) => [-0.2 - f(s, t) * 2.4, TOPS[k] - f(s, t) * 0.9 - grain(s, t) * 0.45]);
    // The ground of the terrace below, or the bank of rubble under the lowest wall.
    if (low) {
      if (detail > 1) {
        const mid = low.map((p, i) => p.map((v, q) => (v + foot[i][q]) / 2 + (q === 1 ? (hash(i, k + 9) - 0.5) * (detail > 2 ? 0.35 : 0) + 0.15 : 0)));
        skin(out, 'sand', low, mid, () => SAND);
        skin(out, 'sand', mid, foot, () => mix(SAND, RUBBLE, 0.4));
      } else skin(out, 'sand', low, foot, () => SAND);
    } else {
      const bank = loop(0, detail, (s, t) => [7 + f(s, t) * 5, -8]);
      skin(out, 'sand', bank, foot, () => mix(SAND, RUBBLE, 0.5));
    }
    if (detail < 2) skin(out, 'adobe', foot, top, tint(mix(ADOBE, STONE, 0.5)));
    else {
      // Quarried stone below, a narrow ledge, adobe above.
      const m = loop(k, detail, (s, t) => [0.15 + f(s, t) * 1.4, y0 + h * (0.42 + 0.1 * grain(s, t))]),
        n = loop(k, detail, (s, t) => [-0.25 + f(s, t) * 0.9, y0 + h * (0.44 + 0.1 * grain(s, t))]);
      skin(out, 'stone', foot, m, tint(STONE));
      skin(out, 'sand', m, n, () => SAND);
      skin(out, 'adobe', n, top, tint(ADOBE));
    }
    low = top;
  }
  // The top: an open court between the two buildings.
  const court = loop(5, detail, () => [-9, 17.5]);
  skin(out, 'sand', low, court, () => SAND);
  const m = court.reduce((a, p) => a.map((v, i) => v + p[i] / court.length), [0, 0.15, 0]);
  for (const i of range(court.length)) tri(out, 'sand', court[i], court[(i + 1) % court.length], m, SAND);
}

/** A broken wall from a to b: its top falls and rises along its run. */
function stump(out, a, b, y, h, detail, { thick = 1.1, seed = 1, keep = 0.35, slot = 'adobe', color = ADOBE } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = wallFace(a, b),
    n = detail > 2 ? Math.max(2, Math.round(l / 2.2)) : detail > 1 ? Math.max(1, Math.round(l / 6)) : 1;
  const top = (u) => y + h * (keep + (1 - keep) * noise(u, 6.6, seed));
  for (const i of range(n)) {
    const u = (l * i) / n,
      v = (l * (i + 1)) / n,
      c = color.map((q) => q * (0.92 + 0.14 * hash(i, seed)));
    const [p, q] = detail > 1 ? [top(u), top(v)] : [y + h * 0.65, y + h * 0.65];
    quad4(out, slot, F.P(u, y - 0.6, 0), F.P(v, y - 0.6, 0), F.P(v, q, -0.15), F.P(u, p, -0.15), c);
    quad4(out, slot, F.P(v, y - 0.6, -thick), F.P(u, y - 0.6, -thick), F.P(u, p, 0.15 - thick), F.P(v, q, 0.15 - thick), c);
    quad4(out, 'sand', F.P(u, p, -0.15), F.P(v, q, -0.15), F.P(v, q, 0.15 - thick), F.P(u, p, 0.15 - thick), RUBBLE);
    if (i === 0) quad4(out, slot, F.P(u, y - 0.6, -thick), F.P(u, y - 0.6, 0), F.P(u, p, -0.15), F.P(u, p, 0.15 - thick), c);
    if (i === n - 1) quad4(out, slot, F.P(v, y - 0.6, 0), F.P(v, y - 0.6, -thick), F.P(v, q, 0.15 - thick), F.P(v, q, -0.15), c);
  }
}

/** A room of broken walls: a rectangle turned with one side of the terraces, some walls left out. */
function room(out, side, t, inset, w, d, y, h, detail, seed, open = 4) {
  const a = BASE[side],
    b = BASE[(side + 1) % 4],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    n = [-e[1], e[0]];
  const p = (u, v) => [a[0] + e[0] * (t * l + u) - n[0] * (inset + v), a[1] + e[1] * (t * l + u) - n[1] * (inset + v)];
  const q = [p(-w / 2, 0), p(w / 2, 0), p(w / 2, d), p(-w / 2, d)];
  for (const i of range(4)) if (i !== open) stump(out, q[i], q[(i + 1) % 4], y, h, detail, { seed: seed * 7 + i });
}

function rooms(out, detail) {
  // The two buildings on the top: outer walls and what is left of the partitions.
  for (const [x0, x1, z0, z1, s] of [[-50, -26, -26, 16.5, 11], [20, 46, -14, 16.5, 23]]) {
    const y = 17.45;
    const q = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    for (const i of range(4)) stump(out, q[i], q[(i + 1) % 4], y, i ? 3 : 3.8, detail, { seed: s + i, thick: 1.4, keep: 0.45 });
    if (detail < 1) continue;
    const m = (x0 + x1) / 2;
    stump(out, [m, z1 - 1.6], [m, z0 + 14], y, 2.4, detail, { seed: s + 5 });
    if (detail > 1) for (const [k, z] of [z1 - 11, z1 - 20].entries()) stump(out, [x0 + 1.5, z], [m - 1.2, z], y, 2.2, detail, { seed: s + 7 + k });
    if (detail > 1) stump(out, [m, z0 + 11], [x1 - 1.6, z0 + 11], y, 2.4, detail, { seed: s + 9 });
  }
  if (detail < 1) return;
  // Rooms on the terraces.
  const list = [
    [0, 0.13, 1.2, 22, 6.2, 3.1, 2], [0, 0.36, 1.2, 12, 6, 3.1, 1.6], [0, 0.72, 1.2, 16, 6, 3.1, 1.9], [0, 0.55, 10.4, 11, 5.6, 6.3, 1.7], [0, 0.3, 19.4, 10, 5.4, 9.5, 1.6],
    [1, 0.4, 0.9, 12, 4, 3.1, 1.6], [2, 0.16, 1, 18, 5.6, 3.1, 2.2], [2, 0.36, 1, 14, 5.6, 3.1, 2], [2, 0.75, 1, 16, 5.6, 3.1, 2.2], [2, 0.88, 1, 9, 5.6, 3.1, 1.6], [2, 0.3, 9, 14, 5.4, 6.3, 1.8], [2, 0.66, 9, 18, 5.4, 6.3, 2],
  ];
  for (const [i, [side, t, inset, w, d, y, h]] of list.entries()) room(out, side, t, inset, w, d, y, h, detail, i + 31, i % 3 ? 4 : 2);
}

/** The row of niches on the front, high up. */
function niches(out, detail) {
  const z = 64.6 - 36,
    F = facade([0, z + 0.55], [1, 0]);
  const [a, b] = [-46, -14];
  fbox(out, 'adobe', F, a, b, 12.3, 15.9, -1.6, 0, ADOBE);
  if (detail < 1) return;
  const n = detail > 1 ? 13 : 7;
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n,
      w = detail > 1 ? 0.6 : 1;
    flat(out, 'adobe', F, u - w, u + w, 13.3, 15.1, 0.04, DARK);
    if (detail < 3) continue;
    // The jambs and the lintel of each niche.
    for (const s of [-1, 1]) fbox(out, 'adobe', F, u + s * 0.72 - 0.13, u + s * 0.72 + 0.13, 13.2, 15.2, 0, 0.2, ADOBE);
    fbox(out, 'stone', F, u - 0.9, u + 0.9, 15.2, 15.5, 0, 0.24, STONE, { bottom: true });
  }
}

/** The way in from the land: a flight of stone steps up to a gap between two long walls. */
function gate(out, detail) {
  const t = 0.55,
    a = BASE[2],
    b = BASE[3],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const F = facade([a[0] + e[0] * t * l, a[1] + e[1] * t * l], e);
  for (const s of [-1, 1]) {
    const [u, v] = s < 0 ? [-24, -2.1] : [2.1, 27];
    fbox(out, 'adobe', F, u, v, -2, 5.4, -1.8, 0.7, ADOBE);
    flat(out, 'adobe', { P: (q, y) => F.P(u + v - q, y, -1.8) }, u, v, 0, 5.4, 0, ADOBE);
    if (detail > 1) fbox(out, 'stone', F, u, v, -2, 1.9, 0.4, 0.95, STONE);
  }
  flight(out, 'stone', F, -2.1, 2.1, -3, 3.4, 0.4, 11, [2, 4, 9, 18][detail], STONE, -8);
}

/** The visitors' shelter on the lookout below the front: posts and a roof of cane. */
function shelter(out, detail) {
  if (detail < 1) return;
  for (const x of [-49.2, -44.8]) for (const z of [82.6, 85.4]) abox(out, 'adobe', [x - 0.09, -1, z - 0.09], [x + 0.09, 3.5, z + 0.09], RUBBLE);
  abox(out, 'sand', [-49.7, 3.5, 82], [-44.3, 3.72, 86], RUBBLE);
}

function build(out, detail) {
  shelter(out, detail);
  hill(out, detail);
  rooms(out, detail);
  niches(out, detail);
  gate(out, detail);
}

export const parts = { hill, rooms, niches, gate };

/** From kilometers away: the terraces, the two buildings, the gate walls. */
function skyline(out) {
  hill(out, 0);
  rooms(out, 0);
  niches(out, 0);
}

const OVER = ['sand', 'stone', 'adobe'];

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

