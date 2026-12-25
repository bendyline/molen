/** Original expo podium with its glazed galleries, sail-roofed wings, silver ribbon and ceremonial portico. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  arches,
  canopy,
  core,
  entryDeck,
  floorPlate,
  gardenBeds,
  ribbonSection,
  shellApertures,
  southBox,
  towerWings,
} from './alignment.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.12, roughness: 0.58 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.1, roughness: 0.65 },
  deck: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  grove: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0.19, roughness: 0.35 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', metallic: 0.2, roughness: 0.76 },
};
const silver = rgb('d6d4cb');
const cladding = rgb('a39d92');
const cladDark = rgb('8a857c');
const lowerSilver = rgb('a9a69d');
const white = rgb('e6e3d8');
const concrete = rgb('b1ab9d');
const sandWall = rgb('b9a78a');
const sail = rgb('bfa47e');
const cream = rgb('d8cbb0');
const tanPanel = rgb('bda271');
const timber = rgb('765447');
const glass = rgb('6b8792');
const darkGlass = rgb('4d5f68');
const galleryGlass = rgb('54646a');
const gardenLow = rgb('6d7c4f');
const gardenMid = rgb('5f7549');
const gardenHigh = rgb('4e6a44');
const turf = rgb('83935d');
const pathColor = rgb('b3a78f');
const water = rgb('527175');
const canopyTop = rgb('b4c2c5');
const terraceY = 44;
const galleryFloor = [27.1, 28.6];
const plinthY = 13.6;

function face(out, key, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const oriented =
    normal.reduce((sum, n, i) => sum + n * direction[i], 0) >= 0 ? points : [...points].reverse();
  if (oriented.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      oriented,
      normalFor(...oriented),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, oriented, normalFor(...oriented.slice(0, 3)), color);
}
const up = [0, 1, 0],
  down = [0, -1, 0];
const front = [0, 0, 1],
  back = [0, 0, -1];
const side = [1, 0, 0];
const lift = ([x, y, z], dy) => [x, y + dy, z];
const mix = (a, b, t) => a + (b - a) * t;
const shade = (color, f) => color.map((x) => x * f);

const hallTop = 42.6;
function podium(sink, detail) {
  const out = withFootprintCaps(sink);
  // Ground storey of stone, glass behind the galleries above it.
  extrude(out, 'deck', core, -5.4, plinthY, sandWall, { top: false });
  extrude(out, 'glass', core, plinthY, hallTop + 0.1, galleryGlass, { top: false });
  extrude(out, 'frame', floorPlate, hallTop, terraceY, cream, {
    topSlot: 'deck',
    topColor: concrete,
    bottom: detail.tier > 0,
  });
  // Parapet along the open west and east edges.
  if (detail.tier > 0)
    for (const [a, b, inward] of [
      [floorPlate.at(-1), floorPlate[0], 1],
      [floorPlate[9], floorPlate[8], -1],
    ])
      slab(out, 'frame', a, b, 0, 1.3 * inward, terraceY - 0.1, 46.65, cream);
  gallery(out, floorPlate.at(-1), floorPlate[0], 7.2, detail);
  gallery(out, floorPlate[9], floorPlate[8], -7.2, detail);
  // Metal-clad upper storey over the recessed south wall.
  extrude(out, 'roof', southBox, 21.6, terraceY + 0.9, cladding, {
    bottom: detail.tier > 0,
    topColor: shade(cladding, 1.1),
  });
  if (detail.tier > 0) {
    const count = detail.tier === 1 ? 5 : 20;
    for (let k = 1; k < count; k++) {
      const x = mix(-90, 178.7, k / count),
        z = 95 + ((x + 92) * 28.5) / 270.7;
      box(out, 'frame', [x - 0.35, 21.5, z - 0.4], [x + 0.35, terraceY + 1, z + 0.18], cladDark);
    }
  }
  // Doors and shop glass in the recessed wall below it.
  const bays = [0, 7, 12, 16][detail.tier];
  for (let k = 0; k < bays; k++) {
    const at = (t) => {
      const x = mix(-88, 172, t);
      return [x, 74.3 + ((x + 99) * 27.2) / 277.7 + 0.12];
    };
    const [x0, z0] = at((k + 0.18) / bays),
      [x1, z1] = at((k + 0.82) / bays);
    face(
      out,
      'glass',
      [
        [x0, 0.6, z0],
        [x1, 0.6, z1],
        [x1, 9.4, z1],
        [x0, 9.4, z0],
      ],
      front,
      darkGlass,
    );
  }
  // Upper storey between the west gallery and the ribbon: metal cladding, then perforated tan panels.
  const upper = [
    [17, 16, cladding],
    [16, 15, cladding],
    [15, 14, tanPanel],
    [13, 12, tanPanel],
  ];
  for (const [i, j, color] of upper) {
    slab(out, 'frame', core[i], core[j], -0.5, 0.35, 20.2, hallTop + 0.05, color);
    if (detail.tier > 0) slab(out, 'glass', core[i], core[j], -0.4, 0.14, 2.2, 20.2, glass);
  }
}
/** Upright slab along a to b between two depths measured to the right-hand side of the walk. */
function slab(out, key, a, b, d0, d1, y0, y1, color) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const [lo, hi] = d0 < d1 ? [d0, d1] : [d1, d0];
  const p = (q, d, y) => [q[0] + n[0] * d, y, q[1] + n[1] * d];
  const N = [n[0], 0, n[1]],
    M = [-n[0], 0, -n[1]],
    T = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l],
    B = T.map((v) => -v);
  face(out, key, [p(a, hi, y0), p(b, hi, y0), p(b, hi, y1), p(a, hi, y1)], N, color);
  face(out, key, [p(a, lo, y0), p(b, lo, y0), p(b, lo, y1), p(a, lo, y1)], M, color);
  face(out, key, [p(b, lo, y0), p(b, hi, y0), p(b, hi, y1), p(b, lo, y1)], T, color);
  face(out, key, [p(a, lo, y0), p(a, hi, y0), p(a, hi, y1), p(a, lo, y1)], B, color);
  face(out, key, [p(a, lo, y1), p(a, hi, y1), p(b, hi, y1), p(b, lo, y1)], up, color);
  face(out, key, [p(a, lo, y0), p(a, hi, y0), p(b, hi, y0), p(b, lo, y0)], down, color);
}
/** Two storeys of slender columns in front of the glass, closed by a slatted wall at the north end. */
function gallery(out, a, b, depth, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
    N = [-n[0] * Math.sign(depth), 0, -n[1] * Math.sign(depth)];
  slab(out, 'frame', a, b, 0, depth, galleryFloor[0], galleryFloor[1], cream);
  slab(out, 'deck', a, b, 0, depth, -5.4, plinthY, sandWall);
  // 21 bays, as counted on the photograph; the far level draws every third column three times as wide.
  const bays = [6, 21, 21, 21][detail.tier],
    w = detail.tier === 0 ? 1.7 : 0.6;
  for (let k = 0; k <= bays; k++) {
    const [x, z] = at((0.02 * (bays - 2 * k)) / bays + k / bays);
    const p = (s, y, d = 0.5) => [
      x + ((b[0] - a[0]) / l) * s + n[0] * d * Math.sign(depth),
      y,
      z + ((b[1] - a[1]) / l) * s + n[1] * d * Math.sign(depth),
    ];
    for (const [y0, y1] of [
      [plinthY, galleryFloor[0]],
      [galleryFloor[1], hallTop],
    ]) {
      face(out, 'frame', [p(-w, y0), p(w, y0), p(w, y1), p(-w, y1)], N, cream);
      if (detail.tier < 2) continue;
      const T = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l];
      const D = 0.5 + 2 * w;
      face(out, 'frame', [p(w, y0), p(w, y0, D), p(w, y1, D), p(w, y1)], T, cream);
      face(
        out,
        'frame',
        [p(-w, y0), p(-w, y0, D), p(-w, y1, D), p(-w, y1)],
        T.map((v) => -v),
        cream,
      );
      face(
        out,
        'frame',
        [p(-w, y0, D), p(w, y0, D), p(w, y1, D), p(-w, y1, D)],
        N.map((v) => -v),
        shade(cream, 0.8),
      );
    }
  }
  // Pale transoms on the set-back glass.
  if (detail.tier > 1)
    for (const y of [18.4, 23.2, 33.4, 38.2])
      slab(out, 'frame', at(0.03), at(0.97), depth * 0.93, depth * 1.1, y, y + 0.5, lowerSilver);
  // The closed north end: pale slats over a dark ground.
  const north = b,
    s = Math.sign(depth);
  const q = (d) => [north[0] + n[0] * d * s, north[1] + n[1] * d * s];
  const from = q(0.02),
    to = q(21.4);
  slab(
    out,
    'deck',
    from,
    to,
    -0.9 * s,
    0,
    -5.4,
    hallTop + 0.05,
    detail.tier ? shade(cladDark, 0.72) : shade(cream, 0.84),
  );
  const slats = [0, 4, 14, 18][detail.tier];
  for (let k = 0; k < slats; k++) {
    const y0 = mix(0.4, hallTop, k / slats),
      h = ((hallTop - 0.4) / slats) * 0.66;
    slab(out, 'frame', from, to, -1.2 * s, -0.85 * s, y0, y0 + h, cream);
  }
  if (detail.tier === 0) return;
  // The open south end carries a frame around each storey.
  const south = (d) => [a[0] + n[0] * d * s, a[1] + n[1] * d * s];
  slab(out, 'frame', south(6.1), south(7.3), -0.9 * s, 0, plinthY, hallTop, cream);
}

