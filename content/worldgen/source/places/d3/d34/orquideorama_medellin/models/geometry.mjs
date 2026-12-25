/**
 * Orquideorama on the honeycomb that OpenStreetMap maps for its roof: ten flowers of six roofed
 * hexagons around an open garden court. Each flower stands on six steel posts with a steel ring,
 * and a funnel of open pine slats widens from the ring to the court. Pale metal panels close
 * the outer edge. A planted bed lies around the posts of every flower, on the level floor.
 * Model x runs along a row of hexagons, and z runs across the rows.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pine: { graph: 'wood_vertical', slot: 'trim', roughness: 0.84, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.79, metallic: 0.05 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.77, metallic: 0.15 },
  sheet: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 1, metallic: 0 },
};

const pine = [0.6, 0.33, 0.19];
const pineDark = [0.47, 0.25, 0.15];
const pineShade = [0.4, 0.21, 0.13];
const daylight = [0.86, 0.86, 0.79];
const roofSheet = [0.74, 0.77, 0.75];
const panelMetal = [0.8, 0.82, 0.83];
const steel = [0.17, 0.2, 0.21];
const courtDark = [0.08, 0.09, 0.09];
const kerb = [0.56, 0.54, 0.48];
const soil = [0.15, 0.09, 0.055];
const leaves = [
  [0.15, 0.28, 0.08],
  [0.09, 0.2, 0.07],
  [0.27, 0.38, 0.12],
];
const blossoms = [
  [0.68, 0.17, 0.3],
  [0.58, 0.07, 0.08],
  [0.8, 0.6, 0.16],
  [0.74, 0.42, 0.55],
];

// Hexagon side and the ten open courts, in axial steps, from the mapped outline.
const side = 4.614;
const apothem = (side * Math.sqrt(3)) / 2;
const hubs = [
  [4, 1],
  [-4, 4],
  [4, -6],
  [-2, -2],
  [-1, 2],
  [-3, 1],
  [-2, 5],
  [3, -3],
  [2, 0],
  [0, -1],
];
const directions = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
];
const key = (q, r) => q + '/' + r;
const petals = hubs.flatMap(([q, r]) =>
  directions.map(([dq, dr]) => ({ q: q + dq, r: r + dr, dq, dr })),
);
const inner = new Set([...petals.map(({ q, r }) => key(q, r)), ...hubs.map(([q, r]) => key(q, r))]);
const plan = (q, r) => [side * Math.sqrt(3) * (q + r / 2), side * 1.5 * r];

// Heights by proportion to the mapped hexagon in the photographs.
// The posts go down far enough for the uneven open terrain.
const foot = -3.5;
const ringLow = 4.7;
const ringHigh = 5.5;
const ringRadius = 2.75;
const ceiling = 13.7;
const rise = 0.45;
const roofTop = 15.2;
const edgeTop = 15.65;
// Planted bed under a flower: in the photograph of 2008 it is about 1.6 times as wide as the posts.
const bedRadius = 4.1;

const corner = (center, radius, y, i) => {
  const a = ((30 + 60 * i) * Math.PI) / 180;
  return [center[0] + radius * Math.cos(a), y, center[1] + radius * Math.sin(a)];
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function bothSides(out, material, points, front, back) {
  face(out, material, points, front);
  face(out, material, [...points].reverse(), back);
}

function hexagon(out, material, ring, tint) {
  out.addConvexPolygon(
    material,
    'palette:#ffffff',
    ring,
    normalFor(...ring.slice(0, 3)),
    (p) => [p[0] / 5, p[2] / 5],
    tint,
  );
}

function petal(out, { q, r, dq, dr }, detail) {
  const center = plan(q, r);
  const [ex, ez] = plan(dq, dr).map((v) => v / (2 * apothem));
  // The ceiling climbs from the court to the outer side of the flower.
  const under = (x, z, lift = 0) =>
    ceiling + lift + (rise * ((x - center[0]) * ex + (z - center[1]) * ez)) / apothem;
  const ceil = (radius, lift) =>
    Array.from({ length: 6 }, (_, i) => {
      const p = corner(center, radius, 0, i);
      return [p[0], under(p[0], p[2], lift), p[2]];
    });
  hexagon(
    out,
    'roof',
    Array.from({ length: 6 }, (_, i) => corner(center, side, roofTop, 5 - i)),
    roofSheet,
  );
  if (detail) hexagon(out, 'steel', ceil(side, 0.3), steel);
  if (detail < 2) hexagon(out, 'pine', ceil(detail ? side - 0.22 : side, 0), pine);
  else {
    // Pine slats with daylight between them.
    hexagon(out, 'sheet', ceil(side - 0.24, 0.1), daylight);
    const pitch = 0.56;
    const count = Math.floor((apothem - 0.24) / pitch);
    for (let j = -count; j <= count; j++) {
      const e = j * pitch;
      const at = (d, s) => {
        const half = side - 0.24 - Math.abs(d) / Math.sqrt(3);
        const x = center[0] + ex * d - ez * s * half;
        const z = center[1] + ez * d + ex * s * half;
        return [x, under(x, z), z];
      };
      const w = 0.19;
      face(out, 'pine', [at(e - w, -1), at(e + w, -1), at(e + w, 1), at(e - w, 1)], j % 2 ? pine : pineDark);
    }
  }
  for (let i = 0; i < 6; i++) {
    const [nq, nr] = directions[(i + 1) % 6];
    if (inner.has(key(q + nq, r + nr))) {
      // Edge of the open court above the funnel.
      if (!detail || nq !== -dq || nr !== -dr) continue;
    }
    const [a, b] = [corner(center, side, 0, i), corner(center, side, 0, i + 1)];
    const court = nq === -dq && nr === -dr;
    const low = court ? 0 : -0.12;
    const top = court || !detail ? roofTop : edgeTop;
    const panel = [
      [a[0], under(a[0], a[2], low), a[2]],
      [a[0], top, a[2]],
      [b[0], top, b[2]],
      [b[0], under(b[0], b[2], low), b[2]],
    ];
    face(out, 'steel', panel, court ? steel : panelMetal);
    if (!court && detail) {
      const back = panel.map((p) => [...p]).reverse();
      for (const p of back) if (p[1] < roofTop) p[1] = roofTop;
      face(out, 'steel', back, panelMetal);
    }
  }
}

/** Three-sided post without ends for the far level. */
function post(out, [x, , z]) {
  const at = (y, i) => corner([x, z], 0.3, y, 2 * i);
  for (let i = 0; i < 3; i++)
    face(out, 'steel', [at(foot, i), at(ringLow, i), at(ringLow, i + 1), at(foot, i + 1)], steel);
}

