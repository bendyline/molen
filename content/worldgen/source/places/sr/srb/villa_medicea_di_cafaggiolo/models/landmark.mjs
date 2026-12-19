import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const plaster = 'plaster',
  ashlar = 'ashlar',
  trim = 'trim';
const roof = 'tile',
  wood = 'wood',
  metal = 'metal';
const c = palette({
  ochre: 'cbbb94',
  plaster: 'c9beac',
  straw: 'd3c19a',
  wear: 'aea58b',
  creamy: 'cfc4ae',
  tower: 'aca998',
  ashlar: 'aaa99a',
  ashlarLight: 'bdbbad',
  ashlarDark: '87897c',
  moulding: 'b1ab98',
  grey: '888a7e',
  deep: '575953',
  dark: '42413b',
  shaft: '959587',
  apron: 'b6b09a',
  amberShade: 'a99a7d',
  shutters: '68584a',
  oak: '604d3e',
  darkOak: '473c33',
  oakLight: '816447',
  glass: '505250',
  tile: '9c6e55',
  tileLit: 'a87358',
  tileShadow: '885b48',
  timbers: '554838',
  clock: 'd4d1c9',
  clockEdge: 'c1beb1',
  hands: '4a4840',
  clockShadow: '807e72',
  iron: '55534b',
});
export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.94),
  ashlar: surface('wall', 'stone_limestone', 0.94),
  trim: surface('trim', 'stone_limestone_raw', 0.92),
  tile: surface('roof', 'tile_ceramic', 0.91),
  wood: surface('trim', 'wood_plain', 0.92),
  metal: surface('trim', 'metal_painted', 0.71, 0.16),
};

const base = site.base,
  axisE = (p) => [p[0] * east[0] + p[2] * south[0], p[1], p[0] * east[1] + p[2] * south[1]];
const up = [0, 1, 0];
const point = (p) => ({ x: p[0], z: p[1] });
const survey = site.plan.map(point);
const mean = (x, y) => (x + y) * 0.5;
const [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11] = survey;
const inner = site.courtyardPlan.map(point);
const xEast = mean(p0.x, p11.x),
  xLeft = mean(p1.x, p2.x),
  xWest = mean(p3.x, p4.x);
const zNorth = mean(p0.z, p1.z),
  zWestN = mean(p2.z, p3.z),
  zWestS = mean(p4.z, p5.z);
const xSouthW = mean(p5.x, p6.x),
  zSouth = mean(p6.z, p7.z),
  xSouthE = mean(p7.x, p8.x);
const zTowerN = mean(p10.z, p11.z),
  zTowerS = mean(p8.z, p9.z),
  xTower = site.towerFace,
  uTower = site.towerCenterZ;
const xCourtW = mean(inner[1].x, inner[2].x),
  zCourtN = mean(inner[0].z, inner[1].z);
const zCourtS = mean(inner[2].z, inner[3].z),
  xCourtE = mean(inner[3].x, inner[4].x);
const xCourtN = mean(inner[0].x, inner[5].x),
  zCourtStep = mean(inner[4].z, inner[5].z);

const wing = {
  west: [xWest, xCourtW, zWestN, zWestS, 13.35],
  north: [xLeft, xEast, zNorth, zCourtN, 13.85],
  south: [xSouthW, xSouthE, zCourtS, zSouth, 15.05],
  east: [xCourtE, xEast, zCourtN, zCourtS, 12.38],
  courtWing: [xCourtN, xCourtE, zCourtN, zCourtStep, 11.66],
  threshold: [xEast, xSouthE, zTowerN, zCourtS, 10.9],
  tower: [xSouthE, xTower, zTowerN, zTowerS, 26.25],
};
const block = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
const side = (axis, v, s) =>
  axis === 'x'
    ? { normal: [s, 0, 0], p: (u, y, d = 0) => [v + s * d, y, u] }
    : { normal: [0, 0, s], p: (u, y, d = 0) => [u, y, v + s * d] };
const panel = (out, slot, w, a, b, y, Y, d, color) =>
  face(out, slot, [w.p(a, y, d), w.p(b, y, d), w.p(b, Y, d), w.p(a, Y, d)], w.normal, color);
