/** Sheikh Jaber Causeway geometry from the paired Main and Doha link alignments. */
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url)));
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.89 },
  pavement: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.15 },
};
const palette = {
  concrete: 'c4beb1',
  side: 'b6b1a4',
  soffit: 'a39f96',
  pier: 'c1bdb1',
  cap: 'b9b4aa',
  foot: 'a49d8d',
  asphalt: '414b50',
  white: 'edece4',
  charcoal: '494c50',
  steel: 'b69b89',
  steelBottom: '9e8577',
  rails: 'b4b9bb',
  lamp: 'b9baba',
  light: 'eee7d2',
  bearing: '555958',
  yellow: 'eeb62f',
  mast: 'e1e2dd',
  joint: '636765',
};
const color = Object.fromEntries(
  Object.entries(palette).map(([k, value]) => [
    k,
    value.match(/../g).map((hex) => {
      const n = parseInt(hex, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    }),
  ]),
);
const details = { skyline: 0, district: 1, street: 2, closeup: 3, master: 4 },
  UP = [0, 1, 0],
  DOWN = [0, -1, 0];
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
const average = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const negate = (v) => v.map((x) => -x);

function tri(out, slot, tint, points, normal) {
  let n = normalFor(...points);
  if (Math.hypot(...n) < 0.9) return;
  if (dot(n, normal) < 0) {
    points = points.toReversed();
    n = negate(n);
  }
  out.addTriangle(slot, '', points, n, undefined, color[tint]);
}
function face(out, slot, tint, [a, b, c, d], normal) {
  tri(out, slot, tint, [a, b, c], normal);
  tri(out, slot, tint, [a, c, d], normal);
}
function at(lane, station) {
  const { centerline: rows } = lane;
  if (station <= rows[0][0]) return rows[0];
  if (station >= rows.at(-1)[0]) return rows.at(-1);
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (rows[mid][0] < station) lo = mid;
    else hi = mid;
  }
  const a = rows[lo],
    b = rows[hi],
    t = (station - a[0]) / (b[0] - a[0]),
    value = a.map((x, i) => mix(x, b[i], t));
  const length = Math.hypot(value[4], value[5]);
  value[4] /= length;
  value[5] /= length;
  return value;
}
function point(row, offset, lift = 0, along = 0) {
  const [, x, z, y, dx, dz] = row;
  return [x - dz * offset + dx * along, y + lift, z + dx * offset + dz * along];
}
const lateral = (row, sign = 1) => [-row[5] * sign, 0, row[4] * sign];
function reduceRows(rows, tolerance) {
  const keep = new Set([0, rows.length - 1]);
  const groups = [[0, rows.length - 1]];
  while (groups.length) {
    const [lo, hi] = groups.pop();
    const a = rows[lo],
      b = rows[hi];
    let worst = tolerance,
      idx = -1;
    for (let i = lo + 1; i < hi; i++) {
      const p = rows[i],
        t = (p[0] - a[0]) / (b[0] - a[0]);
      const error = Math.hypot(
        p[1] - mix(a[1], b[1], t),
        p[2] - mix(a[2], b[2], t),
        p[3] - mix(a[3], b[3], t),
      );
      if (error > worst) {
        idx = i;
        worst = error;
      }
    }
    if (idx >= 0) {
      keep.add(idx);
      groups.push([lo, idx], [idx, hi]);
    }
  }
  return rows.filter((_, i) => keep.has(i));
}
const girderJoints = (lane) =>
  [
    lane.from,
    ...[...lane.steel.flat(), ...(lane.girder ?? []).map(([s]) => s)].filter(
      (s) => s > lane.from + 0.01 && s < lane.to - 0.01,
    ),
    lane.to,
  ].sort((a, b) => a - b);
