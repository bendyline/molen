/**
 * The Bangladesh Military Museum: a clear lattice dome at the edge of a pool, a long curved gallery
 * clad in stone tiles that floats over a glazed ground floor, stepped wedge walls west of the dome
 * and a planted ring of brick round the lake at the east end. Sizes in metres; y = 0 is the pool
 * water and the entrance paving, the origin is the mapped middle of the dome, +Z faces the avenue
 * and +X is west. Front, lake end and ring were fitted to open photographs, see
 * reference-rights/open-review.md. The rest follows the mapped outlines in exterior-layout.json.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import layout from '../exterior-layout.json' with { type: 'json' };

export const surfaces = {
  tiles: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dome panes, window glass and skylight',
    roughness: 0.28,
    metallic: 0.08,
  },
};
const tile = rgb('bebbb1');
const joint = rgb('77756e');
const pale = rgb('cbc9c0');
const soffit = rgb('8f8e88');
const deck = rgb('8f908b');
const glazing = rgb('34423f');
const mullion = rgb('59645f');
const rib = rgb('d3d6d1');
const node = rgb('b9bdb8');
const panes = ['7fa39f', '8db0aa', '9bbab3', '759995', '86aaa3', 'a5c1b9'].map(rgb);
const black = rgb('3a3f3e');
const paving = rgb('b7b4ab');
const red = rgb('9c4a37');
const grass = rgb('6f8550');
const vine = rgb('6b6d42');
const walk = rgb('b9ada0');
const fascia = rgb('b4b6b0');
const emblem = rgb('c9a94a');
const emblemGreen = rgb('2d5a40');

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/**
 * Emits a closed body whose faces run one way round, turned so that they look outward. `color` is
 * one tint or a list with one for each face.
 */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  faces.forEach((p, i) =>
    face(out, slot, volume > 0 ? p : p.toReversed(), Array.isArray(color[0]) ? color[i] : color),
  );
}

function triangles(ring) {
  const flat = earcut(ring.flat());
  const list = [];
  for (let i = 0; i < flat.length; i += 3) {
    const [a, b, c] = flat.slice(i, i + 3);
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    // Points on one straight wall give slivers without area.
    if (Math.abs(turn) > 1e-3) list.push(turn < 0 ? [a, c, b] : [a, b, c]);
  }
  return list;
}
const area = (ring) =>
  ring.reduce((sum, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return sum + a * d - b * c;
  }, 0);

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color, top = color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  const tints = faces.map(() => color);
  for (const [a, b, c] of triangles(ring)) {
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
    tints.push(color, top);
  }
  body(out, slot, faces, tints);
}
const upright = (x, z, y) => [x, y, z];

/** A plan outline that runs with its outside on the left, so that offsets grow outward. */
const outline = (ring) => (area(ring) < 0 ? ring : ring.toReversed());

function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const normal = (s, t) => {
      const [x, z] = [t[0] - s[0], t[1] - s[1]];
      const l = Math.hypot(x, z);
      return [-z / l, x / l];
    };
    const [n, m] = [normal(a, p), normal(p, b)];
    const k = d / (1 + n[0] * m[0] + n[1] * m[1]);
    return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k];
  });
}

const slab = (out, slot, ring, y0, y1, color, top) =>
  extrude(out, slot, ring, upright, y0, y1, color, top);

function block(out, slot, lo, hi, color) {
  slab(
    out,
    slot,
    [
      [lo[0], lo[2]],
      [hi[0], lo[2]],
      [hi[0], hi[2]],
      [lo[0], hi[2]],
    ],
    lo[1],
    hi[1],
    color,
  );
}

/** Oval rings [x, y, z, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, rings, sides, color, shift = 0) {
  const rows = rings.map(([x, y, z, a, b = a]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + shift)) / sides;
      return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
    }),
  );
  const faces = [];
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
    }
  for (let i = 2; i < sides; i++) {
    faces.push([rows[0][0], rows[0][i], rows[0][i - 1]]);
    faces.push([rows.at(-1)[0], rows.at(-1)[i - 1], rows.at(-1)[i]]);
  }
  body(out, slot, faces, color);
}

/** A bar with three or four sides between two points. */
function bar(out, slot, a, b, size, color, sides = 4) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    Array.from({ length: sides }, (_, i) => {
      const t0 = (2 * Math.PI * (i + 0.5)) / sides;
      const [m0, m1] = [Math.SQRT2 * Math.cos(t0), Math.SQRT2 * Math.sin(t0)];
      return c.map((v, k) => v + m0 * s[k] + m1 * t[k]);
    });
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...p.map((_, i) => [p[i], p[(i + 1) % sides], q[(i + 1) % sides], q[i]]),
    ],
    color,
  );
}
const relief = (out, slot, at, ring, d0, d1, color) =>
  extrude(out, slot, ring, (u, y, d) => at(u, y, d), d0, d1, color);

