/**
 * Westfalenstadion (Signal Iduna Park), Dortmund: the four steep stands built from 1971 to 1974 and raised,
 * closed at the corners and roofed over until 2003. A concrete shell with stair towers and open galleries at the
 * corners carries one continuous light metal roof, hung by four grey trusses from eight yellow pylons that stand
 * outside the walls. The south stand is a single terrace, the Yellow Wall; the other three have two tiers.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs east toward the Rote Erde ground, +Z south
 * toward the single-tier south stand. Y = 0 is the terrace along the west and south sides; the pitch lies at -2.4 m, the
 * plaza in the north at +4 m and the ground in the east at +5 m, so every outer wall runs down past the pitch.
 * Plan from OpenStreetMap; heights and the pylons' geometry triangulated from two aerial photographs with the
 * mapped outline as control; ground from North Rhine-Westphalia's 1 m terrain model (reference-observations.json).
 *
 * Side frames: `SIDE.E.F.P(u, y, d)` runs along the eave, d outward (negative = inward under the roof). One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6 },
  steel: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  ground: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const CONCRETE = rgb('b9b5aa'),
  CONCRETE_B = rgb('aba79c'),
  CONCRETE_D = rgb('8e8b83'),
  SHADE = rgb('4a4947'),
  VOID = rgb('2c2d2e'),
  GRILLE = rgb('4b4e51'),
  STAIR = rgb('9d9c96'),
  PANE = rgb('39444a'),
  SKIRT = rgb('d3d5d6'),
  SKIRT_B = rgb('c5c8ca'),
  MULLION = rgb('dfe1e2'),
  EAVE = rgb('8b8f92'),
  SHEET = rgb('d9dbdb'),
  SHEET_B = rgb('cbcecf'),
  SHEET_S = rgb('bdc1c4'),
  JOINT = rgb('2d2f31'),
  SOLAR = rgb('333c4a'),
  SOLAR_E = rgb('5f676e'),
  LETTER = rgb('e9ebeb'),
  SIGN = rgb('33424f'),
  UNDER = rgb('55585a'),
  TRUSS = rgb('6d7073'),
  YELLOW = rgb('f2d50c'),
  YELLOW_B = rgb('e3c60a'),
  SEAT_K = rgb('2f3236'),
  SEAT_G = rgb('6b6f72'),
  SEAT_G2 = rgb('63676a'),
  SEAT_Y = rgb('e0c21c'),
  AISLE = rgb('8f908c'),
  WALL_IN = rgb('46494b'),
  BANNER = rgb('24272a'),
  GRASS = rgb('3f7f2c'),
  GRASS_B = rgb('4d9035'),
  LINE = rgb('f4f5f0'),
  APRON = rgb('6f7566'),
  TAR = rgb('45423f'),
  BENCH = rgb('a39c90'),
  PAVING = rgb('8d8b86');

const pick = (detail, ...v) => v[detail];
const lerp = (a, b, t) => a + (b - a) * t;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------------------------------------------------------------- plan
/** Walls run below the pitch, so the ring is closed beneath. */
const DEEP = -3.4;
const FLOOR = -2.4;
const EAVE_Y = 41.5,
  SKIRT_Y = 33.8,
  GLASS_Y = 38,
  RIM_Y = 29.8;
/** The roof opening, the front of the seats and, for each side, its eave, frame and the depth of the roof. */
const OPEN = { x0: -37.2, x1: 37.2, z0: -59.5, z1: 60.5 };
const FRONT = { x0: -40.8, x1: 40.8, z0: -59, z1: 59.6 };
const SIDE = {
  E: { F: facade([97.2, 0], [0, -1]), deep: 60, truss: 38.5, strut: 14.8, at: [66.6, -68.5], ground: 5 },
  W: { F: facade([-96.2, 0], [0, 1]), deep: 59, truss: 38.5, strut: 14.8, at: [68.1, -66.6], ground: -0.2 },
  N: { F: facade([0, -116.6], [-1, 0]), deep: 57.1, truss: 42.8, strut: 15.3, at: [55.2, -57.3], ground: 4 },
  S: { F: facade([0, 122.9], [1, 0]), deep: 62.4, truss: 42.8, strut: 15.3, at: [58.5, -57.4], ground: -0.6 },
};
/** The mapped eave at the four rounded corners, walked east side, south-east, south, … clockwise from above. */
const CORNER = {
  SE: [[97.2, 91.9], [93.8, 102.8], [87, 112.5], [77.5, 119.4], [65.8, 122.9]],
  SW: [[-65.1, 122.9], [-76, 119.2], [-85.3, 112.5], [-92.6, 102.1], [-96.2, 91.9]],
  NW: [[-96.2, -84], [-92, -96.5], [-85.6, -105], [-75.9, -112.5], [-64.3, -116.6]],
  NE: [[64.7, -116.6], [77.6, -111.6], [85.7, -105.4], [91.7, -97.4], [97.2, -85]],
};
const ORDER = ['SE', 'SW', 'NW', 'NE'];
const AFTER = { SE: 'S', SW: 'W', NW: 'N', NE: 'E' };
const roofY = (side, inward) => EAVE_Y - ((EAVE_Y - RIM_Y) * inward) / SIDE[side].deep;
/** A point on (or `lift` above) the roof of a side, `inward` metres from the eave. */
const onRoof = (side, u, inward, lift = 0) => SIDE[side].F.P(u, roofY(side, inward) + lift, -inward);

/**
 * Stations round the stadium, each with its point on the eave, on the roof opening and on the front of the
 * seats; `south` weighs the south stand's profile, `block` numbers the seat blocks of a side.
 */
