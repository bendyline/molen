/** Qasr Al Hokm station: a mirrored canopy on four stone legs over a sunken bowl, between two rising terraces. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.84, metallic: 0 },
  mirror: { slot: 'trim', graph: 'metal_painted', roughness: 0.28, metallic: 0.18 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Entrance glazing and dark recesses',
    roughness: 0.32,
    metallic: 0.12,
  },
};
const stone = ['d2ba8c', 'cdb486', 'd6bf93'].map(rgb);
const stoneMean = rgb('d2ba8c');
const leg = rgb('c3a479');
const legShade = rgb('b2946c');
const deck = rgb('c9bd9f');
const joint = rgb('b39c72');
const steel = rgb('b9b6ae');
const pale = rgb('c9c7c0');
const warm = rgb('a8977a');
const warmDark = rgb('8a7a62');
const grid = rgb('7d8588');
const belly = rgb('aab4b6');
const rim = rgb('d5d6d3');
const top = rgb('d3d0c6');
const dark = rgb('3a3b3a');
const recess = rgb('4a4844');
const pane = rgb('6d7b7c');
const rail = rgb('8b8d8c');

const RAD = Math.PI / 180;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const num = (a, b, t) => a + (b - a) * t;
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function tri(out, slot, a, b, c, toward, tint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) < 1e-6) return;
  let p = [a, b, c];
  let n = normalFor(a, b, c);
  if (dot(n, toward) < 0) {
    p = [a, c, b];
    n = normalFor(a, c, b);
  }
  const uv = p.map((q) => [
    (Math.abs(n[0]) > Math.abs(n[2]) ? q[2] : q[0]) / 4,
    (Math.abs(n[1]) > 0.8 ? q[2] : q[1]) / 4,
  ]);
  out.addTriangle(slot, 'palette:#ffffff', p, n, uv, tint);
}
function four(out, slot, a, b, c, d, toward, tint) {
  tri(out, slot, a, b, c, toward, tint);
  tri(out, slot, a, c, d, toward, tint);
}

const RIM0 = 31.38;
const RIM = [
  [0.13, 0.12],
  [-1.33, -1.45],
  [-2.03, 0.01],
];
/** Rim of the canopy: harmonics of the mapped outline (way 638650841); 0 degrees is the plaza side. */
function rimRadius(deg) {
  const a = deg * RAD;
  return (
    RIM0 +
    RIM.reduce((s, [c, k], i) => s + c * Math.cos((i + 1) * a) + k * Math.sin((i + 1) * a), 0)
  );
}
/** Rim height: high to the southwest (-x), low over both plazas. */
function rimHeight(deg) {
  const a = deg * RAD;
  return 12.4 - 1.35 * Math.sin(a) + 0.5 * Math.cos(a) - 1.55 * Math.cos(2 * a);
}
const rimAt = (deg) => [
  rimRadius(deg) * Math.sin(deg * RAD),
  rimHeight(deg),
  rimRadius(deg) * Math.cos(deg * RAD),
];

// The mirrored bowl hangs inside an ellipse between the legs.
const EX = 10.8;
const EZ = 12.8;
const LOW = 2.3;
const smooth = (t) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
/** Angle folded to 0 (plaza axis) .. 90 (terrace side). */
const fold = (deg) => {
  const d = Math.abs(((((deg + 180) % 360) + 360) % 360) - 180);
  return d > 90 ? 180 - d : d;
};
const edgeHeight = (deg) => num(9.6, 6.4, smooth((fold(deg) - 29) / 8));
const edgeAt = (deg) => [EX * Math.sin(deg * RAD), edgeHeight(deg), EZ * Math.cos(deg * RAD)];
/** The creases over the legs run parallel to the plaza axis, so the rim angle lags behind. */
function rimAngle(deg) {
  const d = fold(deg);
  const f = d < 35 ? d * 0.52 : num(18.2, 90, (d - 35) / 55);
  const q = (((deg % 360) + 360) % 360) / 90;
  if (q < 1) return f;
  if (q < 2) return 180 - f;
  if (q < 3) return 180 + f;
  return 360 - f;
}

