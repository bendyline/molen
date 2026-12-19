import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.93),
  stone: surface('trim', 'stone_limestone_raw', 0.9),
  plaster: surface('wall', 'plaster_lime', 0.97),
  brick: surface('wall', 'brick_longformat', 0.94),
  clay: surface('roof', 'tile_ceramic', 0.95),
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.72,
    metallic: 0,
    name: 'Shaded window glass',
  },
  wood: surface('door', 'wood_vertical', 0.87),
  iron: surface('trim', 'metal_bronze_cast', 0.86, 0.16),
};

const tone = palette({
  facade: 'dbcaab',
  carve: 'dbc9ae',
  shade: 'b9a68d',
  shadow: '76675a',
  plinth: 'aaa69d',
  arcade: 'd4ccbf',
  gallery: 'd0bda4',
  sill: 'ded5c5',
  render: 'd1bda1',
  renderedShadow: 'c7b197',
  brick: 'a07a63',
  clay: 'a97154',
  clayDark: '936249',
  wood: '5b3f2f',
  iron: '4a4b45',
  glass: '4a4943',
});
const [U, V] = plan.axis;
const origin = plan.frontFloor;
const F = plan.portal.face;
const COURT = plan.holes['352172749'];
const baseX = -25.78;
const endX = 21.68;
const facHeight = 18.18;
const tint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const point = (x, y, z) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const front = (z) => ({ normal: [0, 0, -1], p: (u, y, d = 0) => [u, y, z - d] });
const draw = (out, slot, points, normal, color) =>
  face(
    out,
    slot,
    points.map((p) => point(...p)),
    point(...normal),
    color,
  );
const stroke = (out, slot, a, b, width, color) =>
  beam(out, slot, point(...a), point(...b), width, width, color);

function panel(out, slot, f, a, b, lo, hi, depth, color) {
  if (b - a < 0.0006 || hi - lo < 0.0006) return;
  draw(
    out,
    slot,
    [f.p(a, lo, depth), f.p(b, lo, depth), f.p(b, hi, depth), f.p(a, hi, depth)],
    f.normal,
    color,
  );
}

function walledBand(out, slot, f, a, b, lo, hi, depth, back, color) {
  panel(out, slot, f, a, b, lo, hi, depth, color);
  const p = f.p;
  draw(out, slot, [p(a, hi, back), p(b, hi, back), p(b, hi, depth), p(a, hi, depth)], up, color);
  draw(
    out,
    slot,
    [p(a, lo, back), p(a, lo, depth), p(b, lo, depth), p(b, lo, back)],
    [0, -1, 0],
    color,
  );
  const along = p(b, hi).map((v, i) => v - p(a, hi)[i]);
  draw(
    out,
    slot,
    [p(a, lo, back), p(a, hi, back), p(a, hi, depth), p(a, lo, depth)],
    along.map((v) => -v),
    color,
  );
  draw(out, slot, [p(b, lo, back), p(b, hi, back), p(b, hi, depth), p(b, lo, depth)], along, color);
}

function post(out, slot, f, axis, base, head, r, d, color, count = 8) {
  const rings = [
    [base, r * 1.16],
    [base + 0.14, r * 1.16],
    [base + 0.19, r],
    [head - 0.13, r * 0.85],
    [head, r * 0.98],
  ];
  loft(
    out,
    slot,
    rings.map(([h, w]) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (-i * 2 * Math.PI) / count;
        return point(...f.p(axis + Math.sin(angle) * w, h, d + Math.cos(angle) * w));
      }),
    ),
    color,
    { cap: true },
  );
}

const round = (u, r, s, h, count) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const t = -1 + (2 * i) / count;
    return [u + r * t, s + h * Math.sqrt(Math.max(0, 1 - t * t))];
  });

