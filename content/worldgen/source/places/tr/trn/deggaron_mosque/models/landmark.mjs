import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.95),
  masonry: surface('trim', 'brick_stack', 0.96),
  shell: surface('roof', 'earth_adobe', 0.96),
  stone: surface('foundation', 'stone_limestone_weathered', 0.98),
  wood: surface('trim', 'wood_plain', 0.91),
  door: surface('door', 'wood_vertical', 0.92),
};
const c = palette({
  buff: 'cfb88f',
  brick: 'c1a77f',
  sand: 'bca484',
  tone: 'b99b70',
  varied: 'af966f',
  pale: 'd4c1a2',
  ash: 'a99c89',
  stone: 'b4a18a',
  stoneDark: '978977',
  brown: '875331',
  warm: 'a0673d',
  dark: '66422e',
  timber: '9a6243',
  woodGrain: '885638',
  deep: '594435',
  roof: 'b8a18a',
  gray: 'a19783',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
  lowestGrade,
} = JSON.parse(readFileSync(new URL('../deggaron-plan.json', import.meta.url), 'utf8'));
const toMap = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const world = (out) => ({
  addTriangle(s, r, p, n, u, c0) {
    out.addTriangle(s, r, p.map(toMap), toMap(n), u, c0);
  },
  addQuad(s, r, p, n, u, c0) {
    out.addQuad(s, r, p.map(toMap), toMap(n), u, c0);
  },
  addConvexPolygon(s, r, p, n, u, c0) {
    out.addConvexPolygon(s, r, p.map(toMap), toMap(n), u, c0);
  },
});
const rect = (l, r, b, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];
const front = [0, 0, 1],
  back = [0, 0, -1];
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (i, j) => ((383 * i + 521 * j + 119 * i * j + 533) % 1483) / 1483;
const frontZ = 8.01,
  rearZ = -7.99;
const y = upperStep,
  bottom = lowestGrade - 0.31;
const atZ =
  (z) =>
  ([u, h]) => [u, h, z];

function fill(out, key, outline, holes, map, n, col) {
  const all = outline.concat(...holes);
  let offset = outline.length;
  const holeEnds = holes.map((h) => {
    const i = offset;
    offset += h.length;
    return i;
  });
  const tri = earcut(all.flat(), holeEnds);
  for (let i = 0; i < tri.length; i += 3)
    face(
      out,
      key,
      tri.slice(i, i + 3).map((j) => map(all[j])),
      n,
      col,
    );
}
function bracket(out, x0, x1, h, z, q) {
  const span = x1 - x0,
    half = span / 2,
    peak = h + 0.41;
  const shape = [
    [x0, h - 0.29],
    [x0 + 0.13, h - 0.13],
    [x0 + 0.26, h - 0.08],
    [x0 + 0.37, h + 0.04],
    [x0 + half * 0.65, h + 0.16],
    [x0 + half, h + 0.18],
    [x1 - half * 0.65, h + 0.16],
    [x1 - 0.37, h + 0.04],
    [x1 - 0.26, h - 0.08],
    [x1 - 0.13, h - 0.13],
    [x1, h - 0.29],
    [x1, peak],
    [x0, peak],
  ];
  fill(out, 'wood', shape, [], atZ(z), front, c.timber);
  if (q > 0) {
    fill(out, 'wood', shape, [], atZ(z - 0.16), back, c.brown);
    for (const [i, a] of shape.entries()) {
      const b = shape[(i + 1) % shape.length];
      face(out, 'wood', [atZ(z)(a), atZ(z)(b), atZ(z - 0.16)(b), atZ(z - 0.16)(a)], up, c.dark);
    }
  }
}
function post(out, x, z, H, q) {
  const layers = [
    [0, 0.29],
    [0.16, 0.29],
    [0.21, 0.22],
    [0.36, 0.195],
    [0.62, 0.175],
    [0.75, 0.091],
    [2.78, 0.102],
    [2.91, 0.125],
    [3.15, 0.111],
    [3.34, 0.144],
    [3.42, 0.101],
    [H - 0.29, 0.135],
    [H - 0.19, 0.185],
    [H, 0.216],
  ];
  const profile = q === 0 ? layers.filter((_, i) => [0, 3, 5, 10, 13].includes(i)) : layers;
  const count = [6, 8, 11, 14][q];
  const p = (a, h, r) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r];
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count,
        b = (2 * Math.PI * (i + 1)) / count;
      const [h0, r0] = profile[j - 1],
        [h1, r1] = profile[j];
      face(
        out,
        'wood',
        [p(a, h0, r0), p(b, h0, r0), p(b, h1, r1), p(a, h1, r1)],
        [Math.cos((a + b) * 0.5), 0, Math.sin((a + b) * 0.5)],
        tone(c.brown, c.dark, 0.08 + 0.22 * noise(i, j)),
      );
    }
  block(out, 'stone', x - 0.22, y - 0.08, z - 0.22, 0.44, 0.16, 0.44, c.stone);
  if (q < 2) return;
  for (let k = 0; k < 5; k++) {
    const h = H - 0.47 + k * 0.075;
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count,
        b = a + 0.17;
      const r = 0.142 + 0.017 * k;
      face(
        out,
        'wood',
        [p(a, h, r), p(b, h, r), p(b, h + 0.034, r), p(a, h + 0.034, r)],
        [Math.cos(a), 0, Math.sin(a)],
        c.warm,
      );
    }
  }
}

