import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plan = JSON.parse(readFileSync(new URL('../barbara-layout.json', import.meta.url)));
const { outline, east, south, roofParts } = plan;
const white = 'palette:#ffffff';
const stone = rgb('c3b9a5');
const ashlar = rgb('aca79b');
const cut = rgb('d4cbb9');
const inner = rgb('7e7665');
const lead = rgb('676970');
const slate = rgb('555d67');
const slateLight = rgb('606975');
const copper = rgb('638a7b');
const glass = rgb('404b4b');
const oak = rgb('514134');
const gold = rgb('a48a51');

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82, metallic: 0.13 },
  // The geometry supplies the mullions and traceries. The muted insert retains its tint.
  glazing: { slot: 'trim', graph: 'metal_painted', roughness: 0.53 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
};

const rotate = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function geographic(out) {
  const wrap = (name) => (slot, ref, points, normal, uv, color) =>
    out[name](slot, ref, points.map(rotate), rotate(normal), uv, color);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}

function face(out, slot, points, color, uv) {
  const method = points.length === 3 ? 'addTriangle' : 'addQuad';
  out[method](slot, uv ? 'metric:uv' : white, points, normalFor(...points), uv ?? [], color);
}

function cap(out, slot, points, y, color) {
  const indices = earcut(points.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((index) => [points[index][0], y, points[index][1]]);
    if (normalFor(...tri)[1] < 0) tri.reverse();
    face(out, slot, tri, color);
  }
}

function wallFrame(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (b[0] - a[0]) / length,
    v = (b[1] - a[1]) / length;
  return {
    length,
    at: (t, y, depth = 0) => [a[0] + t * u + depth * v, y, a[1] + t * v - depth * u],
  };
}

function panel(out, slot, at, left, right, base, top, depth, color) {
  if (right <= left || top <= base) return;
  face(
    out,
    slot,
    [at(left, base, depth), at(left, top, depth), at(right, top, depth), at(right, base, depth)],
    color,
  );
}

function cutArch(
  out,
  { at, center, half, sill, spring, apex, steps, detail, glassSlot = 'glazing', relief = 0.11 },
) {
  const shape = (i) => {
    const u = (2 * i) / steps - 1;
    const t = 1 - Math.abs(u);
    return [center + u * half, spring + (apex - spring) * t * (1 + 0.54 * (1 - t))];
  };
  panel(
    out,
    glassSlot,
    at,
    center - half,
    center + half,
    sill,
    spring,
    relief,
    glassSlot === 'timber' ? oak : glass,
  );
  for (let i = 0; i < steps; i++) {
    const [l, y] = shape(i),
      [r, h] = shape(i + 1);
    face(
      out,
      glassSlot,
      [at(l, spring, relief), at(l, y, relief), at(r, h, relief), at(r, spring, relief)].filter(
        (_, j) => !((i === 0 && j === 1) || (i === steps - 1 && j === 3)),
      ),
      glassSlot === 'timber' ? oak : glass,
    );
    if (detail)
      face(
        out,
        'trim',
        [
          at(l, y, relief + 0.035),
          at(l, y + 0.22, relief + 0.035),
          at(r, h + 0.22, relief + 0.035),
          at(r, h, relief + 0.035),
        ],
        cut,
      );
  }
  if (!detail) return;
  const left = center - half,
    right = center + half;
  panel(out, 'trim', at, left - 0.15, left, sill, spring, relief + 0.035, cut);
  panel(out, 'trim', at, right, right + 0.15, sill, spring, relief + 0.035, cut);
  panel(out, 'trim', at, left - 0.17, right + 0.17, sill - 0.16, sill, relief + 0.047, cut);
  if (glassSlot === 'timber') return;
  const mullions = detail >= 3 ? [-0.53, 0, 0.53] : [0];
  for (const offset of mullions) {
    const u = center + half * offset;
    panel(
      out,
      'trim',
      at,
      u - 0.047,
      u + 0.047,
      sill,
      spring + (apex - spring) * (1 - Math.abs(offset)) * 0.85,
      relief + 0.05,
      ashlar,
    );
  }
  if (detail >= 3) {
    panel(
      out,
      'trim',
      at,
      left + 0.07,
      right - 0.07,
      spring - 0.13,
      spring - 0.045,
      relief + 0.05,
      inner,
    );
    const transom = sill + (spring - sill) * 0.49;
    panel(
      out,
      'trim',
      at,
      left + 0.07,
      right - 0.07,
      transom,
      transom + 0.078,
      relief + 0.052,
      ashlar,
    );
    for (const offset of [-0.52, 0.52]) {
      beam(
        out,
        'trim',
        at(center + offset * half, spring, relief + 0.06),
        at(center + offset * half * 0.48, apex - 0.38, relief + 0.06),
        0.091,
        0.07,
        ashlar,
      );
    }
  }
}

