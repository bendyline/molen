/**
 * Museo Internacional del Barroco: white concrete walls ruled between a curved foot and a curved
 * top, the entrance between two horned walls on the north-northwest side, and the open court.
 */
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { canopy, deck, foundation, hall, outline, roofBlocks, walls } from './plan.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37 },
};
const LAYERS = ['foundation', 'wall', 'roof', 'trim', 'window'];
const white = rgb('e7e7e2');
const inside = rgb('dcddd8');
const rim = rgb('eeeeea');
const joint = rgb('bcbfbc');
const louvre = rgb('8d989f');
const slat = rgb('a9b3b8');
const pane = rgb('46555d');
const paneLight = rgb('6d7f86');
const steel = rgb('a3aab0');
const steelDark = rgb('33383d');
const post = rgb('555c62');
const roofing = rgb('a8ada3');
const dots = rgb('eef0ee');

/** Wall thickness, corner radius, and how far the foot of a rounded end stands back. */
const THICK = 0.5;
const RADIUS = 2.2;
const FLARE = 1;
const SLOT = 0.9;

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const away = (a, b) => {
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { span, d: [(b[0] - a[0]) / span, (b[1] - a[1]) / span] };
};
const step = (p, d, s) => [p[0] + d[0] * s, p[1] + d[1] * s];

/** Distances from an end at which a wall is divided, denser where the top climbs. */
const CLIMB = [
  [3.4],
  [1.8, 4.6],
  [1.1, 2.5, 4.4, 7],
  [0.7, 1.6, 2.7, 4.1, 5.8, 8],
];
const PITCH = [40, 14, 4.2, 2.8];
const ARC = [1, 2, 5, 7];
const HEIGHTS = [1, 1, 3, 4];

/** The wall's line in plan: points with their distance from the start and the corner nearest. */
function trace(wall, detail) {
  const V = wall.path.map((i) => outline[i]);
  const points = V.map((p) => [...p]);
  const radii = V.map((_, i) => (i > 0 && i < V.length - 1 ? 7 : 0));
  const end = (spec, first) => {
    const at = first ? 0 : points.length - 1;
    const next = first ? 1 : points.length - 2;
    if (spec.round) {
      const { span, d } = away(points[at], outline[spec.to]);
      const curl = spec.curl ?? Math.max(span - SLOT, span * 0.6);
      const tail = step(points[at], d, curl);
      if (first) {
        points.unshift(tail);
        radii.unshift(0);
        radii[1] = Math.min(RADIUS, curl * 0.8);
      } else {
        points.push(tail);
        radii.push(0);
        radii[radii.length - 2] = Math.min(RADIUS, curl * 0.8);
      }
    } else if (spec.gap) points[at] = step(points[at], away(points[at], points[next]).d, spec.gap);
  };
  end(wall.start, true);
  end(wall.end, false);
  // Corners become arcs, drawn as quadratic curves between the points where they begin and end.
  const line = [];
  const corners = [];
  points.forEach((p, i) => {
    if (!radii[i]) {
      line.push(p);
      return;
    }
    const back = away(p, points[i - 1]);
    const on = away(p, points[i + 1]);
    const reach = Math.min(radii[i], back.span * 0.9, on.span * 0.45);
    const a = step(p, back.d, reach);
    const b = step(p, on.d, reach);
    const parts = ARC[detail];
    for (let k = 0; k <= parts; k++) {
      const t = k / parts;
      line.push(mix(mix(a, p, t), mix(p, b, t), t));
    }
    if ((i === 1 && wall.start.round) || (i === points.length - 2 && wall.end.round))
      corners.push(line.length - 1 - parts / 2);
  });
  const length = [0];
  for (let i = 1; i < line.length; i++) length.push(length[i - 1] + away(line[i - 1], line[i]).span);
  const total = length.at(-1);
  const place = (k) => lerp(length[Math.floor(k)], length[Math.ceil(k)], k - Math.floor(k));
  const cuts = new Set(length);
  if (wall.start.tip) for (const s of CLIMB[detail]) cuts.add(s);
  if (wall.end.tip) for (const s of CLIMB[detail]) cuts.add(total - s);
  if (wall.start.open) cuts.add(wall.start.open);
  let sorted = [...cuts].sort((a, b) => a - b);
  sorted = sorted.filter((s, i) => i === 0 || i === sorted.length - 1 || (s - sorted[i - 1] > 0.12 && total - s > 0.12) || s === wall.start.open);
  const stations = [];
  sorted.forEach((s, i) => {
    if (i) {
      const from = sorted[i - 1];
      const parts = Math.max(1, Math.round((s - from) / PITCH[detail]));
      for (let k = 1; k < parts; k++) stations.push(lerp(from, s, k / parts));
    }
    stations.push(s);
  });
  const at = (s) => {
    let i = 1;
    while (i < length.length - 1 && length[i] < s) i++;
    const t = (s - length[i - 1]) / (length[i] - length[i - 1]);
    return mix(line[i - 1], line[i], t);
  };
  return { at, total, stations, corners: corners.map(place) };
}