function porch(out, q) {
  block(out, 'stone', -8.27, lowerStep - 1.46, 7.9, 16.54, 1.46, 3.76, c.stoneDark);
  block(out, 'stone', -8.26, lowerStep - 0.033, 8, 16.52, 0.16, 3.53, c.stone);
  const posts = [-7.49, -4.8, -2.28, 0.2, 2.91, 5.59, 7.44];
  const baseLevel = 4.11,
    beam = y + baseLevel;
  for (const x of posts) post(out, x, 11.11, baseLevel, q);
  block(out, 'wood', -8.17, beam - 0.024, 10.97, 16.34, 0.205, 0.29, c.brown);
  block(out, 'wood', -8.23, beam + 0.15, 8.01, 16.46, 0.21, 3.49, c.dark);
  block(out, 'stone', -8.28, beam + 0.35, 7.94, 16.56, 0.25, 3.69, c.pale);
  block(out, 'masonry', -8.29, beam + 0.58, 7.9, 16.58, 0.134, 3.74, c.pale);
  block(out, 'masonry', -2.28, beam + 0.7, 8.05, 4.52, 0.48, 3.22, c.buff);
  for (let i = 1; i < posts.length; i++)
    bracket(out, posts[i - 1], posts[i], beam - 0.28, 11.18, q);
  if (q < 2) return;
  for (let i = 0; i < 60; i++) {
    const x = -8.12 + i * 0.27;
    block(
      out,
      'wood',
      x,
      beam + 0.096,
      11.2,
      0.105,
      0.12,
      0.23,
      tone(c.warm, c.woodGrain, noise(i, 8) * 0.62),
    );
  }
}

function grille(out, x, h, z, q) {
  const radius = 0.39;
  const arc = [];
  for (let i = 0; i <= 8; i++) {
    const a = (Math.PI * i) / 8;
    arc.push([x + radius * Math.cos(a), h + 0.57 + radius * 0.83 * Math.sin(a)]);
  }
  const frame = [[x - radius, h], [x + radius, h], ...arc];
  fill(out, 'stone', frame, [], atZ(z), front, c.pale);
  if (q === 0) return;
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 8; i++) {
      const yy = h + 0.055 + j * 0.078,
        xx = x - 0.33 + i * 0.091 + (j % 2) * 0.029;
      if (yy > h + 0.57 && Math.hypot((xx - x) / radius, (yy - h - 0.57) / 0.32) > 0.86) continue;
      const rim = [
        [xx - 0.019, yy],
        [xx, yy - 0.028],
        [xx + 0.022, yy],
        [xx, yy + 0.026],
      ];
      fill(out, 'wood', rim, [], atZ(z + 0.006), front, c.deep);
    }
}