function pathPolygon(out, slot, w, outer, depth, color, holes = []) {
  const rings = [outer, ...holes],
    vertices = rings.flat(),
    starts = [];
  let offset = 0;
  for (const ring of rings) {
    if (offset) starts.push(offset);
    offset += ring.length;
  }
  const triangles = earcut(vertices.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3)
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((k) => w.p(...vertices[k], depth)),
      w.normal,
      color,
    );
}
function arch(u, r, y, spring, rise, segments) {
  const ring = Array.from({ length: segments + 1 }, (_, i) => {
    const angle = (Math.PI * i) / segments;
    return [u + Math.cos(angle) * r, spring + Math.sin(angle) * rise];
  });
  return [[u - r, y], [u + r, y], ...ring];
}

function shell(out, shape, color, slot = plaster, { skipEast = false } = {}) {
  const [x, X, z, Z, y] = shape;
  if (!skipEast) panel(out, slot, side('x', X, 1), z, Z, base, y, 0, color);
  panel(out, slot, side('x', x, -1), z, Z, base, y, 0, color);
  panel(out, slot, side('z', z, -1), x, X, base, y, 0, color);
  panel(out, slot, side('z', Z, 1), x, X, base, y, 0, color);
  face(
    out,
    slot,
    [
      [x, y, z],
      [X, y, z],
      [X, y, Z],
      [x, y, Z],
    ],
    up,
    color,
  );
}

function hipped(out, shape, lod, pitch = 2.0, over = 0.38) {
  const [x, X, z, Z, y] = shape,
    width = X - x,
    depth = Z - z,
    cx = mean(x, X),
    cz = mean(z, Z);
  const a = [x - over, y + 0.11, z - over],
    b = [X + over, y + 0.11, z - over],
    d = [x - over, y + 0.11, Z + over],
    e = [X + over, y + 0.11, Z + over];
  const alongX = width >= depth;
  const R = pitch + y + 0.13;
  const ridge = alongX
    ? [
        [mix(x, cx, 0.42), R, cz],
        [mix(X, cx, 0.42), R, cz],
      ]
    : [
        [cx, R, mix(z, cz, 0.42)],
        [cx, R, mix(Z, cz, 0.42)],
      ];
  const slopes = alongX
    ? [
        [a, b, ridge[1], ridge[0]],
        [b, e, ridge[1]],
        [e, d, ridge[0], ridge[1]],
        [d, a, ridge[0]],
      ]
    : [
        [a, b, ridge[0]],
        [b, e, ridge[1], ridge[0]],
        [e, d, ridge[1]],
        [d, a, ridge[0], ridge[1]],
      ];
  block(out, wood, x - over, X + over, z - over, Z + over, y - 0.19, y + 0.11, c.timbers);
  for (const [i, s] of slopes.entries())
    face(out, roof, s, up, [c.tileShadow, c.tileLit, c.tile, c.tile][i]);
  if (lod > 0) beam(out, roof, ridge[0], ridge[1], 0.19, 0.22, c.tileLit);
  if (lod > 1) {
    const corners = [a, b, e, d];
    for (const [i, p] of corners.entries())
      beam(
        out,
        roof,
        p,
        ridge[alongX ? (i === 0 || i === 3 ? 0 : 1) : i < 2 ? 0 : 1],
        0.14,
        0.15,
        c.tileShadow,
      );
    for (const [a, b] of pairs([...corners, corners[0]])) {
      const length = Math.hypot(a[0] - b[0], a[2] - b[2]);
      for (let u = 0.28; u < length - 0.22; u += lod === 3 ? 0.62 : 1.18) {
        const x = mix(a[0], b[0], u / length),
          z = mix(a[2], b[2], u / length);
        const target = [x + (cx - x) * 0.035, y - 0.13, z + (cz - z) * 0.035];
        beam(out, wood, [x, y - 0.22, z], target, 0.093, 0.112, c.timbers);
      }
    }
  }
}

