import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  trim: surface('trim', 'brick_stack', 0.96),
  roof: surface('roof', 'earth_adobe', 0.98),
  door: surface('door', 'wood_vertical', 0.89),
  paving: surface('foundation', 'stone_limestone_raw', 0.98),
};
const c = palette({
  wall: 'ac785e',
  old: '9d6d54',
  trim: 'a67256',
  dark: '815744',
  clay: 'b4876e',
  inset: '91634c',
  mortar: 'c3a185',
  pale: 'b49278',
  roof: 'a68b75',
  shell: 'ad8f75',
  blue: '587472',
  door: '443831',
  doorTrim: '594438',
  gray: 'b5a999',
  ground: 'a3988c',
  brass: '8d7955',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
  courtProfile,
} = JSON.parse(readFileSync(new URL('../dash-plan.json', import.meta.url), 'utf8'));
const front = [0, 0, 1],
  back = [0, 0, -1];
const at = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const noise = (i, j) => ((353 * i + 419 * j + 143 * i * j + 563) % 1291) / 1291;
const mapWriter = (out) => ({
  addTriangle(k, r, p, n, u, c0) {
    out.addTriangle(k, r, p.map(at), at(n), u, c0);
  },
  addQuad(k, r, p, n, u, c0) {
    out.addQuad(k, r, p.map(at), at(n), u, c0);
  },
  addConvexPolygon(k, r, p, n, u, c0) {
    out.addConvexPolygon(k, r, p.map(at), at(n), u, c0);
  },
});
const rect = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
function outline(x, y, h, s, w, m) {
  const v = Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m;
    return [x + w * (1 - t), s + (h - s) * Math.pow(t, 0.6)];
  });
  return [
    [x - w, y],
    [x + w, y],
    ...v,
    ...v
      .slice(0, -1)
      .reverse()
      .map(([u, k]) => [2 * x - u, k]),
  ];
}
function polygon(out, slot, ext, holes, project, n, color) {
  const points = ext.concat(...holes);
  let next = ext.length;
  const holesAt = holes.map((h) => {
    const n0 = next;
    next += h.length;
    return n0;
  });
  const t = earcut(points.flat(), holesAt);
  for (let i = 0; i < t.length; i += 3)
    face(
      out,
      slot,
      t.slice(i, i + 3).map((k) => project(points[k])),
      n,
      color,
    );
}
const pane =
  (normal, z) =>
  ([x, y]) => [x, y, z * normal];
