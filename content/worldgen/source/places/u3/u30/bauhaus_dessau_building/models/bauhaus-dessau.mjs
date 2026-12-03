import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.79 },
  curtain: {
    slot: 'window',
    localRef: 'palette:#acc0ca',
    name: 'tinted clear workshop glass',
    roughness: 0.22,
    metallic: 0.03,
    alphaMode: 'BLEND',
    baseColorFactor: [0.77, 0.86, 0.94, 0.42],
    doubleSided: true,
  },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.84 },
};

const styles = Object.fromEntries(
  Object.entries({
    cream: 'd7d4c9',
    bright: 'e0dfd6',
    trim: 'd4d3cb',
    gray: '808481',
    dark: '4d5050',
    darkRoof: '4d5151',
    base: '858882',
    roofEdge: '605f5c',
    frame: '303a3f',
    pane: '647880',
    interior: '454b4a',
    slab: 'a3a5a0',
    letter: 'f1eee0',
    door: '6c543c',
    readable: 'c5cac6',
  }).map(([k, v]) => [k, rgb(v)]),
);
const sharedUv = [
  [0.35, 0.39],
  [0.64, 0.39],
  [0.64, 0.63],
  [0.35, 0.63],
];
const interpolate = (a, b, t) => a + (b - a) * t;
const point = ([x, z], y) => [x, y, z];

function face(part, i) {
  const a = part.ring[i],
    b = part.ring[(i + 1) % part.ring.length];
  const ccw = outwardRing(part.ring)[0] === part.ring[0];
  return ccw ? wallFace(a, b) : wallFace(b, a);
}

function cap(out, ring, y, role, color, top = true) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => ring[j]);
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = (ccw === top ? [a, b, c] : [a, c, b]).map((p) => point(p, y));
    tri(out, role, p, q, r, color);
  }
}

function strip(out, F, a, b, y0, y1, depth, role, color) {
  const P = F.P;
  quad4(out, role, P(a, y0, depth), P(b, y0, depth), P(b, y1, depth), P(a, y1, depth), color);
}

function pane(out, F, a, b, lo, hi, glass = 'glazing', surface = 0.021) {
  const P = F.P;
  out.addQuad(
    glass,
    'metric:uv',
    [P(a, lo, surface), P(b, lo, surface), P(b, hi, surface), P(a, hi, surface)],
    [F.normal[0], 0, F.normal[1]],
    sharedUv,
    styles.pane,
  );
}

function ribbon(out, F, lo, hi, count, detail, { start = 0.49, end = F.length - 0.49 } = {}) {
  if (end - start < 0.15) return;
  if (detail === 0) {
    pane(out, F, start, end, lo, hi);
    return;
  }
  if (detail === 1) {
    strip(out, F, start - 0.075, end + 0.075, lo - 0.08, hi + 0.085, 0.014, 'steel', styles.frame);
    pane(out, F, start, end, lo, hi, 'glazing', 0.025);
    const divisions = Math.min(4, count);
    for (let j = 1; j < divisions; j++) {
      const x = interpolate(start, end, j / divisions);
      strip(out, F, x - 0.032, x + 0.032, lo, hi, 0.043, 'steel', styles.frame);
    }
    return;
  }
  fbox(
    out,
    'steel',
    F,
    start - 0.075,
    end + 0.075,
    lo - 0.08,
    hi + 0.085,
    -0.032,
    0.026,
    styles.frame,
  );
  pane(out, F, start, end, lo, hi, 'glazing', 0.045);
  if (detail > 0) {
    for (let j = 1; j < count; j++) {
      const x = interpolate(start, end, j / count);
      fbox(out, 'steel', F, x - 0.026, x + 0.026, lo, hi, 0.046, 0.084, styles.frame);
    }
    if (detail > 1)
      fbox(
        out,
        'steel',
        F,
        start,
        end,
        interpolate(lo, hi, 0.6) - 0.019,
        interpolate(lo, hi, 0.6) + 0.019,
        0.046,
        0.084,
        styles.frame,
      );
  }
}

function buildingWall(out, F, ground, top, color, detail) {
  strip(out, F, 0, F.length, ground - 0.17, 0.52, 0, 'base', styles.base);
  strip(out, F, 0, F.length, 0.52, top, 0, 'plaster', color);
  if (detail > 0)
    fbox(out, 'steel', F, 0, F.length, top - 0.068, top + 0.016, -0.077, 0.051, styles.roofEdge);
}