const ANGLES = {
  3: [0, 6, 12, 18, 24, 30, 32.5, 35, 38, 42, 47, 53, 59, 65, 71, 77, 83, 90],
  2: [0, 10, 20, 30, 35, 40, 48, 58, 68, 79, 90],
  1: [0, 16, 30, 35, 50, 70, 90],
  0: [0, 30, 50, 90],
};
function around(detail) {
  const q = ANGLES[detail];
  const list = [];
  for (let k = 0; k < 4; k++)
    for (const a of q.slice(0, -1).map((v, i) => (k % 2 ? 90 - q[q.length - 1 - i] : v)))
      list.push(90 * k + a);
  return [...new Set(list)].sort((a, b) => a - b).concat(360);
}

function canopy(out, detail) {
  const ring = around(detail);
  const steps =
    detail >= 3
      ? [0, 0.12, 0.28, 0.46, 0.65, 0.83, 1]
      : detail === 2
        ? [0, 0.2, 0.5, 1]
        : detail === 1
          ? [0, 0.4, 1]
          : [0, 1];
  const under = (deg, f) => {
    const e = edgeAt(deg);
    const r = rimAt(rimAngle(deg));
    const wing = smooth((fold(deg) - 29) / 8);
    const rise = num(1 - (1 - f) ** 1.6, f ** 0.94, wing);
    return [num(e[0], r[0], f), num(e[1], r[1] - 0.12, rise), num(e[2], r[2], f)];
  };
  const crown = (deg, f) => {
    const r = rimAt(rimAngle(deg));
    return [r[0] * f, num(12.9, r[1] + 0.1, f), r[2] * f];
  };
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const m = (a + b) / 2;
    const d = fold(m);
    for (let j = 1; j < steps.length; j++) {
      const f = (steps[j - 1] + steps[j]) / 2;
      const band = d > 30 && d < 35;
      const tint = band
        ? leg
        : d <= 30
          ? mix(steel, pale, f)
          : mix(warm, d > 60 ? warmDark : steel, d > 60 ? 0.65 * f : 0.4 * f);
      four(
        out,
        'mirror',
        under(a, steps[j - 1]),
        under(b, steps[j - 1]),
        under(b, steps[j]),
        under(a, steps[j]),
        [0, -1, 0],
        tint,
      );
    }
    // Thin bright edge, then the roof, which rises very little to the middle.
    const [p, q] = [rimAt(rimAngle(a)), rimAt(rimAngle(b))];
    const lift = (v, y) => [v[0], v[1] + y, v[2]];
    four(
      out,
      'mirror',
      lift(p, -0.12),
      lift(q, -0.12),
      lift(q, 0.1),
      lift(p, 0.1),
      [p[0] + q[0], 0, p[2] + q[2]],
      rim,
    );
    const rows = detail >= 3 ? [0, 0.35, 0.7, 0.96, 1] : detail === 2 ? [0, 0.5, 1] : [0, 1];
    for (let j = 1; j < rows.length; j++)
      four(
        out,
        'roof',
        crown(a, rows[j - 1]),
        crown(b, rows[j - 1]),
        crown(b, rows[j]),
        crown(a, rows[j]),
        [0, 1, 0],
        j === 4 ? rim : top,
      );
  }
  // Mirrored bowl with its grid of panel joints.
  const rows =
    detail >= 3
      ? [0, 0.18, 0.36, 0.54, 0.7, 0.84, 0.94, 1]
      : detail === 2
        ? [0, 0.4, 0.75, 1]
        : detail === 1
          ? [0, 0.6, 1]
          : [0, 1];
  const bowl = (deg, s) => {
    const e = edgeAt(deg);
    return [e[0] * s, LOW + (e[1] - LOW) * s ** 2.6, e[2] * s];
  };
  for (let i = 1; i < ring.length; i++)
    for (let j = 1; j < rows.length; j++)
      four(
        out,
        'mirror',
        bowl(ring[i - 1], rows[j - 1]),
        bowl(ring[i], rows[j - 1]),
        bowl(ring[i], rows[j]),
        bowl(ring[i - 1], rows[j]),
        [0, -1, 0],
        (i + j) % 2 && detail >= 3 ? belly : mix(belly, pale, 0.25),
      );
  if (detail >= 2) bowlGrid(out, detail, bowl);
}