function reveal(out, slot, p, project, inside, depth, color) {
  for (const [i, a] of p.entries()) {
    const b = p[(i + 1) % p.length];
    const n = [a[1] - b[1], b[0] - a[0], 0];
    face(out, slot, [project(a), project(b), inside(b, depth), inside(a, depth)], n, color);
  }
}
function bandBox(out, x0, x1, y0, y1, z0, z1, color) {
  block(out, 'trim', x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, color);
}
function largePortal(out, q) {
  const y = upperStep;
  const a = outline(0, y, 6.03, 4.62, 2.43, [3, 8, 13, 18][q]);
  const outer = rect(-3.52, 3.52, y - 0.03, 8.66);
  const d = rect(-0.87, 0.87, y, 2.95);
  const pp = pane(1, 18.72),
    inner = pane(1, 17.28);
  polygon(out, 'wall', outer, [a], pp, front, c.trim);
  reveal(out, 'trim', a, pp, inner, 1.44, c.inset);
  polygon(out, 'wall', a, [d], inner, front, c.inset);
  const dBack = pane(1, 17.02);
  reveal(out, 'door', d, inner, dBack, 0.26, c.doorTrim);
  polygon(out, 'door', d, [], dBack, front, c.door);
  const has = [
    [-3.53, -3.13],
    [3.13, 3.53],
  ];
  for (const [l, r] of has) bandBox(out, l, r, y - 0.02, 8.67, 18.69, 18.85, c.wall);
  bandBox(out, -3.53, 3.53, 7.4, 7.62, 18.7, 18.8, c.wall);
  bandBox(out, -3.73, 3.73, 8.62, 8.81, 18.63, 18.91, c.trim);
  bandBox(out, -3.78, 3.78, 8.82, 8.94, 18.61, 18.95, c.dark);
  block(out, 'wall', -3.37, 5.1, 15.65, 6.74, 3.63, 1.57, c.wall);
  block(out, 'roof', -3.49, 8.65, 15.65, 6.98, 0.15, 3.0, c.roof);
  bandBox(out, -1.06, 1.06, 2.87, 3.05, 17.24, 17.48, c.doorTrim);
  for (const x of [-3.5, 3.31])
    block(out, 'wall', x, y - 0.55, 15.26, 0.19, 9.26 - y, 3.43, c.wall);
  if (q < 2) return;
  const frame = outline(0, y, 6.24, 4.67, 2.56, [4, 8, 13, 18][q]);
  const bevel = pane(1, 18.752);
  for (let i = 1; i < a.length - 1; i++)
    face(
      out,
      'trim',
      [bevel(a[i]), bevel(a[i + 1]), bevel(frame[i + 1]), bevel(frame[i])],
      front,
      c.clay,
    );
  const letters = [
    [-0.9, -0.43],
    [0.45, 0.91],
  ];
  for (const [l, r] of letters) bandBox(out, l, r, 2.2, 2.59, 17.281, 17.315, c.brass);
  for (const x of [-0.7, -0.4, -0.09, 0.21, 0.52, 0.78])
    bandBox(out, x, x + 0.034, y + 0.05, 2.86, 17.049, 17.085, c.doorTrim);
  for (let i = 0; i < 30; i++) {
    const x = -3.59 + 0.24 * i;
    bandBox(out, x, x + 0.099, 8.7, 8.8, 18.886, 18.933, shade(c.inset, c.clay, noise(i, 7)));
  }
}

function facade(out, q) {
  const z = 18.69,
    y = upperStep;
  const openings = [-11.11, -8.17, -5.23, 5.23, 8.17, 11.11].map((x) =>
    outline(x, y + 0.41, 4.92, 4.12, 1.06, q + 3),
  );
  const f = pane(1, z),
    inside = pane(1, z - 0.175);
  polygon(out, 'wall', rect(-13.7, -3.51, y - 0.58, 5.4), openings.slice(0, 3), f, front, c.wall);
  polygon(out, 'wall', rect(3.51, 13.7, y - 0.58, 5.4), openings.slice(3), f, front, c.wall);
  for (const [index, opening] of openings.entries()) {
    polygon(
      out,
      'wall',
      opening,
      [],
      inside,
      front,
      shade(c.old, c.pale, 0.14 + 0.12 * noise(index, 1)),
    );
    if (q > 0) reveal(out, 'trim', opening, f, inside, 0.175, c.clay);
  }
  for (const [l, r] of [
    [-13.76, -3.5],
    [3.5, 13.76],
  ]) {
    bandBox(out, l, r, 5.11, 5.54, z - 0.29, z + 0.12, c.trim);
    bandBox(out, l, r, y - 0.27, y + 0.18, z - 0.03, z + 0.08, c.pale);
  }
  if (q < 2) return;
  for (let i = 0; i < 87; i++) {
    const x = -13.69 + i * 0.315;
    if (Math.abs(x) < 3.57) continue;
    bandBox(
      out,
      x,
      x + 0.072,
      5.43,
      5.49,
      z + 0.119,
      z + 0.146,
      shade(c.inset, c.clay, noise(i, 5)),
    );
  }
}