function arch(out, slot, f, cx, r, base, spring, height, width, d, depth, count, color) {
  const inner = round(cx, r, spring, height, count);
  const outer = round(cx, r + width, spring, height + width, count);
  const p = f.p;
  const tangent = p(1, 0).map((v, i) => v - p(0, 0)[i]);
  for (let i = 0; i < count; i++) {
    const a = inner[i],
      b = inner[i + 1];
    draw(
      out,
      slot,
      [p(...a, d), p(...b, d), p(...outer[i + 1], d), p(...outer[i], d)],
      f.normal,
      i % 3 === 1 ? tint(color, tone.shade, 0.12) : color,
    );
    if (depth > 0) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      draw(
        out,
        slot,
        [p(...a, d), p(...b, d), p(...b, d - depth), p(...a, d - depth)],
        [dy * tangent[0], -dx, dy * tangent[2]],
        tint(color, tone.shadow, 0.2),
      );
    }
  }
  for (const side of [-1, 1]) {
    const a = cx + side * r,
      b = cx + side * (r + width);
    panel(out, slot, f, Math.min(a, b), Math.max(a, b), base, spring, d, color);
    if (depth > 0)
      draw(
        out,
        slot,
        [p(a, base, d), p(a, spring, d), p(a, spring, d - depth), p(a, base, d - depth)],
        tangent.map((v) => -v * side),
        tint(color, tone.shadow, 0.2),
      );
  }
}

function openSpan(out, slot, f, a, b, lo, hi, cx, r, base, spring, height, d, count, color) {
  panel(out, slot, f, a, cx - r, lo, hi, d, color);
  panel(out, slot, f, cx + r, b, lo, hi, d, color);
  panel(out, slot, f, cx - r, cx + r, lo, base, d, color);
  const path = round(cx, r, spring, height, count);
  for (const [[x, y], [u, v]] of pairs(path))
    draw(out, slot, [f.p(x, y, d), f.p(u, v, d), f.p(u, hi, d), f.p(x, hi, d)], f.normal, color);
}

function floorPolygon(out, slot, rings, altitude, color) {
  const vertices = rings.flat();
  const holes = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((sum, r) => sum + r.length, 0));
  const tri = earcut(vertices.flat(), holes);
  for (let i = 0; i < tri.length; i += 3) {
    const v = tri.slice(i, i + 3).map((index) => vertices[index]);
    const [[a, b], [c, d], [e, f]] = v;
    if (Math.abs((c - a) * (f - b) - (e - a) * (d - b)) < 0.000016) continue;
    draw(
      out,
      slot,
      v.map(([x, z]) => [x, altitude(x, z), z]),
      up,
      color,
    );
  }
}

const roofEdges = plan.roof.flatMap((section) =>
  section.rings.flatMap((ring, i) => {
    const sign = areaSign(ring) * (i === 0 ? 1 : -1);
    return sign ? pairs(closed(ring)).map(([a, b]) => ({ a, b, section, sign })) : [];
  }),
);
const roofY = ({ height: [base, u, v] }, [x, z]) => base + u * x + v * z;
const roofSpanTolerance = 0.0001;

// Clip a collinear roof edge against the edge of a wall or neighboring roof.
function sharedSpan(a, b, f, c, d) {
  const distance = ([x, z]) => (x - a[0]) * f.normal[0] + (z - a[1]) * f.normal[2];
  if (Math.abs(distance(c)) > roofSpanTolerance || Math.abs(distance(d)) > roofSpanTolerance)
    return null;
  const along = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / f.length;
  const [p, q] = [along(c), along(d)].sort((x, y) => x - y);
  const lo = Math.max(0, p),
    hi = Math.min(f.length, q);
  return hi - lo > roofSpanTolerance ? [lo, hi] : null;
}

function roofProfile(a, b, f) {
  return roofEdges.flatMap(({ a: c, b: d, section }) => {
    const overlap = sharedSpan(a, b, f, c, d);
    return overlap ? [{ overlap, section }] : [];
  });
}

function roofFaceHeight(f, u, section) {
  const [x, , z] = f.p(u, 0);
  return roofY(section, [x, z]);
}

