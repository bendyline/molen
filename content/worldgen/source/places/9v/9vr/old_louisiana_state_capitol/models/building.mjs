/**
 * Old Louisiana State Capitol, Baton Rouge (James Dakin, 1847-52, raised and refitted by William Freret,
 * 1882): the white castellated Gothic statehouse on its bluff over the Mississippi, with two octagonal
 * towers on the river front, two square towers on the town front, projecting blocks north and south,
 * and the arcaded top of the rotunda standing over all of it.
 *
 * Frame (footprint.json): the origin is the middle of the cross block, +X runs east (away from the
 * river) and +Z south, so the river front faces -X. The plan is the mapped one, made symmetrical;
 * storeys and openings are read from photographs (reference-observations.json). One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WALL = rgb('f0ebe0'),
  PALE = rgb('f3eee3'),
  CREAM = rgb('e9dfc4'),
  TAN = rgb('c9b39a'),
  BROWN = rgb('a8917a'),
  CAP = rgb('d9c4a8'),
  DIM = rgb('cfc4b1');
const COPPER = rgb('93b3ac'),
  LEADED = rgb('8a8f8c');
const GLASS = rgb('4a5962'),
  DARK = rgb('343c42'),
  LOUVRE = rgb('6f7c78'),
  DOOR = rgb('5c342b');
const BRICK = rgb('8d7468'),
  STONE = rgb('cfc8ba');

const ARM = 10.45,
  REACH = 20.7,
  DEEP = 18.45;
const LEDGE = 2.4,
  STRING = 8;
const ROWS = [
  [3.3, 6.5],
  [9.1, 12.8],
  [15.4, 18.3],
  [20.4, 22.6],
];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const arch = (u, half, low, spring, rise, steps) => [
  [u - half, low],
  ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );
/** A band between two outlines of the same count: a moulding round an arch. */
function moulding(out, F, inner, outer, d, color, back = 0, from = 0, to = inner.length - 1) {
  for (let i = from; i < to; i++) {
    quad4(out, 'trim', F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
    if (back > 0) quad4(out, 'trim', F.P(...outer[i], d - back), F.P(...outer[i], d), F.P(...outer[i + 1], d), F.P(...outer[i + 1], d - back), color);
  }
}

/** A square-headed window under a label moulding, with one mullion. */
function label(out, F, u, [y, Y], w, detail, { pane: tone = GLASS, lights = 2 } = {}) {
  const h = w / 2;
  if (detail < 2) {
    flat(out, 'trim', F, u - h - 0.25, u + h + 0.25, y - 0.15, Y + 0.3, 0.07, BROWN);
    flat(out, 'glass', F, u - h, u + h, y, Y, 0.14, tone);
    return;
  }
  if (detail === 3) {
    flat(out, 'glass', F, u - h, u + h, y, Y, 0.04, tone);
    fbox(out, 'trim', F, u - h - 0.24, u - h, y - 0.05, Y + 0.24, 0, 0.13, BROWN);
    fbox(out, 'trim', F, u + h, u + h + 0.24, y - 0.05, Y + 0.24, 0, 0.13, BROWN);
    fbox(out, 'trim', F, u - h, u + h, Y, Y + 0.24, 0, 0.13, BROWN, { bottom: true });
  } else {
    flat(out, 'trim', F, u - h - 0.24, u + h + 0.24, y - 0.05, Y + 0.24, 0.05, BROWN);
    flat(out, 'glass', F, u - h, u + h, y, Y, 0.1, tone);
  }
  fbox(out, 'trim', F, u - h - 0.34, u + h + 0.34, y - 0.24, y, 0, 0.2, TAN, { bottom: true });
  const hood = 0.62;
  fbox(out, 'trim', F, u - h - hood, u + h + hood, Y + 0.3, Y + 0.5, 0, 0.26, TAN, { bottom: true });
  for (const s of [-1, 1]) {
    const e = u + s * (h + hood - 0.1);
    fbox(out, 'trim', F, e - 0.1, e + 0.1, Y - 0.45, Y + 0.3, 0, 0.24, TAN, { bottom: true });
    if (detail === 3) fbox(out, 'trim', F, e + (s > 0 ? 0 : -0.32), e + (s > 0 ? 0.32 : 0), Y - 0.6, Y - 0.45, 0, 0.24, TAN, { bottom: true });
  }
  for (let i = 1; i < lights; i++) {
    const m = u - h + (w * i) / lights;
    if (detail === 3) fbox(out, 'trim', F, m - 0.06, m + 0.06, y, Y, 0.02, 0.1, CAP);
    else flat(out, 'trim', F, m - 0.07, m + 0.07, y, Y, 0.15, CAP);
  }
  if (detail === 3)
    for (let i = 0; i < lights; i++) {
      // Trefoiled heads read as small dark points under a pale lintel.
      const a = u - h + (w * i) / lights + 0.06,
        b = a + w / lights - 0.12;
      tri(out, 'trim', F.P(a, Y, 0.09), F.P(a, Y - 0.42, 0.09), F.P((a + b) / 2, Y, 0.09), CAP);
      tri(out, 'trim', F.P(b, Y - 0.42, 0.09), F.P(b, Y, 0.09), F.P((a + b) / 2, Y, 0.09), CAP);
    }
}

/** A lancet with a stopped hood. */
function lancet(out, F, u, low, spring, rise, half, detail, { tone = DARK, mullions = 1 } = {}) {
  const steps = detail === 3 ? 5 : detail === 2 ? 3 : 1;
  const o = arch(u, half, low, spring, rise, steps),
    p = arch(u, half + 0.26, low - 0.1, spring, rise + 0.32, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.14 : 0.04, tone);
  if (detail < 2) return pane(out, 'trim', F, p, 0.07, BROWN);
  moulding(out, F, o, p, 0.16, BROWN, 0.16);
  const q = arch(u, half + 0.62, spring - 0.5, spring, rise + 0.72, steps),
    r = arch(u, half + 0.42, spring - 0.5, spring, rise + 0.5, steps);
  moulding(out, F, r, q, 0.27, TAN, 0.27, 1, q.length - 2);
  if (detail === 3) {
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (half + 0.72) - 0.3, u + s * (half + 0.72) + 0.3, spring - 0.28, spring, 0, 0.27, TAN, { bottom: true });
    fbox(out, 'trim', F, u - half - 0.35, u + half + 0.35, low - 0.3, low, 0, 0.24, TAN, { bottom: true });
  }
  for (let i = 1; i <= mullions; i++) {
    const m = u - half + (2 * half * i) / (mullions + 1);
    const top = spring + rise * (1 - Math.abs((m - u) / half)) * 0.85;
    if (detail === 3) fbox(out, 'trim', F, m - 0.06, m + 0.06, low, top, 0.02, 0.12, CAP);
    else flat(out, 'trim', F, m - 0.08, m + 0.08, low, top, 0.1, CAP);
  }
}

