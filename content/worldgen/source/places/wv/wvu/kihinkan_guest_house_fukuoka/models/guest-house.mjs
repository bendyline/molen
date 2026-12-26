/** Original exterior of the two-storey 1910 Kihinkan Guest House in Fukuoka. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.81 },
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.61 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.16 },
};
const gray = rgb('a39c91');
const trim = rgb('b3aca0');
const light = rgb('d8d5c1');
const white = rgb('dedbcd');
const base = rgb('adafa1');
const slate = rgb('494b57');
const green = rgb('729386');
const rail = rgb('587468');
const glass = rgb('9ca9aa');
const shade = rgb('4f5653');

const CENTRE = 0.66;
const EAVE = 7.18;
const DECK = 10.05;
const DECK_INSET = 3.3;
const EAVE_REACH = 0.32;
/** Height of the main roof slope at a distance behind the wall line. */
const slopeAt = (inset) =>
  EAVE + ((inset + EAVE_REACH) * (DECK - EAVE)) / (DECK_INSET + EAVE_REACH);

function extents(ring) {
  return [
    Math.min(...ring.map((p) => p[0])),
    Math.min(...ring.map((p) => p[1])),
    Math.max(...ring.map((p) => p[0])),
    Math.max(...ring.map((p) => p[1])),
  ];
}
function block(out, slot, [ax, az, bx, bz], low, high, tint) {
  box(out, slot, [ax, low, az], [bx, high, bz], tint);
}
function hip(out, r, eave, rise, overhang, tint) {
  const [ax, az, bx, bz] = r;
  const p = [ax - overhang, eave, az - overhang],
    q = [bx + overhang, eave, az - overhang];
  const s = [ax - overhang, eave, bz + overhang],
    t = [bx + overhang, eave, bz + overhang];
  const mid = (az + bz) / 2,
    depth = (bz - az) * 0.37;
  const u = [Math.min(ax + depth, (ax + bx) / 2 - 0.15), eave + rise, mid];
  const v = [Math.max(bx - depth, (ax + bx) / 2 + 0.15), eave + rise, mid];
  quad4(out, 'slate', p, u, v, q, tint);
  quad4(out, 'slate', t, v, u, s, tint);
  tri(out, 'slate', s, u, p, tint);
  tri(out, 'slate', q, v, t, tint);
}
/** A vertical plane: u runs right seen from outside, `out` leaves the wall along its normal. */
const plane =
  ([nx, nz], [px, pz]) =>
  (u, y, off = 0) => [px + nx * off + nz * u, y, pz + nz * off - nx * u];

function panel(out, slot, at, [u0, u1], [y0, y1], off, tint) {
  quad4(out, slot, at(u0, y0, off), at(u1, y0, off), at(u1, y1, off), at(u0, y1, off), tint);
}
/** A raised strip on a plane: its face and four edges. */
function slab(out, slot, at, [u0, u1], [y0, y1], [o0, o1], tint) {
  panel(out, slot, at, [u0, u1], [y0, y1], o1, tint);
  quad4(out, slot, at(u1, y0, o1), at(u1, y0, o0), at(u1, y1, o0), at(u1, y1, o1), tint);
  quad4(out, slot, at(u0, y0, o0), at(u0, y0, o1), at(u0, y1, o1), at(u0, y1, o0), tint);
  quad4(out, slot, at(u0, y1, o1), at(u1, y1, o1), at(u1, y1, o0), at(u0, y1, o0), tint);
  quad4(out, slot, at(u0, y0, o0), at(u1, y0, o0), at(u1, y0, o1), at(u0, y0, o1), tint);
}
/** Green sash window: pale panes inside a painted frame with one mullion and one transom. */
function sash(out, at, u, y, w, h, detail) {
  const [u0, u1, y1] = [u - w / 2, u + w / 2, y + h];
  const bar = y + h * 0.68;
  if (!detail) {
    panel(out, 'glass', at, [u0, u1], [y, y1], 0.05, glass);
    return;
  }
  if (detail === 1) {
    panel(out, 'metal', at, [u0 - 0.1, u1 + 0.1], [y - 0.1, y1 + 0.1], 0.04, rail);
    panel(out, 'glass', at, [u0, u1], [y, y1], 0.08, glass);
    panel(out, 'metal', at, [u - 0.05, u + 0.05], [y, y1], 0.12, rail);
    panel(out, 'metal', at, [u0, u1], [bar - 0.04, bar + 0.04], 0.12, rail);
    return;
  }
  panel(out, 'glass', at, [u0, u1], [y, y1], 0.04, glass);
  for (const [a, b] of [
    [u0 - 0.1, u0],
    [u1, u1 + 0.1],
    [u - 0.05, u + 0.05],
  ])
    slab(out, 'metal', at, [a, b], [y - 0.1, y1 + 0.1], [0, 0.11], rail);
  for (const [a, b] of [
    [u0, u - 0.05],
    [u + 0.05, u1],
  ])
    for (const [low, high] of [
      [y - 0.1, y],
      [bar - 0.04, bar + 0.04],
      [y1, y1 + 0.1],
    ])
      slab(out, 'metal', at, [a, b], [low, high], [0, 0.1], rail);
}