/** Rulings of one wall: outer and inner line, each from the foundation to the top. */
function rulings(wall, detail) {
  const { at, total, stations, corners } = trace(wall, detail);
  const [h0, h1, h2] = wall.h;
  const fall = (d, reach, power) => (d >= reach ? 0 : (1 - d / reach) ** power);
  const rise = (spec, d) =>
    spec.tip ? fall(d, spec.rise, 2.3) : fall(d, spec.round ? total * 0.7 : Math.min(9, total * 0.6), 1.7);
  const shift = (spec, d, sign, tangent, normal, foot) => {
    if (!spec.tip) return [0, 0];
    const w = fall(d, spec.rise, 1.5);
    const along = (foot ? -spec.foot : spec.top) * sign * w;
    const lean = ((foot ? spec.footLean : spec.lean) ?? 0) * w;
    return [tangent[0] * along + normal[0] * lean, tangent[1] * along + normal[1] * lean];
  };
  const ruling = (s) => {
    const p = at(s);
    const { d } = away(at(Math.max(0, s - 0.25)), at(Math.min(total, s + 0.25)));
    const n = [d[1], -d[0]];
    const top = h1 + (h0 - h1) * rise(wall.start, s) + (h2 - h1) * rise(wall.end, total - s);
    const near = Math.min(99, ...corners.map((c) => Math.abs(c - s)));
    const flare = 0.15 + ((wall.flare ?? FLARE) - 0.15) * fall(near, 6, 1.6);
    const move = (foot) => {
      const a = shift(wall.start, s, -1, d, n, foot);
      const b = shift(wall.end, total - s, 1, d, n, foot);
      return [p[0] + a[0] + b[0], p[1] + a[1] + b[1]];
    };
    const T = move(false);
    // The lean is measured from the floor, so the line is carried on below it.
    const F = step(move(true), n, -flare);
    const B = mix(F, T, foundation / top);
    const line = (off) => (y) => {
      const [x, z] = step(mix(B, T, (y - foundation) / (top - foundation)), n, -off);
      return [x, y, z];
    };
    return { s, top, n, d, outer: line(0), inner: line(THICK), front: (y, off) => line(-off)(y) };
  };
  return { total, ruling, list: stations.map(ruling) };
}

function face(out, slot, a, b, c, d, color) {
  // A twisted quad is two triangles; flat ones stay one.
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const size = Math.hypot(...n);
  const off = size ? Math.abs((d[0] - a[0]) * n[0] + (d[1] - a[1]) * n[1] + (d[2] - a[2]) * n[2]) / size : 1;
  if (off < 1e-4) quad4(out, slot, a, b, c, d, color);
  else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}

function drawWall(out, wall, list, detail) {
  const open = wall.start.open ?? 0;
  const rows = HEIGHTS[detail];
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1];
    const b = list[i];
    // Seen from the open air the path runs from left to right.
    const y = (r, t) => lerp(foundation, r.top, t);
    for (let k = 0; k < rows; k++) {
      const t = k / rows;
      const v = (k + 1) / rows;
      face(out, 'concrete', b.outer(y(b, t)), a.outer(y(a, t)), a.outer(y(a, v)), b.outer(y(b, v)), white);
    }
    const low = b.s <= open + 1e-6 ? foundation : deck - 0.05;
    face(out, 'concrete', a.inner(low), b.inner(low), b.inner(b.top), a.inner(a.top), inside);
    face(out, 'concrete', b.outer(b.top), a.outer(a.top), a.inner(a.top), b.inner(b.top), rim);
  }
  const a = list[0];
  const b = list.at(-1);
  face(out, 'concrete', a.outer(foundation), a.inner(foundation), a.inner(a.top), a.outer(a.top), white);
  face(out, 'concrete', b.inner(foundation), b.outer(foundation), b.outer(b.top), b.inner(b.top), white);
}

