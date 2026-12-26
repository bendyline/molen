/**
 * Tacoma Narrows Bridges: the steel bridge of 1950 and, south of it, the bridge of 2007 with
 * concrete towers. Each has its own line, deck profile, towers and anchorages in
 * site-controls.json. Stations are metres along a bridge's mapped centre line from the Gig Harbor
 * (west) end, offsets are metres to its right, heights are metres above the sea-level datum.
 */
import {
  beam,
  cross,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const asphalt = rgb('746d69'),
  soffit = rgb('55595a'),
  concrete = rgb('c4beb0'),
  recess = rgb('a59e93'),
  footingInk = rgb('9a958a'),
  barrier = rgb('b9b5aa'),
  laneInk = rgb('dedacf');

/** Linear between listed points, as the placement record's deck profile is. */
const along = (rows) => (s) => {
  const i = rows.findIndex(([v]) => v >= s);
  if (i < 1) return rows[i < 0 ? rows.length - 1 : 0][1];
  const [[a, b], [c, d]] = [rows[i - 1], rows[i]];
  return b + ((d - b) * (s - a)) / (c - a);
};
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Stations and offsets of one bridge: at(station, offset, height) in the model frame. */
function course({ alignment: [a, b], profile }) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const at = (s, d, y) => [a[0] + u[0] * s - u[1] * d, y, a[1] + u[1] * s + u[0] * d];
  return { at, length, road: along(profile) };
}
/** Upright solid lofted through rows of [height, length along the bridge, width across, offset]. */
function solid(out, C, slot, station, rows, color) {
  const rings = rows.map(([y, l, w, d]) =>
    [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].map(([i, j]) => C.at(station + (i * l) / 2, d + (j * w) / 2, y)),
  );
  loft(out, slot, rings, color);
}
/** Bar without end caps, for members whose ends lie inside others. */
function bar(out, a, b, width, depth, color, slot = 'steel') {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const u = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])),
    v = cross(axis, u);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((n, k) => n + (u[k] * i * width) / 2 + (v[k] * j * depth) / 2));
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}
function tube(out, points, radius, sides, ink) {
  const rings = points.map((p, i) => {
    const axis = normalize(
      points[Math.min(i + 1, points.length - 1)].map((v, k) => v - points[Math.max(i - 1, 0)][k]),
    );
    const u = normalize(cross(axis, [0, 1, 0])),
      v = cross(axis, u);
    return Array.from({ length: sides }, (_, j) => {
      const q = (2 * Math.PI * (j + 0.5)) / sides;
      return p.map((n, k) => n + radius * (u[k] * Math.cos(q) + v[k] * Math.sin(q)));
    });
  });
  loft(out, 'steel', rings, ink, { cap: false });
}
function slab(out, C, breaks, half, drop, thick, ink) {
  for (let i = 1; i < breaks.length; i++) {
    const [A, B] = [breaks[i - 1], breaks[i]].map((s) => {
      const y = C.road(s) - drop;
      return [
        C.at(s, -half, y),
        C.at(s, half, y),
        C.at(s, half, y - thick),
        C.at(s, -half, y - thick),
      ];
    });
    quad4(out, 'paving', A[0], A[1], B[1], B[0], asphalt);
    quad4(out, 'steel', A[1], A[2], B[2], B[1], ink);
    quad4(out, 'steel', A[2], A[3], B[3], B[2], soffit);
    quad4(out, 'steel', A[3], A[0], B[0], B[3], ink);
  }
}
/** Side plate facing outward. */
function plate(out, C, a, b, d, high, low, ink) {
  const face = [
    C.at(a, d, C.road(a) - low),
    C.at(b, d, C.road(b) - low),
    C.at(b, d, C.road(b) - high),
    C.at(a, d, C.road(a) - high),
  ];
  if (d < 0) face.reverse();
  quad4(out, 'steel', ...face, ink);
}

