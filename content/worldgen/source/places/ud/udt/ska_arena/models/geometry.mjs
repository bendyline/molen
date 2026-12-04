/** Built 2023 arena shell, with leaning white perimeter frames and shaded recessed glass. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69 },
  rib: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#62797b',
    name: 'Recessed arena glazing',
    roughness: 0.46,
  },
};
const light = rgb('dfe1dc'),
  white = rgb('d0d4d0'),
  seam = rgb('aeb7b7');
const roof = rgb('a7b0b1'),
  glass = rgb('758486'),
  shaded = rgb('617376'),
  ground = rgb('a6a69f');
const tau = Math.PI * 2;
const place = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}
function tier(a, i) {
  const shift = 0.66 * Math.sin(2 * a + 0.4);
  const levels = [
    [130, 107, -0.33],
    [130, 107, 2.15],
    [125, 103, 4.4],
    [124, 102, 9.3],
    [124.7, 102.46, 16],
    [125.4, 103.3, 22.5],
    [129, 106, 29.45],
    [131.3, 109.5, 36.6],
    [135.4, 113.3, 44.5],
    [139.2, 116.2, 48.1],
    [137.8, 115.1, 49.8],
    [120.1, 101.9, 51.05],
    [88, 76.5, 52.36],
    [52, 46.5, 53.18],
    [19, 15.7, 53.7],
  ];
  const [x, z, y] = levels[i];
  return place(a, x, z, y + (i < 2 || i === 14 ? 0 : shift * Math.min(i / 5, 1)));
}
function body(out, detail) {
  const n = [26, 46, 68, 98][detail];
  const indices = detail
    ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
    : [0, 2, 5, 8, 9, 10, 12, 14];
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    for (let j = 1; j < indices.length; j++) {
      const f = indices[j - 1],
        g = indices[j];
      const closed = f >= 9;
      const window = f >= 2 && f < 8;
      face(
        out,
        closed ? 'roof' : window ? 'glass' : 'wall',
        [tier(a, f), tier(a, g), tier(b, g), tier(b, f)],
        closed
          ? i % 4 === 0
            ? seam
            : roof
          : window
            ? i % 9 === 0
              ? seam
              : i % 3 === 0
                ? glass
                : shaded
            : f < 2
              ? ground
              : white,
      );
    }
    if (detail) {
      for (const h of detail === 1 ? [3, 6, 8] : [3, 4, 5, 6, 7, 8]) {
        const point = (t) => tier(t, h);
        const expand = ([x, y, z], k) => [x * 1.002, y + k, z * 1.002];
        face(
          out,
          'rib',
          [
            expand(point(a), -0.22),
            expand(point(a), 0.21),
            expand(point(b), 0.21),
            expand(point(b), -0.22),
          ],
          seam,
        );
      }
      if (i % [1, 3, 2, 2][detail] === 0) {
        const offset = ([x, y, z]) => [x * 1.0021, y, z * 1.0021];
        beam(out, 'rib', offset(tier(a, 2)), offset(tier(a, 7)), 0.21, 0.19, white);
      }
    }
  }
  for (const [i, slot, normal, color] of [
    [0, 'wall', [0, -1, 0], ground],
    [14, 'roof', [0, 1, 0], roof],
  ]) {
    const pts = Array.from({ length: n }, (_, k) => tier((tau * k) / n, i));
    out.addConvexPolygon(slot, 'palette:#ffffff', pts, normal, (p) => [p[0], p[2]], color);
  }
}
function frames(out, detail) {
  const arms = [9, 14, 14, 14][detail];
  const n = [3, 7, 12, 18][detail];
  for (let arm = 0; arm < arms; arm++) {
    const origin = (tau * arm) / arms + 0.17;
    const phase = arm % 3;
    const coords = Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n,
        a = origin + (0.41 + phase * 0.046) * u;
      const rise = Math.pow(u, 0.74);
      return place(
        a,
        132 + 18 * Math.sin(Math.PI * u) + 4.8 * u,
        110 + 15.9 * Math.sin(Math.PI * u) + 3.12 * u,
        0.12 + 46.92 * rise,
      );
    });
    beamPath(out, 'rib', coords, phase === 0 ? 3.2 : 2.9, 1.35, arm % 2 ? white : light);
    if (detail) {
      const brace = Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n,
          a = origin + 0.76 - 0.52 * u;
        return place(
          a,
          132 + 15 * Math.sin(Math.PI * u) + 1.8 * u,
          109 + 12.9 * Math.sin(Math.PI * u) + 4.2 * u,
          0.11 + 46.39 * Math.pow(u, 0.88),
        );
      });
      beamPath(out, 'rib', brace, 1.56, 0.94, white);
    }
  }
  const sides = [18, 30, 52, 68][detail];
  const line = Array.from({ length: sides }, (_, i) => {
    const a = (tau * i) / sides;
    return place(a, 139.25, 116.3, 48.12 + 0.68 * Math.sin(2 * a + 0.4));
  });
  beamPath(out, 'rib', line, 1.82, 1.15, light, true);
  if (detail) {
    for (let t = 0; t < 5; t++) {
      const z = 104.82 + 1.5 * t;
      box(out, 'wall', [-33, -0.29, z], [33, 2.23 - 0.35 * t, z + 1.85], ground);
    }
  }
}
function arena(out, detail) {
  body(out, detail);
  frames(out, detail);
}
export const buildSkyline = (out) => arena(out, 0);
export const buildDistrict = (out) => arena(out, 1);
export const buildStreet = (out) => arena(out, 2);
export const buildCloseup = (out) => arena(out, 3);
