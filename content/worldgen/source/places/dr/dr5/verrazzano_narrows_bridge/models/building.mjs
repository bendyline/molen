/**
 * Verrazzano-Narrows Bridge, New York (Othmar Ammann, 1964; lower deck 1969): the 1,298 m main span and
 * its side spans, four cables on two plain steel towers 211 m high with one arched portal near the top
 * and none between, both decks inside one stiffening truss, the pedestals in their rings of boulders and
 * the concrete anchorages with the cable housings on either side of the road.
 *
 * Frame (footprint.json): origin on the water midway between the towers, +X to the Brooklyn tower, -X to
 * the Staten Island tower, +Z to the south (the Lower Bay), Y above sea level. The model ends just behind
 * both anchorages; the approach viaducts are the map's, joined at `deck(±END)`.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  rock: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.95 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STEEL = rgb('a3b4ad'),
  STEEL_DARK = rgb('899a94'),
  STEEL_LIGHT = rgb('b2c1bb'),
  CABLE = rgb('aebbb6'),
  UNDER = rgb('77857f');
const ROAD = rgb('66676a'),
  EDGE = rgb('8f9492'),
  BARRIER = rgb('b7b4ab'),
  LINE = rgb('e6e4da');
const CONCRETE = rgb('c3bcad'),
  CONCRETE_DARK = rgb('aaa293'),
  GRANITE = rgb('b0aca2'),
  GRANITE_DARK = rgb('8f8c85'),
  ROCK = rgb('8a8072'),
  ROCK_LIGHT = rgb('a0968a');

export const TOWER = 648.15; // towers at x = ±TOWER
export const END = 1100; // the model's road ends, just behind the anchorages
const TOP = 211,
  SADDLE = 204,
  SAG = 117.3;
const LEG = [11.6, 19.8]; // each leg across the bridge
const TRUSS = 15.2,
  DEPTH = 7.3;
const PANEL = (2 * TOWER) / 86;
/** Top of the upper roadway: a parabola between the towers, then its tangent down to the anchorages. */
export const deck = (x) => {
  const a = Math.abs(x);
  return a <= TOWER ? 79 - 13 * (a / TOWER) ** 2 : 66 - (26 / TOWER) * (a - TOWER);
};
export const lowerDeck = (x) => deck(x) - DEPTH;
const FRONT = 994,
  BACK = 1092; // the anchorages' faces
const LAND = FRONT + 6; // where the cables go into their housings
/** Middle of the cables over x. */
const cable = (x) => {
  const a = Math.abs(x);
  if (a <= TOWER) return SADDLE - SAG * (1 - (a / TOWER) ** 2);
  const t = (a - TOWER) / (LAND - TOWER),
    end = deck(LAND) + 2.2;
  return SADDLE + (end - SADDLE) * t - 4 * 8.6 * t * (1 - t);
};

/** A long member with one cross-section [y, z][] (above `line(x)`) through the stations `xs`. */
function sweep(out, slot, xs, line, section, color, cap = true) {
  loft(
    out,
    slot,
    xs.map((x) => section.map(([y, z]) => [x, line(x) + y, z])),
    color,
    { cap },
  );
}
const rect = (y0, y1, z0, z1) => [
  [y0, z0],
  [y1, z0],
  [y1, z1],
  [y0, z1],
];
const stations = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A bar in the plane z between two [x, y] points: a box (4 sides) or a three-sided prism. */
function bar(out, slot, a, b, z, width, depth, color, sides = 3) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy);
  const ox = -dy / n,
    oy = dx / n;
  const w = width / 2,
    d = depth / 2;
  const s = Math.sign(z) || 1;
  const section = sides === 3 ? [[-w, d * s], [w, d * s], [0, -d * s]] : [[-w, -d], [w, -d], [w, d], [-w, d]];
  if (s > 0 && sides === 3) section.reverse();
  loft(out, slot, [a, b].map((q) => section.map(([u, v]) => [q[0] + ox * u, q[1] + oy * u, z + v])), color, { cap: false });
}