/** A wall seen from its corner: `at(distance from the corner, height, distance outward)`. */
function plane(corner, end, outside) {
  const length = Math.hypot(end[0] - corner[0], end[1] - corner[1]);
  const e = [(end[0] - corner[0]) / length, (end[1] - corner[1]) / length];
  let n = [e[1], -e[0]];
  if (n[0] * (outside[0] - corner[0]) + n[1] * (outside[1] - corner[1]) < 0) n = [-n[0], -n[1]];
  const at = (u, y, d = 0) => [
    corner[0] + e[0] * u + n[0] * d,
    y,
    corner[1] + e[1] * u + n[1] * d,
  ];
  return { at, e, n, length, plan: (u, d) => [at(u, 0, d)[0], at(u, 0, d)[2]] };
}
/** A thin flat strip on such a wall, facing outward. */
function stripe(out, slot, { at, n }, u0, u1, y0, y1, d, color) {
  const p = [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)];
  const m = normalFor(p[0], p[1], p[2]);
  face(out, slot, m[0] * n[0] + m[2] * n[1] > 0 ? p : p.toReversed(), color);
}

const add = ([x, z], [a, b], k) => [x + a * k, z + b * k];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Straight-line steps through a table of [position, value] rows. */
function along(table) {
  return (x) => {
    if (x <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++)
      if (x <= table[i][0]) {
        const [a, b] = [table[i - 1], table[i]];
        return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
      }
    return table.at(-1)[1];
  };
}
const foot = -6.4;
const { dome, gallery, wing, wedges, west, annex, canopy, skylight, ring } = layout;
const topAt = along(gallery.top);
const underAt = along(gallery.underside);
const leanAt = along(gallery.lean);

/**
 * A closed body on a plan outline with its own top, bottom and lean at each corner. The roof lies
 * behind a low parapet when `rim` is set. Returns the wall faces, for the joints between tiles.
 */
function volume(out, slot, corners, { rim = 0, color = tile, under = soffit, top = deck } = {}) {
  const list = area(corners.map((c) => c.at)) < 0 ? corners : corners.toReversed();
  const plan = list.map((c) => c.at);
  const grown = offset(plan, 1);
  const upper = list.map(({ at, lean = 0, shift }, i) =>
    shift ? [at[0] + shift[0], at[1] + shift[1]] : add(at, [grown[i][0] - at[0], grown[i][1] - at[1]], lean),
  );
  const low = list.map((c) => [c.at[0], c.y0, c.at[1]]);
  const high = list.map((c, i) => [upper[i][0], c.y1, upper[i][1]]);
  const faces = [];
  const tints = [];
  const push = (tint, ...points) => {
    faces.push(points);
    tints.push(tint);
  };
  const n = list.length;
  for (let i = 0; i < n; i++) push(color, low[(i + 1) % n], low[i], high[i], high[(i + 1) % n]);
  for (const [a, b, c] of triangles(plan)) push(under, low[c], low[b], low[a]);
  let deckRing = high;
  if (rim) {
    const inner = offset(upper, -rim).map(([x, z], i) => [x, list[i].y1, z]);
    deckRing = inner.map(([x, y, z]) => [x, y - 0.6, z]);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      push(pale, high[k], high[i], inner[i], inner[k]);
      push(color, inner[k], inner[i], deckRing[i], deckRing[k]);
    }
  }
  for (const [a, b, c] of triangles(deckRing.map(([x, , z]) => [x, z])))
    push(top, deckRing[a], deckRing[b], deckRing[c]);
  body(out, slot, faces, tints);
  const find = ([x, z]) =>
    list.findIndex(({ at }) => Math.abs(at[0] - x) + Math.abs(at[1] - z) < 1e-6);
  /** The wall along some corners: its lower and upper points and which side is outside. */
  const wall = (points) => {
    const ids = points.map(find);
    return {
      low: ids.map((i) => low[i]),
      high: ids.map((i) => high[i]),
      side: (ids[0] + 1) % n === ids[1] ? -1 : 1,
    };
  };
  return { low, high, wall };
}

