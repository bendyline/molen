import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { MATERIAL_REPEAT_METERS } from '../../../../../../../../packages/worldgen/scripts/standard-materials.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick', 0.91),
  stone: surface('trim', 'stone_limestone', 0.84),
  mosaic: surface('trim', 'tile_mosaic', 0.53),
  glaze: surface('trim', 'tile_glazed', 0.47, 0.06),
  glass: surface('window', 'window_punched', 0.34, 0.08),
  iron: surface('trim', 'metal_painted', 0.79, 0.22),
  roof: surface('roof', 'metal_standing_seam', 0.88, 0.18),
};
const C = palette({
  brick: 'aa634c',
  chestnut: '9d5547',
  upper: 'a45e48',
  mortar: 'b28065',
  stone: 'd0b182',
  cap: 'e1be83',
  shade: 'ad8b60',
  base: '8d7667',
  amber: 'd1a457',
  pale: 'd1b891',
  white: 'e6d3a9',
  oxide: '405945',
  jade: '698e59',
  turquoise: '459893',
  lake: '4b889b',
  royal: '477a8e',
  sky: '88b9bd',
  rose: 'a8524e',
  copper: '8a966a',
  saffron: 'dba23e',
  cream: 'e1ce9c',
  iron: '4c574c',
  green: '547364',
  roof: '8f9084',
  skylight: '587475',
  screen: '789292',
  window: '658085',
  glassBright: '94aab0',
  blackGlass: '4e645f',
  entranceGlazing: '1f3232',
  shadow: '654339',
});
const mosaicTones = [C.cream, C.jade, C.sky, C.lake, C.rose, C.saffron, C.turquoise, C.white];
const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../palau-plan.json', import.meta.url), 'utf8'));
const turn = ([x, y, z]) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const mapOut = (out) => ({
  addTriangle: (slot, ref, points, n, uv, c) =>
    out.addTriangle(slot, ref, points.map(turn), turn(n), uv, c),
  addQuad: (slot, ref, points, n, uv, c) =>
    out.addQuad(slot, ref, points.map(turn), turn(n), uv, c),
  addConvexPolygon: (slot, ref, points, n, uv, c) =>
    out.addConvexPolygon(slot, ref, points.map(turn), turn(n), uv, c),
});
const base = -0.91,
  roofY = 17.15,
  beltY = 5.31;
