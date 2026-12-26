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
  wall: { graph: 'brick_longformat', slot: 'wall', roughness: 0.91, metallic: 0 },
  base: { graph: 'brick_longformat', slot: 'foundation', roughness: 0.93, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.92, metallic: 0 },
  roof: { graph: 'concrete_boardformed', slot: 'roof', roughness: 0.95, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.88, metallic: 0 },
  inset: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.42, metallic: 0.05 },
};

const brick = [0.47, 0.17, 0.105];
const dark = [0.27, 0.115, 0.085];
const course = [0.2, 0.09, 0.07];
const coping = [0.72, 0.68, 0.58];
const stone = [0.62, 0.56, 0.44];
const moss = [0.3, 0.32, 0.13];
const shade = [0.03, 0.03, 0.035];
const pane = [0.1, 0.13, 0.15];
const wood = [0.2, 0.14, 0.09];
const skylight = [0.6, 0.63, 0.62];

// Levels above the drawbridge.
const foot = -3;
const course1 = 5.6;
const hallTop = 11.9;
const gateTop = 15.2;
const wingTop = 7.9;

/** An octagon with flat faces towards the axes; r is the distance to a face. */
const octagon = (cx, cz, r) =>
  Array.from({ length: 8 }, (_, i) => {
    const t = (-2 * Math.PI * (i + 0.5)) / 8;
    const k = r / Math.cos(Math.PI / 8);
    return [cx + k * Math.cos(t), cz + k * Math.sin(t)];
  });
const at = (ring, y) => ring.map(([x, z]) => [x, y, z]);
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const solid = (out, slot, a, y0, b, y1, color) => loft(out, slot, [at(a, y0), at(b, y1)], color);

/** An upright block on a face: centre, outward direction, half width, two heights, two depths. */
function block(out, slot, [x, z], [nx, nz], half, y0, y1, d0, d1, color) {
  const p = (s, d) => [x + nz * s * half + nx * d, z - nx * s * half + nz * d];
  prism(out, slot, [p(-1, d0), p(1, d0), p(1, d1), p(-1, d1)], y0, y1, color);
}

/** Parapet along one edge: brick wall with a pale coping, cut by narrow crenels. */
function parapet(out, a, b, ia, ib, y0, y1, notches, detail) {
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const part = (slot, t0, t1, lo, hi, color) =>
    prism(
      out,
      slot,
      [mix(ia, ib, t0), mix(ia, ib, t1), mix(a, b, t1), mix(a, b, t0)],
      lo,
      hi,
      color,
    );
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const gap = 0.36 / length / 2;
  let from = 0;
  for (const t of detail === 2 ? [...notches, null] : [null]) {
    const to = t === null ? 1 : t - gap;
    part('wall', from, to, y0, y1 - 0.18, dark);
    part('trim', from, to, y1 - 0.18, y1, coping);
    if (t !== null) {
      part('wall', to, t + gap, y0, y1 - 0.72, dark);
      from = t + gap;
    }
  }
}

function turret(out, cx, cz, r, top, options, detail) {
  const { low = course1, corbels = false, lip = 1.55, base = 0.8 } = options;
  const ring = (d, y) => at(octagon(cx, cz, r + d), y);
  const open = { cap: false };
  if (!detail) {
    if (base > 0.2) loft(out, 'base', [ring(base, foot), ring(0.06, low)], dark, open);
    loft(out, 'wall', [ring(0, low), ring(0, top - 0.4)], brick, open);
    loft(out, 'trim', [ring(0.14, top - 0.42), ring(0.14, top)], coping);
    return;
  }
  const body = octagon(cx, cz, r);
  solid(out, 'base', octagon(cx, cz, r + base), foot, octagon(cx, cz, r + 0.06), low, dark);
  solid(out, 'wall', body, low - 0.1, body, top - lip + 0.05, brick);
  for (const [y, h] of [
    [low - 0.12, 0.26],
    [top - lip - (corbels ? 1.5 : 0.12), 0.22],
  ])
    solid(out, 'base', octagon(cx, cz, r + 0.13), y, octagon(cx, cz, r + 0.13), y + h, course);
  const outer = octagon(cx, cz, r + (corbels ? 0.26 : 0.1));
  const inner = octagon(cx, cz, r - 0.42);
  solid(
    out,
    'roof',
    octagon(cx, cz, r - 0.3),
    top - lip - 0.1,
    octagon(cx, cz, r - 0.3),
    top - 1.05,
    moss,
  );
  if (detail === 1) {
    const [low0, low1] = [top - lip, top - 0.18];
    loft(out, 'wall', [at(outer, low0), at(outer, low1)], dark, open);
    loft(out, 'trim', [at(outer, low1), at(outer, top)], coping, open);
    loft(out, 'trim', [at(outer, top), at(inner, top)], coping, open);
    loft(out, 'wall', [at(inner, top), at(inner, low0)], dark, open);
    return;
  }
  for (let i = 0; i < 8; i++) {
    const k = (i + 1) % 8;
    parapet(
      out,
      outer[i],
      outer[k],
      inner[i],
      inner[k],
      top - lip,
      top,
      i % 2 ? [0.5] : [],
      detail,
    );
    if (corbels && detail === 2) {
      const t = (-2 * Math.PI * (i + 1)) / 8;
      const n = [Math.cos(t), Math.sin(t)];
      for (const s of [-0.62, 0, 0.62])
        block(
          out,
          'wall',
          [cx + n[0] * r + n[1] * s, cz + n[1] * r - n[0] * s],
          n,
          0.13,
          top - lip - 0.42,
          top - lip + 0.02,
          -0.05,
          0.24,
          dark,
        );
    }
  }
}