/** Smooth 0 to 1 weight of the falling front, where the east edge ends eight meters farther south. */
const fall = (z) => Math.max(0, Math.min(1, (z - 10) / 75));
// The silver ribbon fills the gap between the two mapped roof gardens: its edges are straight-line
// fits to the east edge of OSM way 582138512 and the west edge of OSM way 1016020304.
const leftAt = (z) => -183.363 + (z + 167) * 0.03804;
const rightAt = (z) => -98.094 + (z + 167) * 0.03791;
function profile(z) {
  const j = ribbonSection.findIndex(([station]) => station >= z - 1e-6);
  if (j <= 0) return ribbonSection[0][1];
  const [a, lo] = ribbonSection[j - 1],
    [b, hi] = ribbonSection[j];
  return mix(lo, hi, (z - a) / (b - a));
}
function roofPoint(x, z, drop = 0) {
  const u = Math.max(0, Math.min(1, (x - leftAt(z)) / (rightAt(z) - leftAt(z))));
  const f = fall(z);
  // Below the crest of the falling front the thickness is measured inward, not down.
  const steep = Math.max(0, Math.min(1, (z - 72) / 16));
  return [
    x,
    profile(z) + 2.2 * Math.sin(Math.PI * u) * (1 - f) - drop * (1 - steep),
    z + 8.2 * u * f - drop * steep,
  ];
}
const thickness = 2.1;
function patch(out, xl0, xr0, z0, xl1, xr1, z1, divisions, soffit) {
  const steep = (z0 + z1) / 2 > 84;
  for (let i = 0; i < divisions; i++) {
    const a = i / divisions,
      b = (i + 1) / divisions;
    const p = [mix(xl0, xr0, a), z0],
      q = [mix(xl0, xr0, b), z0],
      r = [mix(xl1, xr1, b), z1],
      s = [mix(xl1, xr1, a), z1];
    face(
      out,
      'roof',
      [p, q, r, s].map((v) => roofPoint(...v)),
      steep ? front : up,
      shade(steep ? mixColor(silver, cladding, 0.7) : silver, 0.973 + (i % 5) * 0.006),
    );
    if (soffit)
      face(
        out,
        'roof',
        [p, q, r, s].map((v) => roofPoint(...v, thickness)),
        steep ? back : down,
        lowerSilver,
      );
  }
}
const mixColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
function shell(out, detail) {
  const holes = detail.tier === 0 ? [shellApertures[0], shellApertures[2]] : shellApertures;
  const keep = detail.tier === 0 ? [0, 2, 3, 5, 7, 10, 13, 15, 16, 18] : ribbonSection.keys();
  const marks = [...keep].map((i) => ribbonSection[i][0]);
  for (const [, z, , rz] of holes)
    for (let i = 0; i <= detail.hole; i++)
      marks.push(z - rz * Math.cos((i * Math.PI) / detail.hole));
  let rows = [...new Set(marks.map((z) => +z.toFixed(4)))].sort((a, b) => a - b);
  const within = (z) => holes.find(([, k, , rz]) => Math.abs(z - k) < rz - 1e-3);
  const half = (z, cz, r, rz) => r * Math.sqrt(Math.max(0, 1 - Math.pow((z - cz) / rz, 2)));
  if (detail.tier === 0) {
    // Far level: no station closer than four meters to an opening's own stations.
    const own = holes.flatMap(([, z, , rz]) =>
      Array.from(
        { length: detail.hole + 1 },
        (_, i) => z - rz * Math.cos((i * Math.PI) / detail.hole),
      ),
    );
    rows = rows.filter(
      (z) => own.some((o) => Math.abs(o - z) < 1e-3) || !own.some((o) => Math.abs(o - z) < 4),
    );
  }
  const soffit = true;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    const hole = within((a + b) / 2);
    if (hole) {
      const [x, z, r, rz] = hole,
        ha = half(a, z, r, rz),
        hb = half(b, z, r, rz);
      const count = Math.max(1, Math.floor(detail.cross / 2));
      patch(out, leftAt(a), x - ha, a, leftAt(b), x - hb, b, count, soffit);
      patch(out, x + ha, rightAt(a), a, x + hb, rightAt(b), b, count, soffit);
      for (const s of [-1, 1]) {
        const p = [x + s * ha, a],
          q = [x + s * hb, b];
        face(
          out,
          'frame',
          [
            roofPoint(...p),
            roofPoint(...q),
            roofPoint(...q, thickness),
            roofPoint(...p, thickness),
          ],
          [-s, 0, 0],
          white,
        );
      }
    } else patch(out, leftAt(a), rightAt(a), a, leftAt(b), rightAt(b), b, detail.cross, soffit);
    for (const [edge, n] of [
      [leftAt, [-1, 0, 0]],
      [rightAt, side],
    ]) {
      const p = [edge(a), a],
        q = [edge(b), b];
      face(
        out,
        'frame',
        [roofPoint(...p), roofPoint(...q), roofPoint(...q, thickness), roofPoint(...p, thickness)],
        n,
        white,
      );
    }
  }
  // Dark lattice panels in both edge beams.
  if (detail.tier > 1)
    for (const [edge, s] of [
      [leftAt, -1],
      [rightAt, 1],
    ])
      for (let z = -164; z < 70; z += detail.tier === 2 ? 11 : 6.6) {
        const lo = z,
          hi = z + (detail.tier === 2 ? 6 : 3.6);
        const c = (w, d) => {
          const v = roofPoint(edge(w), w, d);
          return [v[0] + s * 0.06, v[1], v[2]];
        };
        face(out, 'glass', [c(lo, 0.5), c(hi, 0.5), c(hi, 1.6), c(lo, 1.6)], [s, 0, 0], darkGlass);
      }
  for (const [z, direction] of [
    [rows[0], back],
    [rows.at(-1), down],
  ])
    for (let k = 0; k < detail.cross; k++) {
      const p = [mix(leftAt(z), rightAt(z), k / detail.cross), z];
      const q = [mix(leftAt(z), rightAt(z), (k + 1) / detail.cross), z];
      face(
        out,
        'frame',
        [roofPoint(...p), roofPoint(...q), roofPoint(...q, thickness), roofPoint(...p, thickness)],
        direction,
        white,
      );
    }
  // The glazed wall under the raised north end.
  const z = -167.05,
    x0 = leftAt(z) + 2,
    x1 = rightAt(z) - 2;
  const wallTop = profile(-166.4) - thickness + 0.4;
  box(out, 'glass', [x0, terraceY - 0.05, -166.4], [x1, wallTop, -164.4], darkGlass);
  if (detail.tier > 0)
    for (let k = 0; k < (detail.tier === 1 ? 3 : 4); k++) {
      const y = [4.5, 14.5, 24.5, 34.5][k];
      box(out, 'frame', [x0 - 1, y, z - 0.35], [x1 + 1, y + 3.4, z + 0.6], cream);
    }
}

