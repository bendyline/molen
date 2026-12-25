/**
 * The Cebu Provincial Capitol: a white H-shaped block with a concave entrance pavilion, an
 * octagonal drum and dome, a columned rear portico and two drive-through porches.
 * Sizes in metres; y = 0 is the paved court in front of the entrance steps. The front was fitted
 * to open photographs, see reference-rights/open-review.md. The plan follows exterior-fit.json.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.7 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  pane: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark window glass and door leaves',
    roughness: 0.4,
    metallic: 0.05,
  },
};
const white = rgb('e8e8e3');
const trim = rgb('f1f0eb');
const shade = rgb('d3d5d2');
const basement = rgb('dddeda');
const roofing = rgb('cdc6b4');
const domeWhite = rgb('e3e4e0');
const paint = rgb('8fa9a2');
const green = rgb('a7b196');
const greenDark = rgb('86937a');
const glass = rgb('3d474b');
/** Mean of glass and piers, for the far level that has no single windows. */
const blend = rgb('9fa5a5');
const lattice = rgb('8b908c');
const mullion = rgb('d8dad6');
const door = rgb('2b2321');
const wood = rgb('5b2f22');
const gold = rgb('c9a04b');
const goldShade = rgb('a8803a');
const bronze = rgb('5c4a34');
const letters = rgb('4e4a42');
const step = rgb('d9b99a');
const stone = rgb('dcd5c8');

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/** Emits a closed body whose faces run one way round, turned so that they look outward. */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  for (const p of faces) face(out, slot, volume > 0 ? p : p.toReversed(), color);
}

function triangles(ring) {
  const flat = earcut(ring.flat());
  return Array.from({ length: flat.length / 3 }, (_, i) => {
    const [a, b, c] = flat.slice(3 * i, 3 * i + 3);
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    return turn < 0 ? [a, c, b] : [a, b, c];
  });
}
const area = (ring) =>
  ring.reduce((sum, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return sum + a * d - b * c;
  }, 0);

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  for (const [a, b, c] of triangles(ring))
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
  body(out, slot, faces, color);
}
const upright = (x, z, y) => [x, y, z];

/** A plan outline that runs with its outside on the left, so that offsets grow outward. */
const outline = (ring) => (area(ring) < 0 ? ring : ring.toReversed());

function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const normal = (s, t) => {
      const [x, z] = [t[0] - s[0], t[1] - s[1]];
      const l = Math.hypot(x, z);
      return [-z / l, x / l];
    };
    const [n, m] = [normal(a, p), normal(p, b)];
    const k = d / (1 + n[0] * m[0] + n[1] * m[1]);
    return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k];
  });
}

const slab = (out, slot, ring, y0, y1, color) =>
  extrude(out, slot, ring, upright, y0, y1, color);

/** Walls with a raised edge around a sunken roof. */
function parapet(out, ring, y0, top, roof, width, color) {
  const inside = offset(ring, -width);
  const lift = (r, y) => r.map(([x, z]) => [x, y, z]);
  const rows = [lift(ring, y0), lift(ring, top), lift(inside, top), lift(inside, roof)];
  const flat = triangles(ring);
  for (const [a, b, c] of flat)
    face(out, 'wall', [rows[0][a], rows[0][b], rows[0][c]], color);
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      face(
        out,
        j === 1 ? 'wall' : 'trim',
        [rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]],
        j === 1 ? color : trim,
      );
    }
  for (const [a, b, c] of triangles(inside))
    face(out, 'roof', [rows[3][c], rows[3][b], rows[3][a]], roofing);
}

function block(out, slot, lo, hi, color) {
  slab(
    out,
    slot,
    [
      [lo[0], lo[2]],
      [hi[0], lo[2]],
      [hi[0], hi[2]],
      [lo[0], hi[2]],
    ],
    lo[1],
    hi[1],
    color,
  );
}

/** Oval rings [x, y, z, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, rings, sides, color, shift = 0) {
  const rows = rings.map(([x, y, z, a, b = a]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + shift)) / sides;
      return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
    }),
  );
  const faces = [];
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
    }
  for (let i = 2; i < sides; i++) {
    faces.push([rows[0][0], rows[0][i], rows[0][i - 1]]);
    faces.push([rows.at(-1)[0], rows.at(-1)[i - 1], rows.at(-1)[i]]);
  }
  body(out, slot, faces, color);
}

/** A square bar between two points. */
function bar(out, slot, a, b, size, color) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((v, k) => v + i * s[k] + j * t[k]));
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...[0, 1, 2, 3].map((i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]),
    ],
    color,
  );
}

/* ----------------------------------------------------------------- walls */

/** A wall from one plan point to the next, outside on the left: `at(u, y, distance)`. */
function wallAt([x0, z0], [x1, z1]) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [ex, ez] = [(x1 - x0) / length, (z1 - z0) / length];
  const at = (u, y, d = 0) => [x0 + ex * u - ez * d, y, z0 + ez * u + ex * d];
  return { at, length };
}
function sheet(out, slot, at, u0, u1, y0, y1, d, color) {
  face(out, slot, [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)], color);
}