function prominentGlazing(out, F, top, detail) {
  const start = 0.13,
    end = F.length - 0.13,
    lo = 0.68,
    hi = top - 0.4;
  const bands = [1.18, 4.6, 8.7, 12.49];
  strip(out, F, 0, F.length, -0.52, lo, 0, 'base', styles.base);
  strip(out, F, 0, F.length, hi, top, 0, 'plaster', styles.bright);
  if (detail > 1) {
    strip(out, F, 0, F.length, lo, hi, -1.62, 'plaster', styles.interior);
    for (const y of bands)
      fbox(out, 'base', F, start, end, y - 0.12, y + 0.14, -1.7, -0.31, styles.slab, {
        bottom: true,
      });
  }
  pane(out, F, start, end, lo, hi, detail > 1 ? 'curtain' : 'glazing', 0.02);
  const bays =
    detail === 0
      ? Math.ceil(F.length / 9)
      : Math.ceil(F.length / (detail === 1 ? 3.8 : detail === 2 ? 2.42 : 1.74));
  if (detail > 0)
    for (let j = 0; j <= bays; j++) {
      const x = interpolate(start, end, j / bays),
        heavy = detail > 1 && j % 3 === 0;
      const w = heavy ? 0.105 : 0.044;
      fbox(out, 'steel', F, x - w, x + w, lo, hi, 0, heavy ? 0.091 : 0.065, styles.frame);
      if (heavy) fbox(out, 'base', F, x - 0.21, x + 0.21, lo, hi, -1.42, -1.17, styles.slab);
    }
  for (const y of bands)
    fbox(out, 'steel', F, start, end, y - 0.051, y + 0.052, 0.027, 0.081, styles.frame);
  if (detail > 1)
    for (const y of [2.41, 3.62, 5.81, 7.42, 9.93, 11.17])
      fbox(out, 'steel', F, start, end, y - 0.021, y + 0.021, 0.024, 0.055, styles.frame);
}

const glyphs = {
  B: [
    [
      [0.15, 0],
      [0.15, 1],
      [0.57, 1],
      [0.8, 0.9],
      [0.8, 0.62],
      [0.59, 0.53],
      [0.15, 0.53],
    ],
    [
      [0.59, 0.53],
      [0.83, 0.42],
      [0.84, 0.16],
      [0.66, 0],
      [0.15, 0],
    ],
  ],
  A: [
    [
      [0.13, 0],
      [0.13, 0.65],
      [0.24, 0.88],
      [0.42, 1],
      [0.66, 0.99],
      [0.84, 0.78],
      [0.86, 0],
    ],
    [
      [0.13, 0.37],
      [0.86, 0.37],
    ],
  ],
  U: [
    [
      [0.13, 1],
      [0.13, 0.35],
      [0.2, 0.11],
      [0.37, 0],
      [0.63, 0],
      [0.81, 0.13],
      [0.87, 0.36],
      [0.87, 1],
    ],
  ],
  H: [
    [
      [0.13, 0],
      [0.13, 1],
    ],
    [
      [0.87, 0],
      [0.87, 1],
    ],
    [
      [0.13, 0.51],
      [0.87, 0.51],
    ],
  ],
  S: [
    [
      [0.85, 0.84],
      [0.69, 0.98],
      [0.38, 1],
      [0.16, 0.89],
      [0.12, 0.72],
      [0.21, 0.55],
      [0.75, 0.43],
      [0.88, 0.27],
      [0.82, 0.1],
      [0.63, 0],
      [0.34, 0],
      [0.13, 0.14],
    ],
  ],
};

function sign(out, F, top, detail) {
  if (detail < 1) return;
  for (const [i, letter] of [...'BAUHAUS'].entries())
    for (const stroke of glyphs[letter]) {
      const points = stroke.map(([u, y]) =>
        F.P(0.72 + u * 0.9, top - 2.8 - i * 1.2 + y * 0.83, 0.11),
      );
      beamPath(out, 'steel', points, 0.145, 0.095, styles.letter);
    }
}

function workshop(out, part, top, detail) {
  const ground = Math.min(...part.ground) - site.terrainDatum;
  for (let i = 0; i < part.ring.length; i++) {
    const F = face(part, i);
    if (i === 4 || i === 9) prominentGlazing(out, F, top, detail);
    else {
      buildingWall(out, F, ground, top, i === 8 || i === 7 ? styles.gray : styles.cream, detail);
      if (i === 8 || i === 7 || i === 10 || i === 1) {
        for (const y of [2.05, 5.56, 9.22])
          ribbon(out, F, y, y + 1.39, detail > 1 ? 4 : 2, detail, {
            start: F.length * 0.42,
            end: Math.min(F.length - 0.37, F.length * 0.91),
          });
      }
      if (i === 8) sign(out, F, top, detail);
    }
    if (i === 8) {
      fbox(out, 'roof', F, 0.16, F.length * 0.51, 3.19, 3.34, -0.05, 1.17, styles.darkRoof, {
        bottom: true,
      });
      fbox(out, 'door', F, 0.53, 2.15, 0.12, 2.92, -0.02, 0.061, styles.dark);
      if (detail > 0) {
        pane(out, F, 0.69, 2.02, 1.34, 2.75, 'glazing', 0.069);
        fbox(out, 'steel', F, 1.35, 1.4, 0.1, 2.93, 0.069, 0.095, styles.frame);
      }
    }
    if (i === 12 || i === 0) ribbon(out, F, 1.15, 3.3, 4, detail);
  }
  const broad = face(part, 4),
    roofH = top + 0.08;
  if (detail > 0)
    fbox(
      out,
      'plaster',
      broad,
      Fraction(broad, 0.47),
      Fraction(broad, 0.57),
      roofH,
      roofH + 0.83,
      -9.1,
      -5.83,
      styles.cream,
      { bottom: true },
    );
}

