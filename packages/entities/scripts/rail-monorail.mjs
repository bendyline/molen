/**
 * Alweg straddle-beam monorail, after the two 1962 Seattle Center trains: a streamlined cab car
 * (`alwegCab`) and an intermediate car (`alwegCar`), made up cab + car + car + cab with the rear
 * cab the same type coupled turned round. The body straddles a 0.90 × 1.50 m concrete beam the
 * host draws: y = 0 is the beam top (the running surface), the side skirts reach to y = -1.15
 * either side of an open channel 1.10 m wide that rises to y = +0.30, and the passenger floor is
 * at y = +0.95, platform height. Rubber load wheels run on the beam top inside wheel-housing humps
 * that rise into the saloon under back-to-back benches; horizontal guide wheels bear on the
 * beam's upper sides and stabilising wheels low on them, all inside the skirts. Front +Z, +X the
 * left side, z = 0 midway between the trucks. Saloon and cab furniture are under `close-detail`.
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import {
  corrugations,
  group,
  letter,
  Mesher,
  railMaterials,
  roundedRect,
  sideText,
} from './rail-geometry.mjs';
import { detailKit } from './vehicle-detail.mjs';
import { panelTools } from './vehicle-interiors.mjs';

// --- Straddle-beam envelope ----------------------------------------------------------------------

/** Body half-width (3.05 m wide) and roof crown above the beam top. */
const HW = 1.525;
const ROOF = 3.05;
/** Passenger floor at platform height, and the bottom of the side skirts. */
const FLOOR = 0.95;
const SKIRT = -1.15;
/** Channel the beam runs in: half-width and roof. Beyond the cab's trucks it widens (FLARE) so the
 * body's overhangs clear the beam on a 60 m curve. Nothing comes inside |x| < BEAM_CLEAR below 0. */
const SLOT = 0.55;
const FLARE = 0.62;
const SLOT_TOP = 0.3;
/** The skirt tucks in below TUCK to TUCK_X at its bottom edge. */
const TUCK = -0.5;
const TUCK_X = 1.44;
/** The fluted aluminium skirt reaches up to here; the livery starts above it. */
const SKIRT_TOP = 0.62;
const FLUTE = 0.17;
/** Sill stripe, window band, side-wall top (the roof curves in above it), door head. */
const STRIPE = [1.4, 1.5];
const WINDOW = [1.55, 2.58];
const EAVE = 2.7;
const DOOR_TOP = 2.66;
/** Roof-edge radii, wall thickness and the inner face of the side walls. */
const RX = 0.55;
const RY = 0.32;
const WALL = 0.04;
const INNER = HW - WALL;
/** Wheel-housing hump (also the cab platform), its half-length and the open bogie well's. */
const HUMP = 1.2;
const HUMP_HALF = 1.15;
const WELL_HALF = 1.35;
const CEILING = 2.92;
/** The skylights fill these segments of the rounded roof edge (indices into its profile). */
const SKYLIGHT = [1, 4];
/** Load wheels in tandem on the beam top, guide and stabilising wheels on its sides. */
const AXLE_DZ = 0.575;
const GUIDE = { y: -0.3, r: 0.24, h: 0.16, dz: 0.95 };
const STABLE = { y: -1.0, r: 0.22, h: 0.14, dz: 0.95 };
const BEAM_CLEAR = 0.475;
/** Truck side frames, outside the guide wheels. */
const FRAME_X = 1.04;

const mat = (name, color, metalness, roughness, extra = {}) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness, flatShading: true, ...extra });

function monorailMaterials(recipe) {
  const shared = railMaterials({ body: recipe.color, stripe: recipe.stripe });
  return {
    ...shared,
    // The seats are trimmed in the train's own colour.
    seat: shared.body,
    alu: mat('rail-aluminium', '#c3c7c9', 0.45, 0.4),
    floor: mat('rail-floor', '#6e6b66', 0.05, 0.85),
    lining: mat('rail-interior-lining', '#dcd9cf', 0.05, 0.7),
    light: mat('rail-cabin-light', '#f5f0e0', 0, 0.4, {
      emissive: '#f2ebd3',
      emissiveIntensity: 0.55,
    }),
    seatFrame: mat('rail-seat-frame', '#8d9194', 0.5, 0.45),
  };
}

// --- Section and small helpers -------------------------------------------------------------------

/** Right half of the outer section, inset by d: skirt bottom edge, tuck, side, roof edge, crown. */
function halfProfile(d = 0) {
  const pts = [
    [TUCK_X - d, SKIRT + d],
    [HW - d, TUCK],
    [HW - d, EAVE],
  ];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push([HW - RX + (RX - d) * Math.cos(a), EAVE + (RY - d) * Math.sin(a)]);
  }
  pts.push([0.62, ROOF - 0.012 - d], [0, ROOF - d]);
  return pts;
}

/** Half-width of the side at height y below the eave. */
const sideX = (y) => (y >= TUCK ? HW : TUCK_X + ((HW - TUCK_X) * (y - SKIRT)) / (TUCK - SKIRT));

/** Closed end section (x, y) inset by d, with the beam channel (half-width `slot`) cut from it. */
function endSection(d = 0, slot = SLOT) {
  const half = halfProfile(d);
  return [
    [slot + d, SKIRT + d],
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
    [-(slot + d), SKIRT + d],
    [-(slot + d), SLOT_TOP + d],
    [slot + d, SLOT_TOP + d],
  ];
}

const rect = (a0, a1, b0, b1) => [
  [a0, b0],
  [a1, b0],
  [a1, b1],
  [a0, b1],
];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l < 1e-12 ? [0, 1, 0] : [a[0] / l, a[1] / l, a[2] / l];
};
const along = (p, n, s) => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s];

/** Triangles facing away from `inside` (toward it with `inward`); degenerate ones dropped. */
function oriented(tris, inside, inward = false) {
  const out = [];
  for (const [a, b, c] of tris) {
    const n = cross(sub(b, a), sub(c, a));
    if (Math.hypot(n[0], n[1], n[2]) < 1e-10) continue;
    const mid = [
      (a[0] + b[0] + c[0]) / 3 - inside[0],
      (a[1] + b[1] + c[1]) / 3 - inside[1],
      (a[2] + b[2] + c[2]) / 3 - inside[2],
    ];
    out.push(dot(n, mid) >= 0 === !inward ? [a, b, c] : [a, c, b]);
  }
  return out;
}

/** Cylinder of radius r and length `length` centred at `at` along `axis`. */
function cylAlong(m, material, r, length, at, axis, segments = 14) {
  const q = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(...unit(axis)),
  );
  const matrix = new T.Matrix4().compose(new T.Vector3(...at), q, new T.Vector3(1, 1, 1));
  return m.geo(new T.CylinderGeometry(r, r, length, segments), material, matrix);
}

/** Spans [a, b] minus the `cuts` (sorted or not), as a list of [z0, z1]. */
function between(a, b, cuts) {
  const out = [];
  let z = a;
  for (const [c0, c1] of [...cuts].sort((p, q) => p[0] - q[0])) {
    if (c1 <= z || c0 >= b) continue;
    if (c0 > z + 1e-6) out.push([z, c0]);
    z = Math.max(z, c1);
  }
  if (b > z + 1e-6) out.push([z, b]);
  return out;
}

