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
  brick: surface('wall', 'brick_longformat', 0.97),
  trim: surface('trim', 'brick_stack', 0.96),
  stone: surface('foundation', 'stone_limestone_weathered', 0.99),
  door: surface('door', 'wood_vertical', 0.89),
};
const c = palette({
  brick: 'a57459',
  dark: '825a42',
  sand: 'b58e71',
  aged: '98775f',
  warm: 'ac8064',
  gray: 'a89986',
  dome: 'ab8266',
  weather: '937861',
  trim: 'a27558',
  carved: 'b99475',
  paving: 'b0a697',
  board: '4d392e',
  timber: '5f4938',
  shadow: '77604c',
});
const {
  axis: [U, V],
  lowerStep,
  upperStep,
  lowestGrade,
} = JSON.parse(readFileSync(new URL('../matkerim-plan.json', import.meta.url), 'utf8'));
const look = [0, 0, 1],
  away = [0, 0, -1];
const map = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const remap = (out) => ({
  addTriangle(s, r, p, n, u, c0) {
    out.addTriangle(s, r, p.map(map), map(n), u, c0);
  },
  addQuad(s, r, p, n, u, c0) {
    out.addQuad(s, r, p.map(map), map(n), u, c0);
  },
  addConvexPolygon(s, r, p, n, u, c0) {
    out.addConvexPolygon(s, r, p.map(map), map(n), u, c0);
  },
});
const rect = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const blend = (x, y, t) => x.map((i, k) => mix(i, y[k], t));
const noise = (i, j) => ((753 * i + 512 * j + 59 * i * j + 547) % 991) / 991;
function arch(x, b, s, h, w, n) {
  const v = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [x + w * (1 - t), s + (h - s) * Math.pow(t, 0.58)];
  });
  return [
    [x - w, b],
    [x + w, b],
    ...v,
    ...v
      .slice(0, -1)
      .reverse()
      .map(([u, y]) => [2 * x - u, y]),
  ];
}
function fill(out, k, outer, holes, map, n, tone) {
  const coords = outer.concat(...holes);
  let offset = outer.length;
  const indices = holes.map((h) => {
    const i = offset;
    offset += h.length;
    return i;
  });
  const tris = earcut(coords.flat(), indices);
  for (let i = 0; i < tris.length; i += 3)
    face(
      out,
      k,
      tris.slice(i, i + 3).map((j) => map(coords[j])),
      n,
      tone,
    );
}
function wallInset(out, k, outline, front, back, shade) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const n = [a[1] - b[1], b[0] - a[0], 0];
    face(out, k, [front(a), front(b), back(b), back(a)], n, shade);
  }
}
const atZ =
  (z) =>
  ([x, y]) => [x, y, z];
const width = 6.15;
const base = lowestGrade - 0.18;
const fore = 5.98;
const rear = -5.94;
function north(out, q) {
  const piers = arch(0, upperStep, 4.5, 5.82, 1.99, [4, 7, 11, 15][q]);
  const outer = [
    [-width, base],
    [width, base],
    [width, 5.15],
    [5.57, 5.15],
    [5.57, 6.47],
    [5.15, 6.47],
    [5.15, 6.79],
    [-5.15, 6.79],
    [-5.15, 6.47],
    [-5.57, 6.47],
    [-5.57, 5.15],
    [-width, 5.15],
  ];
  const panel = atZ(fore);
  const court = atZ(4.6);
  const entry = rect(-0.96, 0.96, upperStep, 3.0);
  fill(out, 'brick', outer, [piers], panel, look, c.brick);
  wallInset(out, 'brick', piers, panel, court, c.dark);
  fill(out, 'brick', piers, [entry], court, look, c.dark);
  wallInset(out, 'door', entry, court, atZ(4.47), c.timber);
  fill(out, 'door', entry, [], atZ(4.47), look, c.board);
  block(out, 'door', -1.13, 2.94, 4.56, 2.26, 0.15, 0.17, c.timber);
  for (const x of [-3.71, 2.26]) {
    block(out, 'brick', x, base, 4.52, 1.45, 6.93 - base, 1.5, c.warm);
    block(out, 'trim', x - 0.024, 6.88, 5.7, 1.49, 0.095, 0.34, c.aged);
  }
  block(out, 'brick', -3.74, 6.73, 4.51, 7.48, 0.27, 1.52, c.warm);
  block(out, 'stone', -3.36, lowerStep - 0.43, 5.61, 6.72, 0.43, 0.87, c.paving);
  block(out, 'stone', -2.26, lowerStep - 0.11, 4.99, 4.52, 0.29, 1.29, c.gray);
  if (q < 2) return;
  const surround = arch(0, upperStep, 4.51, 5.93, 2.11, [4, 7, 11, 15][q]);
  const bevel = atZ(fore + 0.017);
  for (let i = 2; i < piers.length - 1; i++)
    face(
      out,
      'trim',
      [bevel(piers[i]), bevel(piers[i + 1]), bevel(surround[i + 1]), bevel(surround[i])],
      look,
      blend(c.trim, c.carved, 0.12 + 0.14 * noise(i, 3)),
    );
  for (let i = 0; i < 16; i++) {
    const x = -0.91 + 0.117 * i;
    block(out, 'door', x, upperStep + 0.03, 4.472, 0.025, 2.62, 0.029, c.timber);
  }
  for (let i = 0; i < 30; i++) {
    const x = -3.3 + i * 0.22;
    block(
      out,
      'trim',
      x,
      lowerStep - 0.116,
      6.482,
      0.043,
      0.093,
      0.014,
      blend(c.trim, c.aged, noise(i, 1)),
    );
  }
}