/** Four slopes between two level rectangles, open at the top and the bottom. */
function slopes(out, slot, [ax, az, bx, bz], low, [cx, cz, dx, dz], high, tint) {
  quad4(out, slot, [ax, low, bz], [bx, low, bz], [dx, high, dz], [cx, high, dz], tint);
  quad4(out, slot, [bx, low, bz], [bx, low, az], [dx, high, cz], [dx, high, dz], tint);
  quad4(out, slot, [bx, low, az], [ax, low, az], [cx, high, cz], [dx, high, cz], tint);
  quad4(out, slot, [ax, low, az], [ax, low, bz], [cx, high, dz], [cx, high, cz], tint);
}
const grow = ([ax, az, bx, bz], by) => [ax - by, az - by, bx + by, bz + by];

/** Small gabled dormer on the main roof slope; `at` is the plane of the wall below it. */
function dormer(out, at, u, inset, w, low, high, detail) {
  const [u0, u1] = [u - w / 2, u + w / 2];
  const back = -inset - 2.1;
  slab(out, 'wall', at, [u0, u1], [low, high], [back, -inset], trim);
  if (detail) panel(out, 'glass', at, [u0 + 0.14, u1 - 0.14], [low + 0.16, high - 0.08], 0.04 - inset, glass);
  const [e0, e1, tip, front] = [u0 - 0.16, u1 + 0.16, high + 0.36, 0.14 - inset];
  tri(out, 'copper', at(e0, high, front), at(e1, high, front), at(u, tip, front), green);
  quad4(out, 'copper', at(e1, high, front), at(e1, high, back), at(u, tip, back), at(u, tip, front), green);
  quad4(out, 'copper', at(e0, high, back), at(e0, high, front), at(u, tip, front), at(u, tip, back), green);
  quad4(out, 'copper', at(e0, high, back), at(e1, high, back), at(e1, high, front), at(e0, high, front), green);
}