/** A tall slit with a pale frame and, close up, a rounded head. */
function slit(out, face, normal, half, y0, y1, framed, detail) {
  if (!detail && (normal[1] < 1 || !framed)) return;
  if (framed && detail)
    block(out, 'trim', face, normal, half + 0.17, y0 - 0.2, y1 + 0.22, -0.06, 0.07, coping);
  block(
    out,
    'inset',
    face,
    normal,
    half,
    y0,
    y1,
    -0.05,
    framed ? 0.11 : 0.05,
    framed ? pane : shade,
  );
  if (framed && detail === 2) block(out, 'trim', face, normal, 0.035, y0, y1, 0, 0.14, stone);
}

function straightParapet(out, a, b, inward, y0, y1, count, detail) {
  const i = (p) => [p[0] + inward[0] * 0.42, p[1] + inward[1] * 0.42];
  const notches = Array.from({ length: count }, (_, k) => (k + 0.5) / count);
  parapet(out, a, b, i(a), i(b), y0, y1, notches, detail);
}

function hall(out, detail) {
  const [x0, x1, z0, z1] = [-18.1, 2.9, -4.9, 4.7];
  solid(
    out,
    'base',
    rect(x0 - 0.8, x1 + 0.1, z0 - 0.8, z1 + 0.8),
    foot,
    rect(x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06),
    course1,
    dark,
  );
  box(out, 'wall', [x0, course1 - 0.1, z0], [x1, hallTop - 1.5, z1], brick);
  box(
    out,
    'roof',
    [x0 + 0.35, hallTop - 1.6, z0 + 0.35],
    [x1 - 0.35, hallTop - 0.95, z1 - 0.35],
    moss,
  );
  const edges = [
    [[-15.3, z1], [-4.1, z1], [0, -1], 5],
    [[-4.7, z0], [-15.3, z0], [0, 1], 5],
    [[0.1, z0], [-0.8, z0], [0, 1], 0],
    [[x0, -2.1], [x0, 1.95], [1, 0], 2],
    [[x1, 4.5], [x1, -2.1], [-1, 0], 3],
  ];
  for (const [a, b, inward, count] of edges)
    straightParapet(out, a, b, inward, hallTop - 1.55, hallTop, count, detail);
  if (detail)
    for (const y of [course1 - 0.12, hallTop - 1.66])
      box(out, 'base', [x0 - 0.13, y, z0 - 0.13], [x1 + 0.13, y + 0.24, z1 + 0.13], course);
  for (const [x, z] of [
    [-17.2, 3.85],
    [-17.2, -4],
    [-2.7, -4],
    [2, -4],
  ])
    turret(out, x, z, 1.95, hallTop + 0.3, {}, detail);
  for (const x of [-13.4, -11.25, -9.05, -6.85]) {
    slit(out, [x, z1], [0, 1], 0.32, 6.35, 9.05, true, detail);
    slit(out, [x, z0], [0, -1], 0.32, 6.35, 9.05, true, detail);
  }
  if (!detail) return;
  for (const z of [3.85, -4]) slit(out, [-19.15, z], [-1, 0], 0.24, 6.3, 9.4, false, detail);
  slit(out, [-17.2, 5.8], [0, 1], 0.24, 6.3, 9.4, false, detail);
  for (const x of [-17.2, -2.7, 2]) slit(out, [x, -5.95], [0, -1], 0.24, 6.3, 9.4, false, detail);
  slit(out, [x0, 0], [-1, 0], 0.32, 6.35, 9.05, true, detail);
  for (const x of [-10.7, -8.4]) {
    box(out, 'trim', [x - 0.85, hallTop - 1, -0.75], [x + 0.85, hallTop - 0.7, 0.75], coping);
    box(out, 'inset', [x - 0.7, hallTop - 0.72, -0.6], [x + 0.7, hallTop - 0.58, 0.6], skylight);
  }
}

