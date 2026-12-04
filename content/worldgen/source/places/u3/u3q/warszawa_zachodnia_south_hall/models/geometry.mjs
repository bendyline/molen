/** Steel-and-glass south entrance and detached avenue clock at Warsaw West. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.19 },
  tower: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.64, metallic: 0.22 },
  glass: {
    slot: 'window',
    localRef: 'palette:#bfddea',
    name: 'blue-gray entrance glass',
    roughness: 0.23,
    metallic: 0.045,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.33],
    doubleSided: true,
  },
  dial: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'clock face and hands',
    roughness: 0.84,
  },
};
const frame = rgb('84949a');
const trim = rgb('c1cacc');
const roofGlass = rgb('a9c8d4');
const pier = rgb('656e70');
const slab = rgb('aaa9a1');
const metal = rgb('515759');
const darkDial = rgb('29363e');
const tick = rgb('ecf2da');
const tau = 2 * Math.PI;
const point = (p, h) => [p[0], h, p[1]];
const zone = site.entrances;
const centreZ = (zone.upperZ + zone.lowerZ) / 2;
const halfRun = (zone.upperZ - zone.lowerZ) / 2;

function roofHeight([x, z]) {
  const cuts = [];
  for (let i = 0; i < site.outer.length; i++) {
    const a = site.outer[i],
      b = site.outer[(i + 1) % site.outer.length];
    if (z < Math.min(a[1], b[1]) - 0.000002 || z > Math.max(a[1], b[1]) + 0.000002) continue;
    if (Math.abs(a[1] - b[1]) < 0.000002) {
      cuts.push(a[0], b[0]);
      continue;
    }
    cuts.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]));
  }
  const from = Math.min(...cuts);
  const to = Math.max(...cuts);
  const span = to - from;
  const longitudinal = Math.max(-1, Math.min(1, (z - centreZ) / halfRun));
  const crest = 8.6 + 0.88 * longitudinal;
  const centre = (from + to) / 2;
  const along = 1 - 0.22 * Math.pow(Math.abs(longitudinal), 5);
  const across = span > 0.044 ? Math.sqrt(Math.max(0, 1 - ((x - centre) / (span * 0.5)) ** 2)) : 0;
  return 1.32 + (crest - 1.32) * across * along;
}

function flatPatch(out, slot, ring, elevation, color) {
  if (ring.length < 3) return;
  const indices = earcut(ring.flat(), null, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => ring[j]);
    const det = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(det) < 0.00005) continue;
    const [s, t] = det > 0 ? [b, c] : [c, b];
    tri(out, slot, point(a, elevation(a)), point(s, elevation(s)), point(t, elevation(t)), color);
  }
}
function walls(out, slot, ring, floor, top, col) {
  const points = outwardRing(ring);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    quad4(out, slot, point(a, floor), point(b, floor), point(b, top), point(a, top), col);
  }
}

function glassFrame(out, detail) {
  const panels = site.levels[detail];
  const boundary = outwardRing(site.edges[detail]);
  const edges = new Set();
  const frameEdge = (a, b, w, d, col, high = 0.014) => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05) return;
    const name = [a.join(','), b.join(',')].sort().join('/');
    if (edges.has(name)) return;
    edges.add(name);
    beam(out, 'steel', point(a, roofHeight(a) + high), point(b, roofHeight(b) + high), w, d, col);
  };
  for (const [i, ring] of panels.entries()) {
    const shades = roofGlass.map((v) => v * (0.963 + (i % 7) * 0.014));
    flatPatch(out, 'glass', ring, roofHeight, shades);
    if (detail === 0) {
      if (i % 2 === 0 && ring.length >= 3) frameEdge(ring[0], ring[1], 0.11, 0.13, trim);
      continue;
    }
    for (let j = 0; j < ring.length; j++)
      frameEdge(ring[j], ring[(j + 1) % ring.length], detail > 1 ? 0.066 : 0.09, 0.092, frame);
    if (detail >= 2 && ring.length === 4) {
      const k = i % 2;
      frameEdge(ring[k], ring[k + 2], 0.055, 0.078, frame, 0.016);
    }
  }
  for (let i = 0; i < boundary.length; i++) {
    const a = boundary[i],
      b = boundary[(i + 1) % boundary.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.018) continue;
    const F = wallFace(a, b);
    const faceMid = (a[0] + b[0]) * 0.5;
    const end = (a[1] + b[1]) * 0.5;
    const primary = end > 15.8 && F.normal[1] > 0.48 && Math.abs(faceMid) < 2.3;
    const station = end < -15.8 && F.normal[1] < -0.48 && Math.abs(faceMid) < 1.72;
    const top = (c) => Math.max(primary || station ? 2.86 : 1.2, roofHeight(c));
    const base = primary || station ? 2.69 : zone.threshold;
    quad4(
      out,
      'glass',
      point(a, base),
      point(b, base),
      point(b, top(b)),
      point(a, top(a)),
      roofGlass,
    );
    if (detail > 0 || i % 3 === 0) frameEdge(a, b, 0.091, 0.105, trim);
    if (detail > 0 && i % 2 === 0 && !(primary || station)) {
      const bottom = point(a, zone.threshold);
      const crown = point(a, top(a) + 0.015);
      beam(out, 'steel', bottom, crown, 0.096, 0.104, frame);
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign > 0 ? 17.7 : -17.6;
    const floor = zone.threshold;
    const left = point([-2.36, z], floor);
    const right = point([2.36, z], floor);
    const topLeft = point([-2.36, z], 3.06);
    const topRight = point([2.36, z], 3.06);
    beam(out, 'steel', left, topLeft, 0.133, 0.14, frame);
    beam(out, 'steel', right, topRight, 0.133, 0.14, frame);
    beam(out, 'steel', topLeft, topRight, 0.135, 0.16, trim);
  }
}

function foundation(out, detail) {
  const r = outwardRing(site.outer);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const F = wallFace(a, b);
    if (
      Math.abs((a[0] + b[0]) * 0.5) < 2.65 &&
      Math.abs((a[1] + b[1]) * 0.5) > 16.0 &&
      Math.abs(F.normal[1]) > 0.4
    )
      continue;
    const top = zone.threshold + 0.29;
    quad4(
      out,
      'footing',
      point(a, site.foot),
      point(b, site.foot),
      point(b, top),
      point(a, top),
      slab,
    );
    fbox(out, 'steel', F, 0, F.length, top - 0.07, top, 0.015, 0.09, frame);
  }
  const apronHeight = ([x]) => zone.threshold - (Math.abs(x) / 2.33) * 0.16;
  for (const [a, b] of [
    [-2.33, 0],
    [0, 2.33],
  ]) {
    flatPatch(
      out,
      'footing',
      [
        [a, 16.7],
        [b, 16.7],
        [b, 19.67],
        [a, 19.67],
      ],
      apronHeight,
      slab,
    );
  }
  const z = 16.72;
  const count = detail > 0 ? 6 : 3;
  for (let i = 0; i < count; i++) {
    const a = z - i * 0.65,
      b = a - 0.65,
      y = zone.threshold - (i + 1) * 0.14;
    const stair = [
      [-2.33, b],
      [2.33, b],
      [2.33, a],
      [-2.33, a],
    ];
    flatPatch(out, 'footing', stair, () => y, slab);
    if (detail > 0) beam(out, 'steel', [-2.33, y, a], [2.33, y, a], 0.044, 0.044, trim);
  }
}

function clockFace(out, F, y, detail) {
  const n = detail > 1 ? 28 : 14;
  const point = (r, a, o) => F.P(F.length * 0.5 + r * Math.cos(a), y + r * Math.sin(a), o);
  const centre = F.P(F.length * 0.5, y, 0.057);
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    tri(out, 'dial', centre, point(1.71, a, 0.057), point(1.71, b, 0.057), darkDial);
    quad4(
      out,
      'tower',
      point(1.7, a, 0.061),
      point(1.83, a, 0.067),
      point(1.83, b, 0.067),
      point(1.7, b, 0.061),
      trim,
    );
  }
  const markCount = detail >= 1 ? 12 : 4;
  for (let i = 0; i < markCount; i++) {
    const a = (tau * i) / markCount;
    quad4(
      out,
      'dial',
      point(1.34, a - 0.022, 0.076),
      point(1.58, a - 0.022, 0.076),
      point(1.58, a + 0.022, 0.076),
      point(1.34, a + 0.022, 0.076),
      tick,
    );
  }
  beam(out, 'dial', centre, point(0.86, tau * 0.19, 0.092), 0.1, 0.055, tick);
  beam(out, 'dial', centre, point(1.32, tau * 0.41, 0.092), 0.064, 0.053, tick);
}

function clockTower(out, detail) {
  const r = outwardRing(site.clock);
  walls(out, 'footing', r, site.foot, 0.39, pier);
  walls(out, 'tower', r, 0.39, 20, metal);
  flatPatch(out, 'tower', r, () => 20, metal);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const F = wallFace(a, b);
    if (F.length > 4.5) clockFace(out, F, 17.56, detail);
    if (detail > 0) {
      for (const y of [6.87, 11.82, 15.36, 19.79])
        fbox(out, 'tower', F, 0.02, F.length - 0.02, y, y + 0.03, 0.006, 0.052, pier);
    }
  }
}

function build(out, detail) {
  foundation(out, detail);
  glassFrame(out, detail);
  clockTower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