/** Centre bay over the porch: arched window, pediment and the square slate dome behind it. */
function frontCentre(out, wall, detail) {
  const x = CENTRE;
  const z = wall + 0.22;
  const width = 2.45;
  block(out, 'wall', [x - width, wall - 0.02, x + width, z], 3.9, 7.1, gray);
  const recess = z + 0.035;
  const half = 1.13;
  const sill = 4.24;
  const spring = 5.43;
  const slices = detail ? 10 : 6;
  const points = Array.from({ length: slices + 1 }, (_, i) => {
    const angle = (i * Math.PI) / slices;
    return [x + Math.cos(angle) * half, spring + Math.sin(angle) * 0.99, recess];
  });
  const [right] = points;
  const left = points.at(-1);
  quad4(out, 'glass', [x - half, sill, recess], [x + half, sill, recess], right, left, glass);
  for (let i = 0; i < slices; i++) {
    tri(out, 'glass', [x, spring, recess], points[i], points[i + 1], glass);
  }
  if (detail) {
    beamPath(out, 'wall', [[right[0], sill, recess], ...points, [left[0], sill, recess]], 0.2, 0.14, trim);
    for (const [offset, top] of [[-0.42, 6.33], [0.42, 6.33]]) {
      block(out, 'metal', [x + offset - 0.045, z, x + offset + 0.045, recess + 0.05], sill, top, rail);
    }
    block(out, 'metal', [x - half, z, x + half, recess + 0.05], spring - 0.045, spring + 0.045, rail);
    for (const side of [-1, 1])
      block(out, 'wall', [x + side * 1.92 - 0.24, z - 0.02, x + side * 1.92 + 0.24, z + 0.1], 4.13, 7.0, trim);
  }

  const reach = 2.75;
  const [low, trimZ] = [7.08, wall + EAVE_REACH + 0.12];
  const a = [x - reach, low + 0.12, trimZ];
  const b = [x + reach, low + 0.12, trimZ];
  const tip = [x, 8.02, trimZ];
  block(out, 'metal', [x - reach, wall, x + reach, trimZ], low - 0.1, low + 0.12, green);
  tri(out, 'wall', a, b, tip, gray);
  quad4(out, 'copper', b, [b[0], b[1], wall - 1.4], [tip[0], tip[1], wall - 1.4], tip, green);
  quad4(out, 'copper', [a[0], a[1], wall - 1.4], a, tip, [tip[0], tip[1], wall - 1.4], green);
  beamPath(out, 'copper', [a, tip, b], 0.16, 0.18, green);

  // The dome springs behind the pediment and curves in on the front and both sides.
  const [foot, rise, curve, back] = [7.4, 2.45, 1.55, wall - DECK_INSET - 0.4];
  const steps = detail ? 5 : 3;
  const ring = (i) => {
    const angle = (i * Math.PI) / 2 / steps;
    const inset = curve * (1 - Math.cos(angle));
    return {
      y: foot + rise * Math.sin(angle),
      rect: [x - width + inset, back, x + width - inset, wall + 0.12 - inset],
    };
  };
  const rings = Array.from({ length: steps + 1 }, (_, i) => ring(i));
  for (let i = 0; i < steps; i++)
    slopes(out, 'slate', rings[i].rect, rings[i].y, rings[i + 1].rect, rings[i + 1].y, slate);
  const { y: top, rect: crown } = rings[steps];
  const crownPlane = [[crown[0], top, crown[3]], [crown[2], top, crown[3]], [crown[2], top, back], [crown[0], top, back]];
  quad4(out, 'copper', ...crownPlane, green);
  if (detail) {
    for (const [ex, sign] of [[0, 1], [2, -1]])
      beamPath(out, 'copper', rings.map(({ y, rect }) => [rect[ex] + sign * 0.03, y, rect[3] - 0.03]), 0.18, 0.18, green);
    dormer(out, plane([0, 1], [0, wall]), x, -0.08, 0.72, 8.3, 8.78, detail);
  }

  // Louvred ventilator on the roof deck behind the dome.
  const ventZ = wall - DECK_INSET - 0.75;
  const vent = [x - 0.6, ventZ - 0.6, x + 0.6, ventZ + 0.6];
  block(out, 'metal', vent, DECK, 11.35, rail);
  const cap = grow(vent, 0.18);
  block(out, 'copper', cap, 11.35, 11.5, green);
  const point = [x, 12.0, ventZ];
  const [ca, cz, cb, cd] = cap;
  tri(out, 'copper', [ca, 11.5, cd], [cb, 11.5, cd], point, green);
  tri(out, 'copper', [cb, 11.5, cd], [cb, 11.5, cz], point, green);
  tri(out, 'copper', [cb, 11.5, cz], [ca, 11.5, cz], point, green);
  tri(out, 'copper', [ca, 11.5, cz], [ca, 11.5, cd], point, green);
}

/** Truncated hip with a copper curb, a flat deck and iron cresting along its edge. */
function mainRoof(out, limits, detail) {
  const [ax, az, bx, bz] = limits;
  block(out, 'metal', grow(limits, 0.34), 6.98, EAVE, green);
  const deck = grow(limits, -DECK_INSET);
  slopes(out, 'slate', grow(limits, EAVE_REACH), EAVE, deck, DECK, slate);
  block(out, 'copper', grow(deck, 0.12), DECK - 0.12, DECK + 0.2, green);
  const front = plane([0, 1], [0, bz]);
  for (const u of [-3.1, 4.05]) dormer(out, front, u, 1.25, 0.86, 8.25, 9.2, detail);
  dormer(out, plane([1, 0], [bx, 0]), 0.2, 1.25, 0.86, 8.25, 9.2, detail);
  dormer(out, plane([-1, 0], [ax, 0]), -0.2, 1.25, 0.86, 8.25, 9.2, detail);
  block(out, 'copper', [4.95, bz - 1.9, 5.55, bz - 1.3], slopeAt(1.2), 10.3, green);
  block(out, 'metal', [4.86, bz - 1.99, 5.64, bz - 1.21], 10.3, 10.42, rail);
  if (!detail) return;
  const [cx, cz, dx, dz] = deck;
  for (const y of [DECK + 0.32, DECK + 0.66]) {
    for (const z of [cz, dz]) block(out, 'metal', [cx, z - 0.025, dx, z + 0.025], y, y + 0.05, rail);
    for (const x of [cx, dx]) block(out, 'metal', [x - 0.025, cz, x + 0.025, dz], y, y + 0.05, rail);
  }
  const spans = detail === 2 ? [14, 6] : [5, 2];
  const post = (x, z, high) =>
    block(out, 'metal', [x - 0.03, z - 0.03, x + 0.03, z + 0.03], DECK + 0.2, high, rail);
  for (let i = 0; i <= spans[0]; i++)
    for (const z of [cz, dz]) post(cx + ((dx - cx) * i) / spans[0], z, i % spans[0] ? DECK + 0.8 : DECK + 1.25);
  for (let i = 1; i < spans[1]; i++) for (const x of [cx, dx]) post(x, cz + ((dz - cz) * i) / spans[1], DECK + 0.8);
}