function trimOutline(loop, tolerance) {
  const vertices = loop.slice(0, -1);
  for (let i = 1; i < vertices.length - 1; i++) {
    const [x, z] = vertices[i],
      [a, b] = vertices[i - 1],
      [c, d] = vertices[i + 1];
    const distance =
      Math.abs((x - a) * (d - b) - (z - b) * (c - a)) / Math.max(0.01, Math.hypot(c - a, d - b));
    if (distance < tolerance) {
      vertices.splice(i, 1);
      i--;
    }
  }
  return vertices;
}

const podium = -4.55;
const aisleTop = 15.85;
const naveTop = 26.1;

function outerWalls(out, tier) {
  const ring = trimOutline(outline, [1.2, 0.46, 0.18, 0.045][tier]);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const { at, length } = wallFrame(ring[i], ring[j]);
    panel(out, 'wall', at, 0, length, podium, aisleTop, 0, stone);
    if (tier && length > 1.62) {
      panel(out, 'trim', at, 0, length, aisleTop - 0.3, aisleTop, 0.064, cut);
      if (tier >= 2) panel(out, 'trim', at, 0, length, 4.34, 4.57, 0.063, ashlar);
    }
  }
  cap(out, 'slate', ring, aisleTop, lead);
  if (!tier) return;
  for (const sign of [-1, 1]) {
    const z = sign < 0 ? -20.74 : 20.84;
    for (let i = 0; i < 8; i++) {
      const x = -24.2 + i * 5.29;
      const a = sign < 0 ? [x - 2.1, z] : [x + 2.1, z];
      const b = sign < 0 ? [x + 2.1, z] : [x - 2.1, z];
      cutArch(out, {
        at: wallFrame(a, b).at,
        center: 2.1,
        half: 1.11,
        sill: 6.58,
        spring: 11.89,
        apex: 14.2,
        steps: tier >= 2 ? 8 : 4,
        detail: tier,
        relief: 0.1,
      });
    }
  }
  for (const i of [5, 9, 11, 13, 15, 18, 22, 24, 28]) {
    if (tier === 1 && (i === 5 || i === 18 || i === 24)) continue;
    const { at, length } = wallFrame(outline[i], outline[i + 1]);
    if (length < 1.6) continue;
    cutArch(out, {
      at,
      center: length * 0.5,
      half: Math.min(0.95, length * 0.32),
      sill: 5.61,
      spring: 10.65,
      apex: 13.59,
      steps: tier >= 2 ? 8 : 4,
      detail: tier,
      relief: 0.15,
    });
  }
}

function upperRing(tier) {
  const z = 12.18,
    start = 9.38,
    end = 30.08;
  const sides = [6, 8, 12, 16][tier];
  return [
    [-27.17, -z],
    [-27.17, z],
    ...Array.from({ length: sides + 1 }, (_, i) => {
      const angle = (Math.PI * i) / sides;
      return [start + (end - start) * Math.sin(angle), z * Math.cos(angle)];
    }),
  ];
}

