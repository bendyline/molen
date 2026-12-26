/**
 * CIBC Square on its OpenStreetMap outline. Each tower is two offset glass volumes, one a crown
 * step lower than the other, joined by a dark recess. Every broad face is a shallow V in plan,
 * folded into the ten-storey diamond pattern with pale ribs on the diagonals, and rises past the
 * roof as a clear notched crown. Podiums, canopies and the park deck follow the mapped parts.
 * Local frame: +Z runs down Bay Street (south), -X faces Bay Street.
 */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  decks: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

// Upper halves of the diamonds lean to the street and look dark; lower halves catch the sky.
const upper = ['1f4768', '2a5a82', '32698f'].map(rgb);
const lower = ['4a88b3', '3b76a3', '5e9cc0'].map(rgb);
const crown = rgb('8fb9cc');
const crownBack = rgb('7ea6ba');
const recess = rgb('16324a');
const recessLine = rgb('3a6484');
const floorLine = rgb('1c3e5b');
const rib = rgb('c3cfd6');
const white = rgb('eef1f2');
const podiumGlass = rgb('4b6f82');
const podiumDark = rgb('2c3f4b');
const band = rgb('e2e6e6');
const paving = rgb('b7b8b0');
const fascia = rgb('c4c8c6');
const lawn = rgb('6f8a4c');
const hedge = rgb('4d6b39');
const canopyGlass = rgb('c5d6db');
const red = rgb('c41f3e');

const levels = {
  skyline: { cols: 2, ribs: false, floors: 0, mullions: 0, trees: 0, letters: false },
  district: { cols: 4, ribs: true, floors: 0, mullions: 15, trees: 8, letters: false },
  street: { cols: 4, ribs: true, floors: 2, mullions: 4.5, trees: 18, letters: true },
  closeup: { cols: 4, ribs: true, floors: 5, mullions: 3, trees: 34, letters: true },
};

/** Half diamond height: five storeys. The two volumes of a tower step down by one of these. */
const HALF = 21.05;
const CROWN = 5.3;
const NOTCH = 1.5;

