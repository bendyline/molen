import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { letterAt } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import fit from '../native-map.json' with { type: 'json' };
import { buildBays } from './bays.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  dressings: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.81 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const shade = {
  body: rgb('d4c7a9'),
  trim: rgb('eeead7'),
  roof: rgb('a04e3b'),
  ridge: rgb('87412f'),
  glass: rgb('4b555e'),
  paint: rgb('5c6869'),
  dark: rgb('465255'),
  amber: rgb('afa15e'),
  timber: rgb('906a4b'),
  steps: rgb('908a83'),
  stoneLow: rgb('8c8272'),
};
const { across, front } = fit;
const xz = ([u, v]) => [u * across[0] + v * front[0], u * across[1] + v * front[1]];
const uv = ([x, z]) => [x * across[0] + z * across[1], x * front[0] + z * front[1]];
const p = ([u, y, v]) => {
  const [x, z] = xz([u, v]);
  return [x, y, z];
};
const draw = (out, slot, pts, color) => quad4(out, slot, ...pts.map(p), color);
const beam = (out, slot, pts, w, d, color) => beamPath(out, slot, pts.map(p), w, d, color);
const REF = 'palette:#ffffff';
const extraGlyphs = {
  Z: [
    [0, 1],
    [1, 1],
    [0, 0],
    [1, 0],
  ],
  Y: [
    [0, 1],
    [0.5, 0.48],
    [1, 1],
    [0.5, 0.48],
    [0.5, 0],
  ],
  O: [
    [0.23, 0],
    [0.77, 0],
    [1, 0.23],
    [1, 0.77],
    [0.77, 1],
    [0.23, 1],
    [0, 0.77],
    [0, 0.23],
    [0.23, 0],
  ],
  W: [
    [0, 1],
    [0.18, 0],
    [0.5, 0.63],
    [0.82, 0],
    [1, 1],
  ],
};

function inscriptionAt(text, u, v) {
  const index = Math.floor(u),
    glyph = extraGlyphs[text[index]];
  if (!glyph) return letterAt(text, u, v, 0.12);
  const x = (u - index) / 0.75;
  if (x > 1) return false;
  return glyph.slice(1).some(([b, c], i) => {
    const [a, d] = glyph[i],
      du = b - a,
      dv = c - d;
    const t = Math.max(0, Math.min(1, ((x - a) * du + (v - d) * dv) / (du * du + dv * dv)));
    return Math.hypot(x - a - t * du, v - d - t * dv) < 0.12;
  });
}

function box(out, slot, [x, y, z], [X, Y, Z], color) {
  const a = [x, y, z],
    b = [X, y, z],
    c = [X, y, Z],
    d = [x, y, Z];
  const A = [x, Y, z],
    B = [X, Y, z],
    C = [X, Y, Z],
    D = [x, Y, Z];
  for (const q of [
    [d, c, C, D],
    [b, a, A, B],
    [a, d, D, A],
    [c, b, B, C],
    [D, C, B, A],
    [a, b, c, d],
  ])
    draw(out, slot, q, color);
}

function outlineRoofHeight(k, u, v) {
  return k === 1
    ? 8.64 + Math.max(0, 3.74 * (1 - Math.abs(u) / 5.62))
    : 5.15 + Math.max(0, 3.1 * (1 - Math.abs(v - fit.roofMid) / 6.56));
}
const rectangle = (out, slot, F, l, r, lo, hi, d, color) =>
  quad4(out, slot, F.P(l, lo, d), F.P(r, lo, d), F.P(r, hi, d), F.P(l, hi, d), color);