function roof(out) {
  for (const [i, section] of plan.roof.entries()) {
    const [h, u, v] = section.height;
    floorPolygon(
      out,
      'clay',
      section.rings,
      (x, z) => h + u * x + v * z,
      tint(tone.clay, tone.clayDark, (i % 7) / 13),
    );
  }
  // At stepped junctions the lip of the higher roof needs a vertical wall down to the lower roof.
  for (const { a, b, sign, section } of roofEdges) {
    const f = edge(a, b, sign);
    for (const {
      overlap: [lo, hi],
      section: neighbor,
    } of roofProfile(a, b, f)) {
      if (neighbor === section) continue;
      const difference = (u) => roofFaceHeight(f, u, section) - roofFaceHeight(f, u, neighbor);
      const start = difference(lo),
        end = difference(hi);
      if (Math.max(start, end) <= 0.004) continue;
      const cross = start * end < 0 ? mix(lo, hi, start / (start - end)) : lo;
      const x = start < 0 ? cross : lo,
        z = end < 0 ? cross : hi;
      const ends = [f.p(x, roofFaceHeight(f, x, neighbor)), f.p(z, roofFaceHeight(f, z, neighbor))];
      if (end > 0.004) ends.push(f.p(z, roofFaceHeight(f, z, section)));
      if (start > 0.004) ends.push(f.p(x, roofFaceHeight(f, x, section)));
      draw(out, 'plaster', ends, f.normal, tone.renderedShadow);
    }
  }
}

function wallStrip(out, f, profile, x0, x1, lo, hi, slot, color, level, windows = true) {
  if (x1 - x0 < 0.006) return;
  const p = f.p;
  const floor = (x) => mix(lo, hi, (x - x0) / (x1 - x0));
  let top = Infinity;
  for (const {
    overlap: [a, b],
    section,
  } of profile) {
    const start = Math.max(x0, a),
      end = Math.min(x1, b);
    if (end - start < roofSpanTolerance) continue;
    const y0 = roofFaceHeight(f, start, section),
      y1 = roofFaceHeight(f, end, section);
    top = Math.min(top, y0, y1);
    draw(
      out,
      slot,
      [p(start, floor(start)), p(end, floor(end)), p(end, y1), p(start, y0)],
      f.normal,
      color,
    );
  }
  if (level === 0 || !windows || !Number.isFinite(top)) return;
  const rows = top > 10.0 ? [1.64, 5.03, 8.08] : [1.5, 4.87];
  for (const y of rows) {
    const n = Math.max(1, Math.floor((x1 - x0) / 3.8));
    for (let j = 0; j < n; j++) {
      const x = mix(x0, x1, (j + 0.5) / n),
        w = Math.min(0.58, (x1 - x0) * 0.18);
      panel(out, 'glass', f, x - w, x + w, y, y + 1.31, 0.016, tone.glass);
      if (level >= 2)
        walledBand(
          out,
          'stone',
          f,
          x - w - 0.095,
          x + w + 0.095,
          y - 0.11,
          y - 0.012,
          0.105,
          0,
          tone.sill,
        );
      if (level >= 3)
        panel(out, 'wood', f, x - 0.031, x + 0.031, y + 0.06, y + 1.24, 0.035, tone.wood);
    }
  }
}

function outerShell(out, level) {
  const sign = areaSign(plan.outer);
  for (const [i, [[a, b], samples]] of pairs(closed(plan.outer))
    .map((p, i) => [p, plan.outerGrade[i]])
    .entries()) {
    if (i === 4) continue;
    const f = edge(a, b, sign);
    const profile = roofProfile(a, b, f);
    const stop = i === 3 ? (a[0] - endX) / (a[0] - b[0]) : 1;
    const openSide = i === 7 || i === 8 || i === 16 || i === 17 || i === 18;
    const color = openSide ? tone.render : tint(tone.brick, tone.render, 0.32);
    const slot = openSide ? 'plaster' : 'brick';
    const stride = level === 0 ? 48 : level === 1 ? 12 : 7;
    for (let j = 0; j < samples.length - 1; j += stride) {
      const k = Math.min(j + stride, samples.length - 1);
      const start = j / (samples.length - 1);
      const end = Math.min(stop, k / (samples.length - 1));
      if (end <= start) break;
      const p = samples[j],
        q = samples[k];
      const t = (end - start) / (k / (samples.length - 1) - start);
      wallStrip(
        out,
        f,
        profile,
        f.length * start,
        f.length * end,
        p.ground - 0.22,
        mix(p.ground, q.ground, t) - 0.22,
        slot,
        color,
        level,
        !(i === 5 && level === 1),
      );
    }
  }
}

