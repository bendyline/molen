/** The converted hall, seven north-light volumes, and retained public viaduct. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  gray: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.86, metallic: 0 },
  lime: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#849c99', roughness: 0.28, metallic: 0.14 },
  dark: { slot: 'window', localRef: 'palette:#586462', roughness: 0.55, metallic: 0.08 },
};

const old = rgb('c9c0b3');
const chalk = rgb('ece9e1');
const infill = rgb('cfccc3');
const roof = rgb('d8d7ce');
const glazing = rgb('617372');
const steel = rgb('838b86');
const brick = rgb('b69f87');
const sill = 0.09;
const upperEntry = 7.23;
const eaves = 15.05;
const top = 19.84;
const canopyOutline = [
  [-8.6, 11.4],
  [7.0, 11.4],
  [7.5, 15.9],
  [14.0, 15.9],
  [16.1, 17.8],
  [17.1, 19.6],
  [17.0, 21.6],
  [15.8, 24.1],
  [13.3, 26.3],
  [10.8, 27.2],
  [-8.6, 27.2],
];
const monitors = [
  [-39.2, -31.0],
  [-31.05, -23.2],
  [-23.17, -15.4],
  [14.05, 21.6],
  [21.67, 29.2],
  [29.29, 37.09],
  [37.12, 44.95],
];
const bayEdges = [-49.3, -41.1, -33.0, -24.8, -16.9, -8.7, 8.9, 16.9, 24.9, 33.0, 41.2, 49.4];

function quad(out, slot, [a, b, c, d], color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function horizontal(out, slot, outline, level, color) {
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices
      .slice(i, i + 3)
      .map((index) => [outline[index][0], level, outline[index][1]]);
    if (normalFor(a, b, c)[1] > 0) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

function windowWall(out, x0, x1, z, bottom, head, detail, side = 1) {
  const points = [
    [x0, bottom, z],
    [x1, bottom, z],
    [x1, head, z],
    [x0, head, z],
  ];
  quad(out, 'glass', side === 1 ? points : points.toReversed(), glazing);
  if (detail === 'skyline') return;
  const count = Math.ceil((x1 - x0) / (detail === 'district' ? 3.2 : 1.45));
  for (let pane = 1; pane < count; pane++) {
    const x = x0 + ((x1 - x0) * pane) / count;
    const ahead = z + side * 0.045;
    beam(out, 'trim', [x, bottom, ahead], [x, head, ahead], 0.08, 0.1, steel);
  }
  if (detail === 'master') {
    const transom = bottom + (head - bottom) * 0.65;
    const ahead = z + side * 0.06;
    beam(out, 'trim', [x0, transom, ahead], [x1, transom, ahead], 0.075, 0.09, steel);
  }
}

function porthole(out, x, z, side, detail) {
  const segments = detail === 'district' ? 10 : 22;
  const center = [x, 3.03, z];
  const circle = (a, r) => [x + r * Math.cos(a), 3.03 + r * Math.sin(a), z];
  for (let i = 0; i < segments; i++) {
    const a = (side * i * 2 * Math.PI) / segments,
      b = (side * (i + 1) * 2 * Math.PI) / segments;
    const p = circle(a, 2.05),
      q = circle(b, 2.05);
    const r = circle(a, 2.35),
      s = circle(b, 2.35);
    tri(out, 'dark', center, p, q, glazing);
    quad(out, 'lime', [p, r, s, q], chalk);
  }
  if (detail === 'master') {
    const at = z + side * 0.035;
    beam(out, 'trim', [x - 2.02, 3.03, at], [x + 2.02, 3.03, at], 0.08, 0.09, steel);
    beam(out, 'trim', [x, 1.01, at], [x, 5.04, at], 0.08, 0.09, steel);
  }
}

function lightPocket(out, x0, x1, side, detail) {
  const profile = [
    [8.0, 12.54],
    [9.0, 13.86],
    [10.8, 14.93],
    [13.1, 15.59],
    [15.4, 15.69],
  ];
  const points = detail === 'skyline' ? [profile[0], profile[2], profile[4]] : profile;
  for (let i = 1; i < points.length; i++) {
    const [y, z] = points[i - 1],
      [hi, far] = points[i];
    const face = [
      [x0, y, side * z],
      [x1, y, side * z],
      [x1, hi, side * far],
      [x0, hi, side * far],
    ];
    quad(out, 'lime', side === 1 ? face : face.toReversed(), chalk);
  }
  const mouth = [
    [x0, 15.4, side * 15.69],
    [x1, 15.4, side * 15.69],
    [x1, 14.9, side * 9.06],
    [x0, 14.9, side * 9.06],
  ];
  quad(out, 'roof', side === 1 ? mouth : mouth.toReversed(), roof);
  if (detail === 'skyline') return;
  for (const [x, sign] of [
    [x0, -1],
    [x1, 1],
  ]) {
    for (let i = 1; i < points.length; i++) {
      const [y, z] = points[i - 1],
        [hi, far] = points[i];
      const edge = [
        [x, y, side * 11.95],
        [x, y, side * z],
        [x, hi, side * far],
        [x, hi, side * 11.95],
      ];
      quad(out, 'lime', side * sign === 1 ? edge : edge.toReversed(), chalk);
    }
  }
}

function openEnd(out, side, wallX, outerX, detail) {
  // Two deep openings, one over the other, in a thick end wall. The glass stands at the back.
  const [z0, z1] = [-6.5, 4.2];
  const x0 = Math.min(wallX, outerX),
    x1 = Math.max(wallX, outerX);
  abox(out, 'lime', [x0, sill, z1], [x1, 14.96, 12.55], chalk);
  abox(out, 'lime', [x0, sill, -12.55], [x1, 14.96, z0], chalk);
  abox(out, 'lime', [x0, 5.4, z0], [x1, 8.0, z1], chalk);
  abox(out, 'lime', [x0, 12.2, z0], [x1, 14.96, z1], chalk);
  for (const [low, high] of [
    [sill, 5.4],
    [8.0, 12.2],
  ]) {
    const x = wallX + side * 0.04;
    const panes = [
      [x, low, z1],
      [x, low, z0],
      [x, high, z0],
      [x, high, z1],
    ];
    quad(out, 'glass', side === 1 ? panes : panes.toReversed(), glazing);
    if (detail === 'skyline') continue;
    const count = detail === 'district' ? 3 : 6;
    for (let i = 1; i < count; i++) {
      const z = z0 + ((z1 - z0) * i) / count;
      const ahead = x + side * 0.05;
      beam(out, 'trim', [ahead, low, z], [ahead, high, z], 0.085, 0.1, steel);
    }
  }
}

function hall(out, detail) {
  // The hall runs further past the last light pocket at its northwest end.
  const [southeast, northwest] = [-52.9, 61];
  const reveal = 1.7;
  abox(out, 'base', [southeast - 0.15, -0.62, -13.1], [northwest + 0.15, sill, 13.1], old);
  abox(
    out,
    'lime',
    [southeast + reveal, sill, -12.55],
    [northwest - reveal, 14.96, 12.55],
    chalk,
  );
  abox(
    out,
    'roof',
    [southeast - 0.08, 14.96, -12.7],
    [northwest + 0.08, eaves + 0.05, 12.7],
    roof,
  );
  openEnd(out, -1, southeast + reveal, southeast, detail);
  openEnd(out, 1, northwest - reveal, northwest, detail);
  for (const side of [-1, 1]) {
    const lobby = (x) => side === 1 && x > -9 && x < 8;
    if (detail !== 'skyline')
      for (const x of bayEdges)
        if (!lobby(x))
          abox(
            out,
            'lime',
            [x - 0.48, sill, side === 1 ? 12.5 : -13.05],
            [x + 0.48, 14.9, side === 1 ? 13.05 : -12.5],
            chalk,
          );
    let bay = 0;
    for (let i = 1; i < bayEdges.length; i++) {
      const [x0, x1] = [bayEdges[i - 1], bayEdges[i]];
      if (x1 - x0 > 10) continue;
      lightPocket(out, x0 + 0.45, x1 - 0.55, side, detail);
      // Glass doors and round windows take turns along each half, glass at both ends.
      const round = bay++ % 5 % 2 === 1;
      if (!round) windowWall(out, x0 + 0.5, x1 - 0.5, side * 12.6, 0.16, 6.1, detail, side);
      else if (detail !== 'skyline') {
        const z = side * 12.59;
        const panel = [
          [x0 + 0.48, sill, z],
          [x1 - 0.48, sill, z],
          [x1 - 0.48, 6.6, z],
          [x0 + 0.48, 6.6, z],
        ];
        quad(out, 'lime', side === 1 ? panel : panel.toReversed(), infill);
        porthole(out, (x0 + x1) / 2, side * 12.64, side, detail);
      }
    }
  }
}

function lobbyClerestory(out, detail) {
  const segments = detail === 'skyline' ? 10 : 24;
  const ring = Array.from({ length: segments }, (_, i) => {
    const angle = (i * 2 * Math.PI) / segments;
    return [6.2 * Math.cos(angle), 1.6 + 8.0 * Math.sin(angle)];
  });
  for (let i = 0; i < segments; i++) {
    const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % segments];
    quad(out, 'glass', [[x0, 15.02, z0], [x0, 17.08, z0], [x1, 17.08, z1], [x1, 15.02, z1]], glazing);
    quad(out, 'lime', [[x0, 17.08, z0], [x0, 17.62, z0], [x1, 17.62, z1], [x1, 17.08, z1]], chalk);
  }
  horizontal(out, 'roof', ring, 17.62, roof);
}

function roofLights(out, detail) {
  for (const [a, b] of monitors) {
    const crest = a + (b - a) * 0.77;
    const lowLeft = [a, eaves, -6.2],
      lowRight = [a, eaves, 6.2];
    const highLeft = [crest, top, -4.5],
      highRight = [crest, top, 4.5];
    const endLeft = [b, top, -4.5],
      endRight = [b, top, 4.5];
    const baseLeft = [b, eaves, -6.2],
      baseRight = [b, eaves, 6.2];
    quad(out, 'roof', [lowLeft, lowRight, highRight, highLeft], chalk);
    quad(out, 'roof', [highLeft, highRight, endRight, endLeft], chalk);
    quad(out, 'lime', [lowLeft, highLeft, endLeft, baseLeft], chalk);
    quad(out, 'lime', [baseRight, endRight, highRight, lowRight], chalk);
    quad(out, 'glass', [baseLeft, endLeft, endRight, baseRight], glazing);
    if (detail === 'skyline') continue;
    const count = detail === 'master' ? 7 : 3;
    for (let i = 1; i < count; i++) {
      const f = i / count;
      beam(
        out,
        'trim',
        [b + 0.05, eaves, -6.2 + 12.4 * f],
        [b + 0.05, top, -4.5 + 9 * f],
        0.085,
        0.12,
        steel,
      );
    }
  }
}

function entry(out, detail) {
  const cap = 12.78;
  horizontal(out, 'roof', canopyOutline, cap, roof);
  for (let i = 1; i < canopyOutline.length - 1; i++) {
    const [a, b] = [canopyOutline[i], canopyOutline[i + 1]];
    if (i === canopyOutline.length - 2) continue;
    const wall = [
      [a[0], -0.5, a[1]],
      [a[0], cap, a[1]],
      [b[0], cap, b[1]],
      [b[0], -0.5, b[1]],
    ];
    quad(out, 'lime', wall, chalk);
  }
  // The window bands of the front end below a deep concrete lintel.
  const lintel = 11.3;
  abox(out, 'lime', [-9.2, sill, 12.5], [-8.55, cap - 0.05, 27.3], chalk);
  abox(out, 'lime', [-8.55, lintel, 26.9], [10.82, cap - 0.05, 27.37], chalk);
  abox(out, 'base', [-9.15, -0.32, 11.6], [10.78, sill, 27.42], old);
  abox(out, 'base', [-8.5, upperEntry - 0.44, 11.6], [10.74, upperEntry, 27.41], old);
  windowWall(out, -8.5, 10.72, 27.22, sill, 6.79, detail);
  windowWall(out, -8.5, 10.72, 27.22, upperEntry, lintel, detail);
  if (detail === 'master') {
    for (const y of [sill, upperEntry]) {
      for (const x of [-2.1, 1.82]) {
        beam(out, 'trim', [x, y, 27.29], [x, y + 3.35, 27.29], 0.15, 0.16, steel);
        beam(
          out,
          'trim',
          [x + 0.32, y + 1.09, 27.3],
          [x + 0.32, y + 1.44, 27.3],
          0.065,
          0.075,
          steel,
        );
      }
    }
  }
}

function accessViaduct(out, detail) {
  const axis = [
    [-1.42, upperEntry, 27.41],
    [-1.7, 6.74, 37.5],
    [-2.14, 5.91, 53.4],
    [-2.58, 4.93, 69.3],
    [-3.13, 3.93, 89.7],
  ];
  const width = 5.84;
  const walk = (p, side) => [p[0] + side * width, p[1], p[2]];
  const bottom = ([x, y, z]) => [x, y - 0.55, z];
  for (let i = 1; i < axis.length; i++) {
    const a = axis[i - 1],
      b = axis[i];
    const al = walk(a, -1),
      ar = walk(a, 1),
      bl = walk(b, -1),
      br = walk(b, 1);
    quad(out, 'base', [al, bl, br, ar], brick);
    quad(out, 'gray', [bottom(al), al, bl, bottom(bl)], old);
    quad(out, 'gray', [bottom(br), br, ar, bottom(ar)], old);
    quad(out, 'gray', [bottom(ar), bottom(br), bottom(bl), bottom(al)], old);
    const guard = (p, side, lift) => [p[0] + side * (width - 0.13), p[1] + lift, p[2]];
    for (const side of [-1, 1]) {
      beam(out, 'lime', guard(a, side, 0.16), guard(b, side, 0.16), 0.61, 0.34, chalk);
      if (detail === 'skyline') continue;
      beam(out, 'trim', guard(a, side, 0.92), guard(b, side, 0.92), 0.1, 0.095, steel);
      const posts = detail === 'district' ? 2 : 5;
      for (let j = 0; j < posts; j++) {
        const t = (j + 0.35) / posts;
        const p = a.map((v, index) => v + (b[index] - v) * t);
        beam(out, 'trim', guard(p, side, 0.44), guard(p, side, 0.91), 0.079, 0.071, steel);
      }
    }
    if (i < axis.length - 1) {
      for (const side of [-1, 1]) {
        const x = b[0] + side * 3.4;
        abox(
          out,
          'gray',
          [x - 0.64, -0.48, b[2] - 0.81],
          [x + 0.64, b[1] - 0.53, b[2] + 0.81],
          old,
        );
      }
      abox(
        out,
        'gray',
        [b[0] - 4.74, b[1] - 0.91, b[2] - 0.58],
        [b[0] + 4.74, b[1] - 0.51, b[2] + 0.58],
        old,
      );
    }
  }
  const end = axis.at(-1);
  const shoulder = [-2.93, 4.31, 82.1];
  for (const side of [-1, 1]) {
    const a = walk(shoulder, side), b = walk(end, side);
    beam(out, 'lime', [a[0], a[1] + 0.41, a[2]], [b[0], b[1] + 0.41, b[2]], 0.68, 0.82, chalk);
  }
  for (const [x, y, z] of [[-1.89, 6.39, 44.2], [-2.31, 5.53, 59.6], [-2.78, 4.58, 76.0]]) {
    abox(out, 'lime', [x - 1.12, y - 0.14, z - 1.13], [x + 1.12, y + 0.59, z + 1.13], chalk);
    if (detail !== 'skyline')
      abox(out, 'base', [x - 0.9, y + 0.58, z - 0.9], [x + 0.9, y + 0.63, z + 0.9], old);
  }
}

function library(out, detail) {
  hall(out, detail);
  roofLights(out, detail);
  lobbyClerestory(out, detail);
  entry(out, detail);
  accessViaduct(out, detail);
}

export const buildModel = outward((out) => library(out, 'master'));
export const buildDistrict = outward((out) => library(out, 'district'));
export const buildSkyline = outward((out) => library(out, 'skyline'));