/** White arches of tapering section that carry both edges of the ribbon. */
function edgeArches(out, detail) {
  const steps = [1, 2, 6, 10][detail.tier];
  for (const [edge, s] of [
    [leftAt, 1],
    [rightAt, -1],
  ])
    for (const [z0, half] of arches) {
      const line = (t) => {
        const z = z0 + half * t,
          x = edge(z0) + s * 2.2;
        const top = roofPoint(edge(z0), z0)[1] - thickness + 0.25;
        return [x, mix(top, terraceY - 0.4, t * t * 0.86 + Math.abs(t) * 0.14), z];
      };
      const wide = (t) => (detail.tier === 0 ? 1.1 : 0.55 + 0.45 * Math.abs(t));
      const ring = (t) => {
        const [x, y, z] = line(t),
          w = wide(t);
        const e = 0.02,
          a = line(t - e),
          b = line(t + e);
        const l = Math.hypot(b[1] - a[1], b[2] - a[2]),
          n = [-(b[2] - a[2]) / l, (b[1] - a[1]) / l];
        return [
          [x - w, y - n[0] * w, z - n[1] * w],
          [x + w, y - n[0] * w, z - n[1] * w],
          [x + w, y + n[0] * w, z + n[1] * w],
          [x - w, y + n[0] * w, z + n[1] * w],
        ];
      };
      for (let k = -steps; k < steps; k++) {
        const a = ring(k / steps),
          b = ring((k + 1) / steps);
        const mid = (r) => [0, 1, 2].map((i) => (r[0][i] + r[2][i]) / 2);
        const c = mid(a).map((v, i) => (v + mid(b)[i]) / 2);
        for (let j = 0; j < 4; j++) {
          // The far levels draw the two broad sides only.
          if (detail.tier === 0 && j % 2 === 0) continue;
          const n = (j + 1) % 4,
            f = [a[j], b[j], b[n], a[n]];
          const m = [0, 1, 2].map((i) => (f[0][i] + f[1][i] + f[2][i] + f[3][i]) / 4 - c[i]);
          face(out, 'frame', f, m, white);
        }
      }
    }
}