function shapedWindow(out, f, x, w, y, s, h, level, detail = false) {
  const p = f.p,
    cnt = [4, 5, 9, 13][level],
    shape = round(x, w, s, h, cnt);
  panel(out, 'glass', f, x - w, x + w, y, s, 0.068, tone.glass);
  for (const [a, b] of pairs(shape))
    draw(
      out,
      'glass',
      [p(x, s - 0.005, 0.067), p(...a, 0.067), p(...b, 0.067)],
      f.normal,
      tone.glass,
    );
  if (level >= 1)
    arch(out, 'stone', f, x, w, y, s, h, detail ? 0.16 : 0.103, 0.128, 0, cnt, tone.carve);
  if (level >= 2) {
    const bars = detail ? 5 : 1;
    for (let j = 0; j < bars; j++) {
      const v = x + w * (((j + 1) / (bars + 1)) * 2 - 1);
      panel(out, 'iron', f, v - 0.023, v + 0.023, y + 0.045, s + h * 0.27, 0.14, tone.iron);
    }
    walledBand(
      out,
      'stone',
      f,
      x - w - 0.14,
      x + w + 0.14,
      y - 0.115,
      y + 0.018,
      0.22,
      0,
      tone.sill,
    );
  }
}

function pediment(out, f, x, y, w, h, d, level) {
  draw(out, 'stone', [f.p(x - w, y, d), f.p(x + w, y, d), f.p(x, y + h, d)], f.normal, tone.carve);
  if (level >= 1)
    for (const sign of [-1, 1])
      stroke(
        out,
        'stone',
        f.p(x + sign * w, y + 0.04, d + 0.02),
        f.p(x, y + h + 0.11, d + 0.02),
        0.15,
        tone.sill,
      );
  if (level >= 2)
    walledBand(
      out,
      'stone',
      f,
      x - w - 0.14,
      x + w + 0.14,
      y - 0.14,
      y - 0.02,
      d + 0.075,
      0,
      tone.shade,
    );
}

function carvedArms(out, f, x, y, w, h, level) {
  const p = f.p,
    d = 0.343;
  const P = (a, b, depth = d) => p(x + w * a, y + h * b, depth);
  const shield = [
    [-0.31, 0.78],
    [0.31, 0.78],
    [0.29, 0.45],
    [0.18, 0.3],
    [0, 0.2],
    [-0.18, 0.3],
    [-0.29, 0.45],
  ];
  const tri = earcut(shield.flat());
  for (let j = 0; j < tri.length; j += 3)
    draw(
      out,
      'stone',
      tri.slice(j, j + 3).map((i) => P(...shield[i], d + 0.07)),
      f.normal,
      tone.carve,
    );
  for (const side of [-1, 1]) {
    draw(
      out,
      'stone',
      [P(side * 0.18, 0.68), P(side * 0.93, 0.92), P(side * 0.72, 0.43), P(side * 0.3, 0.46)],
      f.normal,
      tone.shade,
    );
    if (level < 2) continue;
    const n = level === 3 ? 13 : 7;
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1);
      const featherDepth = d + 0.015 + 0.002 * j;
      draw(
        out,
        'stone',
        [
          P(side * mix(0.25, 0.91, t), mix(0.67, 0.93, t), featherDepth),
          P(side * mix(0.34, 0.98, t), mix(0.65, 0.92, t), featherDepth),
          P(side * mix(0.28, 0.73, t), mix(0.3, 0.54, t), featherDepth),
          P(side * mix(0.27, 0.68, t), mix(0.33, 0.55, t), featherDepth),
        ],
        f.normal,
        tone.carve,
      );
    }
    stroke(out, 'stone', P(side * 0.07, 0.8), P(side * 0.23, 0.99), 0.13, tone.sill);
  }
  walledBand(
    out,
    'stone',
    f,
    x - w * 0.24,
    x + w * 0.24,
    y + h * 0.84,
    y + h * 0.92,
    d + 0.012,
    0.29,
    tone.sill,
  );
  if (level >= 2) {
    for (const sign of [-1, 1]) {
      const a = x + sign * w * 0.87;
      stroke(
        out,
        'stone',
        p(a - w * 0.08, y + h * 0.22, d),
        p(a + w * 0.08, y + h * 0.78, d),
        0.091,
        tone.sill,
      );
      stroke(
        out,
        'stone',
        p(a + w * 0.08, y + h * 0.22, d),
        p(a - w * 0.08, y + h * 0.78, d),
        0.091,
        tone.sill,
      );
    }
  }
}