/** Joints between the cast panels, as thin strips along the rulings. */
function joints(out, wall, line, detail) {
  if (detail < 2) return;
  const count = Math.round(line.total / 2.9);
  for (let i = 1; i < count; i++) {
    const s = (line.total * i) / count;
    const l = line.ruling(s - 0.035);
    const r = line.ruling(s + 0.035);
    const lift = 0.035;
    face(out, 'steel', r.front(-1.5, lift), l.front(-1.5, lift), l.front(l.top - 0.02, lift), r.front(r.top - 0.02, lift), joint);
  }
}

/** A window in a wall: s from the start of the path, y above the floor. */
function window(out, line, s0, s1, y0, y1, bars, detail) {
  if (!detail) return;
  const parts = [1, 1, 3, 4][detail];
  const strip = (slot, a, b, lo, hi, off, color) =>
    face(out, slot, line.ruling(b).front(lo, off), line.ruling(a).front(lo, off), line.ruling(a).front(hi, off), line.ruling(b).front(hi, off), color);
  for (let i = 0; i < parts; i++)
    strip('glass', lerp(s0, s1, i / parts), lerp(s0, s1, (i + 1) / parts), y0, y1, 0.06, pane);
  if (detail < 2) return;
  for (let i = 0; i <= bars; i++) {
    const s = lerp(s0, s1, i / bars);
    strip('steel', s - 0.05, s + 0.05, y0, y1, 0.1, steel);
  }
}

/** Glass or metal between the end of one wall and the start of the next, set back in the gap. */
function slot(out, a, b, { top = 10.4, glazed = false, doors = false }, detail) {
  const A = a.inner;
  const B = b.inner;
  const high = Math.min(top, a.top - 0.4, b.top - 0.4);
  const color = glazed ? pane : louvre;
  // The panel may be twisted, so it is cut at the roof, whose edge lies on it, and between.
  const cuts = detail > 1 ? [foundation, 0, 3, 6, deck, high] : [foundation, deck, high];
  for (let i = 1; i < cuts.length; i++)
    face(out, glazed ? 'glass' : 'steel', B(cuts[i - 1]), A(cuts[i - 1]), A(cuts[i]), B(cuts[i]), color);
  if (detail < 2) return;
  const { span, d } = away([A(0)[0], A(0)[2]], [B(0)[0], B(0)[2]]);
  const n = [d[1], -d[0]];
  const point = (t, y, off) => {
    const p = mix(A(y), B(y), t);
    return [p[0] + n[0] * off, y, p[2] + n[1] * off];
  };
  const bar = (t0, t1, y0, y1, off, tint) =>
    face(out, 'steel', point(t1, y0, off), point(t0, y0, off), point(t0, y1, off), point(t1, y1, off), tint);
  const pitch = glazed ? 1.55 : 1.1;
  for (let y = pitch; y < high - 0.3; y += pitch) bar(0.02, 0.98, y, y + 0.09, 0.04, slat);
  if (doors && span > 2.5)
    for (const t of [0.3, 0.5, 0.7]) bar(t - 0.012, t + 0.012, foundation, 2.4, 0.05, steel);
}

function roofPlane(out, rings, y, color) {
  const points = rings.flat();
  const holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const indices = earcut(points.flat(), holes);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
    const winding = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(winding) < 1e-3) continue;
    const corners = [a, ...(winding > 0 ? [b, c] : [c, b])].map(([x, z]) => [x, y, z]);
    tri(out, 'roof', ...corners, color);
  }
}