function stations({ corner, sides, aisle = 0 }) {
  const out = [];
  const cut = 4.5;
  for (const [c, name] of ORDER.entries()) {
    const points = CORNER[name],
      sx = name[1] === 'E' ? 1 : -1,
      sz = name[0] === 'S' ? 1 : -1;
    const inner = [sx > 0 ? OPEN.x1 : OPEN.x0, sz > 0 ? OPEN.z1 : OPEN.z0],
      seat = [sx > 0 ? FRONT.x1 : FRONT.x0, sz > 0 ? FRONT.z1 : FRONT.z0];
    const fromX = name === 'SE' || name === 'NW'; // this corner starts on the east or west side
    const n = corner;
    for (let i = 0; i <= n; i++) {
      const k = (i / n) * (points.length - 1),
        a = Math.min(points.length - 2, Math.floor(k)),
        p = [0, 1].map((j) => lerp(points[a][j], points[a + 1][j], k - a));
      const t = i / n,
        alongX = fromX ? t : 1 - t; // 0 on the x side, 1 on the z side
      const front = [seat[0] - sx * cut * alongX, seat[1] - sz * cut * (1 - alongX)];
      const south = name === 'SE' ? t : name === 'SW' ? 1 - t : 0;
      out.push({ eave: p, open: inner, front, south, side: null, block: i });
    }
    const side = AFTER[name],
      next = CORNER[ORDER[(c + 1) % 4]][0],
      last = out.at(-1);
    const count = side === 'E' || side === 'W' ? sides[0] : sides[1];
    out.at(-1).side = side;
    out.at(-1).block = 0;
    out.at(-1).wide = true;
    const following = ORDER[(c + 1) % 4],
      nx = following[1] === 'E' ? 1 : -1,
      nz = following[0] === 'S' ? 1 : -1;
    const end = {
      eave: next,
      open: [nx > 0 ? OPEN.x1 : OPEN.x0, nz > 0 ? OPEN.z1 : OPEN.z0],
      front:
        side === 'E' || side === 'W'
          ? [nx > 0 ? FRONT.x1 : FRONT.x0, (nz > 0 ? FRONT.z1 : FRONT.z0) - nz * cut]
          : [(nx > 0 ? FRONT.x1 : FRONT.x0) - nx * cut, nz > 0 ? FRONT.z1 : FRONT.z0],
    };
    const mix = (t) => ({
      eave: [0, 1].map((j) => lerp(last.eave[j], end.eave[j], t)),
      open: [0, 1].map((j) => lerp(last.open[j], end.open[j], t)),
      front: [0, 1].map((j) => lerp(last.front[j], end.front[j], t)),
      south: last.south,
      side,
    });
    for (let i = 1; i < count; i++) {
      out.push({ ...mix(i / count), block: aisle ? -1 : i });
      if (aisle) out.push({ ...mix((i + aisle / 14) / count), block: i });
    }
  }
  return out;
}
/** Faces between two closed rings: outward when `a` lies below `b`, upward when `a` lies outside `b`. */
const band = (out, slot, a, b, color) => {
  for (let i = 0; i < a.length; i++) {
    const k = (i + 1) % a.length,
      c = typeof color === 'function' ? color(i) : color;
    tri(out, slot, a[k], a[i], b[i], c);
    tri(out, slot, a[k], b[i], b[k], c);
  }
};
const mix = (p, q, t, y) => [lerp(p[0], q[0], t), y, lerp(p[1], q[1], t)];
/** A square (or three-sided) bar, closed at its ends when `ends` is set. */
const stick = (out, slot, a, b, w, h, color, sides = 4, ends = false) => {
  const t = b.map((v, i) => v - a[i]),
    l = Math.hypot(...t),
    flat = Math.hypot(t[0], t[2]);
  const across = flat > 0.1 * l ? [-t[2] / flat, 0, t[0] / flat] : [1, 0, 0];
  const up = [
    (t[1] * across[2] - t[2] * across[1]) / l,
    (t[2] * across[0] - t[0] * across[2]) / l,
    (t[0] * across[1] - t[1] * across[0]) / l,
  ];
  const section =
    sides === 3
      ? [
          [-w / 2, -h / 2],
          [w / 2, -h / 2],
          [0, h / 2],
        ]
      : [
          [-w / 2, -h / 2],
          [w / 2, -h / 2],
          [w / 2, h / 2],
          [-w / 2, h / 2],
        ];
  const at = (p, i) => p.map((q, k) => q + across[k] * section[i][0] + up[k] * section[i][1]);
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    quad4(out, slot, at(a, i), at(a, k), at(b, k), at(b, i), color);
  }
  if (ends) {
    const ring = range(sides);
    fan(out, slot, ring.map((i) => at(b, i)), color);
    fan(out, slot, ring.map((i) => at(a, sides - 1 - i)), color);
  }
};

/** A prism over a ring [[x, z]…] whose last point sees all the others. */
function prism(out, slot, ring, y0, y1, color, { bottom = false } = {}) {
  const area = ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  // Counterclockwise from above (z runs down the map), the last point still last.
  const r = area > 0 ? [...ring.slice(0, -1).reverse(), ring.at(-1)] : ring;
  const eye = r.at(-1);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    if (i + 2 < r.length) {
      tri(out, slot, [eye[0], y1, eye[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], color);
      if (bottom) tri(out, slot, [eye[0], y0, eye[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], color);
    }
  }
}

// ---------------------------------------------------------------- the bowl
const LOW_T = 0.45,
  BACK = 0.84;
const LEVELS = { front: -1.2, low: [9.8, 11.2], high: [13.6, 11.7], top: [34.2, 35.6] };
const level = (pair, s) => lerp(pair[0], pair[1], s.south);

function bowl(out, detail) {
  const st = stations({
    corner: pick(detail, 2, 3, 4, 4),
    sides: pick(detail, [1, 1], [4, 3], [8, 5], [12, 7]),
    aisle: detail > 1 ? pick(detail, 0, 0, 1.4, 1.2) : 0,
  });
  const ring = (t, y) => st.map((s) => mix(s.front, s.eave, BACK * t, typeof y === 'function' ? y(s) : y));
  const thick = 1.035;
  // The shell behind the seats stands free above the terraces, up under the roof.
  band(out, 'concrete', ring(thick, DEEP), ring(thick, 38), detail ? CONCRETE_D : CONCRETE_B);
  band(out, 'concrete', ring(thick, 38), ring(1, 38), WALL_IN);
  band(out, 'concrete', ring(1, 38), ring(1, (s) => level(LEVELS.top, s)), WALL_IN);
  const colorOf = (upper) => (i, r, rows) => {
    const s = st[i];
    if (s.block < 0) return AISLE;
    if (upper || !s.side || s.side === 'N') return r % 2 && detail > 1 ? SEAT_G2 : SEAT_G;
    if (s.side === 'S') return r % 2 && detail > 1 ? SEAT_G : SEAT_G2;
    if (detail < 2) return s.block % 2 ? SEAT_Y : SEAT_K;
    const half = r < rows / 2;
    const kind = s.side === 'W' ? s.block % 3 : (s.block + 1) % 3;
    if (kind === 1) return SEAT_Y;
    if (kind === 0 && !half) return SEAT_Y;
    return SEAT_K;
  };
  const tier = (t0, t1, y0, y1, rows, color) => {
    let outer = ring(t0, y0);
    if (rows === 1) {
      band(out, 'seat', outer, ring(t1, y1), (i) => color(i, 0, 1));
      return;
    }
    for (let r = 0; r < rows; r++) {
      const t = lerp(t0, t1, (r + 1) / rows),
        y = (k) => (s) => lerp(y0(s), y1(s), k / rows);
      const edge = ring(t, y(r)),
        foot = ring(t, y(r + 1));
      band(out, 'seat', outer, edge, (i) => color(i, r, rows));
      band(out, 'seat', edge, foot, (i) => color(i, r, rows));
      outer = foot;
    }
  };
  const rows = pick(detail, 1, 1, 6, 19);
  const low = (s) => level(LEVELS.low, s),
    high = (s) => level(LEVELS.high, s);
  tier(1, LOW_T, (s) => level(LEVELS.top, s), high, rows, colorOf(true));
  band(out, 'seat', ring(LOW_T, high), ring(LOW_T, low), BANNER);
  tier(LOW_T, 0, low, () => LEVELS.front, rows, colorOf(false));
  band(out, 'seat', ring(0, LEVELS.front), ring(0, DEEP), BANNER);
}

// ---------------------------------------------------------------- the roof
function roof(out, detail) {
  const st = stations({ corner: pick(detail, 2, 4, 8, 8), sides: [1, 1] });
  const ring = (t, y) => st.map((s) => mix(s.eave, s.open, t, y));
  const skirt = 0.018;
  band(out, 'roof', ring(0, SKIRT_Y), ring(0, detail ? GLASS_Y : EAVE_Y), detail ? SKIRT : SKIRT_B);
  if (detail) {
    band(out, 'glass', ring(0, GLASS_Y), ring(0, EAVE_Y - 0.5), PANE);
    band(out, 'roof', ring(0, EAVE_Y - 0.5), ring(0, EAVE_Y), EAVE);
  }
  const sheet = (i) => {
    const s = st[i];
    if (!s.side) return detail && i % 2 ? SHEET_B : SHEET;
    return s.side === 'S' ? SHEET_S : SHEET_B;
  };
  band(out, 'roof', ring(0, EAVE_Y), ring(1, RIM_Y), sheet);
  band(out, 'roof', ring(1, RIM_Y), ring(1, RIM_Y - 1.3), detail > 1 ? YELLOW_B : UNDER);
  band(out, 'roof', ring(1, RIM_Y - 1.3), ring(skirt, EAVE_Y - 1.5), UNDER);
  band(out, 'roof', ring(skirt, EAVE_Y - 1.5), ring(skirt, SKIRT_Y), SKIRT_B);
  band(out, 'roof', ring(skirt, SKIRT_Y), ring(0, SKIRT_Y), SKIRT_B);
  if (!detail) {
    // The dark fields that still show from kilometres away.
    for (const [side, u0, u1, i0, i1, color] of [['W', -58, 49, 3.6, 30.2, SOLAR], ['E', -48.6, 58, 12.6, 32, SOLAR_E], ['N', -46.5, 47.5, 3.4, 37.8, SOLAR]])
      quad4(out, 'glass', onRoof(side, u0, i1, 0.5), onRoof(side, u0, i0, 0.5), onRoof(side, u1, i0, 0.5), onRoof(side, u1, i1, 0.5), color);
    return;
  }
  roofParts(out, detail, st);
}

/** Letters as strokes [x0, y0, x1, y1] in a box one unit high; `w` is the advance. */
const GLYPH = {
  S: { w: 0.72, s: [[0.6, 0.93, 0, 0.93], [0.06, 0.93, 0.06, 0.5], [0, 0.5, 0.6, 0.5], [0.54, 0.5, 0.54, 0.07], [0.6, 0.07, 0, 0.07]] },
  I: { w: 0.28, s: [[0.07, 0, 0.07, 1]] },
  G: { w: 0.8, s: [[0.64, 0.93, 0, 0.93], [0.07, 1, 0.07, 0], [0, 0.07, 0.68, 0.07], [0.61, 0, 0.61, 0.5], [0.36, 0.45, 0.68, 0.45]] },
  N: { w: 0.8, s: [[0.07, 0, 0.07, 1], [0.08, 0.95, 0.6, 0.05], [0.61, 0, 0.61, 1]] },
  A: { w: 0.82, s: [[0.05, 0, 0.35, 1], [0.35, 1, 0.65, 0], [0.16, 0.3, 0.54, 0.3]] },
  L: { w: 0.66, s: [[0.07, 0, 0.07, 1], [0, 0.07, 0.56, 0.07]] },
  D: { w: 0.8, s: [[0.07, 0, 0.07, 1], [0, 0.93, 0.46, 0.93], [0.44, 0.96, 0.62, 0.72], [0.61, 0.75, 0.61, 0.25], [0.62, 0.28, 0.44, 0.04], [0.46, 0.07, 0, 0.07]] },
  U: { w: 0.8, s: [[0.07, 0, 0.07, 1], [0, 0.07, 0.68, 0.07], [0.61, 0, 0.61, 1]] },
  P: { w: 0.74, s: [[0.07, 0, 0.07, 1], [0, 0.93, 0.6, 0.93], [0.56, 0.93, 0.56, 0.45], [0.6, 0.46, 0, 0.46]] },
  R: { w: 0.8, s: [[0.07, 0, 0.07, 1], [0, 0.93, 0.6, 0.93], [0.56, 0.93, 0.56, 0.47], [0.6, 0.47, 0, 0.47], [0.3, 0.45, 0.64, 0]] },
  K: { w: 0.78, s: [[0.07, 0, 0.07, 1], [0.1, 0.42, 0.6, 1], [0.26, 0.56, 0.64, 0]] },
  B: { w: 0.8, s: [[0.09, 0, 0.09, 1], [0, 0.92, 0.6, 0.92], [0.55, 0.92, 0.55, 0.5], [0, 0.51, 0.66, 0.51], [0.6, 0.51, 0.6, 0.08], [0.66, 0.08, 0, 0.08]] },
  V: { w: 0.8, s: [[0.02, 1, 0.35, 0], [0.35, 0, 0.68, 1]] },
  0: { w: 0.84, s: [[0.09, 0, 0.09, 1], [0, 0.92, 0.7, 0.92], [0.61, 0, 0.61, 1], [0, 0.08, 0.7, 0.08]] },
  9: { w: 0.8, s: [[0.61, 0, 0.61, 1], [0.7, 0.92, 0, 0.92], [0.09, 0.92, 0.09, 0.45], [0, 0.46, 0.66, 0.46], [0.66, 0.08, 0, 0.08]] },
  O: { w: 0.84, s: [[0.07, 0, 0.07, 1], [0, 0.93, 0.68, 0.93], [0.61, 0, 0.61, 1], [0, 0.07, 0.68, 0.07]] },
  E: { w: 0.7, s: [[0.07, 0, 0.07, 1], [0, 0.93, 0.58, 0.93], [0, 0.5, 0.52, 0.5], [0, 0.07, 0.58, 0.07]] },
  M: { w: 0.96, s: [[0.07, 0, 0.07, 1], [0.08, 0.96, 0.4, 0.25], [0.4, 0.25, 0.72, 0.96], [0.73, 0, 0.73, 1]] },
  ' ': { w: 0.5, s: [] },
};
/** Writes a line of text through `at(u, v)`, u along from the left and v up, both in metres. */
function letters(text, height, weight, draw) {
  const width = [...text].reduce((sum, c) => sum + GLYPH[c].w, 0);
  let u = (-width / 2) * height;
  for (const c of text) {
    for (const [x0, y0, x1, y1] of GLYPH[c].s) {
      const a = [u + x0 * height, y0 * height],
        b = [u + x1 * height, y1 * height],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(-(b[1] - a[1]) / l) * weight * height * 0.5, ((b[0] - a[0]) / l) * weight * height * 0.5];
      draw([
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ]);
    }
    u += GLYPH[c].w * height;
  }
}