/** A round window with its quatrefoil. */
function roundel(out, F0, u, y, r, detail, off = 0) {
  const F = { P: (a, b, d = 0) => F0.P(a, b, d + off) };
  const n = detail === 3 ? 14 : 8;
  const at = (i, k, d) => F.P(u + k * Math.cos((i / n) * 2 * Math.PI), y + k * Math.sin((i / n) * 2 * Math.PI), d);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, r, detail < 2 ? 0.12 : 0.04)), DARK);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'trim', at(i, r, 0.15), at(i, r + 0.26, 0.15), at(i + 1, r + 0.26, 0.15), at(i + 1, r, 0.15), BROWN);
    if (detail === 3) quad4(out, 'trim', at(i, r + 0.26, 0.15), at(i, r + 0.26, 0), at(i + 1, r + 0.26, 0), at(i + 1, r + 0.26, 0.15), BROWN);
  }
  if (detail === 3)
    for (const [a, b] of [[1, 0], [0, 1]])
      flat(out, 'trim', F, u - r * 0.95 * a - 0.07 * b, u + r * 0.95 * a + 0.07 * b, y - r * 0.95 * b - 0.07 * a, y + r * 0.95 * b + 0.07 * a, 0.1, CAP);
}

/**
 * The head of a wall: a moulded cornice, the band of quatrefoils when there is one, and the battlement.
 * `y` is where the battlement starts; the merlons end 1.75 m higher.
 */
function battlement(out, F, a, b, y, detail, { frieze = true, ends = true, back = -0.5 } = {}) {
  const lip = 0.32;
  const e = ends ? lip : 0;
  if (detail === 0) return fbox(out, 'wall', F, a - e, b + e, y - 0.1, y + 1.4, back, lip, PALE, { bottom: true });
  if (frieze) {
    if (detail === 1) flat(out, 'trim', F, a, b, y - 1.35, y - 0.1, 0.07, DIM);
    else {
      fbox(out, 'trim', F, a - 0.12, b + 0.12, y - 1.6, y - 1.42, 0, 0.16, TAN, { bottom: true });
      flat(out, 'trim', F, a, b, y - 1.42, y - 0.2, 0.04, DIM);
      const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 1.02 : 2.6)));
      const step = (b - a) / n,
        m = y - 0.81;
      for (let i = 0; i < n; i++) {
        const u = a + step * (i + 0.5);
        const r = Math.min(0.33, step * 0.33),
          t = 0.24;
        for (const s of [-1, 1])
          quad4(out, 'trim', F.P(u - r - t * 0.5, m - s * r + (s < 0 ? -t : t) * 0.5, 0.1), F.P(u - r + t * 0.5, m - s * r - (s < 0 ? -t : t) * 0.5, 0.1), F.P(u + r + t * 0.5, m + s * r - (s < 0 ? -t : t) * 0.5, 0.1), F.P(u + r - t * 0.5, m + s * r + (s < 0 ? -t : t) * 0.5, 0.1), PALE);
      }
    }
  }
  if (detail > 1) fbox(out, 'trim', F, a - e, b + e, y - 0.22, y + 0.02, back, lip, TAN, { bottom: true });
  else flat(out, 'trim', F, a - 0.19, b + 0.19, y - 0.15, y + 0.15, lip * 0.6 + 0.08, TAN);
  fbox(out, 'wall', F, a - e * 0.6, b + e * 0.6, y, y + 0.85, back, lip * 0.6, PALE);
  const pitch = detail === 3 ? 1.5 : detail === 2 ? 2.1 : 4.6;
  const n = Math.max(2, Math.round((b - a + 2 * e) / pitch));
  const w = ((b - a + e * 1.2) / n) * 0.52;
  for (let i = 0; i <= n; i++) {
    const u = a - e * 0.6 + w / 2 + ((b - a + e * 1.2 - w) * i) / n;
    fbox(out, 'wall', F, u - w / 2, u + w / 2, y + 0.83, y + 1.62, back + 0.06, lip * 0.6 - 0.01, PALE);
    if (detail === 3) fbox(out, 'trim', F, u - w / 2 - 0.07, u + w / 2 + 0.07, y + 1.6, y + 1.78, back, lip * 0.6 + 0.08, CAP, { bottom: true });
  }
  if (detail === 3)
    for (let i = 0; i < n; i++) {
      const u = a - e * 0.6 + w / 2 + ((b - a + e * 1.2 - w) * (i + 0.5)) / n;
      fbox(out, 'trim', F, u - w * 0.5, u + w * 0.5, y + 0.83, y + 0.95, back, lip * 0.6 + 0.07, CAP);
    }
}

