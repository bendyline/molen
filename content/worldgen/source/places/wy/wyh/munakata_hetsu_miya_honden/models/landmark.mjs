import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  lacquer: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Weathered vermilion lacquer',
    roughness: 0.88,
  },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
};
const red = rgb('9f473d'),
  redDark = rgb('7c3c34'),
  redLight = rgb('ab594b'),
  vermilion = rgb('b65746');
const old = rgb('635044'),
  earthy = rgb('957760'),
  cedar = ['62584a', '685d50', '665d51', '6b6053', '64594e'].map(rgb);
const chin = rgb('49453e'),
  shade = rgb('513732'),
  ivory = rgb('d8cfbb'),
  pale = rgb('aba495'),
  metal = rgb('776044');
const { east, south } = site.axes;
const [halfX, halfZ] = site.half;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const plan = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const rect = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(([x, z]) => plan(x, z));
const faces = (x0, x1, z0, z1) => {
  const ring = rect(x0, x1, z0, z1);
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
};
const slab = (out, slot, x0, x1, z0, z1, y0, y1, color) =>
  extrude(withFootprintCaps(out), slot, rect(x0, x1, z0, z1), y0, y1, color, { bottom: true });
const box = (out, slot, f, a, b, y0, y1, d0, d1, color) =>
  fbox(out, slot, f, a, b, y0, y1, d0, d1, color, { bottom: true });
const panel = (out, slot, f, a, b, y0, y1, d, color) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), color);
const strut = (out, slot, p, q, w, d, c) => beam(out, slot, world(p), world(q), w, d, c);
const mix = (a, b, t) => a + (b - a) * t;
const frontWall = -2.82,
  backWall = 5.96,
  wall = 5.49,
  porch = -4.65;
const crest = 7.86,
  ridgeZ = 1.42;
const fFront = faces(-6, 6, site.stairs.upper, 5.9)[3];

function approach(out, level) {
  const { deck, stairs } = site;
  slab(out, 'stone', -5.91, 5.91, porch + 0.62, 6.23, -0.57, 0.18, pale);
  slab(out, 'plaster', -5.72, 5.72, frontWall - 0.05, 6.14, 0.16, deck - 0.09, ivory);
  slab(out, 'timber', -6.02, 6.02, porch + 0.22, 6.3, deck - 0.125, deck, old);
  const grade = stairs.floor - site.terrainDatum,
    count = [3, 5, 8, 8][level],
    center = fFront.length / 2;
  const distance = stairs.upper - stairs.toe;
  const width = stairs.width / 2;
  for (let i = 0; i < count; i++) {
    const a = distance * (1 - i / count),
      b = distance * (1 - (i + 1) / count) - 0.014;
    const y = mix(grade, deck, (i + 1) / count);
    box(
      out,
      'timber',
      fFront,
      center - width,
      center + width,
      grade - 0.1,
      y,
      b,
      a,
      i % 3 ? old : earthy,
    );
    if (level >= 2)
      box(
        out,
        'timber',
        fFront,
        center - width - 0.04,
        center + width + 0.04,
        y - 0.053,
        y + 0.008,
        a - 0.096,
        a + 0.032,
        earthy,
      );
  }
  if (level === 0) return;
  for (const x of [-1.29, 1.29]) {
    const hand = (t, h) => [x, mix(grade, deck, t) + h, mix(stairs.toe, stairs.upper, t)];
    strut(out, 'lacquer', hand(0, 0.72), hand(1, 0.72), 0.125, 0.105, redDark);
    for (const t of level === 1 ? [0, 1] : [0, 0.31, 0.68, 1])
      strut(out, 'lacquer', hand(t, -0.02), hand(t, 0.74), 0.12, 0.12, redLight);
  }
}