function decks(out, detail) {
  const xs = stations(-FRONT + 1, FRONT - 1, [(2 * FRONT) / 14, 4 * PANEL, 4 * PANEL, 2 * PANEL][detail]);
  const half = detail < 2 ? TRUSS + 0.5 : 14.6; // the far levels draw the chords as the slabs' edges
  const thick = detail < 2 ? 1.35 : 0.75;
  // Upper slab with its edge girders, lower slab, and the truss chords.
  for (const line of [deck, lowerDeck]) {
    sweep(out, 'road', xs, line, rect(-thick, 0, -half, half), ROAD);
    // Between the cable housings the road is narrower.
    for (const s of [1, -1]) sweep(out, 'road', s > 0 ? [FRONT - 5, END] : [-END, -FRONT + 5], line, rect(-thick - 0.06, -0.02, -12.3, 12.3), ROAD);
  }
  if (detail === 0) return;
  for (const s of detail > 1 ? [1, -1] : []) {
    const z = s * TRUSS;
    const chord = stations(-FRONT + 2.2, FRONT - 2.2, (detail === 2 ? 4 : 2) * PANEL);
    sweep(out, 'steel', chord, deck, rect(-1.35, 0.12, z - 0.62, z + 0.62), STEEL);
    sweep(out, 'steel', chord, lowerDeck, rect(-1.35, 0.1, z - 0.62, z + 0.62), STEEL);
  }
  // Warren web: a V in every panel, and a hanger post at every node of the finer levels.
  const wide = detail === 1 ? 3 : 1;
  const count = Math.floor(FRONT / (PANEL * wide));
  const step = PANEL * wide;
  for (let i = -count; i < count; i++) {
    const x0 = i * step,
      x1 = x0 + step,
      mid = (x0 + x1) / 2;
    if (Math.abs(Math.abs(mid) - TOWER) < 4) continue;
    for (const s of [1, -1]) {
      const z = s * TRUSS,
        w = [0, 1.5, 0.95, 0.85][detail],
        d = [0, 0.7, 0.6, 0.6][detail];
      bar(out, 'steel', [x0, deck(x0) - 1], [mid, lowerDeck(mid) - 0.5], z, w, d, STEEL_LIGHT, detail === 3 ? 4 : 3);
      bar(out, 'steel', [mid, lowerDeck(mid) - 0.5], [x1, deck(x1) - 1], z, w, d, STEEL_LIGHT, detail === 3 ? 4 : 3);
      if (detail === 3) {
        bar(out, 'steel', [x0, lowerDeck(x0) - 0.5], [x0, deck(x0) - 1], z, 0.5, 0.45, STEEL);
        // Gusset plates where the web meets the chords.
        const y = lowerDeck(mid) + 0.1,
          Y = deck(x0) - 1.35;
        for (const t of [0.36, -0.36]) {
          const g = (pts) => {
            const [a, b, c, e] = pts.map(([x, h]) => [x, h, z + t]);
            quad4(out, 'steel', a, b, c, e, STEEL);
          };
          const L = [[mid - 1.9, y], [mid + 1.9, y], [mid + 1.1, y + 1.5], [mid - 1.1, y + 1.5]];
          const U = [[x0 - 1.9, Y], [x0 - 1.1, Y - 1.5], [x0 + 1.1, Y - 1.5], [x0 + 1.9, Y]];
          g(t > 0 ? L : [...L].reverse());
          g(t > 0 ? U : [...U].reverse());
        }
      }
    }
    if (detail === 3) {
      // Floor beams under both decks.
      for (const [line, y, h] of [
        [deck, -0.7, 1.1],
        [lowerDeck, -0.8, 1.2],
      ]) {
        const Y = line(x0) + y + 0.05;
        abox(out, 'steel', [x0 - 0.25, Y - h, -TRUSS + 0.4], [x0 + 0.25, Y, TRUSS - 0.4], UNDER);
      }
    }
  }
  if (detail < 2) return;
  // Parapets, the edge strips outside them and the two barriers of the reversible lane.
  const wall = stations(-FRONT, FRONT, (detail === 3 ? 2 : 4) * PANEL);
  for (const s of [1, -1]) {
    sweep(out, 'concrete', wall, deck, rect(-0.1, 0.95, s * 11.2 - 0.22, s * 11.2 + 0.22), BARRIER);
    if (detail === 3) {
      sweep(out, 'concrete', wall, lowerDeck, rect(-0.1, 0.95, s * 11.2 - 0.22, s * 11.2 + 0.22), BARRIER);
      sweep(out, 'steel', wall, deck, rect(1.35, 1.5, s * 11.2 - 0.08, s * 11.2 + 0.08), STEEL);
      sweep(out, 'steel', wall, deck, rect(-0.1, 0.18, s * 13 - 1.1, s * 13 + 1.1), EDGE);
    }
  }
  sweep(out, 'concrete', wall, deck, rect(-0.1, 0.85, 0.95, 1.35), BARRIER);
  if (detail < 3) return;
  sweep(out, 'concrete', wall, deck, rect(-0.1, 0.8, -3.1, -2.75), BARRIER);
  sweep(out, 'concrete', wall, lowerDeck, rect(-0.1, 0.85, -0.2, 0.2), BARRIER);
  // Lane lines: edges solid, lanes dashed.
  const quad = (x0, x1, z, w) =>
    quad4(out, 'paint', [x0, deck(x0) + 0.05, z + w], [x1, deck(x1) + 0.05, z + w], [x1, deck(x1) + 0.05, z - w], [x0, deck(x0) + 0.05, z - w], LINE);
  for (let i = 0; i + 1 < wall.length; i++) for (const z of [-10.5, 10.5]) quad(wall[i], wall[i + 1], z, 0.1);
  for (let x = -END + 4; x < END - 5; x += PANEL) for (const z of [-7.9, -5.3, 4.4, 7.4]) quad(x, x + 4, z, 0.1);
  // Lamp standards on both parapets.
  for (let i = -23; i <= 23; i++) {
    const x = (i + 0.5) * 3 * PANEL;
    if (Math.abs(Math.abs(x) - TOWER) < 12) continue;
    for (const s of [1, -1]) {
      const y = deck(x),
        z = s * 11.75;
      abox(out, 'steel', [x - 0.11, y - 0.4, z - 0.11], [x + 0.11, y + 10.5, z + 0.11], STEEL_DARK);
      abox(out, 'steel', [x - 0.09, y + 10.3, Math.min(z, z - s * 2.6)], [x + 0.09, y + 10.5, Math.max(z, z - s * 2.6)], STEEL_DARK);
      abox(out, 'steel', [x - 0.2, y + 10.12, z - s * 2.9 - 0.45], [x + 0.2, y + 10.42, z - s * 2.9 + 0.45], STEEL_DARK);
    }
  }
}