function tower(out, x, z, base, q) {
  const count = [8, 12, 20, 26][q];
  const detailed = [
    [-1.22, 0.71],
    [0.15, 0.73],
    [3.9, 0.66],
    [4.03, 0.68],
    [5.46, 0.63],
    [5.52, 0.66],
    [5.81, 0.65],
    [6.08, 0.53],
    [6.23, 0.34],
    [6.28, 0.03],
  ];
  const rings = q === 0 ? detailed.filter((_, i) => [0, 2, 4, 7, 9].includes(i)) : detailed;
  const pp = (a, y, r) => [x + Math.cos(a) * r, y + base, z + Math.sin(a) * r];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        b = ((i + 1) * 2 * Math.PI) / count;
      const [y0, r0] = rings[j - 1],
        [y1, r1] = rings[j];
      const n = [Math.cos((a + b) * 0.5), 0, Math.sin((a + b) * 0.5)];
      face(
        out,
        j % 3 === 0 ? 'trim' : 'wall',
        [pp(a, y0, r0), pp(b, y0, r0), pp(b, y1, r1), pp(a, y1, r1)],
        n,
        shade(c.wall, c.old, 0.12 + 0.28 * noise(i, j)),
      );
      if (q > 1 && j === 5) {
        for (let s = 0; s < 6; s++) {
          const h = 4.09 + 0.19 * s,
            a0 = a + (b - a) * (0.05 + 0.22 * (s % 2)),
            a1 = a0 + (b - a) * 0.51;
          const r = mix(0.7, 0.674, s / 6);
          face(
            out,
            'trim',
            [pp(a0, h, r), pp(a1, h, r), pp(a1, h + 0.067, r), pp(a0, h + 0.067, r)],
            n,
            c.dark,
          );
        }
      }
    }
  polygon(
    out,
    'trim',
    Array.from({ length: count }, (_, i) => {
      const a = (i * 2 * Math.PI) / count;
      return [x + 0.03 * Math.cos(a), z + 0.03 * Math.sin(a)];
    }),
    [],
    ([xx, zz]) => [xx, base + 6.28, zz],
    up,
    c.clay,
  );
}

function cupola(out, q) {
  const x = 8.31,
    z = 12.05;
  const rings = [
    [4.82, 3.53],
    [5.13, 3.6],
    [5.59, 3.53],
    [6.3, 3.21],
    [6.98, 2.49],
    [7.43, 1.49],
    [7.61, 0.47],
    [7.67, 0],
  ];
  const count = [13, 23, 39, 57][q],
    p = (a, y, r) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  for (let i = 0; i < count; i++)
    for (let j = 1; j < rings.length; j++) {
      const a = (2 * Math.PI * i) / count,
        b = (2 * Math.PI * (i + 1)) / count;
      const [y0, r] = rings[j - 1],
        [y1, s] = rings[j];
      const points = [p(a, y0, r), p(b, y0, r), p(b, y1, s)];
      if (s > 0) points.push(p(a, y1, s));
      face(
        out,
        j < 3 ? 'trim' : 'roof',
        points,
        [Math.cos((a + b) / 2), 0.38, Math.sin((a + b) / 2)],
        shade(c.shell, c.pale, 0.11 + noise(i, j) * 0.21),
      );
    }
  const hood = outline(0, 5.02, 6.65, 6.16, 0.64, q + 3);
  polygon(out, 'wall', hood, [], ([u, y]) => [3.37 + u, y, 14.63], front, c.trim);
  polygon(out, 'wall', hood, [], ([u, y]) => [3.37 + u, y, 13.25], back, c.inset);
  for (const [i, a] of hood.entries()) {
    const b = hood[(i + 1) % hood.length];
    face(
      out,
      'trim',
      [
        [a[0] + 3.37, a[1], 13.25],
        [b[0] + 3.37, b[1], 13.25],
        [b[0] + 3.37, b[1], 14.63],
        [a[0] + 3.37, a[1], 14.63],
      ],
      up,
      c.old,
    );
  }
}

