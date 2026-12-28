import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { center, entry, footing, outline } from './plan.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  seam: { slot: 'trim', graph: 'metal_standing_seam', roughness: 0.82 },
  concrete: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  aluminum: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  window: { slot: 'window', graph: 'window_grid', roughness: 0.63 },
  frame: { slot: 'trim', graph: 'metal_copper', roughness: 0.85 },
};
const metal = rgb('d6dddf');
// The dark center is about three 10 m pixels across in the Sentinel scenes.
const capColor = rgb('72818a');
const cool = rgb('c6d0d3');
const pale = rgb('d1d7d8');
const side = rgb('c7ccca');
const foundation = rgb('a0a2a3');
const glazing = rgb('597183');
const entryGlass = rgb('6a8590');
const trim = rgb('556166');
const eave = 11.6;
const rise = 10.8;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const [cx, cz] = center;
function perimeter(splits) {
  const points = [];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    // The published plan is a circle; the arc between two mapped corners keeps their radii.
    const [ra, rb] = [a, b].map(([x, z]) => Math.hypot(x - cx, z - cz));
    const from = Math.atan2(a[1] - cz, a[0] - cx);
    let turn = Math.atan2(b[1] - cz, b[0] - cx) - from;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    for (let j = 0; j < splits; j++) {
      const [r, t] = [lerp(ra, rb, j / splits), from + (turn * j) / splits];
      points.push(j === 0 ? a : [cx + r * Math.cos(t), cz + r * Math.sin(t)]);
    }
  }
  let distance = 0;
  return points.map((a, i) => {
    const b = points[(i + 1) % points.length];
    const next = distance + Math.hypot(b[0] - a[0], b[1] - a[1]);
    const result = { a, b, u0: distance, u1: next, index: i };
    distance = next;
    return result;
  });
}
function point([x, z], r, y) {
  return [cx + r * (x - cx), y, cz + r * (z - cz)];
}
function face(out, slot, points, normal, uv, tint) {
  out.addQuad(slot, 'metric:uv', points, normal, uv, tint);
}
function band(out, slot, segments, r0, y0, r1, y1, color) {
  for (const { a, b, u0, u1 } of segments) {
    const p = [point(a, r0, y0), point(b, r0, y0), point(b, r1, y1), point(a, r1, y1)];
    const outward = [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz];
    let n = normalFor(p[0], p[1], p[2]);
    if (n[0] * outward[0] + n[2] * outward[2] < 0) n = n.map((v) => -v);
    face(
      out,
      slot,
      p,
      n,
      [
        [u0, y0],
        [u1, y0],
        [u1, y1],
        [u0, y1],
      ],
      color,
    );
  }
}
function roof(out, segments, tier, splits) {
  const count = [4, 7, 10, 13][tier];
  const profiles = Array.from({ length: count }, (_, i) => {
    // Put a ring exactly at a quarter radius in every detail level.
    const cut = Math.max(1,Math.round(count*.84));
    const edge = Math.acos(.25);
    const a = i<=cut ? edge*i/cut : lerp(edge,Math.PI/2,(i-cut)/(count-cut));
    return { r: Math.cos(a), y: eave + rise * Math.sin(a), pitch: a };
  });
  for (const edge of segments) {
    const { a, b, u0, u1, index } = edge;
    const color = Math.floor(index / splits) % 3 === 1 ? cool : metal;
    for (let i = 1; i < profiles.length; i++) {
      const p = profiles[i - 1],
        q = profiles[i];
      const shape = [
        point(a, p.r, p.y),
        point(b, p.r, p.y),
        point(b, q.r, q.y),
        point(a, q.r, q.y),
      ];
      let n = normalFor(shape[0], shape[1], shape[2]);
      if (n[1] < 0) n = n.map((v) => -v);
      const v0 = 54 * p.pitch,
        v1 = 54 * q.pitch;
      face(
        out,
        'roof',
        shape,
        n,
        [
          [u0 * p.r, v0],
          [u1 * p.r, v0],
          [u1 * q.r, v1],
          [u0 * q.r, v1],
        ],
        p.r<.251 ? capColor : color,
      );
      if (tier >= 2 && index % splits === 0 && q.r > 0.21) {
        const tip = point(mix(a, b, 0.28 / splits), p.r, p.y + 0.043);
        const next = point(mix(a, b, 0.28 / splits), q.r, q.y + 0.043);
        quad(
          out,
          'seam',
          [point(a, p.r, p.y + 0.043), tip, next, point(a, q.r, q.y + 0.043)],
          n,
          pale,
        );
      }
    }
    const last = profiles.at(-1);
    let cap = [point(a, last.r, last.y), point(b, last.r, last.y), [cx, eave + rise, cz]];
    const n = normalFor(...cap);
    if (n[1] < 0) cap = [cap[0], cap[2], cap[1]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      cap,
      normalFor(...cap),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      capColor,
    );
  }
}
function corridor(out, segments, tier) {
  band(out, 'concrete', segments, 0.88, footing, 0.88, 0.2, foundation);
  band(out, 'concrete', segments, 0.88, 0.2, 0.87, entry.deck, side);
  band(out, 'window', segments, 0.87, entry.deck, 0.87, 8.42, glazing);
  band(out, 'aluminum', segments, 0.87, 8.42, 0.899, 9.29, side);
  band(out, 'aluminum', segments, 0.899, 9.29, 0.995, 10.63, pale);
  band(out, 'seam', segments, 0.995, 10.63, 1, eave, metal);
  if (tier > 0) {
    band(out, 'frame', segments, 0.871, 4.55, 0.871, 4.75, trim);
    band(out, 'seam', segments, 0.998, 10.96, 1.0004, 11.18, pale);
  }
  if (tier > 1) {
    for (const { a, b, index } of segments) {
      if (index % 3 !== 0) continue;
      const q = mix(a, b, 0.145);
      const points = [
        point(a, 0.874, entry.deck),
        point(q, 0.874, entry.deck),
        point(q, 0.874, 8.42),
        point(a, 0.874, 8.42),
      ];
      const away = [(a[0] + q[0]) / 2 - cx, (a[1] + q[1]) / 2 - cz];
      const length = Math.hypot(...away);
      quad(out, 'frame', points, [away[0] / length, 0, away[1] / length], trim);
    }
  }
}
function west(out, tier) {
  const { x0, x1, foot, first, upper, seam, toe, deck, steps } = entry;
  const board = (from, to, y0, y1) => {
    quad(
      out,
      'concrete',
      [
        [x0, y0, from],
        [x0, y1, to],
        [x1, y1, to],
        [x1, y0, from],
      ],
      [0, 1, 0],
      side,
    );
    for (const [x, sign] of [
      [x0, -1],
      [x1, 1],
    ])
      quad(
        out,
        'concrete',
        [
          [x, footing, from],
          [x, footing, to],
          [x, y1, to],
          [x, y0, from],
        ],
        [sign, 0, 0],
        foundation,
      );
  };
  board(foot, first, toe, toe + 0.048);
  quad(out, 'concrete', [[x0, footing, foot], [x1, footing, foot], [x1, toe, foot], [x0, toe, foot]], [0, 0, 1], foundation);
  const count = tier === 0 ? 3 : steps;
  for (let i = 0; i < count; i++) {
    const start = lerp(first, upper, i / count),
      end = lerp(first, upper, (i + 1) / count);
    const low = lerp(toe + 0.048, deck, i / count),
      high = lerp(toe + 0.048, deck, (i + 1) / count);
    quad(
      out,
      'concrete',
      [
        [x0, low, start],
        [x1, low, start],
        [x1, high, start],
        [x0, high, start],
      ],
      [0, 0, 1],
      foundation,
    );
    board(start, end, high, high);
  }
  board(upper, seam, deck, deck);

  // The recessed glazed west portal sits beneath the eave and ties into the drawn stair.
  const width = [-8.55, 9.18];
  const front = 47.82;
  quad(
    out,
    'window',
    [
      [width[0], deck, front],
      [width[1], deck, front],
      [width[1], 5.22, front],
      [width[0], 5.22, front],
    ],
    [0, 0, 1],
    entryGlass,
  );
  box(
    out,
    'aluminum',
    [width[0] - 0.65, 5.23, front - 1.52],
    [width[1] + 0.65, 5.76, front + 3.21],
    pale,
  );
  for (const x of width) {
    box(out, 'aluminum', [x - 0.21, deck, front - 0.48], [x + 0.21, 5.24, front + 0.23], side);
  }
  if (tier > 0) {
    for (let i = 1; i < 8; i++) {
      const x = lerp(width[0], width[1], i / 8);
      box(out, 'frame', [x - 0.045, deck, front], [x + 0.045, 5.23, front + 0.08], trim);
    }
  }
}
function build(out, tier) {
  const splits = [1, 2, 4, 6][tier];
  const segments = perimeter(splits);
  corridor(out, segments, tier);
  roof(out, segments, tier, splits);
  west(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
