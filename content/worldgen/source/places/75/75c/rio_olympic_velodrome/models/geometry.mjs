import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { radiusX, radiusZ } from './footprint-controls.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.8, metallic: 0.08 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.12 },
  glaze: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.11 },
  ribbon: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.74, metallic: 0.07 },
};
const tones = {
  pale: rgb('d3d6d6'),
  rim: rgb('eef1f2'),
  roof: [rgb('d8d2c6'), rgb('d3ccbf'), rgb('dcd7cc'), rgb('cfc8ba'), rgb('d6d0c3')],
  concrete: rgb('a2a59e'),
  pavers: rgb('a8aba5'),
  shadow: rgb('23272a'),
  plinth: rgb('54585d'),
  wall: rgb('34363a'),
  panel: rgb('383a3e'),
  glass: rgb('2b3a42'),
};
const tau = 2 * Math.PI;
const blend = (a, b, u) => a + (b - a) * u;
const interpolate = (a, b, u) => a.map((p, i) => blend(p, b[i], u));
function face(out, slot, pts, dir, color) {
  for (let i = 1; i < pts.length - 1; i++) {
    let p = [pts[0], pts[i], pts[i + 1]];
    let n = normalFor(...p);
    if (n.every((v) => v === 0)) continue;
    if (n.reduce((sum, v, j) => sum + v * dir[j], 0) < 0) {
      p = [p[0], p[2], p[1]];
      n = n.map((v) => -v);
    }
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}
function ellipse(a, y, r = 1) {
  return [Math.cos(a) * radiusX * r, y, Math.sin(a) * radiusZ * r];
}
function fullRing(n, at) {
  return Array.from({ length: n }, (_, i) => at((-tau * i) / n));
}
// Lower outer edge of the white rim, solved from two aerial photographs of 2016 on the mapped plan:
// about 10 m high at the north and south ends, 18 to 19 m on the long east and west sides.
const yEave = (a) =>
  14.83 -
  0.48 * Math.cos(a) -
  4.58 * Math.cos(2 * a) -
  0.15 * Math.cos(3 * a) -
  0.37 * Math.cos(4 * a) +
  0.14 * Math.sin(a) -
  0.89 * Math.sin(2 * a) +
  0.47 * Math.sin(3 * a);
const [bandLow, bandHigh] = [5.5, 7.45];
const rimInner = 0.946;
const roofEdge = 0.94;
const crest = 24.95;
/** Height of the membrane; r runs from the middle (0) to its edge (1). */
function roofHeight(x, z) {
  const a = Math.atan2(z / radiusZ, x / radiusX);
  const r = Math.min(1, Math.hypot(x / radiusX, z / radiusZ) / roofEdge);
  return crest + (yEave(a) + 1.05 - crest) * r ** 2.28 - 1.6 * (r - r * r) * Math.sin(a);
}

function shell(out, detail) {
  const n = detail > 1 ? 96 : detail === 1 ? 52 : 24;
  const band = (r, y) => fullRing(n, (a) => ellipse(a, typeof y === 'number' ? y : y(a), r));
  const rim = (r, h) => band(r, (a) => yEave(a) + h);
  loft(out, 'base', [band(0.985, -2.0), band(0.985, bandLow + 0.01)], tones.plinth, { cap: false });
  loft(
    out,
    'base',
    [band(0.985, bandLow), band(0.996, bandLow), band(0.996, bandHigh), band(0.985, bandHigh)],
    tones.pale,
    { cap: false },
  );
  for (let i = 0; i < n; i++) {
    const a = (-tau * i) / n,
      b = a - tau / n,
      middle = (a + b) / 2;
    face(
      out,
      'wall',
      [
        ellipse(a, bandHigh - 0.01, 0.985),
        ellipse(b, bandHigh - 0.01, 0.985),
        ellipse(b, yEave(b) - 1.0, 0.985),
        ellipse(a, yEave(a) - 1.0, 0.985),
      ],
      [Math.cos(middle), 0, Math.sin(middle)],
      i % 2 ? tones.wall : tones.panel,
    );
  }
  // Ledge, dark glazed gap and soffit under the wide white rim.
  if (detail > 0)
    loft(out, 'trim', [rim(0.985, -1.01), rim(0.968, -1.0)], tones.shadow, { cap: false });
  loft(out, 'glaze', [rim(0.968, -1.0), rim(0.97, -0.05)], tones.glass, { cap: false });
  if (detail > 0)
    loft(out, 'trim', [rim(0.97, -0.06), rim(1.0, -0.06)], tones.shadow, { cap: false });
  loft(out, 'trim', [rim(1.0, -0.07), rim(1.0, 0.22), rim(rimInner, 1.12)], tones.rim, { cap: false });
  loft(out, 'trim', [rim(rimInner, 1.12), rim(roofEdge, 1.05)], tones.shadow, { cap: false });

  // Membrane laid in strips along the long axis.
  const [strips, steps] = detail > 1 ? [36, 18] : detail === 1 ? [18, 10] : [10, 8];
  const [reachX, reachZ] = [radiusX * roofEdge, radiusZ * roofEdge];
  const across = (i) => -reachZ * Math.cos((Math.PI * i) / strips);
  const at = (z, u) => {
    const half = reachX * Math.sqrt(Math.max(0, 1 - (z / reachZ) ** 2));
    const x = -half * Math.cos(Math.PI * u);
    return [x, roofHeight(x, z), z];
  };
  for (let i = 0; i < strips; i++) {
    const [z0, z1] = [across(i), across(i + 1)];
    const tone = tones.roof[(i * 3) % tones.roof.length];
    for (let k = 0; k < steps; k++) {
      const [u, v] = [k / steps, (k + 1) / steps];
      face(out, 'roof', [at(z0, u), at(z0, v), at(z1, v), at(z1, u)], [0, 1, 0], tone);
    }
  }
  if (detail > 1) smallWindows(out);
}

/** Small square windows in the dark base, singly and in pairs. */
function smallWindows(out) {
  for (let i = 0; i < 74; i++) {
    if (i % 5 === 3) continue;
    const a = 0.31 + (i * tau) / 74 + (i % 3 ? 0.012 : -0.012);
    const half = 0.26 / Math.hypot(radiusX * Math.sin(a), radiusZ * Math.cos(a));
    face(
      out,
      'glaze',
      [
        ellipse(a - half, 2.25, 0.9862),
        ellipse(a + half, 2.25, 0.9862),
        ellipse(a + half, 2.8, 0.9862),
        ellipse(a - half, 2.8, 0.9862),
      ],
      [Math.cos(a), 0, Math.sin(a)],
      tones.shadow,
    );
  }
}

/** Point outside the wall: angle on the plan ellipse and distance along its normal. */
function beside(a, away, y) {
  const nx = Math.cos(a) / radiusX,
    nz = Math.sin(a) / radiusZ;
  const l = Math.hypot(nx, nz);
  return [radiusX * Math.cos(a) + (nx / l) * away, y, radiusZ * Math.sin(a) + (nz / l) * away];
}

/** Concrete ramp round the west side from an end entrance down to the ground; `end` -1 is north. */
function longRamp(out, end, detail) {
  const degrees = [186, 180, 176, 170, 164, 158, 152, 146, 140, 134, 128, 121, 114];
  const middle = [3.3, 3.7, 3.9, 3.2, 3.2, 3.5, 3.9, 4.6, 5.1, 5.4, 6.4, 7.4, 8.0];
  const angle = (d) => (end < 0 ? (d * Math.PI) / 180 : ((180 - d) * Math.PI) / 180);
  const landing = 2;
  const pick = (i) => (detail === 0 && i % 2 && i !== landing ? undefined : i);
  const nodes = degrees.map((_, i) => pick(i)).filter((i) => i !== undefined);
  const height = (i) =>
    i <= landing ? 5.95 : 5.95 - (5.85 * (degrees[landing] - degrees[i])) / (degrees[landing] - degrees.at(-1));
  const half = 1.6;
  const p = (i, side, h) => beside(angle(degrees[i]), middle[i] + side * half, height(i) + h);
  for (let k = 0; k + 1 < nodes.length; k++) {
    const [i, j] = [nodes[k], nodes[k + 1]];
    const m = (angle(degrees[i]) + angle(degrees[j])) / 2;
    const outward = [Math.cos(m), 0, Math.sin(m)];
    face(out, 'base', [p(i, -1, 0), p(j, -1, 0), p(j, 1, 0), p(i, 1, 0)], [0, 1, 0], tones.pavers);
    if (detail > 0)
      face(
        out,
        'base',
        [p(i, -1, -0.5), p(j, -1, -0.5), p(j, 1, -0.5), p(i, 1, -0.5)],
        [0, -1, 0],
        tones.concrete,
      );
    for (const side of [-1, 1]) {
      const look = outward.map((v) => v * side);
      face(out, 'base', [p(i, side, -0.5), p(j, side, -0.5), p(j, side, 0.12), p(i, side, 0.12)], look, tones.concrete);
      if (detail === 0 || (detail === 1 && side < 0)) continue;
      for (const h of detail > 1 ? [0.5, 1.05] : [1.05])
        beam(out, 'trim', p(i, side, h), p(j, side, h), 0.06, 0.06, tones.pale);
      for (const u of detail > 1 ? [0, 0.33, 0.67] : []) {
        const foot = interpolate(p(i, side, 0.1), p(j, side, 0.1), u);
        beam(out, 'trim', foot, [foot[0], foot[1] + 0.98, foot[2]], 0.07, 0.07, tones.pale);
      }
    }
    if (detail > 0 && j % 2 === 0 && height(j) > 1.6) {
      const [x, y, z] = p(j, 0, -0.48);
      box(out, 'base', [x - 0.35, -1.6, z - 0.35], [x + 0.35, y, z + 0.35], tones.concrete);
    }
  }
}

/** Dark glazed bays between white posts in the pale band, and the landing before them. */
function endEntrance(out, end, detail) {
  const angle = (d) => (end < 0 ? (d * Math.PI) / 180 : ((180 - d) * Math.PI) / 180);
  for (const [from, to] of [
    [180.5, 186.6],
    [187.6, 194.0],
    [195.6, 201.6],
  ]) {
    const n = detail > 0 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [angle(blend(from, to, i / n)), angle(blend(from, to, (i + 1) / n))];
      face(
        out,
        'glaze',
        [
          ellipse(a, bandLow + 0.42, 0.998),
          ellipse(b, bandLow + 0.42, 0.998),
          ellipse(b, bandHigh - 0.03, 0.998),
          ellipse(a, bandHigh - 0.03, 0.998),
        ],
        [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
        tones.glass,
      );
    }
  }
  // The landing runs along the bays and joins the ramp.
  const edge = [
    [178, 5.3],
    [186, 4.9],
    [194, 4.7],
    [199, 1.6],
    [199, -0.6],
    [186, -0.6],
    [178, -0.6],
  ];
  const ring = edge.map(([d, away]) => beside(angle(d), away, 0));
  const top = (q) => [q[0], 5.93, q[2]];
  const low = (q) => [q[0], 5.4, q[2]];
  for (let i = 1; i + 1 < ring.length; i++) {
    face(out, 'base', [ring[0], ring[i], ring[i + 1]].map(top), [0, 1, 0], tones.pavers);
    face(out, 'base', [ring[0], ring[i], ring[i + 1]].map(low), [0, -1, 0], tones.concrete);
  }
  for (let i = 0; i < 4; i++) {
    const [p, q] = [ring[i], ring[i + 1]];
    const look = [p[0] + q[0] - 2 * end * 62, 0, p[2] + q[2]];
    face(out, 'base', [low(p), low(q), top(q), top(p)], look, tones.concrete);
    if (detail > 0 && i > 0 && i < 4) {
      for (const h of detail > 1 ? [0.5, 1.05] : [1.05])
        beam(out, 'trim', [p[0], 5.93 + h, p[2]], [q[0], 5.93 + h, q[2]], 0.06, 0.06, tones.pale);
      beam(out, 'trim', [q[0], 5.9, q[2]], [q[0], 7, q[2]], 0.07, 0.07, tones.pale);
    }
  }
  if (detail > 0)
    for (const d of [188, 196]) {
      const [x, , z] = beside(angle(d), 3.2, 0);
      box(out, 'base', [x - 0.35, -1.6, z - 0.35], [x + 0.35, 5.41, z + 0.35], tones.concrete);
    }
}

/** Straight open stair from a door bay in the band to the ground; `side` -1 is east. */
function sideStair(out, side, detail) {
  const [half, near, far, top] = [4.0, 55.7, 65.4, 5.95];
  const wide = half - 0.6;
  const z = (d) => side * d;
  const bays = detail > 0 ? [[-wide, -1.5], [-1.1, 1.1], [1.5, wide]] : [[-wide, wide]];
  for (const [x0, x1] of bays)
    face(
      out,
      'glaze',
      [
        [x0, top, z(56.12)],
        [x1, top, z(56.12)],
        [x1, bandHigh - 0.05, z(56.12)],
        [x0, bandHigh - 0.05, z(56.12)],
      ],
      [0, 0, side],
      tones.glass,
    );
  const count = detail > 1 ? 30 : detail === 1 ? 10 : 2;
  const [headEnd, foot] = [near + 1.7, far];
  face(
    out,
    'base',
    [[-half, top, z(near)], [half, top, z(near)], [half, top, z(headEnd)], [-half, top, z(headEnd)]],
    [0, 1, 0],
    tones.pavers,
  );
  const rail = [[near + 0.6, top], [headEnd, top], [foot, 0.1]];
  for (let i = 0; i < count; i++) {
    const [d0, d1] = [blend(headEnd, foot, i / count), blend(headEnd, foot, (i + 1) / count)];
    const [h0, h1] = [blend(top, 0, i / count), blend(top, 0, (i + 1) / count)];
    face(out, 'base', [[-half, h0, z(d0)], [half, h0, z(d0)], [half, h1, z(d0)], [-half, h1, z(d0)]], [0, 0, side], tones.concrete);
    face(out, 'base', [[-half, h1, z(d0)], [half, h1, z(d0)], [half, h1, z(d1)], [-half, h1, z(d1)]], [0, 1, 0], tones.pavers);
  }
  // Raking underside and stringers.
  const under = (d) => (d < headEnd ? top - 0.55 : blend(top - 0.55, -0.55, (d - headEnd) / (foot - headEnd)));
  for (const [d0, d1] of [[near, headEnd], [headEnd, foot]]) {
    face(
      out,
      'base',
      [[-half, under(d0), z(d0)], [half, under(d0), z(d0)], [half, under(d1), z(d1)], [-half, under(d1), z(d1)]],
      [0, -1, -side * 0.5],
      tones.concrete,
    );
    for (const x of [-half, half])
      face(
        out,
        'base',
        [[x, under(d0), z(d0)], [x, under(d1), z(d1)], [x, under(d1) + 0.6, z(d1)], [x, under(d0) + 0.6, z(d0)]],
        [Math.sign(x), 0, 0],
        tones.pale,
      );
  }
  if (detail < 2) return;
  for (const x of [-half, -half / 2, 0, half / 2, half]) {
    for (let i = 0; i + 1 < rail.length; i++) {
      const [[d0, h0], [d1, h1]] = [rail[i], rail[i + 1]];
      beam(out, 'trim', [x, h0 + 1, z(d0)], [x, h1 + 1, z(d1)], 0.06, 0.06, tones.pale);
      beam(out, 'trim', [x, h0, z(d0)], [x, h0 + 1, z(d0)], 0.07, 0.07, tones.pale);
    }
    beam(out, 'trim', [x, -0.1, z(foot - 0.1)], [x, 1.1, z(foot - 0.1)], 0.07, 0.07, tones.pale);
  }
  for (const x of [-half + 0.5, half - 0.5])
    box(out, 'base', [x - 0.2, -1.6, Math.min(z(headEnd - 0.4), z(headEnd))], [x + 0.2, top - 0.5, Math.max(z(headEnd - 0.4), z(headEnd))], tones.concrete);
}

function deckBetween(out, start, end, width, detail) {
  const dx = end[0] - start[0],
    dz = end[2] - start[2],
    length = Math.hypot(dx, dz);
  const offset = [dz / length, 0, -dx / length];
  const edge = (point, side, h) =>
    point.map((p, i) => p + ((offset[i] * width) / 2) * side + (i === 1 ? h : 0));
  const p = edge(start, -1, 0),
    q = edge(end, -1, 0),
    r = edge(end, 1, 0),
    s = edge(start, 1, 0);
  face(out, 'base', [p, q, r, s], [0, 1, 0], tones.pavers);
  for (const sign of [-1, 1]) {
    const outward = offset.map((n) => n * sign);
    const a = edge(start, sign, -0.32),
      b = edge(end, sign, -0.32);
    const c = edge(end, sign, 0.19),
      d = edge(start, sign, 0.19);
    face(out, 'base', [a, b, c, d], outward, tones.concrete);
    if (detail > 0) {
      beam(out, 'trim', edge(start, sign, 1.1), edge(end, sign, 1.1), 0.06, 0.066, tones.pale);
      for (const u of [0.05, 0.23, 0.41, 0.59, 0.77, 0.95]) {
        const v = interpolate(start, end, u);
        beam(out, 'trim', edge(v, sign, 0.1), edge(v, sign, 1.1), 0.075, 0.074, tones.pale);
      }
    }
  }
}

const rotunda = [50.0, 58.53];
function around(a, y, r) {
  return [rotunda[0] + r * Math.cos(a), y, rotunda[1] + r * 0.92 * Math.sin(a)];
}
function museumRamp(out, detail) {
  const n = detail > 1 ? 52 : detail === 1 ? 31 : 15;
  const start = 1.9,
    end = 12.0;
  const walk = (u) => around(blend(start, end, u), blend(0.03, 6.66, u), 8.25);
  const side = (u, offset, h) =>
    around(blend(start, end, u), blend(0.03, 6.66, u) + h, 8.25 + offset);
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n,
      m = (i + 0.5) / n;
    face(
      out,
      'base',
      [side(u, -1.57, 0), side(v, -1.57, 0), side(v, 1.57, 0), side(u, 1.57, 0)],
      [0, 1, 0],
      tones.pavers,
    );
    const a = blend(start, end, m);
    for (const direction of [-1, 1]) {
      const offset = direction * 1.57;
      const low = -0.38,
        high = direction === 1 ? 0.58 : 0.11;
      face(
        out,
        'base',
        [side(u, offset, low), side(v, offset, low), side(v, offset, high), side(u, offset, high)],
        [Math.cos(a) * direction, 0, Math.sin(a) * direction],
        tones.concrete,
      );
      if (detail > 0 && direction === 1) {
        beam(out, 'trim', side(u, offset, 0.94), side(v, offset, 0.94), 0.055, 0.057, tones.pale);
      }
    }
    if (detail > 0 && i % 3 === 0) {
      beam(out, 'trim', side(u, 1.55, 0.51), side(u, 1.55, 0.95), 0.065, 0.067, tones.pale);
    }
  }
  box(out, 'glaze', [48.42, -0.61, 56.9], [51.59, 8.52, 60.28], tones.glass);
  box(out, 'trim', [48.24, 8.51, 56.7], [51.77, 8.81, 60.46], tones.concrete);
  const top = walk(1);
  deckBetween(out, top, [46.35, 6.73, 40.76], 3.04, detail);
  deckBetween(out, [48.24, -0.4, 72.57], walk(0), 3.38, detail);
  if (detail > 0)
    for (const [x, z, y] of [
      [55.2, 57.1, 3.15],
      [48.2, 65.61, 4.25],
      [44.3, 55.63, 4.68],
    ]) {
      box(out, 'base', [x - 0.47, -1.29, z - 0.5], [x + 0.47, y, z + 0.5], tones.concrete);
    }
}

