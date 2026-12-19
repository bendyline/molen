import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};

const color = {
  stone: rgb('d5c9b0'),
  wing: rgb('d1c4ab'),
  chapel: rgb('c5b99f'),
  trim: rgb('e3d7be'),
  base: rgb('b5aa95'),
  roof: rgb('636a73'),
  pane: rgb('748692'),
  chapelPane: rgb('697973'),
  oak: rgb('76664c'),
};
const { axis, origin } = site.frame;
const basis = facade(origin, axis);
const point = (u, v) => {
  const [x, , z] = basis.P(u, 0, v);
  return [x, z];
};
const frame = (u, v, along) => facade(point(u, v), along);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const uv = (p) => [dot(p, basis.along), dot(p, basis.normal)];
const calcHeight = ([a, b, c], p) => {
  const [u, v] = uv(p);
  return a + b * u + c * v;
};
const xyz = ([x, z], y) => [x, y, z];

function shells(out, level) {
  for (const [i, range] of site.ranges.entries()) {
    const body = [color.wing, color.wing, color.stone, color.chapel][i];
    const foundation = i === 3 ? 2.22 : 2.84;
    const top = range.eave;
    for (const ring of range.outline) {
      extrude(out, 'base', ring, -4.65, foundation, color.base, { top: false });
      extrude(out, 'wall', ring, foundation, top, body, { top: false });
      if (level >= 1) {
        for (const [a, b] of outwardRing(ring).map((a, k, r) => [a, r[(k + 1) % r.length]])) {
          const face = wallFace(a, b);
          if (face.length < 0.2) continue;
          fbox(out, 'trim', face, 0, face.length, top - 0.3, top + 0.03, -0.03, 0.15, color.trim);
        }
      }
    }

    for (const { outline, plane } of range.roofs) {
      if (
        !out.addCap(
          'roof',
          'palette:#ffffff',
          outline,
          [],
          (p) => calcHeight(plane, p),
          [
            -plane[1] * basis.along[0] - plane[2] * basis.normal[0],
            1,
            -plane[1] * basis.along[1] - plane[2] * basis.normal[1],
          ],
          (p) => p,
          color.roof,
        )
      )
        throw Error('Roof facet failed to triangulate');

      // Close wall and gable faces at the perimeter of each planar roof facet.
      const ring = outwardRing(outline);
      for (let j = 0; j < ring.length; j++) {
        const a = ring[j],
          b = ring[(j + 1) % ring.length];
        const y = calcHeight(plane, a),
          h = calcHeight(plane, b);
        const onOutline = range.outline.some((loop) =>
          loop.some((c, k) => {
            const d = loop[(k + 1) % loop.length];
            const test = (p) => {
              const x = d[0] - c[0],
                z = d[1] - c[1],
                u = p[0] - c[0],
                v = p[1] - c[1];
              const length = x * x + z * z,
                along = (u * x + v * z) / length;
              return (
                Math.abs(x * v - z * u) < 0.00001 * Math.sqrt(length) &&
                along >= -0.0001 &&
                along <= 1.0001
              );
            };
            return test(a) && test(b);
          }),
        );
        if (onOutline)
          quad4(out, 'wall', xyz(a, top - 0.11), xyz(b, top - 0.11), xyz(b, h), xyz(a, y), body);
      }
    }
  }
  extrude(out, 'base', site.chapel, -4.45, 2.43, color.base);
}

function pane(
  out,
  F,
  u,
  y,
  w,
  h,
  level,
  { head = 'flat', tint = color.pane, slot = 'glass', d = 0.032 } = {},
) {
  opening(out, F, u, y, w, h, {
    head,
    glassSlot: slot,
    glass: tint,
    frame: color.trim,
    frameWidth: level > 1 ? 0.115 : 0,
    frameDepth: d + 0.11,
    d,
    mullions: level > 1 && slot === 'glass' ? 1 : 0,
    transoms: level > 2 && slot === 'glass' ? 1 : 0,
    sill: level > 1 && slot === 'glass',
  });
}

function band(out, F, span, y, w = 0.2, d = 0.19) {
  fbox(out, 'trim', F, span[0], span[1], y - w * 0.5, y + w * 0.5, -0.045, d, color.trim);
}