/** Vertical face over the line a→b, seen from the side on the left of the way. */
function upright(out, slotName, a, b, y0, y1, color, off = 0) {
  const { d } = away(a, b);
  const p = step(a, [d[1], -d[0]], off);
  const q = step(b, [d[1], -d[0]], off);
  quad4(out, slotName, [q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], color);
}

/** The recessed entrance: glass front, dotted panel, dark roof between the two horned walls. */
function entrance(out, west, eastEdge, detail) {
  const { ceiling, panel } = hall;
  const side = (a, b) => upright(out, 'concrete', a, b, foundation, panel, inside);
  side(west, hall.west);
  side(hall.east, eastEdge);
  upright(out, 'glass', hall.west, hall.east, foundation, ceiling + 0.1, pane);
  upright(out, 'steel', hall.west, hall.east, ceiling + 0.1, panel, steel);
  const { span, d } = away(hall.west, hall.east);
  const on = (s) => step(hall.west, d, s);
  if (detail > 0) {
    const bars = [0, 5, 9, 9][detail];
    for (let i = 1; i < bars; i++) {
      const s = (span * i) / bars;
      upright(out, 'steel', on(s - 0.06), on(s + 0.06), foundation, ceiling, steel, 0.06);
    }
    upright(out, 'steel', hall.west, hall.east, 2.7, 2.86, steel, 0.1);
  }
  if (detail > 1) {
    // White dots on the gray panel, in the loose clusters of the photographs.
    for (let i = 0; i < 34; i++) {
      const s = 1.2 + ((i * 7.31) % (span - 5.4));
      const y = ceiling + 1.1 + ((i * 1.73) % 2.7);
      const r = 0.1 + ((i * 5) % 7) * 0.028;
      const [x, z] = step(on(s), [d[1], -d[0]], 0.05);
      const ring = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI * k) / 3;
        return [x - d[0] * r * Math.cos(a), y + r * Math.sin(a), z - d[1] * r * Math.cos(a)];
      });
      fan(out, 'glass', ring, dots);
    }
  }
  // Dark roof, its edge swinging out from behind the left wall and along the right one.
  const edge = [
    [-14.6, -68.8],
    [-17.2, -71.4],
    [-20.4, -73.4],
    [-24, -74.2],
    [-27.8, -73.9],
    [-31.6, -72.4],
    [-33.6, -70.2],
  ];
  const back = [[-28.2, -64.02], [-14.4, -64.62]];
  const use = detail ? edge : edge.filter((_, i) => i % 2 === 0);
  const ring = [...use, ...back];
  const lid = (y, up) => {
    const middle = [-23, y, -67.2];
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const a = [p[0], y, p[1]];
      const b = [q[0], y, q[1]];
      if (up) tri(out, 'steel', middle, a, b, steelDark);
      else tri(out, 'steel', middle, b, a, steelDark);
    });
  };
  lid(ceiling, false);
  lid(ceiling + 0.35, true);
  for (let i = 1; i < use.length; i++) upright(out, 'steel', use[i], use[i - 1], ceiling, ceiling + 0.35, steelDark);
}

function walkway(out, detail) {
  const { bottom, top } = canopy;
  const keep = (line) => (detail > 1 ? line : line.filter((_, i) => [0, 3, 7].includes(i)));
  const left = keep(canopy.left);
  const right = keep(canopy.right);
  const at = ([x, z], y) => [x, y, z];
  for (let i = 1; i < left.length; i++) {
    const [a, b, c, d] = [left[i - 1], left[i], right[i], right[i - 1]];
    face(out, 'steel', at(a, top), at(d, top), at(c, top), at(b, top), slat);
    face(out, 'steel', at(a, bottom), at(b, bottom), at(c, bottom), at(d, bottom), slat);
    upright(out, 'steel', b, a, bottom, top, steel);
    upright(out, 'steel', d, c, bottom, top, steel);
  }
  upright(out, 'steel', left[0], right[0], bottom, top, steel);
  upright(out, 'steel', right.at(-1), left.at(-1), bottom, top, steel);
  if (!detail) return;
  const r = 0.06;
  canopy.left.forEach((l, i) => {
    if (i > 6) return;
    const p = canopy.right[i];
    for (const t of i % 2 ? [0.1, 0.9] : [0.1, 0.5, 0.9]) {
      const [x, z] = mix(l, p, t);
      const back = i === 0 ? 0.35 : 0;
      abox(out, 'steel', [x - r, -1.2, z + back - r], [x + r, bottom, z + back + r], post, { bottom: false });
    }
  });
}

