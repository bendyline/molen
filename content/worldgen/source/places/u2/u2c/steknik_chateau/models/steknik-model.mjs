import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  at,
  cap,
  edge,
  face,
  floorSampler,
  mix,
  palette,
  panel,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: surface('wall', 'plaster_lime', 0.9),
  stone: surface('foundation', 'stone_limestone_weathered', 0.92),
  clay: surface('roof', 'tile_ceramic', 0.85),
  copper: surface('roof', 'metal_copper', 0.79, 0.22),
  wood: surface('door', 'wood_vertical', 0.88),
  iron: surface('trim', 'metal_standing_seam', 0.8, 0.21),
  recess: surface('trim', 'concrete_plain', 0.91),
};
const colors = palette({
  rose: 'a3524e',
  roseSun: 'ad5c52',
  salmon: 'a86659',
  worn: 'af776b',
  cream: 'dfd5bc',
  shade: 'c4bba3',
  stone: 'a09b87',
  gray: '959180',
  tile: 'ae6751',
  tileDark: 'a35a42',
  dusty: 'af725a',
  wood: '584238',
  glazed: '3e4d53',
  deep: '2d3334',
  iron: '363938',
  copper: '49615a',
  copperShade: '415752',
  gold: 'b99553',
});
const { plan, east, south } = site;
const globalGround = floorSampler(site.groundGrid);
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const yEave = 10.26,
  yRidge = 15.42;
const compass = (x, z) => east.map((v, i) => x * v + z * south[i]);
const grade = ([x, z]) => globalGround(compass(x, z));
function oriented(out) {
  const turn = ([x, y, z]) => {
    const [u, v] = compass(x, z);
    return [u, y, v];
  };
  return Object.fromEntries(
    ['addConvexPolygon', 'addQuad', 'addTriangle'].map((method) => [
      method,
      (slot, ref, points, normal, uv, tint) =>
        out[method](slot, ref, points.map(turn), turn(normal), uv, tint),
    ]),
  );
}
const quad = (l, b, r, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];
function picture(out, slot, w, outline, holes, offset, tint) {
  const vertices = outline.concat(...holes),
    starts = holes.map(
      (_, i) => outline.length + holes.slice(0, i).reduce((s, h) => s + h.length, 0),
    );
  const t = triangulate(vertices.flat(), starts);
  for (let i = 0; i < t.length; i += 3)
    face(
      out,
      slot,
      t.slice(i, i + 3).map((j) => w.p(...vertices[j], offset)),
      w.normal,
      tint,
    );
}
function prism(out, slot, outline, bottom, top, tint) {
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      w = edge(a, b);
    face(out, slot, [at(a, bottom), at(b, bottom), at(b, top), at(a, top)], w.normal, tint);
  }
  cap(out, slot, outline, top, tint);
}
function inset(out, w, outline, near, far, color) {
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    face(
      out,
      'lime',
      [w.p(...a, near), w.p(...b, near), w.p(...b, far), w.p(...a, far)],
      w.normal,
      color,
    );
  }
}
function colorForWall(index) {
  return [0, 6, 7, 8, 9, 10].includes(index)
    ? colors.rose
    : [13, 14, 15].includes(index)
      ? colors.roseSun
      : colors.salmon;
}