function roofParts(out, detail, st) {
  const far = detail === 1 ? 0.35 : 0;
  /** A flat sheet on a side's roof between u0..u1 and the depths i0..i1. */
  const sheet = (side, u0, u1, i0, i1, lift, slot, color) =>
    quad4(
      out,
      slot,
      onRoof(side, u0, i1, lift + far),
      onRoof(side, u0, i0, lift + far),
      onRoof(side, u1, i0, lift + far),
      onRoof(side, u1, i1, lift + far),
      color,
    );
  // Solar panels: rows of dark fields on the west roof, clear ones on the east roof.
  const fields = (side, u0, u1, n, rows, color, gap) => {
    for (const [i0, i1] of rows)
      for (let k = 0; k < (detail > 1 ? n : 1); k++) {
        const m = detail > 1 ? n : 1;
        sheet(side, lerp(u0, u1, k / m) + gap, lerp(u0, u1, (k + 1) / m) - gap, i0, i1, 0.15, 'glass', color);
      }
  };
  const W_ROWS = detail > 1 ? [[3.6, 9.4], [10.4, 16.2], [17.2, 23], [24, 30.2], [45.2, 48.6], [49.4, 52.8]] : [[3.6, 30.2], [45.2, 52.8]];
  const E_ROWS = detail > 1 ? [[12.6, 17], [17.8, 22.2], [23, 27.4], [28.2, 32], [44, 48.4], [49.2, 53.4]] : [[12.6, 32], [44, 53.4]];
  fields('W', -58.5, 49.5, 12, W_ROWS, SOLAR, 0.4);
  fields('E', -49, 58.5, 12, E_ROWS, SOLAR_E, 0.4);
  // The north roof's dark field with the club's initials left white in it.
  for (const [i0, i1] of [[3.4, 21], [21.8, 37.8], [47.4, 55.2]]) sheet('N', -46.5, 47.5, i0, i1, 0.15, 'glass', SOLAR);
  const flat = (q, i0) => {
    // `q` in metres seen from the south: u to the right (east), v up (north) from the depth i0.
    const p = q.map(([u, v]) => onRoof('N', -u, i0 - v, 0.32 + far));
    quad4(out, 'roof', p[0], p[1], p[2], p[3], LETTER);
  };
  letters('BVB', 17, 0.2, (q) => flat(q.map(([u, v]) => [u * 1.25, v]), 33.5));
  letters('09', 6.6, 0.2, (q) => flat(q.map(([u, v]) => [u * 1.5, v]), 54.4));
  const n = pick(detail, 0, 24, 36, 56);
  for (let k = 0; k < n; k++) {
    const p = (a, r) => [r * Math.cos(a), r * Math.sin(a) * 0.86];
    const a0 = lerp(-1.15, Math.PI + 1.15, k / n),
      a1 = lerp(-1.15, Math.PI + 1.15, (k + 1) / n);
    const q = [p(a0, 27.5), p(a0, 29.3), p(a1, 29.3), p(a1, 27.5)].map(([u, v]) => [u, v + 3]);
    const depth = (v) => 33.5 - v;
    if (q.some(([, v]) => depth(v) < 3.4 || depth(v) > 54.6 || (depth(v) > 37.8 && depth(v) < 47.4))) continue;
    flat(q, 33.5);
  }
  if (detail < 2) return;
  // The bright strips over the pylons' lines and the dark expansion joints round the corners.
  for (const side of Object.keys(SIDE)) {
    const S = SIDE[side];
    for (const u of S.at) sheet(side, u - 1.3, u + 1.3, 0.3, S.truss - 1, 0.24, 'roof', SHEET);
    if (side === 'S') sheet(side, -52, 53, 21.8, 22.3, 0.2, 'roof', JOINT);
  }
  for (const t of [0.25, 0.46])
    for (let i = 0; i < st.length; i++) {
      const a = st[i],
        b = st[(i + 1) % st.length];
      if (a.side) continue;
      const w = 0.007,
        y = (k) => lerp(EAVE_Y, RIM_Y, k) + 0.18;
      quad4(out, 'roof', mix(a.eave, a.open, t + w, y(t + w)), mix(b.eave, b.open, t + w, y(t + w)), mix(b.eave, b.open, t, y(t)), mix(a.eave, a.open, t, y(t)), JOINT);
    }
  skirtParts(out, detail, st);
  signs(out, detail);
  // Yellow girders under the roof below each truss, and the floodlights along the opening.
  for (const side of Object.keys(SIDE)) {
    const S = SIDE[side],
      u0 = Math.min(...S.at),
      u1 = Math.max(...S.at);
    const i0 = S.truss,
      top = roofY(side, i0) - 1.7,
      low = top - 3.4,
      n = pick(detail, 0, 0, 8, 16);
    const at = (u, y) => S.F.P(u, y, -i0);
    stick(out, 'steel', at(u0, low), at(u1, low), 0.6, 0.6, YELLOW_B);
    for (let k = 0; k < n; k++) {
      const a = lerp(u0, u1, k / n),
        b = lerp(u0, u1, (k + 1) / n),
        m = (a + b) / 2;
      stick(out, 'steel', at(a, low), at(m, top + 0.6), 0.35, 0.35, YELLOW_B, detail > 2 ? 4 : 3);
      stick(out, 'steel', at(m, top + 0.6), at(b, low), 0.35, 0.35, YELLOW_B, detail > 2 ? 4 : 3);
    }
    if (detail > 2) {
      const e = side === 'E' || side === 'W' ? 52 : 30;
      for (let k = 0; k < 8; k++) {
        const u = lerp(-e, e, k / 7);
        fbox(out, 'steel', S.F, u - 1.4, u + 1.4, RIM_Y - 2.3, RIM_Y - 1.35, -S.deep + 0.1, -S.deep + 0.9, MULLION, { bottom: true });
      }
    }
  }
}