/** The lane on the rows that the deck keeps at this level. Lines, parapets, poles and piers use the same rows. */
function onDeckRows(lane, d) {
  const breaks = girderJoints(lane);
  const rows = [];
  for (let k = 1; k < breaks.length; k++) {
    const from = breaks[k - 1],
      to = breaks[k];
    if (to - from < 0.01) continue;
    const part = reduceRows(
      [
        at(lane, from),
        ...lane.centerline.filter((p) => p[0] > from + 0.01 && p[0] < to - 0.01),
        at(lane, to),
      ],
      [1.6, 0.48, 0.23, 0.11, 0.045][d],
    );
    rows.push(...(rows.length ? part.slice(1) : part));
  }
  const reduced = { ...lane, centerline: rows };
  reduced.piers = lane.piers.map(([s, x, z, , ...rest]) => [s, x, z, at(reduced, s)[3], ...rest]);
  return reduced;
}
/** Rows between two stations, with a row at both of them. */
const span = (lane, from, to) => [
  at(lane, from),
  ...lane.centerline.filter((p) => p[0] > from + 0.01 && p[0] < to - 0.01),
  at(lane, to),
];
function sweepFace(out, slot, tint, a, b, offset0, lift0, offset1, lift1, n) {
  face(
    out,
    slot,
    tint,
    [
      point(a, offset0, lift0),
      point(b, offset0, lift0),
      point(b, offset1, lift1),
      point(a, offset1, lift1),
    ],
    n,
  );
}
function parapet(out, lane, d) {
  const w = lane.halfWidth;
  for (const sign of [-1, 1]) {
    const openings = lane.barrierOpenings?.filter((opening) => opening[0] === sign) ?? [];
    const blocked = (station) => openings.some(([, from, to]) => station > from && station < to);
    const rows = [
      ...lane.centerline,
      ...openings.flatMap(([, a, b]) => [at(lane, a), at(lane, b)]),
    ]
      .sort((a, b) => a[0] - b[0])
      .filter((row, i, all) => i === 0 || row[0] - all[i - 1][0] > 0.01);
    const closed = (i) => i > 0 && i < rows.length && !blocked(average(rows[i - 1], rows[i])[0]);
    const inside = (w - 0.37) * sign,
      outside = (w - 0.06) * sign,
      rail = [(w - 0.251) * sign, (w - 0.149) * sign];
    // Cross face of the wall and of the rail, where a run begins or stops.
    const close = (row, along) => {
      const n = [row[4] * along, 0, row[5] * along];
      if (d === 0) {
        tri(
          out,
          'concrete',
          'side',
          [point(row, inside, 0), point(row, outside, 0), point(row, outside, 0.69)],
          n,
        );
        return;
      }
      const across = (slot, tint, [a, b], low, high) =>
        face(
          out,
          slot,
          tint,
          [point(row, a, low), point(row, b, low), point(row, b, high), point(row, a, high)],
          n,
        );
      across('concrete', 'side', [inside, outside], 0, 0.69);
      if (d >= 2) across('steel', 'rails', rail, 0.88, 0.96);
    };
    for (let i = 1; i < rows.length; i++) {
      if (!closed(i)) continue;
      const a = rows[i - 1],
        b = rows[i],
        n = lateral(average(a, b), sign);
      sweepFace(out, 'concrete', 'concrete', a, b, outside, 0.0, outside, 0.69, n);
      // Far away the wall is a wedge: its outer face and one slope back to the road.
      if (d === 0) sweepFace(out, 'concrete', 'concrete', a, b, inside, 0.0, outside, 0.69, UP);
      else {
        sweepFace(out, 'concrete', 'side', a, b, inside, 0.0, inside, 0.69, negate(n));
        sweepFace(out, 'concrete', 'concrete', a, b, inside, 0.69, outside, 0.69, UP);
      }
      if (d >= 2) {
        sweepFace(out, 'steel', 'rails', a, b, rail[0], 0.96, rail[1], 0.96, UP);
        sweepFace(out, 'steel', 'rails', a, b, rail[0], 0.88, rail[0], 0.96, negate(n));
        sweepFace(out, 'steel', 'rails', a, b, rail[1], 0.88, rail[1], 0.96, n);
        if (d >= 3) sweepFace(out, 'steel', 'rails', a, b, rail[0], 0.88, rail[1], 0.88, DOWN);
      }
      if (!closed(i - 1)) close(a, -1);
      if (!closed(i + 1)) close(b, 1);
    }
    if (d >= 2) {
      const spacing = d === 2 ? 25 : d === 3 ? 9 : 6.8;
      // A post needs the whole of its foot on the wall.
      const free = (s) => openings.some(([, a, b]) => s > a - 0.1 && s < b + 0.1);
      for (let s = Math.ceil(lane.from / spacing) * spacing; s < lane.to - 0.25; s += spacing) {
        if (free(s)) continue;
        const row = at(lane, s),
          offset = (w - 0.2) * sign;
        beam(
          out,
          'steel',
          point(row, offset, 0.66),
          point(row, offset, 0.93),
          0.086,
          0.094,
          color.rails,
        );
      }
    }
  }
}
/** Offsets of the painted lines: the dashed ones between the lanes and the two edge lines. */
const dashOffsets = (w) => (w < 5 ? [0] : [-2.36, 1.16]);
const edgeOffsets = (w) => [-w + 0.61, w - 0.73];
function marking(out, lane, d) {
  const w = lane.halfWidth;
  const segments = d === 2 ? 22 : d === 3 ? 12 : 10,
    length = d === 2 ? 6 : 3.7;
  for (const x of dashOffsets(w)) {
    for (let s = Math.ceil(lane.from / segments) * segments; s < lane.to; s += segments) {
      const end = Math.min(s + length, lane.to);
      if (end - s <= 0.03) continue;
      const dash = span(lane, s, end);
      for (let i = 1; i < dash.length; i++)
        sweepFace(
          out,
          'pavement',
          'white',
          dash[i - 1],
          dash[i],
          x - 0.07,
          0.016,
          x + 0.07,
          0.016,
          UP,
        );
    }
  }
  const rows = lane.centerline;
  for (const x of edgeOffsets(w))
    for (let i = 1; i < rows.length; i++) {
      sweepFace(
        out,
        'pavement',
        'white',
        rows[i - 1],
        rows[i],
        x - 0.066,
        0.016,
        x + 0.066,
        0.016,
        UP,
      );
    }
  if (d >= 3)
    for (let i = 0; i < lane.piers.length; i += 6) {
      const s = lane.piers[i][0];
      const a = at(lane, s),
        b = at(lane, Math.min(lane.to, s + 0.23));
      if (b[0] - a[0] > 0.03)
        sweepFace(out, 'pavement', 'joint', a, b, -w + 0.25, 0.018, w - 0.25, 0.018, UP);
    }
}
/** Depth of the girder. `lane.girder` lists [station, depth] where it changes along the lane. */
function depth(section, lane, station, steel) {
  if (lane.girder) {
    const k = lane.girder.findIndex(([s]) => s >= station);
    if (k <= 0) return lane.girder.at(k)[1];
    const [a, b] = [lane.girder[k - 1], lane.girder[k]];
    return mix(a[1], b[1], (station - a[0]) / (b[0] - a[0]));
  }
  if (steel) return 3.22;
  if (lane.halfWidth < 5) return 1.64;
  return section.kind === 'doha' ? 2.72 : 3.28;
}