const GLAZED = {
  '37-38': { glazed: true, top: 13, doors: true },
  '39-39': { glazed: true, top: 14.8 },
};

function museum(out, detail) {
  const lines = walls.map((wall) => rulings(wall, detail));
  walls.forEach((wall, i) => {
    drawWall(out, wall, lines[i].list, detail);
    joints(out, wall, lines[i], detail);
  });
  // Close the gaps, and collect the edge of the roof on the way round.
  const ring = [];
  walls.forEach((wall, i) => {
    const next = (i + 1) % walls.length;
    const open = wall.start.open ?? 0;
    for (const r of lines[i].list) if (r.s >= open - 1e-6) ring.push([r.inner(deck)[0], r.inner(deck)[2]]);
    const from = wall.path.at(-1);
    const to = walls[next].path[0];
    if (from === 16) {
      const a = lines[i].list.at(-1).inner(0);
      const b = lines[next].list.find((r) => r.s >= walls[next].start.open - 1e-6).inner(0);
      entrance(out, [a[0], a[2]], [b[0], b[2]], detail);
      ring.push(hall.west, hall.east);
      return;
    }
    slot(out, lines[i].list.at(-1), lines[next].list[0], GLAZED[`${from}-${to}`] ?? {}, detail);
  });
  roofPlane(out, [ring], deck, roofing);
  for (const { height, parts } of roofBlocks) {
    for (const rings of parts) {
      roofPlane(out, rings, height, roofing);
      rings[0].forEach((a, i) => {
        const b = rings[0][(i + 1) % rings[0].length];
        upright(out, 'concrete', a, b, deck - 0.05, height, white);
      });
    }
  }
  walkway(out, detail);
  const wallAt = (from) => lines[walls.findIndex((w) => w.path[0] === from)];
  // The court's windows: the long one of the upper floor, the restaurant's, and the low opening.
  window(out, wallAt(39), 6.6, 17.4, 9.75, 11.4, 6, detail);
  window(out, wallAt(38), 8, 15.8, 8.7, 10.9, 3, detail);
  window(out, wallAt(36), 8.9, 14.4, -2.6, 2, 4, detail);
  if (!detail) return;
  // The wall end that rises behind the left horn.
  const fin = [
    [-14.8, 19.4],
    [-15.6, 18.6],
    [-16.8, 17.9],
    [-18.2, 17.4],
  ];
  const [near, far] = [-63.6, -62.9];
  for (let i = 1; i < fin.length; i++) {
    const [[x0, y0], [x1, y1]] = [fin[i - 1], fin[i]];
    quad4(out, 'concrete', [x0, deck, near], [x1, deck, near], [x1, y1, near], [x0, y0, near], white);
    quad4(out, 'concrete', [x1, deck, far], [x0, deck, far], [x0, y0, far], [x1, y1, far], white);
    quad4(out, 'concrete', [x0, y0, near], [x1, y1, near], [x1, y1, far], [x0, y0, far], rim);
  }
  const [x0, y0] = fin[0];
  const [x1, y1] = fin.at(-1);
  quad4(out, 'concrete', [x0, deck, far], [x0, deck, near], [x0, y0, near], [x0, y0, far], white);
  quad4(out, 'concrete', [x1, deck, near], [x1, deck, far], [x1, y1, far], [x1, y1, near], white);
  if (detail < 2) return;
  // Skylights on the flat roofs.
  abox(out, 'glass', [-76.3, 12.88, -46.2], [-73.9, 13.1, -21.5], paneLight, { bottom: false });
  abox(out, 'glass', [-6.9, 13.08, -44.2], [-4.8, 13.3, -14.2], paneLight, { bottom: false });
}

const level = (detail, maxTriangles) =>
  layered(outward((out) => museum(out, detail), { grade: -2, maxTriangles }), { over: LAYERS, grade: -2 });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 16000);