/** Glass with a grid of bars. `rail` adds the low iron balcony of the main floor. */
function pane(out, at, u, w, lo, hi, [cols, rows], detail, d = 0.03, rail = false) {
  sheet(out, 'pane', at, u - w / 2, u + w / 2, lo, hi, d, glass);
  if (detail < 2) return;
  sheet(out, 'trim', at, u - w / 2 - 0.18, u + w / 2 + 0.18, lo - 0.22, lo, d + 0.05, trim);
  const thick = detail > 2 ? 0.035 : 0.05;
  const nc = detail > 2 ? cols : 2;
  const nr = detail > 2 ? rows : 2;
  for (let i = 1; i < nc; i++) {
    const x = u - w / 2 + (w * i) / nc;
    sheet(out, 'metal', at, x - thick, x + thick, lo, hi, d + 0.03, mullion);
  }
  for (let j = 1; j < nr; j++) {
    const y = lo + ((hi - lo) * j) / nr;
    sheet(out, 'metal', at, u - w / 2, u + w / 2, y - thick, y + thick, d + 0.035, mullion);
  }
  if (rail && detail > 2) {
    for (const y of [lo + 0.1, lo + 0.85])
      sheet(out, 'metal', at, u - w / 2, u + w / 2, y - 0.04, y + 0.04, d + 0.09, trim);
    for (let i = 0; i < 9; i++) {
      const x = u - w / 2 + (w * (i + 0.5)) / 9;
      sheet(out, 'metal', at, x - 0.025, x + 0.025, lo + 0.1, lo + 0.85, d + 0.08, trim);
    }
  }
}

/** Glass with a round head. */
function arched(out, at, u, w, lo, hi, detail, d = 0.03) {
  const k = detail > 1 ? 8 : 4;
  const top = hi - w / 2;
  const ring = [
    [u - w / 2, lo],
    [u + w / 2, lo],
    ...Array.from({ length: k + 1 }, (_, i) => {
      const t = (Math.PI * i) / k;
      return [u + (w / 2) * Math.cos(t), top + (w / 2) * Math.sin(t)];
    }),
  ];
  for (const [a, b, c] of triangles(ring))
    face(
      out,
      'pane',
      [a, b, c].map((i) => at(ring[i][0], ring[i][1], d)),
      glass,
    );
  if (detail < 2) return;
  for (const t of [-0.25, 0, 0.25]) {
    const reach = top + (w / 2) * Math.sqrt(1 - 4 * t * t) - 0.05;
    sheet(out, 'metal', at, u + t * w - 0.035, u + t * w + 0.035, lo, reach, d + 0.03, mullion);
  }
  for (let y = lo + 0.7; y < top; y += 0.75)
    sheet(out, 'metal', at, u - w / 2, u + w / 2, y - 0.03, y + 0.03, d + 0.035, mullion);
}

const mainRows = [
  { w: 1.5, lo: 1, hi: 2.55, grid: [4, 4] },
  { w: 1.95, lo: 4.4, hi: 8, grid: [6, 9], rail: true },
  { w: 1.95, lo: 9.72, hi: 11.55, grid: [5, 4] },
];
const lowRows = [
  { w: 1.3, lo: 1.35, hi: 3, grid: [4, 5] },
  { w: 1.7, lo: 5.25, hi: 7.9, grid: [5, 6], rail: true },
];

function bays(out, from, to, count, rows, detail, skip = () => false, pilasters = false) {
  if (!detail) return;
  const { at, length } = wallAt(from, to);
  const pitch = length / count;
  const foot = rows === mainRows ? 0.27 : 0.1;
  for (let i = 0; i < count; i++) {
    const u = pitch * (i + 0.5);
    for (const [j, r] of rows.entries())
      if (!skip(at(u, 0, 0), j))
        pane(out, at, u, r.w, r.lo, r.hi, r.grid, detail, j ? 0.03 : foot + 0.03, r.rail);
  }
  if (!pilasters || detail < 1) return;
  for (let i = 0; i <= count; i++) {
    const u = Math.min(length - 0.45, Math.max(0.45, pitch * i));
    const ring = [
      [u - 0.45, -0.05],
      [u + 0.45, -0.05],
      [u + 0.45, 0.24],
      [u - 0.45, 0.24],
    ];
    if (detail === 1) sheet(out, 'trim', at, u - 0.45, u + 0.45, 3.2, 12.1, 0.1, trim);
    else extrude(out, 'trim', ring, (a, d, y) => at(a, y, d), 3.05, 12.2, trim);
  }
}

/** Main ranges: basement, two floors, architrave, cornice and attic. */
function range(out, ring, detail) {
  const deep = plan.levels.deep;
  if (!detail) {
    slab(out, 'wall', ring, deep, 13.3, white);
    slab(out, 'roof', offset(ring, 0.4), 13.2, 16, trim);
    return;
  }
  slab(out, 'base', offset(ring, 0.25), deep, 3.1, basement);
  slab(out, 'wall', ring, 3, 12.2, white);
  if (detail > 1) slab(out, 'trim', offset(ring, 0.26), 12.15, 12.95, white);
  slab(out, 'trim', offset(ring, 0.62), 12.9, 13.66, trim);
  parapet(out, offset(ring, -0.1), 13.6, detail > 1 ? 16.02 : 16.24, 15.5, 0.4, white);
  if (detail > 1) collar(out, offset(ring, 0), 16, 16.24, 0.6, trim);
}

