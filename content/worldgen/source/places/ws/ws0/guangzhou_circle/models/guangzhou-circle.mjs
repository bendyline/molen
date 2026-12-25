/**
 * Guangzhou Circle: two lattice discs, 29 m apart outside to outside, with stacked blocks of offices
 * between them. The discs are cut off by the ground. The lattice was measured on an open photograph of
 * the river front, turned square to the disc (see reference-rights/open-review.md).
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  bronze: { slot: 'window', localRef: 'palette:#fffefd', roughness: 0.42, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82, metallic: 0 },
};

const tint = (hex) =>
  [0, 2, 4].map((index) => {
    const srgb = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
const lattice = tint('d2b278');
const rim = tint('d8bb84');
const faceGlass = tint('98946a');
const glassJoint = tint('6f6a4a');
const loggia = tint('6b5a3c');
const innerGlass = tint('6d7466');
const blockGlass = tint('b39d68');
const blockJoint = tint('85734a');
const slotGlass = tint('5f5639');
const soffit = tint('a98c58');
const terrace = tint('b8ac8c');
const ground = tint('8a8462');

const R = 73.4; // the circle touches 138 m; its lowest 8.8 m lie below the ground
const C = 64.6; // centre of the discs and of the opening
const HOLE = 24;
const FOOT = -2.6;
const OUT = 14.5; // outer face of the lattice
const GLASS = 13.5; // glazing behind it
const BACK = 12.7; // inner side of a disc
const DX = 6.3; // half a diamond across
const DY = 12.1; // and up
const COLUMNS = 6;

/** Cut a convex outline to the half plane a·x + b·y >= c. */
function cut(points, a, b, c) {
  const out = [];
  for (const [i, p] of points.entries()) {
    const q = points[(i + 1) % points.length];
    const u = a * p[0] + b * p[1] - c;
    const v = a * q[0] + b * q[1] - c;
    if (u >= 0) out.push(p);
    if (u >= 0 !== v >= 0) {
      const t = u / (u - v);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}
/** A flat convex piece standing at depth z and facing +Z or -Z. */
function plate(out, slot, points, z, facing, color) {
  if (points.length < 3) return;
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  if (Math.abs(area) < 0.004) return;
  const ring = area > 0 === facing > 0 ? points : [...points].reverse();
  const p = ring.map(([x, y]) => [x, y, z]);
  for (let i = 1; i + 1 < p.length; i++)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [p[0], p[i], p[i + 1]],
      [0, 0, facing],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}
function face(out, slot, points, toward, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const flip = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0;
  const p = flip ? [...points].reverse() : points;
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
const on = (theta, radius) => [radius * Math.cos(theta), C + radius * Math.sin(theta)];

/** Flat ring between two radii, cut at the foot. */
function annulus(out, slot, inner, outer, z, facing, segments, color) {
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments;
    const b = (2 * Math.PI * (i + 1)) / segments;
    plate(
      out,
      slot,
      cut([on(a, inner), on(a, outer), on(b, outer), on(b, inner)], 0, 1, FOOT),
      z,
      facing,
      color,
    );
  }
}
/** The edge of a ring: a band of cylinder between two depths, facing away from or toward the centre. */
function hoop(out, slot, radius, z0, z1, away, segments, color) {
  for (let i = 0; i < segments; i++) {
    const ends = [i, i + 1].map((k) => on((2 * Math.PI * k) / segments, radius));
    let [p, q] = ends;
    if (p[1] < FOOT && q[1] < FOOT) continue;
    const drop = (u, v) => {
      const t = (FOOT - u[1]) / (v[1] - u[1]);
      return [u[0] + (v[0] - u[0]) * t, FOOT];
    };
    if (p[1] < FOOT) p = drop(p, q);
    if (q[1] < FOOT) q = drop(q, p);
    const mid = (2 * Math.PI * (i + 0.5)) / segments;
    const dir = [Math.cos(mid) * away, Math.sin(mid) * away, 0];
    face(
      out,
      slot,
      [
        [...p, z0],
        [...q, z0],
        [...q, z1],
        [...p, z1],
      ],
      dir,
      color,
    );
  }
}

/** The parts of a straight line that lie on the glazed ring. */
function onRing(start, end, half) {
  const d = [end[0] - start[0], end[1] - start[1]];
  const length = Math.hypot(...d);
  const crossings = (radius) => {
    const y = start[1] - C;
    const m = start[0] * d[0] + y * d[1];
    const k = m * m - length * length * (start[0] ** 2 + y * y - radius * radius);
    if (k <= 0) return;
    const root = Math.sqrt(k);
    return [(-m - root) / length ** 2, (-m + root) / length ** 2];
  };
  const outer = crossings(R - 1.1 - half * 0.4);
  if (!outer) return [];
  const lo = Math.max(0, outer[0]);
  const hi = Math.min(1, outer[1]);
  const hole = crossings(HOLE + 1 + half * 0.4);
  const parts = hole
    ? [
        [lo, Math.min(hi, hole[0])],
        [Math.max(lo, hole[1]), hi],
      ]
    : [[lo, hi]];
  return parts
    .filter(([a, b]) => (b - a) * length > 0.4)
    .map(([a, b]) => [a, b].map((t) => [start[0] + d[0] * t, start[1] + d[1] * t]));
}
/** A member of the lattice: a bar standing out from the glazing. */
function bar(out, sign, start, end, width, z, sides, slot = 'gold', color = lattice) {
  for (const [a, b] of onRing(start, end, width / 2)) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(-(b[1] - a[1]) / length) * (width / 2), ((b[0] - a[0]) / length) * (width / 2)];
    const ring = cut(
      [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ],
      0,
      1,
      FOOT,
    );
    plate(out, slot, ring, sign * z, sign, color);
    if (!sides) continue;
    for (const s of [-1, 1]) {
      const ends = [a, b].map((end) => [end[0] + n[0] * s, end[1] + n[1] * s]);
      if (ends.every(([, y]) => y <= FOOT)) continue;
      const [p, q] = ends.map((end, i) => {
        const other = ends[1 - i];
        if (end[1] >= FOOT) return end;
        const t = (FOOT - end[1]) / (other[1] - end[1]);
        return [end[0] + (other[0] - end[0]) * t, FOOT];
      });
      face(
        out,
        slot,
        [
          [...p, sign * GLASS],
          [...q, sign * GLASS],
          [...q, sign * z],
          [...p, sign * z],
        ],
        [n[0] * s, n[1] * s, 0],
        color,
      );
    }
  }
}

