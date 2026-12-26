/**
 * Garuda Wisnu Kencana, Bali: Nyoman Nuarta's copper and brass figure of Vishnu (Wisnu) riding the bird Garuda, completed in
 * 2018, on its stepped white and gray pedestal building.
 *
 * Frame (footprint.json): origin under the middle of the pedestal tower's front half, on the forecourt; +Z is the front,
 * north by a little east, where the entrance is and both figures look; +X is to the viewer's right, west.
 * The places and heights of the wing tips, tail, crown, beak, knees and cornices were solved together from five photographs
 * against the mapped plan; the published 121 m, 75 m and 46 m agree with them. The back is an estimate.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup. The sculpting tools are in figure.mjs, those for walls in parts.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { around, blob, body, curl, limb, profile, scales, skin } from './figure.mjs';
import { SIDES, block, faces, flat, lid, looking, mould, pick, range, rect, stud, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  clad: { slot: 'trim', graph: 'concrete_panel', roughness: 0.8 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  copper: { slot: 'foundation', graph: 'metal_copper', roughness: 0.7, metallic: 0 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.5, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const WHITE = rgb('e6e8ec'),
  PALE = rgb('f0f1f3'),
  GRAY = rgb('a9abb2'),
  SLOPE = rgb('73757c'),
  LOW = rgb('8c8f97'),
  DECK = rgb('767575'),
  LOUVRE = rgb('9a9ca3'),
  GLASS = rgb('3a4046'),
  BLACK = rgb('24272b'),
  GOLD = rgb('c9a964'),
  BRASS = rgb('a98645'),
  LIGHT = rgb('9db3ab'),
  MID = rgb('6b8580'),
  DIM = rgb('506462'),
  EYE = rgb('1f2b28');

/** Verdigris: pale where rain runs over it, dark brown-green underneath, a little different on every plate. */
const patina = (k = 1) => (p, n) => {
  const s = Math.sin(p[0] * 1.7 + p[1] * 2.3) * Math.sin(p[2] * 1.9 - p[1] * 0.9),
    t = Math.min(1, Math.max(0, 0.42 + 0.42 * n[1] + 0.16 * s)) * k;
  return t > 0.5 ? MID.map((v, i) => v + (LIGHT[i] - v) * (t - 0.5) * 1.7) : DIM.map((v, i) => v + (MID[i] - v) * t * 2);
};
const SKIN = patina(1),
  FEATHER = patina(0.86),
  HORN = patina(1.35);

// -------------------------------------------------------------------------------------------------- the pedestal

const TZ = 4; // middle of the pedestal tower
/** The tower's plan with half width w: square corners, 6 m less deep than wide. */
const plan = (w) => rect(-w, TZ - w + 3, w, TZ + w - 3);

/** The tower with its two galleries between flaring cornices, and the steps the figure sits on. */
function tower(out, d) {
  const shaft = 16.2;
  if (d < 1) {
    mould(out, 'wall', plan(shaft), [[0, 13], [0, 29.6]], WHITE);
    mould(out, 'clad', plan(18.9), [[0, 29.6], [0, 32.8], [-1.9, 33], [-1, 36.4, SLOPE], [1.4, 36.9], [1.4, 38.5], [0, 38.6], [0, 41.4, SLOPE], [1.7, 41.5], [1.7, 42.7]], LOW, { top: true, topColor: GRAY });
  } else {
    mould(out, 'wall', plan(shaft), [[0, 13], [0, 29]], WHITE);
    const corbel = pick(d, [], [[0, 29], [2.7, 30.4]], [[0, 29], [0.9, 29], [0.9, 29.5], [1.8, 29.5], [1.8, 30], [2.7, 30], [2.7, 30.4]], [[0, 29], [0.9, 29], [0.9, 29.5], [1.8, 29.5], [1.8, 30], [2.7, 30], [2.7, 30.4]]);
    mould(out, 'clad', plan(shaft), corbel, SLOPE);
    mould(out, 'clad', plan(shaft), [[2.7, 30.4], [2.7, 32.8], [0.4, 32.8]], GRAY);
    mould(out, 'dark', plan(shaft), [[0.4, 32.8], [0.4, 35.2]], GLASS);
    mould(out, 'clad', plan(shaft), d > 1 ? [[0.4, 35.2], [1.8, 35.2], [2.6, 35.8], [2.6, 36], [3.8, 36.7], [3.8, 36.9]] : [[0.4, 35.2], [3.8, 36.9]], SLOPE);
    mould(out, 'clad', plan(shaft), [[3.8, 36.9], [4.05, 36.9], [4.05, 38.5], [2.2, 38.5]], GRAY);
    mould(out, 'dark', plan(shaft), [[2.2, 38.5], [2.2, 41.5]], GLASS);
    mould(out, 'clad', plan(shaft), d > 1 ? [[2.2, 41.5], [4.1, 41.5], [4.1, 41.9], [4.4, 41.9], [4.4, 42.7]] : [[2.2, 41.5], [4.4, 41.5], [4.4, 42.7]], GRAY, { top: true });
    if (d === 1) for (const F of faces(plan(shaft + 3.7))) for (const u of range(8)) flat(out, 'clad', F, ((u + 0.75) * F.length) / 8, ((u + 1.25) * F.length) / 8 - 0.02, 38.5, 41.5, 0, GRAY);
  }
  for (const [w, y, Y] of [[18.2, 42.7, 45.4], [16.4, 45.4, 48], [14.6, 48, 50.6]]) mould(out, 'clad', plan(w), [[0, y], [0, Y]], GRAY, { top: true });
  if (d < 1) return;
  for (const [k, F] of faces(plan(shaft)).entries()) {
    const m = F.length / 2;
    // Three floors of small windows either side of a glazed bay with floor bands.
    if (d > 1 || F.normal[1] > 0.5) flat(out, 'glass', F, m - 5.9, m + 5.9, 16.6, 28.6, 0.05, GLASS);
    if (d > 1) {
      for (const y of [16.4, 21.4, 26.2]) stud(out, 'clad', F, m - 5.9, m + 5.9, y, y + 1.5, 0.05, 0.55, LOW, { bottom: true });
      for (const s of SIDES) stud(out, 'wall', F, m + s * 6.2 - 0.3, m + s * 6.2 + 0.3, 16, 29, 0, 0.7, WHITE);
      if (d === 3) for (const u of range(7)) stud(out, 'clad', F, m - 5.2 + u * 1.73 - 0.06, m - 5.2 + u * 1.73 + 0.06, 16.6, 28.6, 0.05, 0.25, LOW);
      for (const s of SIDES) for (const x of [8.2, 10.8, 13.4]) if (x < m - 0.8) for (const y of [18.8, 23.6, 28.3 - 0.4]) {
        flat(out, 'glass', F, m + s * x - 0.62, m + s * x + 0.62, y - 0.62, y + 0.62, 0.03, BLACK);
        if (d === 3) stud(out, 'wall', F, m + s * x - 0.72, m + s * x + 0.72, y - 0.78, y - 0.62, 0, 0.12, PALE, { bottom: true });
      }
    }
    if (d < 2) continue;
    // Posts of the upper gallery, and the paired, spreading ones of the lower.
    const G = faces(plan(shaft + 3.75))[k],
      n = Math.round(G.length / 2.05);
    for (const i of range(n + 1)) {
      const u = 0.35 + (i * (G.length - 0.7)) / n;
      stud(out, 'clad', G, u - 0.2, u + 0.2, 38.5, 41.5, -0.5, 0, GRAY, { top: false });
    }
    const H = faces(plan(shaft + 1.9))[k],
      q = Math.round(H.length / 2.05);
    for (const i of range(q + 1)) {
      const u = 0.3 + (i * (H.length - 0.6)) / q;
      stud(out, 'clad', H, u - 0.14, u + 0.14, 32.8, 35.2, -0.35, 0, GRAY, { top: false });
      if (d === 3 && i < q) {
        const w = (H.length - 0.6) / q;
        for (const s of SIDES) quad4(out, 'clad', H.P(u + w / 2 - 0.1, 33.2, -0.1), H.P(u + w / 2 + 0.1, 33.2, -0.1), H.P(u + w / 2 + s * w * 0.32 + 0.12, 35.2, -0.1), H.P(u + w / 2 + s * w * 0.32 - 0.12, 35.2, -0.1), GRAY);
      }
    }
  }
}
/** A flat-roofed block with a parapet. */
function box(out, ring, top, d, { foot = -3, rail = 0.9, band = true } = {}) {
  mould(out, 'wall', ring, d > 1 ? [[0, foot], [0, top - 0.9], ...(band ? [[0.12, top - 0.85]] : []), [band ? 0.12 : 0, top], [-0.45, top], [-0.45, top - rail]] : [[0, foot], [0, top]], WHITE);
  const inner = d > 1 ? insetOf(ring, 0.45) : ring;
  lid(out, 'deck', inner, d > 1 ? top - rail : top, DECK);
}
const insetOf = (ring, by) => {
  const c = ring.length;
  // Only used for plans with square corners.
  const r = [];
  for (let i = 0; i < c; i++) {
    const [p, q, s] = [ring[(i + c - 1) % c], ring[i], ring[(i + 1) % c]];
    const n1 = nrm(p, q),
      n2 = nrm(q, s);
    r.push([q[0] - (n1[0] + n2[0]) * by, q[1] - (n1[1] + n2[1]) * by]);
  }
  return r;
};
const nrm = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
};