/** Upright tile joints and staggered bed joints on the wall between corner points. */
function tiles(out, q, { low: lows, high: highs, side }) {
  if (!q.tile) return;
  const [w, h, t] = q.tile;
  const lengths = [0];
  for (let i = 1; i < lows.length; i++)
    lengths.push(lengths.at(-1) + Math.hypot(lows[i][0] - lows[i - 1][0], lows[i][2] - lows[i - 1][2]));
  const total = lengths.at(-1);
  const segment = (u) => {
    let i = 1;
    while (i < lengths.length - 1 && u > lengths[i]) i++;
    return i;
  };
  const point = (u, y, d) => {
    const i = segment(u);
    const k = (u - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    const [a, b] = [mix(lows[i - 1], lows[i], k), mix(highs[i - 1], highs[i], k)];
    const v = Math.min(y / (b[1] - a[1]), 1);
    const p = mix(a, b, v);
    const e = [lows[i][0] - lows[i - 1][0], lows[i][2] - lows[i - 1][2]];
    const l = Math.hypot(...e);
    return [p[0] + (e[1] / l) * d, p[1], p[2] - (e[0] / l) * d];
  };
  const rise = (u) => point(u, 1e6, 0)[1] - point(u, 0, 0)[1];
  const strip = (a, b, c, d) => {
    const m = normalFor(a, b, c);
    const i = segment(total / 2);
    const e = [lows[i][0] - lows[i - 1][0], lows[i][2] - lows[i - 1][2]];
    const outer = (m[0] * e[1] - m[2] * e[0]) * side > 0;
    face(out, 'tiles', outer ? [a, b, c, d] : [d, c, b, a], joint);
  };
  const d = 0.05 * side;
  const count = Math.round(total / w);
  const step = total / count;
  for (let c = 0; c <= count; c++) {
    const u = c * step;
    if (c > 0 && c < count) {
      const r = rise(u);
      strip(point(u - t / 2, 0.05, d), point(u + t / 2, 0.05, d), point(u + t / 2, r - 0.05, d), point(u - t / 2, r - 0.05, d));
    }
    if (c === count) break;
    const r = Math.min(rise(u), rise(u + step));
    for (let y = h * (c % 2 ? 0.55 : 1.05); y < r - 0.25; y += h)
      strip(point(u + t / 2, y, d), point(u + step - t / 2, y, d), point(u + step - t / 2, y + t, d), point(u + t / 2, y + t, d));
  }
}

/** A window that nearly fills an end wall, inside a deep frame clad in tiles. */
function framed(out, q, { low, high, side }, { depth, sides, sill, head, step }) {
  const [i, k] = side > 0 ? [0, 1] : [1, 0];
  const [bl, br, tr, tl] = [low[k], low[i], high[i], high[k]];
  const n = normalFor(bl, br, tr);
  const out3 = (p, d) => p.map((v, i) => v + n[i] * d);
  const at = (u, v) => mix(mix(bl, br, u), mix(tl, tr, u), v);
  const inner = [at(sides[0], sill), at(1 - sides[1], sill), at(1 - sides[1], 1 - head), at(sides[0], 1 - head)];
  const outer = [bl, br, tr, tl];
  const faces = [];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const [a, b, c, d] = [outer[i], outer[k], inner[k], inner[i]];
    faces.push([a, b, c, d].map((p) => out3(p, depth)));
    faces.push([d, c, b, a].map((p) => out3(p, -0.1)));
    faces.push([out3(b, depth), out3(a, depth), out3(a, -0.1), out3(b, -0.1)]);
    faces.push([out3(d, depth), out3(c, depth), out3(c, -0.1), out3(d, -0.1)]);
  }
  body(out, 'tiles', faces, tile);
  const glass = inner.map((p) => out3(p, 0.06));
  face(out, 'glass', glass, glazing);
  if (!q.bars) return { at, n };
  const count = Math.round(Math.hypot(br[0] - bl[0], br[2] - bl[2]) / step);
  for (let i = 1; i < count; i++) {
    const [a, b] = [mix(glass[0], glass[1], i / count), mix(glass[3], glass[2], i / count)];
    bar(out, 'frame', a, b, 0.09, mullion, 3);
  }
  bar(out, 'frame', mix(glass[0], glass[3], 0.36), mix(glass[1], glass[2], 0.36), 0.08, mullion, 3);
  return { at, n };
}

