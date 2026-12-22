import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const limestone = 'limestone',
  stone = 'stone',
  sandstone = 'sandstone',
  marble = 'marble';
const c = palette({
  graySeat: 'b4b4ac',
  shadedRiser: '9fa098',
  old: 'aaa79a',
  coping: 'c0bdb0',
  joint: '949186',
  pier: 'bbaf97',
  rail: 'a6a093',
  deep: '695f52',
  inset: '8d7c66',
  warm: 'baa383',
  niche: 'c8ae8e',
  nicheLight: 'd5c0a0',
  cap: 'b5a189',
  statuary: 'd9d3c6',
  fold: 'c6bcaf',
});
export const surfaces = {
  limestone: surface('wall', 'stone_ashlar', 0.95),
  stone: surface('trim', 'stone_granite', 0.9),
  sandstone: surface('trim', 'stone_sandstone_raw', 0.94),
  marble: surface('trim', 'stone_marble', 0.91),
};

const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const normalTo = (a, b) => [b[0] - a[0], 0, b[1] - a[1]];
function at(row, t, y) {
  return [mix(row.inner[0], row.outer[0], t), y, mix(row.inner[1], row.outer[1], t)];
}
function lateral(out, slot, a, b, t, low, high, dir, col) {
  face(
    out,
    slot,
    [at(a, t, low(a)), at(b, t, low(b)), at(b, t, high(b)), at(a, t, high(a))],
    dir,
    col,
  );
}
function tread(out, slot, a, b, t, u, height, col) {
  face(
    out,
    slot,
    [at(a, t, height(a)), at(b, t, height(b)), at(b, u, height(b)), at(a, u, height(a))],
    up,
    col,
  );
}

function terraces(out, lod, sections) {
  const count = sections.length - 1;
  for (let i = 0; i < count; i++) {
    const a = sections[i],
      b = sections[i + 1];
    const back = normalTo(a.inner, a.outer),
      front = back.map((v) => -v);
    const steps = lod === 0 ? [0, 2, 4, 5] : [0, 1, 2, 3, 4, 5];
    const wallHeight = (s) => s.seatY[0] - 0.21;
    lateral(out, limestone, a, b, 0, (s) => s.footingY, wallHeight, front, c.old);
    tread(out, stone, a, b, 0, 0.1, wallHeight, c.coping);
    for (const [index, j] of steps.entries()) {
      const t = 0.1 + j * 0.133,
        u = index < steps.length - 1 ? 0.1 + steps[index + 1] * 0.133 : 0.938;
      const y = (s) => s.seatY[j],
        before = index === 0 ? wallHeight : (s) => s.seatY[steps[index - 1]];
      lateral(out, limestone, a, b, t, before, y, front, i % 3 === 1 ? c.old : c.shadedRiser);
      tread(out, stone, a, b, t, u, y, blend(c.graySeat, c.coping, ((i + j) % 5) * 0.075));
      if (lod > 1) {
        lateral(out, stone, a, b, t + 0.002, (s) => y(s) - 0.069, y, front, c.coping);
      }
    }
    lateral(
      out,
      limestone,
      a,
      b,
      0.938,
      (s) => s.seatY[5],
      (s) => s.topY,
      front,
      c.old,
    );
    tread(out, stone, a, b, 0.938, 1, (s) => s.topY, c.coping);
    lateral(
      out,
      limestone,
      a,
      b,
      1,
      (s) => s.footingY,
      (s) => s.topY,
      back,
      c.shadedRiser,
    );
  }
  for (const [row, other] of [
    [sections[0], sections[1]],
    [sections.at(-1), sections.at(-2)],
  ]) {
    const direction = normalTo(other.inner, row.inner);
    const stops = [0.1, 0.233, 0.366, 0.499, 0.632, 0.765, 0.938, 1];
    const tops = [row.seatY[0] - 0.21, ...row.seatY, row.topY];
    let before = 0;
    for (const [j, next] of stops.entries()) {
      const high = tops[j];
      face(
        out,
        limestone,
        [
          at(row, before, row.footingY),
          at(row, next, row.footingY),
          at(row, next, high),
          at(row, before, high),
        ],
        direction,
        c.old,
      );
      before = next;
    }
  }
}

function bandFrame(a, b, u = 0.962) {
  const outer = normalTo(a.inner, a.outer),
    center = at(a, u, a.topY),
    end = at(b, u, b.topY);
  const length = Math.hypot(end[0] - center[0], end[2] - center[2]);
  const axis = [(end[0] - center[0]) / length, 0, (end[2] - center[2]) / length];
  const cross = [-axis[2], 0, axis[0]],
    sign = Math.sign(cross[0] * outer[0] + cross[2] * outer[2]);
  const front = cross.map((v) => -v * sign);
  return {
    length,
    axis,
    front,
    p: (x, y, d = 0) => [
      center[0] + axis[0] * x + front[0] * d,
      center[1] + y + ((end[1] - center[1]) * x) / length,
      center[2] + axis[2] * x + front[2] * d,
    ],
  };
}