/** A band around the top of a parapet, open in the middle. */
function collar(out, ring, y0, y1, width, color) {
  const inside = offset(ring, -width);
  const lift = (r, y) => r.map(([x, z]) => [x, y, z]);
  const rows = [lift(ring, y0), lift(ring, y1), lift(inside, y1), lift(inside, y0)];
  const faces = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const [a, b] = [rows[j], rows[(j + 1) % 4]];
      faces.push([a[i], a[k], b[k], b[i]]);
    }
  body(out, 'trim', faces, color);
}

/** Lower end blocks with the hallway of the mapped court path through them. */
function endBlock(out, ring, hall, detail) {
  const deep = plan.levels.deep;
  const cut = (keep) => {
    const [z0, z1] = keep;
    const points = [];
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      const inside = (p) => p[1] >= z0 && p[1] <= z1;
      if (inside(a)) points.push(a);
      for (const z of a[1] < b[1] ? [z0, z1] : [z1, z0])
        if ((a[1] - z) * (b[1] - z) < 0)
          points.push([a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]);
    }
    return points;
  };
  for (const keep of [
    [-99, hall[0]],
    [hall[1], 99],
  ]) {
    const part = outline(cut(keep));
    slab(out, 'base', part, deep, plan.levels.hall, detail ? basement : white);
  }
  if (!detail) {
    slab(out, 'roof', ring, plan.levels.hall, 10.2, white);
    return;
  }
  slab(out, 'wall', ring, plan.levels.hall, 9.1, white);
  slab(out, 'trim', offset(ring, 0.3), 9, 9.4, trim);
  parapet(out, offset(ring, -0.05), 9.35, 10.2, 9.7, 0.35, white);
  if (detail > 1) slab(out, 'trim', offset(ring, 0.12), 4.55, 4.85, trim);
}

/** The drive-through porch at the end of a lower block. */
function porch(out, [x0, x1, z0, z1], outer, detail) {
  const deep = plan.levels.deep;
  const wide = 1.25;
  block(out, 'wall', [x0, 4, z0], [x1, 5.35, z1], white);
  if (detail) block(out, 'trim', [x0 - 0.12, 4.6, z0 - 0.12], [x1 + 0.12, 4.8, z1 + 0.12], trim);
  for (const z of [z0, z1 - wide]) {
    const [a, b] = outer < 0 ? [x0, x0 + wide] : [x1 - wide, x1];
    block(out, 'wall', [a, 1.3, z], [b, 4.02, z + wide], white);
    block(out, 'base', [a - 0.03, deep, z - 0.03], [b + 0.03, 1.32, z + wide + 0.03], paint);
  }
}

function ranges(out, detail) {
  const { west, east, westEnd, eastEnd, westPorch, eastPorch, smallPorches, hall } = plan;
  for (const ring of [west, east]) range(out, outline(ring), detail);
  for (const ring of [westEnd, eastEnd]) endBlock(out, outline(ring), hall, detail);
  porch(out, westPorch, -1, detail);
  porch(out, eastPorch, 1, detail);
  for (const [x0, x1, z0, z1] of smallPorches)
    block(out, 'wall', [x0, plan.levels.deep, z0], [x1, 4.4, z1], white);
  if (!detail) {
    for (const [list, rows] of [
      [[...plan.mainWalls.front, ...plan.mainWalls.other], mainRows.slice(1)],
      [plan.endWalls, lowRows.slice(1)],
    ])
      for (const [from, to, count] of list) {
        const { at, length } = wallAt(from, to);
        const edge = length / count / 4;
        for (const { lo, hi } of rows)
          sheet(out, 'wall', at, edge, length - edge, lo, hi, 0.06, blend);
      }
    return;
  }
  const line = (list, rows, pilasters) => {
    for (const [from, to, count] of list) {
      const skip = ([x, , z], j) =>
        (rows === lowRows && !j && z > hall[0] - 1.4 && z < hall[1] + 1.4 && Math.abs(x) > 30) ||
        (rows === lowRows && Math.abs(z - (hall[0] + hall[1]) / 2) < 6 && Math.abs(x) > 50 && j === 0);
      bays(out, from, to, count, rows, detail, skip, pilasters);
    }
  };
  line(plan.mainWalls.front, mainRows, true);
  line(plan.mainWalls.other, detail > 1 ? mainRows : mainRows.slice(1), false);
  line(plan.endWalls, lowRows, false);
}

/* -------------------------------------------------------------- pavilion */

const cx = 2.07;
const front = { half: 9.12, z: 24.85, back: 13 };
const bow = { a: 5.35, b: 6.2, z: 23.97 };
const bowZ = (w) => bow.z - bow.b * Math.sqrt(Math.max(0, 1 - (w / bow.a) ** 2));

function hollow(steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / steps;
    return [cx + bow.a * Math.sin(t), bow.z - bow.b * Math.cos(t)];
  });
}
function pavilionRing(half, z, steps) {
  return [
    [cx - half, z],
    [cx - bow.a - 0.15, z],
    [cx - bow.a - 0.15, bow.z],
    ...hollow(steps),
    [cx + bow.a + 0.15, bow.z],
    [cx + bow.a + 0.15, z],
    [cx + half, z],
    [cx + half, front.back],
    [cx - half, front.back],
  ];
}