const counts = [1, 4, 1, 2, 1, 1, 1, 1, 1, 10, 8, 2, 2, 0, 9, 3, 2, 1];
const principal = new Set([0, 1, 3, 6, 9, 10, 14, 15, 16, 17]);
function plinth(out, w, part, tier) {
  const steps = tier === 0 ? Math.ceil(w.length / 14) : Math.ceil(w.length / 2.65);
  for (let i = 0; i < steps; i++) {
    const u = (w.length * i) / steps,
      v = (w.length * (i + 1)) / steps,
      a = w.p(u, 0),
      b = w.p(v, 0);
    const ya = Math.min(part - 0.17, grade([a[0], a[2]]) - 0.43),
      yb = Math.min(part - 0.17, grade([b[0], b[2]]) - 0.43);
    face(
      out,
      'stone',
      [w.p(u, ya, 0.012), w.p(v, yb, 0.012), w.p(v, part, 0.012), w.p(u, part, 0.012)],
      w.normal,
      colors.stone,
    );
  }
}
function piers(out, w, c, low, high, tier) {
  const width = 0.43;
  if (tier === 0) {
    panel(out, 'lime', w, c - width * 0.5, c + width * 0.5, low, high, 0.054, colors.cream);
    return;
  }
  trimBlock(out, 'lime', w, c - width * 0.5, c + width * 0.5, low, high, 0, 0.103, colors.cream);
  trimBlock(
    out,
    'lime',
    w,
    c - width * 0.69,
    c + width * 0.69,
    high - 0.24,
    high - 0.005,
    0.016,
    0.143,
    colors.shade,
  );
  if (tier >= 2) {
    trimBlock(
      out,
      'lime',
      w,
      c - width * 0.79,
      c + width * 0.79,
      high - 0.045,
      high + 0.062,
      0.021,
      0.158,
      colors.cream,
    );
    trimBlock(
      out,
      'lime',
      w,
      c - width * 0.64,
      c + width * 0.64,
      low,
      low + 0.19,
      0.024,
      0.147,
      colors.shade,
    );
    const adorn = [
      [c - 0.17, high - 0.45],
      [c, high - 0.58],
      [c + 0.17, high - 0.44],
      [c + 0.16, high - 0.31],
      [c, high - 0.3],
      [c - 0.16, high - 0.31],
    ];
    picture(out, 'lime', w, adorn, [], 0.141, colors.cream);
  }
}
function window(out, w, info, tier) {
  const { c, y, width, height, door = false, blind = false, ornate = false } = info;
  const a = c - width * 0.5,
    b = c + width * 0.5,
    top = y + height;
  const opening = quad(a, y, b, top),
    wider = quad(a - 0.145, y - 0.09, b + 0.145, top + 0.14);
  const support = -0.168;
  const frameSlot = door ? 'stone' : 'lime';
  if (tier < 2) {
    panel(out, frameSlot, w, a - 0.145, b + 0.145, y - 0.09, top + 0.14, 0.056, colors.cream);
    panel(
      out,
      door ? 'wood' : blind ? 'lime' : 'recess',
      w,
      a,
      b,
      y,
      top,
      0.068,
      door ? colors.wood : blind ? colors.roseSun : colors.glazed,
    );
    if (tier === 1 && !door && !blind)
      panel(out, 'lime', w, c - 0.036, c + 0.036, y + 0.024, top - 0.018, 0.079, colors.cream);
    return;
  }
  picture(out, frameSlot, w, wider, [opening], 0.068, colors.cream);
  if (tier >= 2 && !blind) inset(out, w, opening, 0.041, support, colors.shade);
  panel(
    out,
    door ? 'wood' : blind ? 'lime' : 'recess',
    w,
    a,
    b,
    y,
    top,
    blind ? 0.069 : support,
    door ? colors.wood : blind ? colors.roseSun : colors.glazed,
  );
  if (tier >= 1 && !door && !blind) {
    const rail = 0.044,
      inset = support + 0.037;
    panel(out, 'lime', w, c - rail, c + rail, y + 0.018, top - 0.018, inset, colors.cream);
    const cross = height < 1.8 ? [0.51] : [0.27, 0.52, 0.77];
    for (const t of cross)
      panel(
        out,
        'lime',
        w,
        a + 0.055,
        b - 0.055,
        y + height * t - 0.024,
        y + height * t + 0.024,
        inset,
        colors.shade,
      );
  }
  if (tier < 2 || !ornate) return;
  trimBlock(out, 'stone', w, a - 0.19, b + 0.19, y - 0.12, y - 0.049, 0.036, 0.155, colors.cream);
  const apex = top + (height > 2.1 ? 0.56 : 0.36);
  const broken = [
    [a - 0.21, top + 0.07],
    [b + 0.21, top + 0.07],
    [b + 0.085, top + 0.23],
    [c + 0.28, apex - 0.045],
    [c + 0.1, apex],
    [c - 0.1, apex],
    [c - 0.28, apex - 0.045],
    [a - 0.085, top + 0.23],
  ];
  picture(out, 'lime', w, broken, [], 0.093, colors.cream);
  const lozenge = [
    [c - 0.31, top + 0.16],
    [c, top + 0.34],
    [c + 0.31, top + 0.16],
    [c, top + 0.07],
  ];
  picture(out, 'lime', w, lozenge, [], 0.099, colors.roseSun);
  if (height > 2.1 && !door && !blind) {
    const skirt = [
      [a - 0.13, y - 0.71],
      [a + 0.11, y - 0.84],
      [c, y - 0.9],
      [b - 0.11, y - 0.84],
      [b + 0.13, y - 0.71],
      [b + 0.13, y - 0.21],
      [a - 0.13, y - 0.21],
    ];
    picture(out, 'lime', w, skirt, [], 0.077, colors.shade);
    if (tier === 3) {
      for (const sign of [-1, 1]) {
        const s = c + sign * 0.26;
        picture(
          out,
          'lime',
          w,
          [
            [s - 0.19, y - 0.44],
            [s, y - 0.55],
            [s + 0.21, y - 0.44],
            [s, y - 0.325],
          ],
          [],
          0.087,
          colors.cream,
        );
      }
    }
  }
}

