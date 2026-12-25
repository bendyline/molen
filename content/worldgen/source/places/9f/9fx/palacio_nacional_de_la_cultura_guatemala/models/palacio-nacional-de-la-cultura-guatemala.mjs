import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['base', 'wall', 'roof', 'cut', 'glass'];

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  cut: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const green = rgb('b3b8a0'),
  greenDark = rgb('9ba08b'),
  trim = rgb('c6c7b2'),
  frame = rgb('cdcab6'),
  plinth = rgb('92968a'),
  flatRoof = rgb('a3a198'),
  membrane = rgb('e3e3dc'),
  pink = rgb('c7ab9c'),
  shade = rgb('3b3f3a'),
  pane = rgb('45443f');

/** Ground falls toward the east; the walls go down below its lowest point. */
const FOOT = -4.9;
const CORNICE = 15;
const HIGH = 23.6;

/** Outer wall of the mapped outline: four corner pavilions, long wings between them. */
const PLAN = [
  [-65.1, 35.2],
  [-51.9, 35.2],
  [-51.9, 33.4],
  [51.9, 33.4],
  [51.9, 35.2],
  [65.1, 35.2],
  [65.1, 22.1],
  [63.4, 22.1],
  [63.4, -20.2],
  [65.1, -20.2],
  [65.1, -34.4],
  [51.9, -34.4],
  [51.9, -32.9],
  [18.3, -32.9],
  [18.3, -34.4],
  [7.4, -34.4],
  [7.4, -32.9],
  [-5.6, -32.9],
  [-5.6, -34.4],
  [-16.9, -34.4],
  [-16.9, -32.9],
  [-51.9, -32.9],
  [-51.9, -34.4],
  [-65.1, -34.4],
  [-65.1, -20.2],
  [-63.4, -20.2],
  [-63.4, 22.1],
  [-65.1, 22.1],
];
const COURTS = [
  [-48.6, -21.8, -12.4, 10],
  [21.1, 48, -11.9, 10.6],
];
const SLOTS = [
  [-44.4, -26.1, 14.7, 19.3],
  [25.6, 43.8, 15.3, 19.9],
];