/** The mouldings every wall carries: the plinth ledge and the string course over the ground floor. */
function courses(out, F, a, b, detail, { ends = 0.18 } = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    flat(out, 'trim', F, a, b, STRING - 0.2, STRING + 0.15, 0.08, TAN);
    return;
  }
  fbox(out, 'wall', F, a - ends, b + ends, -3, LEDGE - 0.1, 0, 0.18, WALL);
  fbox(out, 'trim', F, a - ends - 0.08, b + ends + 0.08, LEDGE - 0.22, LEDGE, 0, 0.27, TAN, { bottom: true });
  fbox(out, 'trim', F, a - ends * 1.2, b + ends * 1.2, STRING - 0.12, STRING + 0.16, 0, 0.22, TAN, { bottom: true });
}

// ------------------------------------------------------------------------------- the cross block

function arms(out, detail) {
  const Y = 24.9;
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [-ARM, -3.7],
      [3.7, ARM],
    ]) {
      const cx = (a + b) / 2,
        w = (b - a) / 2;
      abox(out, 'wall', [a, -3, s < 0 ? -REACH : 9], [b, Y, s < 0 ? -9 : REACH], WALL, { bottom: false });
      const F = facade([cx, s * REACH], [s, 0]);
      courses(out, F, -w, w, detail);
      battlement(out, F, -w, w, Y, detail);
      for (const row of ROWS) label(out, F, 0, row, 1.35, detail);
      if (detail > 1) roundel(out, F, 0, 1.2, 0.42, 2, 0.18);
      // The flank that looks along the building, with two columns of windows beyond the lower halls.
      const out1 = a < 0 ? -1 : 1;
      const zMid = 0.5 * (REACH + (a < 0 ? 14.4 : 10.9)),
        half = 0.5 * (REACH - (a < 0 ? 14.4 : 10.9));
      const G = facade([out1 * ARM, s * zMid], [0, -out1]);
      courses(out, G, -half, half, detail);
      const H = facade([out1 * ARM, s * (REACH + 4.2) * 0.5], [0, -out1]);
      battlement(out, H, -(REACH - 4.2) / 2, (REACH - 4.2) / 2, Y, detail);
      const columns = a < 0 ? [0] : [-2.2, 2.2];
      for (const u of columns) for (const row of ROWS) label(out, G, u, row, 1.15, detail);
      if (a < 0 && detail > 0) label(out, facade([out1 * ARM, s * 12], [0, -out1]), 0, [20.8, 22.8], 1.15, detail);
      // The inner cheek of the recess.
      if (detail > 1) {
        const C = facade([a < 0 ? b : a, s * ((REACH + DEEP) / 2)], [0, a < 0 ? -1 : 1]);
        battlement(out, C, -1.1, 1.1, Y, 2, { frieze: detail === 3, ends: false });
      }
    }
    // The recessed centre with its grouped windows.
    const R = facade([0, s * DEEP], [s, 0]);
    abox(out, 'wall', [-3.8, -3, s < 0 ? -DEEP : 9], [3.8, Y - 0.8, s < 0 ? -9 : DEEP], WALL, { bottom: false });
    courses(out, R, -3.7, 3.7, detail, { ends: 0 });
    battlement(out, R, -3.7, 3.7, Y - 0.8, detail, { ends: false });
    label(out, R, 0, [19.7, 22], 4.6, detail, { lights: 4 });
    lancet(out, R, 0, 14.4, 17, 1.05, 0.95, detail, { tone: GLASS });
    lancet(out, R, 0, 8.7, 12, 1.9, 1.05, detail, { tone: GLASS, mullions: 1 });
    for (const e of [-1, 1]) {
      label(out, R, e * 2.45, [14.4, 16.7], 0.8, detail, { lights: 1 });
      lancet(out, R, e * 2.45, 8.7, 11.6, 1.2, 0.42, detail, { tone: GLASS, mullions: 0 });
      label(out, R, e * 2.45, ROWS[0], 0.8, detail, { lights: 1 });
    }
    label(out, R, 0, ROWS[0], 1.6, detail);
  }
  // The middle of the cross and its copper roofs behind the battlements.
  abox(out, 'wall', [-ARM, -3, -9.1], [ARM, Y, 9.1], WALL, { bottom: false });
  for (const s of [-1, 1]) {
    const F = facade([s * ARM, 0], [0, -s]);
    battlement(out, F, -4.3, 4.3, Y, detail, { ends: false });
    for (const u of [-2.6, 2.6]) if (detail > 0 && s < 0) label(out, F, u, [22.1, 23.2], 0.9, 1);
    quad4(out, 'copper', [-ARM + 0.4, Y + 0.12, s > 0 ? REACH - 0.4 : -9], [ARM - 0.4, Y + 0.12, s > 0 ? REACH - 0.4 : -9], [ARM - 0.4, Y + 0.12, s > 0 ? 9 : -REACH + 0.4], [-ARM + 0.4, Y + 0.12, s > 0 ? 9 : -REACH + 0.4], COPPER);
  }
  quad4(out, 'copper', [-ARM + 0.4, Y + 0.12, 9], [ARM - 0.4, Y + 0.12, 9], [ARM - 0.4, Y + 0.12, -9], [-ARM + 0.4, Y + 0.12, -9], COPPER);
}

