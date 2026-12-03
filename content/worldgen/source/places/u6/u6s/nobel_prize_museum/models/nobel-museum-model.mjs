import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.98 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.84, metallic: 0.08 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.67 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.87 },
};
const T = {
  stucco: rgb('c9a286'),
  stone: rgb('c1b5a0'),
  base: rgb('93867e'),
  trim: rgb('cbbfa7'),
  copper: rgb('718581'),
  cupola: rgb('6e8a80'),
  glass: rgb('535f64'),
  wood: rgb('504a42'),
  gold: rgb('af9363'),
};
const Y = (y) => site.grade + y;
const xz = ([x, , z]) => [x, z];
const body = outwardRing(site.outline),
  F = wallFace(...site.portico);
const center = (r) => r.reduce(([a, b], [x, z]) => [a + x / r.length, b + z / r.length], [0, 0]);
const inset = (r, c, k) => r.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]);

function profile(out, slot, ring, rows, tint, { cap = true, c = center(ring) } = {}) {
  const layers = rows.map(([height, scale]) =>
    outwardRing(inset(ring, c, scale)).map(([x, z]) => [x, Y(height), z]),
  );
  for (let j = 1; j < layers.length; j++) {
    const a = layers[j - 1],
      b = layers[j];
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length;
      quad4(out, slot, a[i], a[n], b[n], b[i], tint);
    }
  }
  if (cap) fan(out, slot, layers.at(-1), tint);
}

function pane(out, slot, F, u, base, width, height, arch, d, level, color) {
  if (level < 2) {
    const r = width * 0.5,
      s = base + height - (arch ? r : 0);
    const head = arch
      ? roundArch(r, level === 0 ? 4 : 6).reverse()
      : [
          [r, 0],
          [-r, 0],
        ];
    fan(
      out,
      slot,
      [
        F.P(u - r, Y(base), d),
        F.P(u + r, Y(base), d),
        ...head.map(([a, b]) => F.P(u + a, Y(s + b), d)),
      ],
      color,
    );
  } else {
    opening(out, F, u, Y(base), width, height, {
      head: arch ? 'round' : 'flat',
      d,
      glassSlot: slot,
      glass: color,
      frameSlot: 'stone',
      frame: T.trim,
      frameWidth: 0.115,
      frameDepth: 0.095,
      sill: slot === 'glass',
      mullions: 1,
      transoms: arch ? 2 : 1,
    });
  }
}

function facade(out, F, level) {
  const L = F.length;
  for (const [y, h, d] of [
    [0.33, 0.62, 0.06],
    [6.56, 6.94, 0.14],
    [13.9, 14.36, 0.26],
    [14.48, 14.82, 0.33],
  ]) {
    fbox(out, 'stone', F, -0.07, L + 0.07, Y(y), Y(h), -0.07, d, T.trim);
  }
  if (level >= 1) {
    for (let k = 1; k < 13; k++) {
      const y = 0.65 + 0.45 * k;
      quad4(
        out,
        'base',
        F.P(0.07, Y(y), 0.017),
        F.P(L - 0.07, Y(y), 0.017),
        F.P(L - 0.07, Y(y + 0.019), 0.017),
        F.P(0.07, Y(y + 0.019), 0.017),
        T.base,
      );
    }
  }
  const n = Math.round(L / 4.1);
  for (let i = 0; i < n; i++) {
    const u = (L * (i + 0.5)) / n;
    pane(out, 'glass', F, u, 1.16, 1.9, 4.68, true, 0.054, level, T.glass);
    pane(out, 'glass', F, u, 8.12, 1.68, 4.92, false, 0.041, level, T.glass);
  }
  if (level >= 1) {
    fbox(out, 'stone', F, 0.12, 0.47, Y(6.93), Y(14.48), -0.05, 0.14, T.trim);
    if (L > 7) fbox(out, 'stone', F, L - 0.46, L - 0.11, Y(6.93), Y(14.48), -0.05, 0.14, T.trim);
  }
}