/** One folded curtain-wall face from a to b (model metres), y0 to the roof at y1, plus its crown. */
function panel(out, a, b, y0, y1, options, { fins = [true, true], rows } = {}) {
  const F = wallFace(a, b);
  const L = F.length;
  const { cols } = options;
  const count = rows ?? Math.ceil((y1 - y0) / HALF - 0.05);
  const inset = (u) => -NOTCH * (1 - Math.abs((2 * u) / L - 1));
  const node = (j, k) => {
    const u = (L * j) / cols;
    const y = Math.max(y0, y1 - k * HALF);
    const relief = (j + k) % 2 === 1 && k > 0 && k < count && j > 0 && j < cols ? 0.75 : 0;
    return [u, y, inset(u) + relief];
  };
  const P = (n, lift = 0) => F.P(n[0], n[1], n[2] + lift);
  const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  for (let k = 0; k < count; k++) {
    for (let j = 0; j < cols; j++) {
      const [tl, tr, bl, br] = [node(j, k), node(j + 1, k), node(j, k + 1), node(j + 1, k + 1)];
      const falling = (j + k) % 2 === 0;
      const open = k === 0 && cols === 4 && (j === 1 || j === 2);
      // The two triangles of a cell belong to different diamonds, above and below the rib.
      const shade = (low) => {
        if (open && !low) return lower[1];
        const right = falling === low ? 0 : 1;
        const cj = j + right;
        const ck = k + (low ? 1 : 0);
        return (low ? upper : lower)[(cj + ck * 2 + right) % 3];
      };
      if (falling) {
        tri(out, 'glass', P(tl), P(bl), P(br), shade(true));
        tri(out, 'glass', P(tl), P(br), P(tr), shade(false));
      } else {
        tri(out, 'glass', P(bl), P(br), P(tr), shade(true));
        tri(out, 'glass', P(bl), P(tr), P(tl), shade(false));
      }
      const [p, q] = falling ? [tl, br] : [bl, tr];
      if (options.ribs && !open) {
        const du = q[0] - p[0];
        const dy = q[1] - p[1];
        const n = [(-dy / Math.hypot(du, dy)) * 0.2, (du / Math.hypot(du, dy)) * 0.2];
        const at = (r, s) => F.P(r[0] + s * n[0], r[1] + s * n[1], r[2] + 0.2);
        quad4(out, 'trim', at(p, -1), at(q, -1), at(q, 1), at(p, 1), rib);
      }
      for (let f = 1; f <= options.floors; f++) {
        const t = f / (options.floors + 1);
        const cuts = [lerp(tl, bl, t), falling ? lerp(tl, br, t) : lerp(tr, bl, t), lerp(tr, br, t)];
        for (let i = 0; i < 2; i++) {
          const [s, e] = [cuts[i], cuts[i + 1]];
          const at = (r, dy) => F.P(r[0], r[1] + dy, r[2] + 0.06);
          quad4(out, 'glass', at(s, -0.14), at(e, -0.14), at(e, 0.14), at(s, 0.14), floorLine);
        }
      }
    }
  }
  // Clear parapet: highest at the corners, dipping to the fold in the middle.
  const tip = (u) => y1 + CROWN - 2.7 * (1 - Math.abs((2 * u) / L - 1));
  for (const [u0, u1] of [
    [0, L / 2],
    [L / 2, L],
  ]) {
    const [d0, d1] = [inset(u0), inset(u1)];
    quad4(
      out,
      'glass',
      F.P(u0, y1, d0),
      F.P(u1, y1, d1),
      F.P(u1, tip(u1), d1),
      F.P(u0, tip(u0), d0),
      crown,
    );
    if (!options.mullions) continue;
    quad4(
      out,
      'glass',
      F.P(u1, y1, d1 - 0.3),
      F.P(u0, y1, d0 - 0.3),
      F.P(u0, tip(u0), d0 - 0.3),
      F.P(u1, tip(u1), d1 - 0.3),
      crownBack,
    );
  }
  // Returns from the panel edge to the body, with the pale vertical fin on the tower corners.
  for (const [i, u] of [0, L].entries()) {
    if (!fins[i] && !options.mullions) continue;
    const width = fins[i] ? 0.34 : 0.14;
    fbox(
      out,
      'trim',
      F,
      u - width,
      u + width,
      y0,
      y1 + CROWN + (fins[i] ? 0 : -0.3),
      -2.6,
      0.32,
      fins[i] ? white : rib,
    );
  }
  return F;
}

/** Sign letters as flat strokes on a facade; far levels keep one red bar of the same extent. */
function sign(out, F, u, y, d, height, options) {
  const h = height;
  const box = (u0, u1, y0, y1) => {
    if (options.floors > 2) fbox(out, 'trim', F, u + u0 * h, u + u1 * h, y + y0 * h, y + y1 * h, d, d + 0.3, red);
    else
      quad4(
        out,
        'trim',
        F.P(u + u0 * h, y + y0 * h, d + 0.3),
        F.P(u + u1 * h, y + y0 * h, d + 0.3),
        F.P(u + u1 * h, y + y1 * h, d + 0.3),
        F.P(u + u0 * h, y + y1 * h, d + 0.3),
        red,
      );
  };
  if (!options.letters) {
    box(0, 3.4, 0.2, 0.8);
    return;
  }
  const t = 0.24;
  const c = (s) => {
    box(s, s + t, 0, 1);
    box(s + t, s + 0.72, 1 - t, 1);
    box(s + t, s + 0.72, 0, t);
  };
  c(0);
  box(0.84, 0.84 + t, 0, 1);
  box(1.22, 1.22 + t, 0, 1);
  box(1.22 + t, 1.92, 1 - t, 1);
  box(1.22 + t, 1.92, 0.38, 0.62);
  box(1.22 + t, 1.92, 0, t);
  box(1.78, 1.98, 0.62, 1 - t);
  box(1.78, 1.98, t, 0.38);
  c(2.1);
  const diamond = [
    [3.02, 0.5],
    [3.3, 0],
    [3.72, 0],
    [4.0, 0.5],
    [3.72, 1],
    [3.3, 1],
  ].map(([a, b]) => F.P(u + a * h, y + b * h, d + 0.3));
  for (let i = 1; i < 5; i++) tri(out, 'trim', diamond[0], diamond[i], diamond[i + 1], red);
}