function shutter(out, f, u, v, lo, hi, level, screen) {
  panel(out, 'timber', f, u, v, lo, hi, 0.018, screen ? shade : old);
  if (level === 0) return;
  for (const x of [u, (u + v) / 2, v])
    box(out, 'lacquer', f, x - 0.055, x + 0.055, lo - 0.008, hi + 0.008, 0.012, 0.084, redDark);
  for (const y of [lo, hi])
    box(out, 'lacquer', f, u - 0.05, v + 0.05, y - 0.043, y + 0.037, 0.014, 0.083, redLight);
  if (level === 1 || !screen) return;
  const n = level === 2 ? 10 : 18;
  for (let i = 1; i < n; i++) {
    const x = mix(u, v, i / n);
    panel(out, 'timber', f, x - 0.014, x + 0.014, lo + 0.025, hi - 0.025, 0.044, earthy);
  }
  for (let y = lo + 0.2; y < hi - 0.07; y += 0.22)
    panel(out, 'timber', f, u + 0.018, v - 0.018, y - 0.013, y + 0.013, 0.049, earthy);
}

function walls(out, level) {
  slab(out, 'plaster', -wall, wall, frontWall, backWall, site.deck, 4.61, ivory);
  for (const [i, f] of faces(-wall, wall, frontWall, backWall).entries()) {
    const wide = i % 2 === 1,
      count = wide ? 5 : 4,
      pitch = f.length / count;
    const front = i === 3;
    for (let j = 0; j < count; j++) {
      const a = j * pitch,
        b = a + pitch;
      if (front) shutter(out, f, a + 0.244, b - 0.245, 1.43, 3.56, level, j !== 2);
      else if ((i + j) % 3 !== 0)
        panel(out, 'plaster', f, a + 0.168, b - 0.152, 2.06, 4.08, 0.015, ivory);
      for (const [y0, y1, d] of [
        [1.33, 1.59, 0.162],
        [3.64, 3.83, 0.175],
        [4.13, 4.32, 0.19],
      ])
        if (level > 0) box(out, 'lacquer', f, a, b, y0, y1, -0.019, d, j % 2 ? red : vermilion);
      box(
        out,
        'lacquer',
        f,
        a - 0.103,
        a + 0.103,
        site.deck,
        4.6,
        -0.022,
        0.152,
        (i + j) % 3 ? red : redLight,
      );
      if (level > 1 && (front || j === 0)) {
        const m = (a + b) / 2;
        box(out, 'lacquer', f, m - 0.36, m + 0.36, 4.27, 4.46, 0.04, 0.33, redDark);
        box(out, 'lacquer', f, m - 0.28, m + 0.28, 4.43, 4.61, 0.08, 0.46, vermilion);
      }
    }
    box(out, 'lacquer', f, f.length - 0.104, f.length + 0.104, site.deck, 4.61, -0.024, 0.164, red);
    if (level === 0) continue;
    const exterior = front ? 0.62 : 0.28;
    const handrails = front
      ? [
          [0.025, f.length / 2 - 1.26],
          [f.length / 2 + 1.26, f.length - 0.025],
        ]
      : [[0.025, f.length - 0.025]];
    for (const y of [1.52, 1.92])
      for (const [a, b] of handrails)
        box(out, 'lacquer', f, a, b, y, y + 0.105, exterior - 0.03, exterior + 0.07, red);
    const n = [0, 8, 15, 22][level];
    for (let j = 0; j <= n; j++) {
      if (front && Math.abs(j / n - 0.5) < 0.134) continue;
      const x = mix(0.12, f.length - 0.11, j / n);
      box(
        out,
        'lacquer',
        f,
        x - 0.044,
        x + 0.044,
        site.deck,
        2.02,
        exterior - 0.047,
        exterior + 0.045,
        redLight,
      );
    }
  }
}