function museumRibbon(out, start, height, colors, detail) {
  const count = detail > 1 ? 25 : detail === 1 ? 17 : 9;
  const y = (u, v) => 0.28 + height * u + (v - 0.5) * 2.05 * Math.sin(Math.PI * u);
  const point = (u, v, r) =>
    around(
      start + 1.13 * u + (v - 0.5) * (0.12 + 0.62 * Math.sin(Math.PI * u)),
      y(u, v),
      r + 0.7 * u + 0.42 * Math.sin(Math.PI * u),
    );
  const openings = [
    [0.3, 0.135, 0.32],
    [0.68, 0.153, 0.36],
  ];
  const hole = (u, mid, width, depth) => {
    const t = (u - mid) / width;
    return Math.sqrt(Math.max(0, 1 - t * t)) * depth;
  };
  for (let i = 0; i < count; i++) {
    const u = i / count,
      v = (i + 1) / count,
      a = start + (1.13 * (u + v)) / 2;
    const opening = openings.find(([mid, width]) => Math.abs((u + v) / 2 - mid) < width);
    const left = opening ? hole(u, ...opening) : 0,
      right = opening ? hole(v, ...opening) : 0;
    const tone = colors[Math.min(colors.length - 1, Math.floor(u * colors.length))];
    for (const thickness of detail > 0 ? [0, -0.19] : [0]) {
      const r = 10.2 + thickness;
      const dir = thickness < 0 ? -1 : 1;
      const radial = [Math.cos(a) * dir, 0, Math.sin(a) * dir];
      if (detail > 0 && opening) {
        face(
          out,
          'ribbon',
          [point(u, 0, r), point(v, 0, r), point(v, 0.5 - right, r), point(u, 0.5 - left, r)],
          radial,
          tone,
        );
        face(
          out,
          'ribbon',
          [point(u, 0.5 + left, r), point(v, 0.5 + right, r), point(v, 1, r), point(u, 1, r)],
          radial,
          tone,
        );
      } else {
        face(
          out,
          'ribbon',
          [point(u, 0, r), point(v, 0, r), point(v, 1, r), point(u, 1, r)],
          radial,
          tone,
        );
      }
    }
  }
}

