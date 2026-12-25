/**
 * de Young Museum over its mapped roof outline: one long copper roof cut by four courts, a wide
 * overhang at the west end and the twisted tower at the north corner.
 * Zero is the ground of the front; +Z faces the Music Concourse, +X runs northeast.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  copper: { slot: 'wall', graph: 'metal_painted', roughness: 0.78, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Museum glazing',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const LAYERS = ['base', 'copper', 'roof', 'glass', 'trim'];
const tones = ['7d6156', '775a4f', '84695d', '735952', '7f5f51'].map((c) => rgb(c));
const [copper] = tones;
const deep = rgb('5c443c'),
  slab = rgb('9a8a80'),
  roofTone = rgb('8f8a8b'),
  overhang = rgb('858b92'),
  skylight = rgb('c3d2d3'),
  pane = rgb('5f8f94'),
  dark = rgb('33312f'),
  paving = rgb('b9ad99'),
  tan = rgb('b79f72');

/** The service yard behind the museum lies about six meters lower than the front. */
const FOOT = -7;
const TOP = 9.9;
const EAVE = 8.2;
const WEST = -59;

const COURT = [
  [17.7, -5.4],
  [33.5, -8],
  [41.3, -5.2],
  [55.5, -0.2],
  [33.3, 7.9],
  [17.8, 5.2],
];
/** Walls below the roof; the fingers end where the overhang begins. */
const BODY = [
  [71.2, 25],
  [71.2, -16.4],
  [34, -16.9],
  [0.7, -23.1],
  [61.9, -23.3],
  [61.9, -50.7],
  [WEST, -51.1],
  [WEST, -28.5],
  [-22.8, -28.8],
  [-7.6, -23.1],
  [-57.6, -22.7],
  [WEST, -23.4],
  [WEST, -6],
  [-26.7, -0.2],
  [WEST, 5.6],
  [WEST, 25],
];
const ROOF = [
  [71.2, 25],
  [71.2, -16.4],
  [34, -16.9],
  [0.7, -23.1],
  [61.9, -23.3],
  [61.9, -50.7],
  [-73.4, -51.1],
  [-73.3, 25],
];
const WEST_COURTS = [
  [
    [-22.8, -28.8],
    [-7.6, -23.1],
    [-57.6, -22.7],
    [-66.6, -27.8],
    [-66.2, -28.5],
  ],
  [
    [-70.3, -7.9],
    [-59.8, -6.1],
    [-26.7, -0.2],
    [-59.8, 5.7],
    [-70.2, 7.5],
  ],
];
/** Tower plan at its foot and at the top, as mapped: north, east, south and west corner. */
const LOW = [
  [62, -50.7],
  [71.1, -50.7],
  [71.2, -22.8],
  [62.1, -22.8],
];
const HIGH = [
  [73.7, -51.1],
  [83.7, -51.1],
  [66.7, -22.4],
  [56.6, -22.4],
];
const TOWER = { start: 9.6, deck: 37.4, box: 40.6, top: 48.77 };

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = true) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
  /** Copper sheets: a wall in panels whose tone changes a little, as on the weathered skin. */
  const panels = (a, b, y0, y1, seed = 0) => {
    const F = wallFace(a, b);
    if (F.length < 0.1) return;
    const n = detail === 0 ? 1 : Math.max(1, Math.round(F.length / (detail === 2 ? 5.5 : 18)));
    const rows = detail === 2 && y1 - y0 > 5 ? 3 : 1;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const [u0, u1] = [(F.length * i) / n, (F.length * (i + 1)) / n];
        const [v0, v1] = [y0 + ((y1 - y0) * j) / rows, y0 + ((y1 - y0) * (j + 1)) / rows];
        const tone = detail === 0 ? copper : tones[(i * 3 + j * 7 + seed) % tones.length];
        quad4(out, 'copper', F.P(u0, v0), F.P(u1, v0), F.P(u1, v1), F.P(u0, v1), tone);
      }
  };
  const around = (ring, y0, y1, skip = () => false) => {
    const r = outwardRing(ring);
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      if (!skip(p, q)) panels(p, q, y0, y1, i);
    });
  };

  // Walls. The front has a long recess, five meters high, that leads into the entrance court.
  const isFront = (p, q) => p[1] === 25 && q[1] === 25;
  around(BODY, -1.2, EAVE, isFront);
  extrude(out, 'base', BODY, FOOT, -1.2, rgb('a59d90'), { top: false });
  const [r0, r1, back, lintel] = [-11, 69, 20.5, 5];
  panels([WEST, 25], [r0, 25], -1.2, EAVE, 1);
  panels([r1, 25], [71.2, 25], -1.2, EAVE, 2);
  panels([r0, 25], [r1, 25], lintel, EAVE, 3);
  panels([r0, back], [r1, back], 0, lintel, 4);
  panels([r0, 25], [r0, back], 0, lintel, 0);
  panels([r1, back], [r1, 25], 0, lintel, 0);
  quad4(out, 'copper', [r0, lintel, back], [r1, lintel, back], [r1, lintel, 25], [r0, lintel, 25], deep);
  quad4(out, 'base', [r0, 0, 25], [r1, 0, 25], [r1, 0, back], [r0, 0, back], paving);
  quad4(out, 'base', [r0, -1.2, 25], [r1, -1.2, 25], [r1, 0, 25], [r0, 0, 25], paving);
  const recess = wallFace([r0, back], [r1, back]);
  fbox(out, 'glass', recess, 37, 44.5, 0.05, 4.6, 0, 0.06, dark);
  if (detail > 0) {
    fbox(out, 'glass', recess, 50, 62, 0.3, 3.9, 0, 0.08, pane);
    fbox(out, 'glass', recess, 8, 30, 0.3, 3.9, 0, 0.08, pane);
  }
  if (detail === 2)
    for (let u = 8; u <= 62; u += 2.4)
      if (u < 30.1 || u > 49.9) fbox(out, 'trim', recess, u - 0.06, u + 0.06, 0.3, 3.9, 0.05, 0.16, deep);

  // Roof plate with the overhang above the west terrace.
  extrude(out, 'copper', ROOF, EAVE, TOP, copper, {
    holes: [COURT, ...WEST_COURTS],
    bottom: true,
    topSlot: 'roof',
    topColor: roofTone,
  });
  box('roof', -73.2, TOP - 0.1, -50.9, -58.6, TOP + 0.12, 24.8, overhang, false);
  if (detail === 2)
    for (const court of [WEST_COURTS[1]])
      extrude(out, 'roof', [[-70.4, -8], [-64.8, -7], [-64.8, 6.7], [-70.4, 7.6]], TOP - 0.05, TOP + 0.16, rgb('c9c0ae'), {});

  // Entrance court: walls, paving and glazed fronts.
  const inside = outwardRing(COURT).reverse();
  for (let i = 0; i < inside.length; i++) panels(inside[i], inside[(i + 1) % inside.length], 0, EAVE, i);
  extrude(out, 'base', COURT, FOOT, 0.05, paving);
  if (detail > 0)
    for (let i = 0; i < inside.length; i++) {
      const F = wallFace(inside[i], inside[(i + 1) % inside.length]);
      fbox(out, 'glass', F, 1, F.length - 1, 0.2, 3.6, 0, 0.07, dark);
    }
  // Glazed ends of the fingers under the overhang, and the glass passage across the garden court.
  for (const [a, b] of [
    [
      [WEST, -49.5],
      [WEST, -30],
    ],
    [
      [WEST, -22],
      [WEST, -7.4],
    ],
    [
      [WEST, 7],
      [WEST, 23.5],
    ],
  ]) {
    const F = wallFace(a, b);
    fbox(out, 'glass', F, 0, F.length, 0.1, 4.2, 0, 0.08, pane);
    if (detail === 2)
      for (let u = 0; u <= F.length + 0.01; u += F.length / 6)
        fbox(out, 'trim', F, u - 0.07, u + 0.07, 0.1, 4.2, 0.05, 0.18, deep);
  }
  box('glass', 61.9, FOOT, -23.2, 66, 7.6, -16.6, pane, false);

  // Long skylights.
  const lights = [
    [-43.5, 3, -49, -44.4],
    [-26, -15, -16.3, -13.4],
    [-26, 8, -10.8, -6.8],
    [-26, 8, -3.6, -0.8],
    [-40, 1.4, 6.8, 9.6],
    [-41, -1, 12.6, 18],
    [-40, -1, 21, 23.8],
  ];
  for (const [x0, x1, z0, z1] of detail === 0 ? [lights[0], lights[2], lights[5]] : lights)
    box('glass', x0, TOP - 0.05, z0, x1, TOP + 0.35, z1, skylight, false);
  if (detail === 2) box('roof', 20, TOP - 0.05, -40.2, 34.5, TOP + 1.1, -38.6, slab, false);

  tower();

  function tower() {
    const plan = (y) => {
      const t = Math.max(0, Math.min(1, (y - TOWER.start) / (43 - TOWER.start)));
      return LOW.map(([x, z], i) => [x + (HIGH[i][0] - x) * t, z + (HIGH[i][1] - z) * t]);
    };
    /** The same outline, every side moved inward by d. */
    const inset = (ring, d) =>
      ring.map((p, i) => {
        const side = (q, r) => {
          const [x, z] = [r[0] - q[0], r[1] - q[1]];
          const l = Math.hypot(x, z);
          return { q: [q[0] - (z / l) * d, q[1] + (x / l) * d], v: [x, z] };
        };
        const A = side(ring[(i + 3) % 4], p),
          C = side(p, ring[(i + 1) % 4]);
        const det = A.v[0] * C.v[1] - A.v[1] * C.v[0];
        const t = ((C.q[0] - A.q[0]) * C.v[1] - (C.q[1] - A.q[1]) * C.v[0]) / det;
        return [A.q[0] + A.v[0] * t, A.q[1] + A.v[1] * t];
      });
    const at = (ring, y) => ring.map(([x, z]) => [x, y, z]);
    // Order seen from outside: LOW runs clockwise in plan, so walk it backwards.
    const skin = (lower, upper, slot, tone) => {
      const cols = slot === 'copper' && detail === 2 ? 4 : 1;
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const mix = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t);
        const n = i % 2 ? cols : Math.min(cols, 2);
        for (let c = 0; c < n; c++) {
          const [t0, t1] = [c / n, (c + 1) / n];
          const [a, b] = [mix(lower[j], lower[i], t0), mix(lower[j], lower[i], t1)];
          const [d, e] = [mix(upper[j], upper[i], t0), mix(upper[j], upper[i], t1)];
          const color = tone(i, c);
          tri(out, slot, a, b, e, color);
          tri(out, slot, a, e, d, color);
        }
      }
    };
    const levels = detail === 2 ? 8 : detail === 1 ? 5 : 3;
    skin(at(LOW, FOOT), at(LOW, TOWER.start), 'copper', (i) => tones[i]);
    const span = TOWER.deck - TOWER.start;
    for (let k = 0; k < levels; k++) {
      const [y0, y1] = [TOWER.start + (span * k) / levels, TOWER.start + (span * (k + 1)) / levels];
      // The two narrow ends are open mesh: darker, with floors and stairs showing through.
      skin(at(plan(y0), y0), at(plan(y1), y1), 'copper', (i, c) =>
        i % 2 === 0 ? (detail ? deep : copper) : tones[(k * 3 + c + i) % tones.length],
      );
      if (detail === 0) continue;
      const ring = at(plan(y1), y1);
      for (const [i, j, s] of [
        [1, 0, -1],
        [3, 2, 1],
      ]) {
        const [a, b] = [ring[i], ring[j]].map((p) => [p[0], p[1], p[2] + 0.07 * s]);
        const h = 0.55;
        quad4(out, 'trim', [a[0], a[1] - h, a[2]], [b[0], b[1] - h, b[2]], b, a, copper);
        if (detail < 2 || k === levels - 1) continue;
        // Stair flights climb from one side to the other.
        const lower = at(plan(y0), y0).map((p) => [p[0], p[1], p[2] + 0.07 * s]);
        const [p, q] = k % 2 ? [lower[i], b] : [lower[j], a];
        const cut = (u, v, t) => u.map((c, m) => c + (v[m] - c) * t);
        const [f, g] = [cut(p, q, 0.15), cut(p, q, 0.85)];
        const lift = (v) => [v[0], v[1] + 0.5, v[2]];
        const quad = k % 2 ? [f, g, lift(g), lift(f)] : [g, f, lift(f), lift(g)];
        quad4(out, 'trim', ...quad, slab);
      }
    }
    // Narrow window slit on both long sides.
    if (detail > 0)
      for (const [i, j, s] of [
        [2, 1, 1],
        [0, 3, -1],
      ]) {
        const [lo, hi] = [at(plan(23.4), 23.4), at(plan(24.5), 24.5)];
        const move = (p) => [p[0] + 0.1 * s, p[1], p[2]];
        const cut = (u, v, t) => u.map((c, m) => c + (v[m] - c) * t);
        const [a, b, c, d] = [cut(lo[i], lo[j], 0.12), cut(lo[i], lo[j], 0.9), cut(hi[i], hi[j], 0.9), cut(hi[i], hi[j], 0.12)].map(move);
        tri(out, 'glass', a, b, c, dark);
        tri(out, 'glass', a, c, d, dark);
      }
    // Observation floor: a band of clear glass between the shaft and the copper crown.
    const deck = at(plan(TOWER.deck), TOWER.deck);
    fan(out, 'roof', deck.slice().reverse(), slab);
    const crown = plan(TOWER.top);
    skin(at(inset(plan(TOWER.deck), 1), TOWER.deck), at(inset(crown, 1), TOWER.box + 0.1), 'glass', () => pane);
    skin(at(crown, TOWER.box), at(crown, TOWER.top), 'copper', (i, c) => tones[(i + c * 2) % tones.length]);
    fan(out, 'copper', at(crown, TOWER.box), deep);
    if (detail > 0) {
      const rim = inset(crown, 0.5);
      extrude(out, 'copper', crown, TOWER.top - 1.2, TOWER.top - 1.1, tan, {});
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const [a, b, c, d] = [at(rim, TOWER.top)[i], at(rim, TOWER.top)[j], at(rim, TOWER.top - 1.1)[j], at(rim, TOWER.top - 1.1)[i]];
        quad4(out, 'copper', d, c, b, a, deep);
        const [e, f] = [at(crown, TOWER.top)[i], at(crown, TOWER.top)[j]];
        quad4(out, 'copper', b, f, e, a, copper);
      }
    } else fan(out, 'roof', at(crown, TOWER.top).slice().reverse(), tan);
  }
}

export const buildModel = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
