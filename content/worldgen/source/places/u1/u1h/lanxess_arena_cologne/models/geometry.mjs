/**
 * LANXESS Arena, Cologne-Deutz. Metres, y = 0 at the placement level, x along the short axis.
 * Rim, soffit, columns, arch shape, hanger nodes and roof anchors were measured in the open aerial
 * photograph of 10 August 2013 with a camera solved on the mapped arch feet and outline (see
 * reference-rights/open-review.md).
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.11 },
  frames: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.72, metallic: 0.11 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'arena curtain glass',
    roughness: 0.25,
    metallic: 0.15,
  },
};
const granite = rgb('838786');
const silver = rgb('c9ccca');
const metal = rgb('7d868a');
const column = rgb('5b6367');
const archWhite = rgb('dcdeda');
const soffit = rgb('8e2a2d');
const fascia = rgb('b03a38');
const glazing = ['465a62', '4c6169', '43565d', '51666d'].map(rgb);
const concrete = ['949996', 'a6aaa7', 'aaaca8', '9daba7'].map(rgb);
const roof = ['d3d3cf', 'd9d9d5', 'd6d5d1', 'cfd0cc'].map(rgb);
const baseY = -5.6;
export const arenaOutline = controls.bodyOutline;
export const archOutline = controls.archOutline;
export const attachedFoyerOutlines = controls.annexes.map((row) => row.outline);
const body = outwardRing(arenaOutline);
const hub = [2.1, 3.3];
const rim = [73, 86];
const EAVE = 28.4;
const GLASS_TOP = 25.3;
const GLASS_LEAN = 1.06;
/** Roof height against the share of the rim radius: a low cone with a rounded crown. */
const crown = [
  [1, 28.95],
  [0.8, 31.8],
  [0.55, 34.8],
  [0.3, 37],
  [0.12, 38],
];
const crownTop = 38.3;
const value = (source, values, p) => values[source.indexOf(p)];

function roofY(x, z) {
  const k = Math.hypot((x - hub[0]) / rim[0], (z - hub[1]) / rim[1]);
  const rows = [...crown, [0, crownTop]];
  for (let i = 1; i < rows.length; i++) {
    const [k0, y0] = rows[i - 1];
    const [k1, y1] = rows[i];
    if (k >= k1) return y1 + ((y0 - y1) * (k - k1)) / (k0 - k1);
  }
  return crownTop;
}

/** Point of the mapped wall line in one direction from the middle, with the ground there. */
function wallAt(angle) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const ring = controls.coreOutline;
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const [ax, az] = [ring[i][0] - hub[0], ring[i][1] - hub[1]];
    const [bx, bz] = [ring[j][0] - hub[0], ring[j][1] - hub[1]];
    const d = c * (bz - az) - s * (bx - ax);
    if (Math.abs(d) < 1e-9) continue;
    const r = (ax * (bz - az) - az * (bx - ax)) / d;
    const t = (ax * s - az * c) / d;
    if (r > 0 && t >= -1e-9 && t <= 1 + 1e-9)
      return { r, ground: controls.coreGrade[i] + (controls.coreGrade[j] - controls.coreGrade[i]) * t };
  }
  throw new Error(`no wall in direction ${angle}`);
}
/** Stations round the hall, walked so that faces ordered from one to the next look out. */
function stationsOf(count, turn = 0) {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.PI / 2 - ((i + turn) * 2 * Math.PI) / count;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const { r, ground } = wallAt(angle);
    return {
      ground,
      radius: r,
      wall: (y, k = 1, out = 0) => [hub[0] + c * (r * k + out), y, hub[1] + s * (r * k + out)],
      rim: (y, k = 1) => [hub[0] + c * rim[0] * k, y, hub[1] + s * rim[1] * k],
    };
  });
}

