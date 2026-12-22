import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../shrine-plan.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  footing: { slot: 'foundation', graph: 'stone', roughness: 0.95 },
  timber: { slot: 'wall', graph: 'wood_vertical', roughness: 0.9 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  ornament: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.78 },
};
const red = rgb('8f4235'),
  lacquer = rgb('a24a36'),
  dark = rgb('453d37'),
  soot = rgb('333739'),
  ivory = rgb('b4a995'),
  gold = rgb('bc995d'),
  olive = rgb('67736a'),
  cyan = rgb('687977'),
  moss = rgb('69665e'),
  granite = rgb('8d8c83'),
  zinc = rgb('a5b0b3'),
  darkTile = rgb('747f83'),
  bark = rgb('6f6354'),
  frontage = rgb('78635a');
const { across, front } = site;
const P = (x, y, z) => [across[0] * x + front[0] * z, y, across[1] * x + front[1] * z];
const F = { P };
const box = (out, slot, [u, y, v], [U, Y, V], tint) => fbox(out, slot, F, u, U, y, Y, v, V, tint);
const cuboid = (out, slot, u, U, y, Y, v, V, tint) => fbox(out, slot, F, u, U, y, Y, v, V, tint);
const line = (out, slot, a, b, w, h, tint) => beam(out, slot, P(...a), P(...b), w, h, tint);
const main = { u: -15.06, U: 14.21, v: -2.74, V: 11.39, floor: 2.83, eave: 7.48, ridge: 12.27 };
const altar = { u: -4.59, U: 6.72, v: -18.72, V: -8.83, floor: 8.2, eave: 12.01, ridge: 15.91 };

function roofFace(out, slot, a, b, c, d, tint) {
  const triangle = (p, q, r) => {
    const n = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
    if (Math.abs(n) > 0.000001) tri(out, slot, p, ...(n > 0 ? [q, r] : [r, q]), tint);
  };
  triangle(a, b, c);
  triangle(a, c, d);
}

function irimoya(out, part, material, tint, detail) {
  const { u, U, v, V, eave, ridge } = part;
  const center = (u + U) / 2,
    half = (U - u) / 2,
    middle = (v + V) / 2,
    span = (V - v) / 2,
    rise = ridge - eave;
  const hip = Math.min(half * 0.51, span * 0.77);
  const ribbon = detail <= 1 ? [0, 0.2, 0.44, 0.72, 1] : [0, 0.11, 0.24, 0.44, 0.63, 0.82, 1];
  const ends = detail === 0 ? [-1, -0.73, 0.73, 1] : [-1, -0.84, -0.62, 0, 0.62, 0.84, 1];
  const point = (t, h, side, inset = 0) => {
    const x = center + t * (half - hip * Math.min(h / 0.44, 1));
    const y =
      eave + rise * (0.57 * h + 0.43 * h * h) + 0.69 * Math.pow(Math.abs(t), 6) * (1 - h) - inset;
    return P(x, y, middle + span * (1 - h) * side);
  };

  for (const side of [-1, 1]) {
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1],
        b = ends[i];
      for (let j = 1; j < ribbon.length; j++) {
        const l = ribbon[j - 1],
          h = ribbon[j];
        roofFace(
          out,
          material,
          point(a, l, side),
          point(b, l, side),
          point(b, h, side),
          point(a, h, side),
          tint,
        );
      }
      const corners = [
        point(a, 0, side, 0.28),
        point(b, 0, side, 0.28),
        point(b, 0, side),
        point(a, 0, side),
      ];
      quad4(out, 'timber', ...(side > 0 ? corners : corners.toReversed()), soot);
    }
    if (detail < 2 || material !== 'zinc') continue;
    const seams = Math.min(detail === 3 ? 75 : 36, Math.round((U - u) / 0.34));
    for (let i = 1; i < seams; i++) {
      const t = (2 * i) / seams - 1;
      const points = ribbon.map((h) => point(t, h, side, -0.017));
      beamPath(out, material, points, 0.026, 0.035, tint);
      if (detail === 3 && i % 2 === 0) {
        const at = point(t, 0, side, 0.11);
        const foot = [at[0] - side * front[0] * 0.6, at[1] - 0.21, at[2] - side * front[1] * 0.6];
        beam(out, 'timber', foot, at, 0.07, 0.14, red);
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 1; i < ribbon.length; i++) {
      const a = ribbon[i - 1],
        b = ribbon[i];
      const strips = [point(side, a, -1), point(side, a, 1), point(side, b, 1), point(side, b, -1)];
      if (a < 0.44) roofFace(out, material, ...strips, tint);
      else {
        const [p, q, r, s] = strips;
        if (b === 1) tri(out, 'timber', p, ...(side < 0 ? [q, r] : [r, q]), red);
        else quad4(out, 'timber', ...(side < 0 ? strips : [p, s, r, q]), red);
      }
    }
    if (detail > 0) {
      const edge = point(side, 1, 1);
      beam(
        out,
        'tile',
        edge,
        [edge[0] + side * across[0] * 0.32, edge[1] + 0.45, edge[2] + side * across[1] * 0.32],
        0.24,
        0.22,
        darkTile,
      );
      const eaveEnds = [point(side, 0, -1), point(side, 0, 1)];
      beam(out, 'timber', ...eaveEnds.map(([x, y, z]) => [x, y - 0.1, z]), 0.18, 0.31, soot);
      const x = side < 0 ? u + 0.53 : U - 0.53;
      cuboid(out, 'timber', x - 0.12, x + 0.12, eave - 0.05, eave + 0.69, v + 0.48, V - 0.51, red);
    }
  }
  line(
    out,
    'tile',
    [center - half + hip, ridge + 0.05, middle],
    [center + half - hip, ridge + 0.05, middle],
    0.33,
    0.25,
    soot,
  );
}

