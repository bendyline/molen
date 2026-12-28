/** Incheon's three joined, upward-flaring reverse shells and their approach over water. */
import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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

const plan = JSON.parse(readFileSync(new URL('../site-plan.json', import.meta.url), 'utf8'));
const roofY = 20;
export const skylightY = 21.12;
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
const concrete = [0.54, 0.54, 0.51];
const silver = [0.72, 0.76, 0.77];
const silverSeam = [0.43, 0.47, 0.48];
const roof = [0.52, 0.54, 0.55];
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
    const cladding = lower[0][1] >= 4.6;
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
  const perimeter = plan.basin;
  const inside = inset(perimeter, 0.977);
  prism(out, 'stone', perimeter, 0, 0.24, stone);
  prism(out, 'water', inside, 0.25, 0.45, water);
  for (let i = 0; i < perimeter.length; i++) {
    const next = (i + 1) % perimeter.length;
    prism(
      out,
      'stone',
      [perimeter[i], perimeter[next], inside[next], inside[i]],
      0.24,
      0.59,
      stone,
    );
  }
}

function approach(out, detail) {
  const [start, entry] = plan.footbridge;
  const [x, z] = entry;
  box(
    out,
    'stone',
    [start[0] - 2.55, 0.22, start[1] - 0.2],
    [start[0] + 2.55, 1.21, start[1] + 4.4],
    paving,
  );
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
  box(out, 'concrete', [x - 4.1, 0.45, z - 5.8], [x + 4.1, 3.8, z + 0.14], concrete);
  box(out, 'glass', [x - 3.1, 1.22, z + 0.13], [x + 3.1, 3.36, z + 0.27], glass);
  if (detail) {
    for (const offset of [-3.12, -1.05, 1.05, 3.12]) {
      box(
        out,
        'silver',
        [x + offset, 1.22, z + 0.23],
        [x + offset + 0.08, 3.41, z + 0.31],
        silverSeam,
      );
    }
  }
}

function inset(outline, scale) {
  const center = [0, 1].map(
    (axis) => outline.reduce((sum, point) => sum + point[axis], 0) / outline.length,
  );
  return outline.map((point) => point.map((value, i) => center[i] + (value - center[i]) * scale));
}

function shellLink(out) {
  const link = plan.roofLink;
  const at = (shape, y) => shape.map(([x, z]) => [x, y, z]);
  const lower = at(inset(link, 0.45), 9.2);
  const shoulder = at(inset(link, 0.74), 14.4);
  const top = at(link, roofY);
  loft(out, 'silver', [lower, shoulder, top], silver, { cap: false });
  face(out, 'concrete', [...lower].reverse(), concrete);
  return top;
}

function skylights(out) {
  for (const [x, z] of plan.skylights) {
    const base = [
      [x - 1.3, roofY, z + 0.9],
      [x + 1.3, roofY, z + 0.9],
      [x + 0.2, roofY, z - 1.25],
    ];
    const top = [x - 0.12, skylightY, z + 0.33];
    for (let i = 0; i < base.length; i++) {
      const triangle = [base[i], base[(i + 1) % base.length], top];
      out.addTriangle('silver', 'palette:#ffffff', triangle, normalFor(...triangle), uv, silver);
    }
  }
}

function build(out, sides, shape, detail) {
  basin(out);
  approach(out, detail);
  const caps = plan.bowls.map((bowl) => {
    const levels = rings(bowl, shape, sides);
    shell(out, bowl, levels, detail);
    return levels.at(-1);
  });
  caps.push(shellLink(out));
  roofCaps(out, caps);
  if (sides > 16) skylights(out);
}

export const buildTriBowl = (out) => build(out, 48, profile, true);
export const buildDistrict = (out) => build(out, 28, profile, false);
export const buildSkyline = (out) => build(out, 16, skylineProfile, false);