function foundations(out) {
  for (let i = 0; i < body.length; i++) {
    const a = body[i],
      b = body[(i + 1) % body.length];
    const [ga, gb] = [a, b].map((p) => value(arenaOutline, controls.bodyGrade, p) + 0.4);
    quad4(
      out,
      'granite',
      [a[0], baseY, a[1]],
      [b[0], baseY, b[1]],
      [b[0], gb, b[1]],
      [a[0], ga, a[1]],
      granite,
    );
  }
  for (const wing of controls.annexes) {
    const ring = outwardRing(wing.outline);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const [ga, gb] = [value(wing.outline, wing.grade, a), value(wing.outline, wing.grade, b)];
      quad4(
        out,
        'concrete',
        [a[0], ga - 0.33, a[1]],
        [b[0], gb - 0.33, b[1]],
        [b[0], wing.height, b[1]],
        [a[0], wing.height, a[1]],
        concrete[i % 4],
      );
    }
    for (const face of wing.roofTriangles) {
      const [a, b, c] = face.map((i) => [wing.outline[i][0], wing.height, wing.outline[i][1]]);
      tri(out, 'roof', a, b, c, silver);
    }
  }
}

const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);

/** Dark glass wall that leans out with the columns, over a low stone foot. */
function glassWall(out, stations, detail) {
  const near = detail === 'closeup' || detail === 'street';
  stations.forEach((a, i) => {
    const b = stations[(i + 1) % stations.length];
    const lowA = a.wall(a.ground + 0.35);
    const lowB = b.wall(b.ground + 0.35);
    const topA = a.wall(GLASS_TOP, GLASS_LEAN);
    const topB = b.wall(GLASS_TOP, GLASS_LEAN);
    quad4(out, 'granite', a.wall(baseY), b.wall(baseY), lowB, lowA, granite);
    quad4(out, 'glass', lowA, lowB, topB, topA, glazing[i % 4]);
    if (detail === 'skyline') return;
    // Frames lie just in front of the glass: five rails, and posts between the columns.
    const front = (t, h) => {
      const p = mix(mix(lowA, lowB, t), mix(topA, topB, t), h);
      const d = [p[0] - hub[0], p[2] - hub[1]];
      const l = Math.hypot(...d);
      return [p[0] + (d[0] / l) * 0.07, p[1], p[2] + (d[1] / l) * 0.07];
    };
    for (const h of detail === 'district' ? [0.33, 0.66, 0.985] : [0.17, 0.34, 0.51, 0.68, 0.85, 0.985])
      beam(out, 'frames', front(0, h), front(1, h), h > 0.9 ? 0.45 : 0.16, 0.14, metal);
    if (!near) return;
    const posts = detail === 'closeup' ? 4 : 2;
    for (let j = 0; j < posts; j++)
      beam(out, 'frames', front(j / posts, 0), front(j / posts, 0.985), 0.12, 0.14, metal);
  });
}

/** Round steel columns before the glass, leaning out from the ground to the red soffit.
 * They stand half a step aside of the arch, so that one is on either side of each arch leg. */
function columns(out, detail) {
  const count = 28;
  const sides = detail === 'closeup' ? 8 : 4;
  const radius = detail === 'district' ? 0.55 : 0.45;
  for (const station of stationsOf(count, 0.5)) {
    const low = station.wall(station.ground - 0.9, 1, 1.1);
    const high = station.wall(26.1, 1.082);
    if (sides === 4) {
      beam(out, 'steel', low, high, radius * 2, radius * 2, column);
      continue;
    }
    const axis = [high[0] - low[0], high[2] - low[2]];
    const l = Math.hypot(...axis);
    const [ox, oz] = [axis[0] / l, axis[1] / l];
    const at = (p, k) => {
      const t = (k * 2 * Math.PI) / sides;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return [p[0] + ox * u - oz * v, p[1], p[2] + oz * u + ox * v];
    };
    for (let k = 0; k < sides; k++)
      quad4(out, 'steel', at(low, k + 1), at(low, k), at(high, k), at(high, k + 1), column);
  }
}

