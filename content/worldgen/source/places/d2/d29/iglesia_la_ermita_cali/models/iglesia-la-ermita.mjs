/**
 * La Ermita in Cali: a small neo-Gothic church in blue-gray plaster with white tracery. The tower
 * stands over the northeast end, five gabled bays with curved buttresses follow, then the transept.
 *
 * The recipe is written with the front toward +Z and the river side toward +X; `turned` sets it into
 * the bundle frame, where the front looks toward -Z.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.34 },
  iron: { slot: 'trim', graph: 'metal_painted', metallic: 0.41, roughness: 0.69 },
};

const blue = rgb('a9b7ca');
const white = rgb('f1efe9');
const granite = rgb('8b8e92');
const slate = rgb('8795a8');
const pane = rgb('30383f');
const louver = rgb('5d6871');
const wood = rgb('7b5b3a');
const gloom = rgb('43372d');
const dial = rgb('dfe6ea');
const dark = rgb('3b3f43');

/** The nave axis lies this far from the middle of the mapped outline, meters. */
const axis = -0.2;
export const footing = -3.4;

// Heights and plan sizes solved from three photographs taken on one day, see geometry-review.md.
const BASE = 1.7;
const NAVE = { half: 4.8, front: 8.2, back: -8.5, eaves: 10.6, ridge: 14.7 };
const AISLE = { half: 7.8, back: -8.47, eaves: 4.4, top: 6.0 };
const LOW = { half: 8.36, back: 8.3, front: 13.2, top: 6.0 };
const HIGH = { half: 6.2, back: 8.02, front: 13.1, top: 11.1 };
const TOWER = { z: 10.49, half: 2.1, top: 21.3 };
const TRANSEPT = { half: 7.98, front: -8.47, back: -14.1, mid: 5.93, top: 11.4 };
const bays = [6.15, 3.02, -0.11, -3.24, -6.37];
const posts = [7.72, 4.59, 1.46, -1.68, -4.81, -7.94];

/** Draws into the bundle frame: moved to the nave axis and turned half round. */
function turned(out) {
  const p = ([x, y, z]) => [-(x + axis), y, -z];
  const n = ([x, y, z]) => [-x, y, -z];
  const flat = ([x, z]) => [-(x + axis), -z];
  return {
    addTriangle: (s, r, points, normal, uv, color) =>
      out.addTriangle(s, r, points.map(p), n(normal), uv, color),
    addQuad: (s, r, points, normal, uv, color) =>
      out.addQuad(s, r, points.map(p), n(normal), uv, color),
    addConvexPolygon: (s, r, points, normal, uv, color) =>
      out.addConvexPolygon(s, r, points.map(p), n(normal), uv, color),
    addCap: (s, r, ring, holes, y, normal, uv, color) =>
      out.addCap(s, r, ring.map(flat), holes.map((h) => h.map(flat)), y, n(normal), uv, color),
  };
}

/** A wall seen from outside: 1 looks to the river, -1 to the city. */
const flank = (side, x) => facade([side * x, 0], [0, -side]);
const frontAt = (z) => facade([0, z], [1, 0]);

/** Pointed outline of a window of width w from y0 to its apex. */
function lancetRing(u, y0, w, apex, steps) {
  const h = w / 2;
  const rise = Math.min(w * 0.86, (apex - y0) * 0.6);
  const spring = apex - rise;
  const radius = (rise * rise + h * h) / (2 * h);
  const ring = [
    [u - h, y0],
    [u + h, y0],
    [u + h, spring],
  ];
  for (let i = 1; i < steps; i++) {
    const y = (rise * i) / steps;
    ring.push([u + h - radius + Math.sqrt(radius * radius - y * y), spring + y]);
  }
  ring.push([u, apex]);
  for (let i = steps - 1; i > 0; i--) {
    const y = (rise * i) / steps;
    ring.push([u - h + radius - Math.sqrt(radius * radius - y * y), spring + y]);
  }
  ring.push([u - h, spring]);
  return ring;
}

/** A pointed window or door: white order behind, dark field in front of it, thin tracery. */
function lancet(out, F, u, y0, w, apex, tier, { d = 0.04, fill = pane, orders = 1, bars = 2 } = {}) {
  const steps = [1, 2, 3, 5][tier];
  const far = tier < 2;
  const rim = far ? 0.24 : 0.17;
  const count = far ? 1 : orders;
  for (let i = 0; i < (tier ? count : 0); i++) {
    const g = rim * (count - i);
    const ring = lancetRing(u, y0, w + 2 * g, apex + 1.25 * g, steps);
    fan(out, 'stone', ring.map(([a, y]) => F.P(a, y, d + 0.05 * i)), i % 2 ? blue : white);
  }
  const face = d + 0.05 * count + (far ? 0.05 : 0);
  fan(out, 'glass', lancetRing(u, y0, w, apex, steps).map(([a, y]) => F.P(a, y, face)), fill);
  if (tier < 2 || !bars) return;
  const rise = Math.min(w * 0.86, (apex - y0) * 0.6);
  const spring = apex - rise;
  for (let i = 1; i <= bars; i++) {
    const m = u - w / 2 + (w * i) / (bars + 1);
    fbox(out, 'stone', F, m - 0.035, m + 0.035, y0, spring + rise * 0.3, face, face + 0.06, white);
  }
  if (tier === 3 && fill === pane) {
    // Tracery: a ring of short bars under the apex, standing on the mullions.
    const c = spring + rise * 0.42;
    const r = w * 0.2;
    const at = (a) => F.P(u + r * Math.cos(a), c + r * Math.sin(a), face + 0.05);
    for (let i = 0; i < 6; i++)
      beam(out, 'stone', at((i * Math.PI) / 3), at(((i + 1) * Math.PI) / 3), 0.05, 0.05, white);
    fbox(out, 'stone', F, u - w / 2, u + w / 2, spring - 0.04, spring + 0.04, face, face + 0.06, white);
  }
}