function deckOf(out, bridge, C, detail) {
  const { profile, deck, suspended, far } = bridge,
    ink = rgb(bridge.steel),
    shade = rgb(bridge.shade);
  const { half, trussHalf, depth } = deck;
  const breaks = [
    ...new Set([0, C.length, ...suspended, ...(detail ? profile.map(([s]) => s) : far)]),
  ]
    .filter((s) => s <= C.length)
    .sort((a, b) => a - b)
    .filter((s, i, all) => !i || s - all[i - 1] > 0.5);
  const [from, to] = suspended;
  const inside = (a, b) => a >= from - 1e-6 && b <= to + 1e-6;
  if (!detail) {
    for (let i = 1; i < breaks.length; i++) {
      const [a, b] = [breaks[i - 1], breaks[i]],
        truss = inside(a, b);
      slab(out, C, [a, b], truss ? trussHalf + 0.4 : half, 0, truss ? depth : 3, shade);
    }
    return;
  }
  slab(out, C, breaks, half, 0, 0.7, ink);
  for (const side of [-1, 1])
    for (let i = 1; i < breaks.length; i++) {
      const [a, b] = [breaks[i - 1], breaks[i]],
        p = side * trussHalf;
      if (detail > 1) {
        const d = side * (half - 0.3);
        bar(
          out,
          C.at(a, d, C.road(a) + 0.45),
          C.at(b, d, C.road(b) + 0.45),
          0.35,
          1,
          barrier,
          'concrete',
        );
      }
      if (!inside(a, b)) {
        // Approach spans on plate girders.
        plate(out, C, a, b, side * (half - 1.4), 0.6, 3, ink);
        plate(out, C, a, b, side * (half - 1.9), 0.6, 3, ink);
        continue;
      }
      for (const drop of [0.45, depth - 0.45])
        beam(
          out,
          'steel',
          C.at(a, p, C.road(a) - drop),
          C.at(b, p, C.road(b) - drop),
          0.75,
          0.9,
          ink,
        );
      if (detail === 1) {
        plate(out, C, a, b, p, 0.5, depth - 0.5, shade);
        quad4(
          out,
          'steel',
          C.at(b, -trussHalf, C.road(b) - depth + 0.4),
          C.at(b, trussHalf, C.road(b) - depth + 0.4),
          C.at(a, trussHalf, C.road(a) - depth + 0.4),
          C.at(a, -trussHalf, C.road(a) - depth + 0.4),
          soffit,
        );
      }
    }
  if (detail === 1) return;
  const panels = Math.round((to - from) / deck.panel / 2) * 2,
    station = (i) => from + ((to - from) * i) / panels;
  for (let i = 0; i < panels; i++) {
    const [a, b] = [station(i), station(i + 1)],
      [lo, hi] = i % 2 ? [a, b] : [b, a];
    for (const side of [-1, 1]) {
      const p = side * trussHalf;
      bar(out, C.at(lo, p, C.road(lo) - depth + 0.6), C.at(hi, p, C.road(hi) - 0.6), 0.5, 0.6, ink);
      if (detail === 3 && i)
        bar(out, C.at(a, p, C.road(a) - depth + 0.6), C.at(a, p, C.road(a) - 0.6), 0.36, 0.36, ink);
    }
    // Floor beams join the trusses under the deck.
    if (detail === 3 || i % 4 === 0)
      for (const drop of detail === 3 ? [1.2, depth - 0.45] : [depth - 0.45])
        bar(
          out,
          C.at(a, -trussHalf, C.road(a) - drop),
          C.at(a, trussHalf, C.road(a) - drop),
          0.5,
          0.6,
          shade,
        );
  }
  const dashes = detail === 3 ? 115 : 58;
  for (let i = 0; i < dashes; i++) {
    const a = (C.length * (i + 0.2)) / dashes,
      b = a + 4.6;
    for (const d of deck.laneLines)
      quad4(
        out,
        'stripe',
        C.at(a, d - 0.08, C.road(a) + 0.04),
        C.at(a, d + 0.08, C.road(a) + 0.04),
        C.at(b, d + 0.08, C.road(b) + 0.04),
        C.at(b, d - 0.08, C.road(b) + 0.04),
        laneInk,
      );
  }
  if (deck.walk)
    bar(
      out,
      C.at(0, deck.walk, C.road(0) + 0.5),
      C.at(C.length, deck.walk, C.road(C.length) + 0.5),
      0.1,
      0.1,
      barrier,
    );
}