function column(out, xz, bottom, top, radius, level) {
  const s = level === 0 ? 6 : level === 1 ? 8 : 12;
  const rows = [
    [bottom, radius * 1.29],
    [bottom + 0.24, radius],
    [top - 0.31, radius * 0.8],
    [top - 0.14, radius * 1.17],
    [top, radius * 1.16],
  ];
  lathe(
    out,
    'stone',
    xz,
    rows.map(([y, r]) => [Y(y), r, r]),
    s,
    T.trim,
  );
}

function portico(out, level) {
  const L = F.length;
  const P = (u, y, d) => F.P(u, Y(y), d);
  fbox(out, 'stone', F, -0.19, L + 0.19, Y(0.61), Y(7.1), -0.05, 0.26, T.stone);
  fbox(out, 'stucco', F, -0.16, L + 0.16, Y(7.09), Y(14.45), -0.06, 0.24, T.stucco);
  for (const [low, hi, inset, deep] of [
    [6.43, 6.91, -0.2, 1.14],
    [7.08, 7.34, -0.16, 1.22],
    [13.52, 13.98, -0.18, 1.0],
    [14.1, 14.45, -0.25, 1.13],
  ]) {
    fbox(out, 'stone', F, inset, L - inset, Y(low), Y(hi), -0.17, deep, T.trim);
  }
  for (const [i, f] of [1 / 6, 0.5, 5 / 6].entries()) {
    const u = f * L,
      door = i === 1 ? T.wood : rgb('514d45');
    pane(out, 'wood', F, u, 0.67, 3.46, 5.36, true, 0.3, level, door);
    pane(out, 'glass', F, u, 8.04, 2.24, 4.78, false, 0.27, level, T.glass);
    if (level >= 1) {
      for (const delta of [-1, 1]) {
        const v = u + delta * 2.17;
        column(out, xz(P(v, 0, 0.99)), 0.68, 6.5, 0.29, level);
        column(out, xz(P(v, 0, 0.88)), 7.34, 13.61, 0.3, level);
      }
      quad4(
        out,
        'stone',
        P(u - 0.2, 5.97, 0.34),
        P(u + 0.2, 5.97, 0.34),
        P(u + 0.28, 6.31, 0.34),
        P(u - 0.28, 6.31, 0.34),
        T.trim,
      );
    }
  }
  const q = L * 0.55;
  tri(
    out,
    'stone',
    P(L * 0.5 - q, 14.36, 0.91),
    P(L * 0.5 + q, 14.36, 0.91),
    P(L * 0.5, 17.27, 0.91),
    T.stone,
  );
  tri(
    out,
    'stone',
    P(L * 0.5 + q, 14.36, -0.52),
    P(L * 0.5 - q, 14.36, -0.52),
    P(L * 0.5, 17.27, -0.52),
    T.stone,
  );
  for (const side of [-1, 1]) {
    const a = L * 0.5 + side * q;
    const ring = [
      P(a, 14.28, 1.07),
      P(L * 0.5, 17.27, 1.07),
      P(L * 0.5, 17.53, 1.0),
      P(a + side * 0.24, 14.53, 1.0),
    ];
    quad4(out, 'stone', ...(side < 0 ? ring : ring.toReversed()), T.trim);
    const roof = [P(a, 14.52, 1), P(a, 14.52, -4.3), P(L * 0.5, 17.53, -4.3), P(L * 0.5, 17.53, 1)];
    quad4(out, 'copper', ...(side < 0 ? roof.toReversed() : roof), T.copper);
  }
  if (level >= 1) {
    const crest = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return P(L * 0.5 + Math.cos(a) * 0.63, 15.57 + Math.sin(a) * 0.68, 0.941);
    });
    fan(out, 'base', crest, T.base);
  }
  for (const [i, depth] of [0.72, 1.03, 1.33, 1.63].entries())
    fbox(out, 'base', F, -0.19, L + 0.19, Y(-0.29), Y(0.66 - 0.179 * i), -0.19, depth, T.base);
}

