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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.95),
  trim: surface('trim', 'brick_stack', 0.955),
  tile: surface('trim', 'brick_glazed', 0.82, 0.03),
  stone: surface('foundation', 'stone_limestone_raw', 0.96),
  plaster: surface('roof', 'plaster_lime', 0.94),
  beam: {
    slot: 'window',
    localRef: 'color:#51544d',
    name: 'Historic iron grille',
    roughness: 0.96,
  },
  aperture: { slot: 'door', localRef: 'color:#51493d', name: 'Deep shadow backing', roughness: 1 },
};
const color = palette({
  wall: 'b99979',
  warm: 'ab876b',
  old: '9e7357',
  dark: '715848',
  trim: 'bf9b79',
  pale: 'd8bd9b',
  dome: 'bc9f80',
  floor: 'b5a592',
  glaze: '4999a6',
  cyan: '4d9faf',
  white: 'd8d0b3',
  navy: '637caa',
  black: '454d50',
  leaf: '9b987b',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
  nativePlan,
} = JSON.parse(readFileSync(new URL('../turabek-plan.json', import.meta.url), 'utf8'));
const F = [0, 0, 1],
  B = [0, 0, -1];
const bottom = -2.22;
const tone = (a, b, m) => a.map((v, i) => mix(v, b[i], m));
const hash = (i, j) => ((((i * 401 + j * 719 + i * j * 67 + 737) % 1481) + 1481) % 1481) / 1481;
const mapped = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function rotate(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(mapped), mapped(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(mapped), mapped(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(mapped), mapped(n), u, c);
    },
  };
}
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outer, holes, project, n, tint) {
  const p = outer.concat(...holes);
  let start = outer.length;
  const gaps = holes.map((h) => {
    const here = start;
    start += h.length;
    return here;
  });
  const indices = earcut(p.flat(), gaps);
  for (let i = 0; i < indices.length; i += 3) {
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((j) => project(p[j])),
      n,
      tint,
    );
  }
}
function reveal(out, slot, ring, a, b, normal, tint, first = 0) {
  for (let i = first; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    face(out, slot, [a(p), a(q), b(q), b(p)], normal(p, q, i), tint);
  }
}
function arch(bl, spring, peak, width, count) {
  const right = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return [width * (1 - t), mix(spring, peak, Math.sin(t * Math.PI * 0.5))];
  });
  return [
    [-width, bl],
    [width, bl],
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function ring(out, slot, a, b, placement, n, tint, first = 0) {
  for (let i = first; i < a.length; i++) {
    const j = (i + 1) % a.length;
    face(out, slot, [a[i], a[j], b[j], b[i]].map(placement), n, tint);
  }
}
const body = nativePlan.slice(3);
const height = 12.16;
const centerX = -0.19;
const centerZ = -2.11;
const interiorBase = upperStep + 0.72;
const drumBase = height;
const domeBase = height + 3.07;
const domeRadius = 5.08;
const domeRise = 3.71;
const tau = Math.PI * 2;
const vertical = [0, -1, 0];
const hallRadius = 5.73;
const hallSouth = centerZ + hallRadius * Math.cos(Math.PI / 6);

function inward(a, b, dir, zero = 0) {
  const flip = Math.sign(a[0] + b[0] - 2 * zero);
  return [-flip * dir[0], -0.29, -flip * dir[1]];
}
function narrowFrame(out, outer, amount, place, n) {
  const [a, b, c, d] = outer;
  const inner = rect(a + amount, b - amount, c + amount, d - amount);
  ring(out, 'trim', rect(...outer), inner, place, n, color.trim, 1);
}
function alcoveWall(out, a, b, top, lod, window, trim = true) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / width, (b[1] - a[1]) / width],
    n = [-u[1], 0, u[0]];
  const point =
    (d) =>
    ([x, y]) => [
      a[0] + (x + width / 2) * u[0] + d * n[0],
      y,
      a[1] + (x + width / 2) * u[1] + d * n[2],
    ];
  const c = [2, 4, 7, 10][lod],
    half = Math.min(width * 0.36, 2.03),
    shallow = width < 3.6 ? 0.22 : 0.38;
  const opening = arch(0.52, top * 0.68, top - 0.94, half, c);
  if (lod === 0) {
    fill(out, 'wall', rect(-width / 2, width / 2, bottom, top), [], point(0), n, color.wall);
    fill(out, 'wall', opening, [], point(0.013), n, color.warm);
    return;
  }
  fill(out, 'wall', rect(-width / 2, width / 2, bottom, top), [opening], point(0), n, color.wall);
  reveal(
    out,
    'trim',
    opening,
    point(0),
    point(-shallow),
    (p, q, i) => (i === 0 ? up : inward(p, q, u)),
    color.old,
  );
  if (window && lod > 0) {
    const hole = rect(-0.58, 0.58, 1.65, 3.82);
    fill(out, 'wall', opening, [hole], point(-shallow), n, color.warm);
    fill(out, 'aperture', hole, [], point(-shallow - 0.14), n, color.dark);
    reveal(
      out,
      'trim',
      hole,
      point(-shallow),
      point(-shallow - 0.14),
      (p, q, i) => (i === 0 ? up : inward(p, q, u)),
      color.old,
    );
    if (lod > 1) {
      const grid = lod === 2 ? 6 : 10;
      for (let i = 0; i < grid; i++) {
        const x = -0.55 + (i * 1.1) / (grid - 1);
        fill(
          out,
          'beam',
          rect(x - 0.019, x + 0.019, 1.65, 3.82),
          [],
          point(-shallow - 0.057),
          n,
          color.dark,
        );
      }
      for (let i = 0; i < 12; i++) {
        const y = 1.68 + i * 0.19;
        fill(
          out,
          'beam',
          rect(-0.58, 0.58, y, y + 0.031),
          [],
          point(-shallow - 0.052),
          n,
          color.dark,
        );
      }
    }
  } else fill(out, 'wall', opening, [], point(-shallow), n, color.warm);
  const archRim = arch(0.49, top * 0.684, top - 0.73, half + 0.1, c);
  ring(out, 'trim', opening, archRim, point(0.042), n, color.trim, 1);
  if (lod) {
    const edge = width / 2 - 0.12;
    for (const [low, high, depth] of [
      [0.17, 0.38, 0.045],
      [top - 0.27, top - 0.065, 0.129],
    ]) {
      fill(out, 'trim', rect(-edge, edge, low, high), [], point(depth), n, color.trim);
    }
    if (trim) {
      narrowFrame(out, [-edge, edge, 0.36, top - 0.57], 0.114, point(0.048), n);
      if (lod > 1) {
        for (let j = 0; j < 10; j++) {
          const t = hash(j, Math.round(width * 37));
          if (t < 0.34) continue;
          const s = -edge + 0.047 + j * edge * 0.174,
            y = top - 0.68 - t * 0.24;
          fill(
            out,
            'tile',
            rect(s, s + 0.091, y, y + 0.097),
            [],
            point(0.067),
            n,
            tone(color.glaze, color.navy, t * 0.71),
          );
        }
      }
    }
  }
}
function exterior(out, lod) {
  for (let j = 0; j < body.length - 1; j++) {
    const a = body[j],
      b = body[j + 1];
    const bayTop = j >= 5 && j <= 7 ? 12.83 : height;
    alcoveWall(out, a, b, bayTop, lod, j === 2 || j === 10);
  }
  const ringPoints = Array.from({ length: 12 }, (_, i) => {
    const a = (i * tau) / 12;
    return [centerX + 6.03 * Math.cos(a), centerZ + 6.03 * Math.sin(a)];
  });
  fill(out, 'wall', body, [ringPoints], ([x, z]) => [x, height, z], up, color.dome);
  const rear = body.slice(5, 9);
  fill(out, 'wall', rear, [], ([x, z]) => [x, 12.8, z], up, color.warm);
}