function pediment(out, F, u, y, w, h, d, back = -0.25) {
  const a = u - w * 0.5,
    b = u + w * 0.5;
  tri(out, 'wall', F.P(a, y, d), F.P(b, y, d), F.P(u, y + h, d), color.stone);
  for (const [v, z, p, q] of [
    [a, y, u, y + h],
    [u, y + h, b, y],
  ]) {
    const slope = (q - z) / (p - v);
    quad4(
      out,
      'trim',
      F.P(v, z - 0.07, d + 0.07),
      F.P(p, q - 0.07, d + 0.07),
      F.P(p + 0.09, q + 0.13 + 0.09 * slope, d + 0.07),
      F.P(v - 0.09, z + 0.13 - 0.09 * slope, d + 0.07),
      color.trim,
    );
    quad4(
      out,
      'roof',
      F.P(v, z + 0.13, back),
      F.P(v, z + 0.13, d + 0.09),
      F.P(p, q + 0.13, d + 0.09),
      F.P(p, q + 0.13, back),
      color.roof,
    );
  }
  band(out, F, [a - 0.12, b + 0.12], y, 0.25, d + 0.06);
}

function dormer(out, F, u, y, w, h, inset, level) {
  fbox(out, 'wall', F, u - w / 2, u + w / 2, y - 0.25, y + h, -inset, -inset + 0.6, color.stone);
  pediment(out, F, u, y + h, w + 0.26, 0.38, -inset + 0.7, -inset - 0.48);
  pane(out, F, u, y + 0.19, w * 0.65, h * 0.7, level, { head: 'round', d: -inset + 0.63 });
}

const stair = site.stair;
const hallFace = wallFace(site.outline[2], site.outline[3]);
const hall = facade(xz(hallFace.P(hallFace.length * 0.5, 0)), hallFace.along);
const gardenFaces = [27, 29, 25].map((i) => wallFace(site.outline[i], site.outline[i + 1]));
function xz([x, , z]) {
  return [x, z];
}
const garden = frame(
  57.02,
  -19,
  basis.normal.map((p) => -p),
);
const wingCourt = frame(
  -11,
  -21.09,
  basis.along.map((p) => -p),
);

function entranceStair(out, level) {
  const steps = [4, 10, 13, 16][level];
  const halfWidth = (t) => 1.62 + 1.51 * t * t;
  const height = (t) => stair.top + (stair.bottom - stair.top) * t;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      next = (i + 1) / steps;
    const d0 = -0.22 + t * stair.reach,
      d1 = next * stair.reach,
      w = halfWidth(next);
    fbox(out, 'base', hall, -w, w, 0.49, height(t), d0, d1, color.base);
    if (level >= 2)
      fbox(
        out,
        'trim',
        hall,
        -w,
        w,
        height(t) - 0.055,
        height(t),
        d1 - 0.075,
        d1 + 0.07,
        color.trim,
      );
  }
  for (const sign of [-1, 1]) {
    const edge = (t, side, y) => hall.P(sign * (halfWidth(t) + side), y, t * stair.reach);
    const sections = level === 0 ? 2 : 12;
    for (let i = 0; i < sections; i++) {
      const a = i / sections,
        b = (i + 1) / sections;
      const y = height(a) + 0.73 + 0.18 * (1 - a),
        h = height(b) + 0.73 + 0.18 * (1 - b);
      const width = 0.56;
      const wallFaces = [
        [edge(a, 0, 0.74), edge(b, 0, 0.74), edge(b, 0, h), edge(a, 0, y)],
        [edge(b, width, 0.74), edge(a, width, 0.74), edge(a, width, y), edge(b, width, h)],
        [edge(a, 0, y), edge(b, 0, h), edge(b, width, h), edge(a, width, y)],
      ];
      for (const q of wallFaces) quad4(out, 'trim', ...(sign > 0 ? q : q.reverse()), color.trim);
    }
    if (level >= 1) {
      const a = sign * halfWidth(1);
      fbox(
        out,
        'base',
        hall,
        Math.min(a, a + sign * 0.59),
        Math.max(a, a + sign * 0.59),
        0.85,
        stair.bottom + 0.66,
        stair.reach - 0.21,
        stair.reach + 0.02,
        color.base,
      );
    }
  }
}

function hallElevation(out, level) {
  fbox(out, 'trim', hall, -1.7, 1.7, stair.top - 0.06, 11.45, -0.2, 0.39, color.trim);
  pane(out, hall, 0, stair.top + 0.02, 2.0, 4.33, level, {
    head: 'round',
    slot: 'door',
    tint: color.oak,
    d: 0.41,
  });
  pediment(out, hall, 0, 11.3, 4.04, 0.94, 0.49);
  band(out, hall, [-15.3, 15.3], stair.top, 0.31);
  if (level === 0) return;
  for (const u of [-13, -9.8, -6.55, -3.45, 3.45, 6.55, 9.8, 13]) {
    pane(out, hall, u, 6.83, 1.61, 4.23, level);
    if (level >= 1 && Math.abs(u) > 5)
      pane(out, hall, u, 3.34, 1.55, 1.73, level, { head: 'round', tint: color.oak, slot: 'door' });
  }
  if (level >= 2) {
    for (const u of [-12.75, -8.9, -4.64, 0, 4.64, 8.9, 12.75])
      dormer(out, hall, u, 16.11, 0.64, 0.96, 3.85, level);
    for (const u of [-13.6, 13.55]) {
      fbox(out, 'wall', hall, u - 0.43, u + 0.43, 16.72, 23.11, -5.98, -4.86, color.stone);
      fbox(out, 'trim', hall, u - 0.52, u + 0.52, 23.01, 23.28, -6.08, -4.76, color.trim);
    }
  }
}