/** Glass shell of the published 60 m width and 23.5 m rise on the roof garden. */
function dome(out, detail) {
  const [x, z] = shellApertures[0];
  const count = [8, 16, 24, 36][detail.tier],
    rings = [2, 3, 5, 7][detail.tier];
  const rise = 23.5,
    R = (30 * 30 + rise * rise) / (2 * rise),
    T = Math.asin(30 / R);
  const p = (a, t) => [
    x + R * Math.sin(t) * Math.cos(a),
    terraceY + rise - R * (1 - Math.cos(t)),
    z + R * Math.sin(t) * Math.sin(a),
  ];
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count,
      m = (a + b) / 2;
    for (let j = 0; j < rings; j++) {
      const t = (j * T) / rings,
        u = ((j + 1) * T) / rings,
        n = [Math.sin(u) * Math.cos(m), Math.cos(u), Math.sin(u) * Math.sin(m)];
      const color = shade(glass, 0.86 + ((i + j) % 4) * 0.05);
      const f = j === 0 ? [p(a, 0), p(a, u), p(b, u)] : [p(a, t), p(a, u), p(b, u), p(b, t)];
      face(out, 'glass', f, n, color);
    }
  }
}

/**
 * One wing: an upright block whose roof is a sail. A level ridge runs across the plan from the northwest to
 * the southeast corner, and from it the roof falls as a quarter ellipse to the other two corners. All four
 * walls end on that curve and carry window bands.
 */