function disc(out, F, u, y, r, d, n, slot, color) {
  const ring = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / n;
    ring.push(F.P(u + r * Math.cos(a), y + r * Math.sin(a), d));
  }
  fan(out, slot, ring, color);
}

/** Small foil opening in a white ring. */
function foil(out, F, u, y, r, d, tier) {
  if (tier < 2) return;
  disc(out, F, u, y, r, d, 8, 'stone', white);
  disc(out, F, u, y, r * 0.55, d + 0.04, tier === 3 ? 8 : 4, 'glass', dark);
}

function pyramid(out, slot, x, z, y, half, tip, color) {
  const c = [
    [x - half, y, z + half],
    [x + half, y, z + half],
    [x + half, y, z - half],
    [x - half, y, z - half],
  ];
  for (let i = 0; i < 4; i++) tri(out, slot, c[i], c[(i + 1) % 4], [x, tip, z], color);
}

/** A white shaft with a collar and a steep point. */
function pinnacle(out, x, z, y0, y1, tip, half, tier, color = white) {
  const h = half;
  abox(out, 'stone', [x - h, y0, z - h], [x + h, y1, z + h], color, { bottom: false });
  if (tier >= 2)
    abox(out, 'stone', [x - h - 0.07, y1, z - h - 0.07], [x + h + 0.07, y1 + 0.14, z + h + 0.07], white);
  pyramid(out, 'stone', x, z, y1 + (tier >= 2 ? 0.14 : 0), h * 0.95, tip, white);
}

/** Gable over a window: blue field, white raking edges, and a roof that runs back `depth` meters. */
function gable(out, F, u, half, y0, tip, d, depth, tier, { ring = 0.26, sharp = 0.5 } = {}) {
  const a = F.P(u - half, y0, d);
  const b = F.P(u + half, y0, d);
  const c = F.P(u, tip, d);
  if (tier < 2) {
    // From afar the raking edges are a white field that shows round the blue one.
    tri(out, 'stone', a, b, c, white);
    if (tier)
      tri(out, 'plaster', F.P(u - half * 0.66, y0, d + 0.05), F.P(u + half * 0.66, y0, d + 0.05), F.P(u, y0 + (tip - y0) * 0.66, d + 0.05), blue);
  } else tri(out, 'plaster', a, b, c, blue);
  if (depth) {
    const back = F.P(u, tip, d - depth);
    const l = F.P(u - half, y0, d - depth * 0.08);
    const r = F.P(u + half, y0, d - depth * 0.08);
    tri(out, 'tile', a, c, back, slate);
    tri(out, 'tile', c, b, back, slate);
    if (tier) {
      tri(out, 'tile', l, a, back, slate);
      tri(out, 'tile', b, r, back, slate);
    }
  }
  if (tier < 2) return;
  const w = 0.2;
  const rake = F.P(u, tip + 0.06, d + 0.05);
  beam(out, 'stone', F.P(u - half - 0.08, y0 - 0.05, d + 0.05), rake, w, w, white);
  beam(out, 'stone', F.P(u + half + 0.08, y0 - 0.05, d + 0.05), rake, w, w, white);
  foil(out, F, u, y0 + (tip - y0) * 0.34, ring, d + 0.04, tier);
  const [x, , z] = F.P(u, 0, d + 0.02);
  pyramid(out, 'stone', x, z, tip + 0.05, 0.11, tip + sharp, white);
}

/** Row of small white fleurons on a rail. */
function cresting(out, a, b, y, tier) {
  if (tier < 2) return;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  fbox(out, 'stone', F, 0, length, y, y + 0.16, -0.05, 0.05, white);
  const n = Math.round(length / (tier === 3 ? 0.62 : 1.1));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * length) / n;
    const p = [F.P(u, y + 0.16, 0), F.P(u + 0.17, y + 0.4, 0), F.P(u, y + 0.64, 0), F.P(u - 0.17, y + 0.4, 0)];
    fan(out, 'stone', p, white);
    fan(out, 'stone', p.toReversed(), white);
  }
}