function kara(out, center, width, depth, edge, lift, detail, tint, apron) {
  const count = [8, 12, 20, 32][detail];
  const y = (t) =>
    edge +
    lift * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * t), 2) -
    0.17 * Math.pow(Math.sin(Math.PI * t), 2) +
    0.25 * Math.pow(Math.abs(t), 6);
  const point = (t, z, h = 0) => P(center + width * t, y(t) + h, z);
  for (let i = 0; i < count; i++) {
    const a = (i * 2) / count - 1,
      b = ((i + 1) * 2) / count - 1;
    const A = point(a, depth),
      B = point(b, depth);
    const C = point(b, depth - 3.35, 1.27),
      D = point(a, depth - 3.35, 1.27);
    roofFace(out, 'tile', A, B, C, D, tint);
    quad4(
      out,
      'timber',
      point(a, depth + 0.035, -0.29),
      point(b, depth + 0.035, -0.29),
      B,
      A,
      soot,
    );
    quad4(
      out,
      'timber',
      point(a, depth - 0.09, -0.64),
      point(b, depth - 0.09, -0.64),
      point(b, depth - 0.09, -0.3),
      point(a, depth - 0.09, -0.3),
      lacquer,
    );
    if (apron !== undefined) {
      const plane = depth - 0.42;
      quad4(
        out,
        'timber',
        P(center + width * a, apron, plane),
        P(center + width * b, apron, plane),
        point(b, plane, -0.61),
        point(a, plane, -0.61),
        red,
      );
    }
    if (detail >= 2) {
      beam(
        out,
        'tile',
        point(a, depth, -0.007),
        point(a, depth - 3.35, 1.278),
        0.042,
        0.053,
        darkTile,
      );
      beam(
        out,
        'ornament',
        point(a, depth + 0.039, -0.46),
        point(b, depth + 0.039, -0.46),
        0.027,
        0.034,
        olive,
      );
    }
  }
  if (detail > 0) {
    const marker = P(center, y(0) + 0.16, depth - 0.24);
    sphere(out, 'ornament', marker, [0.24, 0.28, 0.13], cyan, detail === 3 ? 16 : 8, 6);
  }
}