function facade(out, index, tier) {
  const a = plan[index],
    b = plan[(index + 1) % plan.length],
    w = edge(a, b),
    n = counts[index];
  const eave = yEave,
    foot = 0.18,
    coord = (c) => w.p(c, 0),
    groundAt = (c) => {
      const p = coord(c);
      return grade([p[0], p[2]]);
    };
  const chapel = index >= 4 && index <= 8;
  const slots = [];
  const margin = n === 1 ? w.length * 0.12 : Math.min(0.55, w.length * 0.05);
  const bay = n > 0 ? (w.length - 2 * margin) / n : 0;
  const highWidth = Math.min(1.43, bay * 0.48),
    lowWidth = Math.min(1.13, bay * 0.44);
  if (chapel) {
    if (index === 6)
      slots.push({
        c: w.length * 0.5,
        y: 4.9,
        width: w.length * 0.42,
        height: 3.16,
        blind: true,
        ornate: true,
      });
  } else
    for (let i = 0; i < n; i++) {
      const c = margin + (i + 0.5) * bay;
      if (principal.has(index) || n > 1)
        slots.push({ c, y: 5.44, width: highWidth, height: 2.65, ornate: principal.has(index) });
      const door =
        (index === 9 && Math.abs((i + 0.5) / n - site.portico.relativeAlongWestCourt) < 0.05) ||
        (index === 10 && i === 5) ||
        (index === 0 && i === 0);
      const ground = groundAt(c),
        y = Math.max(1.17, ground + 0.74);
      if (door)
        slots.push({
          c,
          y: Math.max(0.26, ground + 0.16),
          width: Math.min(1.75, bay * 0.62),
          height: 3.1,
          door: true,
          ornate: true,
        });
      else if (n > 1 && (tier > 0 || index === 9 || index === 10))
        slots.push({ c, y, width: lowWidth, height: 1.42, ornate: principal.has(index) });
    }
  const visibleHoles = slots.filter((opening) => !opening.blind && tier >= 2);
  const holes = visibleHoles.map(({ c, y, width, height }) =>
    quad(c - width * 0.5, y, c + width * 0.5, y + height),
  );
  const wall = colorForWall(index);
  plinth(out, w, foot, tier);
  picture(out, 'lime', w, quad(0, foot, w.length, eave), holes, 0, wall);
  for (const info of slots) window(out, w, info, tier);
  if (tier === 0) {
    panel(out, 'lime', w, 0.011, w.length - 0.011, 9.96, 10.226, 0.043, colors.cream);
  } else
    trimBlock(out, 'lime', w, 0.008, w.length - 0.008, 9.95, 10.269, -0.031, 0.175, colors.cream);
  if (!chapel && principal.has(index)) {
    panel(out, 'lime', w, 0.017, w.length - 0.017, 4.13, 4.38, 0.047, colors.shade);
  }
  if (chapel) {
    for (const part of [0.092, 0.908]) piers(out, w, w.length * part, foot, 9.96, tier);
  } else if (n > 0) {
    const half = Math.min(0.22, bay * 0.09);
    for (let i = 0; i <= n; i++) {
      const c = Math.min(w.length - half, Math.max(half, margin + i * bay));
      if (tier < 2 && !principal.has(index) && i > 0 && i < n) continue;
      piers(out, w, c, Math.max(foot, groundAt(c) + 0.025), 9.96, tier);
    }
  }
}

