import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick_flemish', roughness: 0.96 },
  deck: { slot: 'roof', graph: 'gravel', roughness: 0.99 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
};
const C = {
  stone: rgb('aaa192'),
  light: rgb('baae98'),
  old: rgb('958877'),
  court: rgb('b6a992'),
  plinth: rgb('9d9481'),
  cap: rgb('b9ad96'),
  brick: rgb('73533f'),
  deck: rgb('a79a81'),
  wood: rgb('766b57'),
  window: rgb('61594c'),
};

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, weight) => a + weight * (b - a);

function wallOffsets(path, width) {
  const normals = path.slice(1).map((p, i) => wallFace(path[i], p).normal);
  return path.map((p, i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(normals.length - 1, i)];
    const scale = (width * 0.5) / Math.max(1.05, 1 + a[0] * b[0] + a[1] * b[1]);
    const v = a.map((x, j) => scale * (x + b[j]));
    return [p.map((x, j) => x + v[j]), p.map((x, j) => x - v[j])];
  });
}

function crest(out, W, first, last, y0, y1, options) {
  const { pitch, height, depth, irregular } = options;
  const count = Math.floor((last - first) / pitch);
  for (let i = 0; i < count; i++) {
    const u = first + ((last - first) * (i + 0.5)) / count;
    const y = mix(y0, y1, u / W.length);
    const half = 0.3 * pitch;
    const h = height * (irregular ? [0.93, 0.65, 0.8, 0.53][i % 4] : 1);
    fbox(out, 'stone', W, u - half, u + half, y - 0.18, y + h, -depth, 0.012, C.stone);
  }
}

function curtain(out, spec, detail) {
  const { path, width, grades, height, kind } = spec;
  if (!detail && kind === 'bank') return;
  const offset = wallOffsets(path, width);
  const color = kind === 'court' ? C.court : kind === 'bank' ? C.light : C.stone;
  for (let i = 1; i < path.length; i++) {
    const [a, d] = offset[i - 1];
    const [b, c] = offset[i];
    const g0 = grades[i - 1],
      g1 = grades[i];
    const base0 = g0 - 1.13,
      base1 = g1 - 1.13;
    const top0 = g0 + height + (i % 3) * 0.1;
    const top1 = g1 + height + ((i + 1) % 3) * 0.1;
    const W = wallFace(a, b);
    if (spec.way === 241186461 && i === 1) {
      openArcade(out, W, {
        count: 1,
        bottom: Math.min(base0, base1),
        top: Math.min(top0, top1),
        spring: site.bridge.deck[1] + site.gate.spring,
        depth: width,
        slot: 'stone',
        color,
        openRatio: site.gate.width / (2 * W.length),
        steps: detail ? 7 : 4,
      });
    } else {
      quad4(out, 'stone', at(a, base0), at(b, base1), at(b, top1), at(a, top0), color);
      quad4(out, 'stone', at(c, base1), at(d, base0), at(d, top0), at(c, top1), color);
      quad4(out, 'stone', at(a, top0), at(b, top1), at(c, top1), at(d, top0), C.cap);
      if (i === 1) quad4(out, 'stone', at(d, base0), at(a, base0), at(a, top0), at(d, top0), color);
      if (i === path.length - 1)
        quad4(out, 'stone', at(b, base1), at(c, base1), at(c, top1), at(b, top1), color);
      const withCrenels =
        (kind === 'bank' && detail > 1) ||
        (kind === 'court' && detail > 0) ||
        (kind === 'outer' && detail > 1 && i % 4 !== 1);
      if (withCrenels) {
        crest(out, W, 0.34, W.length - 0.34, top0, top1, {
          pitch: kind === 'bank' ? (detail > 2 ? 2.75 : 4.75) : detail === 1 ? 6.15 : 2.47,
          depth: Math.min(0.68, width * 0.65),
          height: kind === 'bank' ? 0.46 : 0.75,
          irregular: kind === 'outer' && i % 3 === 0,
        });
      }
    }
  }
}

function towerWall(out, W, i, base, high, damage, color) {
  const depth = Math.min(1.39, W.length * 0.29);
  const sections = damage ? Math.ceil(W.length / 1.78) : 1;
  const h = (k) => {
    if (!damage) return high;
    const variation = k === 0 || k === sections ? 0 : [0.1, -0.07, 0.23, -0.18][(i + k) % 4];
    return high - mix(damage[i], damage[(i + 1) % damage.length], k / sections) + variation;
  };
  const p = (k, y, d) => W.P((W.length * k) / sections, y, d);
  for (let k = 0; k < sections; k++) {
    const next = k + 1;
    quad4(out, 'stone', p(k, base, 0), p(next, base, 0), p(next, h(next), 0), p(k, h(k), 0), color);
    quad4(
      out,
      'stone',
      p(next, base, -depth),
      p(k, base, -depth),
      p(k, h(k), -depth),
      p(next, h(next), -depth),
      C.old,
    );
    quad4(
      out,
      'stone',
      p(k, h(k), 0),
      p(next, h(next), 0),
      p(next, h(next), -depth),
      p(k, h(k), -depth),
      C.cap,
    );
  }
  return depth;
}