/** Two roof planes from a ridge along Z, seen from above. */
function saddle(out, half, eaves, ridge, z0, z1) {
  quad4(out, 'tile', [half, eaves, z1], [half, eaves, z0], [0, ridge, z0], [0, ridge, z1], slate);
  quad4(out, 'tile', [-half, eaves, z0], [-half, eaves, z1], [0, ridge, z1], [0, ridge, z0], slate);
}

function nave(out, tier) {
  const { half, front, back, eaves, ridge } = NAVE;
  abox(out, 'base', [-half - 0.1, footing, back - 0.1], [half + 0.1, BASE, front], granite, { bottom: false });
  abox(out, 'plaster', [-half, BASE, back], [half, eaves, front], blue, { bottom: false });
  saddle(out, half + 0.15, eaves, ridge, back - 2.4, front + 0.4);
  cresting(out, [0, back - 1.6], [0, front], ridge - 0.04, tier);
  if (tier < 2) abox(out, 'stone', [-0.07, ridge - 0.1, back - 1.6], [0.07, ridge + 0.34, front], white);
  for (const side of [-1, 1]) {
    const F = flank(side, half);
    fbox(out, 'stone', F, side > 0 ? -front : back, side > 0 ? -back : front, eaves - 0.34, eaves + 0.02, 0, 0.18, white);
    for (const z of bays) {
      const u = -side * z;
      lancet(out, F, u, 6.15, 1.3, 10.0, tier);
      gable(out, F, u, 1.12, eaves - 0.25, 12.5, 0.2, 2.35, tier);
    }
    for (const z of posts) {
      const u = -side * z;
      if (tier) fbox(out, 'stone', F, u - 0.17, u + 0.17, 8.6, eaves + 0.1, 0, 0.42, white);
      if (tier >= 2) pyramid(out, 'stone', side * (half + 0.24), z, eaves + 0.1, 0.17, 11.5, white);
    }
  }
}

/** Curved buttress from the aisle parapet up to the nave wall. */
function buttress(out, side, z, tier) {
  const path = [
    [7.55, 4.4],
    [6.55, 5.35],
    [5.72, 6.9],
    [5.16, 8.9],
  ];
  const points = tier === 1 ? [path[0], path[2], path[3]] : path;
  for (let i = 0; i + 1 < points.length; i++) {
    const [x, y] = points[i];
    const [X, Y] = points[i + 1];
    beam(out, 'stone', [side * x, y, z], [side * X, Y, z], 0.34, 0.5, white);
  }
}

function aisles(out, tier) {
  const { half, back, eaves, top } = AISLE;
  const front = LOW.back;
  for (const side of [-1, 1]) {
    const lo = Math.min(side * NAVE.half, side * half);
    const hi = Math.max(side * NAVE.half, side * half);
    const bump = side > 0 ? [0, 0.1] : [0.1, 0];
    abox(out, 'base', [lo - bump[0], footing, back], [hi + bump[1], BASE, front], granite, { bottom: false });
    abox(out, 'plaster', [lo, BASE, back], [hi, eaves, front], blue, { bottom: false });
    const outer = side * (half + 0.12);
    const wall = side * NAVE.half;
    const roof = [
      [outer, eaves, side > 0 ? front : back],
      [outer, eaves, side > 0 ? back : front],
      [wall, top, side > 0 ? back : front],
      [wall, top, side > 0 ? front : back],
    ];
    quad4(out, 'tile', ...roof, slate);
    const F = flank(side, half);
    fbox(out, 'stone', F, side > 0 ? -front : back, side > 0 ? -back : front, eaves - 0.3, eaves + 0.04, 0, 0.2, white);
    bays.forEach((z, i) => {
      const u = -side * z;
      const middle = i === 2;
      const w = middle ? 1.36 : 0.92;
      gable(out, F, u, w, eaves - 0.12, middle ? 6.3 : 5.95, 0.24, middle ? 2.6 : 2.3, tier, { sharp: 0.95 });
      if (middle) lancet(out, F, u, 0.15, 1.5, 3.75, tier, { fill: wood, orders: 3, bars: 1, d: 0.12 });
      else if (tier >= 1) {
        fbox(out, 'stone', F, u - 0.46, u + 0.46, BASE, 3.45, 0, 0.08, white);
        if (tier >= 2)
          for (const y of [2.16, 2.6, 3.04]) fbox(out, 'plaster', F, u - 0.46, u + 0.46, y - 0.03, y + 0.03, 0.08, 0.12, blue);
        disc(out, F, u, 3.98, 0.4, 0.29, 8, 'stone', white);
        disc(out, F, u, 3.98, 0.24, 0.33, tier === 3 ? 8 : 4, 'glass', dark);
      }
      if (tier >= 2) for (const s of [-1, 1]) {
        const c = u + s * (w + 0.06);
        fbox(out, 'stone', F, c - 0.13, c + 0.13, BASE, eaves - 0.3, 0, 0.13, white);
      }
    });
    for (const z of posts) {
      const u = -side * z;
      if (tier) {
        fbox(out, 'stone', F, u - 0.27, u + 0.27, BASE, eaves + 0.25, 0, 0.25, white);
        buttress(out, side, z, tier);
      }
    }
  }
}

