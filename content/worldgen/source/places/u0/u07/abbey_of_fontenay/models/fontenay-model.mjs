import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  spire,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  ground: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.52 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const { origin, axis, cross } = site;
const M = (a, b, t) => a + (b - a) * t;
const xy = (u, v) => [
  origin[0] + axis[0] * u + cross[0] * v,
  origin[1] + axis[1] * u + cross[1] * v,
];
const limestone = rgb('b5aa91'),
  pale = rgb('c2b799'),
  muted = rgb('aaa28b'),
  dark = rgb('554e43');
const tile = rgb('976d58'),
  weathered = rgb('8a6555'),
  brown = rgb('75604f'),
  grass = rgb('7a8755');

const rect = (u0, u1, v0, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((q) => xy(...q));

function gable(out, [u0, u1, v0, v1], eaves, rise, tint = tile, turned = false) {
  const u = (u0 + u1) / 2,
    v = (v0 + v1) / 2;
  const a = turned ? xy(u, v0) : xy(u0, v),
    b = turned ? xy(u, v1) : xy(u1, v);
  gableRoof(out, 'roof', a, b, turned ? u1 - u0 : v1 - v0, eaves, eaves + rise, tint, {
    endSlot: 'wall',
    endColor: limestone,
    overhang: 0.16,
  });
}

function masonryWall(out, f, width, bottom, top, d = 0, color = limestone) {
  quad4(
    out,
    'wall',
    f.P(0, bottom, d),
    f.P(width, bottom, d),
    f.P(width, top, d),
    f.P(0, top, d),
    color,
  );
}

function church(out, mesh, level) {
  const { ring, base, grade } = site.church;
  const aisleY = grade + 5.73,
    highY = grade + 12.1;
  const lower =
    level === 0
      ? [
          [0, -2.48],
          [45.5, -2.55],
          [45.5, -7.62],
          [62.33, -7.61],
          [62.32, 3.77],
          [67.72, 3.79],
          [67.73, 15.19],
          [61.65, 15.26],
          [61.64, 25.51],
          [54.21, 25.58],
          [54.18, 19.42],
          [0, 19.31],
        ].map((q) => xy(...q))
      : ring;
  extrude(mesh, 'wall', lower, base, aisleY, limestone, { top: false });
  const box = (bounds, y0, y1) =>
    extrude(mesh, 'wall', rect(...bounds), y0, y1, limestone, { top: false });
  const nave = [0.01, 50.7, 3.15, 14.94],
    tran = [45.54, 61.87, -7.63, 25.6],
    choir = [58.75, 67.78, 3.69, 15.22];
  box(nave, aisleY - 0.06, highY);
  box(tran, aisleY - 0.06, highY - 0.8);
  box(choir, aisleY - 0.06, highY - 1.42);
  gable(out, nave, highY, 6.0);
  gable(out, tran, highY - 0.8, 5.72, weathered, true);
  gable(out, choir, highY - 1.42, 4.54, weathered);
  for (const [vOuter, vInner, side] of [
    [-2.45, 3.18, -1],
    [19.41, 14.9, 1],
  ]) {
    const f = facade(xy(0, vInner), axis);
    const r = (u, v, y) => f.P(u, y, v - vInner);
    const points = [
      r(-0.12, vOuter, aisleY + 0.03),
      r(45.5, vOuter, aisleY + 0.03),
      r(45.5, vInner, aisleY + 2.65),
      r(-0.12, vInner, aisleY + 2.65),
    ];
    quad4(out, 'roof', ...(side === 1 ? points : points.reverse()), weathered);
    const end = wallFace(xy(0, vOuter), xy(0, vInner));
    const w = end.length;
    fbox(out, 'wall', end, 0, w, aisleY - 0.04, aisleY + 0.6, -0.1, 0.02, muted);
  }
  for (const low of [
    [54.17, 61.7, 15.22, 25.64],
    [45.62, 61.7, -7.5, -2.61],
  ]) {
    gable(out, low, aisleY + 0.07, 2.69, weathered);
  }
  const front = wallFace(xy(-0.03, 0), xy(-0.08, 16.96));
  const W = front.length;
  const portal = (x, y, w, height, head = 'round') =>
    opening(out, front, x, y, w, height, {
      head,
      glassSlot: height > 4 ? 'timber' : 'glass',
      glass: height > 4 ? brown : dark,
      frame: pale,
      d: 0.051,
      frameDepth: 0.16,
      frameWidth: level === 0 ? 0 : 0.19,
      sill: height <= 4,
    });
  portal(W * 0.519, grade - 0.13, 3.05, 5.2);
  if (level === 0) return;
  for (const u of [W * 0.361, W * 0.519, W * 0.67]) portal(u, grade + 6.24, 1.21, 2.74);
  portal(W * 0.519, grade + 9.54, 1.06, 2.14);
  fbox(
    out,
    'trim',
    front,
    W * 0.519 - 2.31,
    W * 0.519 + 2.31,
    grade - 0.22,
    grade + 0.06,
    0.07,
    1.28,
    limestone,
  );
  if (level >= 2) {
    for (const u of [W * 0.519 - 1.9, W * 0.519 + 1.9]) {
      fbox(out, 'trim', front, u - 0.15, u + 0.15, grade - 0.01, grade + 3.66, 0.12, 0.41, pale);
      fbox(out, 'trim', front, u - 0.29, u + 0.29, grade + 3.59, grade + 3.85, 0.1, 0.53, pale);
    }
  }
  for (const [v, reverse] of [
    [3.15, true],
    [14.94, false],
  ]) {
    const f = reverse ? wallFace(xy(45.45, v), xy(0.02, v)) : wallFace(xy(0.02, v), xy(45.45, v));
    for (let i = 0; i < 7; i++) {
      const u = 4.13 + i * 6.04;
      opening(out, f, u, aisleY + 3.36, 1.1, 2.38, {
        head: 'round',
        glass: dark,
        frame: pale,
        frameWidth: level > 1 ? 0.13 : 0,
      });
    }
  }
}

function archHead(out, f, mid, spring, half, cap, level) {
  const arch = roundArch(half, level === 3 ? 9 : level === 2 ? 6 : 4);
  const d = 0.48;
  for (let i = 0; i + 1 < arch.length; i++) {
    const [a, h] = arch[i],
      [b, k] = arch[i + 1];
    const A = mid + a,
      B = mid + b,
      y = spring + h,
      z = spring + k;
    quad4(out, 'wall', f.P(A, y), f.P(B, z), f.P(B, cap), f.P(A, cap), limestone);
    quad4(out, 'wall', f.P(B, z, -d), f.P(A, y, -d), f.P(A, cap, -d), f.P(B, cap, -d), muted);
    quad4(out, 'trim', f.P(B, z), f.P(A, y), f.P(A, y, -d), f.P(B, z, -d), pale);
  }
}

function cloister(out, mesh, level) {
  const height = site.cloisterBase;
  const court = outwardRing(site.court).reverse();
  const floorY = height - 0.042;
  extrude(mesh, 'ground', site.court, site.west.base, floorY, muted, {
    topSlot: 'grass',
    topColor: grass,
  });
  const roofY = height + 5.34,
    eave = height + 3.94;
  const outer = outwardRing(site.west.ring);
  for (const [i, a] of outer.entries()) {
    const f = wallFace(a, outer[(i + 1) % outer.length]);
    if (f.length >= 0.36) masonryWall(out, f, f.length, site.west.base, eave);
  }
  const fronts = court.map((a, i) => wallFace(a, court[(i + 1) % court.length]));
  const outside = court.map((a, i) => {
    const [x, z] = fronts[i].normal;
    const [u, v] = fronts[(i + fronts.length - 1) % fronts.length].normal;
    const factor = 4.89 / (1 + x * u + z * v);
    return [a[0] - factor * (x + u), a[1] - factor * (z + v)];
  });
  for (const [i, a] of court.entries()) {
    const j = (i + 1) % court.length,
      b = court[j],
      f = fronts[i],
      w = f.length;
    const A = outside[i],
      B = outside[j];
    quad4(
      out,
      'roof',
      [a[0], eave, a[1]],
      [b[0], eave, b[1]],
      [B[0], roofY, B[1]],
      [A[0], roofY, A[1]],
      tile,
    );
    quad4(
      out,
      'roof',
      [A[0], roofY - 0.16, A[1]],
      [B[0], roofY - 0.16, B[1]],
      [b[0], eave - 0.16, b[1]],
      [a[0], eave - 0.16, a[1]],
      weathered,
    );
    fbox(out, 'ground', f, 0, w, height - 0.27, height + 0.52, -0.64, 0.22, muted);
    if (level === 0) {
      masonryWall(out, f, w, height + 2.54, eave);
      for (let j = 0; j < 6; j++) {
        const x = (w * (j + 0.06)) / 6;
        quad4(
          out,
          'trim',
          f.P(x, height + 0.42),
          f.P(x + 0.48, height + 0.42),
          f.P(x + 0.48, eave),
          f.P(x, eave),
          pale,
        );
      }
      continue;
    }
    const pairs = 6,
      step = w / pairs;
    for (let j = 0; j < pairs; j++) {
      const u = j * step,
        first = u + 0.39,
        last = u + step - 0.16;
      fbox(out, 'wall', f, u, u + 0.34, height + 0.5, eave, -0.59, 0.025, limestone);
      const half = (last - first - 0.21) * 0.25;
      for (const mid of [first + half, last - half])
        archHead(out, f, mid, height + 2.36, half, eave - 0.11, level);
      const center = (first + last) / 2;
      const [x, , z] = f.P(center, 0, -0.19);
      tower(mesh, 'trim', [x, z], 0.142, level === 3 ? 9 : 6, height + 0.58, height + 2.34, pale);
      fbox(
        out,
        'trim',
        f,
        center - 0.21,
        center + 0.21,
        height + 2.29,
        height + 2.43,
        -0.43,
        0.06,
        pale,
      );
      const seam = first + half * 2;
      fbox(out, 'wall', f, seam, seam + 0.21, height + 2.42, eave, -0.47, 0, limestone);
    }
    fbox(out, 'trim', f, 0, w, eave - 0.14, eave + 0.08, -0.62, 0.09, pale);
  }

  const passageY = height + 5.21;
  for (const [body, turn, rise] of [
    [[44.8, 53.93, 19.53, 84.56], true, 4.13],
    [[-13.9, 40.6, 53.62, 56.57], false, 1.65],
    [[-0.45, 8.53, 26.45, 49.09], true, 3.46],
  ]) {
    extrude(mesh, 'wall', rect(...body), height - 0.25, passageY, limestone, { top: false });
    gable(out, body, passageY, rise, weathered, turn);
  }
  const center = [26.68, 36.36],
    tex = rgb('b9ad90');
  const edge = (a, b, c, d) => {
    const A = xy(a, c),
      B = xy(b, c),
      C = xy(b, d),
      D = xy(a, d);
    const p = ([x, z]) => [x, height + 0.02, z];
    quad4(out, 'ground', p(A), p(D), p(C), p(B), tex);
  };
  edge(13.76, 39.82, center[1] - 0.51, center[1] + 0.51);
  edge(center[0] - 0.51, center[0] + 0.51, 24.84, 36.22);
  edge(center[0] - 0.51, center[0] + 0.51, 36.51, 48.81);
}

function forge(out, mesh, level) {
  const { ring, base, grade, plan } = site.forge,
    y = grade + 7.83;
  extrude(mesh, 'wall', level === 0 ? rect(16.62, 72.24, 115.26, 130.28) : ring, base, y, muted, {
    top: false,
  });
  gable(out, [16.74, 72.18, 115.37, 130.21], y, 5.46, tile);
  if (level) {
    const walls = outwardRing(ring);
    for (const [i, a] of walls.entries()) {
      const f = wallFace(a, walls[(i + 1) % walls.length]);
      if (f.length < 5 || f.normal[0] * cross[0] + f.normal[1] * cross[1] < 0.92) continue;
      const count = Math.max(1, Math.round(f.length / 9));
      for (let j = 0; j < count; j++) {
        opening(out, f, (f.length * (j + 0.5)) / count, grade + 2.01, 1.18, 2.84, {
          head: 'round',
          glass: dark,
          frame: pale,
          frameWidth: level > 1 ? 0.18 : 0,
          d: 0.047,
        });
      }
    }
  }
  if (level < 2) return;
  for (const [u, v] of plan.filter(
    ([u, v], i) => i % 2 === 0 && u > 17 && u < 70 && (v < 115.0 || v > 130.5),
  )) {
    const inner = v < 120 ? v + 1.48 : v - 1.48;
    const q = rect(u - 0.44, u + 0.44, Math.min(v, inner), Math.max(v, inner));
    extrude(mesh, 'trim', q, base, y - 1.16, limestone);
  }
}

function otherBuildings(out, mesh, level) {
  for (const h of site.houses) {
    const { id, ring, grade, base, height, roofParts } = h,
      eaves = grade + height;
    extrude(mesh, 'wall', ring, base, eaves, id === 53177296 ? pale : limestone, {
      topSlot: 'roof',
      topColor: weathered,
    });
    for (const [u0, u1, v0, v1] of roofParts) {
      const turned = v1 - v0 > u1 - u0;
      gable(
        out,
        [u0, u1, v0, v1],
        eaves + 0.018,
        Math.min(4.1, Math.min(u1 - u0, v1 - v0) * 0.51),
        tile,
        turned,
      );
    }
    if (id === 53177299) {
      const center = xy(-28.94, 23.73),
        sides = level === 0 ? 8 : level === 1 ? 12 : 19;
      tower(mesh, 'wall', center, 3.91, sides, base, eaves + 2.52, limestone);
      spire(out, 'roof', center, 4.05, sides, eaves + 2.52, 2.15, weathered);
    }
    if (level === 0) continue;
    const walls = outwardRing(ring);
    for (const [i, a] of walls.entries()) {
      const f = wallFace(a, walls[(i + 1) % walls.length]);
      if (f.length < 4.4) continue;
      const bays = Math.max(1, Math.round(f.length / (level === 1 ? 9 : 6.3)));
      for (let j = 0; j < bays; j++) {
        const u = (f.length * (j + 0.5)) / bays;
        const door = j === 1 && i % 2 === 0;
        opening(
          out,
          f,
          u,
          grade + (door ? 0.14 : height * 0.41),
          door ? 1.41 : 1.15,
          door ? 2.44 : 1.51,
          {
            head: door ? 'round' : 'flat',
            glassSlot: door ? 'timber' : 'glass',
            glass: door ? brown : dark,
            frame: pale,
            frameWidth: level > 1 ? 0.13 : 0,
            sill: false,
            d: 0.053,
          },
        );
      }
      if (level >= 2)
        beam(
          out,
          'trim',
          f.P(0.05, eaves - 0.42, 0.11),
          f.P(f.length - 0.05, eaves - 0.42, 0.11),
          0.13,
          0.2,
          pale,
        );
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  church(out, mesh, level);
  cloister(out, mesh, level);
  forge(out, mesh, level);
  otherBuildings(out, mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
