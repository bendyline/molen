import {
  arch,
  at,
  closed,
  edge,
  face,
  pairs,
  palette,
  panel,
  rect,
  shell,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { gableRoof } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'plaster_lime'),
  trim: surface('trim', 'stone_limestone_raw'),
  roof: surface('roof', 'tile_ceramic'),
  wood: surface('trim', 'wood_plain'),
  iron: surface('trim', 'metal_painted'),
};
const colors = palette({
  wall: 'dcd9c6',
  choir: 'd3d0bc',
  patched: 'c6c0ab',
  footing: 'c2bba6',
  trim: 'b8b39f',
  roof: '8d6d62',
  aisle: '936d60',
  tower: '645957',
  porch: '967365',
  glass: '51524f',
  recess: '3f423c',
  door: '635145',
  iron: '4a4940',
  dial: 'b69a4c',
  flag: '69634a',
});
const front = 1,
  rear = -1;
const foot = new Map(site.outline.map((point, i) => [point, site.footingHeights[i]]));
const rectangle = (x0, x1, z0, z1) => rect(x0, z0, x1, z1);
const block = (out, box, top, color = colors.wall) =>
  shell(out, box, () => 0.7, top, { wall: 'wall', color });
const roof = (out, a, b, width, eave, ridge, color, overhang = 0.21) =>
  gableRoof(out, 'roof', a, b, width, eave, ridge, color, {
    overhang,
    endSlot: 'wall',
    endColor: colors.wall,
  });
const wallOn = (x0, x1, z, side) =>
  side === front ? edge([x1, z], [x0, z]) : edge([x0, z], [x1, z]);

function sash(out, w, x, base, head, width, tier, options = {}) {
  const half = width / 2;
  arch(
    out,
    w,
    x,
    base,
    head - (options.rise ?? half),
    half,
    options.rise ?? half,
    0.02,
    tier,
    { inner: options.color ?? colors.glass, trim: colors.trim, width: options.border ?? 0.083 },
    { inner: 'wood', trim: 'trim' },
  );
  if (tier >= 2) {
    panel(
      out,
      'trim',
      w,
      x - half - 0.066,
      x + half + 0.066,
      base - 0.09,
      base + 0.025,
      0.065,
      colors.trim,
    );
    if (options.mullion)
      panel(out, 'wood', w, x - 0.025, x + 0.025, base, head - 0.13, 0.115, colors.iron);
  }
}

function leanTo(out, x0, x1, edgeZ, innerZ, eave, high, tier) {
  const side = Math.sign(edgeZ - innerZ),
    outside = edgeZ + side * 0.21,
    inside = innerZ - side * 0.07;
  face(
    out,
    'roof',
    [
      [x0 - 0.21, eave - 0.13, outside],
      [x1 + 0.21, eave - 0.13, outside],
      [x1 + 0.11, high, inside],
      [x0 - 0.1, high, inside],
    ],
    [0, 1, 0],
    colors.aisle,
  );
  face(
    out,
    'roof',
    [
      [x0 - 0.21, eave - 0.16, outside],
      [x1 + 0.21, eave - 0.16, outside],
      [x1 + 0.11, eave - 0.13, edgeZ],
      [x0 - 0.1, eave - 0.13, edgeZ],
    ],
    [0, -1, 0],
    colors.aisle,
  );
  for (const [x, n] of [
    [x0, -1],
    [x1, 1],
  ])
    face(
      out,
      'wall',
      [
        [x, eave, edgeZ],
        [x, eave, innerZ],
        [x, high, innerZ],
      ],
      [n, 0, 0],
      colors.wall,
    );
  if (tier > 0)
    beam(
      out,
      'wood',
      [x0 - 0.18, eave - 0.15, outside],
      [x1 + 0.18, eave - 0.15, outside],
      0.053,
      0.055,
      colors.door,
    );
}