function wallsAndRoof(out, k, lod) {
  const caps = withFootprintCaps(out),
    shape = fit.ranges[k],
    ring = outwardRing(shape.map(xz));
  const middle = k === 1,
    eave = middle ? 8.64 : 5.15;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(a, b),
      l = uv(a),
      r = uv(b);
    if (F.length < 0.018) continue;
    const outward = uv(F.normal),
      frontFace = outward[1] > 0.92;
    const inside = Math.abs(l[0] - r[0]) < 0.011 && Math.abs(Math.abs(l[0]) - 5.62) < 0.012;
    const windows = [];
    if (!inside && lod > 0) {
      const count =
        F.length >= 2.6
          ? Math.max(1, Math.round(F.length / (middle && frontFace ? 3.65 : 3.27)))
          : 0;
      for (let j = 0; j < count; j++) {
        const center = (F.length * (j + 0.5)) / count;
        const door = fit.entries.some(
          ({ uv: v }) =>
            Math.hypot(
              v[0] - (l[0] + ((r[0] - l[0]) * center) / F.length),
              v[1] - (l[1] + ((r[1] - l[1]) * center) / F.length),
            ) < 1.06,
        );
        if (count === 0 || center < 0.67 || center > F.length - 0.67) continue;
        const low = door ? -0.35 : 0.95;
        windows.push({ center, width: door ? 1.29 : 1.13, low, high: door ? 3.1 : 3.46, door });
        if (middle && frontFace) windows.push({ center, width: 1.07, low: 5.9, high: 7.57 });
      }
    }
    if (middle && frontFace && F.length > 9) {
      const windowsAt = [0.5, 0.5 - 3.45 / F.length, 0.5 + 3.45 / F.length];
      windows.splice(
        0,
        windows.length,
        ...windowsAt.map((q, j) => ({
          center: q * F.length,
          width: j === 0 ? 1.63 : 1.19,
          low: j === 0 ? 0.54 : 0.86,
          high: 3.94,
          door: j === 0,
        })),
        ...windowsAt.map((q) => ({ center: q * F.length, width: 1.24, low: 5.92, high: 7.67 })),
        { center: F.length * 0.5, width: 1.62, low: 8.91, high: 9.94 },
      );
    }
    buildBays(
      out,
      F,
      windows.filter((w) => w.low < eave && (!w.door || (middle && frontFace))),
      lod,
      -2.35,
      eave,
      shade,
    );
    const roofA = outlineRoofHeight(k, ...l),
      roofB = outlineRoofHeight(k, ...r);
    const slopeBreak =
      middle && l[0] * r[0] < 0
        ? (0 - l[0]) / (r[0] - l[0])
        : !middle && (l[1] - fit.roofMid) * (r[1] - fit.roofMid) < 0
          ? (fit.roofMid - l[1]) / (r[1] - l[1])
          : -1;
    const faceSplit =
      slopeBreak > 1e-4 && slopeBreak < 0.9999
        ? [
            [0, roofA],
            [F.length * slopeBreak, middle ? 12.38 : 8.25],
            [F.length, roofB],
          ]
        : [
            [0, roofA],
            [F.length, roofB],
          ];
    for (let j = 0; j + 1 < faceSplit.length; j++) {
      const [x, h] = faceSplit[j],
        [X, H] = faceSplit[j + 1];
      if (Math.max(h, H) > eave + 0.02)
        quad4(
          out,
          'wall',
          F.P(x, eave - 0.005),
          F.P(X, eave - 0.005),
          F.P(X, Math.max(eave, H)),
          F.P(x, Math.max(eave, h)),
          shade.body,
        );
      if (lod > 0 && frontFace && middle && Math.max(h, H) > eave + 0.03)
        quad4(
          out,
          'dressings',
          F.P(x, h - 0.36, 0.047),
          F.P(X, H - 0.36, 0.047),
          F.P(X, H + 0.022, 0.047),
          F.P(x, h + 0.022, 0.047),
          shade.trim,
        );
    }
    if (!inside && F.length > 0.25 && lod > 0) {
      fbox(out, 'dressings', F, 0, F.length, -0.54, 0.39, 0.01, 0.135, shade.stoneLow);
      if (!middle)
        for (const [lo, hi, d] of [
          [eave - 0.38, eave - 0.14, 0.125],
          [eave - 0.14, eave + 0.03, 0.21],
        ])
          fbox(out, 'dressings', F, 0, F.length, lo, hi, 0, d, shade.trim);
    }
    if (middle && frontFace && F.length > 9 && lod > 0) {
      const small = windows.at(-1);
      if (small?.low > eave)
        buildBays(out, F, [small], lod, small.low, small.high, shade, { overlay: true });
      sign(out, F, lod);
    }
  }
  for (const facet of fit.roofFacets[k]) {
    caps.addCap(
      'roof',
      REF,
      facet.map(xz),
      [],
      (q) => outlineRoofHeight(k, ...uv(q)),
      [0, 1, 0],
      (q) => q,
      shade.roof,
    );
  }
  if (lod > 0) {
    const l = Math.min(...shape.map((q) => q[0])),
      r = Math.max(...shape.map((q) => q[0]));
    const a = Math.min(...shape.map((q) => q[1])),
      b = Math.max(...shape.map((q) => q[1]));
    if (middle)
      beam(
        out,
        'roof',
        [
          [0, 12.43, a + 0.12],
          [0, 12.43, b - 0.04],
        ],
        0.16,
        0.16,
        shade.ridge,
      );
    else
      beam(
        out,
        'roof',
        [
          [l + 0.18, 8.3, fit.roofMid],
          [r - 0.14, 8.3, fit.roofMid],
        ],
        0.15,
        0.16,
        shade.ridge,
      );
  }
}