function cables(out, detail) {
  const r = [1.5, 1, 0.62, 0.5][detail],
    sides = [4, 4, 5, 6][detail];
  const zs = detail < 2 ? [15.7] : [14.2, 17.2];
  const ring = Array.from({ length: sides }, (_, k) => {
    const a = (2 * Math.PI * (k + 0.5)) / sides;
    return [r * Math.sin(a), r * Math.cos(a) * (detail < 2 ? 1.3 : 1)];
  });
  const main = stations(-TOWER, TOWER, [118, 82, 2 * PANEL, PANEL][detail]);
  const side = stations(TOWER, LAND + 3, [118, 88, 2 * PANEL, PANEL][detail]);
  for (const s of [1, -1])
    for (const z of zs) {
      const section = ring.map(([y, v]) => [y, s * z + v]);
      sweep(out, 'steel', main, cable, section, CABLE);
      sweep(out, 'steel', side, cable, section, CABLE);
      sweep(out, 'steel', side.map((x) => -x).reverse(), cable, section, CABLE);
    }
  if (detail === 0) return;
  // Suspenders at the panel points.
  const wide = detail === 1 ? 3 : 1,
    step = PANEL * wide,
    count = Math.floor((FRONT - 20) / step);
  for (let i = -count; i <= count; i++) {
    const x = i * step;
    if (Math.abs(Math.abs(x) - TOWER) < 9) continue;
    const y0 = deck(x) - 0.6,
      y1 = cable(x);
    if (y1 - y0 < 2) continue;
    const w = [0, 0.62, 0.4, 0.16][detail];
    for (const s of [1, -1])
      for (const z of detail < 3 ? [15.7] : zs) {
        if (detail < 3) {
          bar(out, 'steel', [x, y0], [x, y1], s * z, w, w, CABLE);
          continue;
        }
        for (const o of [-0.3, 0.3]) bar(out, 'steel', [x + o, y0], [x + o, y1], s * z, w, w, CABLE);
        bar(out, 'steel', [x - 0.5, cable(x - 0.5)], [x + 0.5, cable(x + 0.5)], s * z, 1.24, 1.24, CABLE, 4);
      }
  }
}

