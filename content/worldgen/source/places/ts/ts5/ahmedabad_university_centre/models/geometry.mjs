/** Concrete student centre on a tartan grid: stepped recesses, slate bands, brick stripes, east verandas, solar roof. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  slate: { slot: 'wall', graph: 'stone_granite', roughness: 0.6 },
  brick: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing',
    roughness: 0.25,
    metallic: 0.1,
  },
  panel: {
    slot: 'roof',
    localRef: 'palette:#fffffe',
    name: 'Solar canopy panels',
    roughness: 0.35,
    metallic: 0.1,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Yellow metal doors',
    roughness: 0.5,
    metallic: 0.1,
  },
};
const CONCRETE = [rgb('b5b6b0'), rgb('aeafa9'), rgb('bbbbb5')],
  JOINT = rgb('77776f'),
  SLATE = rgb('474c55'),
  SLATE_LINE = rgb('363a41'),
  BRICK = rgb('774836'),
  BRICK_DARK = rgb('4a332a'),
  CREAM = rgb('b9a682'),
  GOLD = rgb('b98d45'),
  GLASS = [rgb('2a3438'), rgb('323d40'), rgb('252d31')],
  SOFFIT = rgb('8a8a85'),
  STEEL = rgb('cfd3d6'),
  CANOPY = rgb('4c6468'),
  PALE = rgb('d9dde0'),
  POT = rgb('9c4e37'),
  DECK = rgb('9b9a94');

const W = 48.4,
  D = 17.4,
  DEPTH = 1.2,
  Y0 = 0.45,
  TOP = 23.3;
/** Tartan grid: narrow solid bays of 5 m between recessed bays of 10.3 m, from the east end. */
const EDGES = [
  48.4, 43.4, 33.1, 28.1, 17.8, 12.8, 2.5, -2.5, -12.8, -17.8, -28.1, -33.1, -43.4, -48.4,
];
/** Joints between the concrete lifts, over the foot of the slate base. */
const COURSES = [
  1.1, 2.2, 3.3, 4.15, 5.2, 6.25, 7.35, 8.15, 9.25, 10.3, 11.4, 12.2, 13.25, 14.35, 15.45, 16.2,
  17.25, 18.3, 19.4, 20.15, 21.35, 22.45,
];
const BAND_A = [17.2, 18.25],
  BAND_B = [9.25, 10.3],
  BASE_TOP = 2.2;