function sign(out, F, lod) {
  const m = F.length * 0.5;
  fbox(out, 'dressings', F, m - 3.86, m + 3.86, 7.91, 8.58, 0.035, 0.15, shade.trim);
  const count = lod === 1 ? 11 : 27;
  const innerCornice = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1),
      a = 2 * t - 1;
    const y = 8.32 + 3.37 * Math.pow(Math.max(0, 1 - a * a), 0.8);
    return [m + a * 4.96, Math.min(y, outlineRoofHeight(1, a * 4.96, 0) - 0.43)];
  });
  for (let i = 0; i + 1 < innerCornice.length; i++) {
    const [a, b] = innerCornice[i],
      [x, y] = innerCornice[i + 1];
    quad4(
      out,
      'dressings',
      F.P(a, b, 0.044),
      F.P(x, y, 0.044),
      F.P(x, y + 0.13, 0.044),
      F.P(a, b + 0.13, 0.044),
      shade.trim,
    );
  }
  if (lod < 2) return;
  const text = 'SZYB DANILOWICZA',
    w = 5.55,
    across = lod === 2 ? 95 : 124,
    rows = lod === 2 ? 7 : 9;
  for (let j = 0; j < rows; j++) {
    let start = -1;
    for (let i = 0; i <= across; i++) {
      const lit =
        i < across && inscriptionAt(text, ((i + 0.5) / across) * text.length, (j + 0.5) / rows);
      if (lit && start < 0) start = i;
      if (!lit && start >= 0) {
        const a = m - w / 2 + (start * w) / across,
          b = m - w / 2 + (i * w) / across,
          y = 8.05 + (j * 0.38) / rows;
        rectangle(out, 'iron', F, a, b, y, y + 0.38 / rows, 0.157, shade.dark);
        start = -1;
      }
    }
  }
  const cross = m - w / 2 + (w * 9.34) / text.length;
  if (lod === 3)
    quad4(
      out,
      'iron',
      F.P(cross - 0.11, 8.17, 0.159),
      F.P(cross + 0.09, 8.25, 0.159),
      F.P(cross + 0.09, 8.29, 0.159),
      F.P(cross - 0.11, 8.21, 0.159),
      shade.dark,
    );
  for (const k of [m - 3.31, m + 3.3]) {
    for (const sign of [-1, 1]) {
      beamPath(
        out,
        'iron',
        [F.P(k - sign * 0.16, 8.01, 0.164), F.P(k + sign * 0.135, 8.43, 0.164)],
        0.065,
        0.049,
        shade.dark,
      );
      beamPath(
        out,
        'iron',
        [F.P(k + sign * 0.048, 8.44, 0.167), F.P(k + sign * 0.207, 8.32, 0.167)],
        0.093,
        0.062,
        shade.dark,
      );
    }
  }
}