/** Joints of the bowl panels as thin dark strips just below the mirror. */
function bowlGrid(out, detail, bowl) {
  const w = 0.045;
  const ring = around(3);
  const rows = [0.18, 0.36, 0.54, 0.7, 0.84, 0.94];
  const lower = (p) => [p[0], p[1] - 0.04, p[2]];
  if (detail < 3) return;
  for (const s of rows)
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      four(
        out,
        'glass',
        lower(bowl(a, s - w / 9)),
        lower(bowl(b, s - w / 9)),
        lower(bowl(b, s + w / 9)),
        lower(bowl(a, s + w / 9)),
        [0, -1, 0],
        grid,
      );
    }
  for (let i = 0; i < ring.length - 1; i++)
    for (let j = 1; j < rows.length; j++) {
      const p = lower(bowl(ring[i], rows[j - 1]));
      const q = lower(bowl(ring[i], rows[j]));
      const [dx, dz] = [q[2] - p[2], p[0] - q[0]];
      const n = Math.hypot(dx, dz) || 1;
      const o = (v, s) => [v[0] + (dx / n) * w * s, v[1], v[2] + (dz / n) * w * s];
      four(out, 'glass', o(p, -1), o(p, 1), o(q, 1), o(q, -1), [0, -1, 0], grid);
    }
}

/** A tapered block between two four-cornered sections; faces look away from the axis between the sections. */
function limb(out, low, high, tint) {
  const mid = (s) => s.reduce((a, p) => a.map((v, i) => v + p[i] / 4), [0, 0, 0]);
  const c = mix(mid(low), mid(high), 0.5);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const m = mix(mix(low[i], low[k], 0.5), mix(high[i], high[k], 0.5), 0.5);
    four(out, 'stone', low[i], low[k], high[k], high[i], sub(m, c), i % 2 ? legShade : tint);
  }
}

/** Four legs: a spread foot, a narrow waist where the terrace wall lands, an arm up to the canopy. */
function legs(out, detail) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const p = (x, y, z) => [s * x, y, t * z];
      const foot = [
        p(10.7, -4.5, 9.6),
        p(15.1, -4.5, 9.2),
        p(14.7, -4.5, 13.6),
        p(11.1, -4.5, 13.2),
      ];
      const ground = [p(10.4, 0, 9.8), p(14.2, 0, 9.4), p(13.8, 0, 13.2), p(10.7, 0, 12.9)];
      const waist = [p(9.7, 4.7, 10.3), p(11.9, 4.7, 10.1), p(11.8, 4.7, 12), p(9.9, 4.7, 12.2)];
      const arm = [p(7.8, 7.4, 10.2), p(12, 7.4, 10.4), p(11.2, 7.6, 14.6), p(8, 9.2, 13.4)];
      limb(out, foot, ground, leg);
      limb(out, ground, waist, leg);
      limb(out, waist, arm, leg);
      // The arm ends just under the canopy; its top closes the view into it from the terraces.
      four(out, 'stone', arm[0], arm[1], arm[2], arm[3], [0, 1, 0], leg);
    }
  if (detail < 1) return;
  // Pierced stone shell round the bowl between the front and back legs.
  const n = detail >= 3 ? 8 : detail === 2 ? 4 : 2;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const z0 = num(-10.2, 10.2, i / n);
      const z1 = num(-10.2, 10.2, (i + 1) / n);
      const x = (z) => s * (10 + 1.5 * Math.sqrt(1 - (z / 12.6) ** 2));
      const foot = (z) => [x(z) - s * 1.4, -1, z];
      const head = (z) => [x(z), 6.5, z];
      four(out, 'stone', foot(z0), foot(z1), head(z1), head(z0), [s, 0.1, 0], leg);
      four(out, 'stone', foot(z0), foot(z1), head(z1), head(z0), [-s, -0.1, 0], legShade);
      if (detail < 3) continue;
      for (const [u, v, h] of [
        [0.3, 0.42, 0.7],
        [0.62, 0.55, 0.6],
        [0.4, 0.68, 0.5],
      ]) {
        const z = num(z0, z1, u);
        const at = (dz, dy) => {
          const y = num(0, 6.2, v) + dy;
          const f = (y + 1) / 7.5;
          return [x(z + dz) - s * 1.4 * (1 - f) + s * 0.05, y, z + dz];
        };
        const up = (i + Math.round(v * 10)) % 2 ? 1 : -1;
        tri(
          out,
          'glass',
          at(-h * 0.6, -h * 0.45 * up),
          at(h * 0.6, -h * 0.45 * up),
          at(0, h * 0.55 * up),
          [s, 0, 0],
          recess,
        );
      }
    }
}

