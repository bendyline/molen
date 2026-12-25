import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tri as authoredTriangle } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { foundation, landing, shells } from './plan.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.73, metallic: 0.12 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.12 },
  siding: { graph: 'concrete_panel', slot: 'wall', roughness: 0.82 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Tinted curtain wall glass',
    slot: 'window',
    roughness: 0.39,
    metallic: 0.13,
  },
};
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const white = rgb('d4d8d4'),
  edge = rgb('a2adac'),
  frame = rgb('a9b3b4');
const glass = rgb('426476'),
  darkGlass = rgb('314b5b'),
  lightGlass = rgb('527484');
const colorBand = [glass, glass, lightGlass, glass, darkGlass, glass];
const cladding = rgb('8a9798'),
  concrete = rgb('a5a59c'),
  base = rgb('818881');
const pair = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function tri(out, slot, a, b, c, tint) {
  const did = b.map((v, i) => v - a[i]),
    other = c.map((v, i) => v - a[i]);
  const normal = [
    did[1] * other[2] - did[2] * other[1],
    did[2] * other[0] - did[0] * other[2],
    did[0] * other[1] - did[1] * other[0],
  ];
  if (Math.hypot(...normal) > 0.0005) authoredTriangle(out, slot, a, b, c, tint);
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function point(p, y) {
  return [p[0], y, p[1]];
}
function lid(out, rings, height, paint, slot = 'roof') {
  const samples = rings.flat();
  const holes = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const indices = earcut(samples.flat(), holes);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => samples[j]);
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    const verts = [a, ...(up > 0 ? [b, c] : [c, b])].map((p) => point(p, height(p)));
    tri(out, slot, ...verts, paint);
  }
}
function profile(shell, p) {
  const u = (p[shell.axis] - shell.center) / (shell.span / 2);
  return shell.eave + (shell.crown - shell.eave) * Math.sqrt(Math.max(0, 1 - u * u));
}
function face(out, slot, a, b, y0, y1, h0, h1, tint) {
  quad(out, slot, point(b, y1), point(a, y0), point(a, h0), point(b, h1), tint);
}
function beam(out, a, b, y0, y1, width, tint) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (((b[0] - a[0]) / length) * width) / 2,
    dz = (((b[1] - a[1]) / length) * width) / 2;
  const start = [a[0] - dx, a[1] - dz],
    end = [a[0] + dx, a[1] + dz];
  face(out, 'steel', start, end, y0, y0, y1, y1, tint);
}
/** Part of a ring between two limits along one plan axis. */
function strip(ring, axis, from, to) {
  const clip = (points, limit, sign) =>
    points.flatMap((a, i) => {
      const b = points[(i + 1) % points.length];
      const [da, db] = [a, b].map((p) => (p[axis] - limit) * sign);
      const cut = (da > 0 && db < 0) || (da < 0 && db > 0) ? [pair(a, b, da / (da - db))] : [];
      return da >= 0 ? [a, ...cut] : cut;
    });
  return clip(clip(ring, from, 1), to, -1);
}
/** Roof cut into the same strips as the wall tops, so that the arch and its end walls meet. */
function roofs(out, shell, detail) {
  const n = [6, 10, 14, 18][detail];
  const start = shell.center - shell.span / 2;
  const limits = [-1e3, ...Array.from({ length: n + 1 }, (_, i) => start + (shell.span * i) / n), 1e3];
  for (const ring of shell.outlines)
    for (let i = 1; i < limits.length; i++) {
      const part = strip(ring, shell.axis, limits[i - 1], limits[i]);
      if (part.length > 2) lid(out, [part], (p) => profile(shell, p), white);
    }
}
function roofSegments(shell, a, b, detail) {
  const n = [6, 10, 14, 18][detail];
  const width = shell.span / n,
    delta = b[shell.axis] - a[shell.axis];
  const stations = Array.from(
    { length: n + 1 },
    (_, i) => shell.center - shell.span / 2 + width * i,
  );
  const ts =
    Math.abs(delta) < 0.00001
      ? []
      : stations
          .map((v) => (v - a[shell.axis]) / delta)
          .filter((t) => t > 0.00001 && t < 0.99999)
          .sort((a, b) => a - b);
  return [0, ...ts, 1].map((t) => pair(a, b, t));
}
function walls(out, shell, detail) {
  const tintShell = shell.name === 'transition' ? cladding : glass;
  for (const ring of shell.outlines)
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.0001) continue;
      const topSegments = roofSegments(shell, a, b, detail);
      const isEntry = shell.name === 'exhibit' && a[0] < -87 && b[0] < -87;
      const isFront = shell.name === 'events' && a[1] > 101 && b[1] > 101;
      const lower = 0.28,
        belt = shell.name === 'transition' ? 4.4 : 6.2;
      const faceSlot = shell.name === 'transition' ? 'siding' : 'glass';
      const nx = (b[1] - a[1]) / len,
        nz = (a[0] - b[0]) / len;
      const shifted = (p, depth) => [p[0] + nx * depth, p[1] + nz * depth];
      face(out, 'plinth', a, b, foundation, foundation, lower, lower, base);
      for (let j = 1; j < topSegments.length; j++) {
        const left = topSegments[j - 1],
          right = topSegments[j];
        const leftTop = profile(shell, left),
          rightTop = profile(shell, right);
        face(out, faceSlot, left, right, lower, lower, leftTop, rightTop, tintShell);
      }
      if (len < 5 || detail === 0) continue;
      const mullions = Math.max(1, Math.round(len / [12, 7, 4.8, 3.25][detail]));
      const pa = shifted(a, 0.065),
        pb = shifted(b, 0.065);
      face(out, 'steel', pa, pb, belt - 0.095, belt - 0.095, belt + 0.09, belt + 0.09, edge);
      for (let j = 1; j < mullions; j++) {
        const t = j / mullions,
          p = pair(pa, pb, t);
        const crossesEntrance =
          isEntry && p[1] > landing.minZ - 0.22 && p[1] < landing.maxZ + 0.22;
        const mullionFoot = crossesEntrance ? landing.innerY + 3.23 : lower;
        beam(out, p, pb, mullionFoot, profile(shell, p) - 0.09, detail === 1 ? 0.13 : 0.1, frame);
        if (detail < 2) continue;
        const q = pair(pa, pb, (j + 0.92) / mullions),
          r = pair(pa, pb, (j + 0.12) / mullions);
        const paneA = shifted(r, 0.03),
          paneB = shifted(q, 0.03);
        if (shell.name !== 'transition')
          face(
            out,
            'glass',
            paneA,
            paneB,
            belt + 0.13,
            belt + 0.13,
            Math.min(profile(shell, paneA) - 0.21, belt + 2.35),
            Math.min(profile(shell, paneB) - 0.21, belt + 2.35),
            colorBand[j % colorBand.length],
          );
      }
      if (isEntry || isFront) {
        if (isFront)
          for (let j = 0; j < 5; j++) {
            const p = pair(a, b, 0.38 + 0.06 * j);
            const half = 1.25 / len,
              r = shifted(pair(a, b, 0.38 + 0.06 * j - half), 0.17),
              q = shifted(pair(a, b, 0.38 + 0.06 * j + half), 0.17);
            face(out, 'glass', r, q, lower, lower, lower + 3.0, lower + 3.0, darkGlass);
            beam(out, shifted(p, 0.19), pb, lower, lower + 3.0, 0.095, white);
          }
        const braces = isEntry
          ? [
              [0.16, 0.29],
              [0.79, 0.91],
            ]
          : [
              [0.2, 0.34],
              [0.45, 0.54],
              [0.72, 0.83],
            ];
        for (const [start, end] of braces) {
          const p = shifted(pair(a, b, start), 0.26),
            q = shifted(pair(a, b, end), 0.48);
          if (
            isEntry &&
            Math.max(p[1], q[1]) > landing.minZ - 0.3 &&
            Math.min(p[1], q[1]) < landing.maxZ + 0.3
          )
            continue;
          const width = 0.2 / len;
          const dx = (b[0] - a[0]) * width,
            dz = (b[1] - a[1]) * width;
          const top = Math.min(profile(shell, q) - 0.24, lower + 9.7);
          quad(
            out,
            'steel',
            point(p, lower),
            point([p[0] - dx, p[1] - dz], lower),
            point([q[0] - dx, q[1] - dz], top),
            point(q, top),
            white,
          );
        }
      }
    }
}
function sill(out) {
  const { outerX, innerX, minZ, maxZ, outerY, innerY } = landing;
  const a = [outerX, minZ],
    b = [outerX, maxZ],
    c = [innerX, maxZ],
    d = [innerX, minZ];
  quad(
    out,
    'plinth',
    point(a, outerY),
    point(b, outerY),
    point(c, innerY),
    point(d, innerY),
    concrete,
  );
  face(out, 'plinth', b, a, foundation, foundation, outerY, outerY, concrete);
}
function entrance(out, detail) {
  if (detail === 0) return;
  const doorX = -87.69,
    head = landing.innerY + 3.1;
  const a = [doorX, -6.8],
    b = [doorX, -12.3];
  face(out, 'glass', a, b, landing.innerY, landing.innerY, head, head, darkGlass);
  const af = [doorX - 0.028, a[1]],
    bf = [doorX - 0.028, b[1]];
  face(out, 'steel', af, bf, head - 0.092, head - 0.092, head + 0.045, head + 0.045, white);
  for (let n = 0; n <= 4; n++) {
    const z = a[1] + ((b[1] - a[1]) * n) / 4;
    face(
      out,
      'steel',
      [af[0], z + 0.044],
      [af[0], z - 0.044],
      landing.innerY,
      landing.innerY,
      head,
      head,
      white,
    );
  }
}
function make(out, detail) {
  for (const shell of shells) {
    walls(out, shell, detail);
    roofs(out, shell, detail);
  }
  sill(out);
  entrance(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