/** Posts and bars in the glazed strip under the eave, lamps on the panels below it. */
function skirtParts(out, detail, st) {
  for (let i = 0; i < st.length; i++) {
    const a = st[i].eave,
      b = st[(i + 1) % st.length].eave,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Clockwise from above, so the frame runs backward along the eave to face out.
    const F = facade(b, [a[0] - b[0], a[1] - b[1]]);
    const posts = Math.max(1, Math.round(l / 11.3));
    for (let k = 0; k < posts; k++) {
      const u = (l * k) / posts;
      fbox(out, 'roof', F, u - 0.22, u + 0.22, SKIRT_Y, EAVE_Y - 0.4, -0.05, 0.22, MULLION);
      if (detail < 3) continue;
      const step = l / posts,
        bars = Math.max(1, Math.round(step / 2.3));
      for (let j = 1; j < bars; j++) {
        const v = u + (step * j) / bars;
        const p = (du, y, d) => F.P(v + du, y, d);
        quad4(out, 'roof', p(-0.06, GLASS_Y, 0.07), p(0.06, GLASS_Y, 0.07), p(0.06, EAVE_Y - 0.5, 0.07), p(-0.06, EAVE_Y - 0.5, 0.07), SKIRT_B);
      }
      quad4(out, 'roof', F.P(u, 39.5, 0.08), F.P(u + step, 39.5, 0.08), F.P(u + step, 39.62, 0.08), F.P(u, 39.62, 0.08), SKIRT_B);
    }
  }
  if (detail < 3) return;
  for (const side of ['E', 'W'])
    for (const [u, w] of [[-61, 4.6], [61, 4.6], [-43, 2.6], [43, 2.6]])
      fbox(out, 'steel', SIDE[side].F, u - w / 2, u + w / 2, 34.6, 36.3, 0, 0.7, EAVE, { bottom: true });
}

/** The name on three sides: on the eave in the west, on the skirt in the east, under it in the north. */
function signs(out, detail) {
  const write = (side, u, y, d, h) => {
    const F = SIDE[side].F;
    letters('SIGNAL IDUNA   PARK', h, 0.17, (q) => {
      const p = q.map(([a, v]) => F.P(u + a, y + v, d));
      quad4(out, 'steel', p[0], p[1], p[2], p[3], SIGN);
      const back = q.map(([a, v]) => F.P(u + a, y + v, d - 0.25));
      if (side === 'W') quad4(out, 'steel', back[1], back[0], back[3], back[2], SIGN);
    });
    // The round emblem between the words.
    const wide = (t) => [...t].reduce((sum, g) => sum + GLYPH[g].w, 0) * h;
    const c = u - wide('SIGNAL IDUNA   PARK') / 2 + wide('SIGNAL IDUNA') + wide('   ') / 2 - 0.05 * h,
      r = h * 0.62,
      n = detail > 2 ? 16 : 10;
    for (let k = 0; k < n; k++) {
      const p = (a, s) => F.P(c + Math.cos(a) * s, y + h / 2 + Math.sin(a) * s, d + 0.02);
      const a0 = (k / n) * Math.PI * 2,
        a1 = ((k + 1) / n) * Math.PI * 2;
      quad4(out, 'steel', p(a0, r * 0.76), p(a0, r), p(a1, r), p(a1, r * 0.76), rgb('2c4fa0'));
      if (side === 'W') quad4(out, 'steel', p(a1, r * 0.76), p(a1, r), p(a0, r), p(a0, r * 0.76), rgb('2c4fa0'));
    }
  };
  write('W', 0, EAVE_Y + 0.6, -0.4, 3.5);
  write('E', 0, SKIRT_Y - 0.4, 0.35, 3.1);
  write('N', 1, 25, 0.1, 3.1);
  if (detail > 2)
    // The frame that holds the letters over the western eave.
    for (let k = 0; k <= 8; k++) stick(out, 'steel', SIDE.W.F.P(lerp(-22, 22, k / 8), EAVE_Y - 0.4, -0.9), SIDE.W.F.P(lerp(-22, 22, k / 8), EAVE_Y + 2.6, -0.75), 0.14, 0.14, EAVE);
}