/** The hand ropes over each cable, closeup only. */
function handRopes(out) {
  const xs = [...stations(-TOWER + 6, TOWER - 6, 4 * PANEL)];
  for (const s of [1, -1])
    for (const z of [14.2, 17.2])
      for (const o of [-0.42, 0.42])
        for (let i = 0; i + 1 < xs.length; i++)
          bar(out, 'steel', [xs[i], cable(xs[i]) + 1.4], [xs[i + 1], cable(xs[i + 1]) + 1.4], s * z + o, 0.07, 0.07, CABLE);
}

/** Half the depth of a tower leg along the bridge. */
const legHalf = (y) => 7.5 - (2.25 * (y - 9)) / (TOP - 9);

function towerLeg(out, cx, s, detail) {
  const [z0, z1] = LEG;
  const levels = [9, TOP];
  const section = (y, inset) => {
    const a = legHalf(y);
    if (detail < 2)
      return [[-a, z0], [a, z0], [a, z1], [-a, z1]].map(([x, z]) => [cx + x, y, s * z]);
    const g = inset; // depth of the flutes
    const p = [
      [-a, z0], [-a + 2.4, z0], [-a + 2.4, z0 + g], [-1, z0 + g], [-1, z0], [1, z0], [1, z0 + g], [a - 2.4, z0 + g], [a - 2.4, z0], [a, z0],
      [a, z0 + 2.3], [a - g, z0 + 2.3], [a - g, z1 - 2.3], [a, z1 - 2.3],
      [a, z1], [a - 2.4, z1], [a - 2.4, z1 - g], [1, z1 - g], [1, z1], [-1, z1], [-1, z1 - g], [-a + 2.4, z1 - g], [-a + 2.4, z1], [-a, z1],
      [-a, z1 - 2.3], [-a + g, z1 - 2.3], [-a + g, z0 + 2.3], [-a, z0 + 2.3],
    ];
    return p.map(([x, z]) => [cx + x, y, s * z]);
  };
  loft(out, 'steel', levels.map((y) => (s > 0 ? section(y, 0.75).reverse() : section(y, 0.75))), STEEL, { cap: detail < 2 });
  if (detail < 2) return;
  // Plinth and cap close the fluted shaft; the darker flutes show as recesses.
  const b = legHalf(9) + 0.5,
    t = legHalf(TOP) + 0.35;
  const zs = (a, c) => [Math.min(s * a, s * c), Math.max(s * a, s * c)];
  const [p0, p1] = zs(z0 - 0.5, z1 + 0.5),
    [q0, q1] = zs(z0 - 0.2, z1 + 0.35);
  abox(out, 'steel', [cx - b, 7, p0], [cx + b, 10.2, p1], STEEL_DARK);
  abox(out, 'steel', [cx - t, TOP - 1.1, q0], [cx + t, TOP + 0.25, q1], STEEL_LIGHT);
  if (detail < 3) return;
  // The saddle hoods where the cables go in. The joints between the tiers are too fine to show.
  for (const z of [14.2, 17.2])
    for (const e of [1, -1]) {
      const x = cx + e * legHalf(SADDLE);
      abox(out, 'steel', [Math.min(x - e, x + e * 1.3), SADDLE - 2, s * z - 0.95], [Math.max(x - e, x + e * 1.3), SADDLE + 1.6, s * z + 0.95], STEEL_DARK);
    }
  for (const e of [1, -1]) abox(out, 'steel', [cx + e * 3.5 - 0.1, TOP, s * 17 - 0.1], [cx + e * 3.5 + 0.1, TOP + 3.4, s * 17 + 0.1], STEEL_DARK);
}

