import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  panel,
  planarMid,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const s = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { outline, court, axes, base } = s;
const eave = 10.93,
  ridge = 13.17,
  towerLift = 3.0,
  towerEave = 21.17 + towerLift;
const plaster = 'plaster',
  stone = 'stone',
  roof = 'roof',
  wood = 'wood',
  metal = 'metal';
const c = palette({
  wall: 'dfca9f',
  wallCool: 'dbcaac',
  mortar: 'cfb98f',
  tower: 'ddd4bd',
  pale: 'cec4ae',
  sill: 'b6a687',
  ashlar: 'b1a189',
  arch: 'bfad90',
  rustic: '9e927c',
  shutters: '63766b',
  shutterEdge: '4f6257',
  glazing: '434d4c',
  skyGlass: '849693',
  steel: '5c6864',
  timber: '64503c',
  oak: '6d513c',
  eave: '66503e',
  clay: 'a66c52',
  clayCool: '9a674d',
  clayLit: 'af7557',
  chimney: 'baaa90',
  grille: '59584c',
});

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.94),
  stone: surface('trim', 'stone_sandstone_raw', 0.96),
  roof: surface('roof', 'tile_ceramic', 0.91),
  wood: surface('trim', 'wood_plain', 0.86),
  metal: surface('trim', 'metal_painted', 0.62, 0.07),
};

const world = (x, z) => [
  x * axes.east[0] + z * axes.south[0],
  x * axes.east[1] + z * axes.south[1],
];
const point = (x, y, z) => at(world(x, z), y);
const rect = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const localRing = (x, z, dx, dz) =>
  [
    [x - dx, z - dz],
    [x + dx, z - dz],
    [x + dx, z + dz],
    [x - dx, z + dz],
  ].map(([u, v]) => world(u, v));
const tower = localRing(...s.towerPlan, s.towerHalfSize, s.towerHalfSize);
const shade = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function plane(out, slot, w, loops, depth, color) {
  const [outside, ...holes] = loops,
    all = loops.flat();
  let offset = outside.length;
  const indices = triangulate(
    all.flat(),
    holes.map((hole) => {
      const i = offset;
      offset += hole.length;
      return i;
    }),
  );
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((index) => w.p(...all[index], depth)),
      w.normal,
      color,
    );
}

function opening(u, y, width, height, kind) {
  return { u, y, width, height, kind };
}
function shape({ u, y, width, height, kind }, lod, frame = 0) {
  const r = width * 0.5 + frame,
    bottom = y - frame,
    top = y + height + frame;
  if (!['arch', 'sideDoor', 'towerArch', 'ironFan', 'rearDoor'].includes(kind))
    return rect(u - r, bottom, u + r, top);
  const rise = Math.min(width * 0.36, height * 0.33),
    n = lod === 3 ? 16 : lod === 2 ? 10 : 6;
  const spring = y + height - rise;
  return [
    [u - r, bottom],
    [u + r, bottom],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [u + r * Math.cos(a), spring + (rise + frame) * Math.sin(a)];
    }),
  ];
}

function reveal(out, w, inside, outside, recess, projection, col) {
  const avg = planarMid(inside);
  for (const [i, [a, b]] of pairs(closed(inside)).entries()) {
    const j = (i + 1) % inside.length;
    const p = w.p(...avg),
      q = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      out,
      stone,
      [w.p(...a, recess), w.p(...b, recess), w.p(...b, projection), w.p(...a, projection)],
      p.map((v, k) => v - q[k]),
      c.sill,
    );
    face(
      out,
      stone,
      [
        w.p(...a, projection),
        w.p(...b, projection),
        w.p(...outside[j], projection),
        w.p(...outside[i], projection),
      ],
      w.normal,
      col,
    );
  }
}

function shutters(out, w, opening, depth, lod) {
  const { u, y, width, height } = opening;
  for (const d of [-1, 1]) {
    const center = u + d * width * 0.25,
      r = width * 0.245;
    panel(out, wood, w, center - r, center + r, y + 0.018, y + height - 0.023, depth, c.shutters);
    if (lod < 2) continue;
    for (const x of [center - r + 0.043, center + r - 0.043])
      panel(
        out,
        wood,
        w,
        x - 0.032,
        x + 0.032,
        y + 0.038,
        y + height - 0.041,
        depth + 0.015,
        c.shutterEdge,
      );
    for (let t = 0.21; t < height - 0.11; t += lod === 3 ? 0.16 : 0.33)
      panel(
        out,
        wood,
        w,
        center - r + 0.07,
        center + r - 0.07,
        y + t,
        y + t + 0.027,
        depth + 0.012,
        c.shutterEdge,
      );
  }
}