// ---------------------------------------------------------------- trusses and pylons
function frames(out, detail) {
  for (const side of Object.keys(SIDE)) {
    const S = SIDE[side],
      P = S.F.P,
      top = 43.3;
    const u0 = Math.min(...S.at),
      u1 = Math.max(...S.at);
    const chord = pick(detail, 1.6, 1.2, 1, 0.95);
    stick(out, 'steel', P(u0, top, -S.truss), P(u1, top, -S.truss), chord, chord, TRUSS, 4, true);
    const n = 10,
      half = (u1 - u0) / n * 0.33;
    if (!detail) {
      // From afar the web is one lattice sheet's worth of slanting bars.
      for (let k = 0; k < 3; k++) stick(out, 'steel', P(lerp(u0, u1, (k + 0.1) / 3), 33, -S.truss), P(lerp(u0, u1, (k + 0.6) / 3), top, -S.truss), 1.1, 1.1, TRUSS, 3);
    } else
      for (let k = 0; k <= n; k++) {
        const u = lerp(u0, u1, k / n);
        const w = pick(detail, 0, 0.6, 0.45, 0.42);
        for (const a of [-1, 1]) {
          if ((k === 0 && a < 0) || (k === n && a > 0)) continue;
          for (const b of detail === 1 ? [0] : [-1, 1]) {
            const i = S.truss + b * 3;
            stick(out, 'steel', P(u, top - 0.3, -S.truss), onRoof(side, u + a * half, i, -0.1), w, w, TRUSS, detail > 2 ? 4 : 3);
          }
        }
        if (detail > 1 && (k === 0 || k === n)) for (const b of [-1, 1]) stick(out, 'steel', P(u, top - 0.3, -S.truss), onRoof(side, u, S.truss + b * 3, -0.1), 0.5, 0.5, TRUSS, 4, true);
      }
    if (detail > 1) for (const b of [-1, 1]) stick(out, 'steel', onRoof(side, u0, S.truss + b * 3, 0.15), onRoof(side, u1, S.truss + b * 3, 0.15), 0.4, 0.4, TRUSS, 4, true);
    for (const u of S.at) pylon(out, detail, side, u);
  }
}

function pylon(out, detail, side, u) {
  const S = SIDE[side],
    P = S.F.P,
    inner = -Math.sign(u);
  const T = 67.3,
    foot = 33.4,
    n = detail > 1 ? 4 : 3;
  // The shaft: a box narrower at the top, with the cap that takes the ties.
  const w0 = 1.65,
    w1 = 1.3;
  const c = (a, b, w, y) => P(u + a * w, y, b * w * 0.95);
  const Q = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = Q[i],
      [e, f] = Q[(i + 1) % 4];
    quad4(out, 'steel', c(a, b, w0, foot), c(e, f, w0, foot), c(e, f, w1, T), c(a, b, w1, T), i % 2 ? YELLOW_B : YELLOW);
  }
  quad4(out, 'steel', c(-1, 1, w1, T), c(1, 1, w1, T), c(1, -1, w1, T), c(-1, -1, w1, T), YELLOW);
  if (detail) quad4(out, 'steel', c(-1, -1, w0, foot), c(1, -1, w0, foot), c(1, 1, w0, foot), c(-1, 1, w0, foot), YELLOW_B);
  const cap = P(u, T - 1.1, 0),
    truss = P(u, 43.4, -S.truss),
    strut = onRoof(side, u, S.strut, 0.9),
    knee = P(u, 36.5, 17.1),
    ground = P(u, S.ground - 1.2, 1.7);
  const fat = pick(detail, 1.5, 1.15, 1, 1);
  stick(out, 'steel', cap, truss, fat, fat, YELLOW, n, true);
  stick(out, 'steel', cap, knee, fat, fat, YELLOW, n, true);
  stick(out, 'steel', knee, ground, fat * 1.2, fat * 1.2, YELLOW, n, true);
  if (!detail) return;
  stick(out, 'steel', knee, P(u, foot + 1, 0.4), fat * 1.3, fat * 1.3, YELLOW, n, true);
  stick(out, 'steel', truss, strut, fat * 1.2, fat * 1.1, YELLOW, n, detail > 0);
  const mid = truss.map((v, i) => lerp(v, strut[i], 0.62));
  stick(out, 'steel', P(u, T - 2.6, -0.6), mid, 0.65, 0.65, YELLOW, n, detail > 0);
  // The knee is stayed sideways against the eave, and the shaft too.
  const wall = P(u + inner * 17.3, 37.2, 0.1);
  stick(out, 'steel', knee, wall, 0.65, 0.65, YELLOW, n, detail > 0);
  stick(out, 'steel', wall, P(u + inner * 0.8, 52, 0.3), 0.65, 0.65, YELLOW, n, detail > 0);
  if (detail < 2) return;
  for (const t of [0.3, 0.75]) {
    const p = truss.map((v, i) => lerp(v, strut[i], t)),
      i = lerp(S.truss, S.strut, t);
    stick(out, 'steel', p, onRoof(side, u, i, 0), 0.3, 0.3, YELLOW, 3);
  }
  // The concrete pier under the shaft and the footing of the tie.
  fbox(out, 'concrete', S.F, u - 1.8, u + 1.8, DEEP, foot - 0.02, -4, -0.2, CONCRETE);
  fbox(out, 'concrete', S.F, u - 1.3, u + 1.3, DEEP, S.ground + 0.7, 0.4, 3, CONCRETE_B);
}

// ---------------------------------------------------------------- the walls outside
/** Flights of stairs behind a grille: dark mesh with light zigzags. */
function stairs(out, detail, F, u0, u1, y0, y1, d) {
  const p = (u, y, e) => F.P(u, y, d + e);
  quad4(out, 'steel', p(u0, y0, 0), p(u1, y0, 0), p(u1, y1, 0), p(u0, y1, 0), GRILLE);
  if (detail < 2) return;
  const n = Math.round((y1 - y0) / 2.6),
    h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = i % 2 ? [u1 - 0.6, u0 + 0.6] : [u0 + 0.6, u1 - 0.6],
      y = y0 + i * h,
      w = 0.32;
    const q = [p(a, y, 0.08), p(b, y + h - w, 0.08), p(b, y + h, 0.08), p(a, y + w, 0.08)];
    if (i % 2) q.reverse();
    quad4(out, 'steel', q[0], q[1], q[2], q[3], STAIR);
  }
  if (detail > 2)
    for (let i = 1; i < 4; i++) {
      const u = lerp(u0, u1, i / 4);
      quad4(out, 'steel', p(u - 0.07, y0, 0.13), p(u + 0.07, y0, 0.13), p(u + 0.07, y1, 0.13), p(u - 0.07, y1, 0.13), VOID);
    }
}
/** A strip of windows with the parapet of its balcony. */
function floorBand(out, detail, F, u0, u1, y0, y1, d, rail) {
  const p = (u, y, e) => F.P(u, y, d + e);
  quad4(out, 'glass', p(u0, y0, 0.05), p(u1, y0, 0.05), p(u1, y1, 0.05), p(u0, y1, 0.05), PANE);
  if (rail) fbox(out, 'concrete', F, u0, u1, y0 - 2.1, y0 + 0.1, d - 0.2, d + 1.2, CONCRETE_D, { bottom: true });
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / 2.2);
  for (let i = 1; i < n; i++) {
    const u = lerp(u0, u1, i / n);
    quad4(out, 'steel', p(u - 0.06, y0, 0.11), p(u + 0.06, y0, 0.11), p(u + 0.06, y1, 0.11), p(u - 0.06, y1, 0.11), STAIR);
  }
}