function gate(out, detail) {
  const [left, right, front, back] = [-2.25, 3.1, 11.2, 7.1];
  const mid = (left + right) / 2;
  // One battered base carries the two front turrets and the portal.
  const chamfer = (g) => {
    const [x0, x1, z0, z1, c] = [left - 2 - g, right + 2 + g, back - 1.6, front + 2 + g, 1.3];
    return [
      [x0, z1 - c],
      [x0 + c, z1],
      [x1 - c, z1],
      [x1, z1 - c],
      [x1, z0],
      [x0, z0],
    ];
  };
  solid(out, 'base', chamfer(0.95), foot, chamfer(0.12), course1 - 0.2, dark);
  box(
    out,
    'wall',
    [left - 1.4, course1 - 0.3, back - 2.6],
    [right + 1.4, gateTop - 1.6, front + 0.3],
    brick,
  );
  box(
    out,
    'roof',
    [left - 1.3, gateTop - 1.7, back - 1],
    [right + 1.3, gateTop - 1.35, front],
    moss,
  );
  for (const x of [left, right])
    for (const z of [front, back])
      turret(out, x, z, 1.98, gateTop, { corbels: true, lip: 1.75, base: 0.1 }, detail);
  const fz = front + 0.3;
  straightParapet(
    out,
    [left + 2, fz],
    [right - 2, fz],
    [0, -1],
    gateTop - 1.62,
    gateTop - 0.5,
    0,
    detail,
  );
  straightParapet(
    out,
    [right - 1.9, back - 1],
    [left + 1.9, back - 1],
    [0, 1],
    gateTop - 1.62,
    gateTop - 0.5,
    0,
    detail,
  );
  const face = front + 2.12;
  for (const x of [left, right]) slit(out, [x, front + 1.98], [0, 1], 0.25, 6.5, 10, false, detail);
  for (const [x, n] of [
    [left - 1.98, -1],
    [right + 1.98, 1],
  ])
    slit(out, [x, front], [n, 0], 0.25, 6.5, 10, false, detail);
  slit(out, [mid, fz], [0, 1], 0.3, 6.6, 9.6, true, detail);
  // Portal: a dark doorway in a pale carved frame with a broken pediment and a coat of arms.
  const q = (half, y0, y1, d0, d1, color, slot = 'trim', x = mid) =>
    block(out, slot, [x, face], [0, 1], half, y0, y1, d0, d1, color);
  q(0.95, -0.02, 3.1, 0.2, 0.72, shade, 'inset');
  if (!detail) {
    q(1.6, 3.1, 4, 0, 0.98, stone);
    return;
  }
  for (const s of [-1, 1]) {
    q(0.3, -0.5, 3.1, 0.1, 0.95, stone, 'trim', mid + s * 1.24);
    q(0.52, -0.5, 0.75, 0.1, 1.18, coping, 'trim', mid + s * 1.5);
    q(0.24, 2.9, 3.55, 0.1, 1.06, stone, 'trim', mid + s * 1.72);
  }
  q(1.56, 3.08, 3.7, -0.2, 0.92, stone);
  q(2.05, 3.68, 3.98, -0.2, 1.02, coping);
  q(0.72, 3.96, 5.6, -0.4, 0.62, stone);
  q(0.95, 5.58, 5.82, -0.6, 0.74, coping);
  // Clock between the turrets.
  const disc = (r, d, color, slot) => {
    const n = detail === 2 ? 16 : 8;
    const ring = (z) =>
      Array.from({ length: n }, (_, i) => {
        const t = (2 * Math.PI * i) / n;
        return [mid + r * Math.cos(t), 11 + r * Math.sin(t), z];
      });
    loft(out, slot, [ring(fz - 0.1), ring(fz + d)], color);
  };
  disc(0.52, 0.09, [0.12, 0.11, 0.1], 'trim');
  disc(0.45, 0.13, [0.85, 0.84, 0.8], 'inset');
  if (detail === 2) {
    box(out, 'inset', [mid - 0.03, 10.97, fz + 0.1], [mid + 0.03, 11.36, fz + 0.17], shade);
    box(out, 'inset', [mid - 0.03, 10.97, fz + 0.1], [mid + 0.27, 11.03, fz + 0.18], shade);
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [mid - 2, mid - 0.7] : [mid + 0.7, mid + 2];
      const [y0, y1] = s < 0 ? [3.96, 5] : [5, 3.96];
      const z = [face - 0.4, face + 0.6];
      const lo = 3.9;
      const points = [
        [x0, lo, z[1]],
        [x1, lo, z[1]],
        [x1, y1, z[1]],
        [x0, y0, z[1]],
      ];
      quad(out, 'trim', points, [0, 0, 1], stone);
      const slope = [
        [x0, y0, z[1]],
        [x1, y1, z[1]],
        [x1, y1, z[0]],
        [x0, y0, z[0]],
      ];
      quad(out, 'trim', slope, normalFor(...slope.slice(0, 3)), stone);
      q(0.14, 2.2, 3, 0.62, 0.9, [0.1, 0.12, 0.1], 'inset', mid + s * 2.6);
    }
  }
  // The drawbridge falls from the portal to a stone sill on the far side of the moat.
  const [z0, z1, y1] = [face + 0.5, face + 6.9, -1.75];
  const plank = (y, z) => [
    [mid - 1.25, y - 0.25, z],
    [mid + 1.25, y - 0.25, z],
    [mid + 1.25, y, z],
    [mid - 1.25, y, z],
  ];
  loft(out, 'timber', [plank(y1, z1), plank(0.05, z0)].toReversed(), wood);
  box(out, 'trim', [mid - 1.7, foot - 1.5, z1 - 0.3], [mid + 1.7, y1 - 0.12, z1 + 0.9], stone);
}