function porchFrame(out, level) {
  const outerZ = porch - 0.66;
  for (const { x, grade } of site.porchSupports) {
    const ground = grade - site.terrainDatum;
    const top = ground + 0.125;
    slab(
      out,
      'stone',
      x - 0.247,
      x + 0.247,
      outerZ - 0.231,
      outerZ + 0.231,
      ground - 0.105,
      top,
      pale,
    );
    strut(out, 'lacquer', [x, top - 0.016, outerZ], [x, 3.7, outerZ], 0.322, 0.302, red);
    const pitch = (outerZ + halfZ - 0.026) / (ridgeZ + halfZ - 0.026);
    const roofContact = roofPoint(true, pitch, x / (halfX - 0.03 - 0.042 * pitch), -0.196)[1];
    strut(out, 'lacquer', [x, 3.64, outerZ], [x, roofContact, outerZ], 0.264, 0.24, redDark);
    if (level > 0) {
      strut(out, 'lacquer', [x, 3.18, outerZ], [x, 3.94, outerZ + 0.51], 0.229, 0.265, vermilion);
      slab(out, 'lacquer', x - 0.42, x + 0.42, outerZ - 0.3, outerZ + 0.31, 3.55, 3.75, redDark);
      slab(out, 'lacquer', x - 0.34, x + 0.34, outerZ - 0.2, outerZ + 0.43, 3.73, 3.89, redLight);
    }
  }
  strut(out, 'lacquer', [-5.02, 3.57, outerZ], [5.02, 3.57, outerZ], 0.28, 0.36, vermilion);
  if (level < 2) return;
  for (const x of [-3, -0.006, 3]) {
    strut(out, 'lacquer', [x - 0.37, 3.64, outerZ], [x, 4.02, outerZ + 0.23], 0.113, 0.129, red);
    strut(
      out,
      'lacquer',
      [x + 0.37, 3.64, outerZ],
      [x, 4.02, outerZ + 0.23],
      0.113,
      0.129,
      redLight,
    );
    slab(out, 'bronze', x - 0.123, x + 0.123, outerZ - 0.115, outerZ + 0.078, 3.66, 3.86, metal);
  }
}

function roofPoint(front, t, u, dy = 0) {
  const eave = front ? 4.04 : 4.84;
  const x = u * (halfX - 0.03 - 0.042 * t);
  const z = mix((front ? -1 : 1) * (halfZ - 0.026), ridgeZ, t);
  const end = Math.pow(Math.abs(u), 5);
  const y = eave + (crest - eave) * (0.24 * t + 0.76 * t * t) + end * mix(0.34, 0.53, t) + dy;
  return world([x, y, z]);
}

function carpentry(out, level) {
  const num = [3, 6, 13, 22][level],
    bands = [3, 5, 8, 11][level];
  for (const front of [true, false]) {
    const R = (t, u, y = 0) => roofPoint(front, t, u, y);
    for (let j = 0; j < bands; j++) {
      const a = j / bands,
        b = (j + 1) / bands;
      for (const u of [-1, 1]) {
        const ring = [R(a, u), R(b, u), R(b, u, -0.21), R(a, u, -0.21)];
        if (u > 0 !== front) ring.reverse();
        quad4(out, 'lacquer', ...ring, redDark);
      }
      for (let i = 0; i < num; i++) {
        const u = (i * 2) / num - 1,
          v = ((i + 1) * 2) / num - 1;
        const ring = [R(a, u), R(a, v), R(b, v), R(b, u)];
        const under = [R(a, u, -0.21), R(a, v, -0.21), R(b, v, -0.21), R(b, u, -0.21)];
        if (front) ring.reverse();
        else under.reverse();
        tri(out, 'roof', ring[0], ring[1], ring[2], cedar[(i + j * 2) % cedar.length]);
        tri(out, 'roof', ring[0], ring[2], ring[3], cedar[(i + j * 2) % cedar.length]);
        tri(out, 'lacquer', under[0], under[1], under[2], redDark);
        tri(out, 'lacquer', under[0], under[2], under[3], redDark);
        if (j === 0) {
          const eave = [R(0, u), R(0, v), R(0, v, -0.21), R(0, u, -0.21)];
          if (!front) eave.reverse();
          quad4(out, 'lacquer', ...eave, red);
        }
      }
    }
    if (level >= 1)
      for (const u of [-1, 1]) {
        const points = [0, 0.23, 0.45, 0.67, 0.86, 1].map((t) => R(t, u * 0.988, 0.027));
        beamPath(out, 'roof', points, 0.225, 0.198, chin);
      }
    if (level < 2) continue;
    const n = level === 2 ? 35 : 65;
    for (let i = 1; i < n; i++) {
      const u = (i * 2) / n - 1;
      beam(
        out,
        'lacquer',
        R(0.009, u, -0.229),
        R(0.41, u, -0.25),
        0.094,
        0.144,
        i % 3 ? vermilion : red,
      );
    }
  }
}