/** The white terraces round the tower and the entrance block in front of it. */
function podium(out, d) {
  // The lowest terrace is a broad cross with an arm to the back; the next two step in and up.
  const low = [[-47, 46], [47, 46], [47, 21], [55, 21], [55, -18], [47, -18], [47, -46], [20.4, -46], [20.4, -77], [-20.4, -77], [-20.4, -46], [-47, -46], [-47, -18], [-55, -18], [-55, 21], [-47, 21]];
  box(out, low, 7.6, d);
  box(out, rect(-34, -34, 34, 38), 13.2, d, { foot: 5 });
  box(out, rect(-40, -18, 40, 18), 14.6, d, { foot: 5 });
  if (d > 0) {
    for (const s of SIDES) {
      const post = (x0, x1, z0, z1, y, Y) => block(out, 'wall', Math.min(s * x0, s * x1), z0, Math.max(s * x0, s * x1), z1, y, Y, WHITE);
      post(42.6, 47.8, 41.5, 46.8, -3, 8.6);
      post(25.5, 34.6, 34.5, 39, 5, 13.9);
      post(36, 40.7, 13.5, 18.6, 5, 15.4);
      post(42.6, 47.8, -46.8, -41.5, -3, 8.6);
      post(53, 55.6, 17.5, 21.6, -3, 9.4);
      post(53, 55.6, -18.6, -14.5, -3, 9.4);
      if (d === 3) {
        const F = looking.front(46);
        const lo = s > 0 ? 17.8 : -42.5;
        for (const i of range(3)) stud(out, 'wall', F, lo + 2 + i * 8, lo + 6.6 + i * 8, 0.2, 5.6, 0, 0.06, PALE);
      }
    }
  }
  // Entrance block: the front wall is pierced by the stepped gray portal.
  const X = 17.7,
    Z0 = 30,
    Z1 = 63.7,
    top = 14.3,
    F = looking.front(Z1);
  if (d < 2) box(out, rect(-X, Z0, X, Z1), top, d, { band: false });
  else {
    const door = { u: 0, half: 6.4, low: -3, spring: 7.4, rise: 0, kind: 'flat' };
    wall(out, 'wall', F, -X, X, -3, top, [door], WHITE, {});
    mould(out, 'wall', [[X, Z1], [X, Z0], [-X, Z0], [-X, Z1]], [[0, -3], [0, top]], WHITE, { closed: false });
    mould(out, 'wall', rect(-X, Z0, X, Z1), [[0, top], [-0.5, top], [-0.5, top - 0.7]], WHITE);
    lid(out, 'deck', insetOf(rect(-X, Z0, X, Z1), 0.5), top - 0.7, DECK);
    stud(out, 'wall', F, -X, X, 13.2, 13.35, 0, 0.1, PALE, { bottom: true });
    for (const [a, b] of [[-X, -8.6], [8.6, X]]) stud(out, 'wall', F, a, b, -3, 0.9, 0, 0.18, PALE);
    for (const i of range(17)) flat(out, 'dark', F, -16.45 + i * 2, -15.95 + i * 2, 11.6, 12.5, 0.03, LOUVRE);
    for (const u of [-13.3, -9.8 + 0.4, 9.4, 13.3]) {
      flat(out, 'dark', F, u - 0.85, u + 0.85, 7.2, 9.6, 0.03, LOUVRE);
      if (d === 3) for (const i of range(9)) stud(out, 'clad', F, u - 0.85, u + 0.85, 7.25 + i * 0.26, 7.33 + i * 0.26, 0.03, 0.09, GRAY, { bottom: true });
      if (d === 3) stud(out, 'wall', F, u - 0.85, u + 0.85, 2.6, 6.2, 0, 0.05, PALE);
    }
  }
  if (d < 1) flat(out, 'dark', F, -5.5, 5.5, 0, 7, 0.06, SLOPE);
  else portal(out, F, d);
  // The ribbed foot of the tower over the entrance block's roof.
  block(out, 'wall', -16.6, 16, 16.6, 30.6, 13, 19.2, WHITE, { topSlot: 'deck', topColor: DECK });
  if (d > 1) for (const i of range(14)) stud(out, 'wall', looking.front(30.6), -15.8 + i * 2.35, -14.75 + i * 2.35, 14, 18.4, 0, 0.35, PALE);
}
/** The gray portal: a deep frame under a stepped cornice, jambs and lintels stepping in to the doors. */
function portal(out, F, d) {
  const R = 3;
  if (d < 2) {
    stud(out, 'clad', F, -8.3, 8.3, -2, 11.2, 0, R, GRAY);
    flat(out, 'dark', F, -5.6, 5.6, 0, 7.4, R + 0.04, SLOPE);
    flat(out, 'dark', F, -3.8, 3.8, 0, 4.6, R + 0.08, BLACK);
    return;
  }
  const steps = d === 3 ? 5 : 2,
    open = 6.4,
    head = 7.4;
  for (const s of SIDES) stud(out, 'clad', F, s > 0 ? open : -7.6, s > 0 ? 7.6 : -open, -2, 9.2, 0, R, GRAY);
  stud(out, 'clad', F, -open, open, head, 9.2, 0, R, GRAY, { bottom: true });
  // Cornice in three steps.
  for (const [i, [y, Y]] of [[9.2, 9.9], [9.9, 10.55], [10.55, 11.2]].entries()) stud(out, 'clad', F, -7.6 - 0.28 * (i + 1), 7.6 + 0.28 * (i + 1), y, Y - (d === 3 ? 0.12 : 0), 0, R + 0.28 * (i + 1), GRAY, { bottom: true });
  // Recessed steps toward the doors.
  for (const i of range(steps)) {
    const w = open - ((i + 1) * 1.9) / steps,
      h = head - ((i + 1) * 1.5) / steps,
      z = R - 0.5 - (i * 3.4) / steps,
      tone = i % 2 ? SLOPE : LOW,
      o = open - (i * 1.9) / steps,
      t = head - (i * 1.5) / steps;
    for (const s of SIDES) stud(out, 'clad', F, s > 0 ? w : -o, s > 0 ? o : -w, -2, t, z - 3.4 / steps - 0.4, z, tone);
    stud(out, 'clad', F, -w, w, h, t, z - 3.4 / steps - 0.4, z, tone, { bottom: true });
  }
  // Doors at the back of the recess, on a low flight of steps.
  flat(out, 'wall', F, -4.6, 4.6, 0, 6.1, -1.4, GRAY);
  flat(out, 'dark', F, -3.7, 3.7, 0.9, 4.7, -1.36, BLACK);
  if (d === 3) for (const u of [-3.7, 0, 3.7]) stud(out, 'clad', F, u - 0.12, u + 0.12, 0.9, 4.8, -1.36, -1.2, PALE);
  for (const i of range(d === 3 ? 4 : 2)) stud(out, 'clad', F, -4.5, 4.5, -2, 0.9 - (i * 0.9) / (d === 3 ? 4 : 2), -1.36, 0.2 + i * 0.45, LOW);
}