function opening(out, w, u, y, width, h, lod, { grille = false, color = c.glass } = {}) {
  const a = u - width * 0.5,
    b = u + width * 0.5;
  panel(out, trim, w, a - 0.115, b + 0.115, y - 0.13, y + h + 0.11, 0.065, c.moulding);
  panel(out, metal, w, a, b, y, y + h, 0.092, color);
  if (lod === 0) return;
  panel(out, trim, w, a - 0.18, b + 0.18, y - 0.2, y - 0.067, 0.16, c.ashlarLight);
  if (grille) {
    for (let x = a + 0.14; x < b - 0.08; x += lod === 3 ? 0.18 : 0.32)
      panel(out, metal, w, x - 0.025, x + 0.025, y, y + h, 0.135, c.iron);
    for (let j = 0.27; j < h - 0.15; j += lod === 3 ? 0.28 : 0.56)
      panel(out, metal, w, a, b, y + j - 0.023, y + j + 0.023, 0.139, c.iron);
  } else {
    panel(out, wood, w, a + 0.06, u - 0.035, y + 0.09, y + h - 0.11, 0.121, c.shutters);
    panel(out, wood, w, u + 0.035, b - 0.06, y + 0.09, y + h - 0.11, 0.12, c.darkOak);
    if (lod > 1)
      for (const d of [0.24, 0.65])
        panel(
          out,
          wood,
          w,
          a + 0.1,
          b - 0.1,
          y + h * d - 0.026,
          y + h * d + 0.026,
          0.145,
          c.oakLight,
        );
  }
}

function corbels(out, w, a, b, deck, roofY, lod, { tower = false } = {}) {
  const dist = b - a,
    n = Math.max(2, Math.round(dist / (tower ? 2.74 : 2.45)));
  const step = dist / n,
    depth = tower ? 1.02 : 0.46,
    top = deck + (tower ? 3.65 : 2.67),
    span = top - deck;
  const slope = {
    normal: w.normal,
    p: (u, y, d = 0) => w.p(u, y, depth * (0.22 + (0.77 * (y - deck)) / span) + d),
  };
  panel(out, ashlar, w, a, b, top - 0.03, roofY, tower ? 0.94 : 0.12, c.apron);
  panel(out, trim, w, a, b, top - 0.13, top + 0.14, depth, c.ashlarLight);
  for (let i = 0; i < n; i++) {
    const u = a + step * (i + 0.5),
      half = step * 0.39;
    const rim = arch(u, half, deck + 0.04, top - span * 0.6, span * 0.48, lod < 2 ? 4 : 8);
    const crown = [
      [u - step * 0.5, deck],
      [u + step * 0.5, deck],
      [u + step * 0.5, top],
      [u - step * 0.5, top],
    ];
    if (lod === 0)
      panel(out, ashlar, slope, u - step * 0.49, u + step * 0.49, deck, top, 0, c.ashlar);
    else pathPolygon(out, trim, slope, crown, 0, c.ashlar, [rim]);
    const inset = lod === 0 ? 0.027 : -depth * 0.16;
    pathPolygon(out, trim, slope, rim, inset, tower ? c.grey : c.amberShade);
    if (lod > 1)
      for (const [a, b] of pairs(rim.slice(1)))
        face(
          out,
          trim,
          [slope.p(...a, 0), slope.p(...b, 0), slope.p(...b, inset), slope.p(...a, inset)],
          w.normal,
          c.ashlarDark,
        );
    const x = u - half - 0.004;
    if (lod > 0) {
      const y0 = deck - 0.5,
        z = depth * 0.94;
      face(
        out,
        trim,
        [
          w.p(x - 0.14, y0, 0.09),
          w.p(x + 0.14, y0, 0.09),
          w.p(x + 0.19, top - 0.11, z),
          w.p(x - 0.19, top - 0.11, z),
        ],
        w.normal,
        c.ashlarLight,
      );
      for (const [t, dx] of [
        [-1, -0.14],
        [1, 0.14],
      ])
        face(
          out,
          trim,
          [w.p(x + dx, y0, 0.09), w.p(x + dx, top - 0.11, 0.11), w.p(x + t * 0.19, top - 0.11, z)],
          w.normal,
          c.ashlarDark,
        );
    }
    const bar = roofY - top;
    if (!tower && (i % 2 === 0 || lod > 0))
      panel(
        out,
        metal,
        w,
        u - step * 0.22,
        u + step * 0.22,
        top + bar * 0.37,
        roofY - 0.32,
        0.159,
        c.dark,
      );
  }
  if (tower) {
    const vents = Math.round(dist / 4.1);
    for (let i = 0; i < vents; i++) {
      const u = mix(a, b, (i + 0.5) / vents);
      panel(out, metal, w, u - 0.78, u + 0.78, top + 1.05, roofY - 0.25, 0.972, c.dark);
    }
  }
}

