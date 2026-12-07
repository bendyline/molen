import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  cap,
  edge,
  panel,
  ring,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const ground = floorSampler(site.groundGrid);
const C = palette({
  red: 'b74e3e',
  white: 'e3dfcf',
  roof: '929a9b',
  glass: '354344',
  door: '584635',
  teal: '427f72',
  ochre: 'd0af72',
  gold: 'd8b452',
  stem: 'b0b8a2',
  base: 'b6b2a5',
});
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
  gold: { slot: 'trim', graph: 'metal_stainless', roughness: 0.32, metallic: 1 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.75 },
};
const rect = (r) => [
  [-r, -r],
  [r, -r],
  [r, r],
  [-r, r],
];
const poly = (r, n = 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI * 2) / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
function solid(out, slot, outline, bottom, top, color) {
  for (let i = 0; i < outline.length; i++) {
    const w = edge(outline[i], outline[(i + 1) % outline.length]);
    panel(out, slot, w, 0, w.length, bottom, top, 0, color);
  }
  cap(out, slot, outline, top, color);
}
function loft(out, slot, profiles, outline, color) {
  for (let j = 1; j < profiles.length; j++) {
    const [y, r] = profiles[j - 1],
      [Y, R] = profiles[j];
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        b = outline[(i + 1) % outline.length];
      face(
        out,
        slot,
        [
          [a[0] * r, y, a[1] * r],
          [b[0] * r, y, b[1] * r],
          [b[0] * R, Y, b[1] * R],
          [a[0] * R, Y, a[1] * R],
        ],
        [a[0] + b[0], 0.5, a[1] + b[1]],
        color,
      );
    }
  }
  cap(
    out,
    slot,
    outline.map((p) => p.map((v) => v * profiles.at(-1)[1])),
    profiles.at(-1)[0],
    color,
  );
}
function molding(out, r, y, h, lod, color = C.white) {
  solid(out, 'stone', rect(r), y, y + h, color);
  if (lod > 1) solid(out, 'stone', rect(r + 0.07), y + h * 0.65, y + h, color);
}
function column(out, w, x, low, high, r, lod) {
  const p = w.p(x, 0, 0.16),
    seg = lod > 1 ? 8 : 4;
  ring(
    out,
    'stone',
    [p[0], p[2]],
    [
      [low, r * 1.28],
      [low + 0.15, r * 1.28],
      [low + 0.25, r],
      [high - 0.22, r * 0.86],
      [high - 0.13, r * 1.32],
      [high, r * 1.32],
    ],
    seg,
    C.white,
  );
  if (lod === 3) {
    for (let j = 0; j < 8; j++) {
      const y = low + 0.4 + (j * (high - low - 0.7)) / 8;
      ring(
        out,
        'stone',
        [p[0], p[2]],
        [
          [y, r * 1.03],
          [y + 0.06, r * 1.17],
          [y + 0.13, r * 1.03],
        ],
        6,
        C.white,
      );
    }
  }
}
function win(out, w, x, bottom, top, width, lod, { door = false, upper = false } = {}) {
  const half = width / 2,
    depth = -0.1;
  panel(
    out,
    door ? 'door' : 'glass',
    w,
    x - half,
    x + half,
    bottom,
    top,
    depth,
    door ? C.door : C.glass,
  );
  if (lod === 0) return;
  for (const dx of [-half, half]) {
    const p = w.p(x + dx, bottom, 0.1);
    const q = w.p(x + dx, top, 0.1);
    beam(out, 'stone', p, q, 0.13, 0.16, C.white);
  }
  for (const y of [bottom - 0.06, top + 0.06])
    beam(
      out,
      'stone',
      w.p(x - half - 0.18, y, 0.1),
      w.p(x + half + 0.18, y, 0.1),
      0.18,
      0.22,
      C.white,
    );
  if (!door && lod > 1) {
    for (const dx of [-width / 6, width / 6])
      beam(
        out,
        'stone',
        w.p(x + dx, bottom + 0.04, -0.045),
        w.p(x + dx, top - 0.04, -0.045),
        0.045,
        0.055,
        C.white,
      );
    for (let j = 1; j < 4; j++) {
      const y = bottom + ((top - bottom) * j) / 4;
      beam(
        out,
        'stone',
        w.p(x - half + 0.04, y, -0.04),
        w.p(x + half - 0.04, y, -0.04),
        0.04,
        0.05,
        C.white,
      );
    }
  }
  if (lod > 1) {
    for (const dx of [-half - 0.25, half + 0.25])
      column(out, w, x + dx, bottom - 0.1, top + 0.12, 0.095, lod);
  }
  const radius = half + 0.31,
    spring = top + 0.24,
    n = lod > 1 ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    face(
      out,
      'stone',
      [
        w.p(x + radius * Math.cos(a), spring + radius * 0.55 * Math.sin(a), 0.06),
        w.p(x + radius * Math.cos(b), spring + radius * 0.55 * Math.sin(b), 0.06),
        w.p(x + (radius + 0.13) * Math.cos(b), spring + (radius * 0.55 + 0.16) * Math.sin(b), 0.08),
        w.p(x + (radius + 0.13) * Math.cos(a), spring + (radius * 0.55 + 0.16) * Math.sin(a), 0.08),
      ],
      w.normal,
      C.white,
    );
  }
  if (!upper && lod > 1) {
    const points = [
      [-radius, 0],
      [-radius * 0.55, 0.3],
      [0, 0.45],
      [radius * 0.55, 0.3],
      [radius, 0],
    ];
    for (let i = 1; i < points.length; i++)
      beam(
        out,
        'stone',
        w.p(x + points[i - 1][0], spring + points[i - 1][1], 0.13),
        w.p(x + points[i][0], spring + points[i][1], 0.13),
        0.11,
        0.16,
        C.white,
      );
  }
}
function walls(out, r, low, high, level, lod) {
  const outline = rect(r);
  for (let i = 0; i < 4; i++) {
    const w = edge(outline[i], outline[(i + 1) % 4]);
    const front = i === 2,
      centers =
        level === 0
          ? [w.length / 2 - 1.8, w.length / 2, w.length / 2 + 1.8]
          : [w.length / 2 - 1.15, w.length / 2 + 1.15];
    let prev = 0;
    for (const [j, x] of centers.entries()) {
      const door = front && level === 0 && j === 1,
        wide = door ? 1.07 : level === 0 ? 0.76 : 0.92,
        bottom = door ? 0.55 : low + 0.85,
        top = level === 0 ? low + 2.9 : low + 2.65,
        half = wide / 2;
      panel(out, 'wall', w, prev, x - half, low, high, 0, C.red);
      if (bottom > low) panel(out, 'wall', w, x - half, x + half, low, bottom, 0, C.red);
      panel(out, 'wall', w, x - half, x + half, top, high, 0, C.red);
      // Real shallow reveals surround recessed opaque glazing/door.
      for (const dx of [-half, half])
        face(
          out,
          'stone',
          [
            w.p(x + dx, bottom),
            w.p(x + dx, top),
            w.p(x + dx, top, -0.12),
            w.p(x + dx, bottom, -0.12),
          ],
          [dx < 0 ? -w.normal[2] : w.normal[2], 0, dx < 0 ? w.normal[0] : -w.normal[0]],
          C.white,
        );
      win(out, w, x, bottom, top, wide, lod, { door, upper: level === 1 });
      prev = x + half;
    }
    panel(out, 'wall', w, prev, w.length, low, high, 0, C.red);
    if (lod > 0)
      for (const x of [0.22, w.length - 0.22])
        column(out, w, x, low + 0.08, high - 0.12, level === 0 ? 0.2 : 0.13, lod);
    if (level === 1 && lod > 0) {
      for (const x of centers) {
        const radius = 1.08,
          base = high - 1.18,
          n = lod > 1 ? 12 : 6;
        for (let j = 0; j < n; j++) {
          const a = (j * Math.PI) / n,
            b = ((j + 1) * Math.PI) / n;
          face(
            out,
            'stone',
            [
              w.p(x + radius * Math.cos(a), base + radius * Math.sin(a), 0.07),
              w.p(x + radius * Math.cos(b), base + radius * Math.sin(b), 0.07),
              w.p(x + (radius + 0.13) * Math.cos(b), base + (radius + 0.13) * Math.sin(b), 0.08),
              w.p(x + (radius + 0.13) * Math.cos(a), base + (radius + 0.13) * Math.sin(a), 0.08),
            ],
            w.normal,
            C.white,
          );
        }
      }
    }
  }
  cap(out, 'wall', outline, high, C.red);
}
function mosaic(out, w, left, right, low, high, cols, rows, lod) {
  if (lod < 1) return;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const a = left + ((right - left) * i) / cols,
        b = left + ((right - left) * (i + 1)) / cols,
        y = low + ((high - low) * j) / rows,
        Y = low + ((high - low) * (j + 1)) / rows;
      const p = [w.p(a, y, 0.015), w.p(b, y, 0.015), w.p(b, Y, 0.015), w.p(a, Y, 0.015)];
      face(out, 'wall', [p[0], p[1], p[2]], w.normal, (i + j) % 2 ? C.teal : C.ochre);
      face(out, 'wall', [p[0], p[2], p[3]], w.normal, C.white);
    }
}
function build(out, lod) {
  // Only the shallow owned foundation follows the unchanged stock ground.
  const footprint = rect(3.2);
  for (let i = 0; i < 4; i++) {
    const a = footprint[i],
      b = footprint[(i + 1) % 4],
      w = edge(a, b);
    face(
      out,
      'stone',
      [
        [a[0], Math.min(-0.15, ground(a) - 0.12), a[1]],
        [b[0], Math.min(-0.15, ground(b) - 0.12), b[1]],
        [b[0], 0.83, b[1]],
        [a[0], 0.83, a[1]],
      ],
      w.normal,
      C.base,
    );
  }
  cap(out, 'stone', footprint, 0.83, C.white);
  // West door threshold, two contained treads; no plaza/route replacement.
  box(out, 'stone', [-0.72, -0.05, 3.16], [0.72, 0.28, 3.7], C.base);
  box(out, 'stone', [-0.68, 0.28, 3.15], [0.68, 0.55, 3.43], C.white);
  if (lod === 0)
    for (const [r, a, b] of [
      [3.1, 0.83, 4.75],
      [2.67, 5.13, 9.12],
    ])
      for (const x of [-r, r])
        for (const z of [-r, r])
          box(out, 'stone', [x - 0.09, a, z - 0.09], [x + 0.09, b, z + 0.09], C.white);
  walls(out, 3.1, 0.83, 4.75, 0, lod);
  molding(out, 3.35, 4.75, 0.38, lod);
  walls(out, 2.67, 5.13, 9.12, 1, lod);
  molding(out, 2.83, 9.12, 0.28, lod);
  if (lod > 0) {
    for (const x of [-2.97, 2.97])
      for (const z of [-2.97, 2.97]) {
        box(out, 'stone', [x - 0.12, 5.13, z - 0.12], [x + 0.12, 5.39, z + 0.12], C.white);
        sphere(
          out,
          'stone',
          [x, 5.57, z],
          [0.2, 0.2, 0.2],
          C.white,
          lod > 1 ? 8 : 4,
          lod > 1 ? 4 : 3,
        );
      }
  }
  loft(
    out,
    'roof',
    [
      [9.4, 2.85],
      [9.9, 2.78],
      [10.75, 2.42],
      [11.3, 1.96],
      [11.52, 1.7],
    ],
    rect(1),
    C.roof,
  );
  // Four cardinal dormer gable ornaments on the square curved roof.
  if (lod > 0)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        w = {
          normal: [Math.sin(a), 0, Math.cos(a)],
          p: (u, y, d = 0) => [
            Math.cos(a) * u + Math.sin(a) * (2.47 + d),
            y,
            -Math.sin(a) * u + Math.cos(a) * (2.47 + d),
          ],
        };
      panel(out, 'wall', w, -0.42, 0.42, 9.6, 10.68, 0, C.red);
      mosaic(out, w, -0.3, 0.3, 9.7, 10.6, 1, 1, lod);
      for (const [a, b] of [
        [
          [-0.54, 10.65],
          [0, 11.02],
        ],
        [
          [0, 11.02],
          [0.54, 10.65],
        ],
      ])
        beam(out, 'stone', w.p(...a, 0.08), w.p(...b, 0.08), 0.12, 0.2, C.white);
    }
  const oct = poly(1.77);
  cap(out, 'wall', oct, 14.75, C.red);
  for (let i = 0; i < 8; i++) {
    const w = edge(oct[i], oct[(i + 1) % 8]),
      mid = w.length / 2;
    for (const [left, right, low, high] of [
      [0, mid - 0.32, 11.5, 14.75],
      [mid + 0.32, w.length, 11.5, 14.75],
      [mid - 0.32, mid + 0.32, 11.5, 12.05],
      [mid - 0.32, mid + 0.32, 13.9, 14.75],
    ]) {
      panel(out, 'wall', w, left, right, low, high, 0, lod === 0 ? C.white : C.red);
      mosaic(
        out,
        w,
        left,
        right,
        low,
        high,
        1,
        lod > 1 ? Math.max(2, Math.round((high - low) / 0.35)) : 2,
        lod,
      );
    }
    win(out, w, mid, 12.05, 13.9, 0.64, lod, { upper: true });
  }
  solid(out, 'wall', poly(1.85), 11.5, 11.64, C.teal);
  solid(out, 'wall', poly(1.85), 14.65, 14.82, C.teal);
  loft(
    out,
    'roof',
    [
      [14.82, 1.94],
      [15.2, 1.85],
      [15.68, 1.54],
      [16.05, 0.94],
    ],
    poly(1),
    C.roof,
  );
  const stem = poly(0.71);
  solid(out, 'wall', stem, 16.04, 18.15, lod === 0 ? C.stem : C.red);
  for (let i = 0; i < 8; i++) {
    const w = edge(stem[i], stem[(i + 1) % 8]);
    mosaic(out, w, 0, w.length, 16.19, 18.02, lod > 1 ? 3 : 1, lod > 1 ? 9 : 4, lod);
  }
  solid(out, 'wall', poly(0.85), 18.05, 18.2, C.teal);
  solid(out, 'wall', poly(0.89), 18.2, 18.4, C.red);
  solid(out, 'wall', poly(0.94), 18.4, 18.55, C.teal);
  ring(
    out,
    'gold',
    [0, 0],
    [
      [18.55, 0.94],
      [18.68, 0.92],
      [18.93, 0.65],
      [19.1, 0.38],
      [19.32, 0.3],
      [19.45, 0.12],
      [19.58, 0.15],
      [19.72, 0.07],
    ],
    lod > 1 ? 16 : 8,
    C.gold,
  );
  beam(out, 'gold', [0, 19.65, 0], [0, 21.5, 0], 0.07, 0.07, C.gold);
  beam(out, 'gold', [-0.43, 20.8, 0], [0.43, 20.8, 0], 0.07, 0.07, C.gold);
  beam(out, 'gold', [-0.24, 21.16, 0], [0.24, 21.16, 0], 0.06, 0.06, C.gold);
  beam(out, 'gold', [-0.28, 20.35, 0], [0.28, 20.14, 0], 0.055, 0.055, C.gold);
  if (lod > 1) {
    for (const [x, y] of [
      [-0.43, 20.8],
      [0.43, 20.8],
      [-0.24, 21.16],
      [0.24, 21.16],
      [0, 21.5],
    ])
      sphere(out, 'gold', [x, y, 0], [0.09, 0.09, 0.07], C.gold, 6, 4);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