// -------------------------------------------------------------------------------------------------- the figure

/** Garuda's body and the cloth and feathers falling from it to the pedestal. */
const CORE = profile([[43.5, 0.6, -5, 18.6, 10.4], [52, 1, -5, 18.2, 10], [61, 1.2, -5, 17.6, 9.6], [70, 0.2, -5, 14.8, 8.6], [80, -0.6, -4.6, 12.8, 7.4], [90, -1, -3.6, 12, 7], [96, -1.1, -2.6, 13.4, 7.6]]);
/** The raised tail, a hood of feathers that leans over Wisnu's head. */
const TAIL = profile([[92.5, -1.2, -2.2, 13.6, 8.6], [96, -1.2, -2.2, 14.8, 9.4], [100, -1.1, -2, 15.6, 9.8], [104.6, -1, -1.6, 16.8, 9.8], [108, -0.4, -1, 14, 8.4], [112, -1.2, 0.2, 10.8, 7.4], [116, -2.2, 2, 7.6, 5.8], [118.6, -2.8, 3.4, 5.8, 4.2], [120, -3, 4, 3.4, 2.4]]);

function core(out, d) {
  body(out, 'copper', CORE, pick(d, [43.5, 61, 80, 95], [43.5, 52, 61, 70, 80, 95], [43.5, 52, 61, 70, 80, 90, 95], [43.5, 48, 52, 56, 61, 66, 70, 75, 80, 85, 90, 95]), pick(d, 7, 10, 14, 20), SKIN);
  // Feathers down the back and flanks.
  if (d > 1) scales(out, 'copper', CORE, range(d === 3 ? 11 : 6).map((i) => (d === 3 ? [44 + i * 4.4, 48.4 + i * 4.4] : [44 + i * 8, 52 + i * 8])), d === 3 ? 12 : 7, FEATHER, { up: false, lift: 1.1, ridge: 0.45, from: Math.PI * 0.93, to: Math.PI * 2.07 });
}
function tail(out, d) {
  body(out, 'copper', TAIL, pick(d, [92.5, 101, 105, 112, 120], [92.5, 96, 101, 105, 108, 112, 116, 120], [92.5, 96, 100, 105, 108, 112, 116, 120], [92.5, 96, 100, 105, 108, 112, 116, 120]), pick(d, 7, 12, 16, 20), FEATHER);
  if (d > 1) {
    const rows = d === 3 ? [[92.6, 96.2], [95.6, 99.6], [99, 103], [102.4, 106.2], [105.6, 109.4], [108.8, 112.4], [111.8, 115.2], [114.6, 117.8], [117.2, 120]] : [[92.6, 98], [97, 103], [102, 107.5], [106.5, 112], [111, 116], [115, 119.8]];
    scales(out, 'copper', TAIL, rows, (j) => Math.max(8, Math.round((d === 3 ? 19 : 13) - j * (d === 3 ? 1.3 : 1.1))), FEATHER, { up: true, lift: 1.15, tip: 0.26, ridge: 0.35 });
  }
  // The thick rolled lip along the lower front.
  if (d > 0) {
    const n = pick(d, 0, 5, 8, 14);
    limb(out, 'copper', range(n + 1).map((i) => {
      const side = Math.pow(Math.abs(i / n - 0.5) * 2, 2),
        [x, z] = around(TAIL(94), Math.PI * (0.97 - (0.94 * i) / n), -0.5);
      return [x, 92.9 + 2.2 * side, z, 1.9 - 0.8 * side, 1.7 - 0.7 * side];
    }), SKIN, { sides: pick(d, 0, 4, 5, 8), flat: [0, 1, 0] });
  }
}