function entries(out, detail) {
  const panels = [
    [-0.53, 12.73, ['6e86ca', '9679ac', 'df9caa']],
    [1.06, 9.73, ['5a98a3', '328a94', '8bbca4']],
    [2.65, 10.81, ['6c65a0', '8375b4', 'b17fb5']],
    [4.1, 12.21, ['d69a73', 'c77275', 'd3879a']],
  ];
  museumRamp(out, detail);
  for (const [a, h, tints] of panels) museumRibbon(out, a, h, tints.map(rgb), detail);
  const westFront = [40.4, 51.2];
  for (let i = 0; i < (detail > 0 ? 10 : 5); i++) {
    const n = detail > 0 ? 10 : 5;
    const x0 = blend(...westFront, i / n),
      x1 = blend(...westFront, (i + 1) / n) - 0.1;
    const z = (x) => radiusZ * Math.sqrt(1 - (x / radiusX) ** 2) + 0.07;
    face(
      out,
      'glaze',
      [
        [x0, 6.74, z(x0)],
        [x1, 6.74, z(x1)],
        [x1, 10.77, z(x1)],
        [x0, 10.77, z(x0)],
      ],
      [0, 0, 1],
      tones.glass,
    );
  }
}

function build(out, detail) {
  shell(out, detail);
  for (const end of [-1, 1]) {
    endEntrance(out, end, detail);
    longRamp(out, end, detail);
    sideStair(out, end, detail);
  }
  entries(out, detail);
}
export const buildModel = (out) => build(out, 2);
export const buildMaster = buildModel;
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