/** Opening down to the station under the bowl, with its glass balustrade. */
function opening(out, detail) {
  const n = detail >= 3 ? 32 : detail === 2 ? 16 : 8;
  const p = (i, y, k = 1) => [
    8.2 * k * Math.sin((2 * Math.PI * i) / n),
    y,
    10.2 * k * Math.cos((2 * Math.PI * i) / n),
  ];
  for (let i = 0; i < n; i++) {
    tri(out, 'glass', [0, 0.14, 0], p(i, 0.14), p(i + 1, 0.14), [0, 1, 0], dark);
    const o = p(i + 0.5, 0);
    four(
      out,
      'stone',
      p(i, -1, 1.03),
      p(i + 1, -1, 1.03),
      p(i + 1, 0.2, 1.03),
      p(i, 0.3, 1.03),
      o,
      stoneMean,
    );
    if (detail < 2) continue;
    four(
      out,
      'stone',
      p(i, 0.3, 1.03),
      p(i + 1, 0.2, 1.03),
      p(i + 1, 0.2),
      p(i, 0.2),
      [0, 1, 0],
      stoneMean,
    );
    for (const f of [1, -1])
      four(
        out,
        'glass',
        p(i, 0.2, 1.015),
        p(i + 1, 0.2, 1.015),
        p(i + 1, 1.12, 1.015),
        p(i, 1.12, 1.015),
        o.map((v) => v * f),
        pane,
      );
    for (const f of [1, -1])
      four(
        out,
        'mirror',
        p(i, 1.12, 1.015),
        p(i + 1, 1.12, 1.015),
        p(i + 1, 1.2, 1.015),
        p(i, 1.2, 1.015),
        o.map((v) => v * f),
        rail,
      );
  }
}

// Terrace walls: [x, z, top, underside] from the leg outwards; +z is the long plaza, -z the short one.
const WALLS = [
  { s: 1, t: 1, end: [17, 82, 1.5, -1.8], deck: [40, 34, -2.6] },
  { s: -1, t: 1, end: [24.5, 72, 2.4, -1.2], deck: [41, 36, -1.7] },
  { s: 1, t: -1, end: [16.5, 42, 5.4, 1.2], deck: [40, 26, 0.6] },
  { s: -1, t: -1, end: [16.5, 42, 5.4, 1.2], deck: [41, 26, 0] },
];
const START = [11.6, 11.2, 6.4, 2.9];