function deck(out, section, lane, d) {
  const w = lane.halfWidth;
  const isSteel = (s) => lane.steel.some(([a, b]) => s >= a && s <= b);
  const breaks = girderJoints(lane);
  // A seam under every painted line: in a sloping curve a flat strip would cut through a wider face.
  const seams = [-w, ...(d >= 2 ? [...dashOffsets(w), ...edgeOffsets(w)] : []), w].sort(
    (a, b) => a - b,
  );
  for (let k = 1; k < breaks.length; k++) {
    const from = breaks[k - 1],
      to = breaks[k],
      steel = isSteel((from + to) / 2);
    if (to - from < 0.01) continue;
    const slot = steel ? 'steel' : 'concrete';
    const rows = span(lane, from, to);
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i],
        mid = average(a, b),
        [dropA, dropB] = [a, b].map((row) => depth(section, lane, row[0], steel));
      for (let j = 1; j < seams.length; j++)
        sweepFace(out, 'pavement', 'asphalt', a, b, seams[j - 1], 0, seams[j], 0, UP);
      face(
        out,
        slot,
        steel ? 'steelBottom' : 'soffit',
        [
          point(a, -w * 0.52, -dropA),
          point(b, -w * 0.52, -dropB),
          point(b, w * 0.52, -dropB),
          point(a, w * 0.52, -dropA),
        ],
        DOWN,
      );
      for (const sign of [-1, 1]) {
        const n = lateral(mid, sign),
          edge = w * sign,
          heel = edge * 0.52;
        // The web, from the edge of the deck or from its lip down to the soffit.
        const web = (tint, top, lift) =>
          face(
            out,
            slot,
            tint,
            [
              point(a, top, lift),
              point(b, top, lift),
              point(b, heel, -dropB),
              point(a, heel, -dropA),
            ],
            n,
          );
        if (d === 0) web(steel ? 'steel' : 'side', edge, 0);
        else {
          sweepFace(out, slot, steel ? 'steel' : 'concrete', a, b, edge, 0, edge * 0.986, -0.39, n);
          web(steel ? 'steelBottom' : 'side', edge * 0.986, -0.39);
        }
      }
    }
  }
  // Cross faces: at both ends, and where the steel girder meets the deeper concrete one.
  const sides = breaks.slice(1).map((to, i) => isSteel((breaks[i] + to) / 2));
  const across = (station, sign, steel) => {
    const a = at(lane, station),
      drop = depth(section, lane, station, steel),
      n = [a[4] * sign, 0, a[5] * sign],
      slot = steel ? 'steel' : 'concrete',
      tint = steel ? 'steelBottom' : 'side';
    face(
      out,
      slot,
      tint,
      [point(a, -w), point(a, w), point(a, w * 0.52, -drop), point(a, -w * 0.52, -drop)],
      n,
    );
    if (d > 0)
      for (const edge of [-w, w])
        tri(
          out,
          slot,
          tint,
          [point(a, edge), point(a, edge * 0.986, -0.39), point(a, edge * 0.52, -drop)],
          n,
        );
  };
  across(lane.from, -1, sides[0]);
  across(lane.to, 1, sides.at(-1));
  if (d > 0)
    for (let k = 1; k < sides.length; k++)
      if (sides[k - 1] !== sides[k]) across(breaks[k], sides[k - 1] ? -1 : 1, false);
}