/** Move every edge of a right-angled ring outward by d. */
function grow(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const m = wallFace(a, p).normal,
      n = wallFace(p, b).normal;
    return [p[0] + (m[0] + n[0]) * d, p[1] + (m[1] + n[1]) * d];
  });
}
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = true) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
  const window = (F, u, y, w, h, options = {}) =>
    opening(out, F, u, y, w, h, {
      d: 0.05,
      glassSlot: 'glass',
      frameSlot: 'cut',
      frameDepth: 0.2,
      frameWidth: detail > 1 ? 0.36 : 0,
      glass: pane,
      frame,
      sill: false,
      ...options,
      ...(detail < 2 ? { head: 'flat' } : {}),
    });
  /** Projecting cornice round a ring, with its balustrade and urns. */
  const crown = (ring, y, reach, posts, urns) => {
    extrude(out, 'cut', grow(ring, reach), y - 0.6, y, trim, {
      bottom: detail > 0,
      topSlot: 'roof',
      topColor: flatRoof,
    });
    if (detail === 0) return;
    const r = outwardRing(ring);
    for (let i = 0; i < r.length; i++) {
      const F = wallFace(r[i], r[(i + 1) % r.length]);
      if (F.length < 3) continue;
      fbox(out, 'cut', F, 0, F.length, y, y + 0.22, -0.45, 0, greenDark);
      fbox(out, 'cut', F, 0, F.length, y + 0.98, y + 1.2, -0.45, 0, trim, { bottom: true });
      if (detail === 1) continue;
      const n = Math.max(1, Math.round(F.length / posts));
      for (let k = 0; k <= n; k++) {
        const u = 0.3 + ((F.length - 0.6) * k) / n;
        fbox(out, 'cut', F, u - 0.24, u + 0.24, y + 0.2, y + 1, -0.42, -0.03, trim);
        if (!urns || k % 2 || F.normal[1] < 0.5) continue;
        fbox(out, 'cut', F, u - 0.17, u + 0.17, y + 1.2, y + 1.95, -0.4, -0.06, greenDark);
      }
    }
  };
  /** The two lower storeys of a wing: arched hoods below, flat heads above. */
  const storeys = (F, first, pitch, count, third) => {
    const step = detail === 0 ? 2 : 1;
    for (let i = 0; i < count; i += step) {
      const u = first + pitch * i;
      const w = detail === 0 ? 2.6 : 1.5;
      window(F, u, 2.2, w, 3);
      window(F, u, 6.9, w, 2.9);
      if (detail > 1) {
        fbox(out, 'cut', F, u - 1.25, u + 1.25, 1.72, 2.05, 0, 0.36, frame);
        // Round hood over the lower window.
        const hood = [0, 1, 2, 3, 4].map((k) => (k * Math.PI) / 4);
        fan(out, 'cut', hood.map((a) => F.P(u + 1.2 * Math.cos(a), 5.55 + 0.85 * Math.sin(a), 0.28)), frame);
        fbox(out, 'cut', F, u - 1.2, u + 1.2, 6.5, 6.8, 0, 0.36, frame);
        fbox(out, 'cut', F, u - 1.25, u + 1.25, 10.15, 10.4, 0, 0.36, frame);
      }
      if (third) window(F, u, 11.6, w, 2, { frameWidth: 0 });
    }
  };
  /** Side bay of the middle block and the corner pavilions, about eleven meters wide. */
  const towerBay = (F, u, door) => {
    if (door)
      window(F, u, 0.9, 3, 5, { head: 'round', glass: shade, frameWidth: detail ? 0.5 : 0 });
    const three = detail === 0 ? [[u, 5.2]] : [-1.75, 0, 1.75].map((d) => [u + d, 1.05]);
    for (const [at, w] of three) {
      window(F, at, 7.6, w, 3.2, { frameWidth: 0 });
      window(F, at, 18.5, detail === 0 ? 7.4 : 1.7, 2.7, {
        head: 'round',
        frameWidth: detail > 1 ? 0.28 : 0,
      });
    }
    if (detail === 0) return;
    fbox(out, 'cut', F, u - 3.1, u + 3.1, 11, 11.3, 0, 0.35, frame);
    fbox(out, 'cut', F, u - 1.8, u + 1.8, 11.5, 14.7, 0, 0.12, pink);
    if (detail > 1) fbox(out, 'cut', F, u - 0.9, u + 0.9, 12.1, 14.2, 0.1, 0.4, frame);
    for (const s of [-1, 1])
      fbox(out, 'cut', F, u + s * 2.6 - 0.35, u + s * 2.6 + 0.35, 7.4, 15.5, 0, 0.32, trim);
    const a = F.P(u - 3.3, 16.25, 0.62),
      b = F.P(u + 3.3, 16.25, 0.62),
      c = F.P(u, 17.6, 0.62);
    fan(out, 'cut', [a, b, c], greenDark);
    const back = (p) => F.P(...p, 0);
    quad4(out, 'cut', b, back([u + 3.3, 16.25]), back([u, 17.6]), c, trim);
    quad4(out, 'cut', c, back([u, 17.6]), back([u - 3.3, 16.25]), a, trim);
  };

  // Wings: two storeys of stone, a recessed gallery on the plaza side, then the deep cornice.
  extrude(out, 'base', grow(PLAN, 0.18), FOOT, 1.3, plinth);
  extrude(out, 'wall', PLAN, 0.5, 11.2, green);
  const inner = [];
  for (const p of PLAN) {
    if (p[1] === 33.4) inner.push([p[0], 31.2]);
    else inner.push(p);
  }
  extrude(out, 'wall', inner, 11.2, 13.9, greenDark, { top: false });
  extrude(out, 'wall', PLAN, 13.8, CORNICE, green, { bottom: true, topSlot: 'roof', topColor: flatRoof });
  if (detail > 0) {
    const r = outwardRing(PLAN);
    for (let i = 0; i < r.length; i++) {
      const F = wallFace(r[i], r[(i + 1) % r.length]);
      if (F.length > 6)
        for (const [y0, y1, d] of [
          [10.9, 11.25, 0.35],
          [6, 6.25, 0.2],
        ])
          fbox(out, 'cut', F, 0, F.length, y0, y1, 0, d, trim, { bottom: detail > 1 });
    }
  }
  crown(PLAN, CORNICE + 0.35, 0.75, 2.3, true);
  for (const [x0, x1] of [
    [-51.9, -17.2],
    [17.2, 51.9],
  ]) {
    const F = facade([x0, 33.4], [1, 0]);
    storeys(F, 1.95, 3.85, 9, false);
    const G = facade([x0, 31.2], [1, 0]);
    if (detail === 0) quad4(out, 'glass', F.P(0.6, 11.4, -2), F.P(34, 11.4, -2), F.P(34, 13.7, -2), F.P(0.6, 13.7, -2), shade);
    else
      for (let i = 0; i < 9; i++)
        window(G, 1.95 + 3.85 * i, 11.4, 2.1, 2.2, { head: 'round', frameWidth: 0, glass: shade });
    const step = detail === 2 ? 1.925 : detail === 1 ? 3.85 : 11.5;
    for (let u = 0.35; u < 34.8; u += step) {
      fbox(out, 'cut', F, u - 0.24, u + 0.24, 11.2, 13.85, -0.75, -0.27, trim);
      if (detail === 2) fbox(out, 'cut', F, u - 0.36, u + 0.36, 13.5, 13.85, -0.9, -0.1, trim);
    }
    if (detail > 0) fbox(out, 'cut', F, 0, 34.7, 11.2, 11.75, -0.5, -0.3, greenDark);
  }
  // The other three sides repeat the window order without the gallery (estimate).
  for (const [a, b, n] of [
    [[63.4, 22.1], [63.4, -20.2], 10],
    [[-63.4, -20.2], [-63.4, 22.1], 10],
    [[51.9, -32.9], [18.3, -32.9], 8],
    [[-16.9, -32.9], [-51.9, -32.9], 8],
  ]) {
    const F = wallFace(a, b);
    storeys(F, F.length / n / 2, F.length / n, n, true);
  }

  // Corner pavilions, a tower storey higher.
  for (const s of [-1, 1])
    for (const [z0, z1] of [
      [22.1, 35.2],
      [-34.4, -20.2],
    ]) {
      const [x0, x1] = s > 0 ? [51.9, 65.1] : [-65.1, -51.9];
      const ring = rect(x0, x1, z0, z1);
      extrude(out, 'wall', ring, CORNICE - 0.5, HIGH, green, { topSlot: 'roof', topColor: flatRoof });
      if (detail > 0) extrude(out, 'cut', grow(ring, 0.45), 16.1, 16.6, trim, { bottom: true });
      crown(ring, HIGH + 0.3, 1.1, 2.1, true);
      const plaza = z0 > 0;
      towerBay(facade([(x0 + x1) / 2, plaza ? z1 : z0], [plaza ? 1 : -1, 0]), 0, plaza);
      towerBay(facade([s > 0 ? x1 : x0, (z0 + z1) / 2], [0, -s]), 0, false);
      if (detail > 0) {
        const F = facade([s > 0 ? x0 : x1, (z0 + z1) / 2], [0, s]);
        for (const u of [-1.9, 0, 1.9]) window(F, u, 18.5, 1.5, 2.7, { head: 'round', frameWidth: 0 });
      }
    }

  // Middle block with the stepped gable.
  const front = 34.2;
  const mid = rect(-16.6, 16.6, 19.5, front);
  extrude(out, 'wall', mid, 1, HIGH, green, { topSlot: 'roof', topColor: flatRoof });
  if (detail > 0)
    for (const [x0, x1] of [
      [-17.2, -5.4],
      [5.4, 17.2],
    ])
      box('cut', x0, 15.9, 18.9, x1, 16.5, front + 0.75, trim);
  for (const s of [-1, 1]) {
    const [x0, x1] = s > 0 ? [5.6, 17.7] : [-17.7, -5.6];
    extrude(out, 'cut', rect(x0, x1, 18.6, front + 1.2), HIGH - 0.1, HIGH + 0.45, trim, {
      bottom: true,
      topSlot: 'roof',
      topColor: flatRoof,
    });
    if (detail > 0) {
      const F = facade([s > 0 ? 5.9 : -16.6, front], [1, 0]);
      const G = wallFace(s > 0 ? [16.6, front] : [-16.6, 19.5], s > 0 ? [16.6, 19.5] : [-16.6, front]);
      for (const [H, l] of [
        [F, 10.7],
        [G, 14.7],
      ]) {
        fbox(out, 'cut', H, 0, l, HIGH + 1.25, HIGH + 1.5, -0.45, 0, trim, { bottom: true });
        fbox(out, 'cut', H, 0, l, HIGH + 0.4, HIGH + 0.65, -0.45, 0, greenDark);
        const n = detail === 2 ? 6 : 3;
        for (let k = 0; k <= n; k++) {
          const u = 0.3 + ((l - 0.6) * k) / n;
          fbox(out, 'cut', H, u - 0.26, u + 0.26, HIGH + 0.6, HIGH + 1.3, -0.42, -0.03, trim);
          if (k % 2 === 0) fbox(out, 'cut', H, u - 0.2, u + 0.2, HIGH + 1.5, HIGH + 2.5, -0.42, -0.02, greenDark);
        }
      }
      for (const u of [3.4, 7.35, 11.3])
        window(G, u, 18.5, 1.9, 2.8, { head: 'round', frameWidth: detail > 1 ? 0.3 : 0 });
    }
    towerBay(facade([s * 11.1, front], [1, 0]), 0, false);
  }
  const C = facade([0, front], [1, 0]);
  const half = [
    [5.7, HIGH - 0.4],
    [5.7, 25],
    [4.7, 25.3],
    [4.4, 26.3],
    [3.2, 26.9],
    [1.9, 27.4],
    [1.3, 28.6],
  ];
  const gable = [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])];
  {
    // A thick upright slab: the gable is convex enough to fan from its foot.
    const f = (d) => gable.map(([u, y]) => C.P(u, y, d));
    const foot = (d) => C.P(0, HIGH - 0.4, d);
    const [a, b] = [f(0.35), f(-1.1)];
    for (let i = 0; i + 1 < gable.length; i++) {
      fan(out, 'wall', [foot(0.35), a[i], a[i + 1]], green);
      fan(out, 'wall', [foot(-1.1), b[i + 1], b[i]], green);
      quad4(out, 'cut', a[i], b[i], b[i + 1], a[i + 1], trim);
    }
    fbox(out, 'wall', C, -5.7, 5.7, 16.5, HIGH - 0.3, -0.2, 0.35, green, { bottom: true });
  }
  const arches = detail === 0 ? [[0, 9.6]] : [-4.2, -2.1, 0, 2.1, 4.2].map((u) => [u, 1.5]);
  for (const [u, w] of arches)
    window(C, u, 7.6, w, 3.4, { head: detail === 0 ? 'flat' : 'round', frameWidth: detail > 1 ? 0.25 : 0 });
  if (detail > 0) {
    for (const u of [-4.2, -2.1, 0, 2.1, 4.2]) {
      const ring = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const a = (k * Math.PI) / 4 + Math.PI / 8;
        return [u + Math.cos(a), 13.4 + Math.sin(a) * 1.15];
      });
      fan(out, 'cut', ring.map(([x, y]) => C.P(x, y, 0.08)), frame);
      fan(out, 'glass', ring.map(([x, y]) => C.P(u + (x - u) * 0.55, 13.4 + (y - 13.4) * 0.55, 0.14)), pane);
    }
    // Coat of arms in its arch between two columns.
    fbox(out, 'cut', C, -3.6, 3.6, 17.2, 17.9, 0.3, 1.1, greenDark, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'cut', C, s * 3 - 0.3, s * 3 + 0.3, 17.9, 22.2, 0.3, 0.95, trim);
    const arc = [0, 1, 2, 3, 4, 5, 6].map((k) => (k * Math.PI) / 6);
    for (let i = 0; i + 1 < arc.length; i++) {
      const p = (a, r, d) => C.P(r * Math.cos(a), 22.2 + r * Math.sin(a) * 1.05, d);
      const [a, b] = [arc[i], arc[i + 1]];
      quad4(out, 'cut', p(a, 2.7, 0.8), p(a, 3.4, 0.8), p(b, 3.4, 0.8), p(b, 2.7, 0.8), trim);
      quad4(out, 'cut', p(a, 3.4, 0.8), p(a, 3.4, 0.3), p(b, 3.4, 0.3), p(b, 3.4, 0.8), trim);
      quad4(out, 'cut', p(b, 2.7, 0.8), p(b, 2.7, 0.3), p(a, 2.7, 0.3), p(a, 2.7, 0.8), greenDark);
    }
    const shield = [
      [-1.6, 19.6],
      [0, 18.6],
      [1.6, 19.6],
      [1.8, 21.9],
      [0.9, 23.3],
      [0, 23.8],
      [-0.9, 23.3],
      [-1.8, 21.9],
    ];
    fan(out, 'cut', shield.map(([u, y]) => C.P(u, y, 0.55)), pink);
    for (let i = 0; i < 8; i++) {
      const [p, q] = [shield[i], shield[(i + 1) % 8]];
      quad4(out, 'cut', C.P(...p, 0.3), C.P(...q, 0.3), C.P(...q, 0.55), C.P(...p, 0.55), greenDark);
    }
    box('cut', -0.5, 28.5, front - 0.8, 0.5, 29.5, front + 0.1, trim);
    box('cut', -0.07, 29.5, front - 0.42, 0.07, 36.5, front - 0.28, greenDark);
  }

  // Portico along the foot of the middle block.
  const P0 = -17.4,
    P1 = 17.4,
    pf = 37.1;
  box('base', P0, FOOT, front - 0.4, P1, 0.95, pf, plinth, false);
  for (let i = 0; i < (detail === 2 ? 3 : 0); i++)
    box('base', -9.5, FOOT, pf - 0.1, 9.5, 0.7 - i * 0.28, pf + 0.45 * (i + 1), plinth, false);
  box('wall', P0, 5.2, front - 0.2, P1, 6.6, pf, green);
  box('cut', P0 - 0.35, 6.25, front - 0.2, P1 + 0.35, 6.7, pf + 0.35, trim);
  if (detail > 0) {
    const D = facade([P0, pf], [1, 0]);
    fbox(out, 'cut', D, 0, P1 - P0, 7.35, 7.6, -0.4, 0, trim, { bottom: true });
    for (let k = 0; k <= (detail === 2 ? 20 : 6); k++) {
      const u = 0.25 + ((P1 - P0 - 0.5) * k) / (detail === 2 ? 20 : 6);
      fbox(out, 'cut', D, u - 0.24, u + 0.24, 6.7, 7.4, -0.38, -0.03, trim);
    }
  }
  for (const [u, w] of [
    [0, 6],
    [-10.9, 4],
    [10.9, 4],
  ])
    window(C, u, 1, w, 4.1, { head: detail === 0 ? 'flat' : 'round', rise: 2, glass: shade, frameWidth: detail > 1 ? 0.5 : 0 });
  const columns = detail === 0 ? [-16, -6.5, 6.5, 16] : [-16.6, -15.2, -13.8, -8.6, -7.2, -5.8, -4.4];
  for (const u of detail === 0 ? columns : [...columns, ...columns.map((x) => -x)]) {
    const r = detail === 0 ? 1.4 : 0.42;
    const sides = detail === 2 ? 8 : 4;
    const z = pf - 0.75;
    const ring = Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) * Math.PI * 2) / sides;
      return [u + r * Math.cos(a), z + 0.42 * Math.sin(a)];
    });
    extrude(out, 'cut', ring, 0.9, 5.25, trim, { top: false });
    if (detail === 2) {
      box('cut', u - 0.52, 0.9, z - 0.52, u + 0.52, 1.5, z + 0.52, trim, false);
      box('cut', u - 0.5, 4.8, z - 0.5, u + 0.5, 5.25, z + 0.5, trim);
    }
  }
  // Rear projections.
  for (const [a, b] of [
    [18.3, 7.4],
    [-5.6, -16.9],
  ]) {
    const F = facade([a, -34.4], [-1, 0]);
    for (const t of detail === 0 ? [0.5] : [0.25, 0.75]) {
      const u = (a - b) * t;
      for (const y of [2.2, 6.9, 11.6]) window(F, u, y, detail === 0 ? 6 : 1.7, y > 10 ? 2 : 3);
    }
  }

  // White membranes over the two courts and glass over the two narrow light wells.
  for (const [x0, x1, z0, z1] of COURTS) {
    const n = detail === 2 ? 8 : detail === 1 ? 6 : 4;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [x0 - 1 + (x1 - x0 + 2) * t, 16 + 4.6 * Math.sin(Math.PI * t)];
    });
    for (let i = 0; i < n; i++) {
      const [[a, ya], [b, yb]] = [pts[i], pts[i + 1]];
      quad4(out, 'roof', [a, ya, z1 + 1], [b, yb, z1 + 1], [b, yb, z0 - 1], [a, ya, z0 - 1], membrane);
    }
    for (const [z, dir] of [
      [z1 + 1, 1],
      [z0 - 1, -1],
    ]) {
      const ring = [[pts[0][0], CORNICE, z], [pts[n][0], CORNICE, z], ...pts.slice().reverse().map(([x, y]) => [x, y, z])];
      fan(out, 'roof', dir > 0 ? ring : ring.reverse(), rgb('8e9089'));
    }
    for (const [x, dir] of [
      [x0 - 1, -1],
      [x1 + 1, 1],
    ]) {
      const F = facade([x, dir > 0 ? z1 + 1 : z0 - 1], [0, -dir]);
      quad4(out, 'roof', F.P(0, CORNICE, 0), F.P(z1 - z0 + 2, CORNICE, 0), F.P(z1 - z0 + 2, 16, 0), F.P(0, 16, 0), membrane);
    }
  }
  if (detail > 0)
    for (const [x0, x1, z0, z1] of SLOTS) box('glass', x0, CORNICE - 0.1, z0, x1, 15.8, z1, rgb('7f8f92'), false);
}
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