function frontBlock(out, tier) {
  const L = LOW;
  const H = HIGH;
  abox(out, 'base', [-L.half - 0.1, footing, L.back], [L.half + 0.1, tier ? 0.55 : BASE, L.front + 0.1], granite, { bottom: false });
  abox(out, 'plaster', [-L.half, tier ? 0.55 : BASE, L.back], [L.half, L.top, L.front], blue, { bottom: false });
  abox(out, 'stone', [-L.half - 0.16, L.top - 0.42, L.back - 0.1], [L.half + 0.16, L.top + 0.03, L.front + 0.16], white);
  abox(out, 'plaster', [-H.half, L.top, H.back], [H.half, H.top, H.front], blue, { bottom: false });
  abox(out, 'stone', [-H.half - 0.18, H.top - 0.4, H.back - 0.15], [H.half + 0.18, H.top + 0.03, H.front + 0.18], white);
  // Cross roof from flank to flank, behind the two gables.
  const e = H.top + 0.03;
  const [zb, zf, zm] = [H.back + 0.2, H.front - 0.3, 10.4];
  quad4(out, 'tile', [-H.half, e, zf], [H.half, e, zf], [H.half, 13.2, zm], [-H.half, 13.2, zm], slate);
  quad4(out, 'tile', [H.half, e, zb], [-H.half, e, zb], [-H.half, 13.2, zm], [H.half, 13.2, zm], slate);
  for (const side of [-1, 1]) {
    const low = flank(side, L.half);
    const high = flank(side, H.half);
    const u = -side * 10.75;
    lancet(out, low, u, 0.1, 1.9, 3.6, tier, { fill: wood, orders: 3, bars: 1 });
    for (const z of tier ? [L.back + 0.38, 9.3, 12.2, L.front - 0.38] : []) {
      fbox(out, 'stone', low, -side * z - 0.3, -side * z + 0.3, 0.55, L.top - 0.42, 0, 0.14, white);
    }
    if (tier >= 2)
      for (let i = 0; i < 7; i++) {
        const c = -side * (9.75 + i * 0.33);
        const foot = 4.1 + Math.abs(i - 3) * 0.02 - (Math.abs(i - 3) > 2 ? 0.7 : 0);
        fbox(out, 'stone', low, c - 0.04, c + 0.04, foot, L.top - 0.42, 0, 0.06, white);
      }
    lancet(out, high, -side * 10.4, 6.55, 1.7, 10.15, tier, { d: 0.05 });
    const ends = [-side * zb, -side * zf].sort((p, q) => p - q);
    tri(out, 'plaster', high.P(ends[0], e, 0), high.P(ends[1], e, 0), high.P(-side * zm, 13.2, 0), blue);
    gable(out, high, -side * 10.4, 1.5, H.top - 0.35, 13.2, 0.24, 0, tier, { ring: 0.36 });
    if (tier) for (const z of [H.back + 0.42, H.front - 0.42])
      fbox(out, 'stone', high, -side * z - 0.4, -side * z + 0.4, L.top, H.top - 0.4, 0, 0.16, white);
    if (tier >= 1)
      for (const [x, z, tip] of [
        [7.9, L.back + 0.55, 7.8],
        [7.9, 9.5, 7.6],
        [7.9, 12.0, 7.6],
        [7.9, L.front - 0.42, 8.0],
        [6.75, L.front - 0.35, 8.0],
      ])
        pinnacle(out, side * x, z, L.top + 0.03, 6.75, tip, 0.17, tier);
    if (tier >= 1) {
      pinnacle(out, side * (H.half - 0.4), H.back + 0.5, H.top, 12.0, 13.2, 0.24, tier);
      pinnacle(out, side * (H.half - 0.4), H.front - 0.45, H.top, 11.7, 12.9, 0.22, tier);
    }
    const face = frontAt(L.front);
    // The outer front bay ends in a slope against the upper block.
    const slope = [
      [side * L.half, L.top, L.front],
      [side * H.half, L.top, L.front],
      [side * H.half, 7.9, L.front],
    ];
    tri(out, 'plaster', ...(side > 0 ? slope.toReversed() : slope), blue);
    if (tier) beam(out, 'stone', [side * L.half, L.top + 0.06, L.front], [side * H.half, 7.95, L.front], 0.3, 0.22, white);
    if (tier >= 1) lancet(out, face, side * 7.25, BASE, 0.6, 3.75, tier, { bars: 0, fill: louver });
    lancet(out, face, side * 4.72, 0.1, 1.7, 3.7, tier, { fill: gloom, orders: 3, bars: 1 });
    for (const x of [6.2, 8.1]) if (tier >= 1)
      fbox(out, 'stone', face, side * x - 0.28, side * x + 0.28, 0.55, L.top - 0.42, 0, 0.14, white);
    const upper = frontAt(H.front);
    lancet(out, upper, side * 4.65, 6.5, 1.25, 9.8, tier, { d: 0.05 });
    if (tier) fbox(out, 'stone', upper, side * 5.88 - 0.32, side * 5.88 + 0.32, L.top, H.top - 0.4, 0, 0.16, white);
    // The parapet sweeps up from the corner to the middle pier.
    const sweep = [
      [6.2, 11.15],
      [5.2, 11.3],
      [4.2, 11.65],
      [3.1, 12.25],
    ];
    const steps = tier < 2 ? [sweep[0], sweep[3]] : sweep;
    for (let i = 0; i + 1 < steps.length; i++) {
      const [x, y] = steps[i];
      const [X, Y] = steps[i + 1];
      const wall = [
        [side * x, H.top - 0.1, H.front + 0.02],
        [side * X, H.top - 0.1, H.front + 0.02],
        [side * X, Y, H.front + 0.02],
        [side * x, y, H.front + 0.02],
      ];
      quad4(out, 'plaster', ...(side > 0 ? wall.toReversed() : wall), blue);
      if (tier) beam(out, 'stone', [side * x, y, H.front], [side * X, Y, H.front], 0.4, 0.26, white);
      if (tier >= 2 && i) pyramid(out, 'stone', side * x, H.front, y + 0.1, 0.16, y + 0.75, white);
    }
  }
}