/** Heights of the horizontal bars, above and below the centre alike. */
const COURSES = [0, 15.95, 31.7, 36.3, 48.4];
function disc(out, sign, detail) {
  const fine = detail === 'street';
  const far = detail === 'skyline';
  const segments = fine ? 96 : far ? 24 : 48;
  annulus(out, 'glass', HOLE, R - 0.2, sign * GLASS, sign, segments, faceGlass);
  annulus(out, 'glass', HOLE, R, sign * BACK, -sign, far ? 16 : segments, innerGlass);
  annulus(out, 'gold', R - 1.45, R, sign * OUT, sign, segments, rim);
  hoop(out, 'gold', R, sign * BACK, sign * OUT, 1, segments, rim);
  if (!far) {
    annulus(out, 'gold', HOLE, HOLE + 1.25, sign * OUT, sign, segments / 2, rim);
    hoop(out, 'gold', R - 1.45, sign * GLASS, sign * OUT, -1, segments, lattice);
    hoop(out, 'gold', HOLE + 1.25, sign * GLASS, sign * OUT, 1, segments / 2, lattice);
  }
  hoop(out, 'gold', HOLE, sign * BACK, sign * OUT, -1, far ? 16 : segments / 2, soffit);

  // Three rows of the glazing lie deeper and read as dark bands under a bar.
  if (!far)
    for (const [y0, y1] of [
      [109.6, 112.6],
      [48.9, 52],
    ])
      bar(
        out,
        sign,
        [-R, (y0 + y1) / 2],
        [R, (y0 + y1) / 2],
        y1 - y0,
        GLASS + 0.05,
        false,
        'bronze',
        loggia,
      );
  if (fine) {
    for (let x = -71.4; x <= 71.5; x += 2.1)
      bar(out, sign, [x, FOOT], [x, C + R], 0.13, GLASS + 0.1, false, 'glass', glassJoint);
    for (let y = 3.6; y < 137; y += 3.6)
      bar(out, sign, [-R, y], [R, y], 0.13, GLASS + 0.14, false, 'glass', glassJoint);
  }

  // Diagonals run straight through from rim to rim.
  const sides = !far;
  const wide = far ? 1.7 : 1.15;
  const step = far ? 2 : 1;
  const reach = COLUMNS * 2 + 2;
  for (let k = -reach; k <= reach; k += step)
    for (const lean of [-1, 1]) {
      const rise = 80;
      const run = (rise * DX) / DY;
      bar(
        out,
        sign,
        [k * 2 * DX - lean * run, C - rise],
        [k * 2 * DX + lean * run, C + rise],
        wide,
        lean > 0 ? OUT - 0.08 : OUT - 0.12,
        sides,
      );
    }
  for (const course of COURSES)
    for (const y of course ? [C + course, C - course] : [C]) {
      if (far && course === 31.7) continue;
      bar(out, sign, [-R, y], [R, y], course === 31.7 ? 0.55 : 0.85, OUT - 0.04, sides);
    }
  if (!far)
    for (let k = -COLUMNS; k <= COLUMNS; k++)
      for (const [from, to] of [
        [0, 15.95],
        [2 * DY, 3 * DY],
        [4 * DY, 80],
      ])
        for (const side of [1, -1])
          bar(
            out,
            sign,
            [k * 2 * DX, C + side * from],
            [k * 2 * DX, C + side * to],
            0.6,
            OUT - 0.2,
            sides,
          );

  // Closed triangles: a short row over and under the opening, a tall pierced row near top and foot.
  const inside = (points, inset) =>
    points.every(([x, y]) => {
      const r = Math.hypot(x, y - C);
      return r < R - inset && r > HOLE + 0.6;
    });
  for (let k = -COLUMNS; k <= COLUMNS; k++)
    for (const side of [1, -1]) {
      const x = k * 2 * DX;
      const at = (dx, course) => [x + dx, C + side * course];
      const half = ((2 * DY - 15.95) * DX) / DY;
      const low = [at(-half, 15.95), at(half, 15.95), at(0, 2 * DY)];
      if (inside(low, 0.8)) plate(out, 'gold', low, sign * (OUT - 0.16), sign, lattice);
      const tall = [at(-DX, 3 * DY), at(DX, 3 * DY), at(0, 4 * DY)];
      if (!inside([at(0, 4 * DY), at(0, 3 * DY)], 1)) continue;
      const kept = inside(tall, 0.3)
        ? tall
        : [at(0, 3 * DY), at(k > 0 ? -DX : DX, 3 * DY), at(0, 4 * DY)];
      plate(out, 'gold', kept, sign * (OUT - 0.16), sign, lattice);
      if (!fine || kept !== tall) continue;
      for (const dx of [-1.75, 1.75])
        for (const [base, tip] of [
          [1.1, 4],
          [6.6, 4.9],
        ])
          plate(
            out,
            'bronze',
            [
              at(dx - 0.95, 3 * DY + base),
              at(dx + 0.95, 3 * DY + base),
              at(dx * (base > 5 ? 0.8 : 1), 3 * DY + tip),
            ],
            sign * (OUT - 0.1),
            sign,
            loggia,
          );
    }
}