/** A band that follows the hollow wall only. */
function hollowBand(out, slot, steps, y0, y1, depth, color, from = 0, to = 1) {
  const all = hollow(steps);
  const pick = all.slice(Math.round(from * steps), Math.round(to * steps) + 1);
  const shift = (d) =>
    pick.map(([x, z]) => {
      const n = [(cx - x) / bow.a ** 2, (bow.z - z) / bow.b ** 2];
      const l = Math.hypot(...n);
      return [x + (n[0] / l) * d, z + (n[1] / l) * d];
    });
  slab(out, slot, [...shift(-0.05), ...shift(depth).toReversed()], y0, y1, color);
}

const strokes = {
  A: '00-25 25-40 12-32',
  C: '45-05 05-00 00-40',
  D: '00-05 05-34 34-31 31-00',
  E: '00-05 05-45 03-33 00-40',
  F: '00-05 05-45 03-33',
  G: '45-05 05-00 00-40 40-42 42-22',
  H: '00-05 40-45 03-43',
  I: '20-25',
  L: '05-00 00-40',
  M: '00-05 05-22 22-45 45-40',
  N: '00-05 05-40 40-45',
  O: '00-05 05-45 45-40 40-00',
  P: '00-05 05-45 45-43 43-03',
  R: '00-05 05-45 45-43 43-03 13-40',
  S: '45-05 05-03 03-43 43-40 40-00',
  T: '20-25 05-45',
  U: '05-00 00-40 40-45',
  V: '05-20 20-45',
  X: '00-45 05-40',
  Y: '05-23 23-45 23-20',
};
/** Words of the front, laid as thin strokes on the hollow wall. */
function inscription(out) {
  const lines = [
    ['THE AUTHORITY OF THE GOVERNMENT', 16.25, 7],
    ['EMANATES FROM THE PEOPLE', 15.72, 5.5],
    ['ERECTED A D MCMXXXVII', 15.19, 4.9],
  ];
  const size = 0.3;
  const place = (s, y) => {
    const t = s / 5.9;
    const x = bow.a * Math.sin(t);
    return [cx + x, y, bow.z - bow.b * Math.cos(t) + 0.03 / Math.max(0.3, Math.cos(t))];
  };
  for (const [text, y, width] of lines) {
    const pitch = width / text.length;
    for (const [i, letter] of [...text].entries()) {
      if (!strokes[letter]) continue;
      const s0 = (i + 0.5 - text.length / 2) * pitch - pitch * 0.34;
      const spot = (code) => [
        s0 + (Number(code[0]) / 4) * pitch * 0.68,
        y + (Number(code[1]) / 5) * size,
      ];
      for (const stroke of strokes[letter].split(' ')) {
        const [a, b] = stroke.split('-').map(spot);
        const d = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(...d);
        const n = [(-d[1] / l) * 0.022, (d[0] / l) * 0.022];
        face(
          out,
          'metal',
          [
            place(a[0] - n[0], a[1] - n[1]),
            place(b[0] - n[0], b[1] - n[1]),
            place(b[0] + n[0], b[1] + n[1]),
            place(a[0] + n[0], a[1] + n[1]),
          ],
          letters,
        );
      }
    }
  }
}

/** A robed figure standing on y, raising the arm on side `sign`. */
function robed(out, x, y, z, height, sign, detail, color, dark) {
  const n = [4, 6, 8, 12][detail];
  const k = height / 3.1;
  const r = (h, a, b) => [x, y + h * k, z, a * k, b * k];
  turned(
    out,
    'metal',
    [r(0, 0.42, 0.36), r(0.5, 0.38, 0.32), r(1.6, 0.42, 0.33), r(2.1, 0.36, 0.28), r(2.5, 0.47, 0.27), r(2.62, 0.16, 0.15)],
    n,
    color,
  );
  turned(
    out,
    'metal',
    [r(2.6, 0.12, 0.12), r(2.72, 0.17, 0.18), r(2.92, 0.19, 0.2), r(3.1, 0.09, 0.1)],
    n,
    color,
  );
  if (detail < 2) return;
  const p = (a, h, d) => [x + a * k, y + h * k, z + d * k];
  bar(out, 'metal', p(sign * 0.4, 2.42, 0), p(sign * 0.72, 1.98, 0.12), 0.18 * k, color);
  bar(out, 'metal', p(sign * 0.72, 1.98, 0.12), p(sign * 0.66, 2.55, 0.3), 0.15 * k, color);
  bar(out, 'metal', p(sign * 0.66, 2.55, 0.3), p(sign * 0.66, 2.75, 0.32), 0.2 * k, dark);
  bar(out, 'metal', p(-sign * 0.42, 2.42, 0), p(-sign * 0.52, 1.7, 0.18), 0.19 * k, color);
  bar(out, 'metal', p(-sign * 0.52, 1.7, 0.18), p(-sign * 0.12, 1.95, 0.36), 0.16 * k, color);
  bar(out, 'metal', p(-sign * 0.3, 2.45, 0.24), p(sign * 0.3, 0.9, 0.34), 0.14 * k, dark);
}