// --- Running gear --------------------------------------------------------------------------------

/**
 * Rubber load wheel axle: a node at the axle centre (y = r) with one `-spin` child carrying dual
 * tyres on steel hubs and the axle shaft out to the truck's side frames.
 */
function loadAxle(M, name, r, z) {
  const node = group(name, [0, r, z]);
  const spin = group(`${name}-spin`);
  node.add(spin);
  const m = new Mesher();
  const w = 0.13;
  for (const xc of [-0.17, 0.17]) {
    m.lathe(
      M.dark,
      [
        [0.3, -w],
        [r - 0.05, -w],
        [r, -w + 0.05],
        [r, w - 0.05],
        [r - 0.05, w],
        [0.3, w],
      ],
      16,
      'x',
      [xc, 0, 0],
    );
    m.cyl(M.wheel, 0.3, 0.3, 2 * w - 0.01, [xc, 0, 0], 'x', 12);
    m.cyl(M.steel, 0.12, 0.12, 2 * w + 0.02, [xc, 0, 0], 'x', 8);
  }
  m.cyl(M.steel, 0.06, 0.06, 2 * (FRAME_X - 0.1), [0, 0, 0], 'x', 6, true);
  m.emit(spin);
  return node;
}

/**
 * Alweg bogie at (0, 0, z): side frames hanging either side of the beam outside the guide wheels,
 * joined over it by transoms, air springs under the floor, and per side two guide wheels on the
 * beam's upper face and two stabilising wheels low on it. Horizontal wheels do not spin.
 */
function monorailTruck(M, name, z, axles, r) {
  const truck = group(name, [0, 0, z]);
  const m = new Mesher();
  const plate = [
    [-1.25, -0.98],
    [-1.12, -1.1],
    [1.12, -1.1],
    [1.25, -0.98],
    [1.25, 0.62],
    [-1.25, 0.62],
  ];
  const holes = [rect(-0.45, 0.45, -0.78, -0.5)];
  for (const s of [1, -1]) {
    m.slab(M.frame, plate, 0.08, 'zy', [s * FRAME_X + 0.04, 0, 0], holes);
    for (const [, dz] of axles) {
      m.box(M.frame, [0.16, 0.24, 0.26], [s * (FRAME_X - 0.1), r, dz]);
      m.cyl(M.steel, 0.08, 0.08, 0.05, [s * (FRAME_X + 0.06), r, dz], 'x', 8);
    }
    // Bolster stub, air spring and a traction motor on each side frame.
    m.box(M.frame, [FRAME_X - 0.4, 0.22, 0.32], [(s * (FRAME_X + 0.4)) / 2, 0.62, 0]);
    m.cyl(M.dark, 0.17, 0.17, 0.15, [s * 0.72, 0.81, 0], 'y', 12);
    m.cyl(M.frame, 0.16, 0.16, 0.6, [s * (FRAME_X + 0.13), 0.18, 0], 'z', 10);
    for (const [wheel, x] of [
      [GUIDE, BEAM_CLEAR + GUIDE.r],
      [STABLE, BEAM_CLEAR + STABLE.r],
    ])
      for (const dz of [-wheel.dz, wheel.dz]) {
        m.cyl(M.dark, wheel.r, wheel.r, wheel.h, [s * x, wheel.y, dz], 'y', 12);
        m.cyl(M.wheel, 0.09, 0.09, wheel.h + 0.12, [s * x, wheel.y, dz], 'y', 8);
        // Forked arms from the side frame to the wheel pin, above and below the tyre.
        for (const dy of [-1, 1])
          m.box(
            M.frame,
            [FRAME_X - x, 0.04, 0.14],
            [(s * (FRAME_X + x)) / 2, wheel.y + dy * (wheel.h / 2 + 0.04), dz],
          );
      }
  }
  // Transoms over the beam at each end of the truck, clear of the load tyres.
  for (const dz of [-1.17, 1.17]) m.box(M.frame, [2 * FRAME_X, 0.3, 0.14], [0, 0.47, dz]);
  m.emit(truck);
  for (const [axleName, dz] of axles) truck.add(loadAxle(M, axleName, r, dz));
  return truck;
}

// --- Streamlined nose ----------------------------------------------------------------------------

/** Plan roundness (superellipse exponent): fuller low down round the bogie, finer at the screen. */
const NOSE_N = [2.5, 2.1];
const COL_N = 2.3;
const noseN = (y) =>
  y <= 0.62
    ? NOSE_N[0]
    : y >= 1.4
      ? NOSE_N[1]
      : NOSE_N[0] + ((NOSE_N[1] - NOSE_N[0]) * (y - 0.62)) / 0.78;
const TIP_Y = FLOOR;
const SCREEN = [WINDOW[0], 2.62];
/** How far the windscreen leans back: z falls by SCREEN_RAKE (y - TIP_Y)² above the tip. */
const SCREEN_RAKE = 0.45;
/** How far the foot of the nose recedes from the tip at the skirt's bottom edge. */
const CHIN = 0.3;
const NOSE_ROWS = [
  SKIRT,
  -0.85,
  TUCK,
  -0.2,
  SLOT_TOP,
  0.62,
  FLOOR,
  HUMP,
  STRIPE[0],
  STRIPE[1],
  SCREEN[0],
  1.82,
  2.08,
  2.35,
  SCREEN[1],
  EAVE,
];
/** Columns from the side round to the channel edge, and from there to the centreline. */
const K1 = 11;
const K2 = 3;
const KC = K1 + K2;
/** Windscreen side edge column: the glass wraps round to within a few centimetres of the side. */
const K_WS = 2;

/**
 * The nose from the straight body at z0 to the tip at floor height. Each row of the body section
 * (side rows by height, roof rows round to the crown) runs forward round a superellipse in plan
 * to a point on the nose's centreline profile: a receding lower front over the channel, the tip,
 * the raked and bowed windscreen and a rounded crown back to the roof. Below the channel roof the
 * rows stop at the channel edge, leaving the slot the beam runs through.
 */