function door(out, w, u, y, r, h, lod, { recess = true } = {}) {
  const n = [4, 6, 10, 14][lod],
    q = h * 0.29;
  const aperture = arch(u, r, y, y + h - q, q, n);
  const depth = recess ? -0.76 : 0.054;
  pathPolygon(out, wood, w, aperture, depth, c.oak);
  if (recess) {
    for (const [a, b] of pairs([...aperture, aperture[0]]))
      face(
        out,
        trim,
        [w.p(...a, 0), w.p(...b, 0), w.p(...b, depth), w.p(...a, depth)],
        w.normal,
        c.grey,
      );
  }
  const border = arch(u, r + 0.39, y, y + h - q, q + 0.43, n);
  const innerD = 0.14,
    outerD = 0.34;
  for (let i = 1; i < aperture.length; i++) {
    const j = (i + 1) % aperture.length;
    if (lod > 0 && !(i % 2 === 0)) {
      const a = aperture[i],
        b = aperture[j],
        A = border[i],
        B = border[j];
      const px = (p, q, t) => p.map((v, i) => mix(v, q[i], t));
      face(
        out,
        trim,
        [
          w.p(...px(a, b, 0.035), innerD),
          w.p(...px(a, b, 0.965), innerD),
          w.p(...px(A, B, 0.965), outerD),
          w.p(...px(A, B, 0.035), outerD),
        ],
        w.normal,
        c.ashlarDark,
      );
    } else
      face(
        out,
        trim,
        [
          w.p(...aperture[i], innerD),
          w.p(...aperture[j], innerD),
          w.p(...border[j], outerD),
          w.p(...border[i], outerD),
        ],
        w.normal,
        c.ashlarLight,
      );
  }
  if (lod > 0) {
    panel(out, wood, w, u - 0.035, u + 0.035, y + 0.06, y + h - 0.052, depth + 0.03, c.darkOak);
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const z = u + s * r * 0.53,
          lo = y + 0.31 + j * ((h * 0.61) / 4);
        panel(
          out,
          wood,
          w,
          z - r * 0.36,
          z + r * 0.36,
          lo,
          lo + Math.min(0.57, h * 0.11),
          depth + 0.026,
          j % 2 ? c.oak : c.oakLight,
        );
      }
  }
  return aperture;
}

function clock(out, w, u, y, lod) {
  const n = [12, 24, 36, 56][lod],
    r = 1.91;
  const at = (i, rad, depth) =>
    w.p(
      u + rad * Math.cos((2 * Math.PI * i) / n),
      y + rad * Math.sin((2 * Math.PI * i) / n),
      depth,
    );
  for (let i = 0; i < n; i++) {
    face(out, trim, [w.p(u, y, 0.102), at(i, r, 0.102), at(i + 1, r, 0.102)], w.normal, c.clock);
    if (lod > 0)
      face(
        out,
        trim,
        [
          at(i, r, 0.109),
          at(i + 1, r, 0.109),
          at(i + 1, r + 0.109, 0.174),
          at(i, r + 0.109, 0.174),
        ],
        w.normal,
        c.clockEdge,
      );
  }
  const center = w.p(u, y, 0.144);
  if (lod > 0) {
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6,
        t = Math.cos(a),
        z = Math.sin(a);
      const p = (r, shift) => w.p(u + t * r - z * shift, y + z * r + t * shift, 0.147);
      beam(out, metal, p(1.51, 0), p(1.72, 0), 0.061, 0.021, c.clockShadow);
      if (lod > 1 && (k % 3 === 0 || k === 10)) {
        beam(out, metal, p(1.51, -0.14), p(1.72, -0.05), 0.037, 0.022, c.hands);
        beam(out, metal, p(1.51, -0.046), p(1.72, -0.14), 0.037, 0.022, c.hands);
      }
    }
  }
  beam(out, metal, center, w.p(u - 0.43, y + 0.94, 0.161), 0.115, 0.054, c.hands);
  beam(out, metal, center, w.p(u + 0.57, y + 0.38, 0.17), 0.115, 0.054, c.hands);
}