const front = edge(outline[20], outline[18], -1);
const side = edge(outline[12], outline[10], -1);
const plaza = edge(outline[24], outline[25]);
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function panel(out, k, F, a, b, y, h, d, color) {
  if (b <= a || h <= y) return;
  const P = F.p;
  face(out, k, [P(a, y, d), P(b, y, d), P(b, h, d), P(a, h, d)], F.normal, color);
}
function ledge(out, k, F, a, b, y, h, d, color, back = 0) {
  const P = F.p,
    n = F.normal,
    L = [n[2], 0, -n[0]];
  panel(out, k, F, a, b, y, h, d, color);
  face(out, k, [P(a, h, back), P(b, h, back), P(b, h, d), P(a, h, d)], up, color);
  face(out, k, [P(a, y, back), P(b, y, back), P(b, y, d), P(a, y, d)], [0, -1, 0], color);
  if (d - back > 0.1)
    for (const [x, s] of [
      [a, 1],
      [b, -1],
    ]) {
      face(
        out,
        k,
        [P(x, y, back), P(x, y, d), P(x, h, d), P(x, h, back)],
        L.map((v) => s * v),
        color,
      );
    }
}
function pole(out, k, [x, , z], profile, n, color) {
  loft(
    out,
    k,
    profile.map(([y, r]) => radialRing(y, r, r, n).map((p) => [p[0] + x, p[1], p[2] + z])),
    color,
  );
}
function windowPane(out, F, a, b, y, h, d, cols, rows, color) {
  const [ru, rv] = MATERIAL_REPEAT_METERS.window_punched,
    P = F.p;
  const points = [P(a, y, d), P(b, y, d), P(b, h, d), P(a, h, d)];
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    F.normal,
    [
      [0, 0],
      [ru * cols, 0],
      [ru * cols, rv * rows],
      [0, rv * rows],
    ],
    color,
  );
}
function edgeTrim(out, F, left, right, low, high, lod, color = C.stone, depth = 0.09) {
  ledge(out, 'stone', F, left, right, low - 0.063, low + 0.045, depth + 0.04, color);
  ledge(out, 'stone', F, left, right, high - 0.063, high + 0.073, depth, color);
  if (lod > 0) {
    ledge(out, 'stone', F, left, left + 0.087, low, high, depth, color);
    ledge(out, 'stone', F, right - 0.087, right, low, high, depth, color);
  }
}
function glazedBay(out, F, x, w, y, h, lod, rich = false, d = 0.048) {
  const a = x - w / 2,
    b = x + w / 2;
  panel(out, 'stone', F, a - 0.12, b + 0.12, y - 0.15, h + 0.15, d - 0.021, C.shadow);
  windowPane(out, F, a, b, y, h, d, rich ? 3 : 2, rich ? 5 : 4, rich ? C.glassBright : C.window);
  if (lod > 0) edgeTrim(out, F, a - 0.065, b + 0.065, y, h, lod, C.cap, d + 0.065);
  if (lod === 3 && rich) {
    for (let j = 0; j < 5; j++) {
      const h0 = mix(y + 0.12, h - 0.39, j / 5);
      for (const t of [0.21, 0.46, 0.73]) {
        const at = mix(a, b, t);
        const k = (Math.round(x * 12) + j + ((t * 100) | 0) + 300) % mosaicTones.length;
        const tone = mosaicTones[(k + mosaicTones.length) % mosaicTones.length];
        panel(out, 'mosaic', F, at - 0.066, at + 0.066, h0, h0 + 0.26, d + 0.015, tone);
      }
    }
    panel(out, 'iron', F, x - 0.032, x + 0.035, y, h, d + 0.034, C.iron);
    panel(
      out,
      'iron',
      F,
      a,
      b,
      mix(y, h, 0.61) - 0.022,
      mix(y, h, 0.61) + 0.035,
      d + 0.032,
      C.green,
    );
  }
}
function archPath(x, base, half, rise, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [x - half * Math.cos(a), base + rise * Math.sin(a)];
  });
}
function archRing(out, F, x, spring, half, rise, width, d, lod, ornate) {
  const count = [6, 8, 13, 17][lod];
  const inn = archPath(x, spring, half, rise, count);
  const ext = archPath(x, spring, half + width, rise + width * 0.83, count);
  const P = F.p,
    n = F.normal;
  for (let i = 0; i < count; i++) {
    const [a, h] = inn[i],
      [b, j] = inn[i + 1],
      [c, k] = ext[i + 1],
      [e, l] = ext[i];
    const tone = ornate && (i % 4 === 0 || i % 4 === 2) ? C.cap : C.chestnut;
    const slot = ornate && (i % 4 === 0 || i % 4 === 2) ? 'stone' : 'brick';
    face(out, slot, [P(a, h, d), P(b, j, d), P(c, k, d + 0.007), P(e, l, d + 0.007)], n, tone);
    if (lod === 3) {
      face(
        out,
        'brick',
        [P(a, h, 0.015), P(b, j, 0.015), P(b, j, d), P(a, h, d)],
        [0, -1, 0],
        C.chestnut,
      );
      face(
        out,
        'stone',
        [P(e, l, d), P(c, k, d), P(c, k, d - 0.104), P(e, l, d - 0.104)],
        up,
        C.cap,
      );
    }
  }
  return inn;
}
function archGlazing(out, F, x, half, base, spring, rise, d, lod) {
  const P = F.p;
  windowPane(out, F, x - half, x + half, base, spring, d, 3, 3, C.blackGlass);
  const cap = archPath(x, spring, half, rise, 8);
  for (const [[a, h], [b, j]] of pairs(cap)) {
    const points = [P(a, spring - 0.016, d), P(b, spring - 0.016, d), P(b, j, d), P(a, h, d)];
    face(out, 'glass', points, F.normal, C.blackGlass);
  }
  archRing(out, F, x, spring, half, rise, 0.14, d + 0.035, lod, true);
}
function upperCanopy(out, F, x, span, lod) {
  const P = F.p;
  const rim = archPath(x, 12.99, span, 1.04, lod === 3 ? 17 : 12);
  for (const [[a, h], [b, j]] of pairs(rim)) {
    const k = Math.round((a - x) * 47) + Math.round((b - x) * 31);
    const tints = [C.jade, C.amber, C.lake, C.turquoise, C.cream];
    const color = tints[((k % 5) + 5) % 5];
    face(
      out,
      'mosaic',
      [P(a, h - 0.37, 0.041), P(b, j - 0.37, 0.041), P(b, j, 1.11), P(a, h, 1.11)],
      [0, -1, 0],
      color,
    );
    face(
      out,
      'brick',
      [P(a, h, 1.11), P(b, j, 1.11), P(b, j + 0.21, 1.116), P(a, h + 0.21, 1.116)],
      F.normal,
      C.chestnut,
    );
    face(
      out,
      'stone',
      [P(a, h + 0.21, 1.116), P(b, j + 0.21, 1.116), P(b, j + 0.26, 1.17), P(a, h + 0.26, 1.17)],
      F.normal,
      C.cap,
    );
  }
  archRing(out, F, x, 12.63, span, 1.04, 0.24, 0.18, lod, true);
}
function archOpening(out, F, o, lod) {
  const { x, half, spring, rise, top, bottom } = o;
  const curve = archPath(x, spring, half, rise, [6, 8, 13, 20][lod]);
  const P = F.p;
  for (const [[a, h], [b, j]] of pairs(curve)) {
    face(out, 'brick', [P(a, h), P(b, j), P(b, top), P(a, top)], F.normal, C.brick);
    face(
      out,
      'brick',
      [P(a, h, -0.51), P(b, j, -0.51), P(b, j, 0.035), P(a, h, 0.035)],
      [0, -1, 0],
      C.chestnut,
    );
  }
  for (const sign of [-1, 1]) {
    const u = x + sign * half,
      n = [-F.normal[2] * sign, 0, F.normal[0] * sign];
    face(
      out,
      'stone',
      [P(u, bottom, -0.53), P(u, bottom), P(u, spring), P(u, spring, -0.53)],
      n,
      C.base,
    );
  }
  panel(
    out,
    'iron',
    F,
    x - half + 0.04,
    x + half - 0.04,
    bottom,
    spring + 0.02,
    -0.54,
    C.entranceGlazing,
  );
  for (const [[a, h], [b, j]] of pairs(curve)) {
    face(
      out,
      'iron',
      [P(a, spring - 0.02, -0.548), P(b, spring - 0.02, -0.548), P(b, j, -0.548), P(a, h, -0.548)],
      F.normal,
      C.entranceGlazing,
    );
  }
  archRing(out, F, x, spring, half, rise, 0.24, 0.156, lod, true);
  if (lod > 0) {
    const D = -0.49;
    for (const u of [x - 0.64, x, x + 0.64])
      ledge(
        out,
        'iron',
        F,
        u - 0.044,
        u + 0.044,
        bottom + 0.05,
        spring + 0.139,
        D + 0.085,
        C.iron,
        D - 0.015,
      );
    ledge(
      out,
      'iron',
      F,
      x - half + 0.05,
      x + half - 0.05,
      spring - 0.206,
      spring - 0.146,
      D + 0.065,
      C.iron,
      D - 0.01,
    );
    ledge(
      out,
      'stone',
      F,
      x - half + 0.07,
      x + half - 0.07,
      bottom - 0.121,
      bottom + 0.045,
      0.53,
      C.base,
      -0.53,
    );
  }
}
function archedGround(out, F, holes, lod) {
  let from = 0;
  for (const obj of holes) {
    const l = obj.x - obj.half,
      r = obj.x + obj.half;
    panel(out, 'brick', F, from, l, base, beltY - 0.04, 0, C.brick);
    panel(out, 'stone', F, l, r, base, obj.bottom, 0, C.base);
    archOpening(out, F, { ...obj, top: beltY - 0.04 }, lod);
    from = r;
  }
  panel(out, 'brick', F, from, F.length, base, beltY - 0.04, 0, C.brick);
}
function medal(out, F, x, y, r, d, lod, seed) {
  if (lod === 0) return;
  const P = F.p,
    f = F.normal;
  const wheel = (x, y, r, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n;
      return P(x + Math.cos(a) * r, y + Math.sin(a) * r, d);
    });
  const n = lod < 3 ? 8 : 14;
  face(out, 'mosaic', wheel(x, y, r, n), f, mosaicTones[seed % 8]);
  const d2 = d + 0.006;
  if (lod === 3)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        c = Math.cos(a),
        z = Math.sin(a);
      const pt = (d, t) => P(x + (c * d - z * t) * r, y + (z * d + c * t) * r, d2);
      face(
        out,
        'mosaic',
        [pt(0.22, -0.1), pt(0.68, -0.13), pt(0.88, 0), pt(0.68, 0.13), pt(0.22, 0.1)],
        f,
        mosaicTones[(seed + i + 3) % 8],
      );
    }
}
function mosaicPillar(out, F, x, y, h, r, d, lod, seed) {
  const P = F.p(x, y, d),
    n = [5, 6, 5, 14][lod];
  pole(
    out,
    'stone',
    P,
    [
      [y - 0.055, r * 1.32],
      [y + 0.12, r * 1.31],
      [y + 0.32, r * 0.99],
    ],
    n,
    C.stone,
  );
  pole(
    out,
    'mosaic',
    P,
    [
      [y + 0.29, r],
      [h - 0.36, r * 0.88],
    ],
    n,
    mosaicTones[seed % 8],
  );
  if (lod === 3) {
    for (let j = 1; j < 5; j++) {
      const v = mix(y + 0.3, h - 0.36, j / 5);
      pole(
        out,
        'mosaic',
        P,
        [
          [v - 0.077, r * 1.012],
          [v + 0.063, r * 1.014],
        ],
        n,
        mosaicTones[(seed + j + 2) % 8],
      );
    }
    for (let j = 0; j < 4; j++) {
      const v = mix(y + 0.47, h - 0.68, (j + 0.5) / 4);
      medal(out, F, x, v, r * 0.62, d + r * 0.94, lod, seed + j);
    }
  }
  pole(
    out,
    'stone',
    P,
    [
      [h - 0.41, r * 0.87],
      [h - 0.24, r * 1.22],
      [h - 0.068, r * 1.48],
      [h + 0.06, r * 1.41],
    ],
    n,
    C.cap,
  );
  if (lod === 3)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      const p = [P[0] + Math.cos(a) * r * 1.1, h - 0.275, P[2] + Math.sin(a) * r * 1.1];
      sphere(out, 'stone', p, [r * 0.43, 0.16, r * 0.43], C.cap, 6, 4);
    }
}
function balcony(out, F, a, b, y, lod, d = 1.1) {
  ledge(out, 'stone', F, a, b, y - 0.266, y - 0.006, d, C.cap, -0.055);
  ledge(out, 'stone', F, a, b, y - 0.38, y - 0.255, d - 0.12, C.shade, -0.05);
  ledge(out, 'glaze', F, a, b, y + 0.058, y + 0.207, d + 0.042, C.jade, d - 0.145);
  ledge(out, 'glaze', F, a, b, y + 0.704, y + 0.798, d + 0.071, C.oxide, d - 0.15);
  ledge(out, 'stone', F, a, b, y + 0.806, y + 0.862, d + 0.081, C.stone, d - 0.16);
  if (lod === 0) {
    panel(out, 'mosaic', F, a + 0.02, b - 0.02, y + 0.18, y + 0.7, d, C.jade);
    return;
  }
  const count = Math.ceil((b - a) / (lod < 3 ? 0.46 : 0.27));
  for (let i = 0; i < count; i++) {
    const x = mix(a + 0.05, b - 0.09, (i + 0.5) / count),
      p = F.p(x, y, d - 0.043);
    const r = lod === 1 ? 0.075 : 0.056;
    if (lod < 3)
      panel(out, 'glaze', F, x - r, x + r, y + 0.19, y + 0.685, d, i % 3 ? C.jade : C.amber);
    else
      pole(
        out,
        'glaze',
        p,
        [
          [y + 0.19, r * 0.81],
          [y + 0.45, r],
          [y + 0.685, r * 0.74],
        ],
        7,
        i % 3 ? C.jade : C.amber,
      );
  }
}
function sculpt(out, P, height, wide, lod, yaw = 0.2, bust = false) {
  const [x, y, z] = P;
  const n = [8, 10, 11, 21][lod];
  const scale = height;
  const points = bust
    ? [
        [0, 0.23],
        [0.19, 0.34],
        [0.37, 0.31],
        [0.48, 0.19],
        [0.58, 0.16],
      ]
    : [
        [0, 0.155],
        [0.15, 0.166],
        [0.34, 0.143],
        [0.51, 0.104],
        [0.61, 0.14],
        [0.72, 0.151],
        [0.81, 0.096],
      ];
  const outline = points.map(([rise, r], row) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n + yaw,
        local = (((row * 5 + i * 7) % 11) / 11 - 0.5) * wide * 0.043;
      const wr = (r + local) * height;
      return [
        x + Math.cos(a) * wr + rise * wide * 0.135,
        y + rise * scale,
        z + Math.sin(a) * wr * 0.78 + rise * wide * 0.12,
      ];
    }),
  );
  loft(out, 'stone', outline, C.pale);
  const headY = bust ? 0.8 : 0.917,
    size = bust ? 0.115 : 0.092;
  const head = [x + 0.085 * wide, y + headY * height, z + 0.094 * wide];
  sphere(
    out,
    'stone',
    head,
    [size * height, size * height * 1.31, size * height * 0.91],
    C.white,
    lod > 1 ? 12 : 8,
    lod > 1 ? 7 : 5,
  );
  if (lod > 1) {
    sphere(
      out,
      'stone',
      [head[0] + 0.015 * scale, head[1] - 0.018 * scale, head[2] + height * size * 0.81],
      [height * 0.037, height * 0.047, height * 0.041],
      C.pale,
      7,
      4,
    );
    if (!bust) {
      for (const s of [-1, 1]) {
        const a = [x + s * 0.12 * height, y + height * 0.725, z + 0.027 * height];
        const b = [x + s * 0.19 * height, y + height * (s === 1 ? 0.55 : 0.6), z + 0.09 * height];
        const c = [x + s * 0.105 * height, y + height * (s === 1 ? 0.4 : 0.51), z + 0.16 * height];
        beam(out, 'stone', a, b, 0.073 * height, 0.079 * height, C.pale);
        beam(out, 'stone', b, c, 0.058 * height, 0.064 * height, C.pale);
        sphere(out, 'stone', c, [0.037 * height, 0.046 * height, 0.036 * height], C.white, 7, 4);
      }
    }
  }
}
function flowerCapital(out, F, x, y, d, lod, size = 0.23) {
  const P = F.p(x, y, d),
    n = lod < 3 ? 7 : 11;
  pole(
    out,
    'stone',
    P,
    [
      [y - 0.14, size * 0.7],
      [y + 0.007, size],
      [y + 0.137, size * 0.77],
    ],
    n,
    C.cap,
  );
  if (lod === 3)
    for (let i = 0; i < 4; i++) {
      const t = i * Math.PI * 0.5;
      sphere(
        out,
        'stone',
        [P[0] + Math.cos(t) * size * 0.75, y + 0.04, P[2] + Math.sin(t) * size * 0.75],
        [size * 0.55, 0.103, size * 0.55],
        C.cream,
        6,
        4,
      );
    }
}

