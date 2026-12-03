import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
  wood: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.89 },
};
const C = {
  wall: rgb('c5bc9e'),
  pale: rgb('d9ccaa'),
  base: rgb('b4aa91'),
  trim: rgb('d4c5a7'),
  roof: rgb('666761'),
  glass: rgb('566365'),
  glassLit: rgb('64706e'),
  wood: rgb('6d5a44'),
  clock: rgb('726b56'),
  brass: rgb('b7a27c'),
};
const y = (h) => site.grade + h;
const profile = (shape) => shape.map(([h, r]) => [y(h), r, r]);
const P = (u, v) => [
  site.origin[0] + site.axis[0] * u + site.cross[0] * v,
  site.origin[1] + site.axis[1] * u + site.cross[1] * v,
];
const edgeKey = (a, b) => [a.join(','), b.join(',')].sort().join(' ');
const exterior = new Set(
  [site.outline, ...site.courts].flatMap((r) => r.map((a, i) => edgeKey(a, r[(i + 1) % r.length]))),
);
const walls = (ring, court = false) => {
  const r = outwardRing(ring);
  if (court) r.reverse();
  return r
    .map((p, i) => [p, r[(i + 1) % r.length]])
    .filter(([a, b]) => exterior.has(edgeKey(a, b)))
    .map(([a, b]) => wallFace(a, b));
};