function facade(out, level) {
  const f = front(F),
    r = 2.08;
  const gap = 0.025;
  const doorY = -0.079;
  openSpan(
    out,
    'ashlar',
    f,
    baseX,
    endX,
    -0.61,
    facHeight,
    0,
    r,
    doorY,
    3.06,
    1.62,
    0,
    [5, 7, 12, 19][level],
    tone.facade,
  );
  draw(
    out,
    'ashlar',
    [
      [baseX, 12.5, F + 0.44],
      [endX, 12.5, F + 0.44],
      [endX, facHeight, F + 0.44],
      [baseX, facHeight, F + 0.44],
    ],
    [0, 0, 1],
    tone.facade,
  );
  draw(
    out,
    'stone',
    [
      [baseX, facHeight, F],
      [endX, facHeight, F],
      [endX, facHeight, F + 0.44],
      [baseX, facHeight, F + 0.44],
    ],
    up,
    tone.carve,
  );
  for (const [x, normal] of [
    [baseX, [-1, 0, 0]],
    [endX, [1, 0, 0]],
  ])
    draw(
      out,
      'ashlar',
      [
        [x, 9.3, F],
        [x, 9.3, F + 0.44],
        [x, facHeight, F + 0.44],
        [x, facHeight, F],
      ],
      normal,
      tone.facade,
    );
  arch(
    out,
    'stone',
    f,
    0,
    r,
    doorY,
    3.06,
    1.62,
    level >= 1 ? 0.49 : 0.29,
    0.26,
    level >= 1 ? 0.84 : 0,
    [5, 7, 12, 19][level],
    tone.carve,
  );
  for (const [a, b] of [
    [baseX, -r - 0.51],
    [r + 0.51, endX],
  ])
    walledBand(out, 'stone', f, a, b, -0.58, 1.03, 0.14, -0.045, tone.plinth);
  // The gateway remains open to the main court. The threshold follows the stock incline.
  const portalPath = [
    [-2.5, plan.portal.landing + 0.055],
    [11.89, plan.portal.courtyard + 0.055],
  ];
  const passage = portalPath.map(([z, y]) => [
    [r - 0.15, y, z],
    [-r + 0.15, y, z],
  ]);
  draw(out, 'stone', [...passage[0], passage[1][1], passage[1][0]], up, tone.plinth);
  for (const side of [-1, 1]) {
    const a = [side * r, portalPath[0][1] - 0.18, F],
      b = [side * r, portalPath[1][1] - 0.18, 11.89];
    draw(
      out,
      'plaster',
      [a, b, [b[0], 4.36, b[2]], [a[0], 4.36, a[2]]],
      [-side, 0, 0],
      tone.renderedShadow,
    );
    const x = side * (r - 0.255);
    panel(out, 'wood', f, x - 0.22, x + 0.22, doorY + 0.19, 3.02, 0.074, tone.wood);
  }
  draw(
    out,
    'stone',
    [
      [r, 4.37, F],
      [-r, 4.37, F],
      [-r, 4.37, 11.89],
      [r, 4.37, 11.89],
    ],
    [0, -1, 0],
    tone.shadow,
  );
  for (const y of [1.05, 6.45, 12.36, 17.98]) {
    for (const [a, b] of y > 1.1
      ? [[baseX, endX]]
      : [
          [baseX, -r - 0.52],
          [r + 0.52, endX],
        ]) {
      walledBand(out, 'stone', f, a, b, y - 0.06, y + 0.15, 0.31, -gap, tone.carve);
      if (level >= 1) walledBand(out, 'stone', f, a, b, y + 0.15, y + 0.29, 0.4, 0, tone.sill);
    }
  }
  if (level >= 1) {
    for (const x of [-23.73, -5.23, 5.23, 19.75]) {
      for (const [lo, hi] of [
        [1.18, 6.38],
        [6.75, 12.22],
        [12.74, 17.91],
      ]) {
        for (const d of [-0.37, 0.37]) {
          const p = x + d;
          walledBand(out, 'stone', f, p - 0.17, p + 0.17, lo, hi, 0.269, 0, tone.carve);
          if (level >= 2) {
            for (const y of [lo, hi - 0.26])
              walledBand(out, 'stone', f, p - 0.29, p + 0.29, y, y + 0.24, 0.37, 0.017, tone.sill);
            for (const k of [-0.08, 0, 0.08])
              panel(
                out,
                'stone',
                f,
                p + k - 0.012,
                p + k + 0.012,
                lo + 0.34,
                hi - 0.32,
                0.28,
                tone.shade,
              );
          }
        }
      }
    }
  }
  for (const x of [-15.02, 13.79]) {
    shapedWindow(out, f, x, 0.89, 2.75, 4.3, 0.07, level, true);
    if (level >= 1) pediment(out, f, x, 4.86, 1.33, 0.71, 0.27, level);
  }
  for (const x of [-14.95, 0, 13.78]) {
    shapedWindow(out, f, x, 1.03, 7.39, 9.94, 0.71, level, true);
    if (level >= 1) {
      pediment(out, f, x, 11.16, 1.77, 0.66, 0.26, level);
      if (level >= 2)
        for (const side of [-1, 1])
          post(out, 'stone', f, x + side * 1.51, 7.19, 10.92, 0.163, 0.233, tone.carve, 8);
    }
    if (level >= 2) {
      for (const side of [-1, 1]) {
        const s = side;
        draw(
          out,
          'stone',
          [
            f.p(x + s * 1.36, 7.28, 0.32),
            f.p(x + s * 2.45, 6.89, 0.32),
            f.p(x + s * 1.93, 7.88, 0.31),
            f.p(x + s * 1.53, 8.51, 0.3),
          ],
          f.normal,
          tone.carve,
        );
      }
    }
  }
  for (const x of [-20.61, -17.93, -15.24, -12.55, -9.86, 8.34, 10.99, 13.64, 16.29, 18.94])
    shapedWindow(out, f, x, 0.88, 13.75, 15.83, 0.74, level, false);
  carvedArms(out, f, 0, 13.1, 4.33, 4.31, level);
  pediment(out, f, 0, 18.22, 5.61, 1.86, 0.29, level);
  if (level >= 2) carvedArms(out, f, 0, 18.34, 2.36, 1.34, level);
  const parapet = [
    [baseX + 0.18, -5.7],
    [5.7, endX - 0.13],
  ];
  for (const [a, b] of parapet) {
    walledBand(out, 'stone', f, a, b, 18.29, 18.58, 0.21, -0.17, tone.carve);
    const count = [3, 7, 19, 29][level];
    for (let j = 0; j < count; j++) {
      const x = mix(a, b, (j + 0.34) / count);
      if (level >= 2)
        walledBand(out, 'stone', f, x - 0.063, x + 0.063, 18.56, 19.24, 0.112, -0.125, tone.carve);
      if (level === 0) panel(out, 'stone', f, x - 0.12, x + 0.12, 18.46, 19.91, 0.025, tone.sill);
      else if (j % (level === 3 ? 5 : level === 2 ? 3 : 2) === 0)
        post(
          out,
          'stone',
          f,
          x,
          18.46,
          19.91 + (j === 0 || j === count - 1 ? 0.27 : 0),
          0.144,
          0.021,
          tone.sill,
          level >= 3 ? 8 : 4,
        );
    }
    walledBand(out, 'stone', f, a, b, 19.22, 19.37, 0.19, -0.19, tone.sill);
  }
  if (level >= 1) {
    const f0 = f.p(0, 20.17, 0.135);
    const f1 = f.p(0, 21.01, 0.135);
    stroke(out, 'iron', f0, f1, 0.051, tone.iron);
    stroke(out, 'iron', f.p(-0.22, 20.73, 0.135), f.p(0.22, 20.73, 0.135), 0.041, tone.iron);
  }
}