function insetFrame(axis, offset) {
  return { ...axis, p: (x, y, d = 0) => axis.p(x + offset, y, d) };
}
const rectangle = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
function vertical(out, slot, frame, points, holes, depth, col) {
  const all = [...points, ...holes.flat()];
  let start = points.length;
  const indices = triangulate(
    all.flat(),
    holes.map((r) => {
      const index = start;
      start += r.length;
      return index;
    }),
  );
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => frame.p(...all[k], depth)),
      frame.front,
      col,
    );
}
function stack(out, slot, frame, x, a, b, back, front, col) {
  const [l, r] = x,
    corners = rectangle(l, a, r, b);
  face(
    out,
    slot,
    corners.map((p) => frame.p(...p, front)),
    frame.front,
    col,
  );
  face(
    out,
    slot,
    corners.map((p) => frame.p(...p, back)),
    frame.front.map((v) => -v),
    col,
  );
  const [left, right] = [frame.axis.map((v) => -v), frame.axis];
  for (const [u, n] of [
    [l, left],
    [r, right],
  ]) {
    face(
      out,
      slot,
      [frame.p(u, a, back), frame.p(u, a, front), frame.p(u, b, front), frame.p(u, b, back)],
      n,
      col,
    );
  }
  face(
    out,
    slot,
    [frame.p(l, b, back), frame.p(r, b, back), frame.p(r, b, front), frame.p(l, b, front)],
    up,
    col,
  );
}
function turned(out, slot, frame, x, z, profile, facets, col) {
  for (let i = 0; i < profile.length - 1; i++) {
    const [r, y] = profile[i],
      [R, Y] = profile[i + 1];
    for (let j = 0; j < facets; j++) {
      const a = (2 * Math.PI * j) / facets,
        b = (2 * Math.PI * (j + 1)) / facets,
        m = (a + b) * 0.5;
      const p = (angle, r, h) => frame.p(x + r * Math.cos(angle), h, z + r * Math.sin(angle));
      const n = frame.axis.map(
        (v, k) => v * (Y - y) * Math.cos(m) + frame.front[k] * (Y - y) * Math.sin(m),
      );
      n[1] = r - R;
      const points = [p(a, r, y), p(b, r, y), p(b, R, Y), p(a, R, Y)];
      face(out, slot, r === 0 ? points.slice(1) : R === 0 ? points.slice(0, 3) : points, n, col);
    }
  }
}

function balustrade(out, lod, frame) {
  const { length } = frame;
  if (lod === 0) {
    vertical(out, stone, frame, rectangle(0, 0.69, length, 0.86), [], 0.12, c.rail);
    vertical(out, limestone, frame, rectangle(0, 0.12, length, 0.69), [], 0.1, c.joint);
    return;
  }
  stack(out, stone, frame, [0, length], 0.72, 0.865, -0.11, 0.13, c.rail);
  stack(out, stone, frame, [0, length], -0.03, 0.13, -0.09, 0.11, c.coping);
  if (lod < 2) {
    vertical(out, limestone, frame, rectangle(0, 0.12, length, 0.73), [], 0.035, c.joint);
    return;
  }
  const n = Math.ceil(length / (lod === 3 ? 0.57 : 0.83));
  const small =
    lod === 3
      ? [
          [0.082, 0.112],
          [0.05, 0.25],
          [0.081, 0.39],
          [0.083, 0.48],
          [0.047, 0.61],
          [0.06, 0.74],
        ]
      : [
          [0.066, 0.114],
          [0.054, 0.35],
          [0.076, 0.5],
          [0.057, 0.745],
        ];
  for (let i = 0; i < n; i++)
    turned(out, stone, frame, ((i + 0.5) * length) / n, 0.01, small, lod === 3 ? 6 : 4, c.rail);
}

function arch(r, base, shoulder, rise, facets) {
  const curve = Array.from({ length: facets + 1 }, (_, i) => [
    r * Math.cos((Math.PI * i) / facets),
    shoulder + rise * Math.sin((Math.PI * i) / facets),
  ]);
  return [[-r, base], [r, base], ...curve];
}

function figure(out, lod, frame, style) {
  if (lod <= 1) {
    vertical(
      out,
      marble,
      frame,
      [
        [-0.2, 0.56],
        [0.2, 0.56],
        [0.21, 0.86],
        [0.145, 1.4],
        [0.07, 1.5],
        [0.085, 1.72],
        [-0.07, 1.72],
        [-0.077, 1.5],
        [-0.167, 1.29],
        [-0.15, 0.87],
      ],
      [],
      0.19,
      c.statuary,
    );
    return;
  }
  const yaw = (style % 3) - 1,
    step = lod === 3 ? 8 : 5;
  turned(
    out,
    marble,
    frame,
    0,
    0.035,
    [
      [0.125, 0.53],
      [0.21, 0.57],
      [0.2, 0.73],
      [0.175, 0.88],
      [0.141, 1.04],
      [0.197, 1.3],
      [0.151, 1.48],
      [0.081, 1.53],
    ],
    step,
    c.statuary,
  );
  turned(
    out,
    marble,
    frame,
    yaw * 0.033,
    0.035,
    [
      [0.077, 1.5],
      [0.109, 1.61],
      [0.116, 1.7],
      [0.078, 1.79],
      [0, 1.817],
    ],
    step,
    c.statuary,
  );
  if (lod < 2) return;
  const arm = style % 2 === 0 ? 0.18 : -0.18;
  turned(
    out,
    marble,
    frame,
    arm,
    0.069,
    [
      [0.042, 0.96],
      [0.065, 1.09],
      [0.07, 1.29],
      [0.052, 1.42],
    ],
    step,
    c.fold,
  );
  turned(
    out,
    marble,
    frame,
    -arm,
    0.07,
    [
      [0.053, 0.85],
      [0.066, 1.02],
      [0.04, 1.18],
    ],
    step,
    c.fold,
  );
}