function wallSide(out, side, q) {
  const vent = arch(-0.72, 3.34, 3.84, 4.12, 0.35, q + 2);
  const x = side * width;
  const f = ([z, y]) => [x, y, z];
  const inset = ([z, y]) => [x - 0.2 * side, y, z];
  const n = [side, 0, 0];
  fill(out, 'brick', rect(rear, fore, base, 5.15), side === 1 ? [vent] : [], f, n, c.brick);
  if (side === 1) {
    fill(out, 'trim', vent, [], inset, n, c.shadow);
    for (const [i, a] of vent.entries()) {
      const b = vent[(i + 1) % vent.length];
      face(out, 'trim', [f(a), f(b), inset(b), inset(a)], up, c.aged);
    }
    if (q > 0) {
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 9; j++) {
          const z = -1.03 + 0.102 * i,
            y = 3.38 + 0.075 * j;
          if (j > 5 && Math.abs(i - 3) > 2) continue;
          face(
            out,
            'stone',
            [
              [x - 0.055 * side, y - 0.013, z],
              [x - 0.055 * side, y + 0.023, z + 0.033],
              [x - 0.055 * side, y + 0.055, z],
              [x - 0.055 * side, y + 0.021, z - 0.031],
            ],
            n,
            c.gray,
          );
        }
    }
  }
}

function envelope(out, q) {
  wallSide(out, -1, q);
  wallSide(out, 1, q);
  fill(out, 'brick', rect(-width, width, base, 5.15), [], atZ(rear), away, c.aged);
  const steps = [
    [6.151, rear, 4.58, 5.08, 5.16],
    [5.57, -5.54, 4.74, 5.15, 6.48],
    [5.2, -5.22, 4.52, 6.47, 7.25],
    [4.86, -4.89, 4.16, 7.23, 7.54],
  ];
  for (const [i, [w, z, f, y, h]] of steps.entries()) {
    block(
      out,
      i === 0 ? 'brick' : 'trim',
      -w,
      y,
      z,
      2 * w,
      h - y,
      f - z,
      blend(c.brick, c.aged, i * 0.087),
    );
  }
  for (const [left, right] of [
    [-width, -3.7],
    [3.7, width],
  ]) {
    face(
      out,
      'trim',
      [
        [left, 5.15, 4.57],
        [right, 5.15, 4.57],
        [right, 5.15, fore],
        [left, 5.15, fore],
      ],
      up,
      c.sand,
    );
  }
  if (q < 2) return;
  for (const [id, z, normal] of [
    [9, rear - 0.009, away],
    [7, fore + 0.009, look],
  ]) {
    for (let i = 0; i < 21; i++) {
      const x = -6.0 + i * 0.58;
      for (let j = 0; j < 8; j++) {
        const shift = 0.23 * (j % 2),
          y = base + 0.152 * j + 0.041 * noise(i, j);
        if (noise(i + id, j) < 0.28 || (z > 0 && Math.abs(x + shift) < 2.02 && y > upperStep))
          continue;
        const w = 0.16 + 0.2 * noise(i, j + 1);
        const tone = blend(c.aged, c.gray, 0.27 + 0.45 * noise(i, j + 3));
        face(
          out,
          'trim',
          rect(x + shift, Math.min(6.14, x + shift + w), y, y + 0.054).map(atZ(z)),
          normal,
          tone,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (width + 0.008),
      n = [side, 0, 0];
    for (let i = 0; i < 21; i++)
      for (let j = 0; j < 8; j++) {
        if (noise(i + 2 * side + 3, j) < 0.39) continue;
        const z = rear + 0.14 + 0.55 * i + 0.16 * (j % 2),
          y = base + 0.14 * j + 0.032 * noise(i, j);
        const tone = blend(c.aged, c.gray, 0.22 + 0.47 * noise(i, j + 11));
        face(
          out,
          'trim',
          rect(z, z + 0.17 + 0.13 * noise(i, j + 1), y, y + 0.057).map(([u, v]) => [x, v, u]),
          n,
          tone,
        );
      }
  }
}

function cupola(out, q) {
  const layers = [
    [7.51, 4.49],
    [7.65, 4.53],
    [7.83, 4.48],
    [8.28, 4.25],
    [8.73, 3.92],
    [9.13, 3.55],
    [9.64, 2.96],
    [10.03, 2.3],
    [10.31, 1.63],
    [10.54, 0.91],
    [10.66, 0.38],
    [10.73, 0],
  ];
  const segments = [16, 26, 40, 63][q];
  const chosen = q < 1 ? layers.filter((_, i) => i % 2 === 0 || i === layers.length - 1) : layers;
  const course = (angle, y, r) => [
    r * Math.cos(angle),
    y + 0.02 * Math.cos(3 * angle) * (r / 4.53),
    -0.45 + r * Math.sin(angle),
  ];
  for (let i = 0; i < segments; i++)
    for (let j = 1; j < chosen.length; j++) {
      const a = (i * 2 * Math.PI) / segments,
        b = ((i + 1) * 2 * Math.PI) / segments;
      const [y, r] = chosen[j - 1],
        [h, v] = chosen[j];
      const p = [course(a, y, r), course(b, y, r), course(b, h, v)];
      if (v > 0) p.push(course(a, h, v));
      face(
        out,
        j === 1 ? 'trim' : 'brick',
        p,
        [Math.cos((a + b) / 2), 0.45, Math.sin((a + b) / 2)],
        blend(c.dome, c.weather, 0.1 + 0.13 * noise(i, j)),
      );
    }
  if (q > 0) block(out, 'trim', -0.048, 10.69, -0.496, 0.096, 0.18, 0.096, c.dark);
}

function build(out, q) {
  const local = remap(out);
  envelope(local, q);
  north(local, q);
  cupola(local, q);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