// A short off-axis cap follows the girder where a surface road occupies
// the usual pier position. Five northbound caps span both roads
// and bear on the corresponding southbound shafts.
function roadSupport(out, section, lane, row, head, d) {
  const [station, x, z, y, dx, dz, floor] = row;
  const deckRow = at(lane, station);
  const soffit = y - depth(section, lane, station, false);
  const across = head.acrossTo !== undefined;
  const height = across ? 1.87 : 1.55;
  const top = soffit + 0.065;
  const bearing = top - height / 2;
  const shaftTop = top - height + 0.25;
  const n = [4, 6, 8, 12, 14][d];
  const ring = (h, r) =>
    Array.from({ length: n }, (_, j) => {
      const angle = (2 * Math.PI * j) / n;
      return [x + Math.cos(angle) * r, h, z - Math.sin(angle) * r];
    });
  loft(out, 'concrete', [ring(floor, 1.46), ring(shaftTop, 1.37)], color.pier);
  let a, b;
  if (across) {
    const mate = section.lanes[1].piers[head.acrossTo];
    const rise = mate[3] - y;
    a = point(row, 1.57, bearing - y);
    b = [mate[1], bearing + rise, mate[2]];
  } else {
    const offset = (deckRow[2] - z) * dx - (deckRow[1] - x) * dz;
    a = point(row, Math.min(-1.56, offset - 2.6), bearing - y);
    b = point(row, Math.max(1.56, offset + 2.6), bearing - y);
  }
  beam(out, 'concrete', a, b, 3.08, height, color.cap);
}

