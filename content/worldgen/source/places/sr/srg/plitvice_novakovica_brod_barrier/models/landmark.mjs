import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../barrier-plan.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.97 },
  wetTimber: { slot: 'trim', graph: 'wood_plain', roughness: 0.99 },
  tufa: { slot: 'wall', graph: 'stone_travertine', roughness: 0.94, doubleSided: true },
  limestone: {
    slot: 'foundation',
    graph: 'stone_limestone_raw',
    roughness: 0.96,
    doubleSided: true,
  },
  plants: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.99, doubleSided: true },
  flow: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.41, doubleSided: true },
};

const boards = ['91816d', 'a28d71', 'a39780', '8a7862', 'a99275'].map(rgb);
const dark = rgb('675542');
const anchors = plan.centerline;
const length = anchors.at(-1).distance;
const halfWidth = plan.deckWidth / 2;

function routeAt(distance) {
  const right = anchors.findIndex((point, i) => i > 0 && point.distance >= distance);
  const end = right === -1 ? anchors.length - 1 : right;
  const [a, b] = [anchors[end - 1], anchors[end]];
  const run = b.distance - a.distance;
  const t = (distance - a.distance) / run;
  const blend = (u, v) => u + (v - u) * t;

  return {
    x: blend(a.x, b.x),
    z: blend(a.z, b.z),
    y: blend(plan.profile[end - 1][1], plan.profile[end][1]),
    sideX: -(b.z - a.z) / run,
    sideZ: (b.x - a.x) / run,
  };
}

function pointAt(distance, shoulder, lift = 0) {
  const { x, y, z, sideX, sideZ } = routeAt(distance);
  return [x + shoulder * sideX, y + lift, z + shoulder * sideZ];
}

function continuousDeck(out, a, b, color, inset = 0, lift = 0) {
  const line = [
    pointAt(a, -halfWidth + inset, lift),
    pointAt(a, halfWidth - inset, lift),
    pointAt(b, halfWidth - inset, lift),
    pointAt(b, -halfWidth + inset, lift),
  ];
  tri(out, 'timber', line[0], line[1], line[2], color);
  tri(out, 'timber', line[0], line[2], line[3], color);
}