function apse(out, tier) {
  const x = -12.83,
    z = -0.67,
    radius = 3.75,
    n = [6, 9, 13, 18][tier];
  const half = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [x - 3.47 * Math.sin(a), z + radius * Math.cos(a)];
  });
  shell(out, half, () => 5.92, 11.75, { wall: 'wall', color: colors.choir });
  for (const [a, b] of pairs(half))
    face(out, 'roof', [at(a, 11.75), at(b, 11.75), [x, 15.48, z]], [0, 1, 0], colors.roof);
  for (const i of [Math.floor(n / 3), Math.floor((n * 2) / 3)]) {
    const w = edge(half[i], half[i + 1]);
    sash(out, w, w.length * 0.5, 8.76, 10.1, Math.min(0.51, w.length * 0.68), tier, {
      color: colors.recess,
    });
  }
}

function buttress(out, x, z) {
  const outline = rectangle(x - 0.69, x + 0.69, z - 0.06, z + 1.23);
  shell(out, outline, () => 0.35, 2.89, { wall: 'wall', color: colors.patched });
  face(
    out,
    'roof',
    [
      [x - 0.79, 2.73, z + 1.35],
      [x + 0.79, 2.73, z + 1.35],
      [x + 0.79, 3.38, z - 0.08],
      [x - 0.79, 3.38, z - 0.08],
    ],
    [0, 1, 0],
    colors.aisle,
  );
  for (const [a, n] of [
    [x - 0.69, -1],
    [x + 0.69, 1],
  ])
    face(
      out,
      'wall',
      [
        [a, 2.73, z + 1.23],
        [a, 2.73, z - 0.06],
        [a, 3.36, z - 0.06],
      ],
      [n, 0, 0],
      colors.patched,
    );
}

function nave(out, tier) {
  block(out, rectangle(-12.86, 15.13, -4.6, 4.7), 11.9);
  roof(out, [-12.88, 0.05], [15.14, 0.05], 9.3, 11.9, 15.52, colors.roof);
  block(out, rectangle(-12.85, 14.78, -10.42, -4.6), 5.92);
  leanTo(out, -12.85, 14.78, -10.42, -4.6, 5.92, 9.3, tier);
  block(out, rectangle(-13.26, 16.43, 4.7, 10.81), 5.92);
  leanTo(out, -13.26, 16.43, 10.81, 4.7, 5.92, 9.28, tier);
  for (const [side, z] of [
    [rear, -4.6],
    [front, 4.7],
  ]) {
    const w = wallOn(-12.86, 15.14, z, side);
    for (const x of [-10, -6.8, -3.65, -0.43, 2.85, 6]) {
      const u = side === front ? 15.14 - x : x + 12.86;
      sash(out, w, u, 9.48, 11.28, 0.94, tier, { mullion: tier === 3 });
    }
  }
  for (const [side, z] of [
    [rear, -10.42],
    [front, 10.81],
  ]) {
    const w = wallOn(-12.85, 14.78, z, side);
    for (const x of [-9.2, -5.3, -1.43, 2.35, 6.26, 10.1, 13.9]) {
      const u = side === front ? 14.78 - x : x + 12.85;
      sash(out, w, u, 3.0, 4.29, 0.58, tier, { color: colors.recess, border: 0.067 });
    }
  }
  for (const x of [-9.42, -3.31, 2.77]) buttress(out, x, 10.81);
}