/** One wing; s = -1 to the viewer's left. Its feathers fan from the hand and the arm to the measured tips. */
function wing(out, s, d) {
  const L = s < 0,
    front = [0.62 * s, 0.1, 0.78],
    zt = (x) => -(Math.abs(x) - 10) * 0.86;
  const wide = { sides: pick(d, 4, 6, 6, 8), flat: front, steps: pick(d, 1, 1, 2, 2) };
  // The plate of the wing, from the shoulder to the hand.
  limb(out, 'copper', (d ? [[9, 81, 1, 10, 2.4], [15.4, 83.4, -4, 10.4, 2.1], [21, 86.4, -8.8, 7.4, 1.6], [25.6, 89.6, -13, 3.6, 1]] : [[9, 80, 1, 12, 2.6], [16.4, 80.6, -4.6, 15, 2.3], [22.6, 83, -10, 12.6, 1.7], [27, 89, -14, 6, 1]]).map(([x, ...q]) => [x * s, ...q]), FEATHER, { ...wide, turn: Math.PI / (d ? 6 : 4) });
  // Primaries: five horns that curl up out of the hand.
  const horns = L
    ? [[[-19, 86], [-22.6, 94.4], [-24.4, 99], [-23.3, 102.8], 1.9], [[-20, 85], [-26.2, 93.4], [-28.3, 98.2], [-27.4, 102], 1.9], [[-20, 84], [-29, 90.4], [-31.8, 94.6], [-31.6, 98.6], 1.9], [[-19, 82], [-27.4, 86], [-30.8, 87.4], [-32.4, 90.6], 1.9], [[-18, 80], [-24.6, 80.6], [-28, 81.4], [-30, 84], 1.7]]
    : [[[19, 86], [22.6, 95], [23.8, 99.4], [22.2, 103.4], 1.9], [[20, 85], [25.6, 94.6], [27.6, 99.6], [26.3, 104], 1.9], [[20, 84], [28.6, 91], [31, 96], [31, 100.2], 1.9], [[19, 82], [26.6, 86], [30, 87.4], [31.6, 91], 1.9], [[18, 80], [24, 80.4], [27, 81.2], [29, 84], 1.7]];
  for (const [a, b, c, e, r] of horns)
    limb(out, 'copper', d ? [[a[0], a[1], zt(a[0]) + 0.6, r * 1.3, 1.3], [b[0], b[1], zt(b[0]) + 0.4, r * 1.25, 1.3], [c[0], c[1], zt(c[0]) + 0.3, r * 0.95, 0.95], [(c[0] + 2 * e[0]) / 3, (c[1] + 2 * e[1]) / 3, zt(e[0]) + 0.1, r * 0.55, 0.55], [e[0], e[1], zt(e[0]), 0.12, 0.12]] : [[b[0] * 0.92, b[1] - 2, zt(b[0]), r * 1.4, 1.4], [e[0], e[1], zt(e[0]), 0.1, 0.1]], SKIN, { sides: pick(d, 3, 4, 4, 6), steps: pick(d, 1, 1, 2, 3), flat: front });
  // Secondaries: long blades with round ends along the lower edge.
  const tips = L
    ? [[-25, 76.4], [-25.4, 72.8], [-25, 69.4], [-24, 66.4], [-22.4, 63.9], [-20.4, 62], [-18.2, 61], [-16, 61.4]]
    : [[26, 77.6], [26.6, 73.8], [26.6, 70.2], [25.6, 67.2], [24.2, 64.9], [22.2, 63.6], [20, 63], [17.8, 63.2]];
  const use = pick(d, [tips[1], tips[5]], tips.filter((_, i) => i % 2 === 0), tips, tips);
  const fan = (from, to, w, forward, list) => {
    for (const [i, [x, y]] of list.entries()) {
      const t = i / (list.length - 1),
        root = [s * (15 - 4 * t), 86 - 7 * t],
        at = (q) => [root[0] + (x - root[0]) * q, root[1] + (y - root[1]) * q];
      const pts = [from, (from + to) / 2, to - 0.12, to - 0.03, to].map((q, j) => {
        const [px, py] = at(q);
        return [px + front[0] * forward, py, zt(px) + front[2] * forward - 0.4 + (j > 2 ? 0.3 : 0), w * [0.75, 1, 1, 0.72, 0.3][j], [0.7, 0.9, 0.75, 0.5, 0.2][j]];
      });
      limb(out, 'copper', d < 2 ? [pts[0], pts[2], pts[4]] : pts, FEATHER, { sides: pick(d, 3, 4, 4, 6), steps: 1, flat: front });
    }
  };
  fan(0.25, 1, pick(d, 3.4, 2.8, 2, 2), 0.3, use);
  if (d > 0) {
    const row = d === 1 ? horns.slice(1, 5).filter((_, i) => i % 2).map((h) => h[1]) : [...horns.slice(1).map((h) => h[1]), ...tips];
    if (d > 1) fan(0.12, 0.76, 2, 1.7, row);
    if (d === 3) {
      fan(0.05, 0.54, 1.8, 2.8, row);
      fan(0, 0.34, 1.8, 3.5, row.filter((_, i) => i % 2 === 0));
    }
    // The arch of the wing's shoulder, rising from the back and rolling over to the hand.
    const a = L ? [[-22.6, 93.4], [-19.6, 96.2], [-15.6, 95.6], [-12.4, 91.4], [-10.8, 86.4]] : [[21.6, 95.4], [18.6, 97.4], [14.6, 96], [11.8, 91.6], [10.2, 86.4]];
    limb(out, 'copper', a.map(([x, y], i) => [x, y - 0.6, zt(x) + 2 + i * 0.4, 2.1, 1.7]), SKIN, { sides: pick(d, 0, 4, 5, 8), steps: pick(d, 0, 1, 1, 3), flat: front });
    if (d === 3) limb(out, 'copper', a.map(([x, y], i) => [x * 0.93, y - 3.4, zt(x) + 3.4 + i * 0.4, 0.75, 0.9]), SKIN, { sides: 6, steps: 3, flat: front });
    // The hollow under the arch, and the arm from the shoulder to the hand.
    blob(out, 'copper', [15 * s, 89.4, -4.4], [7.6, 6.2, 1.5], patina(0.5), { seg: pick(d, 0, 5, 7, 12), lat: pick(d, 0, 3, 4, 6), yaw: 0.67 * s });
    limb(out, 'copper', [[8 * s, 80, 3.4, 2.8, 2], [13 * s, 84, 0.4, 3.4, 2.4], [18.6 * s, 87, -5, 3.2, 2], [24 * s, 89, -11, 2.4, 1.2]], FEATHER, { sides: pick(d, 0, 4, 6, 10), steps: pick(d, 0, 1, 1, 3), flat: front });
  }
}