function mainCourt(out, level) {
  const sign = -areaSign(COURT);
  const edges = pairs(closed(COURT));
  const frames = edges.map(([a, b]) => edge(a, b, sign));
  const depth = 2.45;
  const backing = COURT.map(([x, z], i) => {
    const previous = frames[(i + frames.length - 1) % frames.length].normal;
    const current = frames[i].normal;
    const scale = depth / (1 + previous[0] * current[0] + previous[2] * current[2]);
    return [x - (previous[0] + current[0]) * scale, z - (previous[2] + current[2]) * scale];
  });
  const floor = origin - 0.015;
  const h = 4.13;
  const top = floor + 3 * h;
  for (const [side, [a, b]] of edges.entries()) {
    const f = frames[side];
    const northSide = side === 3;
    const bays = side % 2 === 0 ? 8 : northSide ? 7 : 6;
    const step = f.length / bays;
    const profile = roofProfile(a, b, f);
    for (const {
      overlap: [lo, hi],
      section,
    } of profile) {
      const y0 = roofFaceHeight(f, lo, section),
        y1 = roofFaceHeight(f, hi, section);
      draw(
        out,
        'stone',
        [
          f.p(lo, Math.min(top - 0.05, y0)),
          f.p(hi, Math.min(top - 0.05, y1)),
          f.p(hi, Math.max(top + 0.077, y1)),
          f.p(lo, Math.max(top + 0.077, y0)),
        ],
        f.normal,
        tone.arcade,
      );
    }
    if (level === 0) {
      panel(out, 'stone', f, 0, f.length, -0.37, top, 0, tone.arcade);
      continue;
    }
    const n = [4, 3, 7, 14][level];
    const [ax, az] = backing[side],
      [bx, bz] = backing[(side + 1) % backing.length];
    const backU = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / f.length;
    for (const y of [floor, floor + h, floor + h * 2]) {
      const lo =
        y === floor
          ? Math.min(...plan.innerGrade['352172749'][side].map((r) => r.ground)) - 0.16
          : y - 0.12;
      const soffit = y + h - 0.043;
      draw(
        out,
        'plaster',
        [f.p(0, soffit), f.p(f.length, soffit), [bx, soffit, bz], [ax, soffit, az]],
        [0, -1, 0],
        tone.renderedShadow,
      );
      if (northSide && y === floor) {
        const center = f.length / 2;
        panel(out, 'plaster', f, backU([ax, az]), center - 1.94, lo, y + h, -depth, tone.render);
        panel(out, 'plaster', f, center + 1.94, backU([bx, bz]), lo, y + h, -depth, tone.render);
      } else
        panel(out, 'plaster', f, backU([ax, az]), backU([bx, bz]), lo, y + h, -depth, tone.render);
      if (y === floor) {
        const grade = northSide ? plan.portal.courtyard + 0.018 : y + 0.026;
        draw(
          out,
          'stone',
          [f.p(0, grade), f.p(f.length, grade), [bx, grade, bz], [ax, grade, az]],
          up,
          tone.plinth,
        );
      }
      for (let j = 0; j < bays; j++) {
        const u = j * step;
        const cx = u + step * 0.5;
        const radius = step * 0.348;
        const portal = northSide && y === floor && j === Math.floor(bays / 2);
        openSpan(
          out,
          'stone',
          f,
          u,
          u + step,
          lo,
          y + h,
          cx,
          radius,
          portal ? plan.portal.courtyard + 0.018 : y + 0.026,
          y + 2.46,
          0.89,
          0,
          n,
          tone.arcade,
        );
        if (level >= 2)
          arch(
            out,
            'stone',
            f,
            cx,
            radius,
            y + 0.028,
            y + 2.46,
            0.89,
            0.141,
            0.075,
            0.48,
            n,
            tone.sill,
          );
        if (level >= 2) {
          if (level === 3)
            post(out, 'stone', f, u + 0.11, y + 0.05, y + 3.72, 0.15, 0.104, tone.arcade, 8);
          else
            walledBand(
              out,
              'stone',
              f,
              u - 0.019,
              u + 0.25,
              y + 0.05,
              y + 3.72,
              0.21,
              -0.035,
              tone.arcade,
            );
          if (y === floor)
            walledBand(
              out,
              'stone',
              f,
              u - 0.074,
              u + 0.268,
              y - 0.03,
              y + 0.36,
              0.31,
              0,
              tone.plinth,
            );
        }
        if (y !== floor) {
          const offset = 0.14;
          panel(
            out,
            'iron',
            f,
            cx - radius + 0.025,
            cx + radius - 0.025,
            y + 0.87,
            y + 0.924,
            offset,
            tone.iron,
          );
          const count = level === 3 ? 12 : level === 2 ? 4 : 0;
          for (let i = 0; i < count; i++) {
            const x = mix(cx - radius + 0.026, cx + radius - 0.026, (i + 0.5) / count);
            panel(out, 'iron', f, x - 0.015, x + 0.015, y + 0.05, y + 0.88, offset, tone.iron);
          }
        }
        if (level >= 2 && !portal && j % 2 === 0)
          panel(
            out,
            'wood',
            f,
            cx - 0.47,
            cx + 0.47,
            y + 0.089,
            y + 2.45,
            -depth + 0.028,
            tone.wood,
          );
      }
      if (y !== floor)
        walledBand(out, 'stone', f, 0, f.length, y - 0.107, y + 0.024, 0.19, -2.48, tone.sill);
      if (level >= 3) {
        for (let j = 0; j < bays * 6; j++) {
          const u = ((j + 0.41) * f.length) / (bays * 6);
          stroke(
            out,
            'wood',
            f.p(u, soffit - 0.06, -0.25),
            f.p(u, soffit - 0.06, -2.4),
            0.077,
            tone.wood,
          );
        }
      }
    }
    walledBand(out, 'stone', f, 0, f.length, top - 0.21, top + 0.092, 0.27, -0.045, tone.sill);
  }
}

function secondaryCourts(out, level) {
  for (const [id, ring] of Object.entries(plan.holes)) {
    if (id === '352172749') continue;
    const sign = -areaSign(ring);
    for (const [i, [a, b]] of pairs(closed(ring)).entries()) {
      const f = edge(a, b, sign),
        samples = plan.innerGrade[id][i];
      wallStrip(
        out,
        f,
        roofProfile(a, b, f),
        0,
        f.length,
        samples[0].ground - 0.2,
        samples.at(-1).ground - 0.2,
        'plaster',
        tone.render,
        level,
        id !== '441958583',
      );
    }
  }
}

function build(out, level) {
  outerShell(out, level);
  roof(out);
  mainCourt(out, level);
  secondaryCourts(out, level);
  facade(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