function mainBlock(out, detail) {
  const limits = extents(fit.core);
  const [ax, az, bx, bz] = limits;
  block(out, 'base', limits, fit.footing, 0.3, base);
  block(out, 'pale', grow(limits, 0.06), 0.02, 0.66, white);
  block(out, 'wall', limits, 0.3, 7.1, gray);
  block(out, 'metal', grow(limits, 0.09), 0.66, 0.74, rail);
  block(out, 'metal', grow(limits, 0.09), 3.36, 3.48, green);
  block(out, 'metal', grow(limits, 0.07), 3.82, 3.9, green);
  if (detail) block(out, 'wall', grow(limits, 0.12), 6.74, 6.99, trim);
  mainRoof(out, limits, detail);
  frontCentre(out, bz, detail);
  const front = plane([0, 1], [0, bz]);
  const rear = plane([0, -1], [0, az]);
  const right = plane([1, 0], [bx, 0]);
  const left = plane([-1, 0], [ax, 0]);
  for (const [at, positions, w] of [
    [front, [-7.1, -4.55, 5.62, 8.75], 1.15],
    [rear, [-8.98, -6.65, 5.8, 8.19], 1.1],
    [right, [-4.3, -1.18, 1.94, 4.7], 1.1],
    [left, [-4.7, -2.3, 0.1, 2.6], 1.1],
  ])
    for (const u of positions)
      for (const [y, h] of [
        [0.98, 2.05],
        [4.03, 2.2],
      ])
        sash(out, at, u, y, w, h, detail);
  // Chimney pier on the right flank.
  slab(out, 'wall', right, [2.75, 3.9], [0.3, 7.5], [-0.05, 0.3], gray);
  slab(out, 'copper', right, [2.75, 3.9], [7.5, 8.7], [-0.45, 0.3], green);
}