function roofShell(out, stations, detail) {
  const rows = detail === 'skyline' ? [crown[0], crown[2], crown[4]] : crown;
  stations.forEach((a, i) => {
    const b = stations[(i + 1) % stations.length];
    // Red soffit from the top of the glass out to the rim, then a thin pale edge.
    quad4(out, 'steel', a.wall(GLASS_TOP, GLASS_LEAN), b.wall(GLASS_TOP, GLASS_LEAN), b.rim(EAVE), a.rim(EAVE), soffit);
    if (detail === 'skyline') quad4(out, 'steel', a.rim(EAVE), b.rim(EAVE), b.rim(crown[0][1]), a.rim(crown[0][1]), fascia);
    else {
      quad4(out, 'steel', a.rim(EAVE), b.rim(EAVE), b.rim(EAVE + 0.3), a.rim(EAVE + 0.3), fascia);
      quad4(out, 'roof', a.rim(EAVE + 0.3), b.rim(EAVE + 0.3), b.rim(crown[0][1]), a.rim(crown[0][1]), roof[1]);
    }
    for (let j = 1; j < rows.length; j++) {
      const [k0, y0] = rows[j - 1];
      const [k1, y1] = rows[j];
      quad4(out, 'roof', a.rim(y0, k0), b.rim(y0, k0), b.rim(y1, k1), a.rim(y1, k1), roof[(i + j) % 4]);
    }
    const [k, y] = rows.at(-1);
    tri(out, 'roof', a.rim(y, k), b.rim(y, k), [hub[0], crownTop, hub[1]], roof[1]);
  });
}

const arch = controls.arch;
const halfSpan = (arch.zSouth - arch.zNorth) / 2;
const mid = (arch.zSouth + arch.zNorth) / 2;
const yNorth = arch.northGround + 0.07;
const ySouth = arch.southGround + 0.07;
const rise = 74.64;
const section = 1.36;
/** Centre line of the arch: between an ellipse and a parabola, as measured in the photograph. */
function archPoint(angle) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const share = 0.38 * cos + 0.62 * cos * cos;
  const foot = yNorth + ((ySouth - yNorth) * (sin + 1)) / 2;
  return [rise * share + foot * (1 - share), mid + sin * halfSpan];
}
function archProfile(angle, depth = 0) {
  const h = 1e-3;
  const [y, z] = archPoint(angle);
  const [y0, z0] = archPoint(angle - h);
  const [y1, z1] = archPoint(angle + h);
  const l = Math.hypot(y1 - y0, z1 - z0);
  return [arch.x, y + ((z1 - z0) / l) * depth, z - ((y1 - y0) / l) * depth];
}
/** Arch point at a given distance along the hall. */
function archAt(z, depth = 0) {
  return archProfile(Math.asin((z - mid) / halfSpan), depth);
}
function archRing(angle) {
  const upper = archProfile(angle, section),
    lower = archProfile(angle, -section);
  const w = arch.halfWidth;
  return [
    [upper[0] - w, upper[1], upper[2]],
    [upper[0] + w, upper[1], upper[2]],
    [lower[0] + w, lower[1], lower[2]],
    [lower[0] - w, lower[1], lower[2]],
  ];
}
/** Box between two z lines, for the footings that carry the arch down into the ground. */
function footing(out, z, low, high) {
  const half = [arch.halfWidth + 0.35, 1.9];
  const ring = [
    [arch.x - half[0], z - half[1]],
    [arch.x - half[0], z + half[1]],
    [arch.x + half[0], z + half[1]],
    [arch.x + half[0], z - half[1]],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    quad4(out, 'granite', [a[0], low, a[1]], [b[0], low, b[1]], [b[0], high, b[1]], [a[0], high, a[1]], granite);
  });
  const top = ring.map(([x, zz]) => [x, high, zz]);
  quad4(out, 'granite', ...top, granite);
}