function roof(out, mesh, level) {
  const c = center(body);
  profile(
    out,
    'copper',
    body,
    [
      [14.79, 1.004],
      [18.83, 0.68],
    ],
    T.copper,
    { cap: false, c },
  );
  extrude(mesh, 'copper', inset(body, c, 0.68), Y(18.64), Y(18.83), T.copper, {
    holes: [site.courtyard],
  });
  profile(
    out,
    'copper',
    site.tower,
    [
      [18.78, 1.03],
      [22.58, 0.67],
      [23.38, 0.48],
      [24.05, 0.5],
    ],
    T.copper,
  );
  profile(
    out,
    'stone',
    site.lantern,
    [
      [24.02, 1.06],
      [24.29, 1.07],
      [24.46, 1.0],
    ],
    T.stone,
  );
  extrude(mesh, 'iron', site.lantern, Y(24.4), Y(27.72), T.cupola, { top: false });
  const ring = outwardRing(site.lantern);
  for (const [i, p] of ring.entries()) {
    const S = wallFace(p, ring[(i + 1) % ring.length]);
    pane(out, 'glass', S, S.length * 0.5, 24.7, S.length * 0.47, 2.57, true, 0.054, level, T.glass);
  }
  profile(
    out,
    'copper',
    site.lantern,
    [
      [27.65, 1.04],
      [27.86, 1.19],
      [28.24, 0.77],
      [28.6, 0.45],
      [28.82, 0.17],
    ],
    T.cupola,
  );
  lathe(
    out,
    'stone',
    site.shaft,
    [
      [Y(28.8), 0.19, 0.19],
      [Y(28.94), 0.21, 0.21],
      [Y(29.12), 0.016, 0.016],
    ],
    6,
    T.gold,
  );
  if (level >= 1)
    for (const [i, p] of body.entries()) {
      const S = wallFace(p, body[(i + 1) % body.length]);
      const n = Math.floor(S.length / 2.37);
      if (n === 0) continue;
      fbox(out, 'stone', S, 0, S.length, Y(15.18), Y(15.33), -0.28, 0.04, T.trim);
      for (let j = 0; j <= n; j++) {
        const u = 0.22 + ((S.length - 0.44) * j) / n;
        fbox(out, 'stone', S, u - 0.11, u + 0.11, Y(14.76), Y(15.2), -0.24, 0.025, T.trim);
        if (j < n && level >= 2) {
          for (const k of [0.25, 0.48, 0.72]) {
            const a = u + ((S.length - 0.44) * k) / n;
            quad4(
              out,
              'stone',
              S.P(a - 0.049, Y(14.78), 0.026),
              S.P(a + 0.049, Y(14.78), 0.026),
              S.P(a + 0.044, Y(15.18), 0.026),
              S.P(a - 0.044, Y(15.18), 0.026),
              T.trim,
            );
          }
        }
      }
    }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out),
    holes = [site.courtyard];
  extrude(mesh, 'base', body, site.foundation, Y(0.52), T.base, { holes, top: false });
  extrude(mesh, 'stone', body, Y(0.52), Y(6.82), T.stone, { holes, top: false });
  extrude(mesh, 'stucco', body, Y(6.82), Y(14.81), T.stucco, {
    holes,
    topSlot: 'copper',
    topColor: T.copper,
  });
  roof(out, mesh, level);
  const facadeEdges =
    level === 0 ? [0, 1, 5, 6, 7, 8, 13, 14] : [0, 1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  for (const i of facadeEdges) {
    const a = site.outline[i],
      b = site.outline[(i + 1) % site.outline.length];
    const S = wallFace(b, a);
    if (S.length > 2.7) facade(out, S, level);
  }
  portico(out, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