function detail(out, w, o, inner, outer, lod) {
  const { kind, u, y, width, height } = o;
  const isDoor = ['arch', 'sideDoor', 'rearDoor'].includes(kind);
  const recess = kind === 'towerArch' ? -0.93 : isDoor ? -0.39 : -0.2;
  const trim =
    kind === 'sideDoor' || kind === 'ironFan' ? c.rustic : kind === 'towerArch' ? c.pale : c.ashlar;
  const infill = isDoor ? wood : metal;
  const color = kind === 'arch' ? c.shutters : isDoor ? c.oak : c.glazing;
  const facing = lod === 0;
  if (facing) {
    plane(out, stone, w, [outer], 0.024, trim);
    plane(
      out,
      kind === 'shutter' ? wood : infill,
      w,
      [inner],
      0.044,
      kind === 'shutter' ? c.shutters : color,
    );
    return;
  }
  plane(out, infill, w, [inner], recess, color);
  reveal(out, w, inner, outer, recess, 0.04, trim);
  if (kind === 'shutter') shutters(out, w, o, 0.029, lod);
  if (kind === 'glass' || kind === 'shutter') {
    panel(
      out,
      stone,
      w,
      u - width * 0.5 - 0.16,
      u + width * 0.5 + 0.16,
      y - 0.17,
      y - 0.085,
      0.18,
      c.sill,
    );
    if (y < 4)
      panel(
        out,
        stone,
        w,
        u - width * 0.5 - 0.23,
        u + width * 0.5 + 0.23,
        y + height + 0.067,
        y + height + 0.235,
        0.167,
        c.sill,
      );
    if (lod >= 2 && kind === 'glass') {
      panel(
        out,
        wood,
        w,
        u - 0.028,
        u + 0.028,
        y + 0.05,
        y + height - 0.049,
        recess + 0.03,
        c.timber,
      );
      panel(
        out,
        wood,
        w,
        u - width * 0.5 + 0.052,
        u + width * 0.5 - 0.05,
        y + height * 0.43,
        y + height * 0.43 + 0.05,
        recess + 0.034,
        c.timber,
      );
    }
  }
  if ((isDoor || kind === 'ironFan') && lod >= 2) {
    const shifts = isDoor ? [-0.3, -0.16, 0, 0.16, 0.3] : [-0.36, -0.18, 0, 0.18, 0.36];
    for (const d of shifts)
      panel(
        out,
        infill,
        w,
        u + width * d - 0.031,
        u + width * d + 0.031,
        y + 0.074,
        y + height - (isDoor ? 0.54 : 0.42),
        recess + 0.012,
        isDoor ? c.timber : c.grille,
      );
  }
}

function facade(out, w, low, high, openings, lod, color) {
  const shapes = openings.map((o) => [
    shape(o, lod),
    shape(o, lod, o.kind === 'sideDoor' ? 0.23 : 0.14),
  ]);
  if (lod === 0) panel(out, plaster, w, 0, w.length, low, high, 0, color);
  else plane(out, plaster, w, [rect(0, low, w.length, high), ...shapes.map((p) => p[0])], 0, color);
  for (const [i, o] of openings.entries()) detail(out, w, o, ...shapes[i], lod);
}

function offsetRing(points, distance) {
  const sign = areaSign(points);
  return points.map((p, i) => {
    const a = edge(points[(i + points.length - 1) % points.length], p, sign).normal;
    const b = edge(p, points[(i + 1) % points.length], sign).normal;
    const s = distance / (1 + a[0] * b[0] + a[2] * b[2]);
    return [p[0] + (a[0] + b[0]) * s, p[1] + (a[2] + b[2]) * s];
  });
}

function hip(out, outer, low, inner, spine, col) {
  const points = [...outer, ...inner],
    indices = triangulate(points.flat(), inner.length ? [outer.length] : []);
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices
      .slice(i, i + 3)
      .map((k) => at(points[k], k < outer.length ? low : spine));
    face(out, roof, triangle, up, i % 3 === 0 ? col : shade(col, c.clayCool, 0.12));
  }
}