/** Whether a point lies inside the tile-clad bodies, where the dome is hidden. */
const inside = (plan, [x, z]) => {
  let hit = false;
  for (let i = 0, j = plan.length - 1; i < plan.length; j = i++) {
    const [[a, b], [c, d]] = [plan[i], plan[j]];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};

function latticeDome(out, q) {
  const [cx, cz] = dome.center;
  const at = (elevation, turn, r = dome.radius) => {
    const e = (elevation * Math.PI) / 180;
    return [
      cx + r * Math.cos(e) * Math.sin(turn),
      dome.centerY + r * Math.sin(e),
      cz + r * Math.cos(e) * Math.cos(turn),
    ];
  };
  const rows = q.far ? dome.farRows : dome.rows;
  const rings = rows.map(([elevation, count], j) =>
    Array.from({ length: count }, (_, i) => {
      const turn = (2 * Math.PI * (i + (j % 2) / 2)) / count;
      return { turn, p: at(elevation, turn) };
    }),
  );
  const faces = [];
  const tints = [];
  const edges = [];
  const tone = (a, b) => panes[(a * 7 + b * 5 + ((a * b) % 3)) % panes.length];
  for (let j = 0; j + 1 < rings.length; j++) {
    const [low, high] = [rings[j], rings[j + 1]];
    const L = (i) => low[i % low.length].p;
    const H = (i) => high[i % high.length].p;
    const lt = (i) => low[i % low.length].turn + 2 * Math.PI * Math.floor(i / low.length);
    const ht = (i) => high[i % high.length].turn + 2 * Math.PI * Math.floor(i / high.length);
    let a = 0;
    let b = 0;
    if (high.length === 1) {
      for (a = 0; a < low.length; a++) {
        faces.push([L(a), L(a + 1), H(0)]);
        tints.push(tone(j, a));
        edges.push([L(a), L(a + 1)], [L(a), H(0)]);
      }
      continue;
    }
    // Start with the upper node nearest to the first lower one.
    while (Math.abs(ht(b) - lt(0)) > Math.abs(ht(b + 1) - lt(0))) b++;
    const start = b;
    while (a < low.length || b < start + high.length) {
      edges.push([L(a), H(b)]);
      const lower =
        b >= start + high.length || (a < low.length && lt(a + 1) - lt(0) <= ht(b + 1) - ht(start) + 1e-9);
      if (lower) {
        faces.push([L(a), L(a + 1), H(b)]);
        edges.push([L(a), L(a + 1)]);
        a++;
      } else {
        faces.push([L(a), H(b + 1), H(b)]);
        b++;
      }
      tints.push(tone(j, a + b));
    }
  }
  const base = rings[0].map(({ p }) => p);
  for (let i = 2; i < base.length; i++) {
    faces.push([base[0], base[i], base[i - 1]]);
    tints.push(black);
  }
  body(out, 'glass', faces, tints);
  const [bx, bz] = dome.center;
  turned(out, 'granite', [[bx, foot, bz, 18.35], [bx, dome.base, bz, 18.35]], q.far ? 16 : 36, black, 0.5);
  if (!q.ribs) return;
  turned(out, 'frame', [[bx, dome.base - 0.05, bz, 18.6], [bx, dome.base + 0.2, bz, 18.6]], 36, node);
  const hidden = ([x, y, z]) =>
    (y < 14.3 && inside(gallery.body, [x, z])) ||
    wedges.some((w) => y < Math.min(...w.corners.map((c) => c.y1)) - 0.2 && inside(w.corners.map((c) => c.at), [x, z]));
  for (const [a, b] of edges)
    if (!hidden(a) || !hidden(b)) bar(out, 'frame', a, b, q.ribs, rib, q.fine ? 4 : 3);
  if (!q.fine) return;
  for (const row of rings)
    for (const { p } of row) {
      if (hidden(p) || p[1] < dome.base + 0.3) continue;
      const e = [p[0] - cx, p[1] - dome.centerY, p[2] - cz].map((v) => v / dome.radius);
      bar(out, 'frame', p.map((v, i) => v - e[i] * 0.05), p.map((v, i) => v + e[i] * 0.13), 0.42, node, 6);
    }
}

/** Points added on the straight parts, so that a leaning wall follows its joints closely. */
const refine = (points, step) =>
  points.flatMap((p, i) => {
    if (i === points.length - 1) return [p];
    const next = points[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(next[0] - p[0], next[1] - p[1]) / step));
    return Array.from({ length: n }, (_, k) => mix(p, next, k / n));
  });