function wing(out, { bounds: [x0, z0, x1, z1], height }, detail) {
  const foot = 44.6,
    n = [3, 6, 11, 18][detail.tier];
  const high = (s) => foot + (height - foot) * Math.sqrt(Math.max(0, 1 - s * s));
  const stations = Array.from({ length: n + 1 }, (_, i) => Math.sin((i * Math.PI) / (2 * n)));
  const u = (t) => mix(x0, x1, t),
    v = (t) => mix(z0, z1, t);
  for (let i = 0; i < n; i++) {
    const a = stations[i],
      b = stations[i + 1],
      ha = high(a),
      hb = high(b);
    const tone = shade(sail, 1.02 - 0.03 * (i % 2));
    for (const [p, q, r, s, d] of [
      [
        [u(0), ha, v(a)],
        [u(1 - a), ha, v(1)],
        [u(1 - b), hb, v(1)],
        [u(0), hb, v(b)],
        [-1, 1, 1],
      ],
      [
        [u(a), ha, v(0)],
        [u(1), ha, v(1 - a)],
        [u(1), hb, v(1 - b)],
        [u(b), hb, v(0)],
        [1, 1, -1],
      ],
    ])
      face(out, 'roof', i === n - 1 ? [p, q, r] : [p, q, r, s], d, tone);
    // The four walls, each from its own foot to the curve.
    const wall = (p, q, y, normal) =>
      face(
        out,
        'deck',
        [
          [p[0], y, p[1]],
          [q[0], y, q[1]],
          [q[0], hb, q[1]],
          [p[0], ha, p[1]],
        ],
        normal,
        cream,
      );
    wall([u(0), v(a)], [u(0), v(b)], -4.4, [-1, 0, 0]);
    wall([u(1), v(1 - a)], [u(1), v(1 - b)], -4.4, side);
    wall([u(a), v(0)], [u(b), v(0)], -4.4, back);
    wall([u(1 - a), v(1)], [u(1 - b), v(1)], terraceY - 0.4, front);
  }
  // Window bands: storeys of 4.1 m, drawn as one band for several storeys on the lower levels.
  const pitch = [16.4, 6.15, 4.1, 4.1][detail.tier],
    share = 0.62,
    off = 0.14;
  for (let y = 3.4; y < height - 0.5 * pitch; y += pitch) {
    const top = y + pitch * share;
    const curve = (h) =>
      h <= foot ? 1 : Math.sqrt(Math.max(0, 1 - ((h - foot) / (height - foot)) ** 2));
    const e = [curve(y + 1.3), curve(top + 1.3)];
    const wide = Math.min(1, e[0]),
      thin = Math.min(1, e[1]);
    const mx = 1.3 / (x1 - x0),
      mz = 1.3 / (z1 - z0);
    if (thin * (z1 - z0) < 4) continue;
    const band = (at, normal) =>
      face(
        out,
        'glass',
        [
          [...at(0), y],
          [...at(1), y],
          [...at(2), top],
          [...at(3), top],
        ].map(([x, z, h]) => [x + normal[0] * off, h, z + normal[2] * off]),
        normal,
        darkGlass,
      );
    band((i) => [x0, v(i === 0 || i === 3 ? mz : (i === 1 ? wide : thin) - mz)], [-1, 0, 0]);
    if (detail.tier > 0)
      band((i) => [x1, v(i === 0 || i === 3 ? 1 - mz : 1 - (i === 1 ? wide : thin) + mz)], side);
    band((i) => [u(i === 0 || i === 3 ? mx : (i === 1 ? wide : thin) - mx), z0], back);
    if (y > terraceY)
      band((i) => [u(i === 0 || i === 3 ? 1 - mx : 1 - (i === 1 ? wide : thin) + mx), z1], front);
  }
}