const lerp = (a, b, t) => a + (b - a) * t;
const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, p, color, want) {
  let n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const u = p[1].map((v, i) => v - p[0][i]),
    w = p[2].map((v, i) => v - p[0][i]);
  const area = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function quad(out, slot, a, b, c, d, color, want) {
  tri(out, slot, [a, b, c], color, want);
  tri(out, slot, [a, c, d], color, want);
}
function flat(out, slot, plan, y, color, up = 1) {
  const ids = earcut(plan.flat());
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => [plan[ids[i + k]][0], y + Y0, plan[ids[i + k]][1]]),
      color,
      [0, up, 0],
    );
}
/** Axis-parallel box; heights count from the foot of the slate base. */
function box(out, slot, [x0, x1], [y0, y1], [z0, z1], color, sides = 'udnsew') {
  const p = (x, y, z) => [x, y + Y0, z];
  if (sides.includes('s'))
    quad(out, slot, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), color, [0, 0, 1]);
  if (sides.includes('n'))
    quad(out, slot, p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), color, [0, 0, -1]);
  if (sides.includes('e'))
    quad(out, slot, p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0), color, [1, 0, 0]);
  if (sides.includes('w'))
    quad(out, slot, p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), color, [-1, 0, 0]);
  if (sides.includes('u'))
    quad(out, slot, p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1), color, [0, 1, 0]);
  if (sides.includes('d'))
    quad(out, slot, p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), color, [0, -1, 0]);
}
/** Vertical plane from plan point a to b, seen from the side of `want`. */
function plane(a, b, want) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  let n = [-u[1], u[0]];
  if (n[0] * want[0] + n[1] * want[1] < 0) n = n.map((v) => -v);
  return {
    length,
    u: [u[0], 0, u[1]],
    n: [n[0], 0, n[1]],
    at: (r, y, off = 0) => [a[0] + u[0] * r + n[0] * off, y + Y0, a[1] + u[1] * r + n[1] * off],
  };
}
function sheet(out, slot, f, r0, r1, y0, y1, color, off = 0) {
  if (r1 - r0 < 1e-3 || y1 - y0 < 1e-3) return;
  quad(
    out,
    slot,
    f.at(r0, y0, off),
    f.at(r1, y0, off),
    f.at(r1, y1, off),
    f.at(r0, y1, off),
    color,
    f.n,
  );
}
/** Reveals of an opening from the plane back to `depth`: floor, soffit, and both ends. */
function reveal(out, slot, f, r0, r1, y0, y1, depth, colors, parts = 'fsab') {
  const neg = f.u.map((v) => -v);
  const add = (a, b, c, d, color, want) => quad(out, slot, a, b, c, d, color, want);
  if (parts.includes('f'))
    add(
      f.at(r0, y0),
      f.at(r1, y0),
      f.at(r1, y0, -depth),
      f.at(r0, y0, -depth),
      colors[0],
      [0, 1, 0],
    );
  if (parts.includes('s'))
    add(
      f.at(r0, y1),
      f.at(r1, y1),
      f.at(r1, y1, -depth),
      f.at(r0, y1, -depth),
      colors[1],
      [0, -1, 0],
    );
  if (parts.includes('a'))
    add(f.at(r0, y0), f.at(r0, y0, -depth), f.at(r0, y1, -depth), f.at(r0, y1), colors[2], f.u);
  if (parts.includes('b'))
    add(f.at(r1, y0), f.at(r1, y0, -depth), f.at(r1, y1, -depth), f.at(r1, y1), colors[2], neg);
}
/** One piece of wall by its finish: c concrete, s slate, b striped brick, g glazing, d dark opening. */
function piece(out, f, r0, r1, y0, y1, kind, level, tone = 0) {
  if (kind === 'c') {
    sheet(out, 'concrete', f, r0, r1, y0, y1, CONCRETE[tone % 3]);
    if (level > 2)
      for (const y of COURSES)
        if (y > y0 + 0.08 && y < y1 - 0.08)
          sheet(out, 'concrete', f, r0, r1, y - 0.02, y + 0.02, JOINT, 0.015);
  } else if (kind === 's') {
    sheet(out, 'slate', f, r0, r1, y0, y1, SLATE);
    if (level > 2) {
      const n = Math.max(1, Math.round((r1 - r0) / 1.25));
      for (let i = 1; i < n; i++) {
        const r = lerp(r0, r1, i / n);
        sheet(out, 'slate', f, r - 0.015, r + 0.015, y0, y1, SLATE_LINE, 0.012);
      }
    }
  } else if (kind === 'b') {
    if (level < 2) {
      sheet(out, 'brick', f, r0, r1, y0, y1, rgb('7c5a48'));
      return;
    }
    sheet(out, 'brick', f, r0, r1, y0, y1, BRICK);
    const rows = Math.max(2, Math.round((y1 - y0) / 0.36));
    for (let i = 0; i < rows; i++) {
      const y = lerp(y0, y1, (i + 0.5) / rows);
      sheet(out, 'brick', f, r0, r1, y - 0.1, y - 0.035, BRICK_DARK, 0.012);
      sheet(out, 'brick', f, r0, r1, y + 0.045, y + 0.1, CREAM, 0.012);
    }
  } else if (kind === 'g') {
    const depth = level > 0 ? 0.25 : 0,
      n = level > 1 ? Math.max(1, Math.round((r1 - r0) / 1.7)) : 1;
    if (level > 0) reveal(out, 'trim', f, r0, r1, y0, y1, depth, [GOLD, SOFFIT, SOFFIT]);
    for (let i = 0; i < n; i++)
      sheet(
        out,
        'glass',
        f,
        lerp(r0, r1, i / n),
        lerp(r0, r1, (i + 1) / n),
        y0,
        y1,
        GLASS[(i + tone) % 3],
        -depth,
      );
    if (level > 2) {
      for (let i = 1; i < n; i++) {
        const r = lerp(r0, r1, i / n);
        sheet(out, 'trim', f, r - 0.035, r + 0.035, y0, y1, SLATE_LINE, -depth + 0.03);
      }
      if (y1 - y0 > 2.2)
        for (const t of [0.36, 0.7]) {
          const y = lerp(y0, y1, t);
          sheet(out, 'trim', f, r0, r1, y - 0.04, y + 0.04, GOLD, -depth + 0.04);
        }
    }
  } else if (kind === 'd') sheet(out, 'glass', f, r0, r1, y0, y1, GLASS[2], -0.05);
}
/** Finishes of the recessed back walls from top to bottom: [top, bottom, finish]. */
const UPPER = [
  [22.4, 21.2, 's'],
  [21.2, 20, 'b'],
  [20, 19.35, 'c'],
  [19.35, 17.2, 'g'],
];
const MIDDLE = [
  [18.25, 17.15, 'g'],
  [17.15, 16.05, 'b'],
  [16.05, 15.4, 'c'],
  [15.4, 13.3, 'g'],
  [13.3, 12.3, 'b'],
  [12.3, 11.65, 'c'],
  [11.65, 9.25, 'g'],
];
const TALL = [
  [18.25, 17.15, 'g'],
  [17.15, 16.05, 'b'],
  [16.05, 14.4, 'c'],
  [14.4, 11.7, 'b'],
  [11.7, 10.6, 'c'],
  [10.6, 9.55, 's'],
  [9.55, 8.8, 'b'],
  [8.8, 7.9, 'c'],
  [7.9, 6.9, 'g'],
  [6.9, 5.85, 's'],
  [5.85, 5, 'b'],
  [5, 4.2, 'c'],
  [4.2, 3, 'g'],
  [3, 0, 's'],
];
const LOWER = [
  [10.3, 9.3, 'g'],
  [9.3, 8.25, 'b'],
  [8.25, 7.65, 'c'],
  [7.65, 6.6, 'g'],
  [6.6, 5.45, 's'],
  [5.45, 4.35, 'b'],
  [4.35, 3.4, 'c'],
  [3.4, 0.05, 'g'],
];
/** Width of the capped ledge on top of an open recess. */
const LEDGE = 0.4;
const recess = (i) => (i % 2 ? (i % 4 === 1 ? 'outer' : i === 7 ? 'tall' : 'middle') : 'none');