/** Two legs on one pier, joined by cross struts and, on the older bridge, crossed bracing. */
function towerAt(out, bridge, C, s, detail) {
  const { pier, pedestals, legs, struts, relief, lattices, crosses, slot, color } = bridge.tower,
    ink = rgb(color);
  solid(
    out,
    C,
    'concrete',
    s,
    pier.map(([y, l, w]) => [y, l, w, 0]),
    footingInk,
  );
  const off = along(legs.map(([y, , , d]) => [y, d])),
    long = along(legs.map(([y, l]) => [y, l]));
  for (const side of [-1, 1]) {
    if (detail)
      solid(
        out,
        C,
        'concrete',
        s,
        pedestals.map(([y, l, w]) => [y, l, w, side * legs[0][3]]),
        concrete,
      );
    solid(
      out,
      C,
      slot,
      s,
      legs
        .filter((_, i) => detail || i === 0 || i === legs.length - 1)
        .map(([y, l, w, d]) => [y, l, w, side * d]),
      ink,
    );
  }
  // Open cross trusses of the older towers: two chords with two crossed panels between them.
  const solidStruts = [...struts];
  for (const [low, high] of lattices) {
    if (!detail) {
      solidStruts.push([low + 1.5, high - 1.5]);
      continue;
    }
    solidStruts.push([low, low + 1.5], [high - 1.5, high]);
    if (detail < 2) continue;
    for (const half of [-1, 1])
      for (const turn of [0, 1])
        bar(
          out,
          C.at(s + (turn - 0.5) * 0.7, half * off(low) * turn, low + 1.2),
          C.at(s + (turn - 0.5) * 0.7, half * off(high) * (1 - turn), high - 1.2),
          0.7,
          1.1,
          ink,
        );
  }
  for (const [low, high] of solidStruts) {
    const y = (low + high) / 2;
    (detail ? beam : (o, at, ...rest) => bar(o, ...rest, at))(
      out,
      slot,
      C.at(s, -off(y), y),
      C.at(s, off(y), y),
      long(y) * 0.72,
      high - low,
      ink,
    );
  }
  // The concrete struts carry two crosses in relief on both faces, an echo of the older lattices.
  if (detail > 1)
    for (const [low, high] of relief ?? [])
      for (const face of [-1, 1]) {
        const y = (low + high) / 2,
          half = off(y) - 3.1;
        const patch = (lift, corners, color) => {
          const p = corners.map(([d, h]) => C.at(s + face * (long(y) * 0.36 + lift), d, h));
          quad4(out, slot, ...(face < 0 ? p : p.reverse()), color);
        };
        patch(
          0.04,
          [
            [-half, low + 0.8],
            [half, low + 0.8],
            [half, high - 0.8],
            [-half, high - 0.8],
          ],
          recess,
        );
        for (const middle of [-half / 2, half / 2])
          for (const turn of [-1, 1])
            patch(
              0.12 + 0.04 * turn,
              [
                [middle - turn * half * 0.4 - 0.75, low + 0.8],
                [middle - turn * half * 0.4 + 0.75, low + 0.8],
                [middle + turn * half * 0.4 + 0.75, high - 0.8],
                [middle + turn * half * 0.4 - 0.75, high - 0.8],
              ],
              ink,
            );
      }
  for (const [low, high] of crosses)
    for (const i of [-1, 1]) {
      const a = C.at(s + i * 0.45, -i * off(low), low),
        b = C.at(s + i * 0.45, i * off(high), high);
      if (detail) beam(out, slot, a, b, 1, 1.5, ink);
      else {
        const [c, d] = [a, b].map(([x, y, z]) => [x, y + 2.2, z]);
        quad4(out, slot, a, b, d, c, ink);
        quad4(out, slot, b, a, c, d, ink);
      }
    }
}