function principal(out, detail) {
  const { u, U, v, V, floor } = main;
  // The steps and banded foundation are within the historic apron. Ground remains native.
  for (let i = 0; i < 3; i++) {
    const y = 0.63 + i * 0.21;
    cuboid(
      out,
      'granite',
      u + 1.2,
      U - 0.9,
      -0.7,
      y,
      v,
      V + 2.38 - i * 0.43,
      i === 0 ? moss : granite,
    );
  }
  cuboid(out, 'footing', u + 0.76, U - 0.85, 0.38, 2.29, v + 0.75, V - 0.65, moss);
  cuboid(out, 'timber', u + 1.12, U - 0.88, 2.27, floor, v + 0.78, V - 0.78, dark);
  const risers = detail === 0 ? 3 : 9;
  for (let i = 0; i < risers; i++) {
    const y = 1.02 + ((floor - 1.02) * (i + 1)) / risers;
    const landing = 13.47 - (i * 3.096) / risers;
    const width = 3.35;
    cuboid(
      out,
      i < 4 ? 'granite' : 'timber',
      -0.8 - width,
      -0.8 + width,
      1.0,
      y,
      9.96,
      landing,
      i < 4 ? granite : frontage,
    );
  }
  cuboid(out, 'timber', u + 1.46, -4.0, floor, main.eave, v + 0.88, V - 1.02, red);
  cuboid(out, 'timber', 2.75, U - 1.26, floor, main.eave, v + 0.88, V - 1.02, red);
  cuboid(out, 'timber', -4.0, 2.75, floor, main.eave, v + 0.88, 3.65, dark);
  cuboid(out, 'timber', -4.07, 2.79, 6.59, main.eave, v + 0.88, V - 0.8, red);
  for (const x of [-12.86, -8.94, -4.3, 2.57, 6.89, 11.8]) {
    const y = main.eave + 0.03;
    if (detail > 0) cuboid(out, 'timber', x - 0.21, x + 0.21, floor, y, -1.93, -1.48, lacquer);
    cuboid(out, 'timber', x - 0.205, x + 0.205, floor, y, 9.93, 10.43, lacquer);
    cuboid(out, 'granite', x - 0.36, x + 0.36, 2.43, 2.9, 9.82, 10.53, granite);
  }
  for (const x of [-4.04, 2.42]) {
    cuboid(out, 'granite', x - 0.38, x + 0.38, 0.49, 1.42, 12.41, 13.19, moss);
    cuboid(out, 'timber', x - 0.25, x + 0.25, 1.4, 6.46, 12.54, 13.05, olive);
    for (let i = 0; i < 3; i++) {
      const n = i * 0.16,
        y = 5.89 + i * 0.25;
      cuboid(
        out,
        'timber',
        x - 0.39 - n,
        x + 0.39 + n,
        y,
        y + 0.22,
        12.38 - n,
        13.19 + n,
        i === 1 ? ivory : red,
      );
    }
  }
  cuboid(out, 'timber', -4.51, 2.87, 5.9, 6.29, 12.47, 13.09, red);
  cuboid(out, 'ornament', -4.44, 2.79, 6.29, 6.49, 12.56, 13.12, ivory);
  cuboid(out, 'timber', -4.58, 2.94, 6.49, 6.73, 12.45, 13.13, red);
  irimoya(out, main, 'zinc', zinc, detail);
  const crest = P(-0.8, 10.09, 9.88);
  const left = P(-6.74, 7.3, 10.59),
    right = P(5.14, 7.3, 10.59);
  tri(out, 'timber', left, right, crest, red);
  roofFace(out, 'zinc', left, crest, P(-0.8, 10.98, 6.52), P(-6.2, 8.54, 6.42), zinc);
  roofFace(out, 'zinc', crest, right, P(4.64, 8.54, 6.42), P(-0.8, 10.98, 6.52), zinc);
  beam(out, 'tile', left, crest, 0.16, 0.18, soot);
  beam(out, 'tile', crest, right, 0.16, 0.18, soot);
  kara(out, -0.8, 6.21, 13.71, 7.09, 1.45, detail, zinc, 6.3);

  if (detail === 0) return;
  for (const [l, r] of [
    [-12.5, -9.3],
    [-8.65, -4.65],
    [2.95, 6.41],
    [7.25, 11.52],
  ]) {
    cuboid(out, 'timber', l, r, 3.26, 6.18, 10.41, 10.48, dark);
    cuboid(out, 'timber', l - 0.08, r + 0.08, 4.75, 4.9, 10.47, 10.58, lacquer);
    for (let x = l + 0.2; x < r - 0.14; x += detail >= 2 ? 0.32 : 0.7) {
      cuboid(out, 'timber', x, x + 0.058, 3.28, 6.17, 10.46, 10.56, frontage);
    }
    if (detail >= 2)
      for (let y = 3.63; y < 6.11; y += 0.37)
        cuboid(out, 'timber', l, r, y, y + 0.058, 10.47, 10.57, frontage);
  }
  const rope = Array.from({ length: 9 }, (_, i) => {
    const t = i / 4 - 1;
    return P(-0.8 + 3.07 * t, 5.86 - 0.17 * (1 - t * t), 13.08);
  });
  beamPath(out, 'ornament', rope, 0.13, 0.14, gold);
  for (let i = 0; i < 7; i++) {
    const u = -3.36 + i * 0.86;
    line(
      out,
      'ornament',
      [u, 5.79, 13.12],
      [u - 0.035, 5.08 + (i % 3) * 0.045, 13.15],
      0.15,
      0.13,
      gold,
    );
    if (detail >= 2 && i < 6) {
      const fold = [
        P(u + 0.41, 5.7, 13.21),
        P(u + 0.55, 5.54, 13.22),
        P(u + 0.4, 5.39, 13.22),
        P(u + 0.56, 5.24, 13.24),
        P(u + 0.43, 5.07, 13.24),
      ];
      beamPath(out, 'ornament', fold, 0.11, 0.035, ivory);
    }
  }
  if (detail < 2) return;
  // Small geometric pale scrolls suggest the carved friezes and leave the portico open.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 13; i++) {
      const x = -4.25 + i * 0.57;
      const shape = Array.from({ length: detail === 3 ? 9 : 6 }, (_, k) => {
        const t = k * (detail === 3 ? 0.62 : 0.91),
          r = 0.16 * (1 - k / 11);
        return P(x + r * Math.cos(t), 6.4 + j * 0.32 + r * Math.sin(t), 13.31 + j * 0.02);
      });
      beamPath(out, 'ornament', shape, 0.064, 0.061, i % 3 === 0 ? gold : ivory);
    }
  const bird = P(-0.8, 7.57, 13.36);
  sphere(out, 'ornament', bird, [0.135, 0.18, 0.064], gold, detail === 3 ? 12 : 7, 5);
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const inside = -0.8 + side * (0.17 + i * 0.092);
      line(
        out,
        'ornament',
        [inside, 7.48 + i * 0.019, 13.36],
        [-0.8 + side * (0.36 + i * 0.113), 7.65 + i * 0.029, 13.39],
        0.056,
        0.04,
        i % 3 ? ivory : gold,
      );
    }
}