function wing(out, detail) {
  const [x0, x1, z0, z1] = [2.5, 13.4, -5.9, 5.9];
  const low = 3.6;
  solid(
    out,
    'base',
    rect(x0, x1 + 0.6, z0 - 0.6, z1 + 0.6),
    foot,
    rect(x0, x1 + 0.06, z0 - 0.06, z1 + 0.06),
    low,
    dark,
  );
  box(out, 'wall', [x0, low - 0.1, z0], [x1, wingTop - 0.9, z1], brick);
  box(out, 'roof', [x0, wingTop - 1, z0 + 0.35], [x1 - 0.35, wingTop - 0.45, z1 - 0.35], moss);
  straightParapet(out, [5, z1], [11.2, z1], [0, -1], wingTop - 0.95, wingTop, 0, detail);
  straightParapet(out, [11.9, z0], [4.1, z0], [0, 1], wingTop - 0.95, wingTop, 0, detail);
  straightParapet(out, [x1, 2.6], [x1, -3], [-1, 0], wingTop - 0.95, wingTop, 0, detail);
  turret(out, 13.1, 4.75, 2.6, wingTop + 0.05, { low, lip: 1.1, base: 0.5 }, detail);
  turret(out, 13.5, -4.6, 1.95, wingTop + 0.5, { low, lip: 1.3, base: 0.5 }, detail);
  slit(out, [7.9, z1], [0, 1], 0.95, 4.3, 6.2, true, detail);
  if (!detail) return;
  box(out, 'base', [x0, low - 0.12, z0 - 0.13], [x1 + 0.13, low + 0.12, z1 + 0.13], course);
  slit(out, [7.9, z1], [0, 1], 0.95, 1.2, 2.6, true, detail);
  for (const x of [6.2, 9.4]) slit(out, [x, z0], [0, -1], 0.5, 4.3, 6.2, true, detail);
  slit(out, [x1, -0.3], [1, 0], 0.5, 4.3, 6.2, true, detail);
  for (const t of [0, 1, 2]) {
    const n = [Math.sin((t * Math.PI) / 4), Math.cos((t * Math.PI) / 4)];
    slit(out, [13.1 + n[0] * 2.6, 4.75 + n[1] * 2.6], n, 0.48, 4.2, 5.8, false, detail);
  }
}

function castle(out, detail) {
  hall(out, detail);
  gate(out, detail);
  wing(out, detail);
}

export const buildSkyline = (out) => castle(out, 0);
export const buildDistrict = (out) => castle(out, 1);
export const buildMaster = (out) => castle(out, 2);
