/** White wing arcades, clay hipped roofs and a tiered central skewer tower. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  outwardRing,
  wallFace,
  fbox,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  base: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.49, metallic: 0.23 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed arcade and sash glazing',
    roughness: 0.41,
  },
};
const ivory = rgb('dedbca'),
  cream = rgb('c8c4b0'),
  shadow = rgb('8f907d'),
  stone = rgb('a3a298');
const tile = ['694c43', '765849', '72564a', '674b41'].map(rgb);
const blue = rgb('63726f'),
  dark = rgb('4f5c57'),
  gold = rgb('a68951'),
  white = rgb('e5e1d3');
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function hip(out, x0, x1, z0, z1, y, peak, inset, detail) {
  const a = [x0, y, z1],
    b = [x1, y, z1],
    c = [x1, y, z0],
    d = [x0, y, z0];
  const ridgeZ = (z0 + z1) / 2;
  const e = [x0 + inset, peak, ridgeZ],
    f = [x1 - inset, peak, ridgeZ];
  quad(out, 'tile', a, b, f, e, tile[0]);
  quad(out, 'tile', d, e, f, c, tile[1]);
  tri(out, 'tile', b, c, f, tile[2]);
  tri(out, 'tile', d, a, e, tile[3]);
  if (detail) {
    beam(out, 'tile', e, f, 0.43, 0.35, tile[0]);
    for (const [p, q] of [
      [a, e],
      [b, f],
      [c, f],
      [d, e],
    ])
      beam(out, 'tile', p, q, 0.3, 0.33, tile[0]);
  }
}
function arch(out, x, width, start, depth, wallHeight, detail) {
  const r = width * 0.5;
  const rise = Math.min(r * 0.82, wallHeight - start - 0.29);
  const samples = [4, 7, 10, 13][detail];
  for (let j = 0; j < samples; j++) {
    const a = (Math.PI * j) / samples,
      b = (Math.PI * (j + 1)) / samples;
    const p = [x + r * Math.cos(a), start + rise * Math.sin(a), depth];
    const q = [x + r * Math.cos(b), start + rise * Math.sin(b), depth];
    quad(
      out,
      'wall',
      p,
      [p[0], wallHeight, depth],
      [q[0], wallHeight, depth],
      q,
      j % 3 ? white : ivory,
    );
    if (detail)
      quad(out, 'wall', p, q, [q[0], q[1], depth - 0.57], [p[0], p[1], depth - 0.57], cream);
  }
}
export const mappedOutline = site.outline;
const { front, center, approach } = site;
const left = site.outline[2][0],
  right = site.outline[1][0];
const bell = 13.26,
  wingEave = 14.34;
const yDoor = approach.top + 0.045;
function wallPanel(out, slot, F, u0, u1, y0, y1, d, color) {
  quad(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function sitePerimeter(out, detail) {
  const ring = outwardRing(mappedOutline);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const frontFace = a[1] === front && b[1] === front;
    const g0 = site.grades[mappedOutline.indexOf(a)],
      g1 = site.grades[mappedOutline.indexOf(b)];
    const plinth = F.P(0, g0);
    const rise = F.P(F.length, g1);
    const plinthColor = frontFace ? cream : stone;
    quad(out, 'base', F.P(0, site.baseY), F.P(F.length, site.baseY), rise, plinth, plinthColor);
    if (frontFace) continue;
    quad(
      out,
      'wall',
      plinth,
      rise,
      F.P(F.length, wingEave),
      F.P(0, wingEave),
      i % 3 ? ivory : cream,
    );
    if (detail === 0) continue;
    fbox(out, 'wall', F, 0.04, F.length - 0.04, 13.68, 14.22, 0, 0.3, white);
    const bays = Math.max(1, Math.round(F.length / (detail === 1 ? 8.3 : 5.35)));
    for (let j = 0; j < bays; j++) {
      const ratio = (j + 0.5) / bays;
      const u = F.length * ratio;
      const ground = g0 + (g1 - g0) * ratio;
      const windowLow = Math.max(-0.25, ground + 0.84);
      if (detail >= 2)
        fbox(
          out,
          'wall',
          F,
          u - 1.27,
          u + 1.27,
          windowLow - 0.12,
          windowLow + 0.06,
          0.01,
          0.24,
          white,
        );
      wallPanel(out, 'glass', F, u - 1.06, u + 1.06, windowLow, windowLow + 3.1, 0.055, dark);
      wallPanel(out, 'glass', F, u - 1.08, u + 1.08, 8.94, 11.9, 0.061, blue);
      if (detail >= 2) {
        wallPanel(out, 'trim', F, u - 0.065, u + 0.065, windowLow, windowLow + 3.1, 0.09, cream);
        wallPanel(out, 'trim', F, u - 0.07, u + 0.07, 8.94, 11.9, 0.09, white);
      }
    }
  }
}
function arcadedFront(out, x0, x1, base, head, count, detail) {
  const pier = 0.58;
  const span = (x1 - x0) / count;
  const ap = front - 0.07,
    glassZ = front - 2.52;
  box(out, 'wall', [x0, head - 0.08, glassZ - 0.22], [x1, wingEave, front], ivory);
  box(out, 'glass', [x0 + 0.17, base, glassZ], [x1 - 0.17, head, glassZ + 0.13], dark);
  for (let i = 0; i < count; i++) {
    const x = x0 + span * (i + 0.5);
    arch(out, x, span - 2 * pier, head - 2.31, ap, head + 0.015, detail);
    const edge = x0 + span * i;
    box(
      out,
      'wall',
      [edge + 0.015, site.baseY, glassZ],
      [edge + pier, head, ap],
      i % 2 ? ivory : white,
    );
    if (detail > 0) {
      box(out, 'wall', [x - 1.33, 9.12, ap - 0.052], [x + 1.33, 12.72, ap + 0.1], white);
      box(out, 'glass', [x - 1.04, 9.47, front + 0.047], [x + 1.04, 12.39, front + 0.12], blue);
      if (detail >= 2)
        beam(out, 'wall', [x, 9.5, front + 0.144], [x, 12.37, front + 0.144], 0.126, 0.108, cream);
      box(
        out,
        'wall',
        [edge + pier + 0.02, base, glassZ + 0.127],
        [edge + pier + 0.28, head - 0.46, glassZ + 0.23],
        ivory,
      );
    }
  }
  box(out, 'wall', [x1 - pier, site.baseY, glassZ], [x1 - 0.015, head, ap], ivory);
  box(out, 'wall', [x0, head - 0.19, glassZ], [x1, head + 0.21, front + 0.16], white);
  box(out, 'wall', [x0, 13.21, front - 0.26], [x1, 14.41, front + 0.25], ivory);
}
function northGallery(out, detail) {
  const wings = [left, center - bell, center + bell, right];
  const count = [5, 6, 8, 9][detail];
  arcadedFront(out, wings[0], wings[1], -0.18, 8.04, count, detail);
  arcadedFront(out, wings[2], wings[3], -0.71, 8.04, count, detail);
  const lo = wings[1],
    hi = wings[2],
    recess = front - 2.9;
  box(out, 'wall', [lo, 9.02, recess - 0.24], [hi, 17.82, front - 0.015], ivory);
  box(out, 'glass', [lo + 0.34, yDoor, recess], [hi - 0.34, 9.16, recess + 0.15], dark);
  const span = (hi - lo) / 3;
  for (let i = 0; i < 3; i++) {
    const x = lo + span * (i + 0.5);
    arch(out, x, span - 1.05, 5.51, front - 0.052, 9.16, detail);
    const edge = lo + span * i;
    box(out, 'wall', [edge + 0.02, site.baseY, recess], [edge + 0.75, 9.24, front - 0.028], white);
    if (detail > 0) {
      box(out, 'glass', [x - 1.55, 11.44, front - 0.02], [x + 1.55, 15.07, front + 0.12], blue);
      beam(out, 'wall', [x, 11.53, front + 0.15], [x, 15.01, front + 0.15], 0.134, 0.108, ivory);
    }
  }
  box(out, 'wall', [hi - 0.72, site.baseY, recess], [hi - 0.025, 9.31, front - 0.029], white);
  box(out, 'wall', [lo, 9.11, front - 0.28], [hi, 10.11, front + 0.245], white);
  if (detail > 0) {
    box(
      out,
      'trim',
      [center - 1.17, yDoor, recess + 0.155],
      [center + 1.17, yDoor + 3.04, recess + 0.205],
      shadow,
    );
    box(
      out,
      'glass',
      [center - 1.01, yDoor + 0.1, recess + 0.204],
      [center + 1.01, yDoor + 2.91, recess + 0.249],
      blue,
    );
    box(
      out,
      'trim',
      [center - 0.063, yDoor + 0.05, recess + 0.249],
      [center + 0.063, yDoor + 3.01, recess + 0.313],
      stone,
    );
  }
  // The recessed entry floor spans the stoop to the protected frontage edge.
  box(
    out,
    'base',
    [center - approach.width * 0.5, approach.top - 0.33, recess],
    [center + approach.width * 0.5, approach.top, front],
    stone,
  );
}
function roofs(out, detail) {
  for (const [low, high] of [
    [left - 0.9, center - bell + 0.75],
    [center + bell - 0.75, right + 0.9],
  ])
    hip(out, low, high, -4.16, front + 0.95, wingEave - 0.04, 20.05, 12.2, detail);
  hip(out, -19.76, 20.52, -37.8, 1.05, wingEave - 0.04, 19.67, 12.35, detail);
  box(out, 'wall', [center - 12.65, 14.08, -4.15], [center + 12.65, 19.64, front - 0.45], cream);
  hip(out, center - 14.01, center + 14.01, -5.48, front + 0.7, 19.62, 22.8, 7.35, detail);
  box(out, 'wall', [center - 5.61, 20.59, 11.97], [center + 5.61, 24.19, 24.46], ivory);
  box(out, 'glass', [center - 3.84, 21.21, 24.42], [center + 3.84, 23.6, 24.61], dark);
  if (detail >= 2) {
    for (const shift of [-2.55, 0, 2.55])
      beam(
        out,
        'wall',
        [center + shift, 21.41, 24.66],
        [center + shift, 23.59, 24.66],
        0.195,
        0.166,
        white,
      );
  }
  hip(out, center - 6.41, center + 6.41, 10.89, 25.55, 24.13, 26.41, 5.55, detail);
  box(out, 'wall', [center - 3.73, 25.71, 14.71], [center + 3.73, 27.44, 21.86], ivory);
  hip(out, center - 4.41, center + 4.41, 13.95, 22.66, 27.4, 29.15, 3.82, detail);
  const z = 18.32;
  box(out, 'wall', [center - 0.97, 28.87, z - 1.0], [center + 0.97, 29.72, z + 0.99], shadow);
  tube(out, 'trim', [center, 29.67, z], [center, 33, z], 0.078, gold, 6);
  for (let i = 0; i < 6; i++) {
    const y = 29.88 + 0.46 * i,
      radius = 0.42 - 0.038 * i;
    tube(out, 'trim', [center, y, z], [center, y + 0.16, z], radius, gold, detail ? 8 : 5);
  }
}
function entrySteps(out) {
  const { x, z, width, depth, count, top, floor, centerSkew } = approach;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1),
      near = z + (depth * i) / count,
      far = z + (depth * (i + 1)) / count;
    const y = top + (floor - top) * t;
    const l = x - width * 0.5,
      r = x + width * 0.5;
    const skew = centerSkew * width * 0.5 * t * t;
    const a = [l, y - skew, near],
      b = [r, y + skew, near],
      c = [r, y + skew, far],
      d = [l, y - skew, far];
    quad(out, 'base', d, c, b, a, stone);
    quad(out, 'base', [l, site.baseY, far], [r, site.baseY, far], c, d, stone);
    quad(out, 'base', [l, site.baseY, near], [l, site.baseY, far], d, a, stone);
    quad(out, 'base', [r, site.baseY, far], [r, site.baseY, near], b, c, stone);
  }
}
function hall(out, detail) {
  sitePerimeter(out, detail);
  northGallery(out, detail);
  roofs(out, detail);
  entrySteps(out);
}
export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildStreet = (out) => hall(out, 2);
export const buildCloseup = (out) => hall(out, 3);