function endWings(out, tier) {
  const porch = rectangle(-28.46, -12.86, -4.6, 2.79);
  block(out, porch, 6.08, colors.choir);
  roof(out, [-28.46, -0.905], [-13.32, -0.905], 7.39, 6.08, 9.14, colors.porch);
  const sacristy = rectangle(14.67, 23.36, -3.64, 5.07);
  block(out, sacristy, 11.99, colors.choir);
  roof(out, [14.73, 0.715], [23.36, 0.715], 8.71, 11.99, 15.61, colors.roof, 0.2);
  const south = wallOn(14.67, 23.36, 5.07, front);
  sash(out, south, 4.2, 5.23, 8.06, 0.82, tier, { mullion: true });
  const east = edge([23.36, -3.64], [23.36, 5.07]);
  sash(out, east, 4.38, 4.63, 7.5, 0.87, tier);
  for (const [a, b] of pairs(closed(porch))) {
    const w = edge(a, b);
    if (Math.abs(a[0] + 28.46) < 0.04 && Math.abs(b[0] + 28.46) < 0.04)
      sash(out, w, w.length * 0.5, 0.76, 3.41, 1.64, tier, {
        color: colors.door,
        border: 0.12,
      });
    if (Math.min(a[2], b[2]) > 2.77)
      for (const u of [2, 4.2, 6.35, 9.4]) sash(out, w, u, 2.8, 3.66, 0.57, tier);
  }
}

function clock(out, w, c, y, tier) {
  const n = tier > 1 ? 24 : 10;
  const disk = (r, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return w.p(c + r * Math.cos(a), y + r * Math.sin(a), d);
    });
  face(out, 'iron', disk(0.61, 0.08), w.normal, colors.dial);
  face(out, 'iron', disk(0.53, 0.09), w.normal, colors.iron);
  beam(
    out,
    'iron',
    w.p(c, y, 0.113),
    w.p(c - 0.142, y + 0.287, 0.113),
    0.052,
    0.023,
    colors.dial,
  );
  beam(
    out,
    'iron',
    w.p(c, y, 0.113),
    w.p(c + 0.316, y + 0.17, 0.113),
    0.04,
    0.021,
    colors.dial,
  );
  if (tier > 1)
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      beam(
        out,
        'iron',
        w.p(c + 0.43 * Math.cos(a), y + 0.43 * Math.sin(a), 0.111),
        w.p(c + 0.5 * Math.cos(a), y + 0.5 * Math.sin(a), 0.111),
        0.029,
        0.018,
        colors.dial,
      );
    }
}

function belltower(out, tier) {
  const outline = site.tower.outline;
  const center = [0, 1].map((axis) =>
    outline.reduce((sum, point) => sum + point[axis], 0) / outline.length,
  );
  block(out, outline, 18.41, colors.choir);
  for (const [[a, b], i] of pairs(closed(outline)).map((pair, i) => [pair, i])) {
    const w = edge(a, b);
    const mid = w.length / 2;
    for (const d of [-1.53, 1.53])
      sash(out, w, mid + d, 16.27, 17.47, 0.75, tier, { color: colors.recess, mullion: true });
    const band = 17.93;
    panel(out, 'trim', w, 0.02, w.length - 0.02, band, band + 0.12, 0.045, colors.trim);
    if (i === 2) clock(out, w, mid, 16.92, tier);
    else if (tier > 1) sash(out, w, mid, 16.27, 17.31, 0.69, tier, { color: colors.recess });
  }
  const base = outline.map((point) =>
    point.map((coordinate, axis) => center[axis] + (coordinate - center[axis]) * 1.043),
  );
  const apex = [center[0], 27.12, center[1]];
  for (const [a, b] of pairs(closed(base)))
    face(out, 'roof', [at(a, 18.4), at(b, 18.4), apex], [0, 1, 0], colors.tower);
  if (tier > 0)
    for (const p of base) beam(out, 'roof', at(p, 18.42), apex, 0.082, 0.07, colors.tower);
  beam(out, 'iron', apex, [apex[0], 28.3, apex[2]], 0.027, 0.029, colors.iron);
  beam(
    out,
    'iron',
    [apex[0] - 0.2, 28.1, apex[2]],
    [apex[0] + 0.22, 28.1, apex[2]],
    0.031,
    0.027,
    colors.flag,
  );
}

function build(out, tier) {
  shell(out, site.outline, (p) => foot.get(p) - 0.64, 0.74, {
    wall: 'trim',
    color: colors.footing,
  });
  endWings(out, tier);
  nave(out, tier);
  apse(out, tier);
  belltower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
