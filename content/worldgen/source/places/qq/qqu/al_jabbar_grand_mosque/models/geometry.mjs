/**
 * Al Jabbar mosque: a square dome of white shells stacked like fish scales with coloured glass
 * between them, four blade-shaped minarets in the lake, and an arcaded forecourt with two gates.
 *
 * +Z points to the forecourt (east-southeast), +X to the north-northeast. The dome stands on
 * X = Z = 0 and y = 0 is the lake's surface. The shell joints were fitted to open photographs.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  roof: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'White shell panels',
    roughness: 0.46,
    metallic: 0.04,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.44, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Coloured dome glazing',
    roughness: 0.3,
    metallic: 0.12,
  },
};
const PLAIN = 'palette:#ffffff';
const WHITE = rgb('eceeee'),
  WHITE_2 = rgb('e2e5e7'),
  RIM = rgb('cfd3d6'),
  SOFFIT = rgb('a9aeb4');
const CREAM = rgb('ebe6da'),
  CREAM_2 = rgb('ddd7c9'),
  PAVING = rgb('c9c6be'),
  PAVING_2 = rgb('b4b0a6'),
  EDGE = rgb('bdbaae');
const FACADE = rgb('56616a'),
  DOOR = rgb('2b343b'),
  GOLD = rgb('c79a2e'),
  STEEL = rgb('8b9196');
const PANES = ['3a4650', '424e58', '35424e', '47525c'].map(rgb);
const TINTS = ['34607f', '4a7391', '2c5272', '85816a', '96907a', '544f68'].map(rgb),
  DEEP = ['453f58', '3b3a50', '544f59', '344a62'].map(rgb);
const BLADE = rgb('d8dcc9'),
  BLADE_2 = rgb('cbd0bf'),
  BLADE_GREY = rgb('6d7284');
const MAGENTA = ['b3197c', 'a3206e', 'c23a8c'].map(rgb),
  AMBER = ['d8960f', 'e0a51d', 'c9820c'].map(rgb),
  BLUE = ['1f3f86', '21508f', '1a3372', '2466a0'].map(rgb);

/** The forecourt's paving above the lake, and the prayer floor's terrace above the paving. */
const DECK = 2.3,
  TERRACE = 5;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
/** A repeatable value from 0 to 1 for the scatter of the coloured panes. */
const chance = (a, b, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Flat faces only, turned toward `toward`; slivers are left out. */
function face(out, slot, points, color, toward) {
  let p = points,
    n = normalFor(p[0], p[1], p[2]);
  if (!Number.isFinite(n[0]) || Math.hypot(...n) < 0.5) return;
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [points[2], points[1], points[0]];
    n = n.map((v) => -v);
  }
  out.addTriangle(slot, PLAIN, p, n, p.map((q) => [q[0] + q[2], q[1]]), color);
}
const area = (a, b, c) => {
  const u = add(b, a, -1),
    v = add(c, a, -1);
  return Math.hypot(
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  );
};
function patch(out, slot, a, b, c, d, color, toward) {
  if (area(a, b, c) > 1e-3) face(out, slot, [a, b, c], color, toward);
  if (area(a, c, d) > 1e-3) face(out, slot, [a, c, d], color, toward);
}
function slab(out, slot, ring, y0, y1, color, side = color) {
  const tri = earcut(ring.flat());
  for (let i = 0; i < tri.length; i += 3)
    face(out, slot, [0, 1, 2].map((k) => [ring[tri[i + k]][0], y1, ring[tri[i + k]][1]]), color, [0, 1, 0]);
  let turn = 0;
  ring.forEach(([x, z], i) => {
    const q = ring[(i + 1) % ring.length];
    turn += x * q[1] - q[0] * z;
  });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      n = [(b[1] - a[1]) * Math.sign(turn), 0, -(b[0] - a[0]) * Math.sign(turn)];
    patch(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], side, n);
  });
}

/* ---- The dome. Points are [along the side, outward, up] over the paving, one side at a time. ---- */