/** The top of the rotunda: a square lantern storey with interlaced arches under its own battlement. */
function rotunda(out, detail) {
  const x0 = -4.9,
    x1 = 10,
    h = 7.9,
    Y = 31.4,
    cx = (x0 + x1) / 2,
    w = (x1 - x0) / 2;
  abox(out, 'wall', [x0, 24, -h], [x1, Y, h], CREAM, { bottom: false });
  for (const [F, half] of [
    [facade([cx, h], [1, 0]), w],
    [facade([x1, 0], [0, -1]), h],
    [facade([cx, -h], [-1, 0]), w],
    [facade([x0, 0], [0, 1]), h],
  ]) {
    battlement(out, F, -half, half, Y, detail, { frieze: false });
    const n = 13,
      step = (2 * half - 0.8) / n;
    const low = 25.6,
      spring = 28.3;
    if (detail < 2) {
      for (let i = 0; i < 4; i++) {
        const u = -half + ((i + 0.5) * 2 * half) / 4;
        if (detail === 0) flat(out, 'glass', F, u - 1.3, u + 1.3, low, spring + 0.9, 0.12, GLASS);
        else {
          flat(out, 'glass', F, u - 1.35, u + 1.35, low, spring + 0.9, 0.12, GLASS);
          flat(out, 'trim', F, u - 0.13, u + 0.13, low, spring + 0.9, 0.2, PALE);
        }
      }
      continue;
    }
    for (let i = 0; i < n; i++) {
      const u = -half + 0.4 + step * (i + 0.5);
      if (i % 3 !== 0 || i === 0 || i === n - 1) pane(out, 'glass', F, arch(u, step * 0.36, low, spring, 0.85, 2), 0.04, GLASS);
    }
    // Interlacing arches, each spanning two lights.
    const k = detail === 3 ? 5 : 2;
    for (let i = 0; i + 1 < n + 1; i++) {
      const u = -half + 0.4 + step * i + step * 0.5;
      const o = arch(u, step - 0.09, spring, spring, 2.35, k),
        p = arch(u, step + 0.09, spring, spring, 2.6, k);
      if (u - step < -half - 0.01 || u + step > half + 0.01) continue;
      moulding(out, F, o, p, 0.14 + (i % 2) * 0.03, PALE, detail === 3 ? 0.12 : 0, 1, o.length - 2);
    }
    for (let i = 0; i <= n; i++) {
      const u = -half + 0.4 + step * i;
      if (detail === 3) fbox(out, 'trim', F, u - 0.09, u + 0.09, low - 0.3, spring + 0.1, 0, 0.2, PALE);
      else flat(out, 'trim', F, u - 0.1, u + 0.1, low - 0.3, spring, 0.12, PALE);
    }
    fbox(out, 'trim', F, -half, half, low - 0.6, low - 0.3, 0, 0.26, TAN, { bottom: true });
  }
  const y = Y + 0.1,
    q = 2.1,
    top = 33.2;
  const A = [
    [x0 + 0.4, y, h - 0.4],
    [x1 - 0.4, y, h - 0.4],
    [x1 - 0.4, y, -h + 0.4],
    [x0 + 0.4, y, -h + 0.4],
  ];
  const Q = [
    [cx - q, top, q],
    [cx + q, top, q],
    [cx + q, top, -q],
    [cx - q, top, -q],
  ];
  for (let i = 0; i < 4; i++) quad4(out, 'copper', A[i], A[(i + 1) % 4], Q[(i + 1) % 4], Q[i], COPPER);
  if (detail > 0) abox(out, 'copper', [cx - q, top - 0.2, -q], [cx + q, top + 0.4, q], LEADED, { bottom: false });
  else quad4(out, 'copper', ...Q, LEADED);
}