/** A plate between the legs with an arched underside: `under(z)` to `top`, `half` thick each way. */
function portal(out, cx, half, under, top, steps, color) {
  const w = LEG[0] + 1.6;
  const zs = Array.from({ length: steps + 1 }, (_, k) => -w + (2 * w * k) / steps);
  for (let k = 0; k < steps; k++) {
    const [a, b] = [zs[k], zs[k + 1]],
      [ya, yb] = [under(a), under(b)];
    for (const e of [1, -1]) {
      const x = cx + e * half;
      const p = [[x, ya, a], [x, top, a], [x, top, b], [x, yb, b]];
      quad4(out, 'steel', ...(e > 0 ? p : p.reverse()), color);
    }
    quad4(out, 'steel', [cx - half, ya, a], [cx + half, ya, a], [cx + half, yb, b], [cx - half, yb, b], STEEL_DARK);
  }
  quad4(out, 'steel', [cx - half, top, -w], [cx - half, top, w], [cx + half, top, w], [cx + half, top, -w], color);
}

function tower(out, side, detail) {
  const cx = side * TOWER;
  for (const s of [1, -1]) towerLeg(out, cx, s, detail);
  const steps = [6, 10, 16, 28][detail];
  const R = LEG[0];
  const arch = (z) => 165 + 13 * Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(z) / R) ** 2));
  portal(out, cx, 4.3, arch, TOP - 0.6, steps, STEEL);
  // A deep plate girder with a level underside ties the legs together below the lower road.
  portal(out, cx, 5.2, () => 42, 57.2, 1, STEEL);
  if (detail === 3) {
    // Seams of the portal's plates, and the rim round the arch.
    for (const e of [1, -1]) {
      const x = cx + e * 4.3;
      for (const z of [-9.4, -6.2, -3.1, 0, 3.1, 6.2, 9.4])
        abox(out, 'steel', [Math.min(x - e * 0.2, x + e * 0.12), arch(z) + 0.4, z - 0.14], [Math.max(x - e * 0.2, x + e * 0.12), TOP - 1.2, z + 0.14], STEEL_DARK);
    }
  }
  pedestal(out, cx, detail);
}

function pedestal(out, cx, detail) {
  const box = (x, z, c) => [
    [-x + c, -z], [x - c, -z], [x, -z + c], [x, z - c], [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c],
  ].map(([a, b]) => [cx + a, b]);
  const plain = (x, z) => [[-x, -z], [x, -z], [x, z], [-x, z]].map(([a, b]) => [cx + a, b]);
  // One block under each leg, and a lower, narrower tie between them.
  const half = 9.6;
  const shift = (ring, s) => ring.map(([a, b]) => [a, b + s * (28.7 - half)]);
  extrude(out, 'granite', plain(8.6, 28.7 - 2 * half + 0.6), -24, 5.4, GRANITE_DARK);
  for (const s of [1, -1]) {
    extrude(out, 'granite', shift(detail < 2 ? plain(11.5, half) : box(11.5, half, 2), s), -24, 7.4, GRANITE);
    if (detail < 2) continue;
    extrude(out, 'granite', shift(box(12.1, half + 0.6, 2.2), s), -23, 1.2, GRANITE);
    extrude(out, 'granite', shift(box(11.9, half + 0.4, 2.1), s), 6.2, 7, GRANITE);
  }
  if (detail < 1) return;
  // The boulder ring that keeps ships off: a low mound with loose rocks on it.
  const n = [0, 16, 28, 44][detail];
  const at = (k, d, y) => {
    const a = (2 * Math.PI * k) / n,
      c = Math.cos(a),
      s = Math.sin(a),
      f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72);
    return [cx + (26 + d) * f(c), y, (43 + d) * f(s)];
  };
  const profile = [[-7, -9], [-2.2, 1], [1.8, 1.1], [7, -9]];
  for (let k = 0; k < n; k++)
    for (let i = 0; i < 4; i++) {
      const [a, b] = [profile[i], profile[(i + 1) % 4]];
      quad4(out, 'rock', at(k + 1, ...a), at(k + 1, ...b), at(k, ...b), at(k, ...a), ROCK);
    }
  if (detail < 2) return;
  const rocks = detail === 3 ? 132 : 44;
  let seed = 7 + (cx > 0 ? 1 : 0);
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 6; i++) random();
  for (let i = 0; i < rocks; i++) {
    const [x, , z] = at((i / rocks) * n, (random() - 0.5) * 5.5, 0);
    const r = 1.2 + random() * 1.3,
      y = 0.5 + random() * 0.6,
      turn = random() * 3;
    const corner = (k, q, h) => [
      x + Math.cos(turn + (k * Math.PI) / 2) * r * q * (k % 2 ? 0.8 : 1.15),
      y + h * r * 0.7,
      z + Math.sin(turn + (k * Math.PI) / 2) * r * q * (k % 2 ? 0.8 : 1.15),
    ];
    loft(out, 'rock', [[3, 2, 1, 0].map((k) => corner(k, 1.1, -1.4)), [3, 2, 1, 0].map((k) => corner(k, 0.72, 1))], i % 3 ? ROCK : ROCK_LIGHT);
  }
}