/** Columns' heads, then the four rows of shell joints, all read from the fitted photographs. */
const FOOT = Array.from({ length: 11 }, (_, k) => [-49.5 + 9.9 * k, 49.5, 7]);
const mirrored = (half, middle) => [
  ...half,
  ...(middle ? [middle] : []),
  ...[...half].reverse().map(([s, n, z]) => [-s, n, z]),
];
const JOINT_1 = mirrored([
  [-45, 45, 16.6],
  [-34.9, 45.2, 16.4],
  [-24.1, 45.2, 16.4],
  [-15.2, 45.2, 16.4],
  [-4.5, 45.2, 16.4],
]);
const JOINT_2 = mirrored(
  [
    [-38.6, 38.6, 24.9],
    [-19.2, 38.4, 24.9],
  ],
  [0, 38.2, 25],
);
const JOINT_3 = mirrored([
  [-28.8, 28.8, 37.5],
  [-10.2, 29.8, 37],
]);
const JOINT_4 = [
  [-19.9, 19.9, 46.4],
  [19.9, 19.9, 46.4],
];
const CROWN = [0, 0, 59.6];

const onSide = (turn) => (p) => {
  const [s, n, z] = p;
  const [a, b] = [
    [s, n],
    [n, -s],
    [-s, -n],
    [-n, s],
  ][turn];
  return [-b, z + DECK, a];
};
const outwardOf = (turn) => {
  const q = onSide(turn),
    o = q([0, 0, 0]);
  return add(q([0, 1, 0.55]), o, -1);
};
/** The edge from a joint up to the next one, bent outward like the dome itself. */
const edgeAt = (a, b, t, swell = 0.7) => {
  const p = mix(a, b, t),
    k = 4 * t * (1 - t) * swell;
  // On a corner of the dome the two sides share one edge, bent along the diagonal.
  const corner = [a, b].every((e) => Math.abs(Math.abs(e[0]) - e[1]) < 1e-6);
  return [p[0] + (corner ? Math.sign(p[0]) * k * 0.6 : 0), p[1] + k * (corner ? 0.6 : 0.75), p[2] + k * 0.65];
};