// ------------------------------------------------------------------------------- the lower halls

/** A hall between the cross block and a front: lancets under roundels, three bays a side. */
function hall(out, x0, x1, half, inner, detail) {
  const Y = 18.5;
  const west = x0 < 0;
  abox(out, 'wall', [x0, -3, -half], [x1, Y, half], WALL, { bottom: false });
  const cx = (x0 + x1) / 2,
    w = (x1 - x0) / 2;
  for (const s of [-1, 1]) {
    const F = facade([cx, s * half], [s, 0]);
    courses(out, F, -w, w, detail, { ends: 0 });
    battlement(out, F, -w, w, Y, detail, { frieze: false });
    const bays = west ? [-3.7, 0, 3.7] : [-2.9, 0.9];
    for (const b of bays) {
      const u = b * s;
      lancet(out, F, u, 8.7, 12.9, 1.6, 0.85, detail);
      roundel(out, F, u, 16.3, 0.7, detail);
      if (west) {
        if (b !== 0 || detail > 0) label(out, F, u, [3.2, 6.8], 2.1, detail, { lights: 3 });
      } else label(out, F, u, [3.2, 6.6], 1.3, detail);
      if (detail > 1) roundel(out, F, u, 1.2, 0.42, 2, 0.18);
    }
    // The short return beside the towers of the front.
    const E = facade([west ? x0 : x1, (s * (half + inner)) / 2], [0, west ? 1 : -1]);
    const r = (half - inner) / 2;
    if (r > 0.6) {
      courses(out, E, -r, r, detail, { ends: 0 });
      battlement(out, E, -r, r, Y, detail, { frieze: false, ends: false });
      if (west) {
        const u = s * 1.2;
        lancet(out, E, u, 8.7, 12.9, 1.6, 0.85, detail);
        roundel(out, E, u, 16.3, 0.7, detail);
        label(out, E, u, [3.2, 6.6], 1.3, detail);
      }
    }
  }
  // Hipped copper roof.
  const y = Y + 0.05,
    r = Y + 3;
  const e = 0.45;
  if (west) {
    const a = [x0 + e, y, half - e],
      b = [x1, y, half - e],
      c = [x1, y, -half + e],
      d = [x0 + e, y, -half + e];
    const p = [cx, r, half - e - w],
      q = [cx, r, -half + e + w];
    tri(out, 'copper', a, b, p, COPPER);
    quad4(out, 'copper', b, c, q, p, COPPER);
    tri(out, 'copper', c, d, q, COPPER);
    quad4(out, 'copper', d, a, p, q, COPPER);
  } else {
    const p = [x0, r, 0],
      q = [x1 - 3, r, 0];
    quad4(out, 'copper', [x0, y, half - e], [x1 + 4, y, half - e], q, p, COPPER);
    quad4(out, 'copper', [x1 + 4, y, -half + e], [x0, y, -half + e], p, q, COPPER);
    tri(out, 'copper', [x1 + 4, y, half - e], [x1 + 4, y, -half + e], q, COPPER);
  }
}