function entrance(out, detail) {
  const half = 6.83;
  const z = 26.6;
  const sill = 0.42;
  const deep = plan.levels.deep;
  const top = 5.4;
  // Its roof is the terrace that reaches back to the hollow wall.
  const back = bow.z - bow.b - 0.3;
  block(out, 'marble', [cx - half, deep, back], [cx + half, 5.2, z], green);
  block(out, 'trim', [cx - half - 0.12, 5.18, back], [cx + half + 0.12, top, z + 0.12], trim);
  const { at } = wallAt([cx - half, z], [cx + half, z]);
  const c = half;
  for (const u of [-3.68, 0, 3.68]) {
    if (!detail) {
      sheet(out, 'pane', at, c + u - 0.9, c + u + 0.9, sill, 3.5, 0.05, door);
      continue;
    }
    sheet(out, 'trim', at, c + u - 1.18, c + u + 1.18, sill, 3.89, 0.05, trim);
    sheet(out, 'pane', at, c + u - 0.86, c + u + 0.86, sill, 3.52, 0.09, door);
    if (detail > 1) {
      for (const s of [-1, 1])
        sheet(out, 'pane', at, c + u + s * 0.79 - 0.07, c + u + s * 0.79 + 0.07, sill, 3.52, 0.13, wood);
      turned(
        out,
        'metal',
        [
          [cx + u, 4.3, z + 0.02, 0.02, 0.08],
          [cx + u, 4.38, z + 0.02, 0.23, 0.08],
          [cx + u, 4.6, z + 0.02, 0.32, 0.09],
          [cx + u, 4.82, z + 0.02, 0.23, 0.08],
          [cx + u, 4.9, z + 0.02, 0.02, 0.08],
        ],
        4,
        bronze,
        0.5,
      );
    }
  }
  if (detail > 1) {
    sheet(out, 'marble', at, 0, 2 * half, 4.52, 4.6, 0.035, greenDark);
    for (const u of [-5.3, -1.84, 1.84, 5.3]) {
      block(out, 'metal', [cx + u - 0.12, 2.35, z], [cx + u + 0.12, 2.95, z + 0.25], bronze);
      if (Math.abs(u) < 3)
        block(out, 'metal', [cx + u - 0.36, 1.35, z], [cx + u + 0.36, 2.2, z + 0.06], glass);
    }
  }
  const treads = detail > 1 ? 3 : 1;
  for (let i = 0; i < treads; i++) {
    const y = (sill * (treads - i)) / treads;
    const g = 0.35 + 0.6 * i;
    block(
      out,
      'base',
      [cx - half - 0.25 - 0.3 * i, i ? -0.6 : deep, z - 0.4],
      [cx + half + 0.25 + 0.3 * i, y - 0.002 * i, z + g],
      step,
    );
  }
  if (detail)
    for (const s of [-1, 1]) {
      const [a, b] = [cx + s * 7.95, cx + s * 9.9].toSorted((p, q) => p - q);
      block(out, 'base', [a, deep, 24.6], [b, 1.2, 27.4], paint);
      turned(
        out,
        'base',
        [
          [(a + b) / 2, 1.15, 26.2, 0.28],
          [(a + b) / 2, 1.75, 26.2, 0.42],
        ],
        8,
        trim,
      );
    }
}

