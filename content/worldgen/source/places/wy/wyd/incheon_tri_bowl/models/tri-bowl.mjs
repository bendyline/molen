/** Incheon's three joined, upward-flaring reverse shells and their approach over water. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  silver: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.36 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.83, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'entrance glass',
    roughness: 0.25,
    metallic: 0.18,
  },
  water: {
    slot: 'wall',
    localRef: 'palette:#fefeff',
    name: 'reflection basin',
    roughness: 0.26,
    metallic: 0.12,
  },
};

const bowls = [
  { x: -18, z: -1, rx: 25, rz: 22.5, shiftX: 2.8, shiftZ: 1.8 },
  { x: 15.5, z: -13.5, rx: 18.5, rz: 16, shiftX: -2.6, shiftZ: 2.5 },
  { x: 15, z: 13.5, rx: 17, rz: 15.7, shiftX: -1.8, shiftZ: -2.7 },
];
const roofY = 20;
const profile = [
  [0.45, 0.26],
  [2.1, 0.32],
  [4.6, 0.49],
  [7.1, 0.64],
  [9.1, 0.74],
  [11.7, 0.84],
  [14.5, 0.92],
  [17.5, 0.98],
  [19.68, 1],
  [roofY, 1],
];
const skylineProfile = [profile[0], profile[2], profile[4], profile[6], profile[8], profile[9]];
const concrete = [0.51, 0.52, 0.49];
const silver = [0.72, 0.76, 0.77];
const silverSeam = [0.43, 0.47, 0.48];
const roof = [0.35, 0.39, 0.4];
const stone = [0.4, 0.39, 0.35];
const paving = [0.62, 0.58, 0.5];
const water = [0.105, 0.2, 0.215];
const glass = [0.14, 0.21, 0.24];
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];

function ringPoint(bowl, sample, a) {
  const [y, span] = sample;
  return [
    bowl.x + (1 - span) * bowl.shiftX + span * bowl.rx * Math.cos(a),
    y,
    bowl.z + (1 - span) * bowl.shiftZ - span * bowl.rz * Math.sin(a),
  ];
}

function rings(bowl, shape, sides) {
  return shape.map((sample) =>
    Array.from({ length: sides }, (_, i) => ringPoint(bowl, sample, (i * 2 * Math.PI) / sides)),
  );
}

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function shell(out, bowl, levels, detail) {
  const sides = levels[0].length;
  const cycle = 2 * Math.PI;
  for (let n = 1; n < levels.length; n++) {
    const lower = levels[n - 1];
    const upper = levels[n];
    const cladding = lower[0][1] >= 9.1;
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const muted = 1 - 0.025 * ((i + 2 * n) % 3);
      const corners = [lower[i], lower[j], upper[j], upper[i]];
      const tint = cladding ? silver : concrete;
      face(
        out,
        cladding ? 'silver' : 'concrete',
        corners,
        tint.map((part) => part * muted),
      );
      if (detail && cladding && n < levels.length - 1 && i % 2 === 0) {
        // Follow the existing facet so the panel seam remains in front of its host surface.
        const normal = normalFor(...corners.slice(0, 3));
        const at = (left, right, fraction) =>
          left.map((v, k) => v + (right[k] - v) * fraction + normal[k] * 0.035);
        const w = Math.min(0.021, (0.1 * sides) / (cycle * Math.min(bowl.rx, bowl.rz)));
        face(
          out,
          'silver',
          [
            at(lower[i], lower[j], 0.04),
            at(lower[i], lower[j], 0.04 + w),
            at(upper[i], upper[j], 0.04 + w),
            at(upper[i], upper[j], 0.04),
          ],
          silverSeam,
        );
      }
    }
  }
}

const side = (a, b, p) => (b[2] - a[2]) * (p[0] - a[0]) - (b[0] - a[0]) * (p[2] - a[2]);

// The three convex roof caps intersect. Partition each added cap outside the previous ones
// so the common flat roof has one facing surface even where the bowl volumes meet.
function outsideCap(subject, cap) {
  const outside = [];
  let inside = subject;
  for (let edge = 0; edge < cap.length && inside.length >= 3; edge++) {
    const a = cap[edge];
    const b = cap[(edge + 1) % cap.length];
    const keep = [];
    const cut = [];
    for (let i = 0; i < inside.length; i++) {
      const from = inside[i];
      const to = inside[(i + 1) % inside.length];
      const d0 = side(a, b, from);
      const d1 = side(a, b, to);
      (d0 >= 0 ? keep : cut).push(from);
      if (d0 >= 0 !== d1 >= 0 && Math.abs(d0) > 1e-8 && Math.abs(d1) > 1e-8) {
        const fraction = d0 / (d0 - d1);
        const p = from.map((value, axis) => value + (to[axis] - value) * fraction);
        keep.push(p);
        cut.push(p);
      }
    }
    if (cut.length >= 3) outside.push(cut);
    inside = keep;
  }
  return outside;
}

function roofCaps(out, caps) {
  for (let i = 0; i < caps.length; i++) {
    let pieces = [caps[i]];
    for (const prior of caps.slice(0, i))
      pieces = pieces.flatMap((piece) => outsideCap(piece, prior));
    for (const piece of pieces) {
      for (let j = 1; j + 1 < piece.length; j++) {
        const triangle = [piece[0], piece[j], piece[j + 1]];
        if (side(triangle[0], triangle[1], triangle[2]) <= 1e-5) continue;
        out.addTriangle('roof', 'palette:#ffffff', triangle, [0, 1, 0], uv, roof);
      }
    }
  }
}

function deck(out, a, b, width, y, slot, tint) {
  const [ax, az] = a;
  const [bx, bz] = b;
  const length = Math.hypot(bx - ax, bz - az);
  const dx = (((bz - az) / length) * width) / 2;
  const dz = (((ax - bx) / length) * width) / 2;
  const corners = [
    [ax + dx, az + dz],
    [ax - dx, az - dz],
    [bx - dx, bz - dz],
    [bx + dx, bz + dz],
  ];
  const top = corners.map(([x, z]) => [x, y, z]);
  const base = corners.map(([x, z]) => [x, y - 0.26, z]);
  face(out, slot, top, tint);
  for (let i = 0; i < corners.length; i++) {
    const j = (i + 1) % corners.length;
    face(out, slot, [base[i], base[j], top[j], top[i]], tint);
  }
  return [dx, dz];
}

function basin(out) {
  box(out, 'stone', [-53, 0, -38], [47, 0.2, 46], stone);
  box(out, 'water', [-52.4, 0.2, -37.4], [46.4, 0.46, 45.4], water);
  for (const x of [-53, 46.4]) box(out, 'stone', [x, 0.2, -38], [x + 0.6, 0.66, 46], stone);
  for (const z of [-38, 45.4]) box(out, 'stone', [-52.4, 0.2, z], [46.4, 0.66, z + 0.6], stone);
}

function approach(out, detail) {
  const start = [42, 45.4];
  const entry = [-15.3, 4];
  box(out, 'stone', [39.6, 0.26, 44.3], [44.8, 1.18, 47], paving);
  const [dx, dz] = deck(out, start, entry, 4.2, 1.22, 'stone', paving);
  if (detail) {
    for (const sign of [-1, 1]) {
      const aRail = [start[0] + sign * dx * 0.93, start[1] + sign * dz * 0.93];
      const bRail = [entry[0] + sign * dx * 0.93, entry[1] + sign * dz * 0.93];
      deck(out, aRail, bRail, 0.08, 2.08, 'silver', silverSeam);
      const steps = Math.ceil(Math.hypot(entry[0] - start[0], entry[1] - start[1]) / 3.8);
      for (let j = 0; j <= steps; j++) {
        const x = aRail[0] + ((bRail[0] - aRail[0]) * j) / steps;
        const z = aRail[1] + ((bRail[1] - aRail[1]) * j) / steps;
        box(out, 'silver', [x - 0.045, 1.21, z - 0.045], [x + 0.045, 2.02, z + 0.045], silverSeam);
      }
    }
  }
  box(out, 'concrete', [-19.4, 0.45, 2.9], [-10.9, 3.8, 8.7], concrete);
  box(out, 'glass', [-18.3, 1.22, 8.69], [-12.0, 3.36, 8.83], glass);
  if (detail) {
    for (const x of [-18.35, -16.3, -14.25, -12.02]) {
      box(out, 'silver', [x, 1.22, 8.8], [x + 0.08, 3.41, 8.88], silverSeam);
    }
  }
}

function build(out, sides, shape, detail) {
  basin(out);
  approach(out, detail);
  const caps = bowls.map((bowl) => {
    const levels = rings(bowl, shape, sides);
    shell(out, bowl, levels, detail);
    return levels.at(-1);
  });
  roofCaps(out, caps);
}

export const buildTriBowl = (out) => build(out, 48, profile, true);
export const buildDistrict = (out) => build(out, 28, profile, false);
export const buildSkyline = (out) => build(out, 16, skylineProfile, false);