function roofPiece(out, outline, heights, tint, tier) {
  const ids = triangulate(outline.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const patch = ids.slice(i, i + 3).map((index) => at(outline[index], heights[index]));
    const lows = patch.filter((p) => p[1] === yEave),
      highs = patch.filter((p) => p[1] > yEave);
    if (tier === 0 || !lows.length || !highs.length) {
      face(out, 'clay', patch, [0, 1, 0], tint);
      continue;
    }
    const split = (low, high) => {
      const p = lerp(low, high, 0.49);
      p[1] = mix(low[1], high[1], 0.7);
      return p;
    };
    if (lows.length === 2) {
      const [a, b] = lows,
        [c] = highs,
        u = split(a, c),
        v = split(b, c);
      face(out, 'clay', [a, b, v, u], [0, 1, 0], colors.tileDark);
      face(out, 'clay', [u, v, c], [0, 1, 0], tint);
    } else {
      const [a] = lows,
        [b, c] = highs,
        u = split(a, b),
        v = split(a, c);
      face(out, 'clay', [a, u, v], [0, 1, 0], colors.tileDark);
      face(out, 'clay', [u, b, c, v], [0, 1, 0], tint);
    }
  }
}
function roof(out, tier) {
  const north = [-5.64, -20.1],
    join = [-5.63, 22.52],
    end = [32.55, 21.48];
  const patch = (boundary, interior, tint) => {
    const p = boundary.map((i) => plan[i]);
    roofPiece(
      out,
      p.concat(interior),
      [...p.map(() => yEave), ...interior.map(() => yRidge)],
      tint,
      tier,
    );
  };
  // The shared diagonal is the actual roof valley above the open L-shaped court.
  patch([9, 10], [join, north], colors.tile);
  patch([10, 11], [end, join], colors.dusty);
  patch([11, 12, 13], [end], colors.tile);
  patch([13, 14, 15], [join, end], colors.tileDark);
  patch([15, 16, 17, 0, 1, 2, 3, 4], [north, join], colors.dusty);
  patch([4, 5, 6, 7, 8, 9], [north], colors.tile);
  if (tier >= 2) {
    for (const [a, b] of [
      [north, join],
      [join, end],
    ])
      tube(out, 'clay', at(a, yRidge + 0.065), at(b, yRidge + 0.065), 0.095, colors.tile, 6);
  }
  const tops = [
    [-5.7, -12.55],
    [-5.55, -1.55],
    [-5.56, 9.92],
    [5.1, 22.18],
    [16.4, 22.0],
    [27.12, 21.73],
  ];
  for (let i = 0; i < tops.length; i++) {
    if (tier === 0 && i % 2 !== 0) continue;
    const [x, z] = tops[i],
      w = 0.54,
      d = 0.42;
    const base = [
      [x - w, z - d],
      [x + w, z - d],
      [x + w, z + d],
      [x - w, z + d],
    ];
    const height = 16.46 + (i % 3) * 0.19;
    prism(out, 'lime', base, 14.7, height, colors.shade);
    if (tier >= 1)
      prism(
        out,
        'stone',
        [
          [x - w - 0.11, z - d - 0.1],
          [x + w + 0.11, z - d - 0.1],
          [x + w + 0.11, z + d + 0.1],
          [x - w - 0.11, z + d + 0.1],
        ],
        height - 0.035,
        height + 0.14,
        colors.gray,
      );
  }
}