/** One white shell: an arch between the joints a and b, a crown line rising to the joint `top`. */
function shell(out, turn, a, b, apex, top, { across, along, rim, inset, swell, tint = WHITE }) {
  const q = onSide(turn),
    outward = outwardOf(turn);
  const crownLine = (t) => edgeAt(apex, top, t, swell);
  const point = (u, t) => {
    const w = 1 - Math.abs(u),
      side = edgeAt(u < 0 ? a : b, top, t, swell * 0.7),
      mid = crownLine(t),
      lift = 0.35 * w + 0.65 * Math.sin((w * Math.PI) / 2);
    return [
      side[0] + (mid[0] - side[0]) * w,
      side[1] + (mid[1] - side[1]) * lift,
      side[2] + (mid[2] - side[2]) * lift,
    ];
  };
  const steps = Array.from({ length: 2 * across + 1 }, (_, i) => i / across - 1);
  for (let j = 0; j < along; j++)
    for (let i = 0; i < steps.length - 1; i++) {
      const c = (i < across) === (turn < 2) ? tint : WHITE_2;
      patch(
        out,
        'roof',
        q(point(steps[i], j / along)),
        q(point(steps[i + 1], j / along)),
        q(point(steps[i + 1], (j + 1) / along)),
        q(point(steps[i], (j + 1) / along)),
        c,
        outward,
      );
    }
  if (!rim) return;
  // The shell's thickness along its two flanks, over the glass beside it.
  for (const sign of [-1, 1]) {
    const from = sign < 0 ? a : b;
    if ([from, top].every((e) => Math.abs(Math.abs(e[0]) - e[1]) < 1e-6)) continue;
    const away = add(q([sign, 0.1, 0.1]), q([0, 0, 0]), -1);
    const inner = (t) => add(point(sign, t), [-sign * 0.1, -1.1, -0.45]);
    for (let j = 0; j < along; j++)
      patch(
        out,
        'roof',
        q(point(sign, j / along)),
        q(point(sign, (j + 1) / along)),
        q(inner((j + 1) / along)),
        q(inner(j / along)),
        RIM,
        away,
      );
  }
  // The white rim under the arch and its shaded underside, back to the glass.
  const outer = steps.map((u) => point(u, 0)),
    under = outer.map(([s, n, z], i) => {
      const w = 1 - Math.abs(steps[i]);
      return [s, n - 0.2 * w, z - rim * (0.25 + 0.75 * w)];
    }),
    back = under.map(([s, n, z], i) => {
      const w = 1 - Math.abs(steps[i]);
      return [s, n - inset * (0.35 + 0.65 * w), z - 0.15 * w];
    });
  for (let i = 0; i < steps.length - 1; i++) {
    patch(out, 'roof', q(outer[i]), q(outer[i + 1]), q(under[i + 1]), q(under[i]), RIM, outward);
    patch(out, 'roof', q(under[i]), q(under[i + 1]), q(back[i + 1]), q(back[i]), SOFFIT, [0, -1, 0]);
  }
}
/** The glass between the shells: a curved diamond of panes set parallel to its edges. */
function glazing(out, turn, foot, left, right, apex, { panes, inset, rim, scale, far }) {
  const q = onSide(turn),
    outward = outwardOf(turn);
  const tucked = (p, sign) => [p[0] + sign * 0.55, p[1] - 0.75, p[2] - 0.2];
  const start = [foot[0], foot[1] - 0.75, foot[2] - 0.4],
    head = [apex[0], apex[1] - inset, apex[2] - rim * 0.7];
  const along = (path) => {
    const len = path.slice(1).map((p, i) => Math.hypot(...add(p, path[i], -1))),
      sum = len.reduce((x, y) => x + y, 0);
    return (t) => {
      let d = t * sum;
      for (let i = 0; i < len.length; i++) {
        if (d <= len[i] || i === len.length - 1)
          return mix(path[i], path[i + 1], Math.min(1, d / len[i]));
        d -= len[i];
      }
    };
  };
  const lower = (path, sign) => along([start, ...path.map((p) => tucked(p, sign))]);
  const upper = (end) => (t) => {
    const lift = 0.35 * t + 0.65 * Math.sin((t * Math.PI) / 2);
    return [
      end[0] + (head[0] - end[0]) * t,
      end[1] + (head[1] - end[1]) * lift,
      end[2] + (head[2] - end[2]) * lift,
    ];
  };
  const L = lower(left, -1),
    R = lower(right, 1),
    UL = upper(L(1)),
    UR = upper(R(1));
  // A Coons patch: `a` runs up the right-hand edge, `b` up the left-hand one.
  const point = (a, b) =>
    [0, 1, 2].map(
      (k) =>
        (1 - b) * R(a)[k] +
        b * UL(a)[k] +
        (1 - a) * L(b)[k] +
        a * UR(b)[k] -
        ((1 - a) * (1 - b) * start[k] + a * (1 - b) * R(1)[k] + (1 - a) * b * L(1)[k] + a * b * head[k]),
    );
  const push = (p, k) => [p[0], p[1] + k, p[2] + k * 0.35];
  for (let i = 0; i < panes; i++)
    for (let j = 0; j < panes; j++) {
      const flat = [
        point(i / panes, j / panes),
        point((i + 1) / panes, j / panes),
        point((i + 1) / panes, (j + 1) / panes),
        point(i / panes, (j + 1) / panes),
      ];
      const lap = flat.map((p, k) => (scale ? push(p, [0.3, 0.16, 0, 0.16][k]) : p));
      const height = (i + j + 1) / (2 * panes),
        r = chance(foot[0] + 60, i * 13 + j, turn * 17 + foot[2]);
      const plain = far || height > 0.62 || r < (height > 0.3 ? 0.55 : 0.4);
      const set = plain ? PANES : height > 0.3 ? TINTS : DEEP;
      patch(out, 'glass', ...lap.map(q), set[Math.floor(r * 97) % set.length], outward);
      if (!scale) continue;
      // The lower edges of a pane lap over the panes below it.
      patch(out, 'glass', q(flat[0]), q(flat[1]), q(lap[1]), q(lap[0]), DOOR, [0, -1, 0]);
      patch(out, 'glass', q(flat[3]), q(flat[0]), q(lap[0]), q(lap[3]), DOOR, [0, -1, 0]);
    }
}