function portal(out, tier) {
  const z = 13.55;
  const F = frontAt(z);
  abox(out, 'base', [-3.3, footing, 13], [3.3, 0.3, 14.75], granite, { bottom: false });
  abox(out, 'plaster', [-2.4, 0.3, 13], [2.4, 11.3, z], blue, { bottom: false });
  lancet(out, F, 0, 0.3, 2.2, 4.0, tier, { fill: gloom, orders: 5, bars: 1, d: 0.05 });
  // Balcony on a row of small arches, carried between the two gabled shafts.
  abox(out, 'stone', [-2.2, 4.95, z], [2.2, tier ? 5.2 : 6.15, 14.5], white);
  if (tier) abox(out, 'stone', [-2.2, 5.2, 14.28], [2.2, 6.15, 14.5], white, { bottom: false });
  if (tier >= 2) {
    const rail = frontAt(14.5);
    for (let i = 0; i < 7; i++) {
      const u = -1.8 + i * 0.6;
      foil(out, rail, u, 5.68, 0.2, 0.04, tier);
      const q = [rail.P(u - 0.22, 4.95, -0.06), rail.P(u, 4.5, -0.06), rail.P(u + 0.22, 4.95, -0.06)];
      fan(out, 'stone', q, white);
    }
  }
  for (const s of [-1, 1]) {
    abox(out, 'stone', [s * 2.78 - 0.5, 0.3, 13], [s * 2.78 + 0.5, 11.7, 13.95], white, { bottom: false });
    abox(out, 'stone', [s * 2.78 - 0.66, 11.3, 12.9], [s * 2.78 + 0.66, 11.72, 14.12], white);
    abox(out, 'stone', [s * 2.78 - 0.55, 0.3, 13.95], [s * 2.78 + 0.55, 6.1, 14.7], white, { bottom: false });
    if (!tier) continue;
    const shaft = frontAt(14.7);
    tri(out, 'stone', shaft.P(s * 2.78 - 0.55, 6.1, 0), shaft.P(s * 2.78 + 0.55, 6.1, 0), shaft.P(s * 2.78, 7.15, 0), white);
    const ridge = [
      [s * 2.78, 7.15, 14.78],
      [s * 2.78, 7.15, 13.95],
    ];
    for (const k of [-1, 1]) {
      const x = s * 2.78 + k * 0.62;
      const eave = [
        [x, 6.02, 14.78],
        [x, 6.02, 13.95],
      ];
      const q = [eave[0], eave[1], ridge[1], ridge[0]];
      quad4(out, 'stone', ...(k > 0 ? q : q.toReversed()), white);
    }
    foil(out, shaft, s * 2.78, 6.2, 0.25, 0.04, tier);
    if (tier >= 2) for (const k of [-0.2, 0.2]) fbox(out, 'plaster', shaft, s * 2.78 + k - 0.07, s * 2.78 + k + 0.07, 1.2, 5.5, 0, 0.04, blue);
  }
  for (const u of [-1.35, 0, 1.35]) lancet(out, F, u, 6.3, u ? 0.75 : 0.85, u ? 9.0 : 8.7, tier, { bars: u ? 1 : 0 });
  const n = [8, 10, 16, 24][tier];
  if (tier) disc(out, F, 0, 10.1, 0.98, 0.05, n, 'stone', white);
  disc(out, F, 0, 10.1, 0.8, 0.11, n, 'glass', pane);
  if (tier >= 2) {
    const at = (a, r) => F.P(r * Math.cos(a), 10.1 + r * Math.sin(a), 0.15);
    const k = tier === 3 ? 12 : 8;
    for (let i = 0; i < k; i++) beam(out, 'stone', at((2 * Math.PI * i) / k, 0.12), at((2 * Math.PI * i) / k, 0.8), 0.06, 0.05, white);
    disc(out, F, 0, 10.1, 0.17, 0.2, 8, 'stone', white);
  }
  // Round-headed cornice over the rose.
  const arc = [2, 4, 6, 8][tier];
  const p = (i) => {
    const a = Math.PI - (Math.PI * i) / arc;
    return [2.2 * Math.cos(a), 11.3 + 0.75 * Math.sin(a), z + 0.1];
  };
  const crown = [];
  for (let i = 0; i <= arc; i++) crown.push(p(i));
  fan(out, 'plaster', crown.map(([x, y]) => [x, y, z]).toReversed(), blue);
  if (tier) for (let i = 0; i < arc; i++) beam(out, 'stone', p(i), p(i + 1), 0.3, 0.34, white);
}