/** One tower. `at(u, v)` maps its own plan (v along the long axis, tall volume first) to the site. */
function tower(out, at, base, top, options) {
  const high = top - CROWN;
  const low = high - HALF;
  const ring = (u, v0, v1) => [at(-u, v0), at(u, v0), at(u, v1), at(-u, v1)];
  const foot = base - 7;
  extrude(out, 'glass', ring(17.6, -15.1, 16.2), foot, high, recess, { topColor: paving, topSlot: 'decks' });
  extrude(out, 'glass', ring(18.1, 16.2, 23.9), foot, low + 1.2, recess, {
    topColor: paving,
    topSlot: 'decks',
  });
  extrude(out, 'glass', ring(17.6, 23.9, 53.7), foot, low, recess, { topColor: paving, topSlot: 'decks' });
  const face = (a, b, y1, fins, rows) =>
    panel(out, at(...a), at(...b), rows ? y1 - HALF : base, y1, options, { fins, rows });
  // Tall volume: end, two long faces and the wall above the lower roof.
  const end = face([14.8, -17.4], [-14.8, -17.4], high, [false, false]);
  const west = face([-20, -15.4], [-20, 14.7], high, [true, false]);
  face([20, 14.7], [20, -15.4], high, [false, true]);
  const inner = face([-14.8, 18.9], [14.8, 18.9], high, [false, false], 1);
  // Lower volume.
  face([-20, 23.7], [-20, 53.3], low, [false, true]);
  face([20, 53.3], [20, 23.7], low, [true, false]);
  face([-14.8, 56], [14.8, 56], low, [false, false]);
  // Pale lines up the recess and the plant screens behind the crowns.
  if (options.mullions) {
    for (const s of [-1, 1]) {
      for (const v of [18, 20.6]) {
        const F = s < 0 ? wallFace(at(-18.1, 16.2), at(-18.1, 23.9)) : wallFace(at(18.1, 23.9), at(18.1, 16.2));
        const u = s < 0 ? v - 16.2 : 23.9 - v;
        fbox(out, 'trim', F, u - 0.1, u + 0.1, base, low + 1.2, 0, 0.14, recessLine);
      }
    }
    extrude(out, 'trim', ring(10.5, -10, 11), high, high + 2.4, recessLine);
    extrude(out, 'trim', ring(10.5, 27, 48), low, low + 2.4, recessLine);
  }
  return { end, west, inner, high, low };
}

function glassHall(out, plan, y0, y1, options, { roof = paving } = {}) {
  const ring = outwardRing(plan);
  if (!options.mullions) {
    extrude(out, 'glass', ring, y0, y1, podiumGlass, { topSlot: 'decks', topColor: roof });
    return;
  }
  extrude(out, 'glass', ring, y0, y1 - 1.2, podiumGlass, { top: false, bottom: y0 > 5 });
  extrude(out, 'trim', ring, y1 - 1.2, y1, band, { topSlot: 'decks', topColor: roof });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const n = Math.floor(F.length / options.mullions);
    for (let m = 1; m < n; m++) {
      const u = (F.length * m) / n;
      fbox(out, 'trim', F, u - 0.11, u + 0.11, Math.max(y0, 0), y1 - 1.2, 0, 0.18, podiumDark);
    }
    if (options.floors && F.length > 8)
      for (const y of [6, 12, 18]) {
        if (y > y0 + 2 && y < y1 - 3) fbox(out, 'trim', F, 0, F.length, y - 0.2, y + 0.2, 0, 0.12, podiumDark);
      }
  }
}

