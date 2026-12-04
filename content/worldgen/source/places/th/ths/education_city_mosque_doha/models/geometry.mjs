/** Folded ceramic envelope, raised public undercroft, and twin leaning minarets. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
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
  ceramic: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.79 },
  fairface: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.13 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64, metallic: 0.08 },
};
const white = rgb('ece7d8');
const warmer = rgb('ded6c0');
const soffit = rgb('d7cdb7');
const concrete = rgb('d6ccbb');
const column = rgb('ece6d7');
const glass = rgb('51676a');
const recess = rgb('6a7772');
const trim = rgb('979b8c');
const tau = 2 * Math.PI;
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (color, m) => color.map((value) => value * m);
const axes = (n) => (n * Math.PI) / 180;
const hyp = ([x, z], [cx, cz], rx, rz) =>
  Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2);
function roofHeight(p) {
  const dome = Math.pow(hyp(p, [-4, -14], 65, 64), 1.48);
  const teaching = Math.pow(hyp(p, [21, 74], 91, 69), 1.23);
  const north = hyp(p, [1, -89], 29, 37);
  const sweep = hyp(p, [-64, 27], 56, 43);
  return 10.7 + 16.7 * dome + 7.7 * teaching + 5.1 * north + 2.75 * sweep;
}
function soffitHeight(p) {
  return roofHeight(p) - (2.7 + 3.8 * hyp(p, [-4, -11], 61, 68));
}
const Y = (p, y) => [p[0], y, p[1]];

function patch(out, slot, polygons, elevation, color, down = false) {
  for (let index = 0; index < polygons.length; index++) {
    const paths = polygons[index];
    const p = paths.flat();
    if (paths[0].length < 3) continue;
    let length = 0;
    const breaks = [];
    for (const path of paths) {
      if (length) breaks.push(length);
      length += path.length;
    }
    const indices = earcut(p.flat(), breaks, 2);
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = indices.slice(i, i + 3).map((index) => p[index]);
      const winding = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
      if (Math.abs(winding) < 0.0002) continue;
      const [v, w] = winding > 0 !== down ? [b, c] : [c, b];
      const shading = slot === 'ceramic' ? 0.968 + ((index * 17 + i * 5) % 13) * 0.0045 : 1;
      tri(
        out,
        slot,
        Y(a, elevation(a)),
        Y(v, elevation(v)),
        Y(w, elevation(w)),
        tint(color, shading),
      );
    }
  }
}

function wall(out, slot, a, b, lower, upper, color) {
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.012) return;
  quad4(out, slot, Y(a, lower(a)), Y(b, lower(b)), Y(b, upper(b)), Y(a, upper(a)), color);
}

function edge(out, ring, detail, inward = false) {
  const r = outwardRing(ring);
  if (inward) r.reverse();
  for (let i = 0; i < r.length; i++) {
    const a = r[i];
    const b = r[(i + 1) % r.length];
    const color = tint(white, 0.95 + (i % 5) * 0.016);
    wall(out, 'ceramic', a, b, soffitHeight, roofHeight, color);
    if (detail >= 2) {
      wall(
        out,
        'metal',
        a,
        b,
        (p) => soffitHeight(p) + 0.18,
        (p) => soffitHeight(p) + 0.27,
        trim,
      );
    }
  }
}

function roof(out, detail) {
  const panels = site.panels[detail];
  patch(out, 'ceramic', panels, roofHeight, white);
  patch(out, 'fairface', panels, soffitHeight, soffit, true);
  const boundary = site.boundaries[detail];
  edge(out, boundary.outer, detail);
  edge(out, boundary.court, detail, true);
  for (const ring of boundary.oculi) {
    const reverse = outwardRing(ring).reverse();
    for (let i = 0; detail && i < reverse.length; i++) {
      const a = reverse[i];
      const b = reverse[(i + 1) % reverse.length];
      wall(out, 'metal', a, b, (p) => roofHeight(p) - 0.62, roofHeight, trim);
    }
    patch(out, 'glass', [[ring]], (p) => roofHeight(p) - 0.62, glass);
  }
}

function supportRing(x, z, size, y, n, angle = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (tau * i) / n + angle;
    return [x + size * Math.sin(a), y, z + size * 0.88 * Math.cos(a)];
  });
}
function course(out, slot, a, b, col, shade = 0) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad4(out, slot, a[i], a[j], b[j], b[i], tint(col, 1 + ((i % 7) - 3) * shade));
  }
}

function supports(out, detail) {
  const sides = [6, 8, 11, 15][detail];
  for (const [index, [x, z]] of site.piers.entries()) {
    const upper = soffitHeight([x, z]) + 0.24;
    const proportions =
      detail === 0
        ? [
            [site.foot, 2.33],
            [upper, 4.2],
          ]
        : [
            [site.foot, 2.58],
            [0.6, 2.59],
            [upper * 0.55, 2.67],
            [upper * 0.84, 3.38],
            [upper, 4.12],
          ];
    let previous = supportRing(x, z, proportions[0][1], proportions[0][0], sides, index * 0.08);
    for (const [y, size] of proportions.slice(1)) {
      const ring = supportRing(x - 0.065 * y, z + 0.035 * y, size, y, sides, index * 0.08);
      course(out, 'fairface', previous, ring, column, 0.011);
      previous = ring;
    }
  }
}

function campus(out, detail) {
  for (const [index, polygon] of site.campus.entries()) {
    const r = outwardRing(polygon);
    const base = index === 0 ? 1.35 : 1.15;
    for (let i = 0; i < r.length; i++) {
      const a = r[i];
      const b = r[(i + 1) % r.length];
      wall(
        out,
        'fairface',
        a,
        b,
        () => site.foot,
        () => base,
        concrete,
      );
      wall(
        out,
        'glass',
        a,
        b,
        () => base,
        (p) => soffitHeight(p) + 0.02,
        glass,
      );
      if (detail === 0) continue;
      const F = wallFace(a, b);
      if (F.length < 2) continue;
      const bays = Math.max(1, Math.floor(F.length / (detail >= 2 ? 3.6 : 7.2)));
      for (let j = 0; j < bays; j++) {
        const d = (F.length * j) / bays + 0.04;
        const p = [F.P(d, 0)[0], F.P(d, 0)[2]];
        fbox(out, 'fairface', F, d, d + 0.24, base, soffitHeight(p) - 0.12, -0.05, 0.21, column);
      }
      for (const [lo, hi] of [
        [3.85, 4.22],
        [7.45, 7.76],
      ]) {
        if (soffitHeight(a) < hi || soffitHeight(b) < hi) continue;
        fbox(out, 'metal', F, 0.02, F.length - 0.02, lo, hi, 0.006, 0.17, trim);
      }
    }
  }
}

function towerSection(tower, progress, stretch) {
  const [x0, z0] = tower.foot;
  const pull = tower.lean * Math.pow(progress, 1.25);
  const azimuth = axes(site.qiblaDegrees);
  const x = x0 + Math.sin(azimuth) * pull;
  const z = z0 - Math.cos(azimuth) * pull;
  const y = lerp(site.foot, tower.top, progress);
  const width = lerp(tower.groundWidth, 1.12, Math.pow(progress, 0.68)) * 0.5 * stretch;
  const depth = lerp(tower.depth, 1.28, Math.pow(progress, 0.48)) * 0.5 * stretch;
  return [
    [x - width * 0.81, y, z + depth],
    [x + width * 0.73, y, z + depth * 0.84],
    [x + width, y, z + depth * 0.24],
    [x + width * 0.91, y, z - depth * 0.68],
    [x + width * 0.39, y, z - depth],
    [x - width * 0.73, y, z - depth * 0.84],
    [x - width, y, z - depth * 0.25],
    [x - width * 0.94, y, z + depth * 0.61],
  ];
}

function minarets(out, detail) {
  const progress =
    detail === 0 ? [0, 0.31, 0.68, 1] : [0, 0.08, 0.21, 0.33, 0.45, 0.58, 0.71, 0.84, 0.94, 1];
  for (const tower of site.towers) {
    let prior = towerSection(tower, 0, 1);
    for (const f of progress.slice(1)) {
      const ring = towerSection(tower, f, 1);
      course(out, 'fairface', prior, ring, f < 0.25 ? warmer : white, 0.015);
      prior = ring;
    }
    const peak = towerSection(tower, 1, 1);
    const middle = peak[0].map(
      (_, axis) => peak.reduce((sum, p) => sum + p[axis], 0) / peak.length,
    );
    for (let i = 0; i < peak.length; i++)
      tri(out, 'fairface', peak[i], peak[(i + 1) % peak.length], middle, white);
    if (detail < 2) continue;
    for (const f of [0.28, 0.365, 0.49, 0.585, 0.69, 0.77, 0.867, 0.942]) {
      const a = towerSection(tower, f, 1.022);
      const b = towerSection(tower, f + 0.0045, 1.022);
      course(out, 'metal', a, b, trim, 0.012);
    }
  }
}

function build(out, detail) {
  roof(out, detail);
  campus(out, detail);
  supports(out, detail);
  minarets(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