function niche(out, lod, frame, style) {
  const r = 0.51,
    bottom = 0.55,
    spring = 1.56,
    top = 2.34;
  if (lod === 0) {
    vertical(
      out,
      sandstone,
      frame,
      [
        [-0.77, 0],
        [0.77, 0],
        [0.77, 2.44],
        [0.46, 2.72],
        [0, 2.92],
        [-0.46, 2.72],
        [-0.77, 2.44],
      ],
      [],
      0.25,
      c.niche,
    );
    vertical(out, sandstone, frame, arch(0.43, 0.53, 1.54, 0.38, 4), [], 0.27, c.inset);
    vertical(out, marble, frame, rectangle(-0.12, 0.57, 0.12, 1.61), [], 0.283, c.statuary);
    return;
  }
  stack(out, sandstone, frame, [-0.81, 0.81], 0.0, 0.34, -0.2, 0.36, c.pier);
  const outline = rectangle(-0.73, 0.33, 0.73, top);
  const facets = [4, 6, 10, 16][lod];
  const opening = arch(r, bottom, spring, 0.46, facets);
  vertical(out, sandstone, frame, outline, [opening], 0.27, c.niche);
  vertical(out, sandstone, frame, opening, [], 0.001, c.deep);
  for (const [i, a] of opening.entries()) {
    const b = opening[(i + 1) % opening.length];
    const n = frame.axis.map((v) => v * (-a[0] - b[0]));
    n[1] = 2.22 - a[1] - b[1];
    face(
      out,
      sandstone,
      [frame.p(...a, 0.001), frame.p(...b, 0.001), frame.p(...b, 0.271), frame.p(...a, 0.271)],
      n,
      c.inset,
    );
  }
  vertical(out, sandstone, frame, outline, [], -0.21, c.cap);
  for (const side of [-0.64, 0.64]) {
    stack(
      out,
      sandstone,
      frame,
      [side - 0.08, side + 0.08],
      0.35,
      2.32,
      -0.215,
      0.315,
      c.nicheLight,
    );
    if (lod > 1)
      stack(
        out,
        sandstone,
        frame,
        [side - 0.14, side + 0.14],
        2.2,
        2.36,
        -0.23,
        0.37,
        c.nicheLight,
      );
  }
  stack(out, sandstone, frame, [-0.84, 0.84], 2.29, 2.43, -0.24, 0.4, c.cap);
  const crown =
    style % 3 === 0
      ? [
          [-0.77, 2.43],
          [0.77, 2.43],
          [0, 2.91],
        ]
      : [
          [-0.77, 2.43],
          [0.77, 2.43],
          [0.53, 2.7],
          [0.27, 2.86],
          [0, 2.91],
          [-0.27, 2.86],
          [-0.53, 2.7],
        ];
  vertical(out, sandstone, frame, crown, [], 0.34, c.nicheLight);
  if (lod > 1) {
    vertical(out, sandstone, frame, crown, [], -0.19, c.cap);
    for (let i = 1; i < crown.length; i++) {
      const a = crown[i],
        b = crown[(i + 1) % crown.length];
      face(
        out,
        sandstone,
        [frame.p(...a, 0.35), frame.p(...b, 0.35), frame.p(...b, -0.2), frame.p(...a, -0.2)],
        up,
        c.cap,
      );
    }
  }
  figure(out, lod, frame, style);
}

function upperWall(out, lod, sections) {
  const frames = sections.slice(1).map((b, i) => bandFrame(sections[i], b));
  const length = frames.reduce((sum, frame) => sum + frame.length, 0);
  const niches = 12,
    spacing = (length - 5.85) / (niches - 1);
  let assigned = 0,
    start = 0;
  for (const frame of frames) {
    balustrade(out, lod, frame);
    const end = start + frame.length;
    while (assigned < niches && 2.75 + assigned * spacing <= end) {
      const u = 2.75 + assigned * spacing - start;
      const contained = Math.max(0.93, Math.min(frame.length - 0.93, u));
      niche(out, lod, insetFrame(frame, contained), assigned);
      assigned++;
    }
    start = end;
  }
}

function build(out, lod) {
  for (const wing of site.bands) {
    terraces(out, lod, wing);
    upperWall(out, lod, wing);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