function fascia(out, outline, height, depth, accent) {
  const sign = areaSign(outline);
  for (const [a, b] of pairs(closed(outline))) {
    const w = edge(a, b, sign);
    panel(out, wood, w, 0, w.length, height - 0.24, height, 0, accent);
    face(
      out,
      wood,
      [
        w.p(0, height - 0.24),
        w.p(w.length, height - 0.24),
        w.p(w.length, height - 0.24, -depth),
        w.p(0, height - 0.24, -depth),
      ],
      [0, -1, 0],
      c.timber,
    );
  }
}

function wingRoofs(out, lod) {
  const ledge = offsetRing(outline, 0.67),
    courtLip = offsetRing(court, -0.14),
    spine = offsetRing(court, 4.18);
  hip(out, ledge, eave + 0.28, spine, ridge, c.clay);
  hip(out, spine, ridge, courtLip, eave + 1.0, c.clayCool);
  fascia(out, ledge, eave + 0.272, 0.68, c.eave);
  const cx = s.courtCenterPlan[0],
    cz = s.courtCenterPlan[1];
  const y = eave + 1.01,
    top = eave + 3.84;
  const spineNorth = point(cx, top, cz - 1.28),
    spineSouth = point(cx, top, cz + 1.28);
  const [nw, sw, se, ne] = courtLip;
  const [a, b, d, e] = [nw, ne, se, sw].map((p) => at(p, y));
  face(out, metal, [a, b, spineNorth], up, c.skyGlass);
  face(out, metal, [b, d, spineSouth, spineNorth], up, shade(c.skyGlass, c.steel, 0.18));
  face(out, metal, [d, e, spineSouth], up, c.skyGlass);
  face(out, metal, [e, a, spineNorth, spineSouth], up, shade(c.skyGlass, c.steel, 0.1));
  const size = lod === 0 ? 0.105 : 0.075;
  for (const [p, q] of [
    [a, spineNorth],
    [b, spineNorth],
    [d, spineSouth],
    [e, spineSouth],
    [spineNorth, spineSouth],
  ])
    beam(out, metal, p, q, size, size, c.steel);
  if (lod >= 1) {
    const portions = lod === 3 ? 11 : lod === 2 ? 8 : 4;
    for (const [p, q, r, t] of [
      [b, d, spineNorth, spineSouth],
      [e, a, spineSouth, spineNorth],
    ])
      for (let i = 1; i < portions; i++) {
        const u = i / portions;
        beam(
          out,
          metal,
          p.map((v, j) => mix(v, q[j], u)),
          r.map((v, j) => mix(v, t[j], u)),
          size,
          size,
          c.steel,
        );
      }
  }
  if (lod > 0)
    for (const [x, z, h] of [
      [-21, -9, 14.0],
      [-14, 15, 14.04],
      [15, -14, 14.72],
      [21, 6, 13.99],
      [7, 16, 14.42],
      [-8, -14, 14.75],
    ]) {
      const stack = localRing(x, z, 0.43, 0.56),
        lid = offsetRing(stack, 0.105);
      for (const [a, b] of pairs(closed(stack))) {
        const w = edge(a, b);
        panel(out, stone, w, 0, w.length, h - 3.12, h, 0, c.chimney);
      }
      hip(out, lid, h + 0.27, [], 0, c.clayCool);
      fascia(out, lid, h + 0.25, 0.14, c.eave);
    }
}