const yFor = (z) => {
  const i = Math.max(0, courtProfile.findIndex((r) => r.z >= z) - 1);
  const a = courtProfile[i],
    b = courtProfile[i + 1];
  return mix(a.max, b.max, (z - a.z) / (b.z - a.z)) + 0.075;
};
function courtyard(out, q) {
  const y0 = -1.36,
    roof = 5.13,
    wall = 4.82;
  const ranges = [
    [-13.93, -9.38, -17.99, 9.79],
    [9.38, 13.93, -17.99, 9.79],
    [-13.93, 13.93, -17.99, -12.65],
    [-13.93, -3.12, 9.79, 18.41],
    [-3.12, 3.12, 9.79, 16.98],
    [3.12, 13.93, 9.79, 18.41],
  ];
  for (const [a, b, z, w] of ranges) {
    block(out, 'wall', a, y0, z, b - a, wall - y0, w - z, c.wall);
    block(out, 'roof', a, wall, z, b - a, roof - wall, w - z, c.roof);
  }
  for (let i = 0; i < courtProfile.length - 1; i++) {
    const a = Math.max(-12.65, courtProfile[i].z),
      b = Math.min(9.79, courtProfile[i + 1].z);
    if (b <= a) continue;
    face(
      out,
      'paving',
      [
        [-9.32, yFor(a), a],
        [-9.32, yFor(b), b],
        [9.32, yFor(b), b],
        [9.32, yFor(a), a],
      ],
      up,
      c.ground,
    );
  }
  if (q === 0) return;
  const doors = [
    ...[-1, 1].flatMap((s) =>
      Array.from({ length: 6 }, (_, i) => ({
        u: -10.69 + 3.8 * i,
        x: s * 9.33,
        side: s,
        sideWall: true,
      })),
    ),
    ...[-6.96, -3.48, 0, 3.48, 6.96].map((u) => ({ u, x: -12.62, side: 1, sideWall: false })),
    ...[-5.63, 5.63].map((u) => ({ u, x: 9.75, side: -1, sideWall: false })),
  ];
  for (const [i, d] of doors.entries()) {
    const y = yFor(d.sideWall ? d.u : d.x) + 0.13;
    const n = d.sideWall ? [-d.side, 0, 0] : [0, 0, d.side];
    const p = ([x, y0]) => (d.sideWall ? [d.x, y0, x] : [x, y0, d.x]);
    const outer = outline(d.u, y + 0.014, y + 2.98, y + 2.42, 1.09, Math.max(2, q + 1));
    const inner = outline(d.u, y + 0.04, y + 2.69, y + 2.23, 0.9, Math.max(2, q + 1));
    polygon(out, 'trim', outer, [], p, n, shade(c.clay, c.pale, noise(i, 1) * 0.34));
    polygon(
      out,
      'door',
      inner,
      [],
      (v) => p(v).map((x, j) => x + 0.012 * n[j]),
      n,
      shade(c.door, c.doorTrim, noise(i, 4) * 0.33),
    );
  }
  if (q < 2) return;
  for (const side of [-1, 1]) {
    const x = side > 0 ? 13.94 : -13.94;
    const n = [side, 0, 0];
    for (let i = 0; i < 5; i++) {
      const z = -12 + 5.45 * i;
      const a = outline(z, 0.8, 3.89, 3.4, 0.9, 6);
      polygon(
        out,
        'trim',
        a,
        [],
        ([u, y]) => [x, y, u],
        n,
        shade(c.old, c.clay, 0.18 + noise(i, 3) * 0.08),
      );
    }
  }
}

function approach(out, q) {
  block(out, 'paving', -13.12, lowerStep - 0.55, 18.52, 26.24, 0.55, 2.08, c.gray);
  block(out, 'paving', -2.32, lowerStep - 0.17, 18.69, 4.64, 0.29, 2.06, c.pale);
  block(out, 'paving', -1.57, lowerStep - 0.11, 17.3, 3.14, 0.35, 3.05, c.gray);
  if (q < 2) return;
  for (let i = 0; i < 95; i++) {
    const x = -13.1 + i * 0.276;
    block(out, 'trim', x, lowerStep - 0.113, 20.6, 0.034, 0.095, 0.016, c.trim);
  }
}

function build(writer, q) {
  const out = mapWriter(writer);
  courtyard(out, q);
  facade(out, q);
  largePortal(out, q);
  cupola(out, q);
  approach(out, q);
  for (const [x, z] of [
    [-13.37, 18.01],
    [13.37, 18.01],
    [-13.37, -17.85],
    [13.37, -17.85],
  ])
    tower(out, x, z, 0, q);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