/** Anchorage of one bank: `ground` is what its base is carried down to. */
function anchorage(out, side, base, detail) {
  const X = (x) => side * x;
  const prism = (slot, pts, z0, z1, color) => {
    // A profile in x and y drawn across from z0 to z1.
    const p = pts.map(([x, y]) => [X(x), y]);
    if (side < 0) p.reverse();
    loft(out, slot, [z0, z1].map((z) => p.map(([x, y]) => [x, y, z])), color);
  };
  const y = (x) => lowerDeck(x) - 0.4;
  prism('concrete', [[FRONT, base + 0.5], [BACK - 0.6, base + 0.5], [BACK - 0.6, y(BACK - 0.6)], [FRONT, y(FRONT)]], -18.4, 18.4, CONCRETE_DARK);
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [12.4, 24.4] : [-24.4, -12.4];
    const top = deck(FRONT) + 4.6;
    prism(
      'concrete',
      [[FRONT - 2, base], [BACK, base], [BACK, lowerDeck(BACK) - 1], [BACK - 8, lowerDeck(BACK) + 2], [FRONT + 14, top], [FRONT - 2, top]],
      a,
      b,
      CONCRETE,
    );
    if (detail < 2) continue;
    // Buttress strips and a coping on the outer face.
    const face = s * 24.4;
    const zz = (d0, d1) => [Math.min(face + s * d0, face + s * d1), Math.max(face + s * d0, face + s * d1)];
    const slope = (x) => (x < FRONT + 14 ? top : top + ((lowerDeck(BACK) + 2 - top) * (x - FRONT - 14)) / (BACK - 8 - FRONT - 14));
    for (let k = 0; k < 8; k++) {
      const x = FRONT + 1 + k * 11.6,
        [q0, q1] = zz(-0.3, 0.45);
      prism('concrete', [[x, base - 0.4], [x + 1.6, base - 0.4], [x + 1.6, slope(x + 1.6) - 0.5], [x, slope(x) - 0.5]], q0, q1, CONCRETE_DARK);
    }
    if (detail < 3) continue;
    const [q0, q1] = zz(-0.8, 0.55);
    prism('concrete', [[FRONT - 2.5, top - 0.5], [FRONT + 14, top - 0.5], [BACK - 8, lowerDeck(BACK) + 1.5], [BACK - 8, lowerDeck(BACK) + 2.35], [FRONT + 14, top + 0.35], [FRONT - 2.5, top + 0.35]], q0, q1, CONCRETE);
    // Dark mouths where the cables go in.
    for (const z of [14.2, 17.2]) abox(out, 'steel', [Math.min(X(FRONT - 2.35), X(FRONT - 1)), cable(FRONT) - 1.5, s * z - 1.1], [Math.max(X(FRONT - 2.35), X(FRONT - 1)), cable(FRONT) + 1.5, s * z + 1.1], UNDER);
  }
  if (detail < 2) return;
  // Piers carrying the end of both decks behind the block, in the line of the map's viaduct.
  for (const z of [-9, 0, 9]) abox(out, 'concrete', [Math.min(X(BACK + 1), X(BACK + 4)), base - 0.2, z - 1.3], [Math.max(X(BACK + 1), X(BACK + 4)), lowerDeck(BACK + 4) - 0.6, z + 1.3], CONCRETE_DARK);
}

function build(out, detail) {
  decks(out, detail);
  cables(out, detail);
  if (detail === 3) handRopes(out);
  for (const s of [-1, 1]) tower(out, s, detail);
  anchorage(out, -1, 14, detail);
  anchorage(out, 1, 1, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['steel', 'concrete', 'granite', 'rock', 'road', 'paint'],
  });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