/** The tall entrance wall between two towers: door, balcony, great window, blind tracery, battlement. */
function front(out, F, half, top, detail, { tone = WALL, bay = 0, door = DOOR } = {}) {
  courses(out, F, -half, half, detail, { ends: 0 });
  battlement(out, F, -half, half, top, detail, { ends: false });
  const steps = detail === 3 ? 6 : detail === 2 ? 4 : 2;
  // The door under its four-centred arch.
  const D = arch(bay, 1.75, 0.2, 4.2, 1.35, steps),
    E = arch(bay, 2.3, 0.2, 4.2, 1.95, steps);
  pane(out, 'trim', F, D, detail < 2 ? 0.16 : 0.05, door);
  if (detail < 2) pane(out, 'trim', F, E, 0.08, TAN);
  else {
    moulding(out, F, D, E, 0.32, CAP, 0.32);
    fbox(out, 'trim', F, bay - 0.05, bay + 0.05, 0.2, 5.3, 0.05, 0.12, DARK);
    fbox(out, 'trim', F, bay - 2.6, bay + 2.6, 6.45, 6.7, 0, 0.36, TAN, { bottom: true });
    if (detail === 3)
      for (const s of [-1, 1]) for (const e of [0.55, 1.15]) for (const [y, Y] of [[0.5, 2], [2.3, 3.9]]) flat(out, 'trim', F, bay + s * e - 0.22, bay + s * e + 0.22, y, Y, 0.1, rgb('6d4236'));
  }
  // The little battlement over the ground floor.
  if (detail > 1) {
    flat(out, 'trim', F, -half, half, 6.85, STRING - 0.2, 0.05, DIM);
    fbox(out, 'trim', F, -half, half, STRING + 0.1, STRING + 0.55, 0, 0.35, PALE);
    const n = Math.round(half * 1.5);
    for (let i = 0; i < n; i++) {
      const u = -half + (2 * half * (i + 0.5)) / n;
      fbox(out, 'trim', F, u - 0.3, u + 0.3, STRING + 0.5, STRING + 0.95, 0, 0.35, PALE);
    }
  }
  // The great window.
  const low = STRING + 1.05,
    spring = 13.6,
    rise = 2.6,
    w = 2.1;
  const O = arch(bay, w, low, spring, rise, steps);
  pane(out, 'glass', F, O, detail < 2 ? 0.16 : 0.05, DARK);
  if (detail < 2) pane(out, 'trim', F, arch(bay, w + 0.7, low, spring, rise + 0.85, steps), 0.08, TAN);
  else {
    moulding(out, F, O, arch(bay, w + 0.62, low, spring, rise + 0.75, steps), 0.22, CAP, 0.22);
    const H = arch(bay, w + 0.62, spring - 0.3, spring, rise + 0.75, steps),
      K = arch(bay, w + 0.95, spring - 0.3, spring, rise + 1.15, steps);
    moulding(out, F, H, K, 0.36, TAN, 0.36, 1, H.length - 2);
    for (const u of [-1.4, -0.7, 0.7, 1.4]) {
      const Y = spring + (Math.abs(u) > 1 ? 0.35 : 1.1);
      if (detail === 3) fbox(out, 'trim', F, bay + u - 0.08, bay + u + 0.08, low, Y, 0.03, 0.16, PALE);
      else flat(out, 'trim', F, bay + u - 0.09, bay + u + 0.09, low, Y, 0.12, PALE);
    }
    for (const s of [-1, 1]) flat(out, 'trim', F, bay + s * 1.4 - 0.7, bay + s * 1.4 + 0.7, 11.6, 11.95, 0.13, PALE);
    if (detail === 3) {
      // The quatrefoil in the head and the arch under it.
      const n = 12;
      const at = (i, r) => F.P(bay + r * Math.cos((i / n) * 2 * Math.PI), spring + 1.35 + r * Math.sin((i / n) * 2 * Math.PI), 0.15);
      for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, 0.62), at(i, 0.8), at(i + 1, 0.8), at(i + 1, 0.62), PALE);
      moulding(out, F, arch(bay, 0.62, spring - 0.9, spring - 0.6, 1.1, 3), arch(bay, 0.78, spring - 0.9, spring - 0.6, 1.3, 3), 0.15, PALE, 0, 1, 7);
    }
  }
  // Blind panelling above the window.
  const y0 = 17.7,
    y1 = top - 2.1;
  if (detail > 0) flat(out, 'trim', F, -half + 0.05, half - 0.05, y0, y1, 0.045, tone);
  if (detail > 1) {
    const n = Math.round(half * (detail === 3 ? 2.9 : 1.6));
    for (let i = 0; i <= n; i++) {
      const u = -half + 0.12 + ((2 * half - 0.24) * i) / n;
      if (detail === 3) fbox(out, 'trim', F, u - 0.06, u + 0.06, Math.abs(u - bay) < 2.6 ? y0 : 14.4, y1, 0, 0.16, CAP);
      else flat(out, 'trim', F, u - 0.08, u + 0.08, y0, y1, 0.11, CAP);
    }
    fbox(out, 'trim', F, -half, half, y1, y1 + 0.2, 0, 0.24, TAN, { bottom: true });
    fbox(out, 'trim', F, -half, half, y1 - 0.95, y1 - 0.75, 0, 0.19, CAP, { bottom: true });
  }
}

function riverFront(out, detail) {
  const x = -26.75,
    top = 22.6;
  abox(out, 'wall', [x, -3, -4.6], [-22, top, 4.6], CREAM, { bottom: false });
  quad4(out, 'copper', [x + 0.4, top + 0.1, 4.6], [-22, top + 0.1, 4.6], [-22, top + 0.1, -4.6], [x + 0.4, top + 0.1, -4.6], COPPER);
  battlement(out, facade([-22, 0], [0, -1]), -4.6, 4.6, top, Math.min(detail, 2), { frieze: false, ends: false });
  front(out, facade([x, 0], [0, 1]), 3.6, top, detail, { tone: CREAM });
  // Two octagonal towers.
  const r = 3.55 / Math.cos(Math.PI / 8),
    Y = 26.6;
  const rows = [
    [3.3, 6.3],
    [9.7, 13.6],
    [17.3, 20.3],
    [22.6, 24.3],
  ];
  for (const s of [-1, 1]) {
    const c = [-26.5, s * 7.1];
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = -(Math.PI / 8 + (i * Math.PI) / 4);
      return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    });
    for (let i = 0; i < 8; i++) {
      const F0 = wallFace(ring[i], ring[(i + 1) % 8]);
      const mid = F0.P(F0.length / 2, 0, 0);
      const F = facade([mid[0], mid[2]], F0.along),
        h = F0.length / 2;
      flat(out, 'wall', F, -h, h, -3, Y + 0.1, 0, WALL);
      const inside = F.normal[0] > 0.5;
      if (!inside || detail === 0) courses(out, F, -h, h, detail, { ends: 0.075 });
      battlement(out, F, -h, h, Y, detail, { ends: false, back: -0.45 });
      const cardinal = Math.max(Math.abs(F.normal[0]), Math.abs(F.normal[1])) > 0.99;
      if (cardinal && F.normal[0] < 0.5 && F.normal[1] * s > -0.5) {
        for (const [k, row] of rows.entries()) label(out, F, 0, row, 0.95, detail, { lights: 1, pane: k === 2 && F.normal[0] < -0.5 ? LOUVRE : GLASS });
        if (detail > 1) roundel(out, F, 0, 1.2, 0.4, 2, 0.18);
      }
    }
    fan(out, 'copper', ring.map(([a, z]) => [c[0] + (a - c[0]) * 0.95, Y + 0.12, c[1] + (z - c[1]) * 0.95]), LEADED);
  }
}