function historicFront(out, lod) {
  const F = front,
    W = F.length,
    q = W / 3;
  if (lod < 2) {
    panel(out, 'brick', F, 0, W, base, roofY + 0.35, 0, C.brick);
    for (let i = 0; i < 3; i++) {
      const x = (i + 0.5) * q;
      if (lod === 1) archGlazing(out, F, x, q * 0.34, 0.25, 3.7, 1.13, 0.028, lod);
      else glazedBay(out, F, x, q * 0.68, 0.35, 4.65, lod, true);
      glazedBay(out, F, x, q * 0.63, 6, 10.4, lod, true);
      glazedBay(out, F, x, q * 0.63, 11.4, 15.22, lod, true);
    }
  } else {
    const holes = [0, 1, 2].map((i) => ({
      x: (i + 0.5) * q,
      half: q * 0.36,
      spring: 3.72,
      rise: 1.21,
      bottom: -0.25,
    }));
    archedGround(out, F, holes, lod);
    panel(out, 'brick', F, 0, W, beltY - 0.06, 17.76, 0.01, C.brick);
  }
  ledge(out, 'stone', F, 0, W, -0.25, 0.91, 0.052, C.base);
  balcony(out, F, 0.09, W - 0.01, beltY, lod, 1.28);
  if (lod === 1) {
    for (let i = 0; i < 7; i++)
      for (const sign of [-1, 1]) {
        const x = mix(0.48, W - 0.58, i / 6) + sign * 0.167;
        ledge(out, 'mosaic', F, x - 0.081, x + 0.081, 5.52, 9.59, 0.76, mosaicTones[i]);
      }
  }
  if (lod > 1) {
    for (let i = 0; i < 7; i++) {
      const x = mix(0.48, W - 0.58, i / 6);
      for (const s of [-1, 1])
        mosaicPillar(
          out,
          F,
          x + s * 0.167,
          beltY + 0.16,
          9.66,
          0.122,
          0.817,
          lod,
          2 * i + (s + 1) / 2,
        );
    }
    for (let i = 0; i < 3; i++) {
      const x = (i + 0.5) * q;
      glazedBay(out, F, x, q * 0.67, 6.12, 9.63, lod, true, 0.027);
      glazedBay(out, F, x, q * 0.62, 10.89, 13.06, lod, true, 0.04);
      upperCanopy(out, F, x, q * 0.39, lod);
      for (const s of [-1, 1]) {
        const x1 = x + s * q * 0.406;
        ledge(out, 'brick', F, x1 - 0.15, x1 + 0.18, 9.5, 16.19, 0.42, C.chestnut);
        flowerCapital(out, F, x1, 14.94, 0.61, lod, 0.22);
        flowerCapital(out, F, x1, 10.3, 0.5, lod, 0.25);
      }
      ledge(out, 'stone', F, x - q * 0.414, x + q * 0.414, 10.02, 10.24, 0.56, C.stone);
      for (let j = 0; j < 5; j++) {
        const u = mix(x - q * 0.31, x + q * 0.31, j / 4);
        medal(out, F, u, 13.99, 0.247, 0.43, lod, i * 4 + j);
      }
      if (lod > 1) {
        const b = F.p(x + q * 0.37, 10.78, 0.55);
        sculpt(out, b, 1.02, 0.43, lod, 0.2 + i * 0.23, true);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = (i + 0.5) * q;
    ledge(out, 'stone', F, x - q * 0.46, x + q * 0.46, 15.32, 15.52, 0.2, C.stone);
    panel(
      out,
      'mosaic',
      F,
      x - q * 0.463,
      x + q * 0.463,
      15.55,
      17.91,
      0.055,
      i === 1 ? C.sky : tint(C.sky, C.cream, 0.23),
    );
    if (i === 1) {
      const top = archPath(x, 17.87, q * 0.465, 1.63, [8, 10, 13, 19][lod]);
      const P = F.p;
      for (const [[a, h], [b, j]] of pairs(top))
        face(
          out,
          'mosaic',
          [P(a, 17.72, 0.049), P(b, 17.72, 0.049), P(b, j, 0.049), P(a, h, 0.049)],
          F.normal,
          C.sky,
        );
      archRing(out, F, x, 17.88, q * 0.465, 1.66, 0.17, 0.19, lod, true);
      const backs = top.map(([a, y]) => [a, y]);
      for (const [[a, h], [b, j]] of pairs(backs))
        face(
          out,
          'brick',
          [
            P(a, h + 0.04, -0.68),
            P(b, j + 0.04, -0.68),
            P(b, j + 0.04, 0.032),
            P(a, h + 0.04, 0.032),
          ],
          up,
          C.brick,
        );
    }
    if (lod > 0) {
      for (let j = 0; j < 7; j++) {
        const u = mix(x - q * 0.38, x + q * 0.39, (j + 0.5) / 7);
        const lower = 15.69 + (j % 3) * 0.1;
        const r = 0.38 + (j === 3 ? 0.16 : 0);
        const P = F.p;
        face(
          out,
          'mosaic',
          [
            P(u - r * 0.56, lower, 0.071),
            P(u + r * 0.63, lower, 0.071),
            P(u + r * 0.35, lower + 1.25, 0.071),
            P(u - r * 0.37, lower + 1.25, 0.071),
          ],
          F.normal,
          mosaicTones[(i * 8 + j + 1) % 8],
        );
        medal(out, F, u, lower + 1.36, r * 0.3, 0.079, lod, i + j * 3);
      }
      for (let j = 0; j < 8; j++)
        medal(
          out,
          F,
          mix(x - q * 0.42, x + q * 0.42, j / 7),
          17.49,
          0.167,
          0.072,
          lod,
          i * 2 + j + 3,
        );
    }
  }
  for (const y of [14.96, 17.83]) {
    ledge(out, 'glaze', F, -0.02, W + 0.02, y - 0.033, y + 0.078, 0.153, C.jade);
    ledge(out, 'stone', F, -0.03, W + 0.03, y + 0.071, y + 0.212, 0.249, C.cream);
  }
  if (lod > 1)
    for (let i = 0; i < 8; i++) {
      const p = F.p(mix(0.22, W - 0.15, i / 7), 18.32, 0.157);
      pole(
        out,
        'brick',
        p,
        [
          [17.88, 0.14],
          [18.54, 0.13],
          [18.77, 0.094],
        ],
        lod > 2 ? 10 : 6,
        C.brick,
      );
      if (lod > 1) sphere(out, 'stone', [p[0], 18.79, p[2]], [0.114, 0.135, 0.114], C.cream, 7, 4);
    }
}
function historicSide(out, lod) {
  const F = side,
    W = F.length;
  if (lod < 2) {
    panel(out, 'brick', F, 0, W, base, roofY + 0.31, 0, C.brick);
    for (let i = 0; i < 7; i++) {
      const x = 3.1 + i * 7.12;
      if (lod === 1 && i === 0) archGlazing(out, F, x, 2.14, 0.28, 3.67, 1.18, 0.021, lod);
      else glazedBay(out, F, x, 3.95, 0.82, 4.53, lod, i === 0);
      glazedBay(out, F, x, 4.37, 6.03, 10.04, lod, true);
      glazedBay(out, F, x, 4.48, 11.25, 15.36, lod, true);
    }
  } else {
    archedGround(out, F, [{ x: 2.67, half: 2.14, spring: 3.72, rise: 1.21, bottom: -0.25 }], lod);
    panel(out, 'brick', F, 0, W, beltY - 0.06, roofY + 0.38, 0.012, C.brick);
    for (let i = 0; i < 7; i++) {
      const x = 3.1 + i * 7.12,
        rich = i < 5;
      const span = rich ? 4.8 : 4.1;
      if (i) {
        const feet = i === 1 ? 0.27 : 1.08,
          archTop = 3.63;
        glazedBay(out, F, x, rich ? 2.38 : 3.1, feet, archTop, lod, true);
        archRing(out, F, x, archTop, rich ? 1.2 : 1.57, 0.63, 0.18, 0.137, lod, true);
        if (lod > 1) medal(out, F, x, 4.15, 0.185, 0.196, lod, i + 3);
      }
      const trim = lod === 1 ? 0.26 : 0.42;
      for (const shift of [-span * 0.54, span * 0.54]) {
        const pos = x + shift;
        ledge(out, 'brick', F, pos - 0.125, pos + 0.125, 5.41, 16.84, trim, C.chestnut);
        if (lod > 1) {
          flowerCapital(out, F, pos, 10.4, 0.435, lod, 0.24);
          mosaicPillar(out, F, pos, 12.18, 16.02, 0.132, 0.411, lod, i + (shift > 0 ? 3 : 0));
        }
      }
      const level = i < 2 ? 6.12 : 6.91;
      glazedBay(out, F, x, span, level, 10.19, lod, true);
      glazedBay(out, F, x, span * 0.95, 11.58, 14.23, lod, true, 0.048);
      if (lod > 1 || i < 3) archRing(out, F, x, 13.96, span * 0.51, 1.54, 0.235, 0.48, lod, true);
      if (lod > 1) {
        const a = x - span * 0.51,
          b = x + span * 0.51;
        ledge(out, 'glaze', F, a, b, 10.41, 10.51, 0.3, C.jade);
        ledge(out, 'stone', F, a, b, 10.5, 10.61, 0.4, C.stone);
        const first = i < 2;
        for (let j = 0; j < (first ? 5 : 3); j++) {
          const p = mix(a + 0.25, b - 0.25, (j + 0.5) / (first ? 5 : 3));
          ledge(out, 'brick', F, p - 0.06, p + 0.06, 7.29, 10.22, 0.24, C.chestnut);
          medal(out, F, p, 10.85, 0.165, 0.466, lod, i + j);
        }
        if (i > 1 && i < 5) balcony(out, F, a, b, 10.96, lod, 0.7);
        if (i < 3)
          for (let j = 0; j < 3; j++)
            medal(out, F, mix(a + 0.4, b - 0.4, (j + 0.5) / 3), 15.93, 0.234, 0.2, lod, i + j + 1);
      }
    }
    if (lod > 1)
      for (let i = 0; i < (lod === 3 ? 7 : 4); i++)
        mosaicPillar(
          out,
          F,
          0.39 + i * 2.02,
          beltY + 0.15,
          9.45,
          0.145,
          i < 5 ? 0.87 : 0.528,
          lod,
          i + 3,
        );
  }
  ledge(out, 'stone', F, 0, W, -0.23, 0.79, 0.06, C.base);
  balcony(out, F, 0, 13.35, beltY, lod === 1 ? 0 : lod, 1.28);
  for (const y of [10.34, 15.33, 16.87, 17.54]) {
    ledge(
      out,
      y === 15.33 ? 'glaze' : 'stone',
      F,
      0,
      W,
      y,
      y + 0.1,
      y > 15.5 ? 0.255 : 0.18,
      y === 15.33 ? C.jade : C.stone,
    );
  }
  if (lod > 1)
    for (let i = 0; i < 12; i++) {
      const p = F.p(0.25 + i * 4.64, 17.3, 0.225);
      pole(
        out,
        'brick',
        p,
        [
          [16.76, 0.18],
          [17.89, 0.194],
          [18.12, 0.151],
        ],
        lod > 2 ? 9 : 5,
        C.brick,
      );
      if (lod > 1 && (lod === 3 || i % 3 === 0))
        roofFinial(out, F, 0.25 + i * 4.64, 18.01, 0.25, lod);
    }
}
function roofFinial(out, F, x, y, d, lod) {
  const P = F.p(x, y, d);
  pole(
    out,
    'iron',
    P,
    [
      [y, 0.038],
      [y + 0.67, 0.028],
    ],
    5,
    C.iron,
  );
  if (lod < 2) return;
  const wheel = Array.from({ length: lod === 3 ? 12 : 8 }, (_, i) => {
    const a = (i * 2 * Math.PI) / (lod === 3 ? 12 : 8);
    return F.p(x + Math.cos(a) * 0.175, y + 0.71 + Math.sin(a) * 0.175, d);
  });
  for (const [a, b] of pairs([...wheel, wheel[0]])) {
    if (lod > 2) beam(out, 'iron', a, F.p(x, y + 0.71, d), 0.014, 0.013, C.iron);
    beam(out, 'iron', a, b, 0.014, 0.013, C.iron);
  }
}

function cornerGroup(out, lod) {
  const anchor = [18.84, 28.34],
    n = [5, 7, 10, 17][lod];
  const p = [anchor[0], 0, anchor[1]];
  pole(
    out,
    'stone',
    p,
    [
      [base, 1.06],
      [0.77, 1.08],
      [0.93, 1.02],
    ],
    n,
    C.base,
  );
  pole(
    out,
    'mosaic',
    p,
    [
      [0.72, 1.04],
      [1.23, 1.028],
      [1.44, 0.995],
    ],
    n,
    C.amber,
  );
  pole(
    out,
    'brick',
    p,
    [
      [1.4, 0.985],
      [4.79, 0.99],
      [5.24, 1.075],
    ],
    n,
    C.brick,
  );
  pole(
    out,
    'stone',
    p,
    [
      [4.92, 1.04],
      [5.22, 1.41],
      [5.64, 1.58],
      [6.22, 1.57],
      [6.38, 1.27],
    ],
    n,
    C.stone,
  );
  pole(
    out,
    'brick',
    p,
    [
      [5.85, 1.15],
      [17.31, 1.17],
      [18.45, 1.16],
      [19.2, 1.01],
      [20.17, 0.82],
    ],
    n,
    C.brick,
  );
  pole(
    out,
    'glaze',
    p,
    [
      [17.61, 1.22],
      [18.03, 1.23],
      [18.11, 1.18],
    ],
    n,
    C.jade,
  );
  pole(
    out,
    'stone',
    p,
    [
      [19.67, 0.92],
      [19.83, 1.06],
      [20.18, 1.12],
      [20.3, 1.01],
    ],
    n,
    C.stone,
  );
  pole(
    out,
    'glass',
    p,
    [
      [20.29, 0.858],
      [21.65, 0.815],
    ],
    n,
    C.glassBright,
  );
  pole(
    out,
    'roof',
    p,
    [
      [21.57, 0.946],
      [21.84, 0.84],
      [22.35, 0.63],
      [22.63, 0.224],
      [22.686, 0.065],
    ],
    n,
    C.sky,
  );
  pole(
    out,
    'iron',
    p,
    [
      [22.58, 0.054],
      [23.18, 0.035],
    ],
    6,
    C.iron,
  );
  if (lod < 2) {
    pole(
      out,
      'stone',
      [20.02, 0, 29.25],
      [
        [5.49, 0.55],
        [6.25, 0.56],
        [8.08, 0.27],
        [9.41, 0.2],
      ],
      5,
      C.pale,
    );
    return;
  }
  sculpt(out, [19.96, 4.75, 29.51], 3.96, 0.87, lod, 0.78);
  sculpt(out, [19.27, 7.86, 28.98], 3.05, 0.61, lod, 0.48);
  if (lod > 1) {
    const Q = [19.96, 4.75, 29.51],
      S = [19.27, 7.86, 28.98];
    beam(
      out,
      'stone',
      [Q[0] - 0.21, 7.65, Q[2] + 0.01],
      [Q[0] - 0.85, 8.03, Q[2] + 0.28],
      0.23,
      0.19,
      C.pale,
    );
    beam(
      out,
      'stone',
      [Q[0] - 0.85, 8.03, Q[2] + 0.28],
      [Q[0] - 1.29, 8.25, Q[2] + 0.44],
      0.18,
      0.17,
      C.pale,
    );
    beam(
      out,
      'stone',
      [S[0] + 0.12, 10.03, S[2] + 0.1],
      [S[0] + 0.89, 10.27, S[2] + 0.31],
      0.2,
      0.18,
      C.pale,
    );
    const t = [S[0] + 0.81, 8.33, S[2] + 0.71],
      u = [S[0] + 1.17, 11.24, S[2] + 0.33];
    beam(out, 'stone', t, u, 0.074, 0.078, C.cream);
    const banner = [u, [u[0] - 0.99, 10.41, u[2] - 0.33], [t[0] - 0.81, 8.84, t[2] - 0.27], t];
    face(out, 'stone', banner, [0.5, 0, 0.5], C.stone);
    face(out, 'stone', banner, [-0.5, 0, -0.5], C.pale);
    for (const [k, [x, y, z, h]] of [
      [19.45, 5.9, 28.4, 1.86],
      [18.98, 6.3, 29.23, 1.62],
      [20.02, 5.94, 28.71, 2.15],
      [19.34, 6.3, 29.33, 1.92],
    ].entries())
      sculpt(out, [x, y, z], h, 0.7, lod, k * 0.31, true);
    pole(
      out,
      'stone',
      [19.61, 0, 29.33],
      [
        [3.46, 0.43],
        [3.85, 0.76],
        [4.02, 0.68],
        [4.76, 0.52],
        [4.94, 0.81],
      ],
      n,
      C.stone,
    );
    for (let i = 0; i < 4; i++) {
      const a = 0.18 + i * 0.27,
        B = [p[0] + 1.05 * Math.cos(a), 0.79, p[2] + 1.05 * Math.sin(a)],
        D = [p[0] + 1.69 * Math.cos(a), 0.79, p[2] + 1.69 * Math.sin(a)];
      const F = edge(
        [B[0] + 0.19 * Math.sin(a), B[2] - 0.19 * Math.cos(a)],
        [B[0] - 0.19 * Math.sin(a), B[2] + 0.19 * Math.cos(a)],
      );
      medal(out, F, F.length * 0.5, 1.22, 0.228, 0.067, lod, i);
      if (i === 1 || i === 3) medal(out, F, F.length * 0.5, 4.02, 0.193, 0.6, lod, i + 3);
      if (lod > 2) beam(out, 'stone', [B[0], 4.32, B[2]], [D[0], 5.86, D[2]], 0.203, 0.22, C.shade);
    }
  }
  for (let i = 0; i < (lod === 1 ? 6 : 10); i++) {
    const a = (i * 2 * Math.PI) / (lod === 1 ? 6 : 10),
      ca = Math.cos(a),
      sa = Math.sin(a);
    const foot = [p[0] + 0.856 * ca, 20.22, p[2] + 0.856 * sa],
      top = [p[0] + 0.82 * ca, 21.71, p[2] + 0.82 * sa];
    beam(out, 'iron', foot, top, 0.068, 0.071, C.iron);
    if (lod > 1)
      beam(out, 'iron', top, [p[0] + 1.16 * ca, 22.55, p[2] + 1.16 * sa], 0.035, 0.045, C.iron);
  }
}

function historicPlaza(out, lod) {
  const F = plaza,
    W = F.length;
  for (let i = 0; i < 5; i++) {
    const x = ((i + 0.5) * W) / 5,
      w = (W / 5) * 0.7;
    if (lod > 0) ledge(out, 'brick', F, x - w * 0.72, x - w * 0.65, 2.54, 16.55, 0.15, C.chestnut);
    glazedBay(out, F, x, w, 1.24, 4.14, lod, false);
    glazedBay(out, F, x, w, 5.16, 8.32, lod, true);
    glazedBay(out, F, x, w, 9.43, 14.6, lod, true);
    if (lod > 1) archRing(out, F, x, 14.59, w * 0.5, 1.01, 0.205, 0.185, lod, true);
    if (lod > 1) ledge(out, 'stone', F, x - w * 0.52, x + w * 0.52, 8.47, 8.63, 0.212, C.cap);
  }
}
function roofscape(out, lod) {
  cap(out, 'roof', outline, roofY, C.roof);
  const upstand = (left, right, a, b, foot, top, wall = C.chestnut) =>
    box(out, 'brick', [left, foot, a], [right, top, b], wall);
  // Generic roof layout (2026-12-15) in the hall box x 0.6..19.6, z -28.96..29.1 taken from the
  // straight OSM outline edges: a central monitor at 40% of each dimension, two 2.5 m ridge
  // skylights centred at 20% and 80% of the width over the middle 60% of the length, four vents.
  upstand(6.3, 13.9, -11.54, 11.68, roofY - 0.01, 18.46);
  box(out, 'roof', [6.45, 18.443, -11.38], [13.75, 18.51, 11.47], C.roof);
  const skylight = (a, b, z1, z2) => {
    const mid = (a + b) * 0.5,
      h = roofY + 0.53,
      ridge = h + 0.35,
      y = roofY;
    upstand(a, b, z1, z2, y, h, C.brick);
    for (const [lo, hi] of [
      [a, mid],
      [mid, b],
    ]) {
      const atx = (x) => (x === mid ? ridge : h + 0.043);
      const P = (x, z) => [x, atx(x), z];
      face(out, 'glass', [P(lo, z1), P(hi, z1), P(hi, z2), P(lo, z2)], up, C.skylight);
      if (lod > 1) {
        beam(out, 'iron', P(lo, z1), P(lo, z2), 0.048, 0.053, C.iron);
        const count = Math.ceil((z2 - z1) / (lod === 3 ? 1.31 : 7.5));
        for (let i = 0; i <= count; i++) {
          const z = mix(z1, z2, i / count);
          beam(out, 'iron', P(lo, z), P(hi, z), 0.042, 0.046, C.iron);
        }
      }
    }
    for (const [z, n] of [
      [z1, [0, 0, -1]],
      [z2, [0, 0, 1]],
    ])
      face(
        out,
        'roof',
        [
          [a, h, z],
          [b, h, z],
          [mid, ridge, z],
        ],
        n,
        C.screen,
      );
  };
  skylight(3.15, 5.65, -17.35, 17.49);
  skylight(14.55, 17.05, -17.35, 17.49);
  if (lod > 0)
    for (const [x, z] of [
      [8.6, -20.25],
      [11, -20.25],
      [8.6, 19.47],
      [11, 19.47],
    ]) {
      box(out, 'roof', [x, roofY, z], [x + 0.57, 18.1, z + 0.92], C.roof);
      box(out, 'iron', [x - 0.025, 18.077, z - 0.012], [x + 0.6, 18.2, z + 0.96], C.iron);
    }
}
function buildLandmark(builder, lod) {
  const out = mapOut(builder);
  for (let i = 0; i < outline.length; i++) {
    if (i === 10 || i === 11 || i === 18 || i === 19) continue;
    const F = edge(outline[i], outline[(i + 1) % outline.length]);
    const peak = i >= 12 && i <= 17 ? 17.82 : roofY + 0.02;
    panel(out, 'brick', F, 0, F.length, base, peak, 0, i >= 12 && i <= 17 ? C.brick : C.chestnut);
    if (F.length > 0.28 && lod > 0) {
      ledge(out, 'stone', F, 0, F.length, base, 0.37, 0.044, C.base);
      ledge(out, 'stone', F, 0, F.length, peak - 0.175, peak + 0.015, 0.078, C.stone);
    }
    if (lod > 0 && i >= 12 && i <= 17)
      panel(out, 'mosaic', F, 0, F.length, 16.63, 17.41, 0.085, C.cream);
  }
  historicFront(out, lod);
  historicSide(out, lod);
  historicPlaza(out, lod);
  roofscape(out, lod);
  cornerGroup(out, lod);
}
export const buildSkyline = outward((out) => buildLandmark(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildLandmark(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => buildLandmark(out, 2));
export const buildCloseup = outward((out) => buildLandmark(out, 3), { maxTriangles: 64000 });
export const buildMaster = buildCloseup;