function scroll(out, w, c, y, width, height, tier, kind = 'dormer') {
  const span = width * 0.5;
  const left =
    tier === 0
      ? [
          [-1, 0],
          [-0.65, 0.3],
          [-0.4, 0.81],
          [0, 1],
        ]
      : [
          [-1.0, 0],
          [-0.85, 0.17],
          [-0.64, 0.31],
          [-0.55, 0.5],
          [-0.46, 0.76],
          [-0.34, 0.89],
          [-0.16, 0.98],
          [0, 1],
        ];
  const crest = left.concat(
    left
      .slice(0, -1)
      .toReversed()
      .map(([a, b]) => [-a, b]),
  );
  const shape = crest.map(([x, z]) => [c + x * span, y + z * height]);
  const detail = kind !== 'dormer';
  picture(out, 'lime', w, shape, [], 0.075, colors.cream);
  picture(
    out,
    'lime',
    w,
    crest.map(([x, z]) => [c + x * span * 0.82, y + 0.085 + z * height * 0.82]),
    [],
    0.091,
    colors.roseSun,
  );
  if (!detail) {
    const facePlane = { ...w, p: (x, h, d = 0) => w.p(x, h, 0.052 + d) };
    window(
      out,
      facePlane,
      { c, y: y + 0.3, width: Math.min(0.47, width * 0.25), height: height * 0.41, ornate: false },
      Math.min(1, tier),
    );
  } else if (tier >= 1) {
    const shield = [
      [c - 0.32, y + 0.73],
      [c + 0.32, y + 0.73],
      [c + 0.29, y + 0.35],
      [c, y + 0.22],
      [c - 0.29, y + 0.35],
    ];
    picture(out, 'lime', w, shield, [], 0.11, colors.cream);
  }
  if (tier >= 1)
    trimBlock(
      out,
      'lime',
      w,
      c - span - 0.057,
      c + span + 0.057,
      y - 0.14,
      y + 0.04,
      -0.07,
      0.19,
      colors.shade,
    );
  if (tier >= 2) {
    const head = w.p(c, y + height, 0.084);
    tube(out, 'stone', head, [head[0], head[1] + 0.44, head[2]], 0.13, colors.shade, 6);
  }
  const a = w.p(c - span, y - 0.07, 0),
    b = w.p(c + span, y - 0.07, 0),
    p = w.p(c, y + height, -0.04),
    q = w.p(c, y + height - 0.35, -1.08);
  face(out, 'clay', [a, p, q], [0, 1, 0], colors.tileDark);
  face(out, 'clay', [b, q, p], [0, 1, 0], colors.tile);
}

function ornaments(out, tier) {
  const count =
    tier === 0
      ? [
          [9, [0.35, 0.79]],
          [10, [0.18, 0.63]],
          [14, [0.19, 0.72]],
        ]
      : [
          [9, [0.13, 0.43, 0.77]],
          [10, [0.17, 0.48, 0.86]],
          [14, [0.16, 0.49, 0.84]],
        ];
  for (const [i, points] of count) {
    const w = edge(plan[i], plan[(i + 1) % plan.length]);
    for (const t of points) scroll(out, w, t * w.length, 10.38, 2.12, 1.94, tier);
  }
  for (const [index, width, h] of [
    [6, 3.96, 2.25],
    [17, 3.36, 2.04],
    [14, 3.58, 2.1],
  ]) {
    const w = edge(plan[index], plan[(index + 1) % plan.length]);
    scroll(out, w, w.length * (index === 14 ? 0.18 : 0.5), 10.17, width, h, tier, 'pediment');
  }
}