function trunk(out, center, detail) {
  const ringCorner = (radius, y, i) => corner(center, radius, y, i);
  for (let i = 0; i < 6; i++) {
    if (!detail && i % 3 === 0) post(out, ringCorner(ringRadius - 0.2, 0, i));
    if (detail)
      tube(
        out,
        'steel',
        ringCorner(ringRadius - 0.2, foot, i),
        ringCorner(ringRadius - 0.2, ringLow + 0.05, i),
        0.17,
        steel,
        detail === 2 ? 8 : 4,
      );
    if (detail) {
      const band = [
        ringCorner(ringRadius, ringLow, i),
        ringCorner(ringRadius, ringHigh, i),
        ringCorner(ringRadius, ringHigh, i + 1),
        ringCorner(ringRadius, ringLow, i + 1),
      ];
      const back = [0, 1, 2, 3].map((n) =>
        ringCorner(ringRadius - 0.35, n === 1 || n === 2 ? ringHigh : ringLow, n > 1 ? i + 1 : i),
      );
      face(out, 'steel', band, steel);
      face(out, 'steel', [...back].reverse(), steel);
      face(out, 'steel', [band[3], back[3], back[0], band[0]], steel);
    }
    // Funnel side from the ring to the edge of the court.
    const low = [ringCorner(ringRadius, detail ? ringHigh : ringLow, i), ringCorner(ringRadius, detail ? ringHigh : ringLow, i + 1)];
    const high = [corner(center, side, ceiling - rise, i), corner(center, side, ceiling - rise, i + 1)];
    if (detail < 2) {
      const wall = [low[0], high[0], high[1], low[1]];
      const tint = i % 2 ? pine : pineDark;
      if (detail) bothSides(out, 'pine', wall, tint, pineShade);
      else face(out, 'pine', wall, tint);
      continue;
    }
    const rows = 20;
    for (let n = 0; n < rows; n++) {
      const [t0, t1] = [n / rows, (n + 0.66) / rows];
      const slat = [mix(low[0], high[0], t0), mix(low[0], high[0], t1), mix(low[1], high[1], t1), mix(low[1], high[1], t0)];
      bothSides(out, 'pine', slat, (n + i) % 2 ? pine : pineDark, pineShade);
    }
    // Dark struts on the folds.
    tube(out, 'steel', low[0], high[0], 0.09, steel, 4);
  }
  if (!detail) {
    // From afar the open court is a dark hexagon in the roof.
    hexagon(out, 'steel', Array.from({ length: 6 }, (_, i) => corner(center, side, roofTop - 0.3, 5 - i)), courtDark);
    hexagon(out, 'pine', Array.from({ length: 6 }, (_, i) => corner(center, ringRadius, ringLow, i)), pineShade);
  }
}