function nave(out, tier) {
  const ring = upperRing(tier).reverse();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const { at, length } = wallFrame(a, b);
    panel(out, 'wall', at, 0, length, aisleTop - 0.04, naveTop, 0, stone);
    if (!tier || (a[0] === -27.17 && b[0] === -27.17)) continue;
    panel(out, 'trim', at, 0, length, naveTop - 0.44, naveTop, 0.13, cut);
    const count = Math.max(1, Math.round(length / 5.12));
    if (length < 5.1 && i % 2) continue;
    if (length < 1.1) continue;
    for (let j = 0; j < count; j++) {
      const center = (length * (j + 0.5)) / count;
      cutArch(out, {
        at,
        center,
        half: Math.min(1.54, (length * 0.31) / count),
        sill: 17.89,
        spring: 22.1,
        apex: 24.65,
        steps: tier >= 2 ? 10 : 4,
        detail: tier,
      });
    }
  }
  cap(out, 'slate', ring, naveTop, lead);
}

function tent(out, { outline: eaves, center, top, color, tier }) {
  const eave = naveTop + 0.02;
  const steps = [3, 5, 7, 11][tier];
  const roof = (t, i) => {
    const [x, z] = eaves[i];
    const remaining = Math.max(0.009, 1 - t);
    return [center + (x - center) * remaining, eave + (top - eave) * t * t, z * remaining];
  };
  for (let i = 0; i < eaves.length; i++) {
    const j = (i + 1) % eaves.length;
    const edge = roof(0, j).map((n, axis) => n - roof(0, i)[axis]);
    const length = Math.hypot(...edge);
    const horizontal = (point) => ((point[0] - center) * edge[0] + point[2] * edge[2]) / length;
    const midpoint = (t) => roof(t, i).map((n, axis) => (n + roof(t, j)[axis]) * 0.5);
    let course = 0;
    for (let s = 0; s < steps; s++) {
      const a = s / steps,
        b = (s + 1) / steps;
      const corners = [roof(a, i), roof(a, j), roof(b, j), roof(b, i)];
      const nextCourse =
        course + Math.hypot(...midpoint(b).map((n, axis) => n - midpoint(a)[axis]));
      const uv = corners.map((p, k) => [horizontal(p), k < 2 ? course : nextCourse]);
      if (normalFor(...corners)[1] < 0) {
        corners.reverse();
        uv.reverse();
      }
      face(out, 'slate', corners, color, uv);
      course = nextCourse;
    }
    if (tier < 2) continue;
    for (let s = 0; s < steps; s++) {
      beam(out, 'metal', roof(s / steps, i), roof((s + 1) / steps, i), 0.082, 0.082, lead);
    }
  }
  loft(
    out,
    'metal',
    [
      radialRing(top - 0.42, 0.28, 0.28, 6, [center, 0]),
      radialRing(top + 0.8, 0.12, 0.12, 6, [center, 0]),
      radialRing(top + 2.1, 0.032, 0.032, 6, [center, 0]),
    ],
    tier ? gold : lead,
  );
}

function pinnacle(out, x, z, base, scale, tier) {
  const sides = tier >= 2 ? 8 : 4;
  const rings =
    tier === 1
      ? [
          [0, 0.63],
          [1.12, 0.42],
          [3.39, 0.035],
        ]
      : [
          [0, 0.63],
          [0.18, 0.63],
          [0.47, 0.47],
          [1.12, 0.42],
          [2.68, 0.2],
          [3.39, 0.035],
        ];
  loft(
    out,
    'trim',
    rings.map(([h, r]) => radialRing(base + h * scale, r * scale, r * scale, sides, [x, z])),
    cut,
  );
  if (tier < 3) return;
  for (const dx of [-0.39, 0.39]) {
    for (const dz of [-0.39, 0.39]) {
      beam(
        out,
        'trim',
        [x + dx * scale, base + 1.18 * scale, z + dz * scale],
        [x + dx * scale * 0.9, base + 2.08 * scale, z + dz * scale * 0.9],
        0.13,
        0.13,
        cut,
      );
    }
  }
}