function sideGables(out, level) {
  for (const sign of [-1, 1]) {
    const X = sign * wall;
    const W = (z, h, d = 0) => world([X + sign * d, h, z]);
    for (const front of [true, false]) {
      const far = front ? frontWall : backWall;
      const t0 = (far - (front ? -halfZ : halfZ)) / (ridgeZ - (front ? -halfZ : halfZ));
      const n = [3, 6, 9, 12][level],
        low = 4.49;
      for (let i = 0; i < n; i++) {
        const a = mix(t0, 1, i / n),
          b = mix(t0, 1, (i + 1) / n);
        const z0 = mix(front ? -halfZ : halfZ, ridgeZ, a),
          z1 = mix(front ? -halfZ : halfZ, ridgeZ, b);
        const y0 = roofPoint(front, a, X / halfX, -0.119)[1],
          y1 = roofPoint(front, b, X / halfX, -0.119)[1];
        const panel = [W(z0, low), W(z1, low), W(z1, y1), W(z0, y0)];
        if (sign > 0 === front) panel.reverse();
        quad4(out, 'plaster', ...panel, ivory);
      }
    }
    if (level === 0) continue;
    strut(
      out,
      'lacquer',
      [X, 4.7, frontWall - 0.14],
      [X, 4.7, backWall + 0.02],
      0.172,
      0.165,
      vermilion,
    );
    strut(out, 'lacquer', [X, 4.51, ridgeZ], [X, crest - 0.31, ridgeZ], 0.176, 0.2, red);
    for (const h of [5.33, 5.92]) {
      const reach = (h - 5) * 0.47;
      strut(out, 'lacquer', [X, h, -1.32 + reach], [X, h, 4.88 - reach], 0.144, 0.179, redDark);
    }
    for (const v of [-0.91, 3.8])
      strut(
        out,
        'lacquer',
        [X, 4.5, v],
        [X, 6.19 - 0.19 * Math.abs(v - ridgeZ), v],
        0.137,
        0.145,
        red,
      );
  }
}

function crestDetails(out, level) {
  const at = (u, h, z = ridgeZ) => world([u * (halfX - 0.22), roofPoint(true, 1, u)[1] + h, z]);
  beamPath(
    out,
    'roof',
    [-1, -0.91, -0.55, 0, 0.55, 0.91, 1].map((u) => at(u, 0.07)),
    0.4,
    0.27,
    chin,
  );
  for (const x of [-0.93, 0.93]) {
    for (const sign of [-1, 1]) {
      const base = at(x, -0.13, ridgeZ - sign * 0.495);
      const tip = at(x, 0.9, ridgeZ + sign * 0.63);
      beam(out, 'timber', base, tip, level === 0 ? 0.137 : 0.194, 0.175, chin);
      if (level >= 2)
        beam(out, 'bronze', at(x, 0.76, ridgeZ + sign * 0.484), tip, 0.213, 0.191, metal);
    }
  }
  for (const x of [-0.52, 0, 0.52]) {
    beam(out, 'timber', at(x, 0.32, ridgeZ - 0.72), at(x, 0.32, ridgeZ + 0.72), 0.201, 0.194, chin);
    if (level >= 2)
      for (const sign of [-1, 1])
        beam(
          out,
          'bronze',
          at(x, 0.32, ridgeZ + sign * 0.614),
          at(x, 0.32, ridgeZ + sign * 0.735),
          0.221,
          0.215,
          metal,
        );
  }
}

function build(out, level) {
  approach(out, level);
  walls(out, level);
  porchFrame(out, level);
  sideGables(out, level);
  carpentry(out, level);
  crestDetails(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