/** Half width of a block that still touches the circle with its outer corners. */
const reachOf = (y0, y1, radius = R - 0.7) =>
  Math.sqrt(radius * radius - Math.max(Math.abs(y0 - C), Math.abs(y1 - C)) ** 2);
// Two stacks of blocks, four storeys each and half a block out of step.
const STACKS = [
  { z: [1.9, BACK], levels: [15, 24, 34.4, 48.9, 63.3, 77.7, 92, 106.5, 121, 133.5] },
  { z: [-9.4, 0.8], levels: [15, 26.8, 41.2, 55.7, 70.2, 84.6, 99, 113.4, 127.8, 136.6] },
];
const VOID = [40.2, 89]; // the squared passage behind the round opening
function block(out, x0, x1, y0, y1, z0, z1, color, far = false) {
  const p = (x, y, z) => [x, y, z];
  face(
    out,
    'glass',
    [p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0)],
    [-1, 0, 0],
    color,
  );
  face(
    out,
    'glass',
    [p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)],
    [1, 0, 0],
    color,
  );
  face(
    out,
    'glass',
    [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0)],
    [0, 0, -1],
    color,
  );
  // From afar the side toward the river disc stands against the next stack or the disc itself.
  if (!far)
    face(
      out,
      'glass',
      [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)],
      [0, 0, 1],
      color,
    );
  face(
    out,
    'roof',
    [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)],
    [0, 1, 0],
    terrace,
  );
  face(
    out,
    'gold',
    [p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)],
    [0, -1, 0],
    soffit,
  );
}
function offices(out, detail) {
  const spans = (y0, y1) => {
    const cuts = [y0, ...VOID.filter((y) => y > y0 + 0.2 && y < y1 - 0.2), y1];
    return cuts.slice(1).map((to, i) => [cuts[i], to]);
  };
  for (const [index, { z, levels }] of STACKS.entries())
    for (let i = 0; i + 1 < levels.length; i++) {
      const [y0, y1] = [levels[i], levels[i + 1]];
      const reach = reachOf(y0, y1);
      for (const [lo, hi] of spans(y0, y1)) {
        const open = (lo + hi) / 2 > VOID[0] && (lo + hi) / 2 < VOID[1];
        const inner = HOLE + 0.7 + ((i + index) % 2) * 0.9;
        for (const [x0, x1] of open
          ? [
              [-reach, -inner],
              [inner, reach],
            ]
          : [[-reach, reach]])
          block(
            out,
            x0,
            x1,
            lo,
            hi,
            z[0],
            detail === 'skyline' && index ? 1.9 : z[1],
            blockGlass,
            detail === 'skyline',
          );
      }
      if (detail !== 'street') continue;
      // Storeys and panes on the end walls.
      const stripe = (a, b, x, side) =>
        face(
          out,
          'glass',
          [
            [x, a[0], a[1]],
            [x, b[0], a[1]],
            [x, b[0], b[1]],
            [x, a[0], b[1]],
          ],
          [side, 0, 0],
          blockJoint,
        );
      for (const side of [-1, 1]) {
        const x = side * (reach + 0.05);
        for (let y = y0 + 3.6; y < y1 - 0.6; y += 3.6)
          stripe([y - 0.11, z[0]], [y + 0.11, z[1]], x, side);
        const panes = 5;
        for (let k = 1; k < panes; k++) {
          const mid = z[0] + ((z[1] - z[0]) * k) / panes;
          stripe([y0, mid - 0.07], [y1, mid + 0.07], x + side * 0.03, side);
        }
      }
    }
  if (detail === 'skyline') return;
  // Dark joint between the two stacks, two metres behind their ends.
  const joints = STACKS[1].levels;
  for (let i = 0; i + 1 < joints.length; i++)
    for (const [lo, hi] of spans(joints[i], joints[i + 1])) {
      const reach = reachOf(joints[i], joints[i + 1]) - 3;
      const open = (lo + hi) / 2 > VOID[0] && (lo + hi) / 2 < VOID[1];
      for (const [x0, x1] of open
        ? [
            [-reach, -HOLE - 2.4],
            [HOLE + 2.4, reach],
          ]
        : [[-reach, reach]])
        if (x1 - x0 > 0.5) block(out, x0, x1, lo, hi, 0.7, 2, slotGlass);
    }
}