function pavilion(out, detail) {
  const steps = [4, 8, 20, 32][detail];
  const deep = plan.levels.deep;
  const low = pavilionRing(front.half, front.z, steps);
  const high = pavilionRing(8.95, 24.6, steps);
  slab(out, 'wall', low, deep, 14.15, white);
  if (!detail) {
    slab(out, 'trim', offset(high, 0.3), 14.1, 17.86, trim);
    for (const s of [-1, 1]) {
      block(out, 'trim', [cx + s * 6.15 - 0.65, 5, 24], [cx + s * 6.15 + 0.65, 15.16, 25.5], white);
      block(out, 'metal', [cx + s * 6.15 - 0.35, 15.1, 25], [cx + s * 6.15 + 0.35, 18.2, 25.4], gold);
    }
    entrance(out, detail);
    return;
  }
  if (detail > 1) slab(out, 'trim', offset(low, 0.22), 13.85, 14.12, shade);
  slab(out, 'trim', offset(low, 0.48), 14.1, 14.57, trim);
  slab(out, 'wall', high, 14.5, 17.1, white);
  slab(out, 'trim', offset(high, 0.28), 17.05, 17.3, trim);
  parapet(out, offset(high, 0.05), 17.25, 17.86, 17.4, 0.5, white);
  for (const s of [-1, 1]) {
    const [a, b] = [cx + s * 5.5, cx + s * 6.83].toSorted((p, q) => p - q);
    block(out, 'trim', [a + 0.02, deep, 24.6], [b - 0.02, 13.55, 25.5], white);
    block(out, 'trim', [a - 0.06, 13.5, 24.5], [b + 0.06, 15.02, 25.62], trim);
    block(out, 'trim', [a - 0.12, 15, 24.4], [b + 0.12, 15.16, 25.7], trim);
    robed(out, cx + s * 6.15, 15.14, 25.15, 3.12, s < 0 ? 1 : -1, detail, gold, goldShade);
    if (detail > 1)
      for (const u of [-0.35, 0.35])
        turned(
          out,
          'trim',
          [
            [cx + s * 6.165 + u, 14.45, 25.62, 0.05, 0.05],
            [cx + s * 6.165 + u, 14.6, 25.62, 0.17, 0.06],
            [cx + s * 6.165 + u, 14.75, 25.62, 0.05, 0.05],
          ],
          6,
          shade,
        );
  }
  entrance(out, detail);
  hollowBand(out, 'trim', steps, 12.6, 13.1, 0.2, trim);
  const spot = (w) => {
    const z = bowZ(w);
    const n = [-w / bow.a ** 2, (bow.z - z) / bow.b ** 2];
    const l = Math.hypot(...n);
    return { p: [cx + w, z], n: [n[0] / l, n[1] / l] };
  };
  const chord = (w0, w1, lift) => {
    const [a, b] = [spot(w0), spot(w1)];
    return wallAt(
      [a.p[0] + a.n[0] * lift, a.p[1] + a.n[1] * lift],
      [b.p[0] + b.n[0] * lift, b.p[1] + b.n[1] * lift],
    );
  };
  for (const [w0, w1] of [
    [-4.4, -3],
    [-1, 1],
    [3, 4.4],
  ]) {
    const { at, length } = chord(w0, w1, 0.12);
    const mid = length / 2;
    const size = length - 0.02;
    for (const [lo, hi] of [
      [9.92, 12.35],
      [5.45, 8.1],
    ]) {
      const ring = [
        [-0.16, -0.5],
        [length + 0.16, -0.5],
        [length + 0.16, 0.05],
        [-0.16, 0.05],
      ];
      extrude(out, 'trim', ring, (a, d, y) => at(a, y, d), lo - 0.2, hi + 0.16, trim);
      if (lo > 9 && detail > 1) {
        sheet(out, 'pane', at, mid - size / 2, mid + size / 2, lo, hi, 0.08, lattice);
        const [nc, nr] = detail > 2 ? [7, 9] : [4, 4];
        for (let i = 0; i < nc; i++)
          for (let j = 0; j < nr; j++) {
            const u = mid - size / 2 + (size * (i + 0.5)) / nc;
            const y = lo + ((hi - lo) * (j + 0.5)) / nr;
            const [du, dy] = [(size / nc) * 0.3, ((hi - lo) / nr) * 0.32];
            sheet(out, 'pane', at, u - du, u + du, y - dy, y + dy, 0.115, glass);
          }
      } else pane(out, at, mid, size, lo, hi, [6, 7], detail, 0.08);
    }
    if (detail > 1) {
      const p = at(mid, 9.05, 0.02);
      turned(
        out,
        'metal',
        [
          [p[0], 8.72, p[2], 0.22, 0.12],
          [p[0], 8.86, p[2], 0.34, 0.14],
          [p[0], 9.24, p[2], 0.34, 0.14],
          [p[0], 9.38, p[2], 0.22, 0.12],
        ],
        8,
        bronze,
        0.5,
      );
    }
  }
  if (detail > 1) {
    for (const [w0, w1] of [
      [-2.62, -1.55],
      [1.55, 2.62],
      [-5.12, -4.72],
      [4.72, 5.12],
    ]) {
      const { at, length } = chord(w0, w1, 0.06);
      const ring = [
        [0, -0.4],
        [length, -0.4],
        [length, 0.12],
        [0, 0.12],
      ];
      extrude(out, 'trim', ring, (a, d, y) => at(a, y, d), 5.2, 12.62, trim);
    }
  }
  if (detail > 2) inscription(out);
}

/* ------------------------------------------------------------ drum, dome */

function dome(out, detail) {
  const z = 11.8;
  const ring = (y, r) => [cx, y, z, r];
  const big = 6.1;
  turned(out, 'wall', [ring(13.5, big), ring(20.35, big)], 8, domeWhite, 0.5);
  if (detail)
    turned(out, 'trim', [ring(20.3, big + 0.1), ring(20.52, big + 0.1), ring(20.8, 5.4)], 8, trim, 0.5);
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const t = (Math.PI / 4) * i;
      const r = big * Math.cos(Math.PI / 8);
      const p = (s) => [
        cx + r * Math.sin(t) + s * Math.cos(t),
        z + r * Math.cos(t) - s * Math.sin(t),
      ];
      const { at } = wallAt(p(-1.95), p(1.95));
      sheet(out, 'trim', at, 0.05, 3.85, 17.6, 19.95, 0.035, trim);
      sheet(out, 'wall', at, 0.1, 3.8, 17.7, 19.85, 0.07, shade);
      sheet(out, 'wall', at, 0.16, 3.74, 17.76, 19.79, 0.1, domeWhite);
    }
  const n = [8, 16, 32, 48][detail];
  const rows = [3, 5, 9, 12][detail];
  const curve = Array.from({ length: rows + 1 }, (_, i) => {
    const t = (i / rows) * 1.34;
    return ring(21.55 + 4.98 * Math.sin(t), 5.1 * Math.cos(t));
  });
  turned(out, 'wall', [ring(20.5, 5.1), ...curve], n, domeWhite);
  if (detail) turned(out, 'trim', [ring(21.42, 5.2), ring(21.6, 5.2)], n, trim);
  if (detail > 1) {
    for (let i = 0; i < 16; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 16;
      const r = 5.1 * Math.cos(Math.PI / n);
      const w = detail > 2 ? 0.3 : 0.28;
      const [s, c] = [Math.sin(t), Math.cos(t)];
      const p = (u) => [cx + r * s + u * c, z + r * c - u * s];
      arched(out, wallAt(p(-0.6), p(0.6)).at, 0.6, 2 * w, 20.72, 21.28, 1, 0.06);
    }
    for (let i = 0; i < 16; i++) {
      const t = (2 * Math.PI * (Math.floor(i / 2) + (i % 2 ? 0.17 : -0.17))) / 8;
      const points = Array.from({ length: detail > 2 ? 8 : 5 }, (_, j) => {
        const e = 0.03 + (1.2 * j) / (detail > 2 ? 7 : 4);
        const r = 5.13 * Math.cos(e);
        return [cx + r * Math.sin(t), 21.55 + 5.02 * Math.sin(e), z + r * Math.cos(t)];
      });
      for (let j = 1; j < points.length; j++)
        bar(out, 'trim', points[j - 1], points[j], 0.09, trim);
    }
  }
  if (detail) turned(out, 'trim', [ring(26.2, 1.35), ring(26.5, 1.35)], detail > 1 ? 16 : 8, trim);
  turned(
    out,
    'trim',
    detail
      ? [ring(26.45, 0.32), ring(26.9, 0.28), ring(27.05, 0.36), ring(27.3, 0.2), ring(27.5, 0.05)]
      : [ring(26.2, 0.6), ring(27.5, 0.1)],
    detail > 1 ? 10 : 4,
    trim,
  );
  if (detail > 2) {
    const post = (i) => {
      const t = (2 * Math.PI * i) / 12;
      return [cx + 1.25 * Math.sin(t), z + 1.25 * Math.cos(t)];
    };
    for (let i = 0; i < 12; i++) {
      const [[a, b], [c, d]] = [post(i), post(i + 1)];
      bar(out, 'metal', [a, 26.45, b], [a, 27.05, b], 0.04, shade);
      bar(out, 'metal', [a, 27.05, b], [c, 27.05, d], 0.04, shade);
    }
  }
}