function tower(out, lod) {
  const w = side('x', xTower, 1),
    aperture = door(out, w, uTower, 0.035, 2.42, 7.66, lod);
  shell(out, wing.tower, c.tower, ashlar, { skipEast: true });
  const y = wing.tower[4],
    shoulder = 19.72,
    projection = 0.91;
  pathPolygon(
    out,
    ashlar,
    w,
    [
      [zTowerN, base],
      [zTowerS, base],
      [zTowerS, y],
      [zTowerN, y],
    ],
    0,
    c.tower,
    [aperture],
  );
  clock(out, w, uTower, 16.88, lod);
  // The dark crest belongs above the rusticated portal, well below the dial.
  const u = uTower,
    h = 10.67;
  pathPolygon(
    out,
    trim,
    w,
    [
      [u - 0.46, h + 0.37],
      [u + 0.47, h + 0.37],
      [u + 0.31, h - 0.44],
      [u, h - 0.69],
      [u - 0.28, h - 0.42],
    ],
    0.14,
    c.deep,
  );
  if (lod > 1)
    for (const x of [u - 0.22, u, u + 0.22])
      panel(out, trim, w, x - 0.048, x + 0.048, h - 0.29, h + 0.21, 0.153, c.ashlarLight);
  const west = side('x', xSouthE, -1),
    north = side('z', zTowerN, -1),
    s = side('z', zTowerS, 1);
  for (const [f, a, b] of [
    [w, zTowerN, zTowerS],
    [west, zTowerN, zTowerS],
    [north, xSouthE, xTower],
    [s, xSouthE, xTower],
  ]) {
    corbels(out, f, a, b, shoulder, y, lod, { tower: true });
    if (f !== w) opening(out, f, mean(a, b), 10.02, 1.05, 1.59, lod, { grille: true });
  }
  block(
    out,
    ashlar,
    xSouthE - projection,
    xTower + projection,
    zTowerN - projection,
    zTowerS + projection,
    shoulder + 3.64,
    y,
    c.tower,
  );
  hipped(
    out,
    [xSouthE - projection, xTower + projection, zTowerN - projection, zTowerS + projection, y],
    lod,
    1.26,
    0.42,
  );
  if (lod > 0) {
    const x = mean(xSouthE, xTower),
      z = uTower;
    for (const [a, b] of [
      [-0.32, -0.32],
      [-0.32, 0.32],
      [0.32, -0.32],
      [0.32, 0.32],
    ])
      block(
        out,
        metal,
        x + a - 0.043,
        x + a + 0.043,
        z + b - 0.043,
        z + b + 0.043,
        27.33,
        28.63,
        c.dark,
      );
    block(out, roof, x - 0.5, x + 0.5, z - 0.49, z + 0.49, 28.62, 28.8, c.tileShadow);
    if (lod > 1) block(out, metal, x - 0.2, x + 0.2, z - 0.18, z + 0.18, 27.95, 28.36, c.hands);
  }
}

function courtyard(out, lod) {
  const southFace = side('z', zCourtS, -1),
    westFace = side('x', xCourtW, 1),
    eastFace = side('x', xCourtE, -1),
    northFace = side('z', zCourtN, 1);
  for (const [w, l, r, y] of [
    [southFace, xCourtW, xCourtE, 15.05],
    [westFace, zCourtN, zCourtS, 13.35],
    [eastFace, zCourtStep, zCourtS, 12.38],
    [northFace, xCourtW, xCourtN, 13.85],
    [side('x', xCourtN, -1), zCourtN, zCourtStep, 11.66],
    [side('z', zCourtStep, 1), xCourtN, xCourtE, 11.66],
  ]) {
    panel(out, trim, w, l, r, y - 1.77, y - 1.56, 0.092, c.moulding);
    if (lod === 0) continue;
    const count = Math.max(1, Math.floor((r - l) / 4));
    for (let j = 0; j < count; j++) {
      const u = mix(l, r, (j + 0.5) / count);
      opening(out, w, u, y - 4.64, 1.42, 2.0, lod);
      if (lod > 1) {
        const body = arch(u, 0.86, 2.95, 4.49, 0.78, 6);
        pathPolygon(out, metal, w, body, 0.071, c.deep);
      }
    }
  }
}