/** Garuda: crouched, knees apart, head turned to the viewer's right with the beak half open. */
function garuda(out, d) {
  const c = 'copper',
    lo = d < 1,
    n = pick(d, 4, 5, 6, 14),
    st = pick(d, 1, 1, 2, 4),
    seg = pick(d, 5, 7, 9, 20),
    lat = pick(d, 3, 4, 5, 12);
  // Lap, belly, chest and neck.
  blob(out, c, [1.2, 56, 7], [14, 8.4, 9.4], SKIN, { seg, lat });
  blob(out, c, [-0.4, 67.2, 9.6], [7.2, 6.4, 9.4], SKIN, { seg, lat });
  if (!lo) blob(out, c, [-0.6, 73, 7.4], [9.4, 6, 7.4], SKIN, { seg, lat });
  if (!lo) limb(out, c, [[-0.8, 70, 11, 4.8], [-1.6, 76, 13.6, 4.4]], SKIN, { sides: n });
  // Head and beak.
  blob(out, c, [-2.2, 76.8, 14.8], [5.2, 4.6, 5.2], SKIN, { seg, lat, yaw: 0.6 });
  limb(out, c, lo ? [[-0.4, 77, 17.4, 3, 2.6], [5, 74, 23.6, 0.2]] : [[-0.6, 77, 17, 2.7, 2.9], [1.4, 77.7, 19.6, 2.1, 2.5], [3.2, 77.2, 21.8, 1.5, 2], [4.5, 75.8, 23, 0.9, 1.2], [4.7, 73.7, 23, 0.2]], HORN, { sides: n, steps: st, flat: [0, 1, 0] });
  if (!lo) limb(out, c, [[-0.8, 73.8, 16, 2.8, 1.5], [1.6, 72.9, 19.2, 2.1, 1], [4, 72.6, 21.8, 0.5, 0.35]], HORN, { sides: n, steps: st, flat: [0, 1, 0] });
  if (d > 1) limb(out, c, [[-1.6, 77, 15.8, 3.6, 3.6], [-0.2, 77.2, 17.8, 3.3, 3.4], [0.2, 77.3, 18.4, 2.6, 2.8]], patina(0.8), { sides: n, steps: 1, flat: [0, 1, 0] });
  // Legs: the viewer's left knee low, the right one high over a straight shin.
  limb(out, c, [[-2, 58, 6, 4.6], [-5.6, 60, 14, 4.2], [-7.4, 58.4, 18.2, 3.3], [-7, 53, 17.4, 2.3], [-6.6, 48.6, 18, 2]], SKIN, { sides: n, steps: st });
  limb(out, c, [[4, 58, 6, 5], [9, 61.4, 13.4, 4.7], [11.6, 61.6, 18.2, 4], [12.2, 55.6, 17.6, 2.9], [13, 51, 17, 2.4]], SKIN, { sides: n, steps: st });
  if (!lo) limb(out, c, [[12.6, 50.8, 17, 2.8, 2.6], [16.4, 49.2, 17, 2.8, 2.2], [19.4, 47.8, 14.6, 1.8, 1.4]], SKIN, { sides: n, steps: st, flat: [0, 1, 0] });
  // Arms: the viewer's left reaches out over the knee, the right comes forward with raised claws.
  limb(out, c, [[-6, 77.4, 6, 3], [-9.6, 75.6, 7.6, 2.8], [-10.8, 69, 9.8, 2.3], [-11.4, 65.2, 13.4, 1.8], [-14.2, 64, 14.8, 1.1, 0.8]], SKIN, { sides: n, steps: st, flat: [0, 1, 0] });
  limb(out, c, [[5, 76.4, 6, 3], [9.4, 74.6, 8.6, 2.8], [11, 69.2, 12, 2.4], [7.6, 67.4, 18.2, 1.9], [6.4, 68.4, 20.2, 1.4]], SKIN, { sides: n, steps: st });
  // Cloth: rolls of cloth between the knees and two heavy folds hanging over the edge of the pedestal.
  for (const [y, w, z] of pick(d, [[55, 5, 18]], [[60, 4.2, 17.6], [54, 5.4, 19]], [[61.6, 3.8, 17.4], [57.8, 4.4, 18.6], [54.2, 5, 19.4], [50.8, 5.4, 19.8]], [[61.6, 3.8, 17.4], [57.8, 4.4, 18.6], [54.2, 5, 19.4], [50.8, 5.4, 19.8]]))
    limb(out, c, [[1.4 - w, y - 0.5, z - 1.2, 1.7, 1.2], [1.4, y, z, d ? 1.9 : 7, 1.5], [1.4 + w, y - 0.3, z - 1.2, 1.7, 1.2]], SKIN, { sides: n, steps: pick(d, 1, 1, 1, 4), flat: [0, 0, 1] });
  limb(out, c, [[-10.4, 50, 15.4, 2, 1.6], [-6.4, 47.6, 19, 2.7, 2.2], [-2, 46, 20.2, 2.6, 2.3], [1.4, 47.6, 19.6, 1.3]], SKIN, { sides: n, steps: st });
  limb(out, c, [[2.6, 48, 19.2, 1.4], [6.6, 46.6, 20.2, 2.4, 2.2], [10.6, 46.8, 19.4, 2.4, 2], [13.6, 49, 16.6, 1.6]], SKIN, { sides: n, steps: st });
  // Drapery and feathers streaming down both flanks.
  for (const s of SIDES) {
    const k = s > 0 ? 1.6 : 0;
    limb(out, c, [[s * 11 + k, 66, 6, 3, 2.2], [s * 14.6 + k, 60, 3, 3.6, 2.6], [s * 16.4 + k, 53, 0.4, 3.6, 2.6], [s * 17.2 + k, 46, -2, 3, 2.2]], FEATHER, { sides: n, steps: st, flat: [s, 0, 0.5] });
    if (d > 0) limb(out, c, [[s * 9 + k, 62, 12, 2.6, 2], [s * 12.4 + k, 57, 11, 3, 2.4], [s * 13.4 + k, 51.6, 9.6, 3.2, 2.4], [s * 15 + k, 46.4, 6, 2.4, 1.8]], SKIN, { sides: n, steps: st, flat: [s, 0, 0.5] });
  }
  if (d < 2) return;
  detail(out, d);
}
/** Claws, eyes, crest, mane, necklace and the curls of the cloth. */
function detail(out, d) {
  const c = 'copper',
    full = d === 3,
    n = full ? 6 : 4,
    st = full ? 3 : 1;
  const claws = (from, tips, r) => {
    for (const [a, b] of tips) limb(out, c, [[...from, r], [...a, r * 0.95], [...b, r * 0.3]], SKIN, { sides: full ? 6 : 4, steps: full ? 2 : 1 });
  };
  claws([-13.6, 64.2, 14.6], [[[-15.6, 64.8, 16], [-17.2, 64, 16.8]], [[-16, 64.2, 15], [-17.8, 63.2, 15.4]], [[-16, 63.6, 14], [-17.6, 62.4, 14]], [[-14, 63, 16.4], [-15.2, 61.6, 17.4]]], 0.75);
  claws([6.2, 68.6, 20.4], [[[4.4, 70.2, 21.4], [4.6, 71.6, 20.8]], [[5.6, 70.6, 22], [5.8, 72, 21.4]], [[7, 70.6, 21.8], [7.4, 72, 21.2]], [[8.2, 69.6, 21], [9.4, 70.8, 20.6]]], 0.8);
  claws([18.6, 48.6, 15.6], [[[20.6, 48.4, 17.4], [21.4, 46.6, 18.6]], [[21.4, 48.2, 15.4], [22.8, 46.4, 15.8]], [[21.2, 48, 13.2], [22.4, 46.4, 12.8]]], 1.15);
  // Eyes under heavy brows, nostrils, ear and the leaf-shaped crest of the crown.
  for (const [x, y, z] of [[-3.4, 78.6, 18.6], [2.4, 79.2, 15.8]]) {
    blob(out, c, [x, y, z], [1.3, 1.25, 1.2], SKIN, { seg: full ? 10 : 6, lat: full ? 6 : 4 });
    if (full) blob(out, 'dark', [x + 0.45, y + 0.1, z + 0.92], [0.45, 0.45, 0.45], EYE, { seg: 6, lat: 4 });
    limb(out, c, [[x - 1.5, y + 0.4, z - 0.4, 0.5], [x, y + 1.5, z + 0.4, 0.6], [x + 1.4, y + 1.1, z + 0.2, 0.35]], SKIN, { sides: n, steps: st });
  }
  for (const i of range(full ? 9 : 5)) {
    const a = 0.25 + (i / (full ? 8 : 4)) * 2.9,
      x = -2.6 - 5 * Math.cos(a),
      z = 14.4 + 4 * Math.sin(a) * (a < 1.7 ? 1 : 0.6),
      h = 3 + 1.4 * Math.sin(a);
    limb(out, c, [[x, 78.6, z, 1.3, 0.8], [x * 1.12, 79 + h * 0.5, z * 1.02, 1.2, 0.6], [x * 1.05, 78.6 + h, z, 0.1]], SKIN, { sides: n, steps: full ? 2 : 1, flat: [Math.cos(a) * -1, 0.2, Math.sin(a)] });
  }
  limb(out, c, [[-6, 76.4, 13.4, 1.2, 0.5], [-7.8, 78.2, 12.6, 1.1, 0.5], [-8.6, 80.2, 12, 0.15]], SKIN, { sides: n, steps: st });
  // The mane: rolled locks round the neck.
  const locks = [[-6.6, 73.6, 13.4, 1.9], [-8, 70.8, 12.4, 2.1], [-6.6, 68, 13.6, 1.8], [-9.6, 73.6, 10.4, 1.7], [6.4, 74.2, 12.8, 1.9], [8.6, 72.4, 11.6, 2], [5.6, 71.4, 14.4, 1.6], [9.6, 75.4, 9.4, 1.6]];
  for (const [i, [x, y, z, r]] of (full ? locks : locks.slice(0, 6)).entries()) curl(out, c, [x, y, z], r, 0.9, SKIN, { way: x < 0 ? 1 : -1, at: i, points: full ? 11 : 5, turns: full ? 1.5 : 0.9, sides: full ? 6 : 4 });
  // Necklace: a broad band of plates over the chest.
  for (const i of range(full ? 9 : 5)) {
    const a = 0.45 + (i / (full ? 8 : 4)) * 2.25,
      x = -0.6 - 5 * Math.cos(a),
      y = 73.4 - 3.4 * Math.sin(a),
      z = 14.8 + 3.2 * Math.sin(a);
    blob(out, c, [x, y, z], [1.05, 1.15, 0.6], SKIN, { seg: full ? 7 : 5, lat: 4 });
  }
  // Curling ends of cloth at the knees, over the steps and along the flanks.
  const cloth = [[-9.6, 52.4, 18, 2], [-11.6, 49.4, 16.6, 1.8], [-4.4, 54.6, 20, 1.7], [6, 55.6, 20.4, 1.7], [7.6, 51.6, 20.6, 1.8], [-14.6, 56, 11.4, 2.3], [-15.8, 50, 8.6, 2.4], [-17.6, 57.6, 2.6, 2.4], [-18.6, 49.6, -0.6, 2.4], [16.4, 57.6, 10.4, 2.3], [18.4, 52.2, 8.4, 2.4], [19.8, 59, 2.4, 2.4], [20.6, 51, 0, 2.5], [-3.4, 46.8, 22, 1.7], [8.4, 47.2, 21.8, 1.6]];
  for (const [i, [x, y, z, r]] of (full ? cloth : cloth.filter((_, j) => j % 2)).entries()) {
    const u = Math.abs(x) > 14 ? [0.45 * Math.sign(x), 0, 0.89] : [1, 0, 0.1];
    curl(out, c, [x, y, z], r, 1, SKIN, { u, way: i % 2 ? 1 : -1, at: i * 0.8, points: full ? 11 : 5, turns: full ? 1.4 : 0.8, sides: full ? 6 : 4 });
  }
  for (const s of SIDES) for (const i of range(full ? 5 : 2)) {
    const y = 60.6 - i * (full ? 2.3 : 5),
      x = 1.4 + s * (4.6 + (i % 2) * 0.7);
    limb(out, c, [[x - s * 0.6, y + 0.8, 18.6 + i * 0.35, 0.8, 0.5], [x + s * 1.2, y - 0.3, 19.6 + i * 0.3, 1.1, 0.7], [x + s * 2.6, y + 0.5, 18.8 + i * 0.3, 1, 0.6], [x + s * 4, y - 0.6, 17.4 + i * 0.3, 0.6, 0.4]], SKIN, { sides: n, steps: full ? 3 : 1, flat: [0, 0, 1] });
  }
  if (full) for (const s of SIDES) for (const i of range(5)) {
    const k = s > 0 ? 1.6 : 0;
    limb(out, c, [[s * (12.6 + i * 0.9) + k, 66 - i * 1.4, 5 - i * 2.2, 0.9, 0.7], [s * (17 + i * 0.3) + k, 60 - i, 4 - i * 2.4, 1.1, 0.8], [s * (17.6 + i * 0.3) + k, 54 - i, 2 - i * 2.4, 1, 0.8], [s * (19.4 + i * 0.1) + k, 50 - i, 1.4 - i * 2.4, 0.3]], FEATHER, { sides: 5, steps: 2, flat: [s, 0, 0.4] });
  }
}