function longGallery(out, q) {
  const north = q.far
    ? gallery.north.filter((_, i) => i % 2 === 0)
    : refine(gallery.north, q.tile ? 2.6 : 99);
  const corner = ([x, z], lean) => ({ at: [x, z], lean, y0: underAt(x), y1: topAt(x) });
  const n = north.map((p, i) => ({
    ...corner(p, leanAt(p[0])),
    ...(i === 0 ? { shift: [0.85, 0.8] } : {}),
  }));
  const southLine = q.far
    ? gallery.south.filter((_, i) => i % 2 === 1 || i < 6)
    : refine(gallery.south, q.tile ? 3.2 : 99);
  const south = southLine.map((p) => corner(p, p[0] < -80 ? 0 : 0.9));
  const { wall } = volume(out, 'tiles', [...n, ...gallery.inside.map((p) => corner(p, 0)), ...south], {
    rim: q.far ? 0 : 0.45,
  });
  tiles(out, q, wall(north));
  for (const [i, k] of gallery.tiledSouth) tiles(out, q, wall(refine(gallery.south.slice(i, k + 1), 3.2)));
  // The end over the lake: a window in a wide tile-clad frame.
  const { at, n: m } = framed(out, q, wall([north[0], gallery.south.at(-1)]), {
    depth: 0.9,
    sides: [0.05, 0.09],
    sill: 0.12,
    head: 0.1,
    step: 1.9,
  });
  if (q.fine) {
    const c = at(0.6, 0.6);
    for (const [r, d, tint] of [
      [1.4, 0.2, emblem],
      [1.22, 0.24, emblemGreen],
      [0.55, 0.28, emblem],
    ]) {
      const [p, s] = [d - 0.06, d].map((k) => c.map((v, i) => v + m[i] * k));
      bar(out, 'frame', p, s, r * Math.SQRT2, tint, 20);
    }
  }
}

function lowWing(out, q) {
  const { wall } = volume(out, 'tiles', wing.corners, { rim: q.far ? 0 : 0.4 });
  const front = wing.corners.slice(0, wing.frontCount + 1).map((c) => c.at);
  tiles(out, q, wall(front.slice(0, -1)));
  framed(out, q, wall(front.slice(-2)), {
    depth: 0.8,
    sides: [0.12, 0.05],
    sill: 0.09,
    head: 0.1,
    step: 1.7,
  });
}

/** The part of a wall above a level. */
const above = ({ low, high, side }, y) => ({
  low: low.map((p, i) => mix(p, high[i], (y - p[1]) / (high[i][1] - p[1]))),
  high,
  side,
});

function wedgeWalls(out, q) {
  for (const w of wedges) {
    const { wall } = volume(out, 'tiles', w.corners, { rim: q.far ? 0 : 0.4 });
    const between = (ids) => wall(ids.map((i) => w.corners[i].at));
    for (const ids of w.tiled) tiles(out, q, above(between(ids), w.visibleFrom));
    if (w.window)
      framed(out, q, above(between(w.window), 0.25), {
        depth: 0.7,
        sides: [0.06, 0.06],
        sill: 0.12,
        head: 0.09,
        step: 1.8,
      });
  }
  const { wall } = volume(
    out,
    'tiles',
    west.map((at) => ({ at, y0: foot, y1: 14.25 })),
    { rim: q.far ? 0 : 0.4 },
  );
  tiles(out, q, above(wall(west.slice(0, 3)), 0.3));
}