function exterior(out, lod) {
  const [w, n, s, e, cw, t] = [
    wing.west,
    wing.north,
    wing.south,
    wing.east,
    wing.courtWing,
    wing.threshold,
  ];
  for (const [shape, color, pitch] of [
    [w, c.plaster, 2.22],
    [n, c.ochre, 2.1],
    [s, c.straw, 2.3],
    [e, c.plaster, 1.78],
    [cw, c.creamy, 1.25],
    [t, c.plaster, 1.08],
  ]) {
    shell(out, shape, color);
    hipped(out, shape, lod, pitch, shape === cw || shape === t ? 0.17 : 0.39);
  }
  const faces = [
    [side('x', xSouthE, 1), zTowerS, zSouth, 15.05, 10.21, true],
    [side('x', xEast, 1), zNorth, zCourtN, 13.85, 9.21, true],
    [side('z', zSouth, 1), xSouthW, xSouthE, 15.05, 10.36, false],
    [side('z', zNorth, -1), xLeft, xEast, 13.85, 9.43, false],
    [side('x', xWest, -1), zWestN, zWestS, 13.35, 8.79, false],
    [side('z', zWestN, -1), xWest, xLeft, 13.35, 8.52, false],
    [side('z', zWestS, 1), xWest, xSouthW, 13.35, 8.48, false],
  ];
  for (const [w, a, b, top, deck, principal] of faces) {
    panel(out, plaster, w, a, b, base, 0.49, 0.025, c.wear);
    if (principal || lod > 0) corbels(out, w, a, b, deck, top, lod);
    const count = Math.max(1, Math.round((b - a) / (principal ? 4.27 : 5.8)));
    for (let j = 0; j < count; j++) {
      if (lod === 0 && !principal && j % 2 === 1) continue;
      const u = mix(a, b, (j + 0.5) / count);
      opening(out, w, u, deck - 2.52, 1.52, 2.1, lod, { grille: j % 3 === 0 });
      if (j % 2 === 0 || lod > 1)
        opening(
          out,
          w,
          u - 0.27,
          2.0 + (!principal && w.normal[0] === -1 ? 2.46 : 0),
          1.39,
          2.25,
          lod,
          { grille: true },
        );
    }
  }

  // The low stone link and square merlons remain part of the named villa outline.
  const b = side('x', xEast, 1),
    zStart = zCourtN + 0.14,
    zEnd = zTowerN - 0.08;
  panel(out, ashlar, b, zStart, zEnd, base, 9.62, 0.055, c.shaft);
  panel(out, trim, b, zStart, zEnd, 9.48, 9.76, 0.16, c.ashlarLight);
  const zMid = mean(zStart, zEnd);
  const infill = arch(zMid, 2.14, 1.39, 3.71, 1.53, lod > 1 ? 8 : 4);
  pathPolygon(out, trim, b, infill, 0.089, c.deep);
  for (let k = 0; k < 6; k++) {
    const u = mix(zStart, zEnd, (k + 0.5) / 6);
    block(out, ashlar, xEast - 0.25, xEast + 0.24, u - 0.63, u + 0.63, 9.66, 10.72, c.ashlarLight);
  }
  const shifted = side('z', zSouth, 1);
  if (lod > 0)
    for (const x of [-9.1, 2.16, 13.0])
      door(out, shifted, x, 0.04, 0.73, 3.1, lod, { recess: false });
}

function rotated(out) {
  return {
    addConvexPolygon(slot, ref, pts, n, uv, c) {
      out.addConvexPolygon(slot, ref, pts.map(axisE), axisE(n), uv, c);
    },
    addQuad(slot, ref, pts, n, uv, c) {
      out.addQuad(slot, ref, pts.map(axisE), axisE(n), uv, c);
    },
    addTriangle(slot, ref, pts, n, uv, c) {
      out.addTriangle(slot, ref, pts.map(axisE), axisE(n), uv, c);
    },
  };
}
function build(builder, lod) {
  const out = rotated(builder);
  exterior(out, lod);
  courtyard(out, lod);
  tower(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