function patternedBrick(out, W, grade) {
  const center = W.length * 0.51;
  const mark = (u0, u1, lo, hi) => {
    const p = (u, h) => W.P(u, grade + h, 0.026);
    quad4(out, 'brick', p(u0, lo), p(u1, lo), p(u1, hi), p(u0, hi), C.brick);
  };
  mark(center - 0.42, center + 0.42, 11.2, 17.21);
  mark(center - 2.68, center - 0.43, 14.42, 15.04);
  mark(center + 0.43, center + 2.63, 14.42, 15.04);
  for (const h of [10.68, 11.1]) mark(center - 2.92, center + 2.92, h, h + 0.17);
}

function tower(out, mesh, spec, detail) {
  const { ring, grade, height, kind, label, center } = spec;
  const top = grade + height;
  const round = kind === 'round';
  const boundary = outwardRing(round && detail < 2 ? ring.filter((_, i) => i % 2 === 0) : ring);
  const color = kind === 'broken' ? C.old : label ? C.court : C.stone;
  const base = Math.min(grade - 1.01, site.grade - 0.5);
  if (!detail || (detail === 1 && !label)) {
    extrude(mesh, 'stone', boundary, base, top, color);
    return;
  }
  const deck = top - (round ? 1.83 : 3.34);
  extrude(mesh, 'stone', boundary, base, deck + 0.039, color, {
    topSlot: 'deck',
    topColor: C.deck,
  });
  const foot = boundary.map((p) => p.map((x, i) => center[i] + (x - center[i]) * 1.04));
  extrude(mesh, 'trim', foot, base - 0.018, grade + (label ? 1.43 : 0.76), C.plinth);
  const walls = courtyardWalls(boundary);
  const damage = kind === 'broken' ? walls.map((_, i) => [0.18, 0.91, 0.43, 0.12][i % 4]) : null;
  for (const [i, W] of walls.entries()) {
    const depth = towerWall(out, W, i, deck, top, damage, color);
    if (kind !== 'broken') {
      crest(out, W, 0.15, W.length - 0.15, top, top, {
        pitch: round ? (detail > 1 ? 0.82 : 1.28) : detail > 1 ? 1.58 : 2.7,
        height: round ? 0.73 : 0.98,
        depth: depth * 0.69,
        irregular: false,
      });
    }
    if (detail > 1 && !round && W.length > 5.0) {
      for (const u of [0.27, W.length - 0.27]) {
        fbox(out, 'trim', W, u - 0.19, u + 0.19, grade + 0.8, top - 1.3, -0.075, 0.08, C.light);
      }
      if (kind !== 'inscription') {
        const u = W.length * 0.55;
        const slit = (a, h) => W.P(a, grade + h, 0.018);
        for (const lower of [height * 0.46, height * 0.77]) {
          const h = lower + 0.92;
          quad4(
            out,
            'stone',
            slit(u - 0.106, lower),
            slit(u + 0.106, lower),
            slit(u + 0.092, h),
            slit(u - 0.092, h),
            C.window,
          );
        }
      }
    }
  }
  if (kind === 'inscription') patternedBrick(out, wallFace(ring[1], ring[2]), grade);
}

function bridge(out, detail) {
  const { line, width, deck, foundation } = site.bridge;
  const W = wallFace(...line);
  const r = width * 0.5;
  const P = (t, d, h = 0) => W.P(t * W.length, mix(...deck, t) + h, d);
  for (const step of site.bridge.approaches) {
    const W = wallFace(...step.line);
    const f = (t, d) => W.P(t * W.length, step.deck[t], d);
    const b = (t, d) => W.P(t * W.length, step.base[t], d);
    quad4(out, 'deck', f(0, r), f(1, r), f(1, -r), f(0, -r), C.deck);
    quad4(out, 'stone', b(0, r), b(1, r), f(1, r), f(0, r), C.stone);
    quad4(out, 'stone', b(1, -r), b(0, -r), f(0, -r), f(1, -r), C.stone);
  }
  quad4(out, 'wood', P(0, r), P(1, r), P(1, -r), P(0, -r), C.wood);
  for (const sign of [-1, 1]) {
    const d = sign * r;
    const points = [P(0, d, -0.21), P(1, d, -0.21), P(1, d), P(0, d)];
    quad4(out, 'wood', ...(sign > 0 ? points : points.reverse()), C.wood);
    if (!detail) continue;
    beam(out, 'wood', P(0, d * 0.95, 0.86), P(1, d * 0.95, 0.86), 0.12, 0.11, C.wood);
    const sections = detail > 1 ? 8 : 4;
    for (let i = 0; i <= sections; i++) {
      beam(
        out,
        'wood',
        P(i / sections, d * 0.95, -0.11),
        P(i / sections, d * 0.95, 0.91),
        0.1,
        0.105,
        C.wood,
      );
    }
  }
  for (const t of [0.18, 0.78]) {
    const x = t * W.length;
    fbox(out, 'stone', W, x - 0.35, x + 0.35, foundation, mix(...deck, t) - 0.022, -r, r, C.stone);
  }
}

function ruins(out, detail) {
  if (!detail) return;
  const { lines, grade } = site.ruins;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const W = wallFace(line[i - 1], line[i]);
      if (distance(line[i - 1], line[i]) < 0.04) continue;
      fbox(
        out,
        'stone',
        W,
        0,
        W.length,
        grade - 0.38,
        grade + 0.31 + (i % 4) * 0.11,
        -0.36,
        0.36,
        C.old,
      );
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  for (const wall of site.walls) curtain(out, wall, detail);
  for (const part of site.towers) tower(out, mesh, part, detail);
  bridge(out, detail);
  ruins(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