function groundFloor(out, q) {
  const plan = gallery.groundFloor;
  if (q.far) slab(out, 'glass', plan.filter((_, i) => i % 2 === 0), foot, 5.7, glazing);
  else slab(out, 'tiles', plan, foot, 5.7, pale);
  const glazed = (points, y0, y1, outside) => {
    for (let i = 1; i < points.length; i++) {
      const p = plane(points[i - 1], points[i], add(points[i], outside, 50));
      const [a, b] = [0.02, p.length - 0.02];
      relief(out, 'glass', p.at, [[a, y0], [b, y0], [b, y1], [a, y1]], -0.05, 0.08, glazing);
      if (!q.bars) continue;
      for (let u = 1.2; u < p.length - 0.6; u += 2.4)
        stripe(out, 'frame', p, u - 0.05, u + 0.05, y0, y1 - 0.02, 0.12, mullion);
      stripe(out, 'frame', p, 0.1, p.length - 0.1, 2.55, 2.67, 0.12, mullion);
    }
    if (q.bars)
      for (const [x, z] of points) bar(out, 'frame', [x, y0, z], [x, y1, z], 0.24, mullion);
  };
  const at = (list) => list.map((i) => plan[i]);
  if (!q.far) {
    glazed(at(gallery.glazedNorth), 0.15, 5.45, [0, 1]);
    glazed(at(gallery.glazedSouth), 0.15, 5.45, [0, -1]);
    slab(out, 'granite', gallery.paving, foot, 0.08, paving);
  }
  // The four leaning columns.
  const northAt = along(gallery.north);
  for (const x of gallery.columns) {
    const z = northAt(x);
    const ring = (y, shift) =>
      [
        [-0.48, -0.48],
        [0.48, -0.48],
        [0.48, 0.48],
        [-0.48, 0.48],
      ].map(([a, b]) => [x + a, y, z - 1.75 + shift + b]);
    const [a, b] = [ring(0, 0), ring(5.7, 0.9)];
    body(
      out,
      'tiles',
      [a, b.toReversed(), ...a.map((_, i) => [a[(i + 1) % 4], a[i], b[i], b[(i + 1) % 4]])],
      pale,
    );
  }
}

function roofParts(out, q) {
  const top = (x) => topAt(x) - 0.6;
  // The long glass lens between the two curving roofs.
  const [near, far] = [skylight.north, skylight.south];
  const faces = [];
  const line = near.map((p, i) => [p, far[i]]);
  const rows = line.map(([[a, b], [c, d]]) => {
    const [y, ridge] = [top(a), top(a) + skylight.rise];
    return [
      [a, y - 0.5, b],
      [a, y + 0.35, b],
      [(a + c) / 2, ridge, (b + d) / 2],
      [c, y + 0.35, d],
      [c, y - 0.5, d],
    ];
  });
  for (let i = 1; i < rows.length; i++)
    for (let k = 0; k < 5; k++)
      faces.push([rows[i - 1][k], rows[i][k], rows[i][(k + 1) % 5], rows[i - 1][(k + 1) % 5]]);
  for (const [r, flip] of [
    [rows[0], false],
    [rows.at(-1), true],
  ])
    for (let k = 2; k < 5; k++) faces.push(flip ? [r[0], r[k], r[k - 1]] : [r[0], r[k - 1], r[k]]);
  body(out, 'glass', faces, panes[3]);
  if (q.bars)
    for (let i = 1; i < rows.length; i++) {
      const steps = Math.round(Math.abs(rows[i][0][0] - rows[i - 1][0][0]) / 2.6);
      for (let k = 0; k < steps; k++) {
        const [a, b, c] = [1, 2, 3].map((j) => mix(rows[i - 1][j], rows[i][j], k / steps));
        bar(out, 'frame', a, b, 0.12, rib, 3);
        bar(out, 'frame', b, c, 0.12, rib, 3);
      }
    }
  if (!q.fine) return;
  block(out, 'frame', [-24, 13.9, -2.4], [-20.2, 15.9, 0.4], fascia);
  for (const [x, z, h] of gallery.masts) {
    const y = top(x);
    turned(out, 'frame', [[x, y - 0.1, z, 0.07], [x, y + h, z, 0.04]], 6, mullion);
  }
}