/** Octagonal corner tower, a full-height body standing clear of both walls. */
function cornerTower(out, detail) {
  const [ax, , , bz] = extents(fit.core);
  const count = 8;
  const radius = 2.35;
  const flat = radius * Math.cos(Math.PI / count);
  const proud = 1;
  const cx = ax - proud + flat,
    cz = bz + proud - flat;
  const shape = (size, y) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((i + 0.5) * 2 * Math.PI) / count;
      return [cx + size * Math.cos(a), y, cz + size * Math.sin(a)];
    });
  const strip = (a, b, slot, color) => {
    for (let i = 0; i < count; i++) {
      const n = (i + 1) % count;
      quad4(out, slot, a[n], a[i], b[i], b[n], color);
    }
  };
  // A moulding: under side, face and upper side of a ring that stands off the wall.
  const ring = (size, low, high, slot, color) => {
    strip(shape(radius, low), shape(size, low), slot, color);
    strip(shape(size, low), shape(size, high), slot, color);
    strip(shape(size, high), shape(radius, high), slot, color);
  };
  strip(shape(radius, fit.footing), shape(radius, 0.05), 'base', base);
  strip(shape(radius, 0.05), shape(radius, 9.1), 'wall', gray);
  strip(shape(radius + 0.06, 0.02), shape(radius + 0.06, 0.66), 'pale', white);
  if (detail) ring(radius + 0.1, 0.66, 0.74, 'metal', rail);
  ring(radius + 0.13, 3.36, 3.48, 'metal', green);
  if (detail) ring(radius + 0.09, 3.82, 3.9, 'metal', green);
  if (detail) ring(radius + 0.13, 6.74, 6.99, 'wall', trim);
  ring(radius + 0.34, 8.86, 9.1, 'metal', green);
  const eave = shape(radius + 0.32, 9.1);
  const top = [cx, 12.6, cz];
  for (let i = 0; i < count; i++) {
    const next = eave[(i + 1) % count];
    tri(out, 'slate', next, eave[i], top, slate);
    const rib = (a, b, offset) => [
      a[0] + (b[0] - a[0]) * offset,
      a[1] + 0.04,
      a[2] + (b[2] - a[2]) * offset,
    ];
    const ribTop = [cx, top[1] + 0.04, cz];
    tri(out, 'copper', rib(next, eave[i], 0), rib(next, eave[i], 0.075), ribTop, green);
    tri(out, 'copper', rib(eave[i], next, 0.075), rib(eave[i], next, 0), ribTop, green);
    const mid = ((i + 1) * 2 * Math.PI) / count;
    const normal = [Math.cos(mid), Math.sin(mid)];
    const at = plane(normal, [cx + normal[0] * flat, cz + normal[1] * flat]);
    const divisions = detail ? 10 : 4;
    const radial = (j, size, off) => {
      const angle = (j * 2 * Math.PI) / divisions;
      return at(size * Math.cos(angle), 7.95 + size * Math.sin(angle), off);
    };
    for (let j = 0; j < divisions; j++) {
      tri(out, 'glass', at(0, 7.95, 0.04), radial(j, 0.37, 0.04), radial(j + 1, 0.37, 0.04), glass);
      if (detail) quad4(out, 'wall', radial(j, 0.52, 0.05), radial(j + 1, 0.52, 0.05), radial(j + 1, 0.37, 0.09), radial(j, 0.37, 0.09), trim);
    }
    // Faces 0 to 4 stand outside the main block on both storeys.
    if (i > 4) continue;
    const w = i === 0 || i === 4 ? 0.6 : 0.8;
    sash(out, at, 0, 0.98, w, 2.05, detail);
    sash(out, at, 0, 4.03, w, 2.2, detail);
  }
  block(out, 'metal', [cx - 0.04, cz - 0.04, cx + 0.04, cz + 0.04], 12.55, 13.25, rail);
}

/** Eight-sided stone column with its base and capital. */
function column(out, x, z, low, high) {
  const sides = 8;
  const loop = (r, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) * 2 * Math.PI) / sides;
      return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
    });
  const [a, b] = [loop(0.23, low), loop(0.2, high)];
  for (let i = 0; i < sides; i++) {
    const n = (i + 1) % sides;
    quad4(out, 'wall', a[n], a[i], b[i], b[n], light);
  }
  block(out, 'wall', [x - 0.29, z - 0.29, x + 0.29, z + 0.29], low, low + 0.2, light);
  block(out, 'wall', [x - 0.28, z - 0.28, x + 0.28, z + 0.28], high - 0.18, high, light);
}