function archBrace(out, x, z1, z2, y1, y2, width, tier) {
  const steps = [2, 3, 7, 10][tier];
  const profile = (t) => {
    const y = y1 + (y2 - y1) * t;
    return [z1 + (z2 - z1) * t, y + 1.27, y - 0.17 + 1.69 * t * (1 - t)];
  };
  for (let i = 0; i < steps; i++) {
    const [z, top, low] = profile(i / steps),
      [u, nextTop, nextLow] = profile((i + 1) / steps);
    const l = x - width * 0.5,
      r = x + width * 0.5;
    const sides = [
      [
        [l, low, z],
        [l, nextLow, u],
        [l, nextTop, u],
        [l, top, z],
      ],
      [
        [r, nextLow, u],
        [r, low, z],
        [r, top, z],
        [r, nextTop, u],
      ],
      [
        [l, top, z],
        [l, nextTop, u],
        [r, nextTop, u],
        [r, top, z],
      ],
      [
        [r, low, z],
        [r, nextLow, u],
        [l, nextLow, u],
        [l, low, z],
      ],
    ];
    for (const points of sides)
      face(out, 'trim', z1 < z2 ? points : points.reverse(), i % 2 ? cut : stone);
  }
}

function flyingButtresses(out, tier) {
  const samples = tier === 0 ? [-22, -6, 11] : [-21.05, -15.77, -10.49, -5.21, 0.09, 5.35, 10.63];
  for (const sign of [-1, 1]) {
    for (const x of samples) {
      const z = sign * 21.04;
      box(out, 'trim', [x - 0.56, 15.55, z - 0.68], [x + 0.56, 22.53, z + 0.68], stone);
      if (tier) {
        box(out, 'trim', [x - 0.71, 21.66, z - 0.73], [x + 0.71, 22.01, z + 0.73], cut);
        box(out, 'wall', [x - 0.42, 22.5, z - 0.45], [x + 0.42, 25.02, z + 0.45], ashlar);
        pinnacle(out, x, z, 25.0, 1, tier);
      }
      archBrace(out, x, z - sign * 0.1, sign * 11.7, 20.46, 24.68, 0.65, tier);
      if (tier >= 2) archBrace(out, x, z - sign * 0.1, sign * 11.78, 15.96, 20.05, 0.63, tier);
      if (tier >= 1) pinnacle(out, x, sign * 12.15, naveTop - 0.1, 0.69, tier);
      if (tier >= 2 && Math.round(x) % 3 !== 0) {
        const a = [x - 2.35, 15.9, sign * 20.64],
          b = [x + 2.35, 15.9, sign * 20.64];
        const c = [x, 18.04, sign * 17.53];
        const points = sign > 0 ? [b, c, a] : [a, c, b];
        face(out, 'metal', points, copper);
      }
    }
  }
  if (!tier) return;
  for (const angle of [-1.2, -0.69, 0, 0.69, 1.2]) {
    const cx = 17.1 + 18.0 * Math.cos(angle),
      cz = 15.01 * Math.sin(angle);
    const x = 13.3 + 16.65 * Math.cos(angle),
      z = 9.75 * Math.sin(angle);
    box(out, 'trim', [cx - 0.55, 15.55, cz - 0.51], [cx + 0.55, 22.41, cz + 0.51], stone);
    pinnacle(out, cx, cz, 22.37, 0.97, tier);
    if (tier >= 2) beam(out, 'trim', [cx, 20.4, cz], [x, 25.05, z], 0.61, 0.92, cut);
  }
}