function southwest(out, q) {
  const [x, z] = canopy.center;
  const r = canopy.radius;
  if (q.far) {
    const plan = annex.plan.filter((_, i) => i % 2 === 0);
    slab(out, 'glass', plan, foot, 4.9, glazing);
    slab(out, 'tiles', plan, 4.8, 5.9, tile, deck);
    turned(out, 'glass', [[x, 5.5, z, r], [x, 7.6, z, r - 0.6]], 10, panes[1]);
    return;
  }
  slab(out, 'tiles', annex.plan, foot, 0.4, paving);
  slab(out, 'glass', offset(outline(annex.plan), -0.5), 0.3, 4.9, glazing);
  slab(out, 'tiles', annex.plan, 4.8, 5.9, tile, deck);
  if (q.bars) {
    const edge = annex.plan.slice(0, annex.outer);
    for (let i = 1; i < edge.length; i++) {
      const p = plane(edge[i - 1], edge[i], add(edge[i], [edge[i][0] - 0, edge[i][1] + 30], 4));
      const count = Math.max(1, Math.round(p.length / 2.6));
      for (let k = 0; k < count; k++) {
        const u = ((k + 0.5) * p.length) / count;
        stripe(out, 'frame', p, u - 0.06, u + 0.06, 0.4, 4.8, -0.44, mullion);
      }
    }
  }
  const sides = 28;
  turned(out, 'glass', [[x, 5.5, z, r - 0.35], [x, 7.05, z, r - 0.35]], sides, glazing);
  turned(out, 'frame', [[x, 6.9, z, r], [x, 7.35, z, r]], sides, fascia);
  turned(out, 'glass', [[x, 7.3, z, r - 0.6], [x, 7.6, z, r - 0.6], [x, 8.5, z, 0.5]], sides, panes[1]);
}