function hall(out, q) {
  const w = 8.27,
    h = y + 5.62;
  for (const s of [-1, 1]) {
    block(
      out,
      'wall',
      s > 0 ? w - 0.31 : -w,
      bottom,
      rearZ,
      0.31,
      h - bottom,
      frontZ - rearZ,
      c.buff,
    );
    block(
      out,
      'stone',
      s > 0 ? w - 0.23 : -w - 0.064,
      bottom,
      rearZ,
      0.29,
      y + 0.1 - bottom,
      frontZ - rearZ,
      c.stone,
    );
    block(
      out,
      'masonry',
      s > 0 ? w - 0.255 : -w - 0.018,
      y + 0.06,
      rearZ,
      0.27,
      5.61,
      0.49,
      c.pale,
    );
    block(out, 'masonry', s > 0 ? w - 0.255 : -w - 0.018, y + 0.06, 3.12, 0.27, 5.61, 0.32, c.pale);
    block(out, 'masonry', s > 0 ? w - 0.24 : -w - 0.038, y + 0.1, 2.59, 0.29, 1.18, 3.65, c.buff);
  }
  block(out, 'wall', -w, bottom, rearZ, 2 * w, h - bottom, 0.44, c.brick);
  block(out, 'stone', -w, bottom, rearZ - 0.055, 2 * w, y + 0.08 - bottom, 0.32, c.ash);
  block(out, 'shell', -w, h - 0.16, rearZ, 2 * w, 0.21, frontZ - rearZ, c.roof);
  const openings = [-3.21, 2.58].map((x) => rect(x - 0.5, x + 0.5, y + 0.035, y + 2.06));
  const f = atZ(frontZ),
    deep = atZ(frontZ - 0.28);
  fill(out, 'wall', rect(-w, w, bottom, h), openings, f, front, c.buff);
  for (const door of openings) {
    fill(out, 'door', door, [], deep, front, c.deep);
    for (const [i, a] of door.entries()) {
      const b = door[(i + 1) % door.length];
      face(out, 'masonry', [f(a), f(b), deep(b), deep(a)], up, c.sand);
    }
    if (q > 0) {
      const l = door[0][0],
        r = door[1][0];
      block(out, 'masonry', l - 0.143, y + 2.03, frontZ - 0.01, r - l + 0.286, 0.16, 0.12, c.pale);
      block(out, 'stone', l - 0.084, y - 0.01, frontZ - 0.21, r - l + 0.17, 0.08, 0.33, c.ash);
      for (const x of [l - 0.13, r + 0.025])
        block(out, 'wood', x, y + 0.03, frontZ - 0.01, 0.103, 2.013, 0.1, c.brown);
    }
  }
  for (const x of [-3.21, 2.58]) grille(out, x, y + 2.74, frontZ + 0.026, q);
  if (q < 2) return;
  for (let i = 0; i < 52; i++) {
    const x = -8.16 + i * 0.313;
    face(
      out,
      'masonry',
      rect(x, x + 0.098, h - 0.098, h + 0.04).map(atZ(frontZ + 0.018)),
      front,
      tone(c.pale, c.sand, noise(i, 5) * 0.55),
    );
  }
}

function dome(out, x, z, base, r, height, kind, q) {
  const slice = [7, 15, 29, 42][q];
  const rows =
    q === 0
      ? [
          [0, 1],
          [0.54, 0.82],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.16, 0.991],
          [0.36, 0.943],
          [0.56, 0.835],
          [0.73, 0.668],
          [0.87, 0.456],
          [0.95, 0.232],
          [1, 0],
        ];
  const parts = q === 1 ? rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1) : rows;
  const p = (a, dy, s) => [x + Math.cos(a) * r * s, base + dy * height, z + Math.sin(a) * r * s];
  for (let i = 0; i < slice; i++)
    for (let j = 1; j < parts.length; j++) {
      const a = (i * 2 * Math.PI) / slice,
        b = ((i + 1) * 2 * Math.PI) / slice;
      const [h0, r0] = parts[j - 1],
        [h1, r1] = parts[j];
      const points = [p(a, h0, r0), p(b, h0, r0), p(b, h1, r1)];
      if (r1 > 0) points.push(p(a, h1, r1));
      face(
        out,
        kind,
        points,
        [Math.cos((a + b) * 0.5), 0.58, Math.sin((a + b) * 0.5)],
        tone(c.roof, c.buff, 0.12 + 0.37 * noise(i, j)),
      );
    }
}
function roofs(out, q) {
  const start = y + 5.68;
  for (const [i, z] of [-4.86, -0.38, 4.3].entries())
    for (const [j, x] of [-4.75, 0, 4.75].entries()) {
      if (i === 1 && j === 1) continue;
      const edge = i !== 1 && j !== 1;
      const height = i === 2 ? 1.51 : edge ? 2.62 : 2.32;
      dome(out, x, z, start, edge ? 2.41 : 2.23, height, edge ? 'wall' : 'shell', q);
    }
  block(out, 'masonry', -2.24, start - 0.04, -2.57, 4.48, 0.56, 4.64, c.buff);
  dome(out, 0, -0.33, start + 0.43, 2.91, 4.71, 'wall', q);
  if (q < 1) return;
  const h = start + 5.14;
  block(out, 'masonry', -0.056, h - 0.014, -0.383, 0.112, 0.52, 0.107, c.dark);
  const center = [0, h + 0.64, -0.33];
  const steps = q === 3 ? 14 : 8;
  for (let i = 0; i < steps; i++) {
    const a = -1.3 + (i * 4.1) / steps,
      b = -1.3 + ((i + 1) * 4.1) / steps;
    const p = (angle, r) => [
      center[0] + Math.cos(angle) * r,
      center[1] + Math.sin(angle) * r,
      center[2],
    ];
    face(out, 'masonry', [p(a, 0.216), p(b, 0.216), p(b, 0.14), p(a, 0.14)], front, c.dark);
  }
}
function build(out, q) {
  const placed = world(out);
  hall(placed, q);
  roofs(placed, q);
  porch(placed, q);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
