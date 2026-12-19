import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { profiles, footing, stairPaths } from './footprint-controls.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  edge: { slot: 'roof', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.14 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
  skyline: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
};
const stone = ['bdb8a6', 'c3c0b0', 'aea999', 'c4bda9'].map(rgb);
const lawn = ['768053', '717c4c', '81885a', '748050', '737c52'].map(rgb);
const panes = ['40575b', '43595b', '455b5f', '4b5e60', '415659'].map(rgb);
const t = {
  sand: rgb('b0a895'),
  paving: rgb('b8b2a2'),
  deep: rgb('42453f'),
  glass: rgb('37494b'),
  metal: rgb('66716c'),
  lip: rgb('b8b4a8'),
};
const pick = (colors, i) => colors[i % colors.length];
const mix = (a, b, k) => a + (b - a) * k;
const blend = (a, b, k) => a.map((n, i) => mix(n, b[i], k));

function face(out, slot, points, direction, color) {
  for (let i = 1; i < points.length - 1; i++) {
    let triangle = [points[0], points[i], points[i + 1]];
    let n = normalFor(...triangle);
    if (n.reduce((sum, v, j) => sum + v * direction[j], 0) < 0) {
      triangle = [triangle[0], triangle[2], triangle[1]];
      n = normalFor(...triangle);
    }
    out.addTriangle(
      slot,
      'palette:#ffffff',
      triangle,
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

function gallery(out, a, b, index, detail) {
  const { x: x0, front: z0, grade: y0 } = a,
    { x: x1, front: z1, grade: y1 } = b;
  const r = (u, y, d) => [mix(x0, x1, u), mix(y0, y1, u) + y, mix(z0, z1, u) + d];
  const p = (u, v, d = 0) => r(u, 3.32 + 9.48 * v, -0.34 + 1.05 * v + d);
  const apron = (a, b) => [a.x, a.grade + 0.08, a.front + b];
  if (detail === 0) {
    face(
      out,
      'glass',
      [r(0, -1.85, -0.32), r(1, -1.85, -0.32), p(1, 0), p(0, 0)],
      [0, 0, 1],
      t.glass,
    );
  } else {
    face(
      out,
      'paving',
      [r(0, -1.85, -2.42), r(1, -1.85, -2.42), r(1, 0.22, -2.42), r(0, 0.22, -2.42)],
      [0, 0, 1],
      t.sand,
    );
    face(
      out,
      'glass',
      [r(0, 0.22, -2.44), r(1, 0.22, -2.44), r(1, 3.04, -2.44), r(0, 3.04, -2.44)],
      [0, 0, 1],
      t.glass,
    );
    face(
      out,
      'paving',
      [r(0, 3.04, -2.45), r(1, 3.04, -2.45), r(1, 3.04, -0.34), r(0, 3.04, -0.34)],
      [0, -1, 0],
      t.deep,
    );
    face(out, 'edge', [r(0, 3.04, -0.31), r(1, 3.04, -0.31), p(1, 0), p(0, 0)], [0, 0, 1], t.lip);
  }
  const n = detail === 0 ? 1 : Math.max(1, Math.ceil((x1 - x0) / (detail > 1 ? 2.75 : 6.3)));
  if (detail === 0)
    face(out, 'glass', [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], [0, 0, 1], pick(panes, index));
  else
    for (let j = 0; j < n; j++) {
      const u = j / n,
        v = (j + 1) / n;
      face(out, 'glass', [p(u, 0), p(v, 0), p(v, 1), p(u, 1)], [0, 0, 1], pick(panes, index + j));
      if (detail > 1 && n > 1)
        beam(out, 'metal', p(u, 0, 0.06), p(u, 1, 0.06), 0.095, 0.105, t.metal);
    }
  for (const y of detail === 0 ? [1] : [0.26, 0.51, 0.76, 1]) {
    if (detail === 0) {
      face(
        out,
        'edge',
        [p(0, 0.95, 0.07), p(1, 0.95, 0.07), p(1, 1, 0.07), p(0, 1, 0.07)],
        [0, 0, 1],
        t.lip,
      );
    } else
      beam(
        out,
        'metal',
        p(0, y, 0.058),
        p(1, y, 0.058),
        0.097,
        y === 1 ? 0.4 : 0.12,
        y === 1 ? t.lip : t.metal,
      );
  }
  if (detail > 0 && x1 - x0 > 4) {
    const piers = Math.ceil((x1 - x0) / (detail > 1 ? 8.4 : 12.2));
    for (let j = 0; j < piers; j++) {
      const [x, y, z] = r((j + 0.5) / piers, 0, -0.72);
      box(out, 'stone', [x - 0.32, y - 0.32, z - 0.39], [x + 0.32, y + 3.18, z + 0.39], stone[0]);
    }
    if (detail > 1) {
      for (const u of [0.19, 0.29, 0.71, 0.81])
        beam(out, 'metal', r(u, 0.2, -2.4), r(u, 2.82, -2.4), 0.07, 0.079, t.metal);
      beam(out, 'metal', r(0.08, 2.8, -2.4), r(0.92, 2.8, -2.4), 0.06, 0.075, t.metal);
    }
  }
  face(
    out,
    'paving',
    [apron(a, -2.53), apron(b, -2.53), apron(b, 6.9), apron(a, 6.9)],
    [0, 1, 0],
    t.paving,
  );
}

function upperPortion(out, a, b, index, detail) {
  const overhang = (p) => Math.min(1.11, (p.front - p.back) * 0.15);
  const [f0, r0, e0] = [
    [a.x, a.grade + 13.04, a.front + overhang(a)],
    [a.x, a.grade + a.crest, mix(a.front, a.back, 0.56)],
    [a.x, a.grade + a.east, a.back],
  ];
  const [f1, r1, e1] = [
    [b.x, b.grade + 13.04, b.front + overhang(b)],
    [b.x, b.grade + b.crest, mix(b.front, b.back, 0.56)],
    [b.x, b.grade + b.east, b.back],
  ];
  face(out, 'edge', [f0, f1, r1, r0], [0, 1, 0], pick(stone, index));
  face(out, 'edge', [r0, r1, e1, e0], [0, 1, 0], pick(stone, index + 1));
  const plant = ([a, b, c, d], color) => {
    const raise = ([x, y, z]) => [x, y + 0.045, z];
    const point = (u, v) =>
      v <= u
        ? raise(a.map((p, i) => p * (1 - u) + b[i] * (u - v) + c[i] * v))
        : raise(a.map((p, i) => p * (1 - v) + c[i] * u + d[i] * (v - u)));
    const corners = [point(0.08, 0.08), point(0.92, 0.08), point(0.92, 0.92), point(0.08, 0.92)];
    face(out, 'grass', corners, [0, 1, 0], color);
  };
  if (b.x - a.x > 5.4) {
    plant([f0, f1, r1, r0], pick(lawn, index));
    plant([r0, r1, e1, e0], pick(lawn, index + 2));
  }
  const b0 = [a.x, a.grade - 1.14, a.back],
    b1 = [b.x, b.grade - 1.14, b.back];
  face(out, 'stone', [b0, b1, e1, e0], [0, 0, -1], pick(stone, index + 1));
  if (detail > 0 && b.x - a.x > 5) {
    const v = (p, q, k) => {
      const [x, y, z] = blend(p, q, k);
      return [x, y, z - 0.09];
    };
    const p = v(b0, b1, 0.11),
      q = v(b0, b1, 0.89),
      r = v(e0, e1, 0.89),
      s = v(e0, e1, 0.11);
    face(
      out,
      'glass',
      [blend(p, s, 0.52), blend(q, r, 0.52), blend(q, r, 0.9), blend(p, s, 0.9)],
      [0, 0, -1],
      t.glass,
    );
  }
  return [
    [f0, r0, e0],
    [f1, r1, e1],
  ];
}

function endWall(out, [f, r, e], grade, side) {
  const p = [f[0], grade - 1.52, f[2]],
    q = [e[0], grade - 1.43, e[2]];
  face(out, 'stone', [p, f, e, q], [side, 0, 0], stone[0]);
  face(out, 'glass', [f, r, e], [side, 0, 0], t.glass);
}

function slopedWing(out, [x, z, half, length], detail) {
  const high = footing(x, z) + 8.2,
    grade = footing(x, z - length) + 0.18;
  const a = [x - half, high, z + 0.55],
    b = [x + half, high, z + 0.55],
    c = [x + half * 0.82, grade, z - length],
    d = [x - half * 0.81, grade, z - length];
  face(out, 'edge', [a, b, c, d], [0, 1, 0], stone[1]);
  const inset = (a, b, t, o) => {
    const p = blend(a, b, t);
    return [p[0] + o, p[1] + 0.041, p[2]];
  };
  face(
    out,
    'grass',
    [inset(a, d, 0.09, 1.92), inset(b, c, 0.94, -1.65), inset(a, d, 0.92, 1.96)],
    [0, 1, 0],
    lawn[3],
  );
  face(
    out,
    'stone',
    [a, d, [d[0], grade - 0.33, d[2]], [a[0], footing(a[0], a[2]) - 1.16, a[2]]],
    [-1, 0, 0],
    stone[2],
  );
  if (detail > 1) {
    const raise = ([u, v, w]) => [u, v + 0.91, w];
    beam(out, 'metal', raise(b), raise(c), 0.06, 0.058, t.metal);
  }
}

function stairs(out, [x0, x1, z0, z1, y0, y1], detail) {
  const n = detail > 1 ? 67 : detail === 1 ? 23 : 9;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const za = mix(z0, z1, a),
      zb = mix(z0, z1, b),
      y = mix(y0, y1, b);
    face(
      out,
      'paving',
      [
        [x0, y, za],
        [x1, y, za],
        [x1, y, zb],
        [x0, y, zb],
      ],
      [0, 1, 0],
      t.paving,
    );
    face(
      out,
      'stone',
      [
        [x0, mix(y0, y1, a), za],
        [x1, mix(y0, y1, a), za],
        [x1, y, za],
        [x0, y, za],
      ],
      [0, 0, Math.sign(z0 - z1)],
      t.sand,
    );
  }
  for (const edge of [x0, x1]) {
    const low = footing(edge, z0) - 0.2;
    face(
      out,
      'stone',
      [
        [edge, low, z0],
        [edge, y0, z0],
        [edge, y1, z1],
        [edge, footing(edge, z1) - 1.4, z1],
      ],
      [Math.sign(edge - (x0 + x1) / 2), 0, 0],
      stone[1],
    );
  }
  if (detail > 1)
    for (const x of [x0 + 0.15, x0 + (x1 - x0) * 0.32, x0 + (x1 - x0) * 0.68, x1 - 0.15]) {
      beam(out, 'metal', [x, y0 + 0.93, z0], [x, y1 + 0.93, z1], 0.057, 0.07, t.metal);
      for (const u of [0.08, 0.3, 0.52, 0.73, 0.94]) {
        const z = mix(z0, z1, u),
          y = mix(y0, y1, u);
        beam(out, 'metal', [x, y + 0.13, z], [x, y + 0.94, z], 0.075, 0.075, t.metal);
      }
    }
}

function culturePath(out, detail) {
  const [x0, x1] = [-107.88, -49.57];
  const deck = 12.1;
  box(out, 'paving', [x0, -0.9, 18.93], [x1, deck + 0.01, 57.39], stone[1]);
  face(
    out,
    'glass',
    [
      [x0 + 3, 0.11, 57.47],
      [x1 - 2, 0.11, 57.47],
      [x1 - 2, 4.73, 57.47],
      [x0 + 3, 4.73, 57.47],
    ],
    [0, 0, 1],
    t.glass,
  );
  if (detail > 0)
    for (let x = x0 + 4.44; x < x1 - 2; x += 5.55)
      box(out, 'stone', [x - 0.14, -0.07, 57.42], [x + 0.13, 4.85, 57.59], stone[0]);
  box(out, 'edge', [x0, deck - 0.46, -17.7], [x1, deck, 58.05], stone[1]);
  for (const [x, z] of [
    [-81.42, 32.95],
    [-76.62, 32.33],
  ]) {
    box(out, 'stone', [x, deck + 0.018, z], [x + 2.9, deck + 13.52, z + 7.65], stone[0]);
    box(
      out,
      'metal',
      [x - 0.075, deck + 13.52, z - 0.06],
      [x + 2.975, deck + 14.46, z + 7.71],
      t.deep,
    );
  }
  box(out, 'stone', [-102.78, deck + 0.02, 22.05], [-94.01, deck + 2.94, 31.11], stone[2]);
  box(out, 'edge', [-102.93, deck + 2.94, 21.89], [-93.86, deck + 3.18, 31.26], stone[0]);
  const stairsWest = [-105.45, -51.8, 91.3, 58.05, footing(-80, 91.3) + 0.15, deck];
  const stairsEast = [-106.3, -50.19, -57.2, -17.7, footing(-81, -57.2) + 0.16, deck];
  stairs(out, stairsWest, detail);
  stairs(out, stairsEast, detail);
  if (detail > 0) {
    for (const x of [-106.7, -50.73])
      beam(out, 'metal', [x, deck + 0.92, -17.5], [x, deck + 0.92, 57.85], 0.11, 0.13, t.metal);
    for (let x = x0 + 1.32; x < x1 - 1; x += 4.41)
      box(out, 'stone', [x, deck + 0.024, 57.66], [x + 0.29, deck + 0.94, 57.9], stone[1]);
    beam(
      out,
      'metal',
      [x0 + 1, deck + 0.93, 57.77],
      [x1 - 1, deck + 0.93, 57.77],
      0.097,
      0.12,
      t.metal,
    );
  }
}

function theatre(out, detail) {
  const y = footing(-11, -8);
  const cap = [
    [-17.66, y + 18.5, -34.64],
    [7.22, y + 18.5, -38.13],
    [8.44, y + 18.5, -11.05],
    [-15.32, y + 18.5, -7.1],
  ];
  const base = cap.map(([x, , z]) => [x, y + 4.13, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      a = base[i],
      b = base[j];
    face(
      out,
      'stone',
      [a, b, cap[j], cap[i]],
      [i === 1 ? 1 : i === 3 ? -1 : 0, 0, i === 2 ? 1 : i === 0 ? -1 : 0],
      stone[i],
    );
  }
  face(out, 'edge', cap, [0, 1, 0], stone[1]);
  if (detail > 0) {
    box(out, 'glass', [-17.05, y + 15.1, -35.29], [5.83, y + 17.2, -34.79], t.glass);
    box(out, 'edge', [-6.3, y + 16.91, -10.23], [14.04, y + 17.3, -3.89], stone[2]);
  }
}

function roofHeight(x, z) {
  const i = profiles.findIndex((p) => p.x >= x);
  const [a, b] = [profiles[i - 1], profiles[i]];
  const u = (x - a.x) / (b.x - a.x);
  const front = mix(a.front, b.front, u),
    back = mix(a.back, b.back, u);
  const crest = mix(front, back, 0.56),
    grade = mix(a.grade, b.grade, u);
  return (
    grade +
    (z > crest
      ? mix(mix(a.crest, b.crest, u), 13.04, (z - crest) / (front - crest))
      : mix(mix(a.east, b.east, u), mix(a.crest, b.crest, u), (z - back) / (crest - back)))
  );
}

function roofLights(out, detail) {
  if (detail === 0) return;
  // Generic rule: three west and five east skylights evenly spaced along the two roof stretches,
  // centred at mid-depth between the mapped back and front edges, 5.2 m wide and at most 23 m
  // (or 60% of the local depth) long.
  for (const [x, z, w, length] of [
    [-240.9, 37, 5.2, 10.7],
    [-189.4, 18.7, 5.2, 23],
    [-137.9, 25.1, 5.2, 23],
    [29.3, 13.6, 5.2, 23],
    [71.1, 6.9, 5.2, 23],
    [112.9, -0.7, 5.2, 23],
    [154.7, -15.4, 5.2, 23],
    [196.5, -2.9, 5.2, 8.9],
  ]) {
    const sections = detail > 1 ? 5 : 3;
    for (let i = 0; i < sections; i++) {
      const z0 = z + length * (i / sections - 0.5),
        z1 = z + length * ((i + 1) / sections - 0.5);
      const y0 = Math.max(roofHeight(x - w / 2, z0), roofHeight(x + w / 2, z0)) + 0.71;
      const y1 = Math.max(roofHeight(x - w / 2, z1), roofHeight(x + w / 2, z1)) + 0.71;
      const a = [x - w / 2, y0, z0],
        b = [x + w / 2, y0, z0],
        c = [x + w / 2, y1, z1],
        d = [x - w / 2, y1, z1];
      const down = ([x, y, z]) => [x, y - 1.55, z];
      face(out, 'edge', [a, b, c, d], [0, 1, 0], stone[1]);
      face(out, 'edge', [a, d, down(d), down(a)], [-1, 0, 0], stone[0]);
      face(out, 'edge', [b, c, down(c), down(b)], [1, 0, 0], stone[1]);
      const p = (x, z) => [x, mix(y0, y1, z) + 0.031, mix(z0, z1, z)];
      face(
        out,
        'glass',
        [p(x - w * 0.29, 0), p(x + w * 0.29, 0), p(x + w * 0.29, 1), p(x - w * 0.29, 1)],
        [0, 1, 0],
        t.glass,
      );
    }
  }
}

function build(out, detail) {
  let first, last;
  for (let i = 0; i < profiles.length - 1; i++) {
    const a = profiles[i],
      b = profiles[i + 1];
    if (a.x >= -111.38 && b.x <= -44.5) continue;
    gallery(out, a, b, i, detail);
    const caps = upperPortion(out, a, b, i, detail);
    first ??= caps[0];
    last = caps[1];
    if (a.x >= -45.5 && a.x < -44.3) endWall(out, caps[0], a.grade, -1);
    if (b.x > -112.02 && b.x < -110.2) endWall(out, caps[1], b.grade, 1);
  }
  endWall(out, first, profiles[0].grade, -1);
  endWall(out, last, profiles.at(-1).grade, 1);
  for (const wing of stairPaths) slopedWing(out, wing, detail);
  roofLights(out, detail);
  culturePath(out, detail);
  theatre(out, detail);
}

export const buildSkyline = outward((out) =>
  build(
    {
      addTriangle: (_slot, ...args) => out.addTriangle('skyline', ...args),
      addQuad: (_slot, ...args) => out.addQuad('skyline', ...args),
      addConvexPolygon: (_slot, ...args) => out.addConvexPolygon('skyline', ...args),
    },
    0,
  ), { ground: ['grass'], grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['grass'], grade: -9, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['grass'], grade: -9 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['grass'], grade: -9 });
export const buildMaster = buildCloseup;