function grove(out, x, z, r, h, color) {
  const Y = terraceY + 0.26;
  const t = [x, Y + h, z],
    b = [x, Y + 0.34, z];
  const rim = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return [x + r * Math.cos(a), Y + h * 0.58, z + r * Math.sin(a)];
  });
  for (let k = 0; k < rim.length; k++) {
    const a = rim[k],
      q = rim[(k + 1) % rim.length];
    face(out, 'grove', [t, a, q], up, color);
    face(out, 'grove', [b, a, q], down, shade(color, 0.86));
  }
}
function gardens(sink, detail) {
  const out = withFootprintCaps(sink);
  for (const [i, bed] of gardenBeds.entries()) {
    const xs = bed.map((p) => p[0]),
      zs = bed.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs);
    const z0 = Math.min(...zs),
      z1 = Math.max(...zs);
    extrude(out, 'grove', bed, terraceY - 0.05, terraceY + 0.26, detail.tier ? turf : gardenMid);
    if (!detail.tier) continue;
    // Dense planting on a jittered grid, thinner along the path; the photographs show closed tree crowns.
    const step = [0, 33, 17.5, 13.2][detail.tier];
    let k = i;
    for (let x = x0 + step * 0.4; x < x1; x += step)
      for (let z = z0 + step * 0.4; z < z1; z += step) {
        k++;
        const px = x + 0.24 * step * Math.sin(k * 2.61),
          pz = z + 0.24 * step * Math.sin(k * 1.73 + 1);
        const r = step * (0.27 + 0.05 * (k % 3));
        if (!inside(bed, px, pz) || Math.abs(px - mix(x0, x1, 0.7)) < r + 1.8) continue;
        const [cx, cz, a, b] = pond(xs, zs);
        if (((px - cx) / (a + r)) ** 2 + ((pz - cz) / (b + r)) ** 2 < 1) continue;
        grove(sink, px, pz, r, 5 + (k % 4) * 1.1, [gardenLow, gardenHigh, gardenMid][k % 3]);
      }
    const path = mix(x0, x1, 0.7);
    face(
      out,
      'deck',
      [
        [path - 1.5, 44.52, mix(z0, z1, 0.1)],
        [path + 1.5, 44.52, mix(z0, z1, 0.1)],
        [path + 1.5, 44.52, mix(z0, z1, 0.9)],
        [path - 1.5, 44.52, mix(z0, z1, 0.9)],
      ],
      up,
      pathColor,
    );
    const [cx, cz, a, b] = pond(xs, zs);
    const ring = Array.from({ length: 12 }, (_, j) => [
      cx + a * Math.cos((j * Math.PI) / 6),
      cz + b * Math.sin((j * Math.PI) / 6),
    ]);
    extrude(out, 'glass', ring, terraceY + 0.2, terraceY + 0.62, water);
  }
}
// Generic garden layout: per mapped garden, one straight path along its length at 20% of its width east of
// center, and one oval pond 15% of its width west of center.
function pond(xs, zs) {
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return [mix(x0, x1, 0.35), mix(z0, z1, 0.5), 0.12 * (x1 - x0), 0.06 * (z1 - z0)];
}
function inside(ring, x, z) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
  }
  return odd;
}