function townFront(out, detail) {
  const x = 26.35,
    top = 20.8,
    Y = 25;
  abox(out, 'wall', [21, -3, -4.3], [x, top, 4.3], CREAM, { bottom: false });
  quad4(out, 'copper', [21, top + 0.1, 4.3], [x - 0.4, top + 0.1, 4.3], [x - 0.4, top + 0.1, -4.3], [21, top + 0.1, -4.3], COPPER);
  front(out, facade([x, 0], [0, -1]), 4.1, top, detail, { tone: CREAM });
  for (const s of [-1, 1]) {
    const z = s * 8.1,
      h = 3.95,
      cx = 25.3,
      w = 3.7;
    abox(out, 'wall', [cx - w, -3, z - h], [cx + w, Y, z + h], WALL, { bottom: false });
    for (const [F, half, k] of [
      [facade([cx, z + h], [1, 0]), w, s > 0],
      [facade([cx + w, z], [0, -1]), h, true],
      [facade([cx, z - h], [-1, 0]), w, s < 0],
      [facade([cx - w, z], [0, 1]), h, false],
    ]) {
      battlement(out, F, -half, half, Y, detail);
      if (!k) continue;
      courses(out, F, -half, half, detail);
      for (const row of ROWS) label(out, F, 0, row, 1.35, detail);
      if (detail > 1) roundel(out, F, 0, 1.2, 0.42, 2, 0.18);
    }
    quad4(out, 'copper', [cx - w + 0.4, Y + 0.12, z + h - 0.4], [cx + w - 0.4, Y + 0.12, z + h - 0.4], [cx + w - 0.4, Y + 0.12, z - h + 0.4], [cx - w + 0.4, Y + 0.12, z - h + 0.4], LEADED);
  }
}

/** The long stair down the bluff from the river door, between stone cheeks, on the World's slope. */
function stair(out, detail) {
  const w = 2.1;
  const line = [
    [-26.8, 0.45],
    [-41, 0.45],
    [-46, -0.1],
    [-54, -1.5],
    [-62, -3],
  ];
  for (let i = 0; i + 1 < line.length; i++) {
    const [x0, y0] = line[i],
      [x1, y1] = line[i + 1];
    const n = detail < 2 || i === 0 ? 1 : Math.max(1, Math.round((y0 - y1) / (detail === 3 ? 0.17 : 0.4)));
    for (let k = 0; k < n; k++) {
      const a = x0 + ((x1 - x0) * k) / n,
        b = x0 + ((x1 - x0) * (k + 1)) / n;
      const y = n === 1 ? y0 : y0 + ((y1 - y0) * (k + 1)) / n,
        Y = n === 1 ? y1 : y;
      quad4(out, 'trim', [b, Y, w], [a, y, w], [a, y, -w], [b, Y, -w], i === 0 ? STONE : BRICK);
      if (n > 1) {
        const top = y0 + ((y1 - y0) * k) / n;
        quad4(out, 'trim', [a, y, -w], [a, y, w], [a, top, w], [a, top, -w], BRICK);
      }
    }
    if (i === 0) {
      for (const s of [-1, 1]) {
        const p = [[x1, -1.5, s * w], [x0, -1.5, s * w], [x0, y0, s * w], [x1, y1, s * w]];
        quad4(out, 'trim', ...(s < 0 ? p.reverse() : p), STONE);
      }
      continue;
    }
    for (const s of [-1, 1]) {
      // Cheek walls: an inclined box, drawn by hand so both ends meet.
      const z0 = s > 0 ? w - 0.02 : -w - 0.55,
        z1 = s > 0 ? w + 0.55 : -w + 0.02;
      const up = 0.55;
      quad4(out, 'trim', [x1, y1 + up, z1], [x0, y0 + up, z1], [x0, y0 + up, z0], [x1, y1 + up, z0], STONE);
      quad4(out, 'trim', [x1, y1 - 2.5, z1], [x0, y0 - 2.5, z1], [x0, y0 + up, z1], [x1, y1 + up, z1], STONE);
      quad4(out, 'trim', [x0, y0 - 2.5, z0], [x1, y1 - 2.5, z0], [x1, y1 + up, z0], [x0, y0 + up, z0], STONE);
      if (i === 1) quad4(out, 'trim', [x0, y0 - 2.5, z1], [x0, y0 - 2.5, z0], [x0, y0 + up, z0], [x0, y0 + up, z1], STONE);
      if (i === line.length - 2) quad4(out, 'trim', [x1, y1 - 2.5, z0], [x1, y1 - 2.5, z1], [x1, y1 + up, z1], [x1, y1 + up, z0], STONE);
    }
  }
}