function lakeRing(out, q) {
  const [cx, cz] = ring.center;
  const height = along(ring.top);
  const at = (a, r, y) => {
    const t = (a * Math.PI) / 180;
    return [cx + r * Math.cos(t), y, cz + r * Math.sin(t)];
  };
  const steps = q.far ? 11 : Math.round((ring.end - ring.start) / q.ringStep);
  const angles = Array.from({ length: steps + 1 }, (_, i) => mix([ring.start], [ring.end], i / steps)[0]);
  /** A closed body along the ring from (radius, height at the angle) corners. */
  const band = (slot, corners, color, from = 0, to = steps, stops = angles) => {
    const rows = stops.slice(from, to + 1).map((a) => corners(a).map(([r, y]) => at(a, r, y)));
    const n = rows[0].length;
    const faces = [];
    const tints = [];
    const tint = (k) => (typeof color === 'function' ? color(k) : color);
    for (let i = 1; i < rows.length; i++)
      for (let k = 0; k < n; k++) {
        faces.push([rows[i - 1][k], rows[i][k], rows[i][(k + 1) % n], rows[i - 1][(k + 1) % n]]);
        tints.push(tint(k));
      }
    for (let k = 2; k < n; k++) {
      faces.push([rows[0][0], rows[0][k - 1], rows[0][k]], [rows.at(-1)[0], rows.at(-1)[k], rows.at(-1)[k - 1]]);
      tints.push(tint(-1), tint(-1));
    }
    body(out, slot, faces, tints);
  };
  /** The same angles with both ends drawn in, so that no two bodies end on one plane. */
  const within = (d, list = angles) =>
    list.map((a, i) => (i === 0 ? a + d : i === list.length - 1 ? a - d : a));
  const box = (r0, r1, y0, y1) => (a) => [
    [r0(a), y0(a)],
    [r1(a), y0(a)],
    [r1(a), y1(a)],
    [r0(a), y1(a)],
  ];
  const level = (y) => () => y;
  const over = (d) => (a) => height(a) + d;
  const near = along(ring.inner);
  const far = along(ring.outer);
  const inner = (d) => (a) => near(a) + d;
  const outer = (d) => (a) => far(a) + d;
  const rooms = (d) => inner(ring.roomDepth + d);
  band('granite', box(level(ring.lakeEdge), outer(-0.5), level(foot), level(ring.floor)), paving, 0, steps, within(0.9));
  // The rooms behind the arcade in brick, with dark glass toward the lake.
  const first = angles.findIndex((a) => a >= ring.arcadeFrom);
  band('brick', box(rooms(0), outer(-0.6), level(foot + 0.05), over(-0.4)), red, 0, steps, within(0.5));
  if (!q.far && first > 0)
    band('brick', box(inner(0.4), rooms(0.2), level(foot + 0.1), over(-0.45)), red, 0, first, within(0.7));
  band(
    'tiles',
    box(inner(0), outer(0), over(-0.95), over(0)),
    q.far ? (k) => (k === 2 ? grass : k === 1 ? vine : fascia) : (k) => (k === 2 ? grass : fascia),
  );
  if (q.far) return;
  band('glass', box(rooms(-0.08), rooms(0.05), level(ring.floor + 0.2), over(-1)), glazing, first, steps, within(0.8));
  for (const { width: w, line } of ring.walks) {
    const middle = along(line);
    band('tiles', box((a) => middle(a) - w / 2, (a) => middle(a) + w / 2, over(-0.1), over(0.05)), walk, 0, steps, within(0.2));
  }
  // Hanging plants over both edges.
  const drop = (i, k) => [1, 1.7, 1.25, 1.95, 1.1, 1.55][(i * k) % 6];
  const parts = q.fine ? 3 : 1;
  const stops = Array.from({ length: steps * parts + 1 }, (_, i) =>
    mix([ring.start], [ring.end], i / (steps * parts))[0],
  );
  const ends = within(0.3, stops);
  for (let i = 0; i < steps * parts; i++) {
    band('roof', box(outer(-0.4), outer(0.14), over(-drop(i, 5)), over(0.45)), vine, i, i + 1, ends);
    band('roof', box(inner(-0.12), inner(0.4), over(-drop(i, 7) * 0.4), over(0.45)), vine, i, i + 1, ends);
  }
  const count = Math.round((((ring.end - ring.arcadeFrom) * Math.PI) / 180) * 39 / 7);
  for (let i = 0; i <= count; i++) {
    const a = ring.arcadeFrom + 1.2 + ((ring.end - ring.arcadeFrom - 2.4) * i) / count;
    const [x, , z] = at(a, near(a) + 0.9, 0);
    turned(out, 'tiles', [[x, ring.floor - 0.1, z, 0.42], [x, height(a) - 0.7, z, 0.42]], 4, pale, 0.5 - a / 90);
  }
  // Long openings in the outer brick wall and, close up, its pierced courses.
  for (const [a0, a1, y0, y1] of ring.openings) {
    const [i, k] = [a0, a1].map((a) => Math.round(((a - ring.start) / (ring.end - ring.start)) * steps));
    band('glass', box(outer(-0.7), outer(-0.54), level(y0), level(y1)), glazing, i, k);
  }
  if (!q.fine) return;
  for (let i = 0; i < steps; i++)
    for (let y = ring.floor + 0.9; y < Math.min(height(angles[i]), height(angles[i + 1])) - 2; y += 0.9)
      if (!ring.openings.some(([a, b, y0, y1]) => angles[i + 1] > a - 1 && angles[i] < b + 1 && y > y0 - 0.2 && y < y1 + 0.2)) {
        const [r, s] = [angles[i], angles[i + 1]].map(outer(-0.55));
        const p = [at(angles[i], r, y), at(angles[i + 1], s, y), at(angles[i + 1], s, y + 0.1), at(angles[i], r, y + 0.1)];
        const m = normalFor(p[0], p[1], p[2]);
        const [x, , z] = at(angles[i], 1, 0);
        face(out, 'brick', m[0] * (x - cx) + m[2] * (z - cz) > 0 ? p : p.toReversed(), black);
      }
}

function museum(out, q) {
  latticeDome(out, q);
  longGallery(out, q);
  lowWing(out, q);
  wedgeWalls(out, q);
  groundFloor(out, q);
  roofParts(out, q);
  southwest(out, q);
  lakeRing(out, q);
}

export const buildSkyline = (out) => museum(out, { far: true });
export const buildDistrict = (out) => museum(out, { ringStep: 18 });
export const buildStreet = (out) =>
  museum(out, { ribs: 0.17, bars: true, tile: [1.45, 3, 0.07], ringStep: 7 });
export const buildCloseup = (out) =>
  museum(out, { ribs: 0.15, fine: true, bars: true, tile: [0.72, 1.5, 0.045], ringStep: 5 });