function secondaryDoors(out, lod) {
  if (lod === 0) return;
  for (const [i, e] of fit.entries.entries()) {
    const along = i === 0 ? front : across.map((x) => -x);
    const y = fit.terrain.heights[i + 1].elevation - fit.terrain.datum + 0.2;
    const F = facade(xz(e.uv), along);
    fbox(out, 'dressings', F, -0.79, 0.79, y, y + 2.89, -0.035, 0.089, shade.trim);
    fbox(out, 'timber', F, -0.62, 0.62, y + 0.11, y + 2.66, 0.09, 0.13, shade.timber);
    if (lod > 1)
      for (const z of [-0.35, 0.35]) {
        rectangle(out, 'iron', F, z - 0.13, z + 0.13, y + 1.68, y + 2.45, 0.132, shade.glass);
      }
    fbox(out, 'dressings', F, -0.89, 0.89, y - 0.18, y + 0.065, 0, 0.45, shade.steps);
  }
}

function entrance(out, lod) {
  const front = 6.83;
  const count = lod === 0 ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const landing = 0.51 * (1 - i / count),
      depth = front + ((i + 1) / count) * 2.33;
    box(out, 'dressings', [-4.62, -0.29, front - 0.21], [4.62, landing, depth], shade.steps);
  }
  const canopy = [
    [-5.78, 5.0, front + 2.38],
    [5.78, 5.0, front + 2.38],
    [5.78, 5.43, front - 0.31],
    [-5.78, 5.43, front - 0.31],
  ];
  draw(out, 'iron', canopy, shade.paint);
  draw(out, 'timber', canopy.toReversed(), shade.timber);
  beam(out, 'iron', [canopy[0], canopy[1]], 0.15, 0.14, shade.dark);
  if (lod === 0) return;
  for (const u of [-5.18, -2.48, 2.48, 5.18]) {
    beam(
      out,
      'iron',
      [
        [u, 4.1, front],
        [u, 4.95, front + 1.63],
        [u, 5.26, front],
      ],
      0.063,
      0.063,
      shade.dark,
    );
    if (lod > 1) {
      const brace = [];
      for (let i = 0; i <= 13; i++) {
        const a = (i / 13) * Math.PI * 1.46;
        brace.push([u, 4.57 + 0.28 * Math.sin(a), front + 0.7 - 0.29 * Math.cos(a)]);
      }
      beam(out, 'iron', brace, 0.036, 0.036, shade.dark);
    }
  }
  for (const u of [-4.42, 4.42]) {
    beam(
      out,
      'iron',
      [
        [u, 1.56, front + 0.22],
        [u, 1.02, front + 2.29],
      ],
      0.051,
      0.052,
      shade.dark,
    );
    for (let i = 0; i < (lod === 1 ? 4 : 7); i++) {
      const t = i / (lod === 1 ? 3 : 6);
      beam(
        out,
        'iron',
        [
          [u, 0.54 * (1 - t), front + 0.23 + t * 2.05],
          [u, 1.55 - 0.52 * t, front + 0.23 + t * 2.05],
        ],
        0.032,
        0.032,
        shade.dark,
      );
    }
  }
  if (lod > 1) {
    for (const u of [-2.93, 0, 2.93]) {
      beam(
        out,
        'iron',
        [
          [u, 4.91, front + 0.48],
          [u, 4.11, front + 0.48],
        ],
        0.043,
        0.044,
        shade.dark,
      );
      box(out, 'iron', [u - 0.21, 4.1, front + 0.28], [u + 0.21, 4.19, front + 0.67], shade.dark);
      box(out, 'iron', [u - 0.15, 3.73, front + 0.33], [u + 0.15, 4.09, front + 0.61], shade.amber);
      box(out, 'iron', [u - 0.18, 3.69, front + 0.29], [u + 0.18, 3.74, front + 0.65], shade.dark);
    }
  }
}