function walls(out, lod) {
  for (const [i, [a, b]] of pairs(closed(outline)).entries()) {
    const w = edge(a, b),
      len = w.length,
      openings = [];
    const n = i % 2 ? 7 : 9;
    for (let k = 0; k < n; k++) {
      const f = 0.085 + (0.83 * k) / (n - 1),
        u = f * len;
      if (i !== 0 || k !== 4) {
        if (i !== 3 || Math.abs(f - 0.6) > 0.12)
          openings.push(opening(u, 7.15, 1.44, 2.25, k % 3 === 1 ? 'glass' : 'shutter'));
      }
      if (
        i !== 0 &&
        (lod > 0 || i === 2 || k % 2 === 0) &&
        !(i === 2 && k === 4) &&
        !(i === 3 && Math.abs(f - 0.6) < 0.16)
      )
        openings.push(opening(u, 1.19, 1.47, 2.11, k % 3 === 1 ? 'glass' : 'shutter'));
    }
    if (i === 2) openings.push(opening(len * 0.5, 0, 1.96, 3.22, 'arch'));
    if (i === 0) openings.push(opening(len * 0.5, s.rearSillY, 1.99, 2.63, 'rearDoor'));
    if (i === 3) {
      const u = 0.6 * len;
      openings.push(opening(u, s.westSillY, 2.18, 2.29, 'sideDoor'));
      if (lod > 0) openings.push(opening(u, s.westSillY + 2.49, 1.8, 1.08, 'ironFan'));
    }
    facade(out, w, base, eave + 0.09, openings, lod, i === 0 ? c.wallCool : c.wall);
    panel(out, stone, w, 0, len, eave - 0.42, eave - 0.21, 0.065, c.sill);
    for (const side of [0, 1]) {
      for (let j = 0; j < (lod === 0 ? 5 : 12); j++) {
        const h = (eave - 0.39 - base) / (lod === 0 ? 5 : 12),
          thick = j % 2 === 0 ? 0.44 : 0.63;
        const start = side === 0 ? 0 : len - thick;
        panel(
          out,
          stone,
          w,
          start + 0.008,
          start + thick - 0.013,
          base + h * j + 0.01,
          base + h * (j + 1) - 0.019,
          0.026,
          c.sill,
        );
      }
    }
  }
}

function towerRoom(out, lod) {
  const brim = offsetRing(tower, 0.83),
    inset = offsetRing(tower, -2.41);
  hip(out, brim, towerEave + 0.24, inset, towerEave + 1.37, c.clayLit);
  hip(out, inset, towerEave + 1.37, [], 0, c.clay);
  fascia(out, brim, towerEave + 0.23, 0.88, c.eave);
  for (const [i, [a, b]] of pairs(closed(tower)).entries()) {
    const w = edge(a, b),
      len = w.length;
    const openings = Array.from({ length: 3 }, (_, j) =>
      opening(len * (0.225 + j * 0.275), 18.44 + towerLift, len * 0.182, 2.22, 'towerArch'),
    );
    for (let j = 0; j < 5; j++)
      openings.push(
        opening(len * (0.14 + j * 0.18), 15.84 + towerLift, len * 0.104, 1.51, 'glass'),
      );
    facade(out, w, eave - 0.05, towerEave + 0.05, openings, lod, c.tower);
    for (const [y, h, reach] of [
      [14.8, 0.2, 0.28],
      [15.14, 0.25, 0.4],
      [17.76, 0.27, 0.24],
    ])
      panel(out, stone, w, 0, len, y + towerLift, y + h + towerLift, reach, c.pale);
    const n = lod === 0 ? 7 : lod === 1 ? 9 : 12;
    for (let j = 0; j < n; j++) {
      const u = (len * (j + 0.5)) / n,
        r = len / (n * 5.6);
      const frame = [
        w.p(u - r, 14.38 + towerLift, 0.04),
        w.p(u + r, 14.38 + towerLift, 0.04),
        w.p(u + r * 1.06, 15.16 + towerLift, 0.37),
        w.p(u - r * 1.06, 15.16 + towerLift, 0.37),
      ];
      face(out, stone, frame, w.normal, j % 3 === 0 ? c.sill : c.pale);
      for (const side of [-1, 1]) {
        const x = u + side * r;
        face(
          out,
          stone,
          [
            w.p(x, 14.38 + towerLift, 0.02),
            w.p(x, 15.14 + towerLift, 0.02),
            w.p(x, 15.16 + towerLift, 0.37),
          ],
          [w.normal[2] * side, 0, -w.normal[0] * side],
          c.sill,
        );
      }
    }
    if (lod > 1 && i === 2) {
      const u = len * 0.5;
      panel(out, stone, w, u - 0.53, u + 0.53, 13.33, 14.81, 0.07, c.arch);
      panel(out, metal, w, u - 0.29, u + 0.29, 13.68, 14.58, 0.12, c.glazing);
    }
  }
}

function build(out, lod) {
  walls(out, lod);
  wingRoofs(out, lod);
  towerRoom(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