// The native approach joins at deck height above the sloping bank. Leave
// room for its road surface, carrying the shoulder across the skew cut.
function approachSeat(out, lane) {
  const { length, halfWidth, drop, depth } = lane.approachSeat;
  const end = lane.centerline.at(-1);
  const y = -drop - depth / 2;
  beam(
    out,
    'concrete',
    point(end, 0, y, -0.28),
    point(end, 0, y, length),
    2 * halfWidth,
    depth,
    color.concrete,
  );
}

function pier(out, section, lane, row, d) {
  const [, x, z, y, dx, dz, foundation] = row;
  const steel = lane.steel.some(([a, b]) => row[0] >= a - 0.01 && row[0] <= b + 0.01);
  const small = lane.halfWidth < 5,
    soffit = y - depth(section, lane, row[0], steel),
    top = soffit - (d >= 2 ? 0.21 : 0);
  const low = Math.min(top - 0.52, foundation);
  const shaft = small ? 0.89 : 1.43,
    side = small ? 1.96 : 3.48,
    along = small ? 0.99 : 1.42;
  const count = [5, 6, 8, 12, 14][d];
  const angles = Array.from({ length: count }, (_, i) => [
    Math.cos((i * 2 * Math.PI) / count),
    Math.sin((i * 2 * Math.PI) / count),
  ]);
  const ring = (height, long, wide) =>
    angles.map(([u, v]) => [
      x + u * long * dx - v * wide * dz,
      height,
      z + u * long * dz + v * wide * dx,
    ]);
  const flare = top - Math.min(small ? 1.6 : 2.73, (top - low) * 0.64);
  const rows = [
    ring(low, shaft * 1.04, shaft * 1.03),
    ring(flare, shaft, shaft),
    ring(top, along, side),
  ];
  if (d >= 3) rows.splice(2, 0, ring(mix(flare, top, 0.57), along * 0.94, mix(shaft, side, 0.35)));
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count,
        a = rows[j][i],
        b = rows[j][k];
      face(
        out,
        'concrete',
        j === rows.length - 1 ? 'cap' : 'pier',
        [rows[j - 1][i], rows[j - 1][k], b, a],
        [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z],
      );
    }
  const upper = rows.at(-1);
  for (let i = 1; i < count - 1; i++)
    tri(out, 'concrete', 'cap', [upper[0], upper[i], upper[i + 1]], UP);
  if (d >= 2)
    for (const offset of [-side * 0.62, side * 0.62]) {
      beam(
        out,
        'steel',
        point(row, offset, top - y),
        point(row, offset, soffit - y),
        small ? 0.66 : 1.02,
        small ? 0.76 : 1.04,
        color.bearing,
      );
    }
  if (d >= 3 && low < -0.6 && top > 0.52) {
    const a = ring(-0.46, shaft * 1.09, shaft * 1.09),
      b = ring(0.37, shaft * 1.09, shaft * 1.09);
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count,
        n = [(a[i][0] + a[k][0]) / 2 - x, 0, (a[i][2] + a[k][2]) / 2 - z];
      face(out, 'concrete', 'foot', [a[i], a[k], b[k], b[i]], n);
    }
  }
}