/** Rounded clump of leaves or blossoms: a skirt, a narrower crown and a blunt top. */
function clump(out, [x, y, z], radius, height, turn, tint, sides = 5) {
  const at = (scale, lift, i) => {
    const a = turn + (2 * Math.PI * i) / sides;
    return [x + radius * scale * Math.cos(a), y + height * lift, z + radius * scale * Math.sin(a)];
  };
  const crown = tint.map((v) => v * 1.18);
  const top = [x, y + height, z];
  for (let i = 0; i < sides; i++) {
    face(out, 'sheet', [at(1, 0, i), at(0.86, 0.58, i), at(0.86, 0.58, i + 1), at(1, 0, i + 1)], tint);
    triangle(out, [at(0.86, 0.58, i), top, at(0.86, 0.58, i + 1)], crown);
  }
}

function triangle(out, points, tint) {
  out.addTriangle(
    'sheet',
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    tint,
  );
}

/** Long arching leaves around one root, as on the bromeliads and palms of the beds. */
function tuft(out, [x, y, z], reach, height, turn, tint, blades) {
  for (let i = 0; i < blades; i++) {
    const a = turn + (2 * Math.PI * i) / blades;
    const [cx, cz] = [Math.cos(a), Math.sin(a)];
    // Every second leaf hangs lower and reaches further.
    const [far, tall] = i % 2 ? [reach * 1.12, height * 0.68] : [reach * 0.9, height];
    const at = (d, lift, s) => [x + cx * d * far - cz * s, y + lift * tall, z + cz * d * far + cx * s];
    const wide = 0.055 + reach * 0.045;
    const leaf = [at(0.04, 0, -wide * 0.5), at(0.5, 1, -wide), at(0.5, 1, wide), at(0.04, 0, wide * 0.5)];
    const tip = [leaf[1], at(1, 0.72, 0), leaf[2]];
    bothSides(out, 'sheet', leaf, tint, tint.map((v) => v * 0.7));
    triangle(out, tip, tint);
    triangle(out, [...tip].reverse(), tint.map((v) => v * 0.7));
  }
}

function bed(out, [x, z], index, detail) {
  const turn = index * 0.7;
  const spot = (r, a, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  if (detail < 2) {
    clump(out, [x, -0.3, z], bedRadius, 1.35, turn, leaves[index % 2], 6);
    return;
  }
  const sides = 12;
  const rim = (r, y, i) => spot(r, turn + (2 * Math.PI * i) / sides, y);
  for (let i = 0; i < sides; i++) {
    const [r, s] = [bedRadius, bedRadius - 0.26];
    face(out, 'sheet', [rim(r, -0.6, i), rim(r, 0.13, i), rim(r, 0.13, i + 1), rim(r, -0.6, i + 1)], kerb);
    face(out, 'sheet', [rim(r, 0.13, i), rim(s, 0.13, i), rim(s, 0.13, i + 1), rim(r, 0.13, i + 1)], kerb);
    triangle(out, [rim(s, 0.13, i), [x, 0.38, z], rim(s, 0.13, i + 1)], soil);
  }
  // Low plants along the rim: leaves, blossoms over leaves, and spiky rosettes in turn.
  const count = 10;
  for (let i = 0; i < count; i++) {
    const a = turn + (2 * Math.PI * (i + 0.5)) / count;
    const wave = (i * 7 + index * 3) % 5;
    const root = spot(3.02 + wave * 0.07, a, 0.1);
    if (i % 3 === 2) {
      tuft(out, root, 0.78, 0.5 + wave * 0.03, a, blossoms[(index + i) % 4], 5);
      continue;
    }
    clump(out, root, 0.62 + wave * 0.03, 0.44 + wave * 0.05, a, leaves[(i + index) % 3]);
    if (i % 3 === 0)
      clump(out, [root[0], 0.42, root[2]], 0.46, 0.36 + wave * 0.03, a + 0.5, blossoms[(index + i) % 4]);
  }
  // Shrubs and a palm between the posts.
  for (const [k, r] of [0.95, 1.35].entries()) {
    const a = turn + 0.9 + k * 2.6;
    const tall = 1.15 + ((index + k) % 3) * 0.25;
    const green = (index + k + 1) % 3;
    clump(out, spot(r, a, 0.15), 0.86 - k * 0.1, tall, a, leaves[green], 6);
    clump(out, spot(r + 0.55, a + 0.6, 0.15), 0.62, tall * 0.62, a + 0.4, leaves[(green + 1) % 3], 6);
    clump(out, spot(r + 0.2, a - 0.75, 0.15), 0.56, tall * 0.74, a + 0.9, leaves[(green + 2) % 3], 6);
  }
  tuft(out, spot(1.25, turn + 5.4, 0.25), 1.35, 1.75 + (index % 3) * 0.25, turn, leaves[index % 2 ? 2 : 0], 8);
}

function build(out, detail) {
  for (const cell of petals) petal(out, cell, detail);
  for (const [index, [q, r]] of hubs.entries()) {
    trunk(out, plan(q, r), detail);
    // The canopy hides the beds from afar.
    if (detail) bed(out, plan(q, r), index, detail);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