function archSteel(out, detail) {
  const segments =
    detail === 'skyline' ? 20 : detail === 'district' ? 30 : detail === 'street' ? 46 : 64;
  for (let i = 0; i < segments; i++) {
    const a = archRing(-Math.PI / 2 + (i * Math.PI) / segments);
    const b = archRing(-Math.PI / 2 + ((i + 1) * Math.PI) / segments);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(out, 'steel', a[k], a[j], b[j], b[k], archWhite);
    }
  }
  footing(out, arch.zNorth, arch.northFooting, yNorth + 0.45);
  footing(out, arch.zSouth, arch.southFooting, ySouth + 0.45);
  if (detail !== 'skyline')
    // Slender braces from each leg down to the ground on both sides.
    for (const [z, ground] of [
      [arch.zNorth, arch.northGround],
      [arch.zSouth, arch.southGround],
    ])
      for (const side of [-1, 1])
        for (const [y, spread] of [
          [15.5, 10],
          [19.7, 11.4],
        ]) {
          const toward = Math.sign(z);
          let angle = (toward * Math.PI) / 2;
          while (archPoint(angle)[0] < y) angle -= toward * 0.002;
          const p = archProfile(angle);
          beam(
            out,
            'steel',
            [arch.x + side * arch.halfWidth * 0.8, p[1], p[2]],
            [arch.x + side * spread, ground - 0.6, z - toward * 1.5],
            0.42,
            0.42,
            archWhite,
          );
        }
  // Eleven nodes, ten metres apart: one rod runs to the east row, one to the west row, crossing.
  const nodes = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];
  const kept = detail === 'skyline' ? nodes.filter((_, i) => i % 5 === 0) : nodes;
  const thick = detail === 'skyline' ? 0.4 : detail === 'district' ? 0.3 : 0.2;
  for (const node of kept) {
    const top = archAt(node + mid, -section);
    for (const side of [-1, 1]) {
      const z = Math.max(-51, Math.min(51, node - side * 12));
      const x = side * 22.7 * Math.sqrt(1 - (z / 54) ** 2);
      const foot = [arch.x + x, roofY(arch.x + x, z + mid), z + mid];
      beam(out, 'frames', top, foot, thick, thick, archWhite);
      if (detail !== 'closeup' && detail !== 'street') continue;
      const lean = mix(foot, top, 0.045);
      beam(out, 'frames', [foot[0], foot[1] - 0.3, foot[2]], lean, 0.7, 0.45, silver);
    }
  }
}

/** Openings where the legs pass the roof, and the plant along the crest. */
function roofFittings(out, detail) {
  if (detail === 'skyline') return;
  for (const side of [-1, 1]) {
    let angle = 0;
    while (archPoint(angle)[0] > roofY(arch.x, archPoint(angle)[1])) angle += side * 0.002;
    const z = archPoint(angle)[1];
    const corner = (x, dz, lift) => [arch.x + x, roofY(arch.x + x, z + dz) + lift, z + dz];
    const ring = [
      [-3.1, -4.6],
      [-3.1, 4.6],
      [3.1, 4.6],
      [3.1, -4.6],
    ];
    quad4(out, 'steel', ...ring.map(([x, dz]) => corner(x, dz, 0.12)), soffit);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % 4];
      beam(out, 'steel', corner(...a, 0.25), corner(...b, 0.25), 0.45, 0.6, silver);
    });
  }
  if (detail === 'district') return;
  for (let i = 0; i < 13; i++)
    for (const [x, tall] of [
      [-6.5, 1.7],
      [6, 1.9],
    ]) {
      const z = -45 + i * 7.4 + (x > 0 ? 2.6 : 0);
      const y = roofY(arch.x + x, z);
      for (const d of [-0.9, 0.9])
        beam(out, 'steel', [arch.x + x + d, y - 0.3, z], [arch.x + x + d, y + tall, z], 1.1, 1.1, silver);
    }
}

function build(out, detail) {
  const stations = stationsOf({ skyline: 20, district: 28, street: 42, closeup: 56 }[detail]);
  foundations(out);
  glassWall(out, stations, detail);
  if (detail !== 'skyline') columns(out, detail);
  roofShell(out, stations, detail);
  roofFittings(out, detail);
  archSteel(out, detail);
}
export const buildSkyline = layered((out) => build(out, 'skyline'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildStreet = layered((out) => build(out, 'street'));
export const buildCloseup = layered((out) => build(out, 'closeup'));