function longSide(out, detail, side) {
  // East and west alike: concrete piers in pairs with stairs between them, and floors between the pairs.
  const S = SIDE[side],
    F = S.F,
    g = S.ground;
  const top = 27.7;
  // Mirrored about the middle (z = 0.8) and seen from outside on either face.
  const shift = side === 'E' ? -0.8 : 0.8;
  const box = (u0, u1, y0, y1, d0, d1, slot, color, o) => fbox(out, slot, F, u0 + shift, u1 + shift, y0, y1, d0, d1, color, o);
  box(-64, 64, DEEP, top - 0.6, -12, -4.2, 'concrete', detail ? SHADE : CONCRETE_B);
  if (!detail) return;
  const piers = [[-64, -58.5], [-52.7, -45.6], [-21.6, -17.2], [-11, -6.6], [6.6, 11], [17.2, 21.6], [45.6, 52.7], [58.5, 64]];
  for (const [a, b] of piers) box(a, b, DEEP, top, -8, -1, 'concrete', CONCRETE);
  for (const [a, b] of [[-58.5, -52.7], [-17.2, -11], [11, 17.2], [52.7, 58.5]]) {
    box(a, b, DEEP, 26.6, -8, -2.4, 'concrete', SHADE);
    stairs(out, detail, F, a + shift, b + shift, g + 0.2, 26.2, -2.35);
  }
  const bays = [[-45.6, -21.6], [-6.6, 6.6], [21.6, 45.6]];
  for (const [a, b] of bays) {
    const u0 = a + shift,
      u1 = b + shift;
    if (side === 'E') {
      // Two glazed floors over an open deck.
      box(a, b, 17.4, top - 0.4, -8, -2.6, 'concrete', CONCRETE_B, { bottom: true });
      if (detail > 1) {
        floorBand(out, detail, F, u0 + 0.3, u1 - 0.3, 23.8, 26.4, -2.6, true);
        floorBand(out, detail, F, u0 + 0.3, u1 - 0.3, 19.6, 21.6, -2.6, true);
      }
      box(a, b, 11.6, 13.3, -4.6, -1.8, 'concrete', CONCRETE, { bottom: true });
    } else {
      box(a, b, DEEP, top - 0.4, -8, -2.6, 'concrete', CONCRETE_B);
      if (detail > 1) for (const y of [7.4, 12.2, 17, 21.8]) floorBand(out, detail, F, u0 + 0.3, u1 - 0.3, y, y + 2.7, -2.6, true);
      if (detail > 1) quad4(out, 'steel', F.P(u0 + 0.6, g + 0.3, -2.52), F.P(u1 - 0.6, g + 0.3, -2.52), F.P(u1 - 0.6, 4.8, -2.52), F.P(u0 + 0.6, 4.8, -2.52), VOID);
    }
  }
  if (detail > 1)
    // Brackets that carry the eave out over the terrace on top of the wall.
    for (const u of [-55.6, -45, -33.5, -22, -9, 9, 22, 33.5, 45, 55.6]) stick(out, 'steel', F.P(u + shift, top - 0.2, -8.6), F.P(u + shift, SKIRT_Y + 0.4, -1), 0.7, 0.7, UNDER);
  if (side === 'W') annex(out, detail);
}

/** The three-storey office block before the middle of the west side. */
function annex(out, detail) {
  const F = SIDE.W.F;
  const box = (u0, u1, y0, y1, d0, d1, slot, color, o) => fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, o);
  if (detail < 2) {
    box(-12.6, 11, DEEP, 17.6, -2, 10, 'concrete', CONCRETE);
    return;
  }
  box(-12.6, 11, DEEP, 5.6, -2, 7.6, 'concrete', CONCRETE_D);
  box(-12.6, 11, 5.6, 17.6, -2, 10, 'concrete', CONCRETE, { bottom: true });
  box(-12.2, 10.6, 17.6, 17.75, -1.6, 9.6, 'roof', UNDER);
  const p = (u, y, d) => F.P(u, y, d);
  quad4(out, 'glass', p(-11.6, 0.4, 7.66), p(10, 0.4, 7.66), p(10, 5, 7.66), p(-11.6, 5, 7.66), PANE);
  for (const y of [6.8, 12.2]) quad4(out, 'glass', p(-11.6, y, 10.06), p(8.8, y, 10.06), p(8.8, y + 3.2, 10.06), p(-11.6, y + 3.2, 10.06), PANE);
  if (detail < 3) return;
  const G = facade(F.P(11, 0, 10).filter((_, i) => i !== 1), [1, 0]);
  for (const y of [8, 11.4, 14.8]) quad4(out, 'glass', G.P(2, y, 0.06), G.P(6.4, y, 0.06), G.P(6.4, y + 1.1, 0.06), G.P(2, y + 1.1, 0.06), PANE);
  for (let i = 1; i < 9; i++) {
    const u = lerp(-11.6, 8.8, i / 9);
    for (const y of [6.8, 12.2]) quad4(out, 'steel', p(u - 0.07, y, 10.12), p(u + 0.07, y, 10.12), p(u + 0.07, y + 3.2, 10.12), p(u - 0.07, y + 3.2, 10.12), STAIR);
  }
}

function southSide(out, detail) {
  const S = SIDE.S,
    F = S.F,
    g = S.ground;
  const top = SKIRT_Y + 0.6;
  if (!detail) {
    fbox(out, 'concrete', F, -56, 57, DEEP, top, -12, -1, CONCRETE);
    return;
  }
  fbox(out, 'concrete', F, -56, 57, DEEP, top, -12, -3.4, SHADE);
  // The wall over the openings, then the piers between them.
  fbox(out, 'concrete', F, -56, 57, 22.2, top, -4, -1, CONCRETE, { bottom: true });
  const open = [
    ['stair', -45.8, -38.8],
    ['gate', -33.2, -22.6],
    ['stair', -18, -11],
    ['gate', -5.5, 5.7],
    ['stair', 11.4, 18.8],
    ['gate', 23.4, 33.4],
    ['stair', 39.2, 46.4],
  ];
  let u = -56;
  for (const [, a, b] of [...open, ['end', 57, 57]]) {
    fbox(out, 'concrete', F, u, a, DEEP, 22.2, -4, -1, CONCRETE);
    u = b;
  }
  for (const [kind, a, b] of open) {
    if (kind === 'stair') {
      stairs(out, detail, F, a, b, g + 0.2, 22.2, -1.9);
      continue;
    }
    fbox(out, 'concrete', F, a, b, 13.2, 22.2, -4, -1.8, CONCRETE_B, { bottom: true });
    if (detail > 1) for (const y of [13.9, 16.8, 19.7]) floorBand(out, detail, F, a + 0.1, b - 0.1, y, y + 1.9, -1.8, false);
    // The stair up to the terrace shows yellow in the gate.
    const p = (v, y, d) => F.P(v, y, d);
    if (detail > 1) {
      const n = detail > 2 ? 7 : 3;
      for (let k = 0; k < n; k++) fbox(out, 'concrete', F, a + 0.2, b - 0.2, DEEP, lerp(g + 0.7, 4.6, k / (n - 1)), lerp(-1.6, -3.2, k / (n - 1)) - 0.25, lerp(-1.6, -3.2, k / (n - 1)), k % 2 ? CONCRETE_D : YELLOW_B);
      quad4(out, 'steel', p(a, 4.6, -3.34), p(b, 4.6, -3.34), p(b, 13.2, -3.34), p(a, 13.2, -3.34), VOID);
    }
  }
}