function threshold(out, lod) {
  const center = -0.55;
  block(out, 'stone', center - 2.67, bottom, 13.12, 5.34, lowerStep - bottom, 1.21, color.floor);
  block(
    out,
    'stone',
    center - 2.57,
    lowerStep,
    12.73,
    5.14,
    upperStep - lowerStep,
    0.67,
    color.floor,
  );
  const steps = lod === 0 ? 2 : 6;
  for (let i = 0; i < steps; i++) {
    const dz = 2.41 / steps;
    const top = upperStep + ((i + 1) * 0.72) / steps;
    block(
      out,
      'stone',
      center - 2.46,
      lowerStep,
      12.79 - (i + 1) * dz,
      4.92,
      top - lowerStep,
      dz + 0.016,
      color.floor,
    );
  }
  block(out, 'stone', center - 2.46, bottom, 4.58, 4.92, interiorBase - bottom, 5.81, color.floor);
}
const passageArch = (count) => arch(interiorBase - 0.014, 6.92, 9.84, 2.25, count);
function portal(out, lod) {
  const center = -0.55,
    half = 6.814,
    z = 13.247,
    H = 20.8,
    back = 8.87,
    count = [3, 5, 9, 14][lod];
  const front =
    (d) =>
    ([x, y]) => [x + center, y, z + d];
  const inside = ([x, y]) => [x + center, y, back];
  const archOuter = arch(upperStep, 10.04, 15.28, 2.75, count);
  const archRim = arch(upperStep - 0.071, 10.08, 15.55, 2.98, count);
  const archDeep = arch(interiorBase - 0.012, 7.14, 10.16, 2.35, count);
  fill(out, 'wall', rect(-half, half, bottom, H), [archOuter], front(0), F, color.wall);
  reveal(
    out,
    'trim',
    archOuter,
    front(0),
    inside,
    (a, b, i) => (i === 0 ? up : [-Math.sign(a[0] + b[0]), -0.3, 0]),
    color.old,
  );
  ring(out, 'trim', archOuter, archRim, front(0.061), F, color.trim, 1);
  fill(out, 'wall', archOuter, [archDeep], inside, F, color.warm);
  const inner2 = passageArch(count);
  const recess = ([x, y]) => [x + center, y, 5.37];
  reveal(
    out,
    'trim',
    inner2,
    inside,
    recess,
    (p, q, i) => (i === 0 ? up : [-Math.sign(p[0] + q[0]), -0.28, 0]),
    color.trim,
  );
  ring(out, 'trim', archDeep, inner2, inside, F, color.trim, 1);
  for (const [x, x2, z2] of [
    [-half, body.at(-1)[0] - center, body.at(-1)[1]],
    [half, body[0][0] - center, body[0][1]],
  ]) {
    const side = [Math.sign(x), 0, 0];
    face(
      out,
      'wall',
      [
        [x + center, bottom, z],
        [x2 + center, bottom, z2],
        [x2 + center, height, z2],
        [x + center, height, z],
      ],
      side,
      color.wall,
    );
    face(
      out,
      'wall',
      [
        front(0)([x, height]),
        front(0)([x, H]),
        [x + center, H, 10.21],
        [x + center, height, 10.21],
      ],
      side,
      color.wall,
    );
    if (lod > 0) {
      const push = x + center + Math.sign(x) * 0.025;
      const q = ([a, b]) => [push, b, a];
      narrowFrame(out, [10.39, 12.89, 1.09, 19.8], 0.216, q, side);
    }
  }
  const cap = ([x, t]) => [x + center, H, t];
  fill(out, 'wall', rect(-half, half, 10.21, z), [], cap, up, color.dome);
  fill(
    out,
    'wall',
    rect(-half, half, height, H),
    [],
    ([x, y]) => [x + center, y, 10.21],
    B,
    color.wall,
  );
  const left = body.at(-1),
    right = body[0],
    join = 10.21;
  const xAt = (p, edge) => mix(p[0], edge, (join - p[1]) / (z - p[1]));
  const porchRoof = [
    left,
    [xAt(left, center - half), join],
    [xAt(right, center + half), join],
    right,
  ];
  fill(out, 'wall', porchRoof, [], ([x, z]) => [x, height, z], up, color.dome);
  const frameList = lod
    ? [
        [5.96, 0.45, 20.18],
        [5.3, 0.54, 19.14],
        [4.37, 0.51, 17.45],
      ]
    : [[5.86, 0.44, 20.12]];
  for (const [s, base, top] of frameList)
    narrowFrame(out, [-s, s, base, top], 0.19, front(0.07), F);
  if (lod > 1) {
    for (let i = 0; i < 27; i++) {
      const t = hash(i, 64),
        x = -5.72 + 0.42 * i;
      if (t < 0.32) continue;
      fill(
        out,
        'tile',
        rect(x, x + 0.16, 16.82 + t * 0.2, 16.96 + t * 0.2),
        [],
        front(0.078),
        F,
        tone(color.glaze, color.navy, t * 0.81),
      );
    }
  }
  const blocks = lod === 0 ? 8 : lod === 1 ? 18 : 37;
  for (let i = 0; i < blocks; i++) {
    const x = center - half + (i * 2 * half) / blocks,
      w = (2 * half) / blocks - 0.023,
      h = 0.09 + 0.15 * hash(i, 80);
    block(
      out,
      'trim',
      x,
      H - 0.072,
      z - 0.11,
      w,
      h,
      0.26,
      tone(color.wall, color.old, hash(i, 81) * 0.74),
    );
  }
  threshold(out, lod);
}