function noseShape(z0, tip, slot) {
  const frontZ = (y) =>
    y <= TIP_Y
      ? tip - CHIN * Math.pow((TIP_Y - y) / (TIP_Y - SKIRT), 1.6)
      : tip - SCREEN_RAKE * (y - TIP_Y) * (y - TIP_Y);
  const eaveZ = frontZ(EAVE);
  const control = eaveZ - 2 * SCREEN_RAKE * (EAVE - TIP_Y) * (ROOF - EAVE);
  const crown = (u) => {
    const a = (1 - u) * (1 - u),
      b = 2 * u * (1 - u),
      c = u * u;
    return [a * EAVE + (b + c) * ROOF, a * eaveZ + b * control + c * z0];
  };
  const xs = sideX;
  const rows = NOSE_ROWS.map((y) => ({ xs: xs(y), ys: y, yf: y, zf: frontZ(y), n: noseN(y) }));
  const roof = halfProfile().slice(2);
  const lengths = [0];
  for (let i = 1; i < roof.length; i++)
    lengths.push(
      lengths[i - 1] + Math.hypot(roof[i][0] - roof[i - 1][0], roof[i][1] - roof[i - 1][1]),
    );
  for (let i = 1; i < roof.length; i++) {
    const [yf, zf] = crown(lengths[i] / lengths.at(-1));
    rows.push({ xs: roof[i][0], ys: roof[i][1], yf, zf, n: NOSE_N[1] });
  }
  // Columns spaced evenly round a mean superellipse; the channel edge is one of them.
  const phiSlot = Math.acos(Math.pow(slot / HW, COL_N / 2));
  const qs = [];
  for (let k = 0; k <= K1; k++) qs.push(Math.pow(Math.cos((k / K1) * phiSlot), 2 / COL_N));
  for (let k = 1; k <= K2; k++)
    qs.push(Math.pow(Math.cos(phiSlot + (k / K2) * (Math.PI / 2 - phiSlot)), 2 / COL_N));
  qs[0] = 1;
  qs[K1] = slot / HW;
  qs[KC] = 0;
  const weight = (q, n) => (q >= 1 ? 0 : Math.pow(1 - Math.pow(q, n), 1 / n));
  const lower = (row) => row.ys < SLOT_TOP - 1e-6;
  const cols = (row) => (lower(row) ? K1 : KC);
  const point = (row, k, side = 1) => {
    const q = k === K1 && lower(row) ? slot / row.xs : qs[k];
    const w = weight(q, row.n);
    return [side * row.xs * q, row.ys + (row.yf - row.ys) * w, z0 + (row.zf - z0) * w];
  };
  const inside = [0, 1.0, z0 - 0.5];
  /** Outward unit normal at grid point (i, k) on side +1. */
  const normal = (i, k) => {
    const row = rows[i];
    const tq = sub(point(row, Math.min(cols(row), k + 1)), point(row, Math.max(0, k - 1)));
    const a = rows[Math.max(0, i - 1)],
      b = rows[Math.min(rows.length - 1, i + 1)];
    const kk = Math.min(k, cols(a), cols(b));
    let n = cross(tq, sub(point(b, kk), point(a, kk)));
    if (Math.hypot(n[0], n[1], n[2]) < 1e-9) n = [0, 1, 0];
    if (k === KC) n[0] = 0;
    n = unit(n);
    return dot(n, sub(point(row, k), inside)) < 0 ? [-n[0], -n[1], -n[2]] : n;
  };
  /** Point and outward normal on the nose skin at a side-row height y and lateral x. */
  const surface = (y, x) => {
    const at = (yy, xx) => {
      const r = { xs: xs(yy), zf: frontZ(yy) };
      return [xx, yy, z0 + (r.zf - z0) * weight(Math.min(1, Math.abs(xx) / r.xs), noseN(yy))];
    };
    const p = at(y, x);
    let n = unit(
      cross(sub(at(y, x + 0.01), at(y, x - 0.01)), sub(at(y + 0.01, x), at(y - 0.01, x))),
    );
    if (dot(n, sub(p, inside)) < 0) n = [-n[0], -n[1], -n[2]];
    return { p, n };
  };
  return { rows, cols, point, normal, surface, inside };
}

/** Material of the nose skin between rows r0 and r1 at column k (counted from the side). */
function noseMaterial(M, r0, r1, k) {
  const y = (r0.ys + r1.ys) / 2;
  if (r1.ys > EAVE + 1e-6 || y < SKIRT_TOP) return M.alu;
  if (y < STRIPE[0]) return M.body;
  if (y < STRIPE[1]) return M.stripe;
  if (y > SCREEN[0] && y < SCREEN[1] && k >= K_WS) return M.glass;
  return M.alu;
}

/**
 * Nose skin, windscreen gasket, headlights, marker lamps, wipers, car number, the channel
 * through the lower nose, its bottom plates and the cab platform; the inner lining (and inner
 * windscreen skin) above the platform goes to `detail`. Returns the headlamp lens centres.
 */