function lightsAndRibs(out, section, lane, d, medianSide) {
  if (d < 2) return;
  const small = lane.halfWidth < 5,
    step = section.poles ? section.poles.step * (d === 2 ? 2 : 1) : d === 2 ? 96 : 47,
    first = section.poles
      ? section.poles.stations[section.lanes.findIndex(({ from }) => from === lane.from)]
      : 3;
  const offset = (lane.halfWidth - 0.19) * medianSide;
  // A pole stands on the parapet: none where the parapet is open for a joining deck.
  const open = (s) =>
    lane.barrierOpenings?.some(([side, a, b]) => side === medianSide && s >= a && s <= b);
  const start = section.poles
    ? first + Math.ceil((lane.from + 0.5 - first) / step) * step
    : Math.ceil(lane.from / step) * step + first;
  for (let s = start; s < lane.to - 0.5; s += step) {
    if (open(s)) continue;
    const row = at(lane, s),
      dir = Math.sign(offset);
    const toe = point(row, offset, 0.69),
      head = point(row, offset - dir * 0.31, 9.4),
      lamp = point(row, offset - dir * 1.59, 9.67);
    beam(out, 'steel', toe, head, d === 2 ? 0.19 : 0.14, d === 2 ? 0.19 : 0.14, color.lamp);
    beam(out, 'steel', head, lamp, 0.1, 0.11, color.lamp);
    if (d >= 3)
      beam(out, 'steel', lamp, point(row, offset - dir * 2.12, 9.63), 0.224, 0.109, color.light);
  }
  if (d < 3) return;
  const spacing = d === 3 ? 17.5 : 10.0,
    w = lane.halfWidth;
  for (let s = Math.ceil(lane.from / spacing) * spacing; s < lane.to - 0.38; s += spacing) {
    if (lane.steel.some(([a, b]) => s > a && s < b)) continue;
    const row = at(lane, s),
      drop = depth(section, lane, s, false);
    for (const sign of [-1, 1]) {
      const n = [row[4], 0, row[5]],
        e = point(row, sign * (w - 0.23), -0.4),
        f = point(row, sign * w * 0.53, -drop + 0.09),
        h = point(row, sign * w * 0.53, -0.47);
      const opposite = (v) => [
        v[0] + n[0] * (small ? 0.16 : 0.23),
        v[1],
        v[2] + n[2] * (small ? 0.16 : 0.23),
      ];
      tri(out, 'concrete', 'cap', [e, f, h], negate(n));
      tri(out, 'concrete', 'cap', [opposite(e), opposite(f), opposite(h)], n);
      face(out, 'concrete', 'soffit', [e, opposite(e), opposite(f), f], DOWN);
    }
  }
}