function canopy(out, x0, x1, z0, z1, posts, options) {
  const lip = options.mullions ? 0.4 : 0;
  abox(out, 'glass', [x0 + lip, 25.2, z0 + lip], [x1 - lip, 25.5, z1 - lip], canopyGlass);
  if (!options.mullions) return;
  const edges = [
    [x0, x0 + 0.5, z0, z1],
    [x1 - 0.5, x1, z0, z1],
    [x0 + 0.5, x1 - 0.5, z0, z0 + 0.5],
    [x0 + 0.5, x1 - 0.5, z1 - 0.5, z1],
  ];
  for (const [a, b, c, d] of edges) abox(out, 'trim', [a, 24.8, c], [b, 26, d], white);
  for (const [x, z] of posts) {
    abox(out, 'trim', [x - 0.45, -3, z - 0.45], [x + 0.45, 24.8, z + 0.45], white);
    abox(out, 'trim', [x0 + 0.5, 24.5, z - 0.25], [x1 - 0.5, 25.15, z + 0.25], white);
  }
}

function tree(out, x, y, z, r) {
  const points = [
    [r, 0],
    [0, r],
    [-r, 0],
    [0, -r],
  ].map(([a, b]) => [x + a, y + r * 1.2, z + b]);
  const apex = [x, y + r * 2.6, z];
  const base = [x, y, z];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [points[i], points[(i + 1) % 4]];
    tri(out, 'green', q, p, apex, i % 2 ? hedge : lawn);
    tri(out, 'green', p, q, base, hedge);
  }
}

// Mapped parts in the model frame (OpenStreetMap, metres).
const southBand = [
  [-22.1, -27], [-22.2, 57.2], [-31.3, 57.1], [-31.5, 74.4], [-11.3, 74.7], [14.4, 66.7],
  [30, 62.1], [30.1, -12], [19.9, -12.1], [19.9, -27],
];
const eastBlock = [[30.2, -17], [30.2, 62], [60.5, 52.2], [61.1, -17]];
const eastEdge = [[61.2, -27], [60.6, 52.1], [72.1, 48.9], [72.9, -26.8]];
const northWestPorch = [[-38.9, -26.9], [-38.9, -15.2], [-22.2, -15.2], [-22.2, -26.9]];
const parkEdge = [
  [19.9, -27], [19.9, -12.1], [30.1, -12], [30.2, -17.1], [61.1, -17.1], [61.3, -35.2],
  [28.7, -45.3], [27.1, -41.5], [24.9, -38.1], [22.6, -35.6], [19.6, -32.9], [15.2, -30.3],
  [11.9, -28.8], [5.7, -27.1],
];
const park = [
  [21.9, -97.1], [20.2, -94.9], [20.4, -57.2], [20.6, -48.5], [22.9, -47], [28.6, -45.3],
  [27, -41.5], [24.8, -38.2], [22.5, -35.7], [19.5, -33], [15.1, -30.4], [11.8, -28.9],
  [5.7, -27.2], [-38.9, -27.1], [-38.5, -32.7], [-36.7, -34.6], [-15.1, -47.4], [-14, -49.6],
  [-14.4, -74.2], [-14.5, -106], [-15.9, -108.4], [-37.3, -126.4], [-38.6, -131.6],
  [-38.5, -137.7], [-21.3, -137.3], [-21.3, -131.3], [-10.1, -130], [55.9, -120.9],
  [67.3, -119.4], [65.9, -105], [64.4, -102.3],
];
const northHall = [
  [-21.2, -163.5], [-21.2, -131.4], [-10.1, -130.1], [55.9, -121], [59.2, -143.4],
  [59.8, -148.3], [56.8, -148.6], [57.5, -154.2], [25.2, -159.1], [24.9, -156.6],
  [15.1, -158], [15.6, -160.5],
];
const northEast = [
  [56, -121], [67.3, -119.5], [108.2, -112.3], [109.4, -120.4], [111.8, -121.8],
  [113.8, -138.4], [72.8, -144.6], [72.5, -141.7], [59.3, -143.4],
];
const northBridge = [[67.4, -119.4], [66, -105], [112.7, -99], [112.9, -111.6], [108.2, -112.2]];
const pavilion = [
  [17.1, -94.5], [14.6, -95.6], [12.2, -92.1], [12.4, -81.7], [9.7, -80.8], [12.9, -70],
  [15.9, -67.5], [16.9, -76],
];
const beds = [
  [[-11.5, -100], [-11.5, -52], [-4.5, -48], [-3.5, -74], [-5, -102]],
  [[-28, -118], [-12, -104], [6, -103], [8, -121], [-10, -125.5], [-27, -128]],
  [[22, -100.5], [22.5, -117], [52, -114], [62, -103.5]],
  [[-32, -35], [-13, -46], [4, -45], [4, -32], [-32, -31]],
  [[9, -62], [9, -36], [17, -43], [18, -63]],
];
const terraces = [
  [25, eastEdge, 20],
  [37, [[33, -13], [33, 57], [57, 49.5], [57.5, -13]], 37],
  [25, [[-28, 60], [-28, 71], [-12, 71.4], [12, 64.5], [12, 60]], 25],
  [25, [[33, -32], [33, -21], [57, -21], [57, -32]], 25],
];

