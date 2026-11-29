import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
};
const trim = rgb('dbceb5');
const base = rgb('b8ad97');
const stone = rgb('aaa596');
const glass = rgb('4b514e');
const wood = rgb('644b35');
const xz = ([x, , z]) => [x, z];

function shell(out, house, part) {
  const { grade } = house;
  const wall = rgb(house.plaster);
  const eave = grade + part.eave - 0.19;
  extrude(out, 'base', part.outline, house.foundation, grade + 0.29, base, { top: false });
  extrude(out, 'wall', part.outline, grade + 0.29, eave, wall, { top: false });
  const nativeOrder = outwardRing(part.outline)[0] === part.outline[0];
  for (const edge of part.walls) {
    for (let i = 0; i + 1 < edge.length; i++) {
      const [a, b] = nativeOrder ? [edge[i], edge[i + 1]] : [edge[i + 1], edge[i]];
      if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-4) continue;
      quad4(
        out,
        'wall',
        [a[0], eave, a[2]],
        [b[0], eave, b[2]],
        [b[0], grade + b[1], b[2]],
        [a[0], grade + a[1], a[2]],
        wall,
      );
    }
  }
  for (const face of part.faces) {
    const height = ([x, z]) => grade + face.find(([a, , b]) => x === a && z === b)[1];
    if (
      !out.addCap(
        'roof',
        surfaces.roof.graph,
        face.map(xz),
        [],
        height,
        [0, 1, 0],
        (p) => p,
        rgb(house.tile),
      )
    )
      throw new Error('Failed to cap a town hall roof plane');
  }
}

function streetFront(out, house, level) {
  const F = wallFace(...house.front),
    L = F.length,
    y = house.grade;
  const wall = rgb(house.plaster);
  const box = (s, a, b, h, j, d, e, color) => fbox(out, s, F, a, b, y + h, y + j, d, e, color);
  const window = (u, h, w, height, extras = {}) =>
    opening(out, F, u, y + h, w, height, {
      glass,
      frame: trim,
      frameWidth: level > 0 ? 0.16 : 0,
      frameDepth: 0.14,
      mullions: Number(level > 1),
      transoms: Number(level === 3),
      ...extras,
    });
  const door = (u, w, height, head = 'flat') =>
    window(u, 0.24, w, height, {
      head,
      glassSlot: 'wood',
      glass: wood,
      sill: false,
      mullions: 0,
      transoms: 0,
    });
  box('base', 0, L, 0.17, 0.41, -0.07, 0.085, base);
  box('trim', -0.05, L + 0.05, house.eave - 0.32, house.eave - 0.03, -0.07, 0.23, trim);
  box('trim', 0.04, L - 0.04, 4.06, 4.23, -0.031, 0.08, trim);
  if (house.number === 6) {
    for (const u of [0.18, 0.51, 0.83]) window(L * u, 5.24, 1.23, 2.09);
    for (const u of [0.54, 0.81]) window(L * u, 1.13, 1.07, 1.8);
    const entrance = L * 0.17;
    door(entrance, 1.31, 2.05);
    for (const x of [-0.78, 0.78])
      box('trim', entrance + x - 0.11, entrance + x + 0.11, 0.24, 2.43, -0.02, 0.29, stone);
    box('trim', entrance - 0.99, entrance + 0.99, 2.36, 2.54, -0.03, 0.32, stone);
    const P = (x, h, d = 0.26) => F.P(entrance + x, y + h, d);
    tri(out, 'trim', P(-0.98, 2.51), P(0.98, 2.51), P(0, 3.46), stone);
    tri(out, 'trim', P(-0.89, 2.55, 0.318), P(0.89, 2.55, 0.318), P(0, 3.37, 0.318), trim);
    if (level >= 2) {
      fan(
        out,
        'base',
        [
          [0, 2.71],
          [0.23, 2.87],
          [0.24, 3.07],
          [-0.24, 3.07],
          [-0.23, 2.87],
        ].map(([a, b]) => P(a, b, 0.329)),
        stone,
      );
      quad4(
        out,
        'trim',
        P(-0.04, 2.81, 0.334),
        P(0.04, 2.81, 0.334),
        P(0.04, 3.04, 0.334),
        P(-0.04, 3.04, 0.334),
        trim,
      );
    }
  } else if (house.number === 7) {
    for (const u of [0.13, 0.37, 0.64, 0.88]) window(L * u, 5.33, 1.08, 1.73);
    for (const u of [0.15, 0.36, 0.58]) window(L * u, 1.18, 0.89, 1.8);
    const center = L * 0.83;
    door(center, 2.62, 3.56, 'round');
    if (level > 0) {
      box('trim', 0.03, L - 0.03, 4.37, 4.49, -0.063, 0.13, trim);
      for (const u of [0.02, 0.24, 0.49, 0.76, 0.98])
        box('trim', L * u - 0.11, L * u + 0.11, 4.44, 8.23, -0.02, 0.1, trim);
      box('trim', center - 1.53, center + 1.53, 0.14, 0.29, 0, 0.34, stone);
      for (const u of [-0.93, -0.47, 0, 0.47, 0.93])
        box('base', center + u - 0.045, center + u + 0.045, 0.36, 2.64, 0.031, 0.104, stone);
      box('base', center - 1.27, center + 1.27, 1.33, 1.42, 0.03, 0.106, stone);
    }
  } else {
    for (const u of [0.17, 0.5, 0.83]) window(L * u, 5.38, 0.9, 1.86);
    for (const u of [0.17, 0.57, 0.83]) window(L * u, 7.64, 0.37, 0.29, { frameWidth: 0 });
    for (const u of [0.27, 0.74]) {
      door(L * u, 1.56, 2.65);
      window(L * u, 1.57, 1.23, 0.88, { frameWidth: 0, d: 0.061, transoms: 0, mullions: 0 });
    }
  }
  if (level === 0) return;
  const d = -house.depth * 0.49;
  const u = L * (house.number === 7 ? 0.79 : 0.37);
  const crest = house.eave + house.rise;
  box('wall', u - 0.44, u + 0.44, house.eave + 0.68, crest + 0.74, d - 0.33, d + 0.33, wall);
  box('trim', u - 0.53, u + 0.53, crest + 0.67, crest + 0.88, d - 0.41, d + 0.41, trim);
}

function rearOpenings(out, house, level) {
  if (level < 2) return;
  const ring = outwardRing(house.outline);
  const front = wallFace(...house.front);
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    const d = [p, ring[(i + 1) % ring.length]].map((q) =>
      q.reduce((s, x, j) => s + (x - front.origin[j]) * front.normal[j], 0),
    );
    if (Math.max(...d) > -house.depth + 0.25 || F.length < 5.6) continue;
    const count = Math.round(F.length / 5.8);
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) / count) * F.length;
      opening(out, F, u, house.grade + 3.67, 0.79, 1.18, {
        glass,
        frame: trim,
        frameWidth: 0.085,
        frameDepth: 0.12,
        sill: false,
      });
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  for (const house of site.houses) {
    for (const part of house.partitions) shell(out, house, part);
    streetFront(out, house, level);
    rearOpenings(out, house, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