/** Long side. `s` = 1 is the photographed south side; -1 turns the same pattern to the north. */
function longSide(out, s, level) {
  const pt = (x, z) => [x * s, z * s];
  for (let i = 0; i < 13; i++) {
    const x1 = EDGES[i],
      x0 = EDGES[i + 1],
      kind = recess(i),
      f = plane(pt(x0, D), pt(x1, D), pt(0, 1)),
      len = f.length;
    const solids =
      kind === 'outer'
        ? [[BAND_B[1], BAND_A[0]]]
        : kind === 'middle'
          ? [
              [0, BAND_B[0]],
              [BAND_A[1], TOP],
            ]
          : kind === 'tall'
            ? [[BAND_A[1], TOP]]
            : [[0, TOP]];
    for (const [y0, y1] of solids) {
      const cuts = [y0];
      for (const v of [BASE_TOP, ...BAND_B, ...BAND_A]) if (v > y0 && v < y1) cuts.push(v);
      cuts.push(y1);
      for (let k = 0; k + 1 < cuts.length; k++) {
        const m = (cuts[k] + cuts[k + 1]) / 2,
          band =
            m < BASE_TOP || (m > BAND_A[0] && m < BAND_A[1]) || (m > BAND_B[0] && m < BAND_B[1]);
        if (band && m < BASE_TOP && kind === 'middle') {
          piece(out, f, 0, 1.2, 0, BASE_TOP, 's', level);
          piece(out, f, 1.2, len - 1.2, 0.25, BASE_TOP - 0.15, 'g', level, i);
          piece(out, f, 1.2, len - 1.2, 0, 0.25, 's', Math.min(level, 2));
          piece(out, f, 1.2, len - 1.2, BASE_TOP - 0.15, BASE_TOP, 's', Math.min(level, 2));
          piece(out, f, len - 1.2, len, 0, BASE_TOP, 's', level);
        } else piece(out, f, 0, len, cuts[k], cuts[k + 1], band ? 's' : 'c', level, i + k);
        if (level > 2 && band && kind === 'none' && m > BASE_TOP)
          sheet(out, 'trim', f, 1.6, 2.6, cuts[k] + 0.04, cuts[k + 1] - 0.04, SLATE_LINE, 0.02);
      }
    }
    sheet(out, 'base', f, 0, len, -1.6, 0, CONCRETE[2]);
    if (kind === 'none') continue;
    const stacks =
      kind === 'outer'
        ? [
            [UPPER, BAND_A[0], 22.4, false],
            [LOWER, 0, BAND_B[1], true],
          ]
        : kind === 'middle'
          ? [[MIDDLE, BAND_B[0], BAND_A[1], true]]
          : [[TALL, 0, BAND_A[1], true]];
    const back = plane(pt(x0, D - DEPTH), pt(x1, D - DEPTH), pt(0, 1));
    for (const [rows, y0, y1, covered] of stacks) {
      reveal(
        out,
        'concrete',
        f,
        0,
        len,
        y0,
        covered ? y1 : TOP,
        DEPTH,
        [CONCRETE[2], SOFFIT, CONCRETE[1]],
        (covered ? 'fs' : 'f') + (level > 2 ? '' : 'ab'),
      );
      if (level > 2) {
        // joints and slate bands run round into the recess
        for (const [r, sign] of [
          [0, 1],
          [len, -1],
        ]) {
          const side = plane(
            [f.at(r, 0)[0], f.at(r, 0)[2]],
            [f.at(r, 0, -DEPTH)[0], f.at(r, 0, -DEPTH)[2]],
            [f.u[0] * sign, f.u[2] * sign],
          );
          for (const y of COURSES)
            if (y > y0 + 0.1 && y < (covered ? y1 : TOP) - 0.1)
              sheet(out, 'concrete', side, 0, DEPTH, y - 0.02, y + 0.02, JOINT, 0.015);
          const end = covered ? y1 : TOP,
            cuts = [0, BASE_TOP, ...BAND_B, ...BAND_A].filter((v) => v > y0 && v < end);
          for (const [k, low] of [y0, ...cuts].entries()) {
            const high = cuts[k] ?? end,
              m = (low + high) / 2,
              slate = [BAND_A, BAND_B, [0, BASE_TOP]].some((b) => m > b[0] && m < b[1]);
            sheet(
              out,
              slate ? 'slate' : 'concrete',
              side,
              0,
              DEPTH,
              low,
              high,
              slate ? SLATE : CONCRETE[1],
            );
          }
        }
      }
      for (const [a, b, finish] of rows) {
        if (level < 1 && finish === 'c') {
          piece(out, back, 0, len, b, a, 'c', 0, 1);
          continue;
        }
        piece(out, back, 0, len, b, a, finish, level, i);
      }
      if (level > 1 && y0 > 0)
        box(
          out,
          'trim',
          [Math.min(x0 * s, x1 * s), Math.max(x0 * s, x1 * s)],
          [y0 - 0.02, y0 + 0.09],
          s > 0 ? [D - 0.35, D + 0.05] : [-D - 0.05, -D + 0.35],
          GOLD,
          'uns',
        );
      if (!covered) {
        const step = plane(pt(x0, D - DEPTH - LEDGE), pt(x1, D - DEPTH - LEDGE), pt(0, 1));
        piece(out, step, 0, len, 22.4, TOP, 'c', Math.min(level, 2), i);
        for (const [x, m] of [
          [x0, 1],
          [x1, -1],
        ]) {
          const end = plane(pt(x, D - DEPTH), pt(x, D - DEPTH - LEDGE), pt(m, 0));
          sheet(out, 'concrete', end, 0, LEDGE, 22.4, TOP, CONCRETE[1]);
        }
      }
      if (!covered)
        flat(
          out,
          'roof',
          [
            pt(x0, D - DEPTH),
            pt(x1, D - DEPTH),
            pt(x1, D - DEPTH - LEDGE),
            pt(x0, D - DEPTH - LEDGE),
          ],
          22.4,
          GOLD,
        );
    }
  }
}
/** A room behind an opening in the east face. `r` counts from the southeast corner northward. */
function room(
  out,
  f,
  r0,
  r1,
  y0,
  y1,
  depth,
  level,
  { back = 'g', sides = BRICK, top = true, south = true } = {},
) {
  reveal(
    out,
    sides === BRICK ? 'brick' : 'concrete',
    f,
    r0,
    r1,
    y0,
    y1,
    depth,
    [SOFFIT, SOFFIT, sides],
    south ? 'ab' : 'b',
  );
  reveal(out, 'base', f, r0, r1, y0, y1, depth, [SOFFIT, SOFFIT, sides], top ? 'fs' : 'f');
  const at = (r) => {
    const p = f.at(r, 0, -depth);
    return [p[0], p[2]];
  };
  const wall = plane(at(r0), at(r1), [f.n[0], f.n[2]]);
  if (back === 'g') piece(out, wall, 0, wall.length, y0, y1, 'g', Math.min(level, 2), 1);
  else
    for (const [a, b, c, d, finish] of back)
      piece(out, wall, a, b, c, d, finish, Math.min(level, 2));
  if (sides === BRICK && level > 1)
    for (const [r, sign] of [
      [r0, 1],
      [r1, -1],
    ].slice(south ? 0 : 1)) {
      const p = (off) => {
        const q = f.at(r, 0, -off);
        return [q[0], q[2]];
      };
      const side = plane(p(0), p(depth), [f.u[0] * sign, f.u[2] * sign]);
      for (let y = y0 + 0.2; y < y1 - 0.1; y += 0.36)
        sheet(out, 'brick', side, 0, depth, y, y + 0.06, CREAM, 0.012);
    }
}
function railing(out, f, r0, r1, y, height, level) {
  if (level < 2) return;
  const bars = level > 2 ? 5 : 2;
  for (let i = 0; i < bars; i++) {
    const h = y + height * (1 - i / 5),
      w = i ? 0.015 : 0.035;
    sheet(out, 'trim', f, r0, r1, h - w * 2, h, PALE, -0.12);
  }
  const n = Math.max(1, Math.round((r1 - r0) / 1.7));
  for (let i = 0; i <= n; i++) {
    const r = lerp(r0 + 0.04, r1 - 0.04, i / n);
    sheet(out, 'trim', f, r - 0.035, r + 0.035, y, y + height, PALE, -0.11);
  }
}
function column(out, x, z, y0, y1, level) {
  const n = level > 2 ? 12 : 6,
    r = 0.28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      b = ((i + 1) / n) * Math.PI * 2,
      p = (t, y) => [x + Math.sin(t) * r, y + Y0, z + Math.cos(t) * r];
    quad(out, 'concrete', p(a, y0), p(b, y0), p(b, y1), p(a, y1), CONCRETE[2], [
      Math.sin((a + b) / 2),
      0,
      Math.cos((a + b) / 2),
    ]);
  }
}
/** Loggia at the northeast corner: open roof slot, verandas on two floors. */
const LOGGIA = { x: 40.4, slot: [-0.35, -4.1], north: -15.85, soffit: 22.45 };
function eastSide(out, level) {
  const f = plane([W, D], [W, -D], [1, 0]),
    r = (z) => D - z;
  const parts = [
    // [south z, north z, bottom, top, finish]
    [17.4, -0.35, 10.3, TOP, 'c'],
    [-0.35, -17.4, 10.3, 12.17, 'c'],
    [-0.35, -15.85, 12.17, 12.95, 's'],
    [-0.35, -15.85, 15.46, 16.3, 's'],
    [-6.7, -9.05, 12.95, 15.46, 's'],
    [-6.7, -9.05, 16.3, 22.45, 's'],
    [-15.85, -17.4, 12.17, 22.45, 'c'],
    [-4.1, -17.4, 22.45, TOP, 'c'],
    [17.4, 10.32, 9.25, 10.3, 's'],
    [9.1, 6.77, 9.25, 10.3, 's'],
    [-6.75, -9.17, 9.25, 10.3, 's'],
    [-10.2, -17.4, 9.25, 10.3, 's'],
    [17.4, -17.4, 7.35, 9.25, 'c'],
    [17.4, 10.3, 2.2, 7.35, 'c'],
    [17.4, 10.5, 0, 2.2, 's'],
    [9.36, 6.81, 4.17, 7.35, 's'],
    [10.3, -6.85, 3.33, 4.17, 's'],
    [9.33, 6.73, 0, 3.33, 's'],
    [-0.3, -3.96, 0, 3.33, 's'],
    [-6.85, -17.4, 2.2, 7.35, 'c'],
    [-6.85, -9.45, 0, 2.2, 'c'],
    [-15.6, -17.4, 0, 2.2, 's'],
  ];
  parts.forEach(([a, b, y0, y1, k], i) => {
    piece(out, f, r(a), r(b), y0, y1, k, level, i);
  });
  piece(out, f, r(10.5), r(10.3), 2.2, 3.33, 'c', 0);
  sheet(out, 'base', f, 0, f.length, -1.6, 0, CONCRETE[2]);
  if (level < 1) {
    for (const [a, b, y0, y1] of [
      [-0.35, -15.85, 12.95, 15.46],
      [-0.35, -15.85, 16.3, 22.45],
      [6.77, -6.75, 9.25, 10.3],
      [10.3, -6.85, 4.17, 7.35],
      [10.5, -0.3, 0, 3.33],
      [-9.45, -15.6, 0, 2.2],
      [10.32, 9.1, 9.25, 10.3],
      [-9.17, -10.2, 9.25, 10.3],
    ])
      sheet(out, 'glass', f, r(a), r(b), y0, y1, GLASS[2], -0.02);
    sheet(out, 'door', f, r(-3.96), r(-6.85), 0, 3.33, GOLD);
    return;
  }
  // third storey slot and small windows
  room(out, f, r(6.77), r(-6.75), 9.25, 10.3, 5, level);
  room(out, f, r(10.32), r(9.1), 9.25, 10.3, 1, level, { sides: SLATE });
  sheet(out, 'glass', f, r(-9.17), r(-10.2), 9.25, 10.3, PALE, -0.06);
  reveal(out, 'trim', f, r(-9.17), r(-10.2), 9.25, 10.3, 0.06, [GOLD, GOLD, GOLD]);
  // second storey veranda
  room(out, f, r(10.3), r(9.36), 4.17, 7.35, 3, level, { sides: SLATE });
  room(out, f, r(6.81), r(-6.85), 4.17, 7.35, 5, level, {
    back: [
      [0, 4, 4.17, 7.35, 'g'],
      [4, 5.6, 4.17, 7.35, 'c'],
      [5.6, 9.2, 4.17, 7.35, 'g'],
      [9.2, 13.66, 4.17, 7.35, 'b'],
    ],
  });
  // entrance storey
  room(out, f, r(10.5), r(9.33), 0, 3.33, 3, level, { sides: SLATE });
  room(out, f, r(6.73), r(-0.3), 0, 3.33, 7, level, {
    back: [
      [0, 2, 0, 3.33, 'b'],
      [2, 7.03, 0, 3.33, 'g'],
    ],
  });
  // passage at the north end
  room(out, f, r(-9.45), r(-15.6), 0, 2.2, 8, level, {
    back: [[0, 6.15, 0, 2.2, 'b']],
  });
  // yellow doors
  sheet(out, 'door', f, r(-3.96), r(-6.85), 0, 3.33, GOLD, -0.05);
  reveal(out, 'trim', f, r(-3.96), r(-6.85), 0, 3.33, 0.05, [GOLD, GOLD, GOLD]);
  if (level > 2) {
    const mid = r(-5.4);
    sheet(out, 'door', f, mid - 0.02, mid + 0.02, 0, 3.33, rgb('8f6a2e'), -0.03);
    for (const o of [-0.95, 0.35])
      sheet(out, 'door', f, mid + o, mid + o + 0.6, 1.7, 2.3, rgb('6d5024'), -0.03);
    sheet(out, 'trim', f, r(-7.65), r(-8.4), 1, 2.25, rgb('e8e8e4'), 0.05);
  }
  // loggia
  const south = LOGGIA.slot[0],
    depth = W - LOGGIA.x;
  room(out, f, r(south), r(LOGGIA.north), 12.95, 15.46, depth, level, {
    south: false,
    back: [
      [0, 3, 12.95, 15.46, 'g'],
      [3, 5, 12.95, 15.46, 'c'],
      [5, 9.6, 12.95, 15.46, 'g'],
      [9.6, 15.5, 12.95, 15.46, 'b'],
    ],
  });
  room(out, f, r(south), r(LOGGIA.north), 16.3, LOGGIA.soffit, depth, level, {
    top: false,
    south: false,
    back: [
      [0, 3, 16.3, 19.35, 'g'],
      [3, 5, 16.3, 19.35, 'c'],
      [5, 9.6, 16.3, 19.35, 'g'],
      [9.6, 15.5, 16.3, 19.35, 'b'],
      [0, 15.5, 19.35, 20.1, 'c'],
      [0, 9.6, 20.1, 21.2, 'b'],
      [9.6, 15.5, 20.1, 22.45, 'b'],
      [0, 9.6, 21.2, 22.45, 'g'],
    ],
  });
  // south wall of the open slot, taller than the veranda
  const side = plane([W, south], [LOGGIA.x, south], [0, -1]);
  piece(out, side, 0, depth, 16.3, TOP, 'c', level, 1);
  piece(out, side, 0, depth, 12.95, 15.46, 'c', level, 1);
  flat(
    out,
    'base',
    [
      [W, LOGGIA.slot[1]],
      [W, LOGGIA.north],
      [LOGGIA.x, LOGGIA.north],
      [LOGGIA.x, LOGGIA.slot[1]],
    ],
    LOGGIA.soffit,
    SOFFIT,
    -1,
  );
  const lip = plane([W, LOGGIA.slot[1]], [LOGGIA.x, LOGGIA.slot[1]], [0, 1]);
  piece(out, lip, 0, depth, LOGGIA.soffit, TOP, 'c', level, 2);
  const high = plane([LOGGIA.x, south], [LOGGIA.x, LOGGIA.slot[1]], [1, 0]);
  piece(out, high, 0, high.length, 22.45, TOP, 'c', 0, 1);
  // slate pillar and round columns
  for (const [y0, y1] of [
    [12.95, 15.46],
    [16.3, 22.45],
  ])
    box(out, 'slate', [W - 1.6, W], [y0, y1], [-9.05, -6.7], SLATE, 'nsw');
  for (const [y0, y1] of [
    [0, 3.33],
    [4.17, 7.35],
    [9.25, 10.3],
  ])
    column(out, W - 0.32, 0.08, y0, y1, level);
  railing(out, f, r(6.75), r(0.4), 4.17, 1.1, level);
  railing(out, f, r(-0.3), r(-6.8), 4.17, 1.1, level);
  railing(out, f, r(10.25), r(9.4), 4.17, 1.1, level);
  railing(out, f, r(-0.4), r(-6.65), 16.3, 1.05, level);
  railing(out, f, r(-9.1), r(-15.8), 16.3, 1.05, level);
  railing(out, f, r(-0.4), r(-6.65), 12.95, 0.3, level);
  railing(out, f, r(-9.1), r(-15.8), 12.95, 0.3, level);
  if (level < 2) return;
  // ramp, step and flower pots before the entrance
  const x0 = W + 0.02,
    x1 = W + 2.2;
  const p = (x, y, z) => [x, y, z];
  quad(
    out,
    'base',
    p(x0, 0.02, 15.5),
    p(x1, 0.02, 15.5),
    p(x1, 0.42, 5),
    p(x0, 0.42, 5),
    CONCRETE[2],
    [0, 1, 0],
  );
  quad(
    out,
    'base',
    p(x1, -0.6, 15.5),
    p(x1, -0.6, 5),
    p(x1, 0.42, 5),
    p(x1, 0.02, 15.5),
    CONCRETE[2],
    [1, 0, 0],
  );
  box(out, 'base', [x0, x1], [-1.05, -0.03], [-4, 5], CONCRETE[2], 'unse');
  box(out, 'base', [x1, x1 + 0.5], [-1.05, -0.25], [-4, 1], CONCRETE[1], 'unse');
  for (const [z0, z1] of [
    [15.3, 5],
    [5, 1.2],
  ])
    for (const h of [0.5, 0.9]) {
      const a = z0 === 15.3 ? 0.02 : 0.42;
      for (const w of [
        [1, 0, 0],
        [-1, 0, 0],
      ])
        quad(
          out,
          'trim',
          p(x1 - 0.1, a + h - 0.04, z0),
          p(x1 - 0.1, 0.42 + h - 0.04, z1),
          p(x1 - 0.1, 0.42 + h, z1),
          p(x1 - 0.1, a + h, z0),
          PALE,
          w,
        );
    }
  for (let i = 0; i < 7; i++)
    box(
      out,
      'base',
      [W + 0.7, W + 1.15],
      [-0.03, 0.4],
      [5.3 - i * 0.95 - 0.7, 5.3 - i * 0.95],
      POT,
      'unsew',
    );
}
/** West end: no open photograph shows it; plain bands with one recessed middle bay. */
function westSide(out, level) {
  const f = plane([-W, -D], [-W, D], [-1, 0]),
    a = 10.6,
    b = f.length - 10.6;
  for (const [r0, r1] of [
    [0, a],
    [b, f.length],
  ])
    for (const [y0, y1, k] of [
      [0, BASE_TOP, 's'],
      [BASE_TOP, BAND_B[0], 'c'],
      [...BAND_B, 's'],
      [BAND_B[1], BAND_A[0], 'c'],
      [...BAND_A, 's'],
      [BAND_A[1], TOP, 'c'],
    ])
      piece(out, f, r0, r1, y0, y1, k, level, r0 ? 1 : 0);
  piece(out, f, a, b, BAND_A[1], TOP, 'c', level, 2);
  sheet(out, 'base', f, 0, f.length, -1.6, 0, CONCRETE[2]);
  reveal(out, 'concrete', f, a, b, 0, BAND_A[1], DEPTH, [CONCRETE[2], SOFFIT, CONCRETE[1]]);
  const back = plane([-W + DEPTH, -D + a], [-W + DEPTH, -D + b], [-1, 0]);
  for (const [y1, y0, k] of [...MIDDLE, ...LOWER.slice(1)])
    piece(out, back, 0, back.length, Math.min(y0, y1), y1 === 9.3 ? 9.25 : y1, k, level);
}
/** Roof decks, parapet caps, the plant block and the steel canopy with its solar panels. */
function roofs(out, level) {
  const L = LOGGIA,
    inner = D - DEPTH - LEDGE;
  const plan = [];
  // south edge from east to west, then the north edge back; the open recesses cut in
  for (let i = 0; i < 13; i++) {
    const z = recess(i) === 'outer' ? inner : D;
    plan.push([EDGES[i], z], [EDGES[i + 1], z]);
  }
  for (let i = 0; i < 13; i++) {
    const z = recess(i) === 'outer' ? -inner : -D;
    plan.push([-EDGES[i], z], [-EDGES[i + 1], z]);
  }
  plan.push([W, L.slot[1]], [L.x, L.slot[1]], [L.x, L.slot[0]], [W, L.slot[0]]);
  const clean = plan.filter((p, i) => {
    const q = plan[(i + 1) % plan.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6;
  });
  flat(out, 'roof', clean, TOP - 0.02, DECK);
  if (level > 1)
    clean.forEach((p, i) => {
      const q = clean[(i + 1) % clean.length],
        mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const along = Math.abs(p[0] - q[0]) > Math.abs(p[1] - q[1]);
      const want = along ? [0, Math.sign(mid[1]) || 1] : [Math.sign(mid[0]) || 1, 0];
      const isSlot = along && mid[0] > L.x && Math.abs(mid[1]) < 5;
      const f = plane(p, q, isSlot ? [0, mid[1] > -1 ? -1 : 1] : want);
      sheet(out, 'trim', f, 0, f.length, TOP - 0.06, TOP + 0.06, GOLD, 0.04);
      quad(
        out,
        'trim',
        f.at(0, TOP + 0.06, 0.04),
        f.at(f.length, TOP + 0.06, 0.04),
        f.at(f.length, TOP + 0.06, -0.32),
        f.at(0, TOP + 0.06, -0.32),
        GOLD,
        [0, 1, 0],
      );
      sheet(
        out,
        'trim',
        plane(p, q, f.n[0] || f.n[2] ? [-f.n[0], -f.n[2]] : [1, 0]),
        0,
        f.length,
        TOP - 0.03,
        TOP + 0.06,
        GOLD,
        0.32,
      );
    });
  box(out, 'concrete', [28.1, 33.6], [TOP - 0.05, 25], [-9, 9.2], CONCRETE[0], 'unsew');
  if (level > 1) {
    box(out, 'trim', [28.06, 33.64], [24.9, 25.02], [-9.04, 9.24], GOLD, 'nsew');
    flat(
      out,
      'roof',
      [
        [28.06, -9.04],
        [33.64, -9.04],
        [33.64, 9.24],
        [28.06, 9.24],
      ],
      25.02,
      DECK,
    );
  }
  // canopy
  const [x0, x1, z0, z1] = [-31, 36.2, -10.6, 10.9],
    lo = 26.6,
    hi = 27.85;
  for (const up of [1, -1])
    flat(
      out,
      'panel',
      [
        [x0 + 0.3, z0 + 0.3],
        [x1 - 0.3, z0 + 0.3],
        [x1 - 0.3, z1 - 0.3],
        [x0 + 0.3, z1 - 0.3],
      ],
      hi - 0.05,
      up > 0 ? rgb('5d7076') : CANOPY,
      up,
    );
  const bar = (a, b, w) => {
    const d = b.map((v, i) => v - a[i]),
      l = Math.hypot(...d);
    const side = Math.abs(d[1]) / l > 0.9 ? [1, 0, 0] : [-d[2] / l, 0, d[0] / l];
    const k = Math.hypot(...side),
      s = side.map((v) => (v / k) * w),
      u = [
        (d[1] * s[2] - d[2] * s[1]) / l,
        (d[2] * s[0] - d[0] * s[2]) / l,
        (d[0] * s[1] - d[1] * s[0]) / l,
      ];
    const c = (p, i, j) => p.map((v, m) => v + s[m] * i + u[m] * j + (m === 1 ? Y0 : 0));
    const ring = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (let i = 0; i < 4; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % 4]];
      quad(
        out,
        'trim',
        c(a, ...p),
        c(b, ...p),
        c(b, ...q),
        c(a, ...q),
        STEEL,
        s.map((v, m) => (v * (p[0] + q[0]) + u[m] * (p[1] + q[1])) / 2),
      );
    }
  };
  const truss = (a, b, step, w) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(2, Math.round(len / step));
    const p = (t, y) => [lerp(a[0], b[0], t), y, lerp(a[1], b[1], t)];
    bar(p(0, lo), p(1, lo), w);
    bar(p(0, hi), p(1, hi), w);
    for (let i = 0; i <= n; i++) {
      bar(p(i / n, lo), p(i / n, hi), w * 0.7);
      if (i < n) bar(p(i / n, i % 2 ? hi : lo), p((i + 1) / n, i % 2 ? lo : hi), w * 0.6);
    }
  };
  if (level < 1) {
    for (const [a, b] of [
      [
        [x0, z1],
        [x1, z1],
      ],
      [
        [x0, z0],
        [x1, z0],
      ],
      [
        [x1, z0],
        [x1, z1],
      ],
      [
        [x0, z0],
        [x0, z1],
      ],
    ]) {
      const f = plane(
        a,
        b,
        [a[0] + b[0], a[1] + b[1]].map((v, i) => v / 2 - (i ? 0.15 : 2.6)),
      );
      sheet(out, 'trim', f, 0, f.length, lo, hi, rgb('a4a9ab'));
    }
  } else {
    const step = level > 2 ? 1.7 : level > 1 ? 3.4 : 11;
    for (const z of level > 1 ? [z0, z1, -8.75, 8.85, 0] : [z0, z1])
      truss([x0, z], [x1, z], z === z0 || z === z1 ? step : step * 2, 0.07);
    for (const x of [x0, x1]) truss([x, z0], [x, z1], step, 0.07);
    if (level > 1)
      for (const x of [28.3, 17.4, 12.95, 2.5, -2.5, -13.4, -17.7, -28.5])
        truss([x, z0], [x, z1], step * 2, 0.06);
  }
  const posts = [33.45, 28.3, 17.4, 12.95, 2.5, -2.5, -13.4, -17.7, -28.5];
  for (const z of [8.85, -8.75]) {
    for (const x of level > 0 ? posts : [])
      box(
        out,
        'trim',
        [x - 0.17, x + 0.17],
        [x > 28 && x < 34 ? 24.95 : TOP - 0.05, lo],
        [z - 0.17, z + 0.17],
        STEEL,
        'nsew',
      );
    if (level > 1)
      for (const [a, b] of [
        [17.4, 12.95],
        [2.5, -2.5],
        [-13.4, -17.7],
      ]) {
        bar([a, TOP, z], [b, lo, z], 0.05);
        bar([b, TOP, z], [a, lo, z], 0.05);
      }
  }
}
function build(out, level) {
  longSide(out, 1, level);
  longSide(out, -1, level);
  eastSide(out, level);
  westSide(out, level);
  roofs(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