function gardenElevation(out, level) {
  const span = [-23.09, 20.49];
  for (const y of [2.79, 7.45, 12.46]) band(out, garden, span, y, 0.28);
  pediment(out, garden, 0, 12.64, 11.47, 2.2, 0.63);
  if (level === 0) return;
  for (const u of [-20.6, -16.68, -12.72, -8.8, -4.12, 0, 4.12, 8.33, 12.27, 16.2]) {
    const center = Math.abs(u) < 4.5;
    const location = xz(garden.P(u, 0));
    const face =
      gardenFaces.find((F) => {
        const along = dot(
          location.map((v, i) => v - F.origin[i]),
          F.along,
        );
        return along > 0.75 && along < F.length - 0.75;
      }) ?? garden;
    const along = dot(
      location.map((v, i) => v - face.origin[i]),
      face.along,
    );
    for (const [y, h, w] of [
      [0.48, 1.68, 0.91],
      [3.53, 3.42, 1.75],
      [8.05, 3.68, 1.72],
    ])
      pane(out, face, along, y, w, h, level, { head: y < 1 && level >= 1 ? 'round' : 'flat' });
    if (level >= 1 && !center) {
      const d = 2.85;
      dormer(out, garden, u, 14.59, 1.47, 2.13, d, level);
    }
  }
  if (level >= 2) {
    for (const u of [-22.38, -14.43, -6.1, 6.1, 10.37, 18.43])
      for (const [low, high] of [
        [2.96, 7.31],
        [7.59, 12.32],
      ])
        fbox(out, 'trim', garden, u - 0.18, u + 0.18, low, high, -0.14, 0.16, color.trim);
  }
}

function wingElevations(out, level) {
  const street = frame(-43, -9.4, basis.along);
  for (const [F, bays, min, max] of [
    [wingCourt, 14, -44.6, 42],
    [street, 12, -8.8, 33],
  ]) {
    for (const y of [2.75, 6.22]) band(out, F, [min, max], y, 0.19);
    for (let i = 0; i < bays; i++) {
      const u = min + ((i + 0.5) * (max - min)) / bays;
      for (const [y, h] of [
        [2.94, 2.58],
        [6.63, 2.52],
      ])
        pane(out, F, u, y, 1.36, h, level);
      if (level >= 2 && F === wingCourt && i > 0 && i < bays - 1)
        dormer(out, F, u, 11.28, 1.18, 1.55, 2.08, level);
    }
  }
}

function chapelExterior(out, level) {
  const ring = site.ranges[3].outline[0];
  const bays = [1, 5, 9, 13, 17, 19, 23, 27, 31, 35, 37, 41, 45, 47];
  for (const i of bays) {
    const F = wallFace(ring[(i + 1) % ring.length], ring[i]);
    const w = F.length;
    pane(out, F, w * 0.5, 9.08, Math.min(w * 0.69, 1.79), 10.72, level, {
      head: 'pointed',
      tint: color.chapelPane,
    });
    pane(out, F, w * 0.5, 3.37, Math.min(w * 0.45, 1.13), 3.41, level, {
      head: 'pointed',
      tint: color.chapelPane,
    });
    band(out, F, [0, w], 8.04, 0.29, 0.14);
  }
  if (level >= 2) {
    const buttresses = [2, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45];
    for (const i of buttresses) {
      const F = wallFace(ring[i], ring[i - 1]);
      fbox(out, 'wall', F, -0.2, 0.38, 2.4, 15.72, -0.23, 0.69, color.chapel);
      fbox(out, 'trim', F, -0.21, 0.39, 15.72, 16.15, -0.24, 0.74, color.trim);
      fbox(out, 'wall', F, -0.12, 0.3, 16.15, 19.72, -0.19, 0.41, color.chapel);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  shells(mesh, level);
  entranceStair(mesh, level);
  hallElevation(mesh, level);
  gardenElevation(mesh, level);
  if (level >= 1) wingElevations(mesh, level);
  if (level >= 1) chapelExterior(mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