function transition(out, lod) {
  const count = [3, 5, 9, 14][lod];
  const curve = passageArch(count);
  const a = ([x, y]) => [x - 0.55, y, 5.37],
    b = ([x, y]) => [x + centerX, y, hallSouth];
  reveal(
    out,
    'wall',
    curve,
    a,
    b,
    (p, q, i) => (i === 0 ? up : [-Math.sign(p[0] + q[0]), -0.33, 0]),
    color.warm,
  );
  face(
    out,
    'stone',
    [
      a([-2.25, interiorBase]),
      a([2.25, interiorBase]),
      b([2.25, interiorBase]),
      b([-2.25, interiorBase]),
    ],
    up,
    color.floor,
  );
}
function hall(out, lod) {
  const shell = Array.from({ length: 6 }, (_, i) => {
    const t = Math.PI / 2 - Math.PI / 6 + (i * tau) / 6;
    return [centerX + hallRadius * Math.cos(t), centerZ + hallRadius * Math.sin(t)];
  });
  const ceilingCount = lod === 0 ? 12 : 36;
  const ceiling = Array.from({ length: ceilingCount }, (_, i) => {
    const a = (i * tau) / ceilingCount;
    return [centerX + 4.91 * Math.cos(a), centerZ + 4.91 * Math.sin(a)];
  });
  fill(out, 'stone', shell, [], ([x, z]) => [x, interiorBase, z], up, color.floor);
  fill(out, 'tile', shell, [ceiling], ([x, z]) => [x, domeBase + 0.048, z], vertical, color.glaze);
  for (let i = 0; i < shell.length; i++) {
    const a = shell[i],
      b = shell[(i + 1) % shell.length],
      w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / w, (b[1] - a[1]) / w],
      n = [-u[1], 0, u[0]];
    const at =
      (d) =>
      ([x, y]) => [a[0] + (x + w / 2) * u[0] + d * n[0], y, a[1] + (x + w / 2) * u[1] + d * n[2]];
    const highCount = lod === 3 ? 7 : 4;
    const lights =
      lod > 1
        ? [-1.33, 1.33].map((s) =>
            arch(12.76, 13.84, 14.69, 0.48, highCount).map(([p, h]) => [p + s, h]),
          )
        : [];
    if (i === 0) {
      // This is the entrance side of the hall. The aligned opening continues through the porch.
      const start = passageArch([3, 5, 9, 14][lod]);
      fill(
        out,
        'wall',
        rect(-w / 2, w / 2, interiorBase - 0.05, domeBase),
        [start, ...lights],
        at(0),
        n,
        color.warm,
      );
      continue;
    }
    const r = [2, 3, 6, 9][lod];
    const wArc = w * 0.315,
      recess = arch(interiorBase + 0.32, 8.13, 10.91, wArc, r);
    fill(
      out,
      'wall',
      rect(-w / 2, w / 2, interiorBase, domeBase),
      [recess, ...lights],
      at(0),
      n,
      color.wall,
    );
    fill(out, 'wall', recess, [], at(-0.232), n, tone(color.warm, color.old, 0.15));
    reveal(
      out,
      'trim',
      recess,
      at(0),
      at(-0.232),
      (p, q, k) => (k === 0 ? up : inward(p, q, u)),
      color.old,
    );
    const outer = arch(interiorBase + 0.25, 8.19, 11.15, wArc + 0.137, r);
    ring(out, 'tile', recess, outer, at(0.039), n, i % 3 === 0 ? color.navy : color.glaze, 1);
    if (lod > 1) {
      for (let j = 0; j < 16; j++) {
        const x = -w * 0.445 + j * w * 0.055,
          y = 11.55 + (j % 2) * 0.19;
        const pa = [x - 0.06, y],
          pb = [x, y + 0.103],
          pc = [x + 0.06, y],
          pd = [x, y - 0.103];
        face(
          out,
          'tile',
          [pa, pb, pc, pd].map(at(0.034)),
          n,
          j % 3 === 1 ? color.navy : color.glaze,
        );
      }
    }
    fill(
      out,
      'trim',
      rect(-w / 2 + 0.07, w / 2 - 0.07, 12.29, 12.49),
      [],
      at(0.034),
      n,
      color.pale,
    );
    fill(
      out,
      'trim',
      rect(-w / 2 + 0.07, w / 2 - 0.07, 14.84, 15.02),
      [],
      at(0.034),
      n,
      color.trim,
    );
  }
}
function domeY(x, z) {
  const t = Math.min(0.99999, Math.hypot(x, z) / domeRadius);
  return domeBase + domeRise * Math.sqrt(1 - t * t);
}
function domeBowl(out, lod, inside) {
  const n = [9, 15, 42, 64][lod],
    bands = [3, 6, 13, 20][lod];
  const r = domeRadius + (inside ? 0 : 0.19);
  const d = inside ? 0 : 0.34;
  const point = (a, t) => [
    centerX + r * Math.sin(t) * Math.cos(a),
    domeBase + d + domeRise * Math.cos(t),
    centerZ + r * Math.sin(t) * Math.sin(a),
  ];
  for (let j = 0; j < bands; j++) {
    const l = ((j === 0 ? 0.001 : j) * Math.PI) / (2 * bands),
      h = ((j + 1) * Math.PI) / (2 * bands);
    const dm = (l + h) / 2;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      const p = point(a, l),
        q = point(a, h),
        s = point(b, h),
        t = point(b, l);
      const middle = (a + b) / 2;
      const sign = inside ? -1 : 1;
      const normal = [
        Math.sin(dm) * Math.cos(middle) * sign,
        Math.cos(dm) * sign,
        Math.sin(dm) * Math.sin(middle) * sign,
      ];
      out.addQuad(
        inside ? 'plaster' : 'wall',
        'metric:uv',
        [p, q, s, t],
        normal,
        [
          [a * r, l * r],
          [a * r, h * r],
          [b * r, h * r],
          [b * r, l * r],
        ],
        inside
          ? tone(color.navy, color.glaze, hash(i, j) * 0.22)
          : tone(color.dome, color.trim, hash(i, j) * 0.4),
      );
    }
  }
  const cap = Array.from({ length: n }, (_, i) =>
    point((i * tau) / n, (0.001 * Math.PI) / (2 * bands)),
  );
  face(
    out,
    inside ? 'plaster' : 'wall',
    cap,
    inside ? vertical : up,
    inside ? color.navy : color.dome,
  );
}
function mosaic(out, lod) {
  if (lod < 2) return;
  const map = ([x, z]) => [centerX + x, domeY(x, z) - 0.059, centerZ + z];
  const bands = lod === 2 ? [0.91, 2.05, 3.22, 4.1] : [0.7, 1.38, 2.1, 2.84, 3.47, 4.02, 4.47];
  const node = (x, z, r, phase, points) =>
    Array.from({ length: points }, (_, i) => {
      const t = (i * tau) / points + phase;
      return [x + Math.cos(t) * r, z + Math.sin(t) * r];
    });
  const tints = [color.navy, color.glaze, color.navy, color.leaf];
  const stroke = (a, b, w, tint) => {
    const x = b[0] - a[0],
      z = b[1] - a[1],
      length = Math.hypot(x, z);
    const u = (-z * w) / length,
      v = (x * w) / length;
    face(
      out,
      'tile',
      [
        [a[0] - u, a[1] - v],
        [b[0] - u, b[1] - v],
        [b[0] + u, b[1] + v],
        [a[0] + u, a[1] + v],
      ].map(map),
      vertical,
      tint,
    );
  };
  const stars = (x, z, size, c, tint, twist) => {
    const raw = node(x, z, size, twist, 2 * c).map(([u, v], i) =>
      i % 2 ? [(x + u) * 0.5, (z + v) * 0.5] : [u, v],
    );
    const inset = raw.map(([u, v]) => [mix(x, u, 0.815), mix(z, v, 0.815)]);
    for (let i = 0; i < raw.length; i++) {
      const j = (i + 1) % raw.length;
      face(out, 'tile', [raw[i], raw[j], inset[j], inset[i]].map(map), vertical, color.white);
      if (lod === 3) face(out, 'tile', [[x, z], inset[i], inset[j]].map(map), vertical, tint);
    }
  };
  stars(0, 0, 0.56, 10, color.navy, 0);
  for (const [j, r] of bands.entries()) {
    const n = Math.round(r * (lod === 2 ? 4.4 : 6));
    const max = domeRadius * 0.986 - r;
    const size = Math.min(lod === 2 ? 0.31 : 0.29, max * 0.7);
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5) * tau) / n;
      const x = r * Math.cos(a),
        z = r * Math.sin(a);
      stars(x, z, size, 9 + (j % 2), tints[(i + 2 * j) % tints.length], a * 0.5);
      if (lod === 3) {
        const mid = j === bands.length - 1 ? r - 0.23 : r + 0.23;
        const b = a + tau / (2 * n),
          f = a + tau / n;
        stroke([x, z], [Math.cos(b) * mid, Math.sin(b) * mid], 0.023, color.white);
        stroke(
          [Math.cos(b) * mid, Math.sin(b) * mid],
          [Math.cos(f) * r, Math.sin(f) * r],
          0.023,
          color.white,
        );
        if (j > 0) {
          const prior = bands[j - 1] + 0.19;
          stroke([x, z], [Math.cos(b) * prior, Math.sin(b) * prior], 0.014, color.trim);
        }
      }
    }
    const segments = [0, 0, 28, 53][lod],
      inner = node(0, 0, r + size * 0.94, 0, segments),
      outer = node(0, 0, r + size * 1.08, 0, segments);
    for (let i = 0; i < segments; i++) {
      const k = (i + 1) % segments;
      face(
        out,
        'tile',
        [inner[i], inner[k], outer[k], outer[i]].map(map),
        vertical,
        j % 2 ? color.white : color.glaze,
      );
    }
  }
}
function crown(out, lod) {
  const count = 12;
  const skirtRadius = 6.03,
    higher = drumBase + 3.07;
  const p = (a, y, r = skirtRadius) => [centerX + r * Math.cos(a), y, centerZ + r * Math.sin(a)];
  for (let i = 0; i < count; i++) {
    const t = (i * tau) / count,
      s = ((i + 1) * tau) / count,
      m = (t + s) / 2,
      n = [Math.cos(m), 0, Math.sin(m)];
    const trim = [
      p(t, drumBase + 0.46),
      p(s, drumBase + 0.46),
      p(s, drumBase + 2.8),
      p(t, drumBase + 2.8),
    ];
    if (lod > 1) {
      const a = p(t, 0),
        b = p(s, 0);
      const place = ([q, y]) => [mix(a[0], b[0], q), y, mix(a[2], b[2], q)];
      const light = arch(12.63, 13.97, 14.65, 0.185, lod === 3 ? 7 : 4).map(([x, y]) => [
        0.5 + x,
        y,
      ]);
      fill(out, 'wall', rect(0, 1, drumBase, higher), [light], place, n, color.warm);
      const trimLight = arch(12.59, 14.0, 14.73, 0.209, lod === 3 ? 7 : 4).map(([x, y]) => [
        0.5 + x,
        y,
      ]);
      ring(
        out,
        'trim',
        light,
        trimLight,
        ([x, y]) => {
          const [a, b, c] = place([x, y]);
          return [a + 0.031 * n[0], b, c + 0.031 * n[2]];
        },
        n,
        color.pale,
      );
    } else
      face(
        out,
        'wall',
        [p(t, drumBase), p(s, drumBase), p(s, higher), p(t, higher)],
        n,
        color.warm,
      );
    if (lod > 0) {
      const ins = [
        p(t + 0.044, drumBase + 0.59, 6.055),
        p(s - 0.044, drumBase + 0.59, 6.055),
        p(s - 0.044, drumBase + 2.65, 6.055),
        p(t + 0.044, drumBase + 2.65, 6.055),
      ];
      for (let j = 0; j < trim.length; j++) {
        const q = (j + 1) % trim.length;
        const extend = ([x, y, z]) => [x + n[0] * 0.032, y, z + n[2] * 0.032];
        face(out, 'trim', [trim[j], trim[q], ins[q], ins[j]].map(extend), n, color.trim);
      }
      if (lod > 1) {
        for (let j = 0; j < 13; j++) {
          const x = t + 0.05 + (j * (s - t - 0.1)) / 13,
            y = drumBase + 1.02 + hash(j, i) * 1.12;
          if (hash(i, j) < 0.27 || ((x - t) / (s - t) > 0.25 && (x - t) / (s - t) < 0.75)) continue;
          face(
            out,
            'tile',
            [
              p(x, y, 6.061),
              p(x + 0.012, y + 0.068, 6.061),
              p(x + 0.026, y, 6.061),
              p(x + 0.012, y - 0.068, 6.061),
            ],
            n,
            color.navy,
          );
        }
      }
    }
    face(
      out,
      'trim',
      [p(t, higher), p(s, higher), p(s, higher, 5.09), p(t, higher, 5.09)],
      up,
      color.trim,
    );
  }
  const low = 15.18,
    fragments = [
      [0.86, 1.38],
      [1.39, 2.02],
      [2.03, 2.43],
      [2.44, 3.15],
      [3.16, 3.68],
      [3.69, 4.29],
      [4.3, 4.88],
    ];
  for (const [i, [a, b]] of fragments.entries()) {
    const y = 16.44 + 2.24 * Math.sin(0.46 + i * 0.44);
    const n = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    const shade = i > 1 && i < 6 ? color.navy : color.old;
    const width = b - a;
    let t = a;
    const across = lod === 0 ? 1 : lod === 1 ? 3 : 7;
    for (let j = 0; j < across; j++) {
      const f = a + ((j + 1) * width) / across;
      const h = y + hash(j, i) * 0.17;
      face(
        out,
        'wall',
        [p(t, low, 5.56), p(f, low, 5.56), p(f, h, 5.56), p(t, h, 5.56)],
        n,
        color.dome,
      );
      face(
        out,
        'wall',
        [p(t, low, 5.09), p(f, low, 5.09), p(f, h, 5.09), p(t, h, 5.09)],
        n.map((x) => -x),
        color.warm,
      );
      face(
        out,
        'trim',
        [p(t, h, 5.56), p(f, h, 5.56), p(f, h, 5.09), p(t, h, 5.09)],
        up,
        color.trim,
      );
      if (i > 0 && i < 6) {
        face(
          out,
          'tile',
          [p(t, h - 0.76, 5.57), p(f, h - 0.76, 5.57), p(f, h - 0.28, 5.57), p(t, h - 0.28, 5.57)],
          n,
          shade,
        );
        face(
          out,
          'tile',
          [p(t, h - 0.28, 5.57), p(f, h - 0.28, 5.57), p(f, h - 0.01, 5.57), p(t, h - 0.01, 5.57)],
          n,
          color.glaze,
        );
      }
      t = f;
    }
  }
  domeBowl(out, lod, false);
  domeBowl(out, lod, true);
  mosaic(out, lod);
}
function build(builder, lod) {
  const out = rotate(builder);
  exterior(out, lod);
  portal(out, lod);
  transition(out, lod);
  hall(out, lod);
  crown(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