function navigation(out, section, d) {
  const {
    center: [x, z],
    stations,
    height,
    deckHeight,
  } = section.pylon;
  const atTower = (dx, h, dz) => [x + dx, h, z + dz];
  const heightAt = (f) => mix(deckHeight, height, f);
// June 2025 CC BY-SA side view. Scale the two profiles by the deck-to-tip
  // height. The width across the bridge, the cross beams and the depth of the foundation are estimates.
  const profile = [
    [1175, 139, 432], [1048, 175, 434], [950, 205, 444],
    [843, 247, 453], [735, 288, 465], [622, 335, 480],
    [504, 399, 496], [376, 476, 522], [239, 559, 581], [104, 684],
  ];
  const scale = (height - deckHeight) / 1071;
  const joints = profile.map(([v, a, b]) => ({
    f: (1175 - v) / 1071,
    front: (a - 139) * scale,
    rear: b === undefined ? 0 : (b - 139) * scale,
  }));
  const atHeight = (f) => {
    const i = joints.findIndex((row) => row.f >= f);
    if (i <= 0) return joints[0].front;
    const a = joints[i - 1], b = joints[i];
    return mix(a.front, b.front, (f - a.f) / (b.f - a.f));
  };
  // Slightly narrower than the gap between the deck edges, so that the leg stands free of both.
  const radius = (f) => mix(3.42, 1.5, f);
  const baseRear = joints[0].rear;
  // Below the deck: a low slab with a high block under the rear leg only, as in the photograph.
  const slabTop = 3,
    blockTop = 11.1;
  const outline = ([low, high], wide, cut) =>
    d === 0
      ? [
          [low, -wide],
          [high, -wide],
          [high, wide],
          [low, wide],
        ]
      : [
          [low, -wide + cut],
          [low + cut, -wide],
          [high - cut, -wide],
          [high, -wide + cut],
          [high, wide - cut],
          [high - cut, wide],
          [low + cut, wide],
          [low, wide - cut],
        ];
  const raise = (h, ring) => ring.toReversed().map(([a, b]) => atTower(a, h, b));
  const slab = outline([-8.2, baseRear + 5.1], 5.2, 1.4);
  loft(out, 'concrete', [raise(-1.2, slab), raise(slabTop, slab)], color.foot);
  loft(
    out,
    'concrete',
    [
      raise(slabTop - 0.05, outline([baseRear - 6.5, baseRear + 4.6], 4.4, 0.8)),
      raise(blockTop, outline([baseRear - 2.6, baseRear + 4.6], 3.4, 0.8)),
    ],
    color.foot,
  );
  const divisions = [2, 4, 8, 12, 16][d];
  const frontRing = (u, h, r) => Array.from({length: divisions + 1}, (_, k) => {
    const t = Math.PI * k / divisions;
    return atTower(u + r * (0.5 - Math.sin(t)), h, -r * Math.cos(t));
  });
  const stem = [frontRing(-4.3, slabTop - 0.05, 4.5)];
  for (const {f, front} of joints) stem.push(frontRing(front, heightAt(f), radius(f)));
  loft(out, 'concrete', stem, color.mast);
  const [a,b] = section.lanes.map((lane,i) => at(lane,stations[i]));
  const girder = (row, i) => depth(section, section.lanes[i], row[0], true);
  const tieY = Math.min(a[3] - girder(a, 0), b[3] - girder(b, 1)) - 1.17;
  beam(out,'concrete',[a[1],tieY,a[2]],[b[1],tieY,b[2]],6.3,2.7,color.cap);
  // No pier stands at the rear leg, so a second cross beam there takes the decks. An estimate.
  const [e, g] = section.lanes.map((lane, i) => at(lane, stations[i] + baseRear + 0.7));
  const rearY = Math.min(e[3] - girder(e, 0), g[3] - girder(g, 1)) - 0.72;
  beam(out, 'concrete', [e[1], rearY, e[2]], [g[1], rearY, g[2]], 3, 1.6, color.cap);

  // Tie into the flat face of the concrete. Each diagonal climbs toward the stays.
  const merge = joints.length - 2;
  const joint = ({f, front, rear}, side, back) => {
    const r = radius(f);
    const u = back ? rear : front + 0.32 * r;
    return atTower(u, heightAt(f), side * 0.6 * r);
  };
  for (const side of d === 0 ? [0] : [-1, 1]) {
    const rearFoot = atTower(baseRear + 0.7, blockTop - 0.15, side * 2.16);
    beam(out, 'steel', rearFoot, joint(joints[0], side, true), 1.82, 2.36, color.yellow);
    if (d) beam(out, 'steel', rearFoot, joint(joints[0], side, false), 0.94, 0.91, color.yellow);
    for (let i = 1; i <= merge; i++) {
      const row = joints[i];
      const from = joint(joints[i - 1], side, true);
      const back = joint(row,side,true);
      const fore = joint(row,side,false);
      const size = mix(2.06,1.33,row.f);
      beam(out, 'steel', from, back, size, size, color.yellow);
      if (i < merge) beam(out,'steel',from,fore,0.68,0.66,color.yellow);
      beam(out,'steel',fore,back,i === merge ? 1.8 : 0.87,i === merge ? 1.9 : 0.79,color.yellow);
      if (d >= 2 && side === 1) beam(out,'steel',joint(row,-1,true),back,0.6,0.63,color.yellow);
    }
  }

  const anchors = [-169, -149, -129, -109, -88, -67, -46, -25];
  for (let i = 0; i < anchors.length; i++) {

    const rows = section.lanes.map((lane, k) => at(lane, stations[k] + anchors[i]));
    const homes = rows.map((row, k) => {
      const other = rows[1 - k];
      const vx = other[1] - row[1],
        vz = other[2] - row[2],
        len = Math.hypot(vx, vz);
      const inset = Math.min(section.lanes[k].halfWidth + 0.75, len * 0.45);
      return [row[1] + (vx * inset) / len, row[3] + (d === 0 ? -0.51 : 0.84), row[2] + (vz * inset) / len];
    });
    const f = [0.86, 0.74, 0.62, 0.50, 0.39, 0.29, 0.19, 0.11][i],
      cable = d === 0 ? 0.58 : d === 1 ? 0.34 : 0.227;
    const under = (p) => [p[0], p[1] - 1.35, p[2]];
    const bearings = rows.map((row) => under([row[1], row[3] + 0.84, row[2]]));
    beam(out, 'steel', bearings[0], bearings[1], 0.97, 0.71, color.steel);
    for (let k = 0; k < 2; k++) {
      const home = homes[k];
      const head = atTower(atHeight(f), heightAt(f), Math.sign(home[2] - z) * radius(f)*.42);
      if (d >= 1) beam(out, 'steel', under(home), home, 0.82, 0.61, color.steel);
      beam(out, 'steel', home, head, cable, cable, color.yellow);
      if (d >= 2)
        beam(
          out,
          'steel',
          home,
          home.map((v, j) => mix(v, head[j], 0.018)),
          0.49,
          0.43,
          color.steel,
        );
    }
  }
}