function northSide(out, detail) {
  const S = SIDE.N,
    F = S.F,
    g = S.ground;
  const top = SKIRT_Y + 0.6;
  if (!detail) {
    fbox(out, 'concrete', F, -56, 54, DEEP, top, -12, -1.2, CONCRETE_B);
    return;
  }
  // u = -x here. Open ground floor on columns, dark glass above, a concrete tower in the middle.
  fbox(out, 'concrete', F, -56, 54, DEEP, top, -12, -6, SHADE);
  fbox(out, 'concrete', F, -56, 54, 24.2, top, -7, -1.2, CONCRETE, { bottom: true });
  fbox(out, 'concrete', F, -7, 8.5, DEEP, 24.4, -7, -0.9, CONCRETE);
  for (const [a, b] of [[-34.8, -7], [8.5, 33.4]]) {
    fbox(out, 'concrete', F, a, b, 8.6, 24.3, -7, -2, SHADE, { bottom: true });
    const p = (u, y, d) => F.P(u, y, d);
    quad4(out, 'glass', p(a, 9.2, -1.94), p(b, 9.2, -1.94), p(b, 24.2, -1.94), p(a, 24.2, -1.94), PANE);
    if (detail > 1) {
      const n = detail > 2 ? 10 : 5;
      for (let i = 0; i <= n; i++) {
        const u = lerp(a + 0.1, b - 0.1, i / n);
        quad4(out, 'steel', p(u - 0.08, 9.2, -1.86), p(u + 0.08, 9.2, -1.86), p(u + 0.08, 24.2, -1.86), p(u - 0.08, 24.2, -1.86), STAIR);
      }
      for (const y of [12, 15, 18, 21]) quad4(out, 'steel', p(a, y - 0.08, -1.87), p(b, y - 0.08, -1.87), p(b, y + 0.08, -1.87), p(a, y + 0.08, -1.87), STAIR);
      for (const t of [0.2, 0.55, 0.88]) {
        const u = lerp(a, b, t);
        fbox(out, 'concrete', F, u - 0.55, u + 0.55, DEEP, 8.7, -3.6, -2.4, CONCRETE);
      }
    }
  }
  for (const [a, b] of [[-56, -34.8], [33.4, 54]]) {
    fbox(out, 'concrete', F, a, b, DEEP, 24.4, -7, -1.2, CONCRETE);
    if (detail < 2) continue;
    // A tall picture of a yellow shirt on black at either end, drawn as plain fields.
    const u0 = a < 0 ? -51.4 : 35.4,
      u1 = a < 0 ? -36.2 : 51.4;
    fbox(out, 'steel', F, u0, u1, 9.2, 26.4, -1.2, -1.05, BANNER, { bottom: true });
    const m = (u0 + u1) / 2,
      w = 4;
    const p = (u, y) => F.P(u, y, -0.95);
    fan(out, 'steel', [p(m - w, 12), p(m + w, 12), p(m + w, 21.4), p(m + 1.2, 23.4), p(m - 1.2, 23.4), p(m - w, 21.4)], YELLOW);
    quad4(out, 'steel', p(m + w, 21.4), p(m + w, 18), p(m + w + 2.4, 17.2), p(m + w + 1.6, 19.6), YELLOW);
    quad4(out, 'steel', p(m - w, 18), p(m - w, 21.4), p(m - w - 1.6, 19.6), p(m - w - 2.4, 17.2), YELLOW);
  }
  if (detail > 1) {
    // The screen on the middle tower and the doors in its base.
    fbox(out, 'steel', F, -2.6, 3.2, 10.4, 14.6, -0.95, -0.6, rgb('2f6f5a'), { bottom: true });
    const p = (u, y) => F.P(u, y, -0.82);
    quad4(out, 'steel', p(-4.6, g + 0.2), p(6.4, g + 0.2), p(6.4, 8), p(-4.6, 8), VOID);
  }
}

/** Two stair towers and, between them, the gallery under the round corner of the roof. */
function corner(out, detail, name) {
  const sx = name[1] === 'E' ? 1 : -1,
    sz = name[0] === 'S' ? 1 : -1;
  const long = SIDE[name[1]],
    short = SIDE[name[0]];
  const ground = { SE: 1, SW: -0.4, NW: 1, NE: 4 }[name];
  const q = CORNER[name];
  const xe = sx > 0 ? 96.2 : -95.2,
    ze = sz > 0 ? 121.9 : -115.6,
    zi = sz > 0 ? 70.2 : -68.4,
    zo = sz > 0 ? 84.6 : -78.5,
    xi = sx > 0 ? 59 : -58,
    xo = sx > 0 ? 64.4 : -63.4;
  const cap = 27.4;
  const block = (x0, z0, x1, z1, y0, y1, color, o) => abox(out, 'concrete', [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, { bottom: false, ...o });
  block(xe - sx * 8, zi, xe, zo, DEEP, cap, CONCRETE);
  block(xi, ze - sz * 9, xo, ze, DEEP, cap, CONCRETE);
  // The gallery's front, a little inside the eave.
  const inset = (p, d) => {
    const c = [sx * 58, sz * 84],
      l = Math.hypot(p[0] - c[0], p[1] - c[1]);
    return [p[0] - ((p[0] - c[0]) / l) * d, p[1] - ((p[1] - c[1]) / l) * d];
  };
  const fromLong = name === 'SE' || name === 'NW';
  const walk = fromLong ? q : [...q].reverse(); // from the long side to the short side
  const plan = (d) => [
    [xe - sx * 3 - sx * d, zo - sz * 0.5],
    ...(detail ? walk.slice(1, 4) : [walk[2]]).map((p) => inset(p, 4 + d)),
    [xo - sx * 0.5, ze - sz * 3 - sz * d],
    [xo - sx * 4, zo - sz * 4],
  ];
  if (!detail) {
    prism(out, 'concrete', plan(0), DEEP, 28, CONCRETE_D);
    return;
  }
  const glazed = name === 'NE';
  prism(out, 'concrete', plan(glazed ? 0.6 : 5), glazed ? 10.6 : DEEP, 33, glazed ? VOID : SHADE, { bottom: glazed });
  if (glazed) prism(out, 'concrete', plan(5), DEEP, 11, SHADE);
  const slabs = glazed
    ? [[9.6, 10.8], [31, 32.2]]
    : [
        [10.3, 12.6],
        [14.8, 16.6],
        [20.2, 21.8],
        [24.4, 25.9],
      ];
  for (const [y0, y1] of slabs) prism(out, 'concrete', plan(0), y0, y1, CONCRETE, { bottom: true });
  const line = plan(0.45).slice(0, -1);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = sx * sz * 1 > 0 ? [line[i + 1], line[i]] : [line[i], line[i + 1]];
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const strip = (y0, y1, d, slot, color) => quad4(out, slot, F.P(0, y0, d), F.P(l, y0, d), F.P(l, y1, d), F.P(0, y1, d), color);
    if (glazed) {
      strip(10.8, 31, 0, 'glass', PANE);
      strip(14.2, 19.6, 0.12, 'steel', YELLOW_B);
      if (detail > 1) {
        for (const y of [12.6, 21.4, 24.4, 27.6]) strip(y, y + 0.16, 0.08, 'steel', STAIR);
        const n = detail > 2 ? 4 : 2;
        for (let k = 0; k <= n; k++) {
          const u = (l * k) / n;
          quad4(out, 'steel', F.P(u - 0.08, 10.8, 0.18), F.P(u + 0.08, 10.8, 0.18), F.P(u + 0.08, 31, 0.18), F.P(u - 0.08, 31, 0.18), STAIR);
        }
      }
    } else if (detail > 1) strip(16.6, 20.2, 0, 'glass', PANE);
  }
  if (glazed && detail > 1) {
    // The museum's name on its yellow band.
    const a = line[2],
      b = line[1],
      F = facade(b, [a[0] - b[0], a[1] - b[1]]).normal[0] * sx > 0 ? facade(b, [a[0] - b[0], a[1] - b[1]]) : facade(a, [b[0] - a[0], b[1] - a[1]]);
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    letters('BORUSSEUM', Math.min(2.4, l / 7.4), 0.18, (s) => {
      const p = s.map(([u, v]) => F.P(l / 2 + u, 15.8 + v, 0.24));
      quad4(out, 'steel', p[0], p[1], p[2], p[3], BANNER);
    });
  }
  // Columns under and between the floors.
  if (detail > 1)
    for (const p of plan(1.4).slice(1, 4)) {
      abox(out, 'concrete', [p[0] - 0.6, DEEP, p[1] - 0.6], [p[0] + 0.6, glazed ? 9.7 : 33.4, p[1] + 0.6], CONCRETE_B, { bottom: false });
      if (!glazed && detail > 2) abox(out, 'steel', [p[0] - 0.68, ground, p[1] - 0.68], [p[0] + 0.68, ground + 2.2, p[1] + 0.68], YELLOW, { bottom: false });
    }
  // The grilles before the towers' stairs.
  const mid = -sz * (sz > 0 ? 77 : 73.4);
  if (detail > 1) {
    const F = long.F,
      u = name[1] === 'E' ? mid : -mid;
    stairs(out, detail, F, u - 3.2, u + 3.2, long.ground + 0.6, 24.6, -0.92);
    const G = short.F,
      v = name[0] === 'S' ? (xi + xo) / 2 : -(xi + xo) / 2;
    stairs(out, detail, G, v - 1.5, v + 1.5, short.ground + 0.6, 24.6, -0.92);
  }
}