function solid(out, slot, lo, hi, color, ends = true) {
  const [x0, y0, z0] = lo;
  const [x1, y1, z1] = hi;
  const c = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [c[i], c[(i + 1) % 4]];
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(a[0] + b[0]) / 2 - (x0 + x1) / 2, 0, (a[1] + b[1]) / 2 - (z0 + z1) / 2],
      color,
    );
  }
  if (!ends) return;
  face(
    out,
    slot,
    c.map(([x, z]) => [x, y1, z]),
    [0, 1, 0],
    color,
  );
  face(
    out,
    slot,
    c.map(([x, z]) => [x, y0, z]),
    [0, -1, 0],
    color,
  );
}
/** Ground storey, the four columns under each end, and the two crossing arches of the entrance. */
function foot(out, detail) {
  solid(out, 'glass', [-37, FOOT, -BACK + 0.4], [37, 15.1, BACK], ground);
  for (const side of [-1, 1]) {
    const x = side * 50.2;
    for (const z of [-13.4, -4.6, 5, 13.4]) {
      const top =
        Math.abs(z) > 13
          ? C - Math.sqrt((R - 0.4) ** 2 - (50.2 + (detail === 'skyline' ? 0 : 0.95)) ** 2) + 1.4
          : 15.1;
      solid(
        out,
        'gold',
        [x - 0.95, FOOT, z - 0.95],
        [x + 0.95, top, z + 0.95],
        lattice,
        detail !== 'skyline',
      );
    }
    if (detail !== 'skyline')
      solid(out, 'gold', [x - 0.35, 5.2, -12.5], [x + 0.35, 6, 12.5], lattice);
  }
  if (detail === 'skyline') return;
  const steps = detail === 'street' ? 18 : 8;
  for (const [cx, z] of [
    [-3, 17.4],
    [3, 20.6],
  ]) {
    const at = (i, grow) => {
      const a = (Math.PI * i) / steps;
      return [cx + (7 + grow) * Math.cos(a), Math.max(FOOT, -0.4 + (8.2 + grow) * Math.sin(a))];
    };
    for (let i = 0; i < steps; i++) {
      const [a, b, c, d] = [at(i, 0), at(i, 0.8), at(i + 1, 0.8), at(i + 1, 0)];
      const mid = (Math.PI * (i + 0.5)) / steps;
      const up = [Math.cos(mid), Math.sin(mid), 0];
      plate(out, 'gold', [a, b, c, d], z + 0.45, 1, rim);
      plate(out, 'gold', [a, b, c, d], z - 0.45, -1, rim);
      face(
        out,
        'gold',
        [
          [...b, z - 0.45],
          [...c, z - 0.45],
          [...c, z + 0.45],
          [...b, z + 0.45],
        ],
        up,
        rim,
      );
      face(
        out,
        'gold',
        [
          [...a, z - 0.45],
          [...d, z - 0.45],
          [...d, z + 0.45],
          [...a, z + 0.45],
        ],
        up.map((v) => -v),
        rim,
      );
    }
    for (const side of [-1, 1])
      solid(
        out,
        'gold',
        [cx + side * 7.4 - 0.4, FOOT, z - 0.45],
        [cx + side * 7.4 + 0.4, -0.38, z + 0.45],
        rim,
      );
  }
}

export function buildGuangzhouCircle(out, detail = 'street') {
  offices(out, detail);
  for (const sign of [-1, 1]) disc(out, sign, detail);
  foot(out, detail);
}

export function buildSkyline(out) {
  buildGuangzhouCircle(out, 'skyline');
}

export function buildDistrict(out) {
  buildGuangzhouCircle(out, 'district');
}
