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
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outline, landing } from './plan.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
const quad = (out, slot, a, b, c, d, paint) => {
  tri(out, slot, a, b, c, paint);
  tri(out, slot, a, c, d, paint);
};
function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const concrete = rgb('c8cabd'),
  shadow = rgb('a8aea3'),
  blue = rgb('678387'),
  silver = rgb('bcc8c5'),
  bright = rgb('d5d8cd');
function cap(out, slot, plan, height, up, paint) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const pts = indices.slice(i, i + 3).map((j) => [plan[j][0], height, plan[j][1]]);
    const side = normalFor(...pts)[1] > 0;
    tri(out, slot, ...(side === up ? pts : pts.toReversed()), paint);
  }
}
function sidePanel(out, slot, a, b, lo, hi, paint) {
  quad(out, slot, [b[0], lo, b[1]], [a[0], lo, a[1]], [a[0], hi, a[1]], [b[0], hi, b[1]], paint);
}
function shell(out, detail) {
  const height = 27.9,
    arcadeHead = 9.8,
    glassLine = 23.56;
  const foot = -4.4;
  const soffit = [];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const withinA = a[1] > glassLine,
      withinB = b[1] > glassLine;
    const covered = withinA || withinB;
    sidePanel(out, 'base', a, b, foot, covered ? -0.18 : 0.31, shadow);
    sidePanel(out, 'wall', a, b, covered ? arcadeHead : 0.31, height, concrete);
    if (withinA) soffit.push(a);
    if (withinA !== withinB) {
      const f = (glassLine - a[1]) / (b[1] - a[1]);
      const crossing = [a[0] + (b[0] - a[0]) * f, glassLine];
      soffit.push(crossing);
      sidePanel(
        out,
        'wall',
        withinA ? crossing : a,
        withinA ? b : crossing,
        0.31,
        arcadeHead,
        concrete,
      );
    }
    if (detail === 0 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 7) continue;
    const bays = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.9));
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
      length = Math.hypot(dx, dz);
    const at = (t) => [
      a[0] + dx * t + (0.052 * dz) / length,
      a[1] + dz * t - (0.052 * dx) / length,
    ];
    for (let j = 0; j < bays; j++) {
      for (const y of covered
        ? [11.15, 15.25, 19.2, 23.15]
        : [3.31, 7.28, 11.15, 15.25, 19.2, 23.15]) {
        const p = at((j + 0.17) / bays),
          q = at((j + 0.83) / bays);
        sidePanel(out, 'glass', p, q, y, y + 2.21, blue);
      }
    }
  }
  cap(out, 'base', outline, foot, false, shadow);
  cap(out, 'wall', soffit, arcadeHead, false, shadow);
  sidePanel(out, 'glass', [36.48, glassLine], [-15.57, glassLine], 0.18, arcadeHead, blue);
  for (const x of detail === 0
    ? [7.5, 18.0, 29.2, 33.1]
    : [7.5, 12.85, 18.18, 23.51, 28.84, 33.1]) {
    box(out, 'wall', x, 31.34, 0.68, 0.72, -0.12, arcadeHead, shadow);
  }
  for (const [x, z, y] of landing.points.slice(1, -1)) {
    if (detail === 0) continue;
    const bottom = y + landing.reach;
    box(out, 'glass', x, glassLine + 0.12, 2.28, 0.16, bottom, bottom + 2.98, rgb('4c666c'));
    box(out, 'trim', x, glassLine + 0.22, 0.065, 0.042, bottom, bottom + 2.98, silver);
  }
  box(out, 'trim', 20.1, glassLine + 0.14, 28.48, 0.24, 4.67, 4.81, shadow);
  cap(out, 'roof', outline, 27.9, true, shadow);
  box(out, 'wall', 3.5, -3.5, 60.5, 29, 27.8, 51.6, concrete);
  box(out, 'glass', -2.8, 10, 45.5, 18.5, 27.85, 44.6, blue);
  box(out, 'wall', -13.7, -3.25, 44, 33, 42.8, 54.92, shadow);
  box(out, 'base', -14.4, 0.5, 44.3, 46, 53.75, 54.92, bright);
  box(out, 'glass', -13.8, 2.8, 36.5, 34, 54.91, 57.4, blue);
  box(out, 'wall', 23.7, -2.8, 19.2, 21.2, 33.75, 53.65, concrete);
  box(out, 'trim', 20.2, 30.55, 30.6, 5.6, 9.61, 10.14, shadow);
  const rows = tier(detail, 2, 6, 8);
  for (const z of [18.89, -17.62]) {
    for (let j = 0; j < rows; j++) {
      const y = 29 + (j * 22.6) / rows;
      box(out, 'trim', 0, z, 66, 1.32, y, y + 0.27, concrete);
      for (let i = 0; i < tier(detail, 4, 8, 11); i++) {
        const x = -30.25 + ((i + 0.5) * 59) / tier(detail, 4, 8, 11);
        box(out, 'glass', x, z + (z > 0 ? -0.25 : 0.25), 3.14, 0.09, y + 0.3, y + 1.81, blue);
      }
    }
  }
  const { points, inner, reach } = landing;
  for (let i = 1; i < points.length; i++) {
    const [x0, z0, y0] = points[i - 1],
      [x1, z1, y1] = points[i];
    quad(
      out,
      'base',
      [x0, y0, z0],
      [x1, y1, z1],
      [x1, y1 + reach, inner],
      [x0, y0 + reach, inner],
      concrete,
    );
    quad(out, 'base', [x0, -1.3, z0], [x1, -1.3, z1], [x1, y1, z1], [x0, y0, z0], shadow);
  }
}
function make(out, detail) {
  shell(out, detail);
  const y0 = 54.92,
    y1 = 77.724,
    cx = -14.1,
    cz = 0.5,
    radius = 21.7932;
  function point(ang, phi) {
    if (phi >= Math.PI / 2) return [cx, y1, cz];
    return [
      cx + radius * Math.cos(phi) * Math.cos(ang),
      y0 + (y1 - y0) * Math.sin(phi),
      cz + radius * Math.cos(phi) * Math.sin(ang),
    ];
  }
  const ribs = 8,
    sections = tier(detail, 4, 7, 12);
  for (let i = 0; i < ribs; i++) {
    const a = (i * 2 * Math.PI) / ribs;
    for (let j = 1; j <= sections; j++) {
      const P = point(a, ((j - 1) * Math.PI) / 2 / sections);
      const Q = point(a, (j * Math.PI) / 2 / sections);
      if (j < sections || detail) {
        const floor = ([x, y, z]) => [x, y - (detail ? 0.17 : 0.24), z];
        beam(out, 'trim', floor(P), floor(Q), detail ? 0.28 : 0.36, detail ? 0.28 : 0.36, silver);
      }
      const low = ((j - 1) * Math.PI) / 2 / sections;
      const high = Math.min(Math.PI / 2, low + (Math.PI / 2 / sections) * 0.52);
      const gap = ((2 * Math.PI) / ribs) * 0.14;
      const width = ((2 * Math.PI) / ribs) * 0.68;
      const from = a + gap,
        to = from + width;
      const U = point(from, low),
        V = point(to, low),
        W = point(to, high),
        X = point(from, high);
      const paint = (i + j) % 2 ? bright : silver;
      quad(out, 'trim', U, X, W, V, paint);
      if (detail) quad(out, 'trim', U, V, W, X, paint);
    }
  }
  const center = [cx, y1, cz];
  for (let i = 0; i < 8; i++) {
    const P = point((i * Math.PI) / 4, Math.PI * 0.484);
    const Q = point(((i + 1) * Math.PI) / 4, Math.PI * 0.484);
    tri(out, 'trim', center, Q, P, silver);
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(layered(make));