export function buildBoardwalk(out, lod) {
  for (let i = 1; i < anchors.length; i++) {
    continuousDeck(
      out,
      i === 1 ? -0.12 : anchors[i - 1].distance,
      i === anchors.length - 1 ? length + 0.12 : anchors[i].distance,
      boards[i % boards.length],
      lod < 2 ? 0 : 0.035,
      lod < 2 ? 0 : -0.008,
    );
  }
  if (lod >= 2) {
    const spacing = lod === 2 ? 0.265 : 0.155;
    for (let i = 0; i < Math.floor(length / spacing); i++) {
      const distance = (i + 0.5) * spacing;
      const end = halfWidth + 0.028 * Math.sin(i * 2.13);
      const tint = boards[(i * 7 + Math.floor(i / 31)) % boards.length];
      beam(
        out,
        'timber',
        pointAt(distance, -end, -0.029),
        pointAt(distance, end, -0.029),
        spacing * 0.978,
        0.057,
        tint,
      );
    }
  }
  if (lod) {
    for (const side of [-1, 1]) {
      for (let i = 1; i < anchors.length; i++) {
        beam(
          out,
          'wetTimber',
          pointAt(anchors[i - 1].distance, halfWidth * side * 0.62, -0.13),
          pointAt(anchors[i].distance, halfWidth * side * 0.62, -0.13),
          0.12,
          0.16,
          dark,
        );
      }
      const interval = lod === 1 ? 6 : 2.72;
      for (let d = 1.5; d < length - 1.5; d += interval) {
        const upper = pointAt(d, halfWidth * side * 0.63, -0.16);
        const lower = [upper[0], upper[1] - 0.76, upper[2]];
        beam(out, 'wetTimber', lower, upper, 0.16, 0.16, dark);
      }
    }
  }
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (a) => Math.max(0, Math.min(1, a));
const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const outline = plan.outline;
const edges = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
const banks = plan.native.map((outer) => ({ outer }));
const channels = plan.branches.flatMap(({ rows }) => rows.slice(1).map((b, i) => [rows[i], b]));
const route = anchors.slice(1).map((b, i) => [
  [anchors[i].x, anchors[i].z, plan.profile[i][1]],
  [b.x, b.z, plan.profile[i + 1][1]],
]);
// Qualla HD 2026-11-27 z15 feature 35184520686874, © OpenStreetMap contributors
// (ODbL 1.0), checked 2026-12-26. The mapped steps continue beyond the timber deck.
// Keep crowns and grass clear of their width, including the coarser z13 line.
const steps = [[-45, 31], [-39, 30], [-34, 28], [-29, 24]];
const approach = steps.slice(1).map((b, i) => [steps[i], b]);
const loam = rgb('817e56'),
  wetRock = rgb('988373'),
  moss = rgb('586c35');
const water = rgb('4c8f87'),
  foam = rgb('f3f3dd');
const leaves = ['476331', '5e7837', '74834b', '889351', '9c9c5b'].map(rgb);
const frac = (p, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz));
};
function nearest(p, segments) {
  let result = { distance: Infinity, y: 0, width: 0 };
  for (const [a, b] of segments) {
    const t = frac(p, a, b),
      v = mix(a, b, t);
    const distance = Math.hypot(p[0] - v[0], p[1] - v[1]);
    if (distance < result.distance) result = { distance, y: v[2], width: v[3] };
  }
  return result;
}
const { origin, cols, rows, step, values } = plan.grid;
function stock([x, z]) {
  const u = Math.min(cols - 1, Math.max(0, (x - origin[0]) / step));
  const v = Math.min(rows - 1, Math.max(0, (z - origin[1]) / step));
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const sample = (a, b) => values[(j + b) * cols + i + a],
    lerp = (a, b, t) => a + (b - a) * t;
  return lerp(
    lerp(sample(0, 0), sample(1, 0), u - i),
    lerp(sample(0, 1), sample(1, 1), u - i),
    v - j,
  );
}
function grade(p) {
  const [x, z] = p,
    shore = banks.findIndex((q) => pointInPolygon(p, q));
  const close = nearest(p, channels),
    foot = nearest(p, route);
  const distance = nearest(p, edges).distance;
  const localStock = stock(p);
  const wall =
    localStock +
    smooth(distance / 6) * (0.12 * Math.sin(x * 0.7 + z * 0.33) + 0.09 * Math.sin(z * 0.71));
  const wet = shore >= 0 ? Math.min(wall, plan.stages[shore] - 0.28) : wall;
  const streamBed = close.y - 0.24 - 0.1 * Math.cos(z * 1.4 + x * 0.83);
  const shaped = wet + (streamBed - wet) * smooth((close.width + 3.6 - close.distance) / 3.35);
  const walkingBed = Math.min(shaped, foot.y - 0.21);
  return shaped + (walkingBed - shaped) * smooth((1.8 - foot.distance) / 0.86);
}
const cap = new MeshBufferBuilder();
cap.addCap(
  'wall',
  'palette:#ffffff',
  outline,
  [],
  () => 0,
  [0, 1, 0],
  () => [0, 0],
  [1, 1, 1],
);
const flat = cap.finalize();
const capPoint = (i) => [flat.positions[i * 3], flat.positions[i * 3 + 2]];
const triangles = [];
for (let i = 0; i < flat.indices.length; i += 3)
  triangles.push(Array.from(flat.indices.slice(i, i + 3), capPoint));