function tower(out, tier) {
  const { z, half, top } = TOWER;
  abox(out, 'plaster', [-half, HIGH.top, z - half], [half, top, z + half], blue, { bottom: false });
  const faces = [
    facade([0, z + half], [1, 0]),
    facade([half, z], [0, -1]),
    facade([0, z - half], [-1, 0]),
    facade([-half, z], [0, 1]),
  ];
  for (const F of faces) {
    if (tier) for (const u of [-1.86, 1.86]) fbox(out, 'stone', F, u - 0.24, u + 0.24, HIGH.top, top - 0.4, 0, 0.1, white);
    if (tier) fbox(out, 'stone', F, -1.5, 1.5, 15.35, 15.62, 0, 0.3, white);
    if (tier >= 2) {
      for (let i = 0; i < 5; i++) fbox(out, 'stone', F, -1.24 + i * 0.62 - 0.05, -1.24 + i * 0.62 + 0.05, 14.3, 15.35, 0, 0.12, white);
      for (const u of [-1.28, 1.28]) fbox(out, 'stone', F, u - 0.1, u + 0.1, 15.62, 18.0, 0, 0.18, white);
    }
    lancet(out, F, 0, 15.75, 1.45, 18.95, tier, { fill: louver, bars: 0, d: 0.05 });
    if (tier >= 2)
      for (let i = 0; i < (tier === 3 ? 6 : 3); i++) {
        const y = 15.95 + i * (tier === 3 ? 0.23 : 0.46);
        fbox(out, 'iron', F, -0.72, 0.72, y, y + 0.07, 0.1, 0.17, dark);
      }
    disc(out, F, 0, 17.9, 0.74, 0.2, tier < 2 ? 8 : 16, 'stone', dial);
    if (tier >= 2) {
      beam(out, 'iron', F.P(0, 17.9, 0.25), F.P(0.08, 18.42, 0.25), 0.08, 0.04, dark);
      beam(out, 'iron', F.P(0, 17.9, 0.25), F.P(0.36, 17.76, 0.25), 0.1, 0.04, dark);
      disc(out, F, 0, 20.0, 0.24, 0.05, 4, 'glass', dark);
    }
    const peak = F.P(0, 21.0, 0.16);
    if (tier) for (const s of [-1, 1]) beam(out, 'stone', F.P(s * 1.5, 18.05, 0.16), peak, 0.26, 0.24, white);
  }
  abox(out, 'stone', [-half - 0.22, top - 0.4, z - half - 0.22], [half + 0.22, top, z + half + 0.22], white);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, Z] = [sx, z];
      abox(out, 'plaster', [Math.min(sx * 1.9, sx * 2.95), HIGH.top, z + sz * 2.45 - 0.28], [Math.max(sx * 1.9, sx * 2.95), 16.4, z + sz * 2.45 + 0.28], blue, { bottom: false });
      pinnacle(out, x * 2.68, Z + sz * 2.45, 16.4, 17.0, 18.7, 0.3, tier);
      if (tier) pinnacle(out, x * 3.3, Z + sz * 2.62, HIGH.top, 13.6, 15.3, 0.27, tier);
      pinnacle(out, x * 1.86, Z + sz * 1.86, top, 23.4, 25.1, 0.24, tier, blue);
    }
  // Octagonal lantern with a gable on every face, and the tiled spire.
  const ring = (r, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) * Math.PI) / 4;
      return [(r / Math.cos(Math.PI / 8)) * Math.sin(a), y, z + (r / Math.cos(Math.PI / 8)) * Math.cos(a)];
    });
  const r = 1.48;
  const foot = ring(r, top);
  const head = ring(r, 27.0);
  const spire = ring(1.3, 27.0);
  const tip = [0, 34.3, z];
  abox(out, 'stone', [-1.72, top, z - 1.72], [1.72, top + 0.2, z + 1.72], white);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    quad4(out, 'plaster', foot[i], foot[j], head[j], head[i], blue);
    tri(out, 'tile', spire[i], spire[j], tip, slate);
    const F = facade([foot[i][0], foot[i][2]], [foot[j][0] - foot[i][0], foot[j][2] - foot[i][2]]);
    const w = Math.hypot(foot[j][0] - foot[i][0], foot[j][2] - foot[i][2]);
    lancet(out, F, w / 2, 22.1, 0.56, 26.1, tier, { bars: 0, d: 0.03 });
    tri(out, tier < 2 ? 'stone' : 'plaster', F.P(-0.05, 26.9, 0.08), F.P(w + 0.05, 26.9, 0.08), F.P(w / 2, 28.4, 0.08), tier < 2 ? white : blue);
    if (!tier) continue;
    tri(out, 'tile', F.P(w / 2, 28.4, 0.08), F.P(w + 0.05, 26.9, 0.08), F.P(w / 2, 28.3, -0.7), slate);
    tri(out, 'tile', F.P(-0.05, 26.9, 0.08), F.P(w / 2, 28.4, 0.08), F.P(w / 2, 28.3, -0.7), slate);
    beam(out, 'stone', [foot[i][0], top, foot[i][2]], [head[i][0], 27.0, head[i][2]], 0.2, 0.2, white);
    if (tier >= 2) {
      const peak = F.P(w / 2, 28.45, 0.1);
      beam(out, 'stone', F.P(-0.08, 26.9, 0.1), peak, 0.2, 0.18, white);
      beam(out, 'stone', F.P(w + 0.08, 26.9, 0.1), peak, 0.2, 0.18, white);
      beam(out, 'stone', spire[i], [0, 34.2, z], 0.13, 0.13, white);
      if (tier === 3)
        for (let k = 1; k < 9; k++) {
          const t = k / 9.6;
          const c = spire[i].map((v, n) => v + (tip[n] - v) * t);
          const [ox, oz] = [spire[i][0] * 0.1, (spire[i][2] - z) * 0.1];
          beam(out, 'stone', c, [c[0] + ox, c[1] + 0.09, c[2] + oz], 0.1, 0.1, white);
        }
    }
  }
  abox(out, 'stone', [-0.11, 34.0, z - 0.11], [0.11, 34.9, z + 0.11], white);
  abox(out, 'iron', [-0.05, 34.9, z - 0.05], [0.05, 36.5, z + 0.05], dark);
  abox(out, 'iron', [-0.45, 35.75, z - 0.045], [0.45, 35.86, z + 0.045], dark);
}