function entryPiers(out, x, z, sign, detail) {
  const low = 2.43,
    high = 17.14;
  const n = [1, 4, 8, 8][detail.tier];
  const ring = (t) => {
    const center = x + sign * 3.15 * Math.sin(Math.PI * t);
    const half = 1.35 + 1.0 * Math.abs(2 * t - 1);
    return [
      [center - half, low + (high - low) * t, z - 1.38],
      [center - half, low + (high - low) * t, z + 1.38],
      [center + half, low + (high - low) * t, z + 1.38],
      [center + half, low + (high - low) * t, z - 1.38],
    ];
  };
  for (let k = 0; k < n; k++) {
    const a = ring(k / n),
      b = ring((k + 1) / n);
    for (let j = 0; j < a.length; j++) {
      const next = (j + 1) % a.length;
      face(
        out,
        'frame',
        [a[j], b[j], b[next], a[next]],
        [[-1, 0, 0], front, [1, 0, 0], back][j],
        white,
      );
    }
  }
}
function frontEntry(sink, detail) {
  const out = withFootprintCaps(sink);
  extrude(out, 'deck', entryDeck, -4.2, 2.4, concrete, { topColor: shade(concrete, 1.12) });
  extrude(out, detail.tier ? 'glass' : 'frame', canopy, 17.25, 17.67, detail.tier ? glass : white, {
    topColor: canopyTop,
    bottom: detail.tier > 0,
  });
  const xs = canopy.map((p) => p[0]),
    zs = canopy.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (const z of detail.tier ? [92.4, 105.4, 117.1] : [92.4, 117.1]) {
    entryPiers(out, x0 + 4, z, 1, detail);
    entryPiers(out, x1 - 4, z, -1, detail);
    if (detail.tier > 0)
      box(out, 'bronze', [x0 + 1.8, 16.25, z - 1.2], [x1 - 1.8, 17.3, z + 1.2], timber);
  }
  const bands = [0, 11, 28, 42][detail.tier];
  for (let i = 0; i < bands; i++) {
    const x = mix(x0 + 1, x1 - 1, i / (bands - 1));
    box(out, 'frame', [x - 0.3, 17.05, z0], [x + 0.3, 17.65, z1], white);
  }
  if (detail.tier > 0)
    for (const z of [z0, z1])
      box(out, 'frame', [x0, 17.23, z - 0.42], [x1, 17.98, z + 0.42], white);
  if (detail.tier === 0) return;
  const door = 88.5;
  box(out, 'bronze', [x0 + 8, 2.39, door - 0.55], [x1 - 7, 15.0, door], timber);
  box(out, 'glass', [x0 + 9.5, 2.42, door + 0.02], [x1 - 8.5, 14.25, door + 0.35], darkGlass);
  for (let i = 0; i < (detail.tier ? 7 : 0); i++) {
    const x = mix(x0 + 9.7, x1 - 8.6, i / 6);
    box(out, 'bronze', [x - 0.11, 2.41, door + 0.21], [x + 0.11, 14.4, door + 0.55], timber);
  }
}

function build(out, detail) {
  podium(out, detail);
  for (const tower of towerWings) wing(out, tower, detail);
  gardens(out, detail);
  shell(out, detail);
  edgeArches(out, detail);
  dome(out, detail);
  frontEntry(out, detail);
}
export const buildSkyline = (out) => build(out, { tier: 0, hole: 3, cross: 2 });
export const buildDistrict = (out) => build(out, { tier: 1, hole: 5, cross: 4 });
export const buildStreet = (out) => build(out, { tier: 2, hole: 7, cross: 8 });
export const buildMaster = (out) => build(out, { tier: 3, hole: 10, cross: 12 });