function dome(out, tier) {
  const fine = [
    { across: 1, along: 1 },
    { across: 1, along: 2 },
    { across: 3, along: 3 },
    { across: 4, along: 5 },
  ][tier];
  const small = [
    { across: 1, along: 1 },
    { across: 1, along: 1 },
    { across: 2, along: 2 },
    { across: 3, along: 3 },
  ][tier];
  const rim = tier > 0;
  for (let turn = 0; turn < 4; turn++) {
    const put = (a, b, rise, bulge, top, o) => {
      const apex = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bulge, (a[2] + b[2]) / 2 + rise];
      shell(out, turn, a, b, apex, top, { ...o, rim: rim ? o.rim : 0 });
      return apex;
    };
    const panes = (counts, inset, rim) => ({ panes: counts[tier], inset, rim, scale: tier === 3, far: tier < 2 });
    if (tier > 0)
      for (let k = 0; k < 10; k++)
        put(FOOT[k], FOOT[k + 1], 2.2, 2.1, JOINT_1[k], { ...small, rim: 0.6, inset: 3.6, swell: 0.6 });
    else
      for (let k = 0; k < 5; k++)
        patch(
          out,
          'roof',
          ...[FOOT[2 * k], FOOT[2 * k + 2], JOINT_1[2 * k + 1], JOINT_1[2 * k]].map(onSide(turn)),
          WHITE,
          outwardOf(turn),
        );
    for (let i = 0; i < 5; i++) {
      const a = JOINT_1[2 * i],
        b = JOINT_1[2 * i + 1],
        top = JOINT_2[i],
        o = { ...small, rim: 0.65, inset: 1.5, swell: 0.6 };
      const apex = put(a, b, 3, 0.2, top, o);
      if (tier > 0)
        glazing(out, turn, FOOT[2 * i + 1], [a], [b], apex, panes([1, 1, 3, 5], 1.4, 0.65));
    }
    for (let i = 0; i < 4; i++) {
      const a = JOINT_2[i],
        b = JOINT_2[i + 1];
      const apex = put(a, b, 5.6, 2, JOINT_3[i], { ...fine, rim: 0.85, inset: 2.2, swell: 1 });
      glazing(out, turn, FOOT[2 * i + 2], [JOINT_1[2 * i + 1], a], [JOINT_1[2 * i + 2], b], apex, panes([1, 2, 5, 8], 2, 0.85));
    }
    for (const i of [0, 2]) {
      const a = JOINT_3[i],
        b = JOINT_3[i + 1];
      const apex = put(a, b, 4.9, 0.7, JOINT_4[i / 2], { ...fine, rim: 0.8, inset: 1.8, swell: 0.7 });
      glazing(out, turn, JOINT_2[i + 1], [a], [b], apex, panes([1, 2, 4, 6], 1.7, 0.8));
    }
    const apex = put(...JOINT_4, 6.8, 0.2, CROWN, {
      across: [1, 2, 5, 8][tier],
      along: [1, 2, 4, 6][tier],
      rim: 1,
      inset: 2.4,
      swell: 1.4,
    });
    glazing(out, turn, JOINT_2[2], [JOINT_3[1], JOINT_4[0]], [JOINT_3[2], JOINT_4[1]], apex, panes([1, 3, 7, 11], 2.2, 1));
  }
  // Glass walls behind the lowest arches, their piers, and the gilded finial.
  const top = 9.2 + DECK;
  for (const s of [-1, 1]) {
    box(out, 'glass', [Math.min(s * 47.4, s * 46.6), DECK - 0.1, -47.4], [Math.max(s * 47.4, s * 46.6), top, 47.4], FACADE);
    box(out, 'glass', [-46.6, DECK - 0.1, Math.min(s * 47.4, s * 46.6)], [46.6, top, Math.max(s * 47.4, s * 46.6)], FACADE);
  }
  if (tier > 0)
    for (let turn = 0; turn < 4; turn++)
      for (let k = 0; k < 10; k++) {
        const w = k === 0 ? 1.3 : 0.62,
          p = onSide(turn)([FOOT[k][0] + (k === 0 ? 1 : 0), 48.5, 0]);
        box(out, 'wall', [p[0] - w, DECK - 0.1, p[2] - w], [p[0] + w, DECK + 7.15, p[2] + w], CREAM);
        if (tier < 3) continue;
        for (const [ds, h] of [
          [3.3, 8],
          [6.6, 8],
        ]) {
          const m = onSide(turn)([FOOT[k][0] + ds, 47.45, 0]);
          box(out, 'trim', [m[0] - 0.12, DECK, m[2] - 0.12], [m[0] + 0.12, DECK + h, m[2] + 0.12], STEEL);
        }
      }
  tube(out, 'roof', [0, DECK + 58.6, 0], [0, DECK + 61.4, 0], [2.2, 1.15][tier ? 1 : 0], WHITE_2, tier ? 8 : 4);
  if (tier > 1) {
    for (let i = 0; i < 4; i++)
      face(
        out,
        'roof',
        [
          [0, DECK + 62, 0],
          ...[0, 1].map((k) => {
            const a = (Math.PI / 2) * (i + k) + Math.PI / 4;
            return [4.2 * Math.cos(a), DECK + 59, 4.2 * Math.sin(a)];
          }),
        ],
        WHITE_2,
        [Math.cos((Math.PI / 2) * (i + 1)), 0.4, Math.sin((Math.PI / 2) * (i + 1))],
      );
    for (let i = 0; i < 5; i++)
      tube(out, 'trim', [0, DECK + 62 + i * 1.15, 0], [0, DECK + 63 + i * 1.15, 0], i % 2 ? 1.05 : 0.9, GOLD, tier === 3 ? 14 : 8);
  } else if (tier) tube(out, 'trim', [0, DECK + 62, 0], [0, DECK + 67.8, 0], 0.95, GOLD, 5);
  if (tier) tube(out, 'trim', [0, DECK + 61.4, 0], [0, DECK + 70.2, 0], 0.16, STEEL, 4);
}