function entrance(out, tier) {
  const rear = -24.16,
    faceX = -31.88,
    wing = 5.74,
    crest = 34.85;
  box(out, 'wall', [faceX, 15.73, -wing], [rear, naveTop + 0.76, wing], cut);
  const west = wallFrame([faceX, wing], [faceX, -wing]).at;
  const gable = [
    [faceX, naveTop + 0.73, -wing],
    [faceX, crest, 0],
    [faceX, naveTop + 0.73, wing],
  ];
  face(out, 'wall', [...gable].reverse(), stone);
  const join = [
    [rear, naveTop + 0.74, -wing],
    [rear, 28.25, 0],
    [rear, naveTop + 0.74, wing],
  ];
  face(out, 'slate', [gable[1], join[1], join[0], gable[0]], slate);
  face(out, 'slate', [gable[2], join[2], join[1], gable[1]], slate);
  face(out, 'wall', join, cut);
  cutArch(out, {
    at: west,
    center: wing,
    half: 2.19,
    sill: 13.36,
    spring: 20.12,
    apex: 25.15,
    steps: tier >= 2 ? 10 : 4,
    detail: tier,
    relief: 0.13,
  });
  cutArch(out, {
    at: west,
    center: wing,
    half: 2.33,
    sill: 3.49,
    spring: 7.12,
    apex: 10.94,
    steps: tier >= 2 ? 10 : 4,
    detail: tier,
    glassSlot: 'timber',
    relief: 0.16,
  });
  if (!tier) return;
  panel(out, 'trim', west, 0, wing * 2, 11.41, 11.91, 0.185, cut);
  panel(out, 'trim', west, 0, wing * 2, 25.75, 26.27, 0.186, cut);
  if (tier >= 2) {
    for (const band of [
      [3.38, 7.14, 10.9, 2.38],
      [3.38, 7.02, 11.16, 2.64],
      [3.38, 6.92, 11.38, 2.9],
    ]) {
      const [sill, spring, apex, half] = band;
      const point = (i) => {
        const u = (2 * i) / 12 - 1,
          t = 1 - Math.abs(u);
        return west(wing + u * half, spring + (apex - spring) * t * (1 + 0.54 * (1 - t)), 0.235);
      };
      const edges = [
        west(wing - half, sill, 0.235),
        ...Array.from({ length: 13 }, (_, i) => point(i)),
        west(wing + half, sill, 0.235),
      ];
      for (let i = 1; i < edges.length; i++)
        beam(out, 'trim', edges[i - 1], edges[i], 0.13, 0.14, i % 3 ? cut : ashlar);
    }
    panel(out, 'trim', west, 0.24, wing * 2 - 0.24, 12.12, 12.42, 0.12, ashlar);
    for (let i = 1; i < 25; i++) {
      const u = (i * wing * 2) / 25;
      panel(out, 'trim', west, u - 0.07, u + 0.07, 11.91, 12.41, 0.21, cut);
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * wing;
    box(out, 'trim', [faceX - 0.25, 3.45, z - 0.32], [faceX + 0.62, 27.64, z + 0.32], stone);
    pinnacle(out, faceX + 0.1, z, 27.5, 0.92, tier);
    const b =
      sign > 0
        ? [
            [-27.245, 20.6],
            [-27.245, 6.11],
          ]
        : [
            [-27.245, -6.11],
            [-27.245, -20.6],
          ];
    const { at } = wallFrame(...b);
    cutArch(out, {
      at,
      center: 7.4,
      half: 1.51,
      sill: 6.4,
      spring: 10.95,
      apex: 14.28,
      steps: tier >= 2 ? 8 : 4,
      detail: tier,
      relief: 0.14,
    });
    for (const u of [3.25, 7.4, 11.52]) {
      beam(
        out,
        'trim',
        at(u, 15.49, 0.09),
        west(sign > 0 ? 0 : wing * 2, 26.41 - (14.49 - u) * 0.22, 0.09),
        0.56,
        0.68,
        cut,
      );
    }
  }
  if (tier >= 2) {
    for (const u of [2.05, 3.16, 4.37, 5.74, 7.1, 8.32, 9.43]) {
      const height = 34.74 - Math.abs(u - wing) * 1.31;
      cutArch(out, {
        at: west,
        center: u,
        half: 0.26,
        sill: 26.51,
        spring: height - 1.2,
        apex: height - 0.47,
        steps: 6,
        detail: tier,
      });
    }
  }
}

function build(raw, tier) {
  const out = geographic(raw);
  outerWalls(out, tier);
  nave(out, tier);
  entrance(out, tier);
  tent(out, { ...roofParts[0], center: -20.2, top: 43.9, color: slateLight, tier });
  tent(out, { ...roofParts[1], center: 1.05, top: 45.6, color: slate, tier });
  tent(out, { ...roofParts[2], center: 22.7, top: 41.25, color: slateLight, tier });
  flyingButtresses(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