/** The cross block behind the bays: one tiled saddle from gable to gable and a flat rear wall. */
function transept(out, tier) {
  const T = TRANSEPT;
  const mid = (T.front + T.back) / 2;
  const ridge = 14.4;
  const x = T.half;
  abox(out, 'base', [-x - 0.12, footing, T.back - 0.12], [x + 0.12, BASE, T.front + 0.12], granite, { bottom: false });
  abox(out, 'plaster', [-x, BASE, T.back], [x, T.top, T.front], blue, { bottom: false });
  for (const y of [T.mid, T.top])
    abox(out, 'stone', [-x - 0.18, y - 0.42, T.back - 0.18], [x + 0.18, y, T.front + 0.18], white);
  quad4(out, 'tile', [-x, T.top, T.front], [x, T.top, T.front], [x, ridge, mid], [-x, ridge, mid], slate);
  quad4(out, 'tile', [x, T.top, T.back], [-x, T.top, T.back], [-x, ridge, mid], [x, ridge, mid], slate);
  cresting(out, [-x, mid], [x, mid], ridge - 0.04, tier);
  for (const u of tier ? [-5.2, 0, 5.2] : []) {
    pinnacle(out, u, mid, ridge, 15.5, 17, 0.12, tier);
    if (tier >= 2) abox(out, 'stone', [u - 0.4, 15.75, mid - 0.05], [u + 0.4, 15.88, mid + 0.05], white);
  }
  for (const side of [-1, 1]) {
    const F = flank(side, x);
    const c = -side * mid;
    lancet(out, F, c, 0.12, 1.3, 4.05, tier, { fill: wood, orders: 2, bars: 1, d: 0.14 });
    lancet(out, F, c, 6.15, 1.25, 9.9, tier, { d: 0.05 });
    tri(out, 'plaster', F.P(c - 2.8, T.top, 0), F.P(c + 2.8, T.top, 0), F.P(c, ridge, 0), blue);
    gable(out, F, c, 1.3, T.top - 0.3, 14.45, 0.24, 0, tier, { ring: 0.34, sharp: 0.8 });
    if (!tier) continue;
    for (const s of [-1, 1]) {
      lancet(out, F, c + s * 1.75, BASE, 0.62, 3.7, tier, { bars: 0 });
      lancet(out, F, c + s * 1.75, 6.15, 0.56, 9.8, tier, { bars: 0 });
      for (const [u, w] of [
        [1.08, 0.24],
        [2.55, 0.26],
      ]) {
        fbox(out, 'stone', F, c + s * u - w, c + s * u + w, BASE, T.mid - 0.42, 0, 0.16, white);
        fbox(out, 'stone', F, c + s * u - w, c + s * u + w, T.mid, T.top - 0.42, 0, 0.16, white);
      }
      pinnacle(out, side * (x - 0.35), mid + s * 2.5, T.top, 12.5, 13.9, 0.24, tier);
    }
    const near = facade([0, T.front], [1, 0]);
    lancet(out, near, side * 6.45, 6.15, 0.9, 9.8, tier, { bars: tier === 3 ? 1 : 0 });
  }
  if (!tier) return;
  // Rear wall: corner piers, blind lancets on both sides of the chapel, ribbed plaster between.
  const rear = facade([0, T.back], [-1, 0]);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', rear, s * 7.6 - 0.36, s * 7.6 + 0.36, BASE, T.mid - 0.42, 0, 0.16, white);
    fbox(out, 'stone', rear, s * 7.6 - 0.36, s * 7.6 + 0.36, T.mid, T.top - 0.42, 0, 0.16, white);
    for (const [u, w] of [
      [6.75, 0.5],
      [5.5, 0.85],
    ]) {
      lancet(out, rear, s * u, 6.3, w, 9.6, tier, { bars: 0, fill: blue });
      lancet(out, rear, s * u, BASE, w, 3.9, tier, { bars: 0, fill: blue });
    }
  }
  if (tier >= 2)
    for (let i = 0; i < 17; i++) {
      const u = -4.4 + i * 0.55;
      const top = T.top - 0.42;
      fbox(out, 'stone', rear, u - 0.04, u + 0.04, Math.abs(u) > 2.5 ? 9.0 : 10.5, top, 0, 0.06, white);
    }
  for (const u of tier >= 2 ? [-5.4, -2.7, 0, 2.7, 5.4] : [-4, 0, 4]) gable(out, rear, u, 0.8, T.top - 0.05, 13.1, 0.12, 1.6, tier, { ring: 0.18 });
}