function balcony(out, tier) {
  const w = edge(plan[9], plan[10]),
    c = w.length * site.portico.relativeAlongWestCourt;
  const a = c - 2.88,
    b = c + 2.88,
    depth = 3.0;
  const pt = (x, z) => {
    const p = w.p(x, 0, z);
    return [p[0], p[2]];
  };
  const deck = [
    pt(a, 0.01),
    pt(b, 0.01),
    pt(b + 0.083, 2.38),
    pt(b - 0.049, 2.82),
    pt(b - 0.54, depth),
    pt(a + 0.47, depth),
    pt(a + 0.041, 2.79),
    pt(a - 0.08, 2.33),
  ];
  prism(out, 'stone', deck, 4.03, 4.33, colors.cream);
  const footGrade = grade(pt(c, 2.58));
  const steps = tier === 0 ? 1 : 4;
  for (let i = 0; i < steps; i++) {
    const front = mix(2.71, 0.08, i / steps),
      back = 0.03,
      pad = 0.27 + 0.08 * i;
    const tread = [pt(a + pad, back), pt(b - pad, back), pt(b - pad, front), pt(a + pad, front)];
    prism(
      out,
      'stone',
      tread,
      Math.min(footGrade - 0.23, -0.48),
      mix(footGrade + 0.1, 0.26, (i + 1) / steps),
      colors.stone,
    );
  }
  for (const u of [a + 0.28, b - 0.27]) {
    for (const d of [0.13, depth - 0.31]) {
      const base = [
        pt(u - 0.22, d - 0.24),
        pt(u + 0.22, d - 0.24),
        pt(u + 0.22, d + 0.24),
        pt(u - 0.22, d + 0.24),
      ];
      const lower = Math.min(...base.map(grade)) - 0.115;
      prism(out, 'stone', base, lower, 4.037, colors.shade);
      if (tier >= 1) {
        const cap = [
          pt(u - 0.28, d - 0.31),
          pt(u + 0.28, d - 0.31),
          pt(u + 0.28, d + 0.31),
          pt(u - 0.28, d + 0.31),
        ];
        prism(out, 'stone', cap, 3.82, 4.052, colors.cream);
      }
    }
  }
  const outline = tier === 0 ? deck.slice(4, 6) : deck.slice(2, 8);
  for (let i = 1; i < outline.length; i++) {
    const [a, b] = [outline[i - 1], outline[i]];
    tube(out, 'iron', at(a, 5.35), at(b, 5.35), 0.032, colors.iron, 4);
    if (tier >= 1) {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (tier >= 2 ? 0.21 : 0.46));
      for (let j = 0; j < n; j++) {
        const c = lerp(a, b, j / n);
        tube(out, 'iron', at(c, 4.33), at(c, 5.35), 0.022, colors.iron, 4);
      }
    }
  }
}

function lantern(out, tier) {
  const x = -5.64,
    z = -20.83;
  const rings = (r, y, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / n;
      return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
    });
  const n = tier === 0 ? 6 : 8;
  const build = (slot, slices, color) => {
    const all = slices.map(([r, y]) => rings(r, y, n));
    for (let j = 1; j < all.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n,
          a = ((i + 1) * 2 * Math.PI) / n;
        face(
          out,
          slot,
          [all[j - 1][i], all[j - 1][k], all[j][k], all[j][i]],
          [Math.cos(a), 0.17, Math.sin(a)],
          color,
        );
      }
    face(out, slot, all.at(-1), [0, 1, 0], color);
  };
  build(
    'wood',
    [
      [0.94, 14.96],
      [0.94, 17.22],
    ],
    colors.wood,
  );
  for (let i = 0; i < n; i++) {
    const ring = rings(0.94, 0, n),
      j = (i + 1) % n,
      w = edge([ring[i][0], ring[i][2]], [ring[j][0], ring[j][2]]);
    const m = w.length * 0.18;
    panel(out, 'recess', w, m, w.length - m, 15.68, 17.1, 0.025, colors.deep);
    if (tier >= 1)
      for (let k = 1; k <= 6; k++) {
        const y = 15.65 + k * 0.205;
        panel(out, 'wood', w, m, w.length - m, y, y + 0.054, 0.047, colors.wood);
      }
  }
  build(
    'copper',
    [
      [1.15, 17.21],
      [1.13, 17.42],
      [0.89, 17.58],
      [0.91, 17.74],
      [0.74, 17.99],
      [0.47, 18.2],
      [0.27, 18.42],
      [0.13, 18.69],
    ],
    colors.copper,
  );
  tube(out, 'iron', [x, 18.68, z], [x, 20.14, z], 0.05, colors.copperShade, tier === 0 ? 5 : 8);
  build(
    'copper',
    [
      [0.13, 20.05],
      [0.2, 20.16],
      [0.12, 20.29],
      [0.047, 20.38],
    ],
    colors.gold,
  );
  if (tier >= 1) {
    tube(out, 'iron', [x, 20.28, z], [x, 20.79, z], 0.027, colors.gold, 5);
    tube(out, 'iron', [x - 0.25, 20.58, z], [x + 0.25, 20.58, z], 0.025, colors.gold, 5);
  }
}

function build(out, tier) {
  const world = oriented(out);
  for (let i = 0; i < plan.length; i++) facade(world, i, tier);
  roof(world, tier);
  ornaments(world, tier);
  balcony(world, tier);
  lantern(world, tier);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { grade: -4 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { grade: -4 });
export const buildMaster = buildCloseup;