function headframe(out, lod) {
  const L = -2.17,
    R = 2.19,
    N = -3.88,
    S = -0.06,
    lo = 10.82,
    deck = 19.36,
    top = 23.5;
  box(out, 'iron', [L + 0.18, lo, N + 0.18], [R - 0.19, 17.12, S - 0.19], shade.paint);
  for (const u of [L, R])
    for (const v of [N, S])
      beam(
        out,
        'iron',
        [
          [u, lo, v],
          [u, top - 0.23, v],
        ],
        0.184,
        0.176,
        shade.dark,
      );
  for (const u of [L, R]) {
    beam(
      out,
      'iron',
      [
        [u, 7.64, N - 1.96],
        [u, deck - 0.24, N],
      ],
      0.27,
      0.23,
      shade.dark,
    );
    beam(
      out,
      'iron',
      [
        [u, 18.14, S],
        [u, deck, N],
      ],
      0.15,
      0.14,
      shade.paint,
    );
    if (lod > 0) {
      for (const y of [12.88, 16.83, 18.11, 19.4, 22.56])
        beam(
          out,
          'iron',
          [
            [u, y, N],
            [u, y, S],
          ],
          0.135,
          0.11,
          shade.dark,
        );
      beam(
        out,
        'iron',
        [
          [u, 17.22, N],
          [u, 19.31, S],
        ],
        0.119,
        0.113,
        shade.dark,
      );
    }
  }
  box(
    out,
    'iron',
    [L - 0.41, deck - 0.17, N - 0.37],
    [R + 0.33, deck + 0.08, S + 0.5],
    shade.paint,
  );
  box(out, 'iron', [L - 0.46, top - 0.2, N - 0.45], [R + 0.4, top + 0.02, S + 0.55], shade.dark);
  for (const v of [N - 0.28, S + 0.4]) {
    beam(
      out,
      'iron',
      [
        [L - 0.32, deck + 1.12, v],
        [R + 0.21, deck + 1.12, v],
      ],
      0.061,
      0.061,
      shade.amber,
    );
    for (let i = 0; i <= (lod === 0 ? 2 : 5); i++) {
      const j = lod === 0 ? 2 : 5,
        u = L - 0.31 + ((R - L + 0.52) * i) / j;
      beam(
        out,
        'iron',
        [
          [u, deck + 0.05, v],
          [u, deck + 1.15, v],
        ],
        0.048,
        0.048,
        shade.amber,
      );
    }
  }
  beam(
    out,
    'iron',
    [
      [R - 0.11, top, S - 0.18],
      [R - 0.11, 26.66, S - 0.18],
    ],
    0.041,
    0.044,
    shade.paint,
  );
  if (lod < 2) return;
  for (const [lo, hi] of [
    [16.98, 19.36],
    [19.36, 21.1],
  ]) {
    const steps = lo < 18 ? 13 : 10;
    const step = (hi - lo) / steps;
    for (let i = 0; i < steps; i++) {
      const v = N + (3.79 / steps) * i,
        y = lo + i * step;
      box(
        out,
        'iron',
        [R + 0.08, y, v],
        [R + 0.92, y + 0.039, v + 3.79 / steps + 0.028],
        shade.paint,
      );
    }
    for (const u of [R + 0.08, R + 0.92]) {
      beam(
        out,
        'iron',
        [
          [u, lo, N],
          [u, hi, S],
        ],
        0.098,
        0.105,
        shade.paint,
      );
      beam(
        out,
        'iron',
        [
          [u, lo + 0.87, N],
          [u, hi + 0.87, S],
        ],
        0.051,
        0.052,
        shade.amber,
      );
    }
  }
  if (lod === 3) {
    for (let i = 1; i < 19; i++) {
      const u = L + 0.2 + ((R - L - 0.38) * i) / 19;
      beam(
        out,
        'iron',
        [
          [u, lo, S - 0.16],
          [u, 17.105, S - 0.16],
        ],
        0.035,
        0.042,
        shade.dark,
      );
    }
  }
}

function build(out, lod) {
  wallsAndRoof(out, 0, lod);
  wallsAndRoof(out, 1, lod);
  wallsAndRoof(out, 2, lod);
  for (const [u, v, y] of [
    [-22.05, -0.71, 8.36],
    [11.44, -0.97, 8.19],
    [23.67, -0.31, 8.39],
  ]) {
    box(out, 'wall', [u - 0.32, y - 0.72, v - 0.3], [u + 0.32, y + 0.46, v + 0.3], shade.trim);
    if (lod > 0)
      box(
        out,
        'dressings',
        [u - 0.37, y + 0.43, v - 0.35],
        [u + 0.37, y + 0.53, v + 0.35],
        shade.stoneLow,
      );
  }
  secondaryDoors(out, lod);
  entrance(out, lod);
  headframe(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