function buildNose(m, detail, M, { z0, tip, slot, zChannel, cabRear, number }) {
  const { rows, cols, point, normal, surface, inside } = noseShape(z0, tip, slot);
  const skin = new Map();
  const lining = new Map();
  const add = (map, material, tris) => map.set(material, [...(map.get(material) ?? []), ...tris]);
  const iHump = rows.findIndex((r) => Math.abs(r.ys - HUMP) < 1e-6);
  const inner = (i, k, side) => {
    const p = point(rows[i], k, 1),
      n = normal(i, k);
    const q = along(p, n, -0.035);
    return [side * q[0], q[1], q[2]];
  };
  for (let i = 0; i + 1 < rows.length; i++) {
    const kmax = Math.min(cols(rows[i]), cols(rows[i + 1]));
    for (let k = 0; k < kmax; k++) {
      const material = noseMaterial(M, rows[i], rows[i + 1], k);
      for (const side of [1, -1]) {
        const a = point(rows[i], k, side),
          b = point(rows[i], k + 1, side),
          c = point(rows[i + 1], k + 1, side),
          d = point(rows[i + 1], k, side);
        add(skin, material, [
          [a, b, c],
          [a, c, d],
        ]);
        if (i < iHump) continue;
        const ia = inner(i, k, side),
          ib = inner(i, k + 1, side),
          ic = inner(i + 1, k + 1, side),
          id = inner(i + 1, k, side);
        add(lining, material === M.glass ? M.glass : M.lining, [
          [ia, ib, ic],
          [ia, ic, id],
        ]);
      }
    }
  }
  for (const [material, tris] of skin) m.tris(material, oriented(tris, inside));
  for (const [material, tris] of lining) detail.tris(material, oriented(tris, inside, true));

  // Windscreen gasket round the one sweep of glass (no centre post in the driver's sightline).
  const iS0 = rows.findIndex((r) => Math.abs(r.ys - SCREEN[0]) < 1e-6);
  const iS1 = rows.findIndex((r) => Math.abs(r.ys - SCREEN[1]) < 1e-6);
  const out = (i, k, side, s = 0.012) => {
    const p = along(point(rows[i], k, 1), normal(i, k), s);
    return [side * p[0], p[1], p[2]];
  };
  const ring = [];
  for (let k = K_WS; k <= KC; k++) ring.push(out(iS0, k, 1));
  for (let k = KC - 1; k >= K_WS; k--) ring.push(out(iS0, k, -1));
  for (let i = iS0 + 1; i <= iS1; i++) ring.push(out(i, K_WS, -1));
  for (let k = K_WS + 1; k <= KC; k++) ring.push(out(iS1, k, -1));
  for (let k = KC - 1; k >= K_WS; k--) ring.push(out(iS1, k, 1));
  for (let i = iS1 - 1; i > iS0; i--) ring.push(out(i, K_WS, 1));
  m.path(M.dark, ring, 0.022, 5, true);
  // Wipers parked along the foot of each pane.
  for (const side of [1, -1]) {
    const arm = [0.62, 0.36, 0.1].map((x) => {
      const { p, n } = surface(1.6, side * x);
      return along(p, n, 0.02);
    });
    m.path(M.dark, arm, 0.011, 4);
    const pivot = surface(1.6, side * 0.62);
    cylAlong(m, M.frame, 0.025, 0.04, along(pivot.p, pivot.n, 0.01), pivot.n, 8);
  }
  // The skirt's flutes carried round the nose, as far as the channel or right across above it.
  for (const y of fluteHeights())
    for (const side of [1, -1]) {
      const half = sideX(y);
      const edge = y < SLOT_TOP ? slot + 0.03 : 0;
      const flute = [];
      for (let k = 0; k <= K1; k++) {
        const { p, n } = surface(y, edge + (half - edge) * Math.cos((k / K1) * (Math.PI / 2)));
        flute.push(along([side * p[0], p[1], p[2]], [side * n[0], n[1], n[2]], -0.012));
      }
      m.path(M.alu, flute, 0.03, 3);
    }
  // Headlights low on the nose and small red marker lamps outboard of them.
  const headlamps = [];
  for (const side of [1, -1]) {
    const lamp = surface(0.82, side * 0.78);
    const axis = unit([lamp.n[0] * 0.5, lamp.n[1] * 0.5, lamp.n[2] + 0.5]);
    cylAlong(m, M.steel, 0.13, 0.1, along(lamp.p, axis, -0.02), axis, 16);
    const lens = along(lamp.p, axis, 0.035);
    cylAlong(m, M.lamp, 0.105, 0.02, lens, axis, 16);
    headlamps.push(lens);
    const marker = surface(0.82, side * 1.12);
    const maxis = unit([marker.n[0] * 0.5, marker.n[1] * 0.5, marker.n[2] + 0.5]);
    cylAlong(m, M.frame, 0.06, 0.06, along(marker.p, maxis, -0.01), maxis, 10);
    cylAlong(m, M.marker, 0.045, 0.02, along(marker.p, maxis, 0.025), maxis, 10);
  }
  // Car number under the windscreen, on the near-vertical face above the tip.
  const plate = surface(1.18, 0);
  letter(m, M.lettering, number, along(plate.p, plate.n, 0.004), [1, 0, 0], [0, 1, 0], 0.13);

  // Channel through the lower nose: walls from the end of the bogie well to the slot edge, the
  // soffit over the beam, and the bottom plates between the channel and the skirt.
  const lowerRows = [];
  for (const [i, row] of rows.entries()) if (row.ys <= SLOT_TOP + 1e-6) lowerRows.push(i);
  for (const side of [1, -1]) {
    const wall = [];
    for (let j = 0; j + 1 < lowerRows.length; j++) {
      const a = point(rows[lowerRows[j]], K1, side),
        b = point(rows[lowerRows[j + 1]], K1, side);
      wall.push(
        [[side * slot, a[1], zChannel], a, b],
        [[side * slot, a[1], zChannel], b, [side * slot, b[1], zChannel]],
      );
    }
    m.tris(M.frame, oriented(wall, [side * 2, (SKIRT + SLOT_TOP) / 2, (zChannel + tip) / 2]));
    const bottom = [[side * slot, SKIRT, z0]];
    for (let k = 0; k <= K1; k++) bottom.push(point(rows[0], k, side));
    m.face(M.frame, bottom, [0, -1, 0]);
  }
  const iTop = lowerRows.at(-1);
  const soffit = [[slot, SLOT_TOP, zChannel]];
  for (let k = K1; k <= KC; k++) soffit.push(point(rows[iTop], k, 1));
  for (let k = KC - 1; k >= K1; k--) soffit.push(point(rows[iTop], k, -1));
  soffit.push([-slot, SLOT_TOP, zChannel]);
  m.face(M.frame, soffit, [0, -1, 0]);

  // Cab platform over the front truck, from the cab bulkhead to the nose lining, and its riser.
  const deck = [
    [-INNER, HUMP, cabRear],
    [INNER, HUMP, cabRear],
  ];
  for (let k = 0; k <= KC; k++) {
    const p = inner(iHump, k, 1);
    deck.push([Math.min(p[0], INNER), HUMP, Math.max(p[2], z0)]);
  }
  for (let k = KC - 1; k >= 0; k--) {
    const p = inner(iHump, k, -1);
    deck.push([Math.max(p[0], -INNER), HUMP, Math.max(p[2], z0)]);
  }
  m.face(M.floor, deck, [0, 1, 0]);
  m.face(
    M.frame,
    deck.map(([x, , z]) => [x, HUMP - 0.04, z]),
    [0, -1, 0],
  );
  return { headlamps };
}

// --- Car body ------------------------------------------------------------------------------------

/** Lower side outline (z, y) with the doors cut down from its top edge to the floor. */
function notchedTop(zA, zB, y0, y1, doors) {
  const pts = [
    [zA, y0],
    [zB, y0],
    [zB, y1],
  ];
  for (const [d0, d1] of [...doors].sort((a, b) => b[0] - a[0]))
    pts.push([d1, y1], [d1, FLOOR], [d0, FLOOR], [d0, y1]);
  pts.push([zA, y1]);
  return pts;
}

/** Upper side outline (z, y) with the doors cut up from its bottom edge to the door head. */
function notchedBottom(zA, zB, y0, y1, doors) {
  const pts = [[zA, y0]];
  for (const [d0, d1] of [...doors].sort((a, b) => a[0] - b[0]))
    pts.push([d0, y0], [d0, DOOR_TOP], [d1, DOOR_TOP], [d1, y0]);
  pts.push([zB, y0], [zB, y1], [zA, y1]);
  return pts;
}

/** Window outline (rounded, as the Alweg glazing) for a span [z0, z1] and height [y0, y1]. */
const pane = (z0, z1, y0, y1, r = 0.09) =>
  roundedRect((z0 + z1) / 2, (y0 + y1) / 2, z1 - z0, y1 - y0, r, 2);

/** Crest heights of the skirt's flutes. */
function fluteHeights() {
  const count = Math.round((SKIRT_TOP - SKIRT) / FLUTE);
  return Array.from({ length: count }, (_, i) => SKIRT + ((i + 0.5) * (SKIRT_TOP - SKIRT)) / count);
}

/** Skylight panes [z0, z1] along the roof edge between zA and zB, evenly pitched. */
function skylights(zA, zB) {
  const count = Math.round((zB - zA - 0.1) / 0.86);
  const pitch = (zB - zA - 0.1) / count;
  return Array.from({ length: count }, (_, i) => {
    const z = zA + 0.05 + i * pitch;
    return [z + 0.05, z + pitch - 0.05];
  });
}

/**
 * Both sides of the straight body between zA and zB: a fluted aluminium skirt, the lower side in
 * the livery, the flush sill stripe, the aluminium window band with rounded windows and gaskets, sliding
 * double doors (livery below the stripe, aluminium with a window above), door frames and steps.
 */