const Fraction = (F, amount) => F.length * amount;

function school(out, part, top, detail) {
  const ground = Math.min(...part.ground) - site.terrainDatum;
  for (let i = 0; i < part.ring.length; i++) {
    const F = face(part, i);
    buildingWall(out, F, ground, top, styles.bright, detail);
    const count = Math.max(2, Math.floor(F.length / (detail === 3 ? 1.04 : 1.98)));
    for (const y of [1.28, 4.55, 7.87, 11.15]) ribbon(out, F, y, y + 1.83, count, detail);
  }
}

function bridge(out, part, top, detail) {
  const floor = site.bridgeUnderside;
  const points = part.ring;
  extrude(out, 'base', points, floor, floor + 0.31, styles.slab, { top: false });
  cap(out, points, floor, 'base', styles.base, false);
  for (let i = 0; i < points.length; i++) {
    const F = face(part, i);
    strip(out, F, 0, F.length, floor + 0.31, top, 0, 'plaster', styles.bright);
    if (i === 0 || i === 3) continue;
    const count = Math.floor(F.length / (detail === 3 ? 0.91 : 1.7));
    for (const y of [floor + 0.76, floor + 3.76])
      ribbon(out, F, y, Math.min(top - 0.48, y + 1.91), count, detail, {
        start: 0.095,
        end: F.length - 0.095,
      });
  }
}

function hall(out, part, top, detail) {
  const ground = Math.min(...part.ground) - site.terrainDatum;
  for (let i = 0; i < part.ring.length; i++) {
    const F = face(part, i);
    buildingWall(out, F, ground, top, styles.cream, detail);
    if (i === 1 || i === 3) {
      const bays = Math.ceil(F.length / 1.3);
      ribbon(out, F, 2.54, 5.32, bays, detail);
      if (detail > 0) ribbon(out, F, 0.35, 1.55, bays, detail);
      fbox(out, 'roof', F, 0.21, F.length - 0.2, 5.57, 5.74, -0.072, 0.88, styles.cream, {
        bottom: true,
      });
    }
  }
}

function prellerhaus(out, part, top, detail) {
  const ground = Math.min(...part.ground) - site.terrainDatum;
  for (let i = 0; i < part.ring.length; i++) {
    const F = face(part, i);
    buildingWall(out, F, ground, top, styles.bright, detail);
    if (i === 0 || F.length < 3.8) continue;
    const count = Math.round(F.length / 3.04),
      w = F.length / count;
    for (const y of [1.21, 4.5, 7.76, 11.02, 14.35])
      for (let j = 0; j < count; j++) {
        const a = (j + 0.23) * w,
          b = (j + 0.78) * w;
        ribbon(out, F, y, y + 1.81, detail > 1 ? 3 : 1, detail, { start: a, end: b });
        if (i !== 3 || y < 3 || detail === 0) continue;
        const p0 = a - 0.17,
          p1 = b + 0.17;
        fbox(out, 'plaster', F, p0, p1, y - 0.14, y + 0.046, -0.03, 1.06, styles.trim, {
          bottom: true,
        });
        if (detail === 3) {
          fbox(out, 'steel', F, p0, p1, y + 0.94, y + 0.987, 0.965, 1.013, styles.frame);
          fbox(out, 'steel', F, p0, p1, y + 0.53, y + 0.572, 0.967, 1.012, styles.frame);
          for (const x of [p0 + 0.055, p1 - 0.055])
            fbox(out, 'steel', F, x - 0.025, x + 0.025, y, y + 0.978, 0.99, 1.038, styles.frame);
        }
      }
  }
}

const shells = {
  technicalSchool: school,
  administrativeBridge: bridge,
  workshop,
  auditorium: hall,
  prellerhaus,
};
function build(out, detail) {
  for (const part of site.parts) {
    const top = site.roofHeights[part.name];
    shells[part.name](out, part, top, detail);
    cap(out, part.ring, top, 'roof', styles.darkRoof);
  }
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