function terraces(out, detail) {
  for (const { s, t, end } of WALLS) {
    const at = (f, y, inset = 0) => {
      const [dx, dz] = [end[0] - START[0], end[1] - START[1]];
      const n = Math.hypot(dx, dz);
      const x = START[0] + dx * f + (dz / n) * inset;
      const z = START[1] + dz * f - (dx / n) * inset;
      return [s * x, y, t * z];
    };
    const high = (f) => num(START[2], end[2], f);
    const low = (f) => num(START[3], end[3], f);
    const face = [-s, 0, 0.15 * t];
    const back = [s, 0, -0.15 * t];
    const parts = detail >= 3 ? Math.round((end[1] - START[1]) / 2.4) : 1;
    const rows = detail >= 3 ? 6 : 1;
    for (let i = 0; i < parts; i++) {
      const [f0, f1] = [i / parts, (i + 1) / parts];
      for (let r = 0; r < rows; r++) {
        const y = (f, k) => num(low(f), high(f), k / rows);
        four(
          out,
          'stone',
          at(f0, y(f0, r)),
          at(f1, y(f1, r)),
          at(f1, y(f1, r + 1)),
          at(f0, y(f0, r + 1)),
          face,
          detail >= 3 ? stone[(i * 2 + r * 5 + ((i * r) % 3)) % 3] : stoneMean,
        );
      }
      if (detail >= 3) {
        for (let r = 1; r < rows; r++) {
          const y = (f) => num(low(f), high(f), r / rows);
          four(
            out,
            'stone',
            at(f0, y(f0) - 0.02, -0.02),
            at(f1, y(f1) - 0.02, -0.02),
            at(f1, y(f1) + 0.02, -0.02),
            at(f0, y(f0) + 0.02, -0.02),
            face,
            joint,
          );
        }
      }
    }
    four(
      out,
      'stone',
      at(0, high(0)),
      at(1, high(1)),
      at(1, high(1), 0.9),
      at(0, high(0), 0.9),
      [0, 1, 0],
      stoneMean,
    );
    four(
      out,
      'stone',
      at(0, high(0), 0.9),
      at(1, high(1), 0.9),
      at(1, low(1), 0.9),
      at(0, low(0), 0.9),
      back,
      stoneMean,
    );
    four(
      out,
      'stone',
      at(0, low(0)),
      at(1, low(1)),
      at(1, low(1), 1.7),
      at(0, low(0), 1.7),
      [0, -1, 0],
      legShade,
    );
    four(
      out,
      'stone',
      at(1, -4.5),
      at(1, -4.5, 0.9),
      at(1, high(1), 0.9),
      at(1, high(1)),
      [0, 0, t],
      stoneMean,
    );
    four(
      out,
      'stone',
      at(0, low(0)),
      at(0, low(0), 0.9),
      at(0, high(0), 0.9),
      at(0, high(0)),
      [0, 0, -t],
      stoneMean,
    );
    // Recess below the wall: entrance glazing next to the leg, dark pierced panels farther out.
    const glazed = Math.min(0.62, 16 / (end[1] - START[1]));
    four(
      out,
      'glass',
      at(0, -4.5, 1.6),
      at(glazed, -4.5, 1.6),
      at(glazed, low(glazed), 1.6),
      at(0, low(0), 1.6),
      face,
      pane,
    );
    four(
      out,
      'glass',
      at(glazed, -4.5, 1.6),
      at(1, -4.5, 1.6),
      at(1, low(1), 1.6),
      at(glazed, low(glazed), 1.6),
      face,
      recess,
    );
    if (detail >= 3) {
      const m = Math.round((glazed * (end[1] - START[1])) / 1.7);
      for (let i = 0; i <= m; i++) {
        const f = (glazed * i) / m;
        const e = 0.05 / (end[1] - START[1]);
        four(
          out,
          'mirror',
          at(f - e, -1, 1.55),
          at(f + e, -1, 1.55),
          at(f + e, low(f), 1.55),
          at(f - e, low(f), 1.55),
          face,
          rail,
        );
      }
    }
  }
  // Inclined decks behind the walls, falling from the legs to the street.
  for (const s of [-1, 1]) {
    const [front, rear] = [
      WALLS.find((w) => w.s === s && w.t === 1),
      WALLS.find((w) => w.s === s && w.t === -1),
    ];
    const inner = [
      [START[0] + 0.7, START[1], 5.9],
      [front.end[0] + 0.7, front.end[1], front.end[2] - 0.5],
    ];
    const innerRear = [
      [START[0] + 0.7, -START[1], 5.9],
      [rear.end[0] + 0.7, -rear.end[1], rear.end[2] - 2.2],
    ];
    const outerF = [front.deck[0], front.deck[1], front.deck[2] + 0.5];
    const outerR = [rear.deck[0], -rear.deck[1], rear.deck[2] + 0.5];
    const v = ([x, z, y]) => [s * x, y, z];
    const faces = [
      [inner[0], inner[1], outerF],
      [inner[0], outerF, outerR],
      [inner[0], outerR, innerRear[0]],
      [innerRear[0], outerR, innerRear[1]],
    ];
    for (const f of faces) tri(out, 'roof', ...f.map(v), [0, 1, 0], deck);
    const drop = (p) => [p[0], -4.5, p[2]];
    for (const [a, b] of [
      [inner[1], outerF],
      [outerF, outerR],
      [outerR, innerRear[1]],
    ]) {
      const [p, q] = [v(a), v(b)];
      four(out, 'stone', drop(p), drop(q), q, p, [p[0] + q[0], 0, (p[2] + q[2]) / 2], stoneMean);
    }
  }
}

function build(out, detail) {
  canopy(out, detail);
  legs(out, detail);
  opening(out, detail);
  terraces(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