function build(target, options) {
  const out = withFootprintCaps(target);
  glassHall(out, southBand, -3, 25, options);
  glassHall(out, eastBlock, -3, 37, options);
  glassHall(out, eastEdge, -3, 20, options, { roof: lawn });
  if (options.mullions) glassHall(out, northWestPorch, -3, 10, options);
  glassHall(out, parkEdge, 10, 25, options);
  glassHall(out, northHall, -3, 25, options);
  glassHall(out, northEast, -3, 29, options);
  glassHall(out, northBridge, 16, 29, options);
  extrude(out, 'concrete', park, 15.6, 19, fascia, { bottom: true, topSlot: 'decks', topColor: paving });
  if (options.mullions) {
    glassHall(out, pavilion, 18.9, 23.4, { ...options, mullions: 3 });
    for (const bed of beds) extrude(out, 'green', bed, 18.9, 19.5, lawn);
    for (const [, ring, y] of terraces.slice(1)) extrude(out, 'green', ring, y - 0.1, y + 0.5, lawn);
  }
  const spots = beds.flatMap((bed) =>
    bed.flatMap((p, i) => {
      const q = bed[(i + 1) % bed.length];
      const c = bed.reduce((s, r) => [s[0] + r[0] / bed.length, s[1] + r[1] / bed.length], [0, 0]);
      return [0.25, 0.7].map((t) => [
        (p[0] + (q[0] - p[0]) * t) * 0.72 + c[0] * 0.28,
        (p[1] + (q[1] - p[1]) * t) * 0.72 + c[1] * 0.28,
      ]);
    }),
  );
  for (let i = 0; i < options.trees; i++) {
    const [x, z] = spots[Math.floor((i * spots.length) / options.trees)];
    tree(out, x, 19.4, z, 1.7 + (i % 3) * 0.35);
  }
  canopy(
    out,
    -36.2,
    -22.3,
    -15.1,
    53.6,
    [-8.6, 2.3, 13.3, 24.2, 35.2, 46.1].map((z) => [-33, z]),
    options,
  );
  canopy(
    out,
    -35.5,
    -21.3,
    -165.3,
    -121.3,
    [-162, -148.1, -134.2, -124].map((z) => [-28.8, z]),
    options,
  );
  const south = tower(out, (u, v) => [u, v], 25, 241.3, options);
  sign(out, south.west, 16.2, 229.5, 0, 3.1, options);
  sign(out, south.end, 16.2, 229.5, 0, 3.1, options);
  sign(out, south.inner, 3.5, 229.5, 0, 3.1, options);
  // 141 Bay: the same plan turned along the mapped north wall, tall volume beside Bay Street.
  const turn = (8.4 * Math.PI) / 180;
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  tower(out, (u, v) => [-1.2 + u * sin + v * cos, -142.8 - u * cos + v * sin], 25, 246.3, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