/** Wisnu seated behind Garuda's head: folded arm, raised hand, golden collar and crown. */
function wisnu(out, d) {
  const c = 'copper',
    x = -1.6,
    n = pick(d, 4, 6, 8, 12),
    st = pick(d, 1, 1, 2, 3);
  limb(out, c, pick(d, [[x, 78, 7, 4.4, 3], [x, 87.6, 8, 4.4, 2.4]], [[x, 78, 7, 3.8, 2.8], [x, 84.6, 8, 4.4, 3], [x, 88, 8.2, 2.6, 2]], [[x, 78, 7, 4, 2.9], [x, 81, 7.6, 3.5, 2.6], [x, 85, 8.2, 4.6, 3], [x, 87.6, 8.2, 4.4, 2.2], [x, 88.6, 8.2, 1.7, 1.5]], [[x, 78, 7, 4, 2.9], [x, 81, 7.6, 3.5, 2.6], [x, 85, 8.2, 4.6, 3], [x, 87.6, 8.2, 4.4, 2.2], [x, 88.6, 8.2, 1.7, 1.5]]), SKIN, { sides: n, steps: st });
  const hx = -2.2,
    hz = 9.6;
  limb(out, c, [[x - 0.2, 87.6, 8.4, 1.5], [hx, 90, hz - 0.6, 1.5]], SKIN, { sides: n });
  blob(out, c, [hx, 91.2, hz], [2.1, 2.7, 2.3], SKIN, { seg: pick(d, 4, 6, 8, 14), lat: pick(d, 3, 4, 5, 9) });
  // Crown: a bulb over a diadem, tapering to a point.
  const crown = pick(d, [[92.4, 2.5], [95.6, 2.2], [98.8, 0.1]], [[92.2, 2.45], [94.6, 2.5], [96.4, 1.2], [98.8, 0.08]], [[92.2, 2.4], [93.4, 2.7], [94.8, 2.4], [95.9, 1.7], [96.6, 0.9], [97.2, 0.75], [98.8, 0.06]], [[92.2, 2.3], [92.6, 2.65], [93.1, 2.65], [93.3, 2.35], [94.4, 2.5], [95.3, 2.15], [95.9, 1.55], [96.1, 1.75], [96.4, 1.5], [96.7, 0.9], [97, 0.95], [97.3, 0.6], [97.8, 0.42], [98.8, 0.05]]);
  skin(out, 'gold', crown.map(([y, r]) => range(n).map((i) => [hx + r * Math.cos((-i / n) * Math.PI * 2), y, hz - 0.3 + r * Math.sin((-i / n) * Math.PI * 2)])), GOLD);
  // Collar.
  skin(out, 'gold', (d > 1 ? [[88.8, 1.9, 1.7], [88.1, 4.2, 2.9], [87.2, 5.2, 3.3], [86.9, 5.1, 3.2]] : [[88.6, 2, 1.8], [87, 5, 3.2]]).reverse().map(([y, a, b]) => range(n).map((i) => [x + a * Math.cos((-i / n) * Math.PI * 2), y, 8.2 + b * Math.sin((-i / n) * Math.PI * 2)])), GOLD);
  if (d < 1) return;
  if (d > 1) for (const i of range(d === 3 ? 7 : 3)) {
    const a = 0.35 + (i / (d === 3 ? 6 : 2)) * (Math.PI - 0.7),
      deep = 1.2 + 1.6 * Math.pow(Math.sin(a), 6);
    limb(out, 'gold', [[x + 4.7 * Math.cos(a), 87.5, 8.3 + 3.1 * Math.sin(a), 1, 0.25], [x + 4.4 * Math.cos(a), 87.3 - deep, 8.4 + 3.15 * Math.sin(a), 0.06]], GOLD, { sides: 4, flat: [Math.cos(a), 0, Math.sin(a)] });
  }
  // Arms: the viewer's left hand raised before the chest, the right one laid across.
  const m = pick(d, 0, 4, 6, 9);
  limb(out, c, [[x + 4.6, 87.2, 8, 1.5], [x + 6, 84.4, 8.4, 1.45], [x + 6.2, 81.4, 9.8, 1.35], [x + 3.4, 81.8, 12, 1.15], [x + 0.6, 82.6, 12.4, 0.9]], SKIN, { sides: m, steps: st });
  limb(out, c, [[x - 4.6, 87, 8, 1.5], [x - 5.8, 84, 8.6, 1.45], [x - 5.6, 81.2, 10, 1.35], [x - 2.4, 82.4, 12, 1.1], [x - 0.6, 84, 12.6, 0.9]], SKIN, { sides: m, steps: st });
  if (d < 2) return;
  const full = d === 3;
  for (const [u, y] of [[-0.35, 86.8], [0.2, 86], [0.6, 85.4]]) limb(out, c, [[x - 0.6 + u * 0.6, 84, 12.6, 0.45], [x - 0.5 + u, y - 0.8, 13, 0.36], [x - 0.4 + u, y, 12.8, 0.15]], SKIN, { sides: full ? 6 : 4, steps: full ? 2 : 1 });
  blob(out, c, [x + 0.4, 82.8, 12.8], [1.3, 0.8, 0.7], SKIN, { seg: full ? 8 : 5, lat: 4 });
  // Armbands, waist and the scarf behind.
  for (const s of SIDES) {
    limb(out, c, [[x + s * 5, 84.9, 8.4, 1.75, 1.75], [x + s * 5.4, 84.1, 8.5, 1.75, 1.75]], patina(0.7), { sides: m });
    // Kala heads at the shoulders of the seat.
    blob(out, c, [x + s * 6.6, 88.4, 4.4], [1.5, 1.7, 1.3], SKIN, { seg: full ? 9 : 5, lat: full ? 6 : 4 });
    if (full) for (const t of SIDES) blob(out, c, [x + s * 6.6 + t * 0.6, 88.9, 5.4], [0.42, 0.42, 0.42], SKIN, { seg: 6, lat: 4 });
    limb(out, c, [[x + s * 5.6, 88, 4, 1.6, 0.8], [x + s * 7.6, 90.2, 3.2, 1.4, 0.7], [x + s * 8.8, 93, 2.6, 0.2]], SKIN, { sides: full ? 6 : 4, steps: full ? 3 : 1 });
  }
  // Diadem points, ear ornaments and the face.
  for (const i of range(full ? 9 : 5)) {
    const a = 0.2 + (i / (full ? 8 : 4)) * (Math.PI - 0.4),
      q = [hx + 2.55 * Math.cos(a), hz - 0.3 + 2.55 * Math.sin(a)];
    limb(out, 'gold', [[q[0], 92.6, q[1], 0.5, 0.18], [q[0], 93.6, q[1], 0.42, 0.18], [q[0], 94.6 + (i === (full ? 4 : 2) ? 0.7 : 0), q[1], 0.05]], BRASS, { sides: 4, flat: [Math.cos(a), 0, Math.sin(a)] });
  }
  for (const s of SIDES) limb(out, 'gold', [[hx + s * 2.2, 93, hz - 0.2, 0.3, 0.7], [hx + s * 2.7, 91.6, hz - 0.3, 0.35, 0.75], [hx + s * 2.3, 89.8, hz, 0.12]], GOLD, { sides: full ? 6 : 4, flat: [0, 0, 1] });
  if (!full) return;
  limb(out, c, [[hx, 92, hz + 2.1, 0.22, 0.2], [hx, 91, hz + 2.62, 0.4, 0.3], [hx, 90.7, hz + 2.3, 0.3, 0.2]], SKIN, { sides: 6, steps: 2 });
  for (const s of SIDES) {
    limb(out, 'dark', [[hx + s * 0.4, 91.62, hz + 2.17, 0.1, 0.1], [hx + s * 0.9, 91.66, hz + 2.02, 0.13, 0.13], [hx + s * 1.4, 91.7, hz + 1.7, 0.06, 0.06]], EYE, { sides: 4 });
    limb(out, c, [[hx + s * 0.3, 92.02, hz + 2.2, 0.12], [hx + s * 0.95, 92.2, hz + 2, 0.13], [hx + s * 1.6, 92, hz + 1.55, 0.06]], SKIN, { sides: 4 });
  }
  limb(out, c, [[hx - 0.75, 89.98, hz + 1.86, 0.08], [hx, 90, hz + 2.14, 0.24, 0.2], [hx + 0.75, 89.98, hz + 1.86, 0.08]], SKIN, { sides: 6, steps: 2, flat: [0, 0, 1] });
}

function build(out, d) {
  podium(out, d);
  tower(out, d);
  core(out, d);
  tail(out, d);
  for (const s of SIDES) wing(out, s, d);
  garuda(out, d);
  wisnu(out, d);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['foundation', 'wall', 'trim', 'roof', 'window', 'door'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