function groundPoint(p) {
  return [p[0], grade(p), p[1]];
}
function capTri(out, a, b, c, lod) {
  if (lod) {
    const ab = mix(a, b, 0.5),
      bc = mix(b, c, 0.5),
      ca = mix(c, a, 0.5);
    capTri(out, a, ab, ca, lod - 1);
    capTri(out, ab, b, bc, lod - 1);
    capTri(out, ca, bc, c, lod - 1);
    capTri(out, ab, bc, ca, lod - 1);
    return;
  }
  const center = mix(mix(a, b, 0.5), c, 1 / 3);
  const [x, z] = center,
    close = nearest(center, channels);
  const t = 0.5 + 0.5 * Math.sin(x * 0.74) * Math.sin(z * 0.58 - x * 0.4);
  const stone = mix(wetRock, loam, t * 0.64);
  const shade = mix(stone, moss, 0.76 * smooth((close.distance - close.width) / 2.7));
  tri(
    out,
    close.distance < close.width + 1.6 ? 'tufa' : 'limestone',
    groundPoint(a),
    groundPoint(b),
    groundPoint(c),
    shade,
  );
}
function belt(out) {
  for (const [a, b] of edges) {
    const count = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2.5));
    for (let i = 0; i < count; i++) {
      const p = mix(a, b, i / count),
        q = mix(a, b, (i + 1) / count);
      const [x, h, z] = groundPoint(p),
        [X, H, Z] = groundPoint(q);
      tri(out, 'limestone', [x, h, z], [X, H, Z], [X, -4, Z], wetRock);
      tri(out, 'limestone', [x, h, z], [X, -4, Z], [x, -4, z], wetRock);
    }
  }
}
function spill(out, { rows }, lod) {
  const along = [1, 2, 4, 5][lod],
    across = [1, 2, 4, 6][lod];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      d = Math.hypot(dx, dz);
    const left = [-dz / d, dx / d],
      fall = clamp((a[2] - b[2]) * 0.96);
    const point = (s, u) => {
      const [x, z, y, w] = mix(a, b, s);
      const bleed = u * w * (1 + 0.12 * Math.sin(i * 1.72 + s * 8));
      return [
        x + left[0] * bleed,
        y - 0.07 * u * u + 0.01 * Math.sin(i * 7 + s * 16 + u * 12) * fall,
        z + left[1] * bleed,
      ];
    };
    for (let s = 0; s < along; s++)
      for (let u = 0; u < across; u++) {
        const at = s / along,
          end = (s + 1) / along,
          left = -1 + (2 * u) / across,
          right = -1 + (2 * (u + 1)) / across;
        const [p, q, r, t] = [
          point(at, left),
          point(at, right),
          point(end, right),
          point(end, left),
        ];
        const color = mix(
          water,
          foam,
          clamp(fall * (0.5 + 0.47 * Math.sin(i * 5 + u * 0.9 + s * 0.73) ** 2) + 0.07),
        );
        tri(out, 'flow', p, q, r, color);
        tri(out, 'flow', p, r, t, color);
      }
  }
}
function foliage(out, lod) {
  for (const [j, [x, z, r]] of plan.plants.entries()) {
    if (lod === 0 && j % 3) continue;
    const p = [x, z];
    if (nearest(p, route).distance < 1.26 || nearest(p, approach).distance < 1.6 + r ||
      banks.some((b) => pointInPolygon(p, b))) continue;
    const y = grade(p),
      f = leaves[j % leaves.length];
    sphere(
      out,
      'plants',
      [x, y + 0.38 * r, z],
      [r * 0.77, r * 0.68, r * 0.72],
      f,
      lod > 1 ? 8 : 5,
      lod > 1 ? 4 : 3,
    );
    if (lod < 1) continue;
    for (let k = 0; k < [0, 6, 22, 35][lod]; k++) {
      const phase = k * 2.399963 + j * 0.91,
        d = r * (0.27 + 0.64 * (((k * 19) % 23) / 23));
      const dx = Math.cos(phase),
        dz = Math.sin(phase),
        x0 = x + dx * d,
        z0 = z + dz * d;
      if (nearest([x0, z0], route).distance < 1.06) continue;
      const sy = grade([x0, z0]) - 0.08,
        size = 0.42 + 0.97 * (((k * 13) % 19) / 19);
      const h = 0.07 + 0.04 * Math.cos(k * 1.13),
        a = [x0 + dz * h, sy, z0 - dx * h],
        b = [x0 - dz * h, sy, z0 + dx * h];
      const c = [x0 + 0.28 * dx, sy + size, z0 + 0.28 * dz];
      tri(out, 'plants', a, b, c, leaves[(j + k) % leaves.length]);
    }
  }
}
function reeds(out, lod) {
  const spacing = [4.3, 2.3, 1.12, 0.8][lod];
  let seed = 0;
  for (let x = -42; x < 49; x += spacing) {
    for (let z = -14; z < 32; z += spacing) {
      const p = [x + 0.38 * Math.cos(seed * 2.13), z + 0.52 * Math.sin(seed++ * 0.67)];
      const foot = nearest(p, route);
      if (
        !pointInPolygon(p, { outer: outline }) ||
        foot.distance < 1.07 ||
        nearest(p, approach).distance < 2.1 ||
        foot.distance > 9.1 ||
        banks.some((bank) => pointInPolygon(p, bank))
      )
        continue;
      const channel = nearest(p, channels);
      if (channel.distance < channel.width + 0.35) continue;
      const y = grade(p) - 0.06;
      const stems = [2, 3, 4, 6][lod];
      const health = 0.5 + 0.5 * Math.sin(x * 0.13 + z * 0.76);
      for (let index = 0; index < stems; index++) {
        const phase = index * 2.39 + seed * 0.63,
          ax = Math.cos(phase),
          az = Math.sin(phase);
        const h = 0.48 + health * 0.73 + index * 0.08;
        const dx = ax * 0.36,
          dz = az * 0.36,
          w = 0.064 + 0.025 * Math.sin(index * 1.3 + seed);
        const bx = p[0] + dx,
          bz = p[1] + dz;
        tri(
          out,
          'plants',
          [bx + az * w, y, bz - ax * w],
          [bx - az * w, y, bz + ax * w],
          [bx + dx * 0.64, y + h, bz + dz * 0.64],
          leaves[(seed + index) % leaves.length],
        );
      }
    }
  }
}
function build(out, lod) {
  for (const points of triangles) capTri(out, ...points, [1, 2, 3, 4][lod]);
  belt(out);
  for (const branch of plan.branches) spill(out, branch, lod);
  foliage(out, lod);
  reeds(out, lod);
  buildBoardwalk(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
