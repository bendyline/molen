import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.78 },
};
const C = {
  wall: rgb('a99c89'),
  trim: rgb('b4a690'),
  roof: rgb('8e8372'),
  glass: rgb('4b4c49'),
  iron: rgb('343832'),
  brick: rgb('a27860'),
  tile: rgb('9d9e87'),
  recess: rgb('514c43'),
  rail: rgb('585149'),
  light: rgb('c2b39b'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const P = (u, h, d = 0) => F.P(u, G + h, d);
const box = (out, slot, u, v, y, h, d, e, tint = C[slot]) =>
  fbox(out, slot, F, u, v, G + y, G + h, d, e, tint);
const archHeight = (t) => 2.06 + 3.84 * (1 - t * t);
const gateTop = 6.76;
function shell(out) {
  for (const [ring, ...holes] of site.lowerWalls)
    extrude(out, 'wall', ring, site.foundation, G + gateTop, C.wall, { holes, top: false });
  extrude(out, 'wall', site.outline, G + gateTop, G + 18.61, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
}

function gate(out, u, level) {
  const r = site.portalRadius,
    steps = [6, 9, 12, 16][level];
  const inside = Array.from({ length: steps + 1 }, (_, i) => {
    const p = (2 * i) / steps - 1;
    return [u + r * p, archHeight(p)];
  });
  for (let i = 0; i < steps; i++) {
    const [a, ha] = inside[i],
      [b, hb] = inside[i + 1];
    quad4(
      out,
      'wall',
      P(a, ha, 0.015),
      P(b, hb, 0.015),
      P(b, gateTop, 0.015),
      P(a, gateTop, 0.015),
      C.wall,
    );
    quad4(
      out,
      'trim',
      P(b, hb, 0.015),
      P(a, ha, 0.015),
      P(a, ha, -1.34),
      P(b, hb, -1.34),
      C.recess,
    );
    const oa = u + ((a - u) * (r + 0.26)) / r,
      ob = u + ((b - u) * (r + 0.26)) / r;
    quad4(
      out,
      'trim',
      P(a, ha, 0.101),
      P(b, hb, 0.101),
      P(ob, hb + 0.34, 0.103),
      P(oa, ha + 0.34, 0.103),
      i % 4 === 0 ? C.light : C.trim,
    );
  }
  for (const sign of [-1, 1]) {
    const x = u + sign * r;
    box(
      out,
      'trim',
      Math.min(x, x + 0.24 * sign),
      Math.max(x, x + 0.24 * sign),
      0.12,
      2.44,
      -0.04,
      0.102,
    );
  }
  const d = -0.89;
  fan(
    out,
    'iron',
    [
      P(u - r, 0.08, d),
      P(u + r, 0.08, d),
      ...inside
        .slice()
        .reverse()
        .map(([x, h]) => P(x, h, d)),
    ],
    C.iron,
  );
  if (level === 0) return;
  const n = level === 1 ? 10 : 20;
  for (let i = 1; i < n; i++) {
    const t = (2 * i) / n - 1,
      x = u + r * t;
    const h = archHeight(t) - 0.08;
    quad4(
      out,
      'iron',
      P(x - 0.018, 0.16, d + 0.022),
      P(x + 0.018, 0.16, d + 0.022),
      P(x + 0.018, h, d + 0.022),
      P(x - 0.018, h, d + 0.022),
      C.rail,
    );
  }
  box(out, 'iron', u - r + 0.06, u + r - 0.06, 2.02, 2.088, d, d + 0.045, C.rail);
  if (level <= 1) return;
  const crown = (cx, cy, rx, ry) => {
    const around = Array.from({ length: 17 }, (_, i) => {
      const t = (i * Math.PI) / 8;
      return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
    });
    for (let i = 0; i < 16; i++) {
      const [a, h] = around[i],
        [b, k] = around[i + 1];
      quad4(
        out,
        'iron',
        P(a, h - 0.023, d + 0.042),
        P(b, k - 0.023, d + 0.042),
        P(b, k + 0.023, d + 0.042),
        P(a, h + 0.023, d + 0.042),
        C.rail,
      );
    }
  };
  crown(u, 4.03, 0.83, 0.63);
  crown(u - 0.84, 3.34, 0.42, 0.48);
  crown(u + 0.84, 3.34, 0.42, 0.48);
}
function panes(out, S, u, h, w, k, level, d = 0.075) {
  const Q = (a, b) => S.P(u + a, G + h + b, d);
  if (level >= 2) {
    opening(out, S, u, G + h, w, k, {
      head: 'flat',
      d,
      frameSlot: 'trim',
      glassSlot: 'glass',
      frame: C.trim,
      glass: C.glass,
      frameWidth: 0.071,
      frameDepth: 0.12,
      mullions: 1,
      transoms: 1,
    });
  } else {
    const r = w * 0.5;
    quad4(out, 'glass', Q(-r, 0), Q(r, 0), Q(r, k), Q(-r, k), C.glass);
  }
}

function streetElevation(out, level) {
  for (const u of site.portals) gate(out, u, level);
  box(out, 'trim', 0.12, 23.3, 6.63, 6.89, -0.12, 0.36);
  box(out, 'trim', 0.04, 23.43, 13.41, 13.67, -0.14, 0.29);
  box(out, 'trim', 0.02, 23.43, 17.92, 18.15, -0.11, 0.28);
  box(out, 'wall', 0.05, 23.43, 18.53, 19.39, -0.29, 0.09);
  const bands = [
    [0.95, 2.99],
    [3.08, 5.2],
    [18.29, 20.4],
    [20.5, 22.55],
  ];
  for (const [a, b] of bands) {
    const u = (a + b) * 0.5;
    panes(out, F, u, 1.42, b - a - 0.19, 2.08, level);
    if (level >= 1) panes(out, F, u, 3.84, b - a - 0.26, 1.79, level);
  }
  // Bracketed stone oriel over the carriage gates.
  box(out, 'wall', 4.34, 19.22, 6.89, 12.9, -0.17, 0.91);
  for (const [h, k, depth] of [
    [6.85, 7.13, 1.08],
    [8.1, 8.24, 1.02],
    [12.86, 13.11, 1.07],
  ])
    box(out, 'trim', 4.22, 19.34, h, k, 0.01, depth);
  const n = level === 0 ? 6 : 9;
  for (let i = 0; i < n; i++) {
    const q = 4.82 + ((i + 0.5) * 13.92) / n;
    const [x, , z] = P(0, 0, 0.91);
    panes(
      out,
      facade([x, z], site.frame.axis),
      q,
      8.34,
      Math.min(1.05, 11 / n),
      3.93,
      level,
      0.061,
    );
    if (level >= 1) {
      const u = 4.81 + (i * 13.92) / n;
      box(out, 'trim', u - 0.125, u + 0.125, 6.41, 7.18, -0.02, 0.92, C.light);
    }
  }
  for (const u of [2.18, 20.81, 22.37]) panes(out, F, u, 8.82, 1.01, 2.71, level);
  for (const u of [1.47, 4.21, 6.92, 9.58, 12.03, 14.42, 16.9, 19.45, 22.03]) {
    panes(out, F, u, 14.25, 0.87, 2.9, level);
    if (level >= 1) {
      box(out, 'trim', u - 0.62, u + 0.62, 14.04, 14.23, -0.037, 0.48);
      box(out, 'iron', u - 0.48, u + 0.48, 14.64, 14.72, 0.44, 0.52);
      for (const r of [-0.43, -0.22, 0, 0.22, 0.43])
        box(out, 'iron', u + r - 0.021, u + r + 0.021, 14.19, 14.73, 0.445, 0.499);
    }
  }
  if (level >= 1) {
    box(out, 'iron', 11.68, 11.93, 1.19, 6.39, 0.103, 0.28);
    for (const [h, width] of [
      [3.91, 0.48],
      [4.19, 0.58],
      [4.48, 0.5],
      [4.71, 0.39],
      [5.15, 0.52],
      [5.29, 0.78],
      [5.42, 0.93],
    ])
      box(out, 'iron', 11.8 - width, 11.8 + width, h, h + 0.105, 0.1, 0.282);
    const ring = outwardRing(site.outline);
    for (let i = 0; i < ring.length; i++) {
      const S = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (S.length < 4.2 || S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > 0.9) continue;
      const n = Math.floor(S.length / 3);
      for (let j = 0; j < n; j++)
        for (const [h, k] of [
          [4, 1.75],
          [9.1, 2.13],
          [14.65, 1.63],
        ])
          panes(out, S, (S.length * (j + 0.5)) / n, h, 0.8, k, Math.min(level, 1));
    }
  }
}

const chimneyColors = [
  ['477670', '668574', '558d79', 'b3bd92'],
  ['865546', 'ac764f', 'ba8e55', '7f463b'],
  ['c5bda9', '4b4c47', 'aaa38e', 'ddd2b8'],
  ['566d8a', '6f879e', 'b5c5c6', '9a674c'],
  ['7f784c', 'a9a16b', 'c6b983', '878957'],
  ['a7a391', '7f8b84', 'c5ae82', 'cfcbad'],
].map((row) => row.map(rgb));
function mosaic(out, p, y, r, h, index, level) {
  const colors = chimneyColors[index % chimneyColors.length],
    n = level === 1 ? 7 : level === 2 ? 10 : 14;
  const pattern = [
    [
      [0, 0.82],
      [0.21, 1.22],
      [0.42, 1.04],
      [0.79, 0.58],
      [1, 0.07],
    ],
    [
      [0, 0.93],
      [0.22, 1.08],
      [0.66, 0.87],
      [0.93, 0.71],
      [1, 0.31],
    ],
    [
      [0, 1.09],
      [0.27, 1.15],
      [0.68, 0.66],
      [0.96, 0.31],
      [1, 0.11],
    ],
    [
      [0, 0.84],
      [0.2, 1.28],
      [0.49, 1.15],
      [0.53, 0.75],
      [0.74, 0.81],
      [1, 0.12],
    ],
  ][index % 4];
  const point = ([v, scale], j) => {
    const a = (j / n + index * 0.092) * Math.PI * 2;
    const w = r * scale * (1 + 0.04 * Math.sin(3 * a + index));
    return [p[0] + w * Math.cos(a), y + v * h, p[1] + w * Math.sin(a)];
  };
  for (let j = 0; j < pattern.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = point(pattern[j], i),
        b = point(pattern[j], i + 1),
        c = point(pattern[j + 1], i + 1),
        d = point(pattern[j + 1], i);
      const color = colors[(index + i * 3 + j) % colors.length];
      if (level === 1) quad4(out, 'tile', a, d, c, b, color);
      else {
        const next = colors[(index + 2 + i + j * 3) % colors.length];
        tri(out, 'tile', a, d, c, color);
        tri(out, 'tile', a, c, b, next);
      }
    }
  }
  fan(
    out,
    'tile',
    Array.from({ length: n }, (_, i) => point(pattern.at(-1), n - i)),
    colors[0],
  );
}

function terrace(out, level) {
  for (const [i, p] of site.chimneys.entries()) {
    const r = 0.36 + (i % 5) * 0.059,
      h = 1.04 + ((i * 7) % 11) * 0.136,
      y = G + 19.27 + ((i * 3) % 5) * 0.098;
    if (level === 0) {
      const n = 4,
        foot = r * 0.75;
      lathe(
        out,
        'brick',
        p,
        [
          [G + 18.56, foot, foot],
          [y, foot, foot],
        ],
        n,
        C.brick,
        { capTop: false },
      );
      lathe(
        out,
        'tile',
        p,
        [
          [y, r, r],
          [y + 0.5 * h, r * 0.77, r * 0.77],
          [y + h, r * 0.13, r * 0.13],
        ],
        n,
        chimneyColors[i % chimneyColors.length][0],
      );
      continue;
    }
    lathe(
      out,
      'brick',
      p,
      [
        [G + 18.57, r * 0.88, r * 0.84],
        [y, r * 0.7, r * 0.68],
      ],
      7,
      C.brick,
      { capTop: false },
    );
    mosaic(out, p, y - 0.04, r, h, i, level);
  }
  const p = site.lantern,
    n = level === 0 ? 6 : level === 1 ? 12 : 18;
  lathe(
    out,
    'wall',
    p,
    [
      [G + 18.55, 2.45, 2.45],
      [G + 19.94, 2.45, 2.45],
      [G + 20.61, 2.14, 2.14],
      [G + 21.38, 1.52, 1.52],
      [G + 22.91, 0.98, 0.98],
      [G + 24.02, 0.49, 0.49],
      [G + 25.67, 0.14, 0.14],
      [G + 25.89, 0, 0],
    ],
    n,
    C.trim,
  );
  if (level >= 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        R = 2.425;
      const S = facade(
        [p[0] + R * Math.cos(a), p[1] + R * Math.sin(a)],
        [Math.sin(a), -Math.cos(a)],
      );
      panes(out, S, 0, 19.02, 0.33, 0.82, 1, 0.054);
    }
    lathe(
      out,
      'iron',
      p,
      [
        [G + 25.65, 0.069, 0.069],
        [G + 26.72, 0.049, 0.049],
      ],
      4,
      C.iron,
    );
  }
  if (level === 0) return;
  const ring = outwardRing(site.outline);
  for (let i = 0; i < ring.length; i++) {
    const S = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (S.length < 2 || S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1] > 0.9) continue;
    fbox(out, 'wall', S, 0.055, S.length - 0.055, G + 18.57, G + 19.13, -0.17, 0.045, C.wall);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  shell(out);
  streetElevation(out, level);
  terrace(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