function inner(out, detail) {
  const { u, U, v, V, floor } = altar;
  // The sanctuary and its small attached enclosure stand on the uphill platform.
  box(out, 'footing', [u + 0.4, 4.5, v + 0.4], [U - 0.32, floor, V - 0.25], moss);
  box(out, 'timber', [u + 0.55, floor, v + 0.6], [U - 0.55, altar.eave, V - 0.63], lacquer);
  cuboid(out, 'timber', -2.64, 4.94, 7.3, 10.91, -21.0, -18.49, red);
  irimoya(
    out,
    { u: -2.7, U: 5.01, v: -21.05, V: -18.43, eave: 10.53, ridge: 12.01 },
    'bark',
    bark,
    detail,
  );
  irimoya(out, altar, 'bark', bark, detail);
  if (detail > 0) kara(out, 1.02, 3.5, V + 0.04, 11.74, 1.01, detail, darkTile);
  cuboid(out, 'footing', -2.84, 5.11, 2.6, 6.86, -9.54, -1.69, moss);
  cuboid(out, 'timber', -2.7, 4.96, 6.86, 10.17, -9.02, -2.57, red);
  // Compact covered joins run beneath the adjacent roofs.
  for (const [a, b, y, Y] of [
    [-9.55, -8.89, 9.82, 10.06],
    [-2.67, -1.69, 8.13, 8.37],
  ]) {
    cuboid(out, 'timber', -2.69, 4.94, 6.85, y, a, b, red);
    cuboid(out, 'bark', -2.75, 5.01, y, Y, a - 0.05, b + 0.05, bark);
  }
  irimoya(
    out,
    { u: -2.88, U: 5.17, v: -9.14, V: -2.38, eave: 10.01, ridge: 12.15 },
    'bark',
    bark,
    detail,
  );
  for (const x of [-3.68, -1.5, 1.1, 3.74, 5.82]) {
    cuboid(out, 'timber', x - 0.19, x + 0.19, floor, 12.06, V - 0.78, V + 0.02, dark);
    cuboid(out, 'ornament', x - 0.24, x + 0.24, 11.32, 11.54, V - 0.75, V + 0.14, gold);
    if (detail >= 2) {
      for (const y of [9.49, 10.35, 11.02]) {
        cuboid(out, 'timber', x - 0.22, x + 0.22, y, y + 0.17, V - 0.09, V + 0.16, red);
        cuboid(
          out,
          'ornament',
          x - 0.19,
          x + 0.19,
          y + 0.078,
          y + 0.124,
          V + 0.161,
          V + 0.204,
          olive,
        );
      }
    }
  }
  if (detail < 2) return;
  for (const side of [u + 0.48, U - 0.48]) {
    cuboid(out, 'timber', side - 0.05, side + 0.05, 9.62, 9.79, v + 0.53, V - 0.5, dark);
    for (let z = v + 0.7; z < V - 0.7; z += 0.53) {
      cuboid(out, 'timber', side - 0.055, side + 0.055, floor + 0.12, 9.66, z, z + 0.105, lacquer);
      cuboid(out, 'ornament', side - 0.1, side + 0.1, 9.66, 9.76, z - 0.015, z + 0.12, olive);
    }
  }
}

function build(out, detail) {
  principal(out, detail);
  inner(out, detail);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