/* ---- A minaret: a tapering square blade, its point over the corner that faces its partner. ---- */
function minaret(out, x, z, tier) {
  const facing = z > 0 ? -1 : 1;
  const at = (radius, corner, y) => {
    // corner 0 faces the partner and stays upright; the others draw in toward it.
    const lead = 6.7 - radius,
      a = (Math.PI / 2) * corner;
    return [x + radius * Math.sin(a), y, z + facing * (lead + radius * Math.cos(a))];
  };
  const LOW = 1.9 + DECK - 1,
    WAIST = 34.9 + DECK,
    SHOULDER = 68.6 + DECK,
    TIP = 84 + DECK;
  const R = { low: 6.7, waist: 5.45, shoulder: 4.05 };
  const tip = at(R.shoulder, 0, TIP);
  const plinth = [0, 1, 2, 3].map((c) => at(7.1, c, 0));
  slab(out, 'wall', plinth.map((p) => [p[0], p[2]]), -4, LOW, WHITE_2);
  for (let c = 0; c < 4; c++) {
    const m = (Math.PI / 2) * (c + 0.5),
      n = [Math.sin(m), 0.03, facing * Math.cos(m)];
    const front = c === 0 || c === 3;
    // `k` is the pale corner, `g` the corner of the grey or coloured triangle.
    const [k, g] = c === 0 ? [0, 1] : c === 3 ? [0, 3] : c === 1 ? [1, 2] : [3, 2];
    const share = front ? [0.52, 0.3, 1] : [0.6, 0.36, 0.66];
    const rows = [
      [R.low, LOW, share[0]],
      [R.waist, WAIST, share[1]],
      [R.shoulder, SHOULDER, share[2]],
    ];
    const cut = (r, y, s) => mix(at(r, k, y), at(r, g, y), s);
    for (let i = 0; i < 2; i++) {
      const [r0, y0, s0] = rows[i],
        [r1, y1, s1] = rows[i + 1];
      patch(out, 'roof', at(r0, k, y0), cut(r0, y0, s0), cut(r1, y1, s1), at(r1, k, y1), front ? BLADE : BLADE_2, n);
      const steps = front ? 1 : [1, 2, 7, 13][tier];
      for (let j = 0; j < steps; j++) {
        const p = (t) => [mix(cut(r0, y0, s0), cut(r1, y1, s1), t), mix(at(r0, g, y0), at(r1, g, y1), t)];
        const [a0, b0] = p(j / steps),
          [a1, b1] = p((j + 1) / steps);
        if (front) {
          patch(out, 'roof', a0, b0, b1, a1, BLADE_GREY, n);
          continue;
        }
        const cols = [1, 1, 3, 6][tier];
        for (let q = 0; q < cols; q++) {
          const h = (i + (j + 0.5) / steps) / 2,
            // The colours stop on a slant above the foot, narrowing toward the corner.
            grey = h < 0.17 && (q + 0.5) / cols < 0.95 - h * 5.5,
            v = h + (chance(j + i * 40, q, x + z) - 0.5) * 0.14;
          const set = v < 0.3 ? MAGENTA : v < 0.6 ? AMBER : BLUE;
          const tint = grey ? BLADE_GREY : set[Math.floor(chance(q, j, i + c) * set.length)];
          patch(
            out,
            'roof',
            mix(a0, b0, q / cols),
            mix(a0, b0, (q + 1) / cols),
            mix(a1, b1, (q + 1) / cols),
            mix(a1, b1, q / cols),
            tint,
            n,
          );
        }
      }
    }
    const up = [n[0], 0.35, n[2]],
      split = cut(R.shoulder, SHOULDER, share[2]);
    face(out, 'roof', [at(R.shoulder, k, SHOULDER), split, tip], front ? BLADE : BLADE_2, up);
    if (!front) face(out, 'roof', [split, at(R.shoulder, g, SHOULDER), tip], BLADE_GREY, up);
  }
}