/** Half a hexagon under a tiled tent roof against the rear wall; every face has a blind arch. */
function rearChapel(out, tier) {
  const z = TRANSEPT.back;
  const side = 3.95;
  const depth = 3.42;
  const plan = [
    [side, z + 0.05],
    [side / 2, z - depth],
    [-side / 2, z - depth],
    [-side, z + 0.05],
  ];
  const top = TRANSEPT.mid;
  const grow = (k) => plan.map(([a, b], i) => [a * k, i === 0 || i === 3 ? b : z - depth * k]);
  const wall = (slot, ring, y0, y1, color) => {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    }
  };
  wall('base', grow(1.03), footing, BASE, granite);
  for (let i = 0; i < 3; i++) {
    const [a, b, A, B] = [plan[i], plan[i + 1], grow(1.03)[i], grow(1.03)[i + 1]];
    quad4(out, 'base', [A[0], BASE, A[1]], [B[0], BASE, B[1]], [b[0], BASE, b[1]], [a[0], BASE, a[1]], granite);
  }
  wall('plaster', plan, BASE, top - 0.42, blue);
  const eave = grow(1.05);
  wall('stone', eave, top - 0.42, top + 0.04, white);
  fan(out, 'stone', eave.map(([a, b]) => [a, top - 0.42, b]).toReversed(), white);
  const apex = [0, 10.4, z];
  for (let i = 0; i < 3; i++) {
    const a = [eave[i][0], top + 0.04, eave[i][1]];
    const b = [eave[i + 1][0], top + 0.04, eave[i + 1][1]];
    tri(out, 'tile', a, b, apex, slate);
    if (tier && i) beam(out, 'stone', a, apex, 0.2, 0.2, white);
    const F = facade([plan[i][0], plan[i][1]], [plan[i + 1][0] - plan[i][0], plan[i + 1][1] - plan[i][1]]);
    const w = Math.hypot(plan[i + 1][0] - plan[i][0], plan[i + 1][1] - plan[i][1]);
    lancet(out, F, w / 2, 0.4, 2.0, 5.0, tier, { fill: blue, bars: 0, orders: 2, d: 0.12 });
    if (!tier) continue;
    if (i === 1) disc(out, F, w / 2, 3.95, 0.4, 0.27, 8, 'glass', dark);
    for (const u of [0.25, w - 0.25]) fbox(out, 'stone', F, u - 0.2, u + 0.2, BASE, top - 0.42, 0, 0.12, white);
  }
}

function build(out, tier) {
  const o = turned(out);
  nave(o, tier);
  aisles(o, tier);
  frontBlock(o, tier);
  portal(o, tier);
  tower(o, tier);
  transept(o, tier);
  rearChapel(o, tier);
}

const grade = -0.6;
export const buildSkyline = outward((out) => build(out, 0), { grade, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade, maxTriangles: 16000 });
export const buildMaster = outward((out) => build(out, 3), { grade, maxTriangles: 16000 });