function sides(m, M, { zA, zB, doors, windows }) {
  for (const s of [1, -1]) {
    const off = [s > 0 ? HW : -HW + WALL, 0, 0];
    m.slab(
      M.alu,
      [
        ...corrugations(SKIRT, SKIRT_TOP, FLUTE, 0.016, 0.3).map(([y, d]) => [
          s * (sideX(y) - 0.016 + d),
          y,
        ]),
        [s * (HW - WALL), SKIRT_TOP],
        [s * (HW - WALL), TUCK],
        [s * (TUCK_X - WALL), SKIRT + 0.03],
      ],
      zB - zA,
      'xy',
      [0, 0, zA],
    );
    m.slab(M.body, notchedTop(zA, zB, SKIRT_TOP, STRIPE[0], doors), WALL, 'zy', off);
    for (const [a, b] of between(zA, zB, doors))
      m.slab(M.stripe, rect(a, b, STRIPE[0], STRIPE[1]), WALL, 'zy', off);
    m.slab(
      M.alu,
      notchedBottom(zA, zB, STRIPE[1], EAVE, doors),
      WALL,
      'zy',
      off,
      windows.map(([z0, z1]) => pane(z0, z1, ...WINDOW)),
    );
    for (const [z0, z1] of windows) {
      const [y0, y1] = WINDOW;
      m.box(
        M.tint,
        [0.012, y1 - y0 - 0.02, z1 - z0 - 0.02],
        [s * (HW - WALL / 2), (y0 + y1) / 2, (z0 + z1) / 2],
      );
      m.path(
        M.dark,
        pane(z0, z1, y0, y1).map(([z, y]) => [s * (HW + 0.003), y, z]),
        0.014,
        4,
        true,
      );
    }
    for (const [d0, d1] of doors) {
      const mid = (d0 + d1) / 2;
      for (const [a, b] of [
        [d0, mid],
        [mid, d1],
      ]) {
        const x = s * (HW - 0.021),
          w = b - a - 0.012,
          zc = (a + b) / 2;
        m.box(
          M.body,
          [0.03, STRIPE[0] - FLOOR - 0.012, w],
          [x, (FLOOR + 0.012 + STRIPE[0]) / 2, zc],
        );
        m.box(M.stripe, [0.03, STRIPE[1] - STRIPE[0], w], [x, (STRIPE[0] + STRIPE[1]) / 2, zc]);
        const win = pane(a + 0.09, b - 0.09, 1.64, 2.46, 0.07);
        m.slab(
          M.alu,
          rect(a + 0.006, b - 0.006, STRIPE[1], DOOR_TOP - 0.008),
          0.03,
          'zy',
          [s > 0 ? HW - 0.006 : -HW + 0.036, 0, 0],
          [win],
        );
        m.box(M.tint, [0.01, 0.8, b - a - 0.2], [x, 2.05, zc]);
        m.path(
          M.dark,
          win.map(([z, y]) => [s * (HW - 0.002), y, z]),
          0.011,
          4,
          true,
        );
      }
      // Leaf seam, frame round the opening, door track over it and the threshold plate.
      m.box(
        M.dark,
        [0.034, DOOR_TOP - FLOOR, 0.016],
        [s * (HW - 0.02), (FLOOR + DOOR_TOP) / 2, mid],
      );
      m.path(
        M.dark,
        [
          [s * (HW + 0.002), FLOOR, d0],
          [s * (HW + 0.002), DOOR_TOP, d0],
          [s * (HW + 0.002), DOOR_TOP, d1],
          [s * (HW + 0.002), FLOOR, d1],
        ],
        0.014,
        4,
      );
      m.span(M.steel, [s * (HW - 0.22), FLOOR - 0.025, d0], [s * (HW - 0.004), FLOOR + 0.004, d1]);
    }
  }
  // Roof shell between the side walls: the crown and the eaves run the whole length, and a row of
  // curved skylights fills the shoulder between them.
  const outer = halfProfile().slice(2);
  const innerRoof = halfProfile(WALL).slice(2);
  const [low, high] = SKYLIGHT;
  const strip = (a, b, s) => {
    const mirror = ([x, y]) => [s * x, y];
    return [...outer.slice(a, b + 1), ...innerRoof.slice(a, b + 1).reverse()].map(mirror);
  };
  const crown = outer.slice(high),
    crownIn = innerRoof.slice(high);
  const across = (half) => [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  m.slab(M.alu, [...across(crown), ...across(crownIn).reverse()], zB - zA, 'xy', [0, 0, zA]);
  const panes = skylights(zA, zB);
  for (const s of [1, -1]) {
    m.slab(M.alu, strip(0, low, s), zB - zA, 'xy', [0, 0, zA]);
    for (const [a, b] of between(zA, zB, panes))
      m.slab(M.alu, strip(low, high, s), b - a, 'xy', [0, 0, a]);
    const glass = outer.slice(low, high + 1).map(([x, y]) => [s * (x - 0.012), y - 0.012]);
    for (const [a, b] of panes) {
      for (let i = 0; i + 1 < glass.length; i++)
        m.face(
          M.tint,
          [
            [...glass[i], a],
            [...glass[i], b],
            [...glass[i + 1], b],
            [...glass[i + 1], a],
          ],
          [s, 1, 0],
        );
      for (const i of [low, high])
        m.box(M.dark, [0.03, 0.03, b - a], [s * outer[i][0], outer[i][1], (a + b) / 2]);
    }
  }
}

/**
 * Underbody between zA and zB: bottom plates from the channel (or, over a bogie well, from the
 * truck's side frames) to the skirt, channel walls and roof outside the wells, and bulkheads
 * closing the under-floor space at each well end.
 */
function underbody(m, M, { zA, zB, wells, slotAt }) {
  const zones = between(zA, zB, wells);
  for (const s of [1, -1]) {
    for (const [a, b] of zones) {
      const slot = slotAt((a + b) / 2);
      m.span(M.frame, [s * slot, SKIRT, a], [s * (TUCK_X - 0.01), SKIRT + 0.03, b]);
      m.span(M.frame, [s * slot, SKIRT + 0.03, a], [s * (slot + WALL), SLOT_TOP, b]);
    }
    for (const [a, b] of wells) {
      const w0 = Math.max(a, zA),
        w1 = Math.min(b, zB);
      if (w1 > w0) m.span(M.frame, [s * 1.18, SKIRT, w0], [s * (TUCK_X - 0.01), SKIRT + 0.03, w1]);
    }
  }
  for (const [a, b] of zones) {
    const slot = slotAt((a + b) / 2);
    m.span(M.frame, [-(slot + WALL), SLOT_TOP, a], [slot + WALL, SLOT_TOP + WALL, b]);
  }
  for (const [a, b] of wells)
    for (const z of [a, b]) {
      if (z <= zA + 1e-6 || z >= zB - 1e-6) continue;
      const slot = slotAt(z + (z === a ? -0.1 : 0.1));
      m.slab(
        M.frame,
        [
          [slot, SKIRT + 0.03],
          [TUCK_X - 0.05, SKIRT + 0.03],
          [INNER, TUCK],
          [INNER, FLOOR - 0.06],
          [-INNER, FLOOR - 0.06],
          [-INNER, TUCK],
          [-(TUCK_X - 0.05), SKIRT + 0.03],
          [-slot, SKIRT + 0.03],
          [-slot, SLOT_TOP],
          [slot, SLOT_TOP],
        ],
        0.03,
        'xy',
        [0, 0, z - 0.015],
      );
    }
}

/**
 * Articulated end at body end z (dir +1 front, -1 rear): aluminium end wall round the gangway
 * passage, the dark flexible bellows out to the coupling face with two pleats, the bridge plate.
 */
function articulatedEnd(m, M, dir, end, face, slot) {
  const passage = rect(-0.55, 0.55, FLOOR, 2.55);
  m.slab(M.alu, endSection(0, slot), 0.05, 'xy', [0, 0, dir > 0 ? end - 0.05 : -end], [passage]);
  // Coupled, the two cars' bellows meet: a dark band round the whole section outside, and a
  // gangway tunnel round the passage inside.
  const depth = face - end;
  const z0 = dir > 0 ? end : -face;
  m.slab(M.dark, endSection(0.05, slot), depth, 'xy', [0, 0, z0], [endSection(0.2, slot)]);
  m.slab(M.dark, rect(-0.75, 0.75, FLOOR - 0.12, 2.75), depth, 'xy', [0, 0, z0], [passage]);
  for (const t of [0.3, 0.68]) {
    const z = dir * (end + depth * t);
    m.slab(
      M.dark,
      endSection(0.03, slot),
      0.035,
      'xy',
      [0, 0, z - 0.0175],
      [endSection(0.08, slot)],
    );
  }
  m.span(
    M.steel,
    [-0.5, FLOOR - 0.02, Math.min(dir * end, dir * face)],
    [0.5, FLOOR + 0.004, Math.max(dir * end, dir * face)],
  );
}

// --- Saloon furniture ----------------------------------------------------------------------------

/** Transverse double seat between x0 (aisle) and x1 (wall), facing `facing` (+1 toward +Z). */
function pairSeat(f, X, x0, x1, z, facing) {
  const w = Math.abs(x1 - x0),
    xc = (x0 + x1) / 2;
  f.box(X.seatFrame, [w - 0.16, 0.36, 0.08], [xc, FLOOR + 0.2, z]);
  f.box(X.seat, [w, 0.12, 0.46], [xc, FLOOR + 0.44, z + facing * 0.02]);
  f.box(X.seat, [w, 0.66, 0.1], [xc, FLOOR + 0.8, z - facing * 0.23], [-facing * 0.12, 0, 0]);
  f.box(X.seatFrame, [0.04, 0.05, 0.38], [x0, FLOOR + 0.66, z]);
  f.box(X.seatFrame, [0.05, 0.1, 0.05], [x0, FLOOR + 1.18, z - facing * 0.27]);
}

/** Back-to-back longitudinal benches on a wheel-housing hump centred at zc, facing the sides. */
function humpBenches(f, X, zc) {
  const len = 2 * HUMP_HALF - 0.16;
  for (const s of [1, -1]) {
    f.box(X.seat, [0.44, 0.12, len], [s * 0.33, HUMP + 0.14, zc]);
    f.box(X.seat, [0.09, 0.56, len], [s * 0.07, HUMP + 0.5, zc], [0, 0, s * 0.1]);
  }
  for (const d of [1, -1])
    f.box(X.seatFrame, [1.04, 0.05, 0.05], [0, HUMP + 0.42, zc + d * (len / 2 + 0.03)]);
}

/** Saloon lining, ceiling, light strips, grab rails and poles between zA and zB. */
function saloonShell(f, X, { zA, zB, shellFrom, shellTo, doors, humps, railEnd }) {
  for (const s of [1, -1]) {
    for (const [a, b] of between(zA, zB, doors))
      f.span(X.lining, [s * (INNER - 0.015), FLOOR, a], [s * INNER, WINDOW[0], b]);
    // Inner door panels below the door windows.
    for (const [d0, d1] of doors)
      f.span(
        X.lining,
        [s * (HW - 0.045), FLOOR + 0.01, d0 + 0.01],
        [s * (HW - 0.037), 1.6, d1 - 0.01],
      );
  }
  // Flat ceiling, and between the skylights the ribs that close the cove out to the roof.
  f.span(X.lining, [-1.05, CEILING, zA], [1.05, CEILING + 0.02, zB]);
  const roofIn = halfProfile(WALL).slice(2);
  const [low, high] = SKYLIGHT;
  for (const s of [1, -1]) {
    for (const [a, b] of between(zA, zB, skylights(shellFrom, shellTo)))
      f.slab(
        X.lining,
        [
          [s * INNER, EAVE - 0.02],
          ...roofIn.slice(low, high + 1).map(([x, y]) => [s * x, y]),
          [s * 1.05, CEILING + 0.02],
          [s * 1.05, CEILING],
        ],
        b - a,
        'xy',
        [0, 0, a],
      );
    f.face(
      X.lining,
      [
        [s * 1.05, CEILING + 0.02, zA],
        [s * 1.05, CEILING + 0.02, zB],
        [s * roofIn[high][0], roofIn[high][1], zB],
        [s * roofIn[high][0], roofIn[high][1], zA],
      ],
      [0, -1, 0],
    );
  }
  for (const s of [1, -1]) {
    f.span(X.light, [s * 0.62, CEILING - 0.025, zA + 0.15], [s * 0.82, CEILING - 0.005, zB - 0.15]);
    f.rod(X.steel, [s * 0.5, 2.8, zA + 0.1], [s * 0.5, 2.8, railEnd - 0.1], 0.016, 6);
    for (let z = zA + 0.4; z < railEnd - 0.2; z += 1.3)
      f.rod(X.steel, [s * 0.5, 2.8, z], [s * 0.5, CEILING, z], 0.01, 4);
  }
  // Poles at the hump corners and beside each door.
  for (const zc of humps)
    for (const s of [1, -1])
      for (const d of [1, -1])
        f.rod(
          X.steel,
          [s * 0.5, HUMP, zc + d * HUMP_HALF],
          [s * 0.5, CEILING, zc + d * HUMP_HALF],
          0.02,
          8,
        );
  for (const [d0, d1] of doors)
    for (const s of [1, -1])
      for (const z of [d0 - 0.06, d1 + 0.06])
        if (z > zA + 0.05 && z < railEnd - 0.05)
          f.rod(
            X.steel,
            [s * (INNER - 0.06), FLOOR + 0.75, z],
            [s * (INNER - 0.06), 2.3, z],
            0.016,
            6,
          );
}

// --- Builders ------------------------------------------------------------------------------------

function alweg(recipe, cab) {
  const X = monorailMaterials(recipe);
  const root = group(cab ? 'alweg-monorail-cab' : 'alweg-monorail-car');
  const body = group('body');
  root.add(body);
  const detail = group('close-detail');
  root.add(detail);
  const m = new Mesher();
  const f = new Mesher();
  const face = recipe.couplerLength / 2;
  const end = face - 0.2;
  const tc = recipe.truckCenters / 2;
  const r = recipe.wheelRadius;
  const number = recipe.number ?? (cab ? '101' : '102');
  const z0 = cab ? recipe.noseStart : end;
  const cabRear = 1.9;
  const wells = [
    [-tc - WELL_HALF, -tc + WELL_HALF],
    [tc - WELL_HALF, tc + WELL_HALF],
  ];
  // The cab's overhangs beyond its trucks swing furthest off the beam on curves: widen there.
  const slotAt = (z) => (cab && Math.abs(z) > tc + WELL_HALF - 1e-6 ? FLARE : SLOT);
  root.add(
    monorailTruck(
      X,
      'truck-front',
      tc,
      [
        ['axle-1', AXLE_DZ],
        ['axle-2', -AXLE_DZ],
      ],
      r,
    ),
  );
  root.add(
    monorailTruck(
      X,
      'truck-rear',
      -tc,
      [
        ['axle-3', AXLE_DZ],
        ['axle-4', -AXLE_DZ],
      ],
      r,
    ),
  );

  // Side layout: two double doors a side (one over the rear truck), windows between.
  const doors = cab
    ? [
        [-tc - 0.65, -tc + 0.65],
        [0.4, 1.7],
      ]
    : [
        [-tc - 0.65, -tc + 0.65],
        [tc - 0.65, tc + 0.65],
      ];
  const windows = cab
    ? [
        [-end + 0.15, -tc - 0.8],
        [-tc + 0.8, -0.98],
        [-0.86, 0.26],
        [1.85, z0 - 0.2],
      ]
    : [
        [-(end - 0.14), -(tc + 0.8)],
        [-1.7, -0.06],
        [0.06, 1.7],
        [tc + 0.8, end - 0.14],
      ];
  sides(m, X, { zA: -end, zB: z0, doors, windows });
  underbody(m, X, { zA: -end, zB: z0, wells, slotAt });
  // The number near the right-hand end of each side as seen from beside the car.
  for (const s of [1, -1])
    sideText(
      m,
      X.lettering,
      number,
      s,
      s * (HW + 0.003),
      0.785,
      Math.min(-s * (end - 0.75), z0 - 0.6),
      0.2,
    );

  // Floor (open over the humps), wheel-housing humps, roof ventilators.
  const humps = cab ? [-tc] : [-tc, tc];
  const floorEnd = cab ? cabRear : end - 0.05;
  const humpSpans = humps.map((z) => [z - HUMP_HALF, z + HUMP_HALF]);
  for (const [a, b] of between(-end + 0.05, floorEnd, humpSpans))
    m.span(X.floor, [-INNER, FLOOR - 0.06, a], [INNER, FLOOR, b]);
  for (const [a, b] of humpSpans) {
    for (const s of [1, -1]) m.span(X.floor, [s * 0.5, FLOOR - 0.06, a], [s * INNER, FLOOR, b]);
    m.span(X.floor, [-0.5, FLOOR - 0.06, a], [0.5, HUMP, b]);
  }
  for (const z of cab ? [-2.2] : [-1.6, 1.6]) {
    m.box(X.alu, [0.7, 0.05, 1.1], [0, ROOF + 0.01, z]);
    for (let k = -4; k <= 4; k++)
      m.box(X.dark, [0.6, 0.012, 0.04], [0, ROOF + 0.037, z + k * 0.11]);
  }

  // Ends: the articulated end(s) and, on the cab, the nose.
  articulatedEnd(m, X, -1, end, face, slotAt(-end));
  let headlamps = [];
  if (cab) {
    const nose = buildNose(m, f, X, {
      z0,
      tip: face,
      slot: FLARE,
      zChannel: tc + WELL_HALF,
      cabRear,
      number,
    });
    headlamps = nose.headlamps;
    m.span(X.floor, [-INNER, FLOOR, cabRear], [INNER, HUMP, cabRear + 0.03]);
  } else articulatedEnd(m, X, 1, end, face, slotAt(end));
  m.emit(body);

  // Saloon furniture under close-detail.
  const saloonEnd = cab ? z0 : end - 0.05;
  saloonShell(f, X, {
    zA: -end + 0.05,
    zB: saloonEnd,
    shellFrom: -end,
    shellTo: z0,
    doors,
    humps,
    railEnd: cab ? cabRear : saloonEnd,
  });
  for (const zc of humps) humpBenches(f, X, zc);
  const bay = cab ? -0.95 : 0;
  for (const s of [1, -1]) {
    pairSeat(f, X, s * 0.52, s * 1.45, bay - 0.7, 1);
    pairSeat(f, X, s * 0.52, s * 1.45, bay + 0.7, -1);
    for (const d of [1, -1]) {
      const z = bay + d * 0.95;
      if (humps.some((zc) => Math.abs(z - zc) < HUMP_HALF + 0.1)) continue;
      f.rod(X.steel, [s * 0.47, FLOOR, z], [s * 0.47, CEILING, z], 0.02, 8);
    }
  }
  // End wall linings round the gangway passage.
  const endLining = [
    [-INNER, FLOOR],
    [-0.55, FLOOR],
    [-0.55, 2.55],
    [0.55, 2.55],
    [0.55, FLOOR],
    [INNER, FLOOR],
    [INNER, EAVE - 0.02],
    [1.05, CEILING],
    [-1.05, CEILING],
    [-INNER, EAVE - 0.02],
  ];
  for (const zEnd of cab ? [-end] : [-end, end])
    f.slab(X.lining, endLining, 0.015, 'xy', [0, 0, zEnd > 0 ? zEnd - 0.065 : zEnd + 0.05]);

  const info = { model: root, headlamps };
  const eyeY = FLOOR + 1.2;
  const seats = [
    { id: 'left-1', role: 'passenger', position: [1.15, eyeY, bay - 0.78] },
    { id: 'right-1', role: 'passenger', position: [-1.15, eyeY, bay - 0.78] },
    { id: 'left-2', role: 'passenger', position: [1.15, eyeY, bay + 0.78] },
    { id: 'right-2', role: 'passenger', position: [-1.15, eyeY, bay + 0.78] },
  ];
  humps.forEach((zc, i) => {
    for (const [side, x] of [
      ['left', 0.36],
      ['right', -0.36],
    ])
      seats.push({
        id: `hump-${side}-${i + 1}`,
        role: 'passenger',
        position: [x, HUMP + 0.96, zc],
      });
  });
  const entries = [];
  for (const [d0, d1] of [...doors].sort((a, b) => b[0] - a[0]))
    for (const s of [1, -1]) entries.push([s * 1.95, FLOOR, (d0 + d1) / 2]);

  if (cab) {
    const eye = recipe.driverEye;
    cabFittings(root, detail, f, X, { eye, cabRear, z0 });
    info.driverEye = eye;
    seats.unshift({ id: 'driver', role: 'driver', position: eye });
    info.interior = {
      nodes: ['close-detail', 'throttle-handle', 'brake-handle'],
      bindings: [
        {
          node: 'throttle-handle',
          source: 'throttle',
          property: 'rotation',
          axis: 'x',
          scale: 0.5,
          min: -0.5,
          max: 0.5,
          responseSeconds: 0.2,
        },
        {
          node: 'brake-handle',
          source: 'brake',
          property: 'rotation',
          axis: 'y',
          scale: -0.7,
          responseSeconds: 0.3,
        },
      ],
    };
  } else info.interior = { nodes: ['close-detail'], bindings: [] };
  f.emit(detail);
  info.mount = { seats, entries, exits: entries.map((p) => [...p]) };
  return info;
}

/**
 * The cab: bulkhead with a glazed upper half and a doorway behind the platform, the driver's seat
 * on the centreline, a low desk in the nose under the windscreen with gauges, indicator buttons
 * and the live master controller (`throttle-handle`, about X) and brake valve (`brake-handle`,
 * about Y), and a floor mat.
 */
function cabFittings(root, detail, f, X, { eye, cabRear, z0 }) {
  const door = [0.55, 1.2];
  for (const [a, b] of [
    [-INNER, door[0]],
    [door[1], INNER],
  ]) {
    f.span(X.lining, [a, FLOOR, cabRear - 0.04], [b, 1.62, cabRear]);
    f.span(X.glass, [a, 1.62, cabRear - 0.025], [b, CEILING - 0.04, cabRear - 0.015]);
  }
  f.span(X.lining, [door[0], 2.6, cabRear - 0.04], [door[1], CEILING, cabRear]);
  for (const x of [-INNER + 0.02, door[0], door[1], INNER - 0.02])
    f.span(X.dark, [x - 0.025, FLOOR, cabRear - 0.05], [x + 0.025, CEILING, cabRear + 0.01]);
  f.span(X.dark, [-INNER, 1.6, cabRear - 0.05], [door[0], 1.64, cabRear + 0.01]);
  f.span(X.dark, [door[1], 1.6, cabRear - 0.05], [INNER, 1.64, cabRear + 0.01]);
  f.span(X.dark, [-1.1, HUMP, cabRear + 0.1], [1.1, HUMP + 0.012, z0 + 0.9]);
  // Cover strips where the side linings meet the nose lining.
  for (const s of [1, -1])
    f.span(
      X.lining,
      [s * (INNER - 0.03), HUMP, z0 - 0.04],
      [s * (INNER + 0.005), WINDOW[0], z0 + 0.04],
    );

  const d = detailKit(detail, 'cab-detail');
  const panel = panelTools(d);
  const zs = eye[2] - 0.05;
  d.add(new T.CylinderGeometry(0.06, 0.1, 0.32, 10), d.metal, [eye[0], HUMP + 0.16, zs]);
  d.box([0.5, 0.1, 0.48], [eye[0], HUMP + 0.37, zs], X.seat);
  const back = d.box([0.48, 0.6, 0.1], [eye[0], HUMP + 0.76, zs - 0.27], X.seat);
  back.rotation.x = -0.12;
  d.box([0.3, 0.15, 0.08], [eye[0], HUMP + 1.14, zs - 0.31], X.seat);
  for (const s of [1, -1]) d.box([0.06, 0.05, 0.34], [eye[0] + s * 0.28, HUMP + 0.58, zs], d.dark);
  // Low console in the nose, its sloped desk and the instrument hood under the windscreen.
  // Bring the grips back to a seated reach. Keep the seat and eye datum fixed.
  const deskZ = eye[2] + 0.695;
  const base = HUMP + 0.105;
  d.box([1.0, 0.625, 0.36], [0, HUMP + 0.3125, deskZ + 0.04]);
  const top = d.box([1.1, 0.04, 0.46], [0, base + 0.55, deskZ], d.dark);
  // Both levers are mounted in the sloping desktop.
  top.rotation.x = -0.2;
  const onDesk = (x, z, lift) => [x, base + 0.55 + z * Math.tan(0.2) + lift, deskZ + z];
  for (const x of [-0.3, 0.3]) {
    d.box([0.144, 0.018, 0.246], onDesk(x, -0.079, 0.028), d.metal).rotation.x = -0.2;
    d.box([0.042, 0.007, 0.19], onDesk(x, -0.079, 0.04), d.dark).rotation.x = -0.2;
    for (let i = -3; i <= 3; i++)
      d.box([0.021, 0.004, 0.005], onDesk(x + 0.047, -0.079 + i * 0.028, 0.04), d.dark).rotation.x =
        -0.2;
  }
  for (let i = -2; i <= 2; i++) {
    d.add(
      new T.CylinderGeometry(0.021, 0.021, 0.016, 10),
      d.metal,
      onDesk(i * 0.064, 0, 0.028),
    ).rotation.x = -0.2;
    d.add(
      new T.CylinderGeometry(0.014, 0.014, 0.021, 10),
      i === 2 ? d.amber : d.dark,
      onDesk(i * 0.064, 0, 0.04),
    ).rotation.x = -0.2;
  }
  d.box([0.65, 0.018, 0.113], [0, base + 0.721, deskZ + 0.202], d.dark);
  d.box([0.62, 0.12, 0.06], [0, base + 0.66, deskZ + 0.22], d.dark);
  panel.gauge(-0.15, base + 0.66, deskZ + 0.185, 0.045);
  panel.gauge(0.15, base + 0.66, deskZ + 0.185, 0.045);
  panel.buttons(0, base + 0.635, deskZ + 0.185, 4, 0.04);
  d.text('POWER', [0.3, base + 0.6, deskZ + 0.06], 0.02, Math.PI);
  d.text('BRAKE', [-0.3, base + 0.6, deskZ + 0.06], 0.02, Math.PI);
  // A return along the driver's left hand: door buttons in lit red rings, two amber switches, and
  // at the corner a grey annunciator box with its row of lamps.
  const sideX0 = 0.7;
  d.box([0.32, 0.56, 0.62], [sideX0, HUMP + 0.28, deskZ - 0.3], d.dark);
  const sideTop = HUMP + 0.56;
  for (let i = 0; i < 6; i++) {
    const at = [sideX0 - 0.06 + (i % 2) * 0.12, sideTop, deskZ - 0.24 - Math.floor(i / 2) * 0.11];
    d.add(new T.CylinderGeometry(0.03, 0.03, 0.02, 10), d.metal, [at[0], at[1] + 0.01, at[2]]);
    d.add(new T.CylinderGeometry(0.02, 0.02, 0.03, 10), i < 4 ? d.red : d.dark, [
      at[0],
      at[1] + 0.018,
      at[2],
    ]);
  }
  for (const x of [-0.05, 0.05])
    d.box([0.06, 0.014, 0.035], [sideX0 + x, sideTop + 0.007, deskZ - 0.56], d.amber);
  const boxAt = [sideX0 + 0.02, sideTop + 0.09, deskZ - 0.06];
  d.box([0.26, 0.18, 0.1], boxAt, d.metal);
  for (const [i, color] of [d.red, d.amber, d.amber, d.red].entries())
    d.add(new T.CylinderGeometry(0.017, 0.017, 0.02, 10).rotateX(Math.PI / 2), color, [
      boxAt[0] + 0.084 - i * 0.056,
      boxAt[1] + 0.035,
      boxAt[2] - 0.055,
    ]);
  for (let i = 0; i < 3; i++)
    d.add(new T.CylinderGeometry(0.017, 0.017, 0.02, 10).rotateX(Math.PI / 2), d.red, [
      boxAt[0] + 0.07 - i * 0.07,
      boxAt[1] - 0.04,
      boxAt[2] - 0.055,
    ]);
  // End cheeks carry grab rails clear of the two working levers.
  for (const side of [-1, 1]) {
    const edge = side * 0.516;
    const rail = (z, h) => onDesk(edge, z, h);
    d.path(
      [rail(-0.163, 0.016), rail(-0.147, 0.092), rail(0.132, 0.092), rail(0.149, 0.016)],
      0.012,
      d.metal,
    );
  }
  d.finish();
  const handle = (name, at, build) => {
    const node = group(name, at);
    root.add(node);
    const k = detailKit(node, `${name.replace('-handle', '')}-lever`);
    build(k);
    k.finish();
  };
  handle('throttle-handle', [0.3, base + 0.565, deskZ - 0.08], (k) => {
    k.rod([0, 0, 0], [0, 0.15, 0], 0.014);
    k.box([0.1, 0.04, 0.045], [0, 0.16, 0], k.dark);
  });
  handle('brake-handle', [-0.3, base + 0.565, deskZ - 0.08], (k) => {
    k.rod([0, 0, 0], [0, 0.08, 0], 0.016);
    k.box([0.04, 0.03, 0.2], [0, 0.09, -0.08], k.dark);
    k.box([0.05, 0.05, 0.05], [0, 0.1, -0.18], k.red);
  });
}

/** End car with the streamlined nose at +Z and the driver's cab. */
export function alwegCab(recipe) {
  return alweg(recipe, true);
}

/** Intermediate car, articulated at both ends. */
export function alwegCar(recipe) {
  return alweg(recipe, false);
}