export function buildCausewaySection(out, level, id) {
  const source = layout.sections.find((s) => s.id === id),
    d = details[level];
  if (!source || d === undefined) throw Error(`Unknown causeway section or LOD ${id} ${level}`);
  const section = { ...source, lanes: source.lanes.map((lane) => onDeckRows(lane, d)) };
  for (const [i, lane] of section.lanes.entries()) {
    deck(out, section, lane, d);
    const skylineLimit = section.pylon ? 6 : 16,
      small = lane.halfWidth < 5;
    const stride =
      d === 0
        ? Math.max(1, Math.ceil(lane.piers.length / skylineLimit))
        : d === 1 && !small
          ? 2
          : 1;
    for (let j = 0; j < lane.piers.length; j++) {
      if (j % stride !== 0 && j !== lane.piers.length - 1) continue;
      const head = lane.roadCrossheads?.find((h) => h.pier === j);
      if (head) roadSupport(out, section, lane, lane.piers[j], head, d);
      else pier(out, section, lane, lane.piers[j], d);
    }
    if (lane.approachSeat) approachSeat(out, lane);
    // On the narrow ramps the pale parapets are a large part of the view, so they stay to the last level.
    if (d >= 1 || small) parapet(out, lane, d);
    if (d >= 2) marking(out, lane, d);
    const center = at(lane, (lane.from + lane.to) / 2),
      other = section.lanes[1 - i];
    const mate = other ? at(other, (other.from + other.to) / 2) : center;
    const medianSide =
      Math.sign(dot(lateral(center), [mate[1] - center[1], 0, mate[2] - center[2]])) || 1;
    lightsAndRibs(out, section, lane, d, medianSide);
  }
  if (section.pylon) navigation(out, section, d);
}

/** Preserve one source master in the common world-aligned assembly frame. */
export function buildAssembly(out, level) {
  for (const section of layout.sections) {
    const c = Math.cos(section.heading);
    const s = Math.sin(section.heading);
    const rotate = ([x, y, z]) => [c * x + s * z, y, -s * x + c * z];
    const place = (p) => {
      const [x, y, z] = rotate(p);
      return [x + section.origin[0], y, z + section.origin[1]];
    };
    const shifted = {
      addTriangle: (role, ref, p, n, u, color) =>
        out.addTriangle(role, ref, p.map(place), rotate(n), u, color),
      addQuad: (role, ref, p, n, u, color) =>
        out.addQuad(role, ref, p.map(place), rotate(n), u, color),
      addConvexPolygon: (role, ref, p, n, u, color) =>
        out.addConvexPolygon(role, ref, p.map(place), rotate(n), u, color),
    };
    buildCausewaySection(shifted, level, section.id);
  }
}