function build(out, detail) {
  arms(out, detail);
  rotunda(out, detail);
  hall(out, -22.6, -10.3, 14.4, 11, detail);
  hall(out, 10.3, 21.8, 10.9, 10.9, detail);
  riverFront(out, detail);
  townFront(out, detail);
  if (detail > 0) stair(out, detail);
}

/** From afar: white blocks with battlement lips, rows of dark windows, copper roofs. */
function skyline(out) {
  const box = (x0, x1, z0, z1, y0, y1, color = WALL) => abox(out, 'wall', [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  const cap = (x0, x1, z0, z1, y, color = COPPER) => {
    box(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3, y, y + 1.3, PALE);
    quad4(out, 'copper', [x0 + 0.4, y + 1.42, z1 - 0.4], [x1 - 0.4, y + 1.42, z1 - 0.4], [x1 - 0.4, y + 1.42, z0 + 0.4], [x0 + 0.4, y + 1.42, z0 + 0.4], color);
  };
  box(-ARM, ARM, -DEEP, DEEP, -3, 25);
  for (const s of [-1, 1])
    for (const [a, b] of [[-ARM, -3.7], [3.7, ARM]]) {
      const [z0, z1] = s < 0 ? [-REACH, -DEEP + 1] : [DEEP - 1, REACH];
      box(a, b, z0, z1, -3, 25);
      const F = facade([(a + b) / 2, s * REACH], [s, 0]);
      for (const [y, Y] of ROWS) flat(out, 'glass', F, -0.8, 0.8, y, Y, 0.12, GLASS);
    }
  cap(-ARM, ARM, -REACH, REACH, 24.9);
  box(-4.9, 10, -7.9, 7.9, 25, 31.4, CREAM);
  cap(-4.9, 10, -7.9, 7.9, 31.4);
  for (const [F, h] of [[facade([2.55, 7.9], [1, 0]), 7.4], [facade([10, 0], [0, -1]), 7.9], [facade([2.55, -7.9], [-1, 0]), 7.4], [facade([-4.9, 0], [0, 1]), 7.9]])
    for (const u of [-0.72, -0.24, 0.24, 0.72]) flat(out, 'glass', F, u * h - 1, u * h + 1, 26.6, 29.6, 0.12, GLASS);
  for (const [x0, x1, h, bays] of [[-22.6, -10.3, 14.4, [-3.7, 0, 3.7]], [10.3, 21.8, 10.9, [-2.9, 0.9]]]) {
    box(x0, x1, -h, h, -3, 18.5);
    cap(x0, x1, -h, h, 18.5);
    for (const s of [-1, 1]) for (const u of bays) flat(out, 'glass', facade([(x0 + x1) / 2, s * h], [s, 0]), u * s - 0.9, u * s + 0.9, 8.7, 14.2, 0.12, DARK);
  }
  box(-26.75, -22, -4.6, 4.6, -3, 23.8, CREAM);
  const W = facade([-26.75, 0], [0, 1]);
  pane(out, 'glass', W, arch(0, 2.3, 9, 13.6, 2.7, 1), 0.12, DARK);
  pane(out, 'glass', W, arch(0, 1.9, 0.2, 4.2, 1.4, 1), 0.12, DOOR);
  box(21, 26.35, -4.3, 4.3, -3, 22, CREAM);
  const E = facade([26.35, 0], [0, -1]);
  pane(out, 'glass', E, arch(0, 2.3, 9, 13.6, 2.7, 1), 0.12, DARK);
  pane(out, 'glass', E, arch(0, 1.9, 0.2, 4.2, 1.4, 1), 0.12, DOOR);
  for (const s of [-1, 1]) {
    lathe(out, 'wall', [-26.5, s * 7.1], [[-3, 3.84, 3.84], [26.5, 3.84, 3.84], [26.6, 4.2, 4.2], [28, 4.2, 4.2]], 8, WALL, { rotation: Math.PI / 8 });
    const F = facade([-26.5 - 3.55, s * 7.1], [0, 1]);
    for (const [y, Y] of [[3.3, 6.3], [9.7, 13.6], [17.3, 20.3], [22.6, 24.3]]) flat(out, 'glass', F, -0.55, 0.55, y, Y, 0.12, GLASS);
    box(21.6, 29, s * 8.1 - 3.95, s * 8.1 + 3.95, -3, 25);
    cap(21.6, 29, s * 8.1 - 3.95, s * 8.1 + 3.95, 25, LEADED);
    for (const G of [facade([29, s * 8.1], [0, -1]), facade([25.3, s * 12.05], [s, 0])]) for (const [y, Y] of ROWS) flat(out, 'glass', G, -0.75, 0.75, y, Y, 0.12, GLASS);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'copper', 'trim', 'glass'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