/** The grandstand of the old Rote Erde ground, back to back with the east side. */
function oldStand(out, detail) {
  const z0 = -51.2,
    z1 = 53.8;
  const P = (x, y, z) => [x, y, z];
  // Roof: two shallow slopes of tar paper down to the track.
  const line = [
    [100.4, 15.4],
    [108, 12.7],
    [115, 11],
  ];
  const back = 100.4;
  if (!detail) {
    abox(out, 'concrete', [96.6, DEEP, z0], [115, 11, z1], TAR, { bottom: false });
    return;
  }
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, ya] = line[i],
      [b, yb] = line[i + 1];
    quad4(out, 'roof', P(a, ya, z1), P(b, yb, z1), P(b, yb, z0), P(a, ya, z0), TAR);
    quad4(out, 'roof', P(a, ya - 0.5, z0), P(b, yb - 0.5, z0), P(b, yb - 0.5, z1), P(a, ya - 0.5, z1), SHADE);
    for (const [z, s] of [[z0, -1], [z1, 1]]) {
      const r = [P(a, ya - 0.5, z), P(b, yb - 0.5, z), P(b, yb, z), P(a, ya, z)];
      if (s < 0) r.reverse();
      quad4(out, 'roof', r[0], r[1], r[2], r[3], CONCRETE_D);
    }
  }
  quad4(out, 'roof', P(115, 10.5, z1), P(115, 10.5, z0), P(115, 11, z0), P(115, 11, z1), CONCRETE_D);
  quad4(out, 'roof', P(back, 14.9, z0), P(back, 14.9, z1), P(back, 15.4, z1), P(back, 15.4, z0), CONCRETE_D);
  // The back wall and the steps of benches before it.
  abox(out, 'concrete', [96.6, DEEP, z0], [back + 0.8, 15.2, z1], CONCRETE_D, { bottom: false });
  const n = pick(detail, 0, 3, 6, 10);
  for (let i = 0; i < n; i++) {
    const a = lerp(back + 0.8, 121.6, i / n),
      b = lerp(back + 0.8, 121.6, (i + 1) / n);
    const y = lerp(9.6, 3.8, i / (n - 1)),
      under = i + 1 < n ? lerp(9.6, 3.8, (i + 1) / (n - 1)) : DEEP,
      za = z0 + 1.6,
      zb = z1 - 1.6,
      color = i % 2 ? BENCH : CONCRETE_B;
    quad4(out, 'concrete', P(a, y, zb), P(b, y, zb), P(b, y, za), P(a, y, za), color);
    quad4(out, 'concrete', P(b, under, zb), P(b, under, za), P(b, y, za), P(b, y, zb), color);
    quad4(out, 'concrete', P(a, DEEP, zb), P(b, DEEP, zb), P(b, y, zb), P(a, y, zb), color);
    quad4(out, 'concrete', P(b, DEEP, za), P(a, DEEP, za), P(a, y, za), P(b, y, za), color);
  }
  if (detail > 1) for (let i = 0; i <= 8; i++) stick(out, 'steel', P(114, 3, lerp(z0 + 2, z1 - 2, i / 8)), P(114, 10.8, lerp(z0 + 2, z1 - 2, i / 8)), 0.35, 0.35, UNDER);
}

// ---------------------------------------------------------------- the pitch
function field(out, detail) {
  const step = pick(detail, 0.3, 0.25, 0.12, 0.08);
  const box = (x0, z0, x1, z1, y, color) => quad4(out, 'ground', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  // The apron passes under the front of the seats.
  box(-44, -62.5, 44, 63.2, FLOOR, APRON);
  const y = FLOOR + step,
    stripes = pick(detail, 1, 6, 14, 14),
    gx = 36,
    gz = 55;
  for (let i = 0; i < stripes; i++) box(-gx, lerp(-gz, gz, i / stripes), gx, lerp(-gz, gz, (i + 1) / stripes), y, i % 2 ? GRASS_B : GRASS);
  if (!detail) return;
  const yl = y + step,
    w = pick(detail, 0, 0.35, 0.22, 0.14);
  const bar = (x0, z0, x1, z1) => box(x0 - (x0 === x1 ? w / 2 : 0), z0 - (z0 === z1 ? w / 2 : 0), x1 + (x0 === x1 ? w / 2 : 0), z1 + (z0 === z1 ? w / 2 : 0), yl, LINE);
  const frame = (x0, z0, x1, z1) => {
    bar(x0, z0, x1, z0);
    bar(x0, z1, x1, z1);
    bar(x0, z0, x0, z1);
    bar(x1, z0, x1, z1);
  };
  frame(-34, -52.5, 34, 52.5);
  bar(-34, 0, 34, 0);
  const arc = (x, z, r, a0, a1, n) => {
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, i / n),
        b = lerp(a0, a1, (i + 1) / n),
        q = (t, e) => [x + Math.cos(t) * (r + e), yl, z + Math.sin(t) * (r + e)];
      quad4(out, 'ground', q(a, w / 2), q(a, -w / 2), q(b, -w / 2), q(b, w / 2), LINE);
    }
  };
  arc(0, 0, 9.15, 0, Math.PI * 2, pick(detail, 0, 12, 24, 40));
  if (detail < 2) return;
  for (const m of [-1, 1]) {
    const e = 52.5 * m;
    for (const [deep, wide] of [[16.5, 20.16], [5.5, 9.16]]) frame(-wide, Math.min(e, e - deep * m), wide, Math.max(e, e - deep * m));
    const mid = (-m * Math.PI) / 2;
    arc(0, e - 11 * m, 9.15, mid - 0.925, mid + 0.925, pick(detail, 0, 0, 6, 12));
    if (detail < 3) continue;
    for (const x of [-3.72, 3.72]) stick(out, 'steel', [x, FLOOR, e], [x, FLOOR + 2.6, e], 0.12, 0.12, LINE);
    stick(out, 'steel', [-3.78, FLOOR + 2.6, e], [3.78, FLOOR + 2.6, e], 0.12, 0.12, LINE);
  }
  // Advertising boards along the lines, plain.
  if (detail > 2)
    for (const [x0, z0, x1, z1] of [[-38.6, -50, -38.3, 50], [38.3, -50, 38.6, 50], [-32, -57.2, 32, -56.9], [-32, 57.4, 32, 57.7]]) abox(out, 'steel', [x0, FLOOR - 0.1, z0], [x1, FLOOR + 1, z1], x0 < -38 || x0 > 38 ? BANNER : YELLOW_B, { bottom: false });
}

function build(out, detail) {
  bowl(out, detail);
  roof(out, detail);
  frames(out, detail);
  longSide(out, detail, 'E');
  longSide(out, detail, 'W');
  southSide(out, detail);
  northSide(out, detail);
  for (const name of ORDER) corner(out, detail, name);
  oldStand(out, detail);
  if (detail > 1)
    // Paving under the open corners.
    for (const [name, y] of [['SE', 1.4], ['SW', 0.1], ['NW', 1.4], ['NE', 4.4]]) {
      const [a, , b, , c] = CORNER[name];
      const sx = Math.sign(b[0]),
        sz = Math.sign(b[1]);
      prism(out, 'ground', [a, CORNER[name][1], b, CORNER[name][3], c, [sx * 62, sz * 80]].map(([x, z]) => [x - sx * 1.5, z - sz * 1.5]), DEEP, y, PAVING);
    }
  field(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles, grade: -2.6, bowl: true, ground: ['ground'] }), { over: ['concrete', 'seat', 'roof', 'steel', 'glass', 'ground'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