/* ---- The forecourt: arcades, gates, one large canopy, and the steps to the prayer floor. ---- */

/** A vaulted bay between two feet lines; `u` runs along the arcade, `v` across it. */
function bay(out, at, width, depth, { spring, crown, opening, half, steps, ends = [] }) {
  const centre = at(0, 0, 0),
    dir = (a, b) => add(at(a, b, 0), centre, -1);
  const pointed = (t) => 0.5 * t + 0.5 * Math.sin((t * Math.PI) / 2);
  const archPoint = (t) => [half * (1 - t), opening * pointed(t)];
  const topAt = (t) => {
    // Up the foot line, then along the scalloped head of the bay.
    if (t <= 0.5) return [width / 2, spring * t * 2];
    const k = (t - 0.5) * 2;
    return [(width / 2) * (1 - k), spring + (crown - spring) * pointed(k)];
  };
  const lean = (y) => (depth / 2) * (1 - 0.32 * Math.min(1, y / crown));
  for (const e of ends) {
    // A closed end where the row stops or a lower bay follows.
    const u = (e * width) / 2,
      low = lean(0),
      high = lean(spring),
      n = dir(e, 0);
    patch(out, 'roof', at(u, -low, 0), at(u, low, 0), at(u, high, spring), at(u, -high, spring), CREAM_2, n);
    face(out, 'roof', [at(u, -high, spring), at(u, high, spring), at(u, 0, spring + (crown - spring) * 0.25)], CREAM_2, n);
  }
  for (const side of [-1, 1])
    for (const hand of [-1, 1]) {
      const inner = Array.from({ length: steps + 1 }, (_, i) => archPoint(i / steps)),
        outer = Array.from({ length: steps + 1 }, (_, i) => topAt(i / steps));
      const put = ([u, y], v = lean(y)) => at(hand * u, side * v, y);
      for (let i = 0; i < steps; i++) {
        patch(out, 'roof', put(inner[i]), put(outer[i]), put(outer[i + 1]), put(inner[i + 1]), CREAM, add(dir(0, side), [0, 0.4, 0]));
        // The reveal of the opening.
        patch(
          out,
          'roof',
          put(inner[i]),
          put(inner[i + 1]),
          put(inner[i + 1], lean(inner[i + 1][1]) - 0.7),
          put(inner[i], lean(inner[i][1]) - 0.7),
          CREAM_2,
          add(dir(-hand, 0), [0, -0.5, 0]),
        );
      }
      // Half of the vault's back and of its shaded ceiling.
      const head = outer.slice(Math.floor(steps / 2));
      for (let i = 0; i < head.length - 1; i++) {
        const ridge = (p) => at(hand * p[0], 0, p[1] + (crown - spring) * 0.25);
        patch(out, 'roof', put(head[i]), put(head[i + 1]), ridge(head[i + 1]), ridge(head[i]), CREAM, [0, 1, 0]);
      }
      const ceiling = [archPoint(0), archPoint(0.5), archPoint(1)];
      for (let i = 0; i < 2; i++)
        patch(
          out,
          'roof',
          put(ceiling[i], lean(ceiling[i][1]) - 0.7),
          put(ceiling[i + 1], lean(ceiling[i + 1][1]) - 0.7),
          at(hand * ceiling[i + 1][0], 0, ceiling[i + 1][1]),
          at(hand * ceiling[i][0], 0, ceiling[i][1]),
          CREAM_2,
          add(dir(-hand, 0), [0, -0.6, 0]),
        );
    }
}
/** The same bay from afar: a leaning block with a dark opening on both long sides. */
function plainBay(out, at, width, depth, { crown, opening, half }) {
  const o = at(0, 0, 0),
    toward = (a, b, c) => add(at(a, b, c), o, -1);
  for (const side of [-1, 1]) {
    const foot = (u, y) => at(u, side * (depth / 2) * (1 - (0.32 * y) / crown), y);
    const w = width / 2;
    patch(out, 'roof', foot(-w, 0), foot(w, 0), foot(w, crown * 0.8), foot(-w, crown * 0.8), CREAM, toward(0, side, 0.2));
    face(out, 'roof', [foot(-w, crown * 0.8), foot(w, crown * 0.8), at(0, 0, crown)], CREAM, toward(0, side, 1));
    const near = ([u, y]) => add(foot(u, y), toward(0, side, 0), 0.12);
    face(out, 'glass', [near([-half, 0.02]), near([half, 0.02]), near([0, opening])], DOOR, toward(0, side, 0.2));
  }
  for (const e of [-1, 1])
    face(out, 'roof', [at((e * width) / 2, -depth / 3, crown * 0.8), at((e * width) / 2, depth / 3, crown * 0.8), at(0, 0, crown)], CREAM, toward(e, 0, 1));
}
function canopy(out, cx, cz, half, tier) {
  // A cross vault on four corner feet with a pointed arch in each side.
  const n = [2, 4, 8, 12][tier],
    m = [1, 1, 3, 5][tier];
  for (let turn = 0; turn < 4; turn++) {
    const spin = ([a, b]) =>
      [
        [a, b],
        [b, -a],
        [-a, -b],
        [-b, a],
      ][turn];
    const point = (u, t, drop = 0) => {
      const w = 1 - Math.abs(u),
        rise = 12.8 * (0.25 * w + 0.75 * Math.sin((w * Math.PI) / 2)),
        [x, z] = spin([u * half * (1 - t), half * (1 - t)]);
      return [cx + x, DECK + rise + (16.6 - rise) * Math.sin((t * Math.PI) / 2) - drop, cz + z];
    };
    const [ox, oz] = spin([0, 1]);
    for (let i = 0; i < n; i++) {
      const u0 = (2 * i) / n - 1,
        u1 = (2 * (i + 1)) / n - 1;
      for (let j = 0; j < m; j++)
        for (const under of tier > 1 ? [0, 0.7] : [0])
          patch(out, 'roof', point(u0, j / m, under), point(u1, j / m, under), point(u1, (j + 1) / m, under), point(u0, (j + 1) / m, under), under ? SOFFIT : CREAM, under ? [0, -1, 0] : [ox * 0.4, 1, oz * 0.4]);
      if (tier > 1) patch(out, 'roof', point(u0, 0), point(u1, 0), point(u1, 0, 0.7), point(u0, 0, 0.7), CREAM_2, [ox, 0, oz]);
      else patch(out, 'roof', point(u0, 0, 0.2), point(u1, 0, 0.2), point(u1, 1, 0.2), point(u0, 1, 0.2), SOFFIT, [0, -1, 0]);
    }
  }
}
function forecourt(out, tier) {
  const ring = [
    [64.8, -60.9],
    [62.9, 10.7],
    [76.9, 11.6],
    [75.9, 149],
    [49.4, 149],
    [49.4, 181],
    [41.2, 181],
    [41.2, 149],
    [-40.4, 149],
    [-40.4, 176],
    [-48.6, 176],
    [-48.6, 149],
    [-76, 149],
    [-76, 9.6],
    [-60.6, 9.6],
    [-60.5, -60.7],
  ];
  slab(out, 'wall', ring, -4, DECK, PAVING, EDGE);
  // The southern bridge runs down to the lower shore.
  for (const [x0, x1] of [[-48.6, -40.4]]) {
    const z0 = 176,
      z1 = 204,
      y1 = 0.7;
    patch(out, 'wall', [x0, DECK, z0], [x1, DECK, z0], [x1, y1, z1], [x0, y1, z1], PAVING, [0, 1, 0]);
    for (const [x, n] of [
      [x0, -1],
      [x1, 1],
    ])
      patch(out, 'wall', [x, -4, z0], [x, -4, z1], [x, y1, z1], [x, DECK, z0], EDGE, [n, 0, 0]);
  }
  const far = tier < 2,
    build = far ? plainBay : bay,
    steps = tier === 3 ? 6 : 4;
  const run = (from, to, count, place) => {
    const w = (to - from) / count;
    for (let i = 0; i < count; i++) {
      const c = from + w * (i + 0.5);
      const ends = [];
      if (i === 0) ends.push(-1);
      if (i === count - 1) ends.push(1);
      const half = Math.min(3.35, w * 0.42);
      const shape = { spring: 4.7, crown: 5.9, opening: 4.6, half, steps, ends };
      build(out, place(c), w, 8.6, shape);
    }
  };
  const leg = (x) => (c) => (u, v, y) => [x + v, DECK + y, c + u],
    cross = (z) => (c) => (u, v, y) => [c + u, DECK + y, z + v];
  const few = tier === 0 ? 0.25 : tier === 1 ? 0.5 : 1;
  run(12, 137, Math.round(16 * few), leg(69.7));
  if (tier) {
    run(12, 57, Math.round(6 * few), leg(-69.7));
    run(84.5, 137, Math.round(7 * few), leg(-69.7));
  } else run(84.5, 137, 2, leg(-69.7));
  run(-28.5, 28.5, Math.round(7 * few), cross(142));
  for (const s of [-1, 1]) {
    // Each gate: a tall pointed canopy between two lower ones, and the corner bay beside it.
    const gate = (c, w, d, shape) => build(out, cross(142)(s * c), w, d, { ...shape, steps, ends: [-1, 1] });
    gate(45, 11.4, 13, { spring: 9.4, crown: 17.4, opening: 11.6, half: 4.2 });
    gate(34, 10.6, 11, { spring: 6.2, crown: 9.4, opening: 7.6, half: 4.2 });
    gate(56, 10.6, 11, { spring: 6.2, crown: 9.4, opening: 7.6, half: 4.2 });
    gate(67.6, 12.4, 9, { spring: 4.8, crown: 6.3, opening: 4.9, half: 4.6 });
  }
  canopy(out, -59.5, 70.7, 13.4, tier);
  // The terrace in front of the prayer hall and the broad steps to it.
  box(out, 'wall', [-49.6, DECK - 0.1, 47], [49.6, DECK + TERRACE, 58.5], PAVING_2);
  const count = [3, 6, 14, 24][tier],
    going = 34.5 / count,
    rise = TERRACE / (count + 1);
  for (let i = 0; i < count; i++) {
    const z1 = 93 - going * i,
      z0 = z1 - going,
      y0 = DECK + rise * i,
      y1 = y0 + rise;
    patch(out, 'wall', [-24, y0, z1], [24, y0, z1], [24, y1, z1], [-24, y1, z1], PAVING_2, [0, 0, 1]);
    patch(out, 'wall', [-24, y1, z1], [24, y1, z1], [24, y1, z0], [-24, y1, z0], PAVING, [0, 1, 0]);
    for (const s of [-1, 1])
      patch(out, 'wall', [s * 24, DECK, z1], [s * 24, DECK, z0], [s * 24, y1, z0], [s * 24, y1, z1], PAVING_2, [s, 0, 0]);
  }
  if (tier < 2) return;
  for (const x of [-24.4, -6, 6, 24.4]) {
    // Balustrades beside the three flights.
    const a = [x, DECK + 1, 93],
      b = [x, DECK + TERRACE + 1, 58.5];
    for (const s of [-1, 1])
      patch(out, 'wall', [x + s * 0.22, DECK, 93], [x + s * 0.22, DECK, 58.5], [b[0] + s * 0.22, b[1], b[2]], [a[0] + s * 0.22, a[1], a[2]], CREAM, [s, 0, 0]);
    patch(out, 'wall', [x - 0.22, a[1], 93], [x + 0.22, a[1], 93], [x + 0.22, b[1], 58.5], [x - 0.22, b[1], 58.5], CREAM, [0, 1, 0.1]);
    patch(out, 'wall', [x - 0.22, DECK, 93], [x + 0.22, DECK, 93], [x + 0.22, a[1], 93], [x - 0.22, a[1], 93], CREAM, [0, 0, 1]);
  }
}

function mosque(out, tier) {
  dome(out, tier);
  forecourt(out, tier);
  // Centres from the map; the blades point along the forecourt's axis at each other.
  for (const [x, z] of [
    [87.1, -83.8],
    [86.9, 87.6],
    [-84.3, -84.6],
    [-87.6, 87],
  ])
    minaret(out, x, z, tier);
}
export const buildSkyline = (out) => mosque(out, 0);
export const buildDistrict = (out) => mosque(out, 1);
export const buildStreet = (out) => mosque(out, 2);
export const buildCloseup = (out) => mosque(out, 3);