function band(out, W, b, t, depth, color = C.trim) {
  if (W.length < 0.36) return;
  fbox(out, 'ashlar', W, 0.012, W.length - 0.012, y(b), y(t), -0.024, depth, color);
}
function darkWindow(out, W, u, h, w, t, d, head = 'flat', gate = false) {
  opening(out, W, u, y(h), w, t, {
    head,
    glassSlot: gate ? 'wood' : 'glass',
    frameSlot: 'ashlar',
    glass: gate ? C.wood : Math.round(u) % 3 === 1 ? C.glassLit : C.glass,
    frame: C.trim,
    frameWidth: d === 3 ? 0.17 : 0,
    frameDepth: 0.149,
    d: 0.048,
    mullions: !gate && (d === 3 || (d === 2 && head === 'round')) ? 1 : 0,
    transoms: d === 3 ? (gate ? 1 : 2) : 0,
    mullionColor: gate ? C.base : C.clock,
    sill: d === 3 && !gate,
  });
}
function frontBays(out, W, p, d, isInterior) {
  if (W.length < 2.8) return;
  const tower = p.top > 22,
    central = p.name === 'central',
    pavilion = p.name.endsWith('pavilion');
  const gap = central ? 3.32 : tower ? 3.4 : pavilion ? 3.55 : 4.17;
  const count = Math.max(1, Math.round(W.length / gap)),
    s = W.length / count;
  const rows = central
    ? [
        [1.05, 3.0],
        [5.68, 3.39],
        [10.95, 3.38],
      ]
    : tower
      ? [
          [1.16, 2.95],
          [5.65, 3.39],
          [10.83, 3.36],
          [16.0, 3.03],
        ]
      : p.top < 11
        ? [
            [0.69, 2.65],
            [5.16, 2.97],
          ]
        : [
            [0.89, 2.9],
            [5.64, 3.33],
            [10.22, 1.22],
          ];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * s,
      centered = i === Math.floor(count / 2);
    for (const [j, [h, t]] of rows.entries()) {
      if (d === 1 && isInterior && i % 2 !== 0) continue;
      const door =
        j === 0 &&
        centered &&
        (pavilion || (central && W.length > 7.5) || (isInterior && W.length > 22)) &&
        s > 2.55;
      const head = j === 0 && (door || central || pavilion) ? 'round' : 'flat';
      const width = Math.min(s * (door ? 0.73 : 0.49), door ? 3.05 : 1.54);
      const detail = isInterior && j !== 1 ? Math.min(d, 2) : d;
      darkWindow(out, W, u, door ? 0.28 : h, width, door ? t + 0.79 : t, detail, head, door);
      if (d >= 2 && !isInterior && (j === 1 || (j === 2 && central))) {
        const a = width * 0.5 + 0.13;
        fbox(out, 'ashlar', W, u - a, u + a, y(h - 0.18), y(h - 0.035), -0.02, 0.19, C.trim);
      }
    }
    if (d >= 2 && !isInterior && i > 0 && (pavilion || central || i % 3 === 0)) {
      const a = i * s,
        k = pavilion ? 0.29 : 0.204;
      fbox(
        out,
        'ashlar',
        W,
        a - k,
        a + k,
        y(4.31),
        y(Math.min(14.58, p.top - 0.87)),
        -0.03,
        0.16,
        C.trim,
      );
      fbox(out, 'ashlar', W, a - 1.51 * k, a + 1.51 * k, y(8.97), y(9.26), 0, 0.19, C.pale);
    }
  }
}
function cornice(out, W, p, d) {
  if (W.length < 0.79) return;
  if (d === 1) {
    for (const [low, high] of [
      [4.32, 4.61],
      [p.top - 0.72, p.top - 0.27],
    ]) {
      quad4(
        out,
        'ashlar',
        W.P(0, y(low), 0.08),
        W.P(W.length, y(low), 0.08),
        W.P(W.length, y(high), 0.08),
        W.P(0, y(high), 0.08),
        C.trim,
      );
    }
    return;
  }
  band(out, W, 0.44, 0.83, 0.113, C.base);
  band(out, W, 4.32, 4.61, 0.156);
  band(out, W, p.top - 1.17, p.top - 0.97, 0.183);
  band(out, W, p.top - 0.53, p.top - 0.25, 0.198);
  if (d >= 2 && p.top >= 12) {
    band(out, W, 9.53, 9.8, 0.109);
    if (p.top > 16) band(out, W, 14.63, 14.99, 0.17);
  }
}
function chimney(out, p, h, d) {
  const W = facade(p, site.axis);
  fbox(out, 'wall', W, -0.43, 0.43, y(h - 0.02), y(h + 1.12), -0.395, 0.395, C.wall);
  fbox(out, 'ashlar', W, -0.53, 0.53, y(h + 1.03), y(h + 1.2), -0.49, 0.49, C.trim);
  if (d === 3) fbox(out, 'roof', W, -0.26, 0.26, y(h + 1.2), y(h + 1.35), -0.227, 0.227, C.roof);
}
function clock(out, W, u, h, r, d) {
  const n = d === 3 ? 16 : 8,
    c = W.P(u, y(h), 0.19);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    const p = (t, R) => W.P(u + R * Math.cos(t), y(h + R * Math.sin(t)), 0.191);
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      [c, p(a, r), p(b, r)],
      [W.normal[0], 0, W.normal[1]],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      C.clock,
    );
    if (d === 3) quad4(out, 'ashlar', p(a, r), p(a, r * 1.14), p(b, r * 1.14), p(b, r), C.trim);
  }
  fbox(out, 'ashlar', W, u - 0.038, u + 0.038, y(h - 0.38), y(h + 0.36), 0.191, 0.23, C.brass);
  fbox(out, 'ashlar', W, u - 0.24, u + 0.034, y(h - 0.038), y(h + 0.038), 0.191, 0.235, C.brass);
}
function pavilion(out, p, d) {
  const n = [6, 12, 20, 32][d],
    b = p.base;
  const drum = [
    [b - 0.02, 3.48],
    [b + 2.96, 3.53],
    [b + 3.13, 3.84],
    [b + 3.33, 3.86],
    [b + 3.52, 3.66],
  ];
  lathe(out, 'wall', p.center, profile(d ? drum : [drum[0], drum[1], drum.at(-1)]), n, C.wall);
  const outline = [
    [b + 3.48, 3.665],
    [b + 3.75, 3.64],
    [b + 4.86, 3.21],
    [b + 5.65, 2.66],
    [b + 6.45, 1.74],
    [b + 6.94, 0.91],
    [b + 7.02, 0.61],
    [b + 7.89, 0.6],
    [b + 8.11, 0.42],
    [b + 8.34, 0.3],
    [p.top, 0],
  ];
  lathe(
    out,
    'roof',
    p.center,
    profile(d >= 2 ? outline : outline.filter((_, i) => i % 2 === 0)),
    n,
    C.roof,
  );
  if (d)
    for (let i = 0; i < (d === 1 ? 4 : 8); i++) {
      const t = (i * Math.PI * 2) / (d === 1 ? 4 : 8),
        x = Math.cos(t),
        z = Math.sin(t);
      const W = facade([p.center[0] + 3.54 * x, p.center[1] + 3.54 * z], [z, -x]);
      darkWindow(out, W, 0, b + 0.56, 0.77, 1.88, d, 'round');
    }
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  for (const p of site.parts) {
    const color = p.name === 'central' ? C.pale : C.wall;
    extrude(out, 'wall', p.ring, site.foundation, y(p.top), color, {
      holes: p.holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (!d) continue;
    const rooms = walls(p.ring);
    for (const W of rooms) {
      cornice(out, W, p, d);
      frontBays(out, W, p, d, false);
      if (p.top > 22 && W.length > 3.3)
        clock(out, W, W.length * 0.49, p.top - 3.26, Math.min(1.15, W.length * 0.23), d);
    }
    for (const hole of p.holes)
      for (const W of walls(hole, true)) {
        if (d >= 2) cornice(out, W, p, d);
        frontBays(out, W, p, d, true);
      }
  }
  for (const p of site.pavilions) pavilion(out, p, d);
  if (d >= 2) {
    for (const u of [-15, -9, -3, 3, 9, 15, 21]) chimney(out, P(u, -13.1), 16.89, d);
    for (const [v, top, u] of [
      [39.8, 12.74, -101],
      [111, 12.74, -100],
      [41.6, 12.86, 101],
      [111.3, 12.86, 101],
    ])
      for (const delta of [-19, -7, 7, 19]) chimney(out, P(u + delta, v), top, d);
  }
  for (const item of site.towers) {
    const flag = facade(item.center, site.axis);
    fbox(
      out,
      'roof',
      flag,
      -0.053,
      0.053,
      y(item.top - 0.023),
      y(item.top + (item.top > 26 ? 3.12 : 1.76)),
      -0.058,
      0.058,
      C.roof,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