function cables(out, bridge, C, detail) {
  const { half, radius, saddle, spans, hanger } = bridge.cable,
    ink = rgb(bridge.steel);
  for (const [a, b, sag] of spans) {
    const lift = (s) => (bridge.towers.includes(s) ? saddle : C.road(s) + 0.9);
    const [ya, yb] = [lift(a), lift(b)],
      span = b - a;
    const h = (s) => {
      const t = (s - a) / span;
      return ya + (yb - ya) * t - 4 * sag * t * (1 - t);
    };
    const n = Math.max(3, Math.round(span / [90, 64, 32, 18][detail]));
    for (const side of [-1, 1]) {
      tube(
        out,
        steps(a, b, n).map((s) => C.at(s, side * half, h(s))),
        radius * [1.6, 1.3, 1, 1][detail],
        [3, 4, 4, 6][detail],
        ink,
      );
      if (!detail) continue;
      const gap = hanger * [0, 7, 1, 1][detail];
      for (let k = Math.ceil(a / gap); k * gap < b; k++) {
        const s = k * gap;
        if (h(s) < C.road(s) + 0.8 || Math.min(s - a, b - s) < 5) continue;
        const w = [0, 0.3, 0.19, 0.15][detail];
        bar(out, C.at(s, side * half, C.road(s) - 0.4), C.at(s, side * half, h(s)), w, w, ink);
      }
    }
  }
}

function shores(out, bridge, C, detail) {
  for (const { from, to, foot, half, above } of bridge.anchorages) {
    const s = (from + to) / 2,
      low = Math.min(C.road(from), C.road(to));
    solid(
      out,
      C,
      'concrete',
      s,
      [
        [foot, to - from, half * 2, 0],
        [low - 0.8, to - from, half * 2, 0],
      ],
      concrete,
    );
    if (!detail) continue;
    // Walls beside the road take the cables.
    const inner = bridge.deck.half - 0.1;
    for (const side of [-1, 1])
      solid(
        out,
        C,
        'concrete',
        s,
        [
          [low - 1.2, to - from - 0.6, half - inner - 0.2, (side * (half + inner - 0.2)) / 2],
          [
            Math.max(C.road(from), C.road(to)) + above,
            to - from - 0.6,
            half - inner - 0.2,
            (side * (half + inner - 0.2)) / 2,
          ],
        ],
        concrete,
      );
  }
  for (const [s, foot] of detail ? bridge.bents : []) {
    const head = C.road(s) - 2.9;
    for (const side of [-1, 1])
      solid(
        out,
        C,
        'concrete',
        s,
        [
          [foot, 2, 2, side * (bridge.deck.half - 1.7)],
          [head - 1.4, 2, 2, side * (bridge.deck.half - 1.7)],
        ],
        concrete,
      );
    solid(
      out,
      C,
      'concrete',
      s,
      [
        [head - 1.5, 2.6, bridge.deck.half * 2 - 1, 0],
        [head + 0.1, 2.6, bridge.deck.half * 2 - 1, 0],
      ],
      concrete,
    );
  }
}

function build(out, detail) {
  for (const bridge of site.bridges) {
    const C = course(bridge);
    deckOf(out, bridge, C, detail);
    for (const s of bridge.towers) towerAt(out, bridge, C, s, detail);
    cables(out, bridge, C, detail);
    shores(out, bridge, C, detail);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
