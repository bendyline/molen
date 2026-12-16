import {
  facade,
  fbox,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from './surveyed-church-geometry.mjs';
import { buildTemple, surfaces } from './theban-temple-geometry.mjs';

export { surfaces };

const sandstone = rgb('cab291');
const ashlar = rgb('b9a185');
const sillStone = rgb('c8b698');
const sit = (frame, y) => ({
  ...frame,
  P: (u, h, v) => frame.P(u, y + h, v),
});

function portico(out, f, definition, level) {
  const { u, across, heights, brokenBay } = definition;
  const [brokenStart, brokenEnd] = brokenBay;
  const sides = [4, 8, 16, 24][level];
  const daylight = 0.13;
  for (const [i, v] of across.entries()) {
    const h = heights[i];
    const [x, ground, z] = f.P(u - (i % 3) * 0.043, 0, v);
    const ring = Array.from({ length: sides }, (_, j) => {
      const a = (2 * Math.PI * j) / sides;
      const r = 0.88 * (1 + (level > 1 ? 0.071 * Math.cos(a * 8) : 0));
      return [x + r * Math.cos(a), z + r * Math.sin(a)];
    });
    const shaft = [
      [-0.19, 1.1],
      [0.13, 1.12],
      [0.36, 0.93],
      [h * 0.52, 0.95],
      [h * 0.78, 0.81],
      [h * 0.81, 0.87],
      [h * 0.95, 1.12],
      [h, 0.95],
    ];
    if (level > 1) {
      shaft.splice(4, 0, [h * 0.58, 0.93], [h * 0.59, 0.9], [h * 0.6, 0.92]);
      shaft.splice(-1, 0, [h * 0.97, 1.1]);
    }
    const profile = level === 0 ? [shaft[0], shaft[5], [7.02, 0.95]] : shaft;
    loft(
      out,
      'stone',
      ring,
      profile.map(([height, radius]) => [height + ground, radius]),
      sandstone,
      true,
    );
    const span = i === across.length - 1 ? 0.95 : 1.04;
    if (level > 0)
      fbox(
        out,
        'dressed',
        f,
        u - span,
        u + span,
        h - daylight,
        6.99,
        v - span,
        v + span,
        sillStone,
      );
    if (level > 1) {
      fbox(out, 'broken', f, u - 1.04, u + 1.06, -0.13, 0.18, v - 1.15, v + 1.11, ashlar);
    }
  }
  // Generic rule: the architrave overhangs the end columns of the row by 1.96 m.
  const rowStart = Math.min(...across) - 1.96,
    rowEnd = Math.max(...across) + 1.96;
  for (const [a, b, y] of [
    [rowStart, brokenStart - 0.21, 7.23],
    [brokenEnd + 0.1, rowEnd, 7.12],
  ]) {
    fbox(out, 'dressed', f, u - 1.63, u + 1.51, 6.87, y, a, b, sillStone, { bottom: true });
    if (level > 1) fbox(out, 'broken', f, u - 1.72, u - 1.58, 7.02, 7.13, a, b, ashlar);
  }
}

function steps(out, f, definition, level) {
  const { u, v, height } = definition;
  const count = level > 0 ? definition.count : 1;
  for (let i = 0; i < count; i++) {
    const a = u[0] + ((u[1] - u[0]) * i) / count;
    const b = u[0] + ((u[1] - u[0]) * (i + 1)) / count;
    fbox(out, 'pavers', f, a, b, -0.32, (height * (i + 1)) / count, v[0], v[1], sillStone);
  }
}

function enclosure(out, f, definition, level) {
  const {
    u: [front, back],
    v: [left, right],
    grade,
    drop,
    terrace,
    stairV,
  } = definition;
  const edge = (u0, u1, v0, v1, y, top) =>
    fbox(out, 'broken', f, u0, u1, y + grade, top + grade, v0, v1, ashlar);
  // The narrow terrain cut is lined by masonry and an earthen floor.
  edge(front, front + 0.83, left, right, -drop, 0.12);
  edge(back - 0.88, back, left, right, -drop, 0.12);
  edge(front + 0.83, back - 0.88, left, left + 0.79, -drop, 0.15);
  edge(front + 0.83, back - 0.88, right - 0.79, right, -drop, 0.12);
  edge(front + 0.71, front + 2.48, left + 0.79, right - 0.79, -drop, -terrace);
  edge(back - 2.24, back - 0.74, left + 0.79, right - 0.79, -drop, -terrace);
  edge(front + 2.48, back - 2.24, left + 0.69, left + 2.19, -drop, -terrace);
  edge(front + 2.48, back - 2.24, right - 2.2, right - 0.71, -drop, -terrace);
  fbox(
    out,
    'earth',
    f,
    front + 2.47,
    back - 2.23,
    grade - drop - 0.19,
    grade - drop,
    left + 2.16,
    right - 2.17,
    ashlar,
  );
  const count = [1, 5, 9, 12][level];
  for (let i = 0; i < count; i++) {
    const u0 = front + 0.84 + (6.55 * i) / count;
    const u1 = front + 0.84 + (6.55 * (i + 1)) / count;
    edge(u0, u1, stairV - 1.34, stairV + 1.33, -drop, (-drop * i) / count);
  }
}

function roofBlocks(out, f, slab, level) {
  const { u, v, y, h } = slab;
  const count = level < 2 ? 1 : Math.max(2, Math.round((v[1] - v[0]) / 3.7));
  const unit = (v[1] - v[0]) / count;
  const notch = (i) => (i === 0 || i === count ? 0 : Math.sin(i * 1.51 + u[0]) * unit * 0.22);
  for (let i = 0; i < count; i++) {
    const a = v[0] + unit * i + notch(i) + (i === 0 ? 0 : 0.011);
    const b = v[0] + unit * (i + 1) + notch(i + 1);
    const worn = level < 2 ? 0 : 0.12 * Math.sin(u[0] * 0.43 + i * 1.53);
    const tint = sandstone.map((c) => c * (1 + 0.072 * worn));
    fbox(out, 'stone', f, u[0], u[1], y, y + h + worn, a, b, tint, { bottom: true });
  }
}

export function buildWestBankTemple(out, site, level) {
  buildTemple(out, site, level);
  const f = sit(facade(site.frame.origin, site.frame.axis), site.floor);
  if (level === 0) {
    for (const wall of site.walls) {
      const [x, , z] = f.P(wall.a[0], 0, wall.a[1]);
      const [ex, , ez] = f.P(wall.b[0], 0, wall.b[1]);
      const along = wallFace([x, z], [ex, ez]);
      if (wall.height >= 1.92 || along.length < (site.portico ? 24 : 7) || wall.height < 0.76)
        continue;
      const y = site.floor + (wall.bases[0] + wall.bases[1]) * 0.5;
      fbox(
        out,
        wall.kind,
        along,
        0,
        along.length,
        y - 0.44,
        y + wall.height,
        -wall.width * 0.48,
        wall.width * 0.48,
        ashlar,
      );
    }
  }
  if (site.portico) portico(out, f, site.portico, level);
  const bearings = site.roofBearing ?? [];
  for (const { u, v, y, h } of level === 0 ? bearings.slice(0, 5) : bearings)
    fbox(out, 'stone', f, u[0], u[1], y, y + h, v[0], v[1], sandstone);
  for (const slab of site.roofs ?? []) roofBlocks(out, f, slab, level);
  for (const row of site.steps) steps(out, f, row, level);
  if (site.basin) enclosure(out, f, site.basin, level);
}