/* --------------------------------------------------------- rear portico */

const rear = { x: 1.95, half: 14.8, back: -17.6, front: -21.6, floor: 4.15, bay: 4.1 };

function rearRing(steps) {
  const r = 1.7;
  const [l, h, z] = [rear.x - rear.half, rear.x + rear.half, rear.back];
  const arc = Array.from({ length: steps + 1 }, (_, i) => (Math.PI / 2) * (i / steps));
  return outline([
    [l, -5],
    ...arc.map((t) => [l + r * Math.sin(t), z + r * Math.cos(t)]),
    ...arc.toReversed().map((t) => [h - r * Math.sin(t), z + r * Math.cos(t)]),
    [h, -5],
  ]);
}

function group(out, x, y, z, figures, detail) {
  for (const [dx, h, dz] of figures)
    if (detail > 1) robed(out, x + dx, y, z + dz, h, dx < 0 ? -1 : 1, 1, bronze, bronze);
    else
      turned(
        out,
        'metal',
        [
          [x + dx, y, z + dz, 0.32],
          [x + dx, y + h, z + dz, 0.14],
        ],
        4,
        bronze,
        0.5,
      );
}

function rearHall(out, detail) {
  const ring = rearRing([1, 3, 6, 6][detail]);
  const deep = plan.levels.deep;
  const { x, floor, bay } = rear;
  slab(out, 'wall', ring, deep, 13, white);
  if (detail) {
    slab(out, 'trim', offset(ring, 0.5), 12.9, 13.66, trim);
    parapet(out, offset(ring, -0.1), 13.6, 16.24, 15.6, 0.4, white);
  } else slab(out, 'roof', offset(ring, 0.3), 12.9, 16, trim);
  const reach = 2.5 * bay + 0.6;
  block(out, 'base', [x - reach, deep, rear.front], [x + reach, floor, rear.back + 0.2], basement);
  block(out, 'wall', [x - reach, 11.3, rear.front], [x + reach, 13.3, rear.back + 0.2], white);
  if (detail) block(
    out,
    'trim',
    [x - reach - 0.25, 13.25, rear.front - 0.25],
    [x + reach + 0.25, 13.62, rear.back + 0.2],
    trim,
  );
  for (let i = 0; i < 6; i++) {
    const u = x + (i - 2.5) * bay;
    if (i === 0 || i === 5 || !detail)
      block(out, 'trim', [u - 0.58, floor - 0.02, rear.front + 0.02], [u + 0.58, 11.32, rear.front + 1.2], trim);
    else
      turned(
        out,
        'trim',
        [
          [u, floor - 0.02, rear.front + 0.62, 0.62],
          [u, floor + 0.2, rear.front + 0.62, 0.55],
          [u, 10.85, rear.front + 0.62, 0.46],
          [u, 11.32, rear.front + 0.62, 0.62],
        ],
        [4, 6, 14, 20][detail],
        trim,
      );
  }
  const top = 13.6;
  const middle = rear.front + 1.1;
  if (detail) {
    group(
      out,
      x,
      top,
      middle,
      [
        [-1.9, 1.3, 0],
        [-0.75, 2.1, 0],
        [0.1, 2.5, 0.1],
        [0.85, 2.1, 0],
        [1.8, 1.2, 0],
      ],
      detail,
    );
    for (const s of [-1, 1])
      group(
        out,
        x + s * 9.4,
        top,
        middle,
        [
          [-0.5, 1.5, 0],
          [0.45, 1.2, 0],
        ],
        detail,
      );
  }
  for (const s of [-1, 1]) {
    const near = x + s * reach;
    const far = x + s * rear.half;
    const [a, b] = [near, far].toSorted((p, q) => p - q);
    block(out, 'base', [a, deep, rear.front - 2.4], [b, floor, rear.back + 0.2], basement);
    const count = [1, 5, 14, 25][detail];
    const run = 6.8;
    const profile = [
      [near, deep],
      [near, floor],
    ];
    if (!detail) profile.push([near - s * run, 0]);
    for (let i = 1; i <= count && detail; i++) {
      // A slight sag keeps the inner corners off one line, which has no area to triangulate.
      const y = floor * (1 - i / count) - 0.02 * Math.sin((Math.PI * i) / count);
      profile.push([near - (s * run * (i - 1)) / count, y], [near - (s * run * i) / count, y]);
    }
    profile.push([near - s * run, deep]);
    extrude(
      out,
      'base',
      profile,
      (u, y, z) => [u, y, z],
      rear.front - 2.4,
      rear.front - 0.02,
      stone,
    );
    if (detail > 1) {
      const wall = [
        [near + s * 0.02, floor - 0.1],
        [near + s * 0.02, floor + 0.85],
        [near - s * run, 0.95],
        [near - s * run, -0.4],
      ];
      extrude(out, 'wall', wall, (u, y, z) => [u, y, z], rear.front - 2.6, rear.front - 2.3, white);
      block(
        out,
        'wall',
        [a, floor - 0.1, rear.front - 2.6],
        [b, floor + 0.85, rear.front - 2.3],
        white,
      );
      turned(
        out,
        'trim',
        [
          [near - s * (run + 0.4), -0.4, rear.front - 2.4, 0.42],
          [near - s * (run + 0.4), 1.2, rear.front - 2.4, 0.4],
          [near - s * (run + 0.4), 1.25, rear.front - 2.4, 0.1],
          [near - s * (run + 0.4), 2.3, rear.front - 2.4, 0.08],
          [near - s * (run + 0.4), 2.35, rear.front - 2.4, 0.24],
          [near - s * (run + 0.4), 2.8, rear.front - 2.4, 0.12],
        ],
        8,
        trim,
      );
    }
  }
  if (!detail) {
    const { at } = wallAt([x + reach - 1.2, rear.back], [x - reach + 1.2, rear.back]);
    for (let i = 0; i < 5; i++)
      sheet(out, 'pane', at, 0.6 + i * bay, 3 + i * bay, 4.3, 10.7, 0.05, glass);
    return;
  }
  const back = wallAt([x + rear.half, rear.back], [x - rear.half, rear.back]).at;
  for (let i = 0; i < 5; i++) {
    const u = rear.half + (i - 2) * bay;
    arched(out, back, u, 2, 6.9, 10.7, detail);
    pane(out, back, u, 1.7, floor + 0.05, 6.45, [4, 4], detail);
  }
  for (const s of [-1, 1]) {
    const u = rear.half + s * 11.6;
    pane(out, back, u, 1.4, 8.9, 10.3, [4, 3], detail);
    arched(out, back, u, 1.5, 4.9, 7.6, detail);
    const [p, q] =
      s < 0
        ? [
            [x - rear.half, -14.6],
            [x - rear.half, -5.4],
          ]
        : [
            [x + rear.half, -5.4],
            [x + rear.half, -14.6],
          ];
    const side = wallAt(p, q);
    for (let i = 0; i < 3; i++) {
      const c = (side.length * (i + 0.5)) / 3;
      arched(out, side.at, c, 1.7, 6.9, 10.7, detail);
      pane(out, side.at, c, 1.5, 4.4, 6.4, [4, 4], detail);
      pane(out, side.at, c, 1.1, 1.1, 2.5, [3, 3], detail);
      if (detail > 1)
        extrude(
          out,
          'trim',
          [
            [c - 1.1, -0.05],
            [c + 1.1, -0.05],
            [c + 1.1, 0.75],
            [c - 1.1, 0.75],
          ],
          (a, d, y) => side.at(a, y, d),
          4.05,
          4.25,
          trim,
        );
    }
  }
  const base = wallAt([x + reach, rear.front], [x - reach, rear.front]).at;
  sheet(out, 'trim', base, reach - 1.1, reach + 1.1, -0.1, 2.75, 0.04, trim);
  sheet(out, 'pane', base, reach - 0.85, reach + 0.85, -0.1, 2.5, 0.08, door);
  for (const s of [-1, 1]) pane(out, base, reach + s * 2.9, 1, 1.2, 2.5, [3, 3], detail);
  if (detail < 2) return;
  for (let i = 0; i < 5; i++) {
    const u0 = x + (i - 2.5) * bay + 0.55;
    const u1 = u0 + bay - 1.1;
    const z = rear.front + 0.62;
    for (const y of [floor + 0.12, floor + 0.95])
      bar(out, 'metal', [u0, y, z], [u1, y, z], 0.07, trim);
    const n = detail > 2 ? 9 : 4;
    for (let j = 1; j < n; j++) {
      const u = u0 + ((u1 - u0) * j) / n;
      bar(out, 'metal', [u, floor + 0.12, z], [u, floor + 0.95, z], 0.04, trim);
    }
  }
}

function build(out, detail) {
  ranges(out, detail);
  slab(out, 'wall', outline(plan.link), plan.levels.deep, 14, white);
  if (detail) parapet(out, outline(plan.link), 13.9, 15.6, 15, 0.4, white);
  pavilion(out, detail);
  dome(out, detail);
  rearHall(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