function porch(out, detail) {
  const r = extents(fit.attachments.porch);
  const [ax, az, bx, bz] = r;
  const curb = fit.approach ?? { toeY: 0.12, deckY: 0.58 };
  const landing = Math.max(curb.deckY + 0.01, 0.03);
  const stairCount = detail === 2 ? 3 : 1;
  const depth = 1.02;
  const tread = depth / stairCount;
  const edge = bz - depth;
  block(out, 'base', [ax, az, bx, edge], fit.footing, landing, base);
  for (let i = 0; i < stairCount; i++) {
    const start = edge + tread * i;
    block(
      out,
      'base',
      [ax + 0.45, start, bx - 0.45, start + tread],
      fit.footing,
      landing - ((landing - curb.toeY) * (i + 1)) / stairCount,
      light,
    );
  }
  // Each corner pairs a square pier outside with a round column inside.
  for (const side of [-1, 1]) {
    const pier = side < 0 ? ax + 0.32 : bx - 0.32;
    for (const z of [az + 0.45, edge - 0.32]) {
      block(out, 'wall', [pier - 0.22, z - 0.22, pier + 0.22, z + 0.22], landing, 3.67, trim);
      if (!detail) continue;
      column(out, pier - side * 0.72, z, landing, 3.67);
      if (z > az + 1) column(out, pier, z - 0.72, landing, 3.67);
    }
  }
  block(out, 'wall', [ax + 0.02, az, bx - 0.02, edge], 3.66, 4.0, trim);
  block(out, 'wall', [ax - 0.2, az, bx + 0.2, edge + 0.2], 3.92, 4.08, trim);
  block(out, 'copper', [ax - 0.25, az, bx + 0.25, edge + 0.25], 4.08, 4.15, green);
  const door = Math.max(...fit.core.map((p) => p[1])) + 0.035;
  block(out, 'wall', [-1.25, door - 0.05, 2.57, door + 0.1], landing, 3.42, trim);
  block(out, 'glass', [-0.95, door + 0.02, 2.27, door + 0.14], landing + 0.01, 3.15, shade);
  if (fit.approach) {
    const {
      sections,
      columns: [left, right],
    } = fit.approach;
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i],
        b = sections[i + 1];
      quad4(
        out,
        'base',
        [left, a.y[0], a.z],
        [left, b.y[0], b.z],
        [right, b.y[1], b.z],
        [right, a.y[1], a.z],
        light,
      );
    }
  }
  if (!detail) return;
  // The balcony rail runs round the open sides between two pedestals.
  const [ra, rb, rz] = [ax + 0.02, bx - 0.02, edge - 0.02];
  for (const x of [ra, rb])
    block(out, 'wall', [x - 0.24, rz - 0.24, x + 0.24, rz + 0.24], 4.15, 5.12, trim);
  for (const [low, high] of [
    [4.26, 4.32],
    [4.86, 4.94],
  ]) {
    block(out, 'metal', [ra, rz - 0.04, rb, rz + 0.04], low, high, rail);
    for (const x of [ra, rb]) block(out, 'metal', [x - 0.04, az + 0.1, x + 0.04, rz], low, high, rail);
  }
  const [across, along] = detail === 2 ? [16, 8] : [8, 4];
  for (let j = 1; j < across; j++) {
    const x = ra + ((rb - ra) * j) / across;
    block(out, 'metal', [x - 0.03, rz - 0.03, x + 0.03, rz + 0.03], 4.15, 4.88, rail);
  }
  for (let j = 1; j < along; j++) {
    const z = az + 0.1 + ((rz - az - 0.1) * j) / along;
    for (const x of [ra, rb]) block(out, 'metal', [x - 0.03, z - 0.03, x + 0.03, z + 0.03], 4.15, 4.88, rail);
  }
}

function appendages(out, detail) {
  const bath = extents(fit.attachments.bath);
  block(out, 'base', bath, fit.footing, 0.37, base);
  block(out, 'wall', bath, 0.37, 3.29, gray);
  block(out, 'pale', grow(bath, 0.08), 3.24, 3.4, light);
  hip(out, bath, 3.37, 1.26, 0.24, slate);
  const [ax, az, bx, bz] = extents(fit.attachments.veranda);
  block(out, 'base', [ax, az, bx, bz], fit.footing, 0.67, base);
  // Lean-to metal roof on green posts; it rises toward the house wall.
  const [low, high] = [3.02, 3.34];
  const [ox, oa, ob] = [ax - 0.14, az - 0.12, bz + 0.14];
  quad4(out, 'copper', [ox, low, oa], [ox, low, ob], [bx, high, ob], [bx, high, oa], green);
  quad4(out, 'copper', [ox, low - 0.12, oa], [bx, low - 0.12, oa], [bx, low - 0.12, ob], [ox, low - 0.12, ob], green);
  quad4(out, 'copper', [ox, low - 0.12, oa], [ox, low - 0.12, ob], [ox, low, ob], [ox, low, oa], green);
  quad4(out, 'copper', [ox, low - 0.12, ob], [bx, low - 0.12, ob], [bx, high, ob], [ox, low, ob], green);
  quad4(out, 'copper', [bx, low - 0.12, oa], [ox, low - 0.12, oa], [ox, low, oa], [bx, high, oa], green);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const z = az + 0.1 + ((bz - az - 0.2) * i) / (n - 1);
    block(out, 'metal', [ax, z - 0.08, ax + 0.16, z + 0.08], 0.67, low - 0.1, rail);
  }
  if (detail) block(out, 'metal', [ax + 0.05, az + 0.1, ax + 0.11, bz - 0.1], 2.5, 2.58, rail);
}
function build(out, detail) {
  mainBlock(out, detail);
  cornerTower(out, detail);
  porch(out, detail);
  appendages(out, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
/** The far level has plain colors: give its metal and glass the tone the nearer surfaces show. */
const farTones = (out) => {
  const tones = { copper: rgb('5a796c'), glass: rgb('84938f') };
  const recolor =
    (method) =>
    (slot, ...rest) =>
      out[method](slot, ...rest.slice(0, 4), tones[slot] ?? rest[4]);
  return { addQuad: recolor('addQuad'), addTriangle: recolor('addTriangle') };
};
export const buildSkyline = (out) => build(farTones(out), 0);
