/**
 * Nehru Centre, Worli: a round white tower in a lattice of crossing concrete blades, standing at the
 * head of a sloping lawn and a red stair, with a low exhibition block behind it.
 *
 * The circle of the tower, the block, the lawn and the stair come from the open map; heights and all
 * parts are measured on open photographs (reference-rights/open-review.md). The origin is the middle
 * of the tower at the level of the foot of the stair. +Z runs down the lawn to the north, +X west.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  garden: { slot: 'roof', localRef: 'palette:#ffffff', name: 'lawn and planting', roughness: 0.97, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  stair: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  panel: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'windows', roughness: 0.4, metallic: 0.05 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', name: 'sculpture', roughness: 0.7, metallic: 0.1 },
};

const color = {
  white: rgb('eeece4'),
  blade: rgb('f1efe8'),
  wall: rgb('dfdcd2'),
  /** The far levels have no deep blades, so the wall itself carries their shade. */
  shaded: rgb('b9b6ab'),
  distant: rgb('d3d0c7'),
  recess: rgb('b7b1a6'),
  lattice: rgb('aeaaa0'),
  roof: rgb('c9c5ba'),
  base: rgb('cfcbc0'),
  under: rgb('8f8b82'),
  glass: rgb('4b565c'),
  blind: rgb('a3a9a8'),
  bar: rgb('e4e2da'),
  lawn: rgb('4a6b2c'),
  hedge: rgb('3f5a2c'),
  red: rgb('7a3230'),
  brown: rgb('9a5a38'),
  water: rgb('7f97a0'),
  bronze: rgb('4a4a48'),
};

const tau = 2 * Math.PI;
export const heightMeters = 69.9;
export const footingY = -4;
/** The garden rises 42 ft. */
const terrace = 12.8;
const roof = 20.8;
const wing = 20.5;
/** Twelve rows of windows, a 12 ft storey apart; the lattice crosses at and between them. */
const firstRow = 25.1;
const storey = 3.655;
const ringFoot = firstRow + 11.5 * storey;
const outerRadius = 13.15;
const innerRadius = 12;
const ninth = tau / 40;

const lawnY = (z) => (terrace * (133 - z)) / 94;
const stairY = (z) => (terrace * (138.5 - z)) / 81.5;
const stairRight = (z) => -11 + ((z - 57) * 3) / 81.5;
const stairLeft = (z) => stairRight(z) - 15.5;

/** One flat face looking the way of `hint`. */
function face(out, slot, points, hint, tint) {
  const n = normalFor(...points.slice(0, 3));
  const list = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? points : [...points].reverse();
  const normal = normalFor(...list.slice(0, 3));
  if (!normal.every(Number.isFinite)) return;
  const axis = Math.abs(normal[1]) > 0.7 ? [0, 2] : Math.abs(normal[0]) > Math.abs(normal[2]) ? [2, 1] : [0, 1];
  out.addConvexPolygon(slot, 'palette:#ffffff', list, normal, (p) => [p[axis[0]], p[axis[1]]], tint);
}
const up = [0, 1, 0];
const down = [0, -1, 0];

/** A point on the drum: `turn` in steps of nine degrees from the garden axis. */
const polar = (turn, y, r) => [r * Math.sin(turn * ninth), y, r * Math.cos(turn * ninth)];

/** Bands of a drum; each ring [height, radius, slot, tint] names the band that ends in it. */
function drum(out, rings, sides) {
  for (let i = 0; i < sides; i++) {
    const [a, b] = [(i * 40) / sides, ((i + 1) * 40) / sides];
    const middle = polar((a + b) / 2, 0, 1);
    for (let j = 1; j < rings.length; j++) {
      const [low, high] = [rings[j - 1], rings[j]];
      const points = low[1] ? [polar(a, low[0], low[1]), polar(b, low[0], low[1])] : [polar(a, low[0], 0)];
      if (high[1]) points.push(polar(b, high[0], high[1]), polar(a, high[0], high[1]));
      else points.push(polar(a, high[0], 0));
      const level = high[0] === low[0];
      const inside = high[0] < low[0];
      const hint = level ? (high[1] < low[1] ? up : down) : middle.map((v) => (inside ? -v : v));
      face(out, high[2] ?? 'plaster', points, hint, high[3] ?? color.white);
    }
  }
}

/** The crossing blades between inner wall and outer face, and the piers that carry them. */
function lattice(out, { depth }) {
  const w = 0.19;
  const step = 0.92 / 9;
  const [inner, outer] = depth ? [innerRadius - 0.25, outerRadius] : [0, outerRadius + 0.04];
  const two = (a, b, c, d, hint, tint) => {
    face(out, 'plaster', [a, b, c], hint, tint);
    face(out, 'plaster', [a, c, d], hint, tint);
  };
  for (let m = 0; m < 23; m++) {
    const y0 = firstRow + (m * storey) / 2;
    const y1 = y0 + storey / 2;
    for (let j = m % 2; j < 40; j += 2) {
      const radial = polar(j, 0, 1);
      for (const s of [-1, 1]) {
        const low = [polar(j + s * step, y0, outer), polar(j + s, y1 - w, outer)];
        const high = [polar(j, y0 + w, outer), polar(j + s * (1 - step), y1, outer)];
        two(low[0], low[1], high[1], high[0], polar(j + s / 2, 0, 1), color.blade);
        if (!depth) continue;
        two(low[0], low[1], polar(j + s, y1 - w, inner), polar(j + s * step, y0, inner), down, color.white);
        two(high[0], high[1], polar(j + s * (1 - step), y1, inner), polar(j, y0 + w, inner), up, color.white);
      }
      if (depth)
        face(
          out,
          'plaster',
          [polar(j - step, y0, outer), polar(j, y0 - w, outer), polar(j + step, y0, outer), polar(j, y0 + w, outer)],
          radial,
          color.blade,
        );
    }
  }
  for (let j = 0; j < 40; j += 2) {
    const [x, , z] = polar(j, 0, 1);
    const F = facade([0, 0], [z, -x]);
    if (depth) {
      fbox(out, 'plaster', F, -0.21, 0.21, footingY, firstRow - 0.1, inner, outer, color.blade);
      // Lower half of the crossing under the ring.
      face(out, 'plaster', [polar(j + 1 - step, ringFoot, outer), polar(j + 1, ringFoot - w, outer), polar(j + 1 + step, ringFoot, outer)], polar(j + 1, 0, 1), color.blade);
    } else quad4(out, 'plaster', F.P(-0.25, footingY, outer), F.P(0.25, footingY, outer), F.P(0.25, firstRow, outer), F.P(-0.25, firstRow, outer), color.blade);
  }
}

function windows(out, radius, detail) {
  const plane = radius * Math.cos(ninth) + 0.05;
  for (let j = 1; j < 40; j += 2) {
    const [x, , z] = polar(j, 0, 1);
    const F = facade([0, 0], [z, -x]);
    for (let row = detail ? -1 : 0; row < 12; row++) {
      const y = firstRow + row * storey;
      const tint = (j * 3 + row * 5) % 7 === 0 ? color.blind : color.glass;
      const outline = detail
        ? [[-1.25, 0], [-0.65, -0.75], [0.65, -0.75], [1.25, 0], [0.65, 0.75], [-0.65, 0.75]]
        : [[-1.2, 0], [0, -1], [1.2, 0], [0, 1]];
      face(out, 'glass', outline.map(([u, v]) => F.P(u, y + v, plane)), [x, 0, z], tint);
      if (detail)
        for (const u of [-0.4, 0.4])
          quad4(out, 'plaster', F.P(u - 0.05, y - 0.72, plane + 0.05), F.P(u + 0.05, y - 0.72, plane + 0.05), F.P(u + 0.05, y + 0.72, plane + 0.05), F.P(u - 0.05, y + 0.72, plane + 0.05), color.bar);
    }
  }
}

function tower(out, { fine, near }) {
  const wall = fine ? innerRadius : near ? 13 : 13.1;
  drum(out, [[footingY, wall], [ringFoot, wall, 'plaster', fine ? color.wall : near ? color.shaded : color.distant]], 20);
  const sides = fine ? 40 : 20;
  drum(
    out,
    [
      [ringFoot, fine ? 11.6 : 12.6],
      [ringFoot, outerRadius],
      [68.5, outerRadius],
      [68.5, 12.5],
      [67.6, 12.5],
      [67.6, 0, 'plaster', color.roof],
    ].slice(near ? 0 : 1),
    sides,
  );
  drum(out, [[67.6, 5.5], [heightMeters, 5.5], [heightMeters, 0, 'plaster', color.roof]], fine ? 24 : near ? 12 : 8);
  if (near) lattice(out, { depth: fine });
  windows(out, wall, fine);
}

/** The polygon with every side moved out by its own distance. */
function moved(ring, distance) {
  const sides = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ax, az] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    return { a: [a[0] - az * distance[i], a[1] + ax * distance[i]], along: [ax, az] };
  });
  return sides.map((next, i) => {
    const before = sides[(i + sides.length - 1) % sides.length];
    const cross = before.along[0] * next.along[1] - before.along[1] * next.along[0];
    const t = ((next.a[0] - before.a[0]) * next.along[1] - (next.a[1] - before.a[1]) * next.along[0]) / cross;
    return [before.a[0] + before.along[0] * t, before.a[1] + before.along[1] * t];
  });
}

/**
 * Walls with ledges round a convex plan. Each ring [height, share, slot, tint] stands `share` of the
 * overhang of its side out from the wall; the last one carries the roof.
 */
function stacked(out, plan, overhang, rings, top, skip = []) {
  const place = rings.map(([, share]) => moved(plan, overhang.map((v) => v * share)));
  for (let i = 0; i < plan.length; i++) {
    if (skip.includes(i)) continue;
    const [a, b] = [plan[i], plan[(i + 1) % plan.length]];
    const normal = [-(b[1] - a[1]), 0, b[0] - a[0]];
    for (let j = 1; j < rings.length; j++) {
      const [[y0, s0], [y1, s1, slot = 'plaster', tint = color.white]] = [rings[j - 1], rings[j]];
      if (y0 === y1 && (s0 === s1 || !overhang[i])) continue;
      const [p, q] = [place[j - 1], place[j]];
      const k = (i + 1) % plan.length;
      const hint = y0 === y1 ? up : s1 > s0 && overhang[i] ? [normal[0], -Math.hypot(...normal), normal[2]] : normal;
      face(out, slot, [[p[i][0], y0, p[i][1]], [p[k][0], y0, p[k][1]], [q[k][0], y1, q[k][1]], [q[i][0], y1, q[i][1]]], hint, tint);
    }
  }
  const [y, , slot = 'plaster', tint = color.roof] = top;
  face(out, slot, place.at(-1).map(([x, z]) => [x, y, z]), up, tint);
}

/** A plain block on a convex plan; `level` gives the height of its top at a point. */
function solid(out, plan, level, slot, tint, topSlot = slot, topTint = tint, low = footingY) {
  const height = typeof level === 'number' ? () => level : level;
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length];
    face(out, slot, [[a[0], low, a[1]], [b[0], low, b[1]], [b[0], height(...b), b[1]], [a[0], height(...a), a[1]]], [-(b[1] - a[1]), 0, b[0] - a[0]], tint);
  });
  face(out, topSlot, plan.map(([x, z]) => [x, height(x, z), z]), up, topTint);
}

/** A beam on edge from a to b with a sloping top. */
function rail(out, slot, a, b, width, lift, low, tint) {
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const side = [(-(b[2] - a[2]) / length) * (width / 2), ((b[0] - a[0]) / length) * (width / 2)];
  const plan = [
    [a[0] - side[0], a[2] - side[1], a[1]],
    [b[0] - side[0], b[2] - side[1], b[1]],
    [b[0] + side[0], b[2] + side[1], b[1]],
    [a[0] + side[0], a[2] + side[1], a[1]],
  ];
  const heights = new Map(plan.map(([x, z, y]) => [`${x},${z}`, y]));
  solid(out, outwardRing(plan.map(([x, z]) => [x, z])), (x, z) => heights.get(`${x},${z}`) + lift, slot, tint, slot, tint, low);
}

/** Sides of a plan that look the given way get the overhang; the rest stand flush. */
const overhangs = (plan, choose) =>
  plan.map((a, i) => {
    const b = plan[(i + 1) % plan.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return choose(-(b[1] - a[1]) / length, (b[0] - a[0]) / length);
  });

/** The terraced foyer between stair and tower: three white ledges with shaded lattice between. */
function foyer(out, { near }) {
  const lower = outwardRing([[-32.5, -13], [0, -13], [9.3, 9.3], [11.5, 15], [-7.5, 34], [-32.5, 34]]);
  const upper = outwardRing([[-27, -13], [0, -13], [9.3, 9.3], [11.5, 15], [-3, 29.5], [-27, 29.5]]);
  const free = (nx, nz) => (nx < -0.9 || (nz > 0.5 && nx < 0.8) ? 2.2 : 0);
  const inset = (plan) => {
    const by = overhangs(plan, free);
    return [moved(plan, by.map((v) => -v)), by];
  };
  const shade = ['panel', color.recess];
  const [low, lowBy] = inset(lower);
  const [high, highBy] = inset(upper);
  if (near) {
    stacked(out, low, lowBy, [[terrace, 0], [13.3, 0, ...shade], [14.3, 1], [15.2, 1], [15.2, 0], [16.1, 0, ...shade], [17.1, 1], [18, 1]], [18]);
    stacked(out, high, highBy, [[18, 0], [18.9, 0, ...shade], [19.9, 1], [roof, 1]], [roof]);
  } else {
    stacked(out, low, lowBy, [[terrace, 0], [14.6, 1, ...shade], [18, 1]], [18]);
    stacked(out, high, highBy, [[18, 0], [19.4, 1, ...shade], [roof, 1]], [roof]);
  }
  // Ground floor either side of the service road that the map draws through here.
  solid(out, outwardRing([[-30.3, -13], [0, -13], [9.3, 9.3], [10.6, 12.8], [1.9, 21.5], [-30.3, 21.5]]), terrace, 'plaster', color.base);
  const deck = outwardRing([[-30.3, 21.5], [1.9, 21.5], [-6.1, 29.5], [-30.3, 29.5]]);
  solid(out, deck, terrace, 'plaster', color.base, 'plaster', color.base, 10.6);
  face(out, 'concrete', deck.map(([x, z]) => [x, 10.6, z]), down, color.under);
  // The open terrace at the head of the stair and the retaining wall over the lawn.
  solid(out, outwardRing([[-32, 29.5], [6.5, 29.5], [6.5, 38.6], [-11, 57], [-32, 57]]), terrace, 'concrete', color.base, 'concrete', color.roof);
  rail(out, 'concrete', [-10.9, terrace, 57.1], [6.7, terrace, 38.5], 0.5, 0.9, 8, color.brown);
  if (!near) return;
  rail(out, 'garden', [-26, roof, 28.4], [-3.4, roof, 28.4], 1.2, 0.8, roof - 0.1, color.hedge);
  rail(out, 'garden', [-2.6, roof, 27.6], [9.4, roof, 15.6], 1.2, 0.8, roof - 0.1, color.hedge);
  // The plinth with the wheel sculpture.
  abox(out, 'plaster', [-19.6, terrace, 39], [-12.4, 14.7, 43], color.white, { bottom: false });
  abox(out, 'stair', [-17, 14.7, 40.2], [-13.6, 16.2, 41.8], color.red, { bottom: false });
  const wheel = Array.from({ length: 8 }, (_, i) => [-14.9 + 1.7 * Math.cos((i * tau) / 8), 18.1 + 1.8 * Math.sin((i * tau) / 8)]);
  for (const [z, hint] of [[41.25, 1], [40.75, -1]]) face(out, 'metal', wheel.map(([x, y]) => [x, y, z]), [0, 0, hint], color.bronze);
  wheel.forEach((a, i) => {
    const b = wheel[(i + 1) % 8];
    face(out, 'metal', [[...a, 40.75], [...b, 40.75], [...b, 41.25], [...a, 41.25]], [a[0] + b[0] + 29.8, a[1] + b[1] - 36.2, 0], color.bronze);
  });
  abox(out, 'metal', [-18.4, 16.2, 40.8], [-16.7, 19.6, 41.2], color.bronze);
}

/** The white exhibition block south of the tower, with its taller hall at the back. */
function block(out, { near, fine }) {
  const plan = outwardRing([[-32, -46], [34.4, -46], [34.4, -13.2], [-32, -13.2]]);
  const by = overhangs(plan, (nx, nz) => (nx > 0.5 ? 1.8 : nx < -0.5 ? 1.5 : nz > 0.5 ? 3 : 1));
  const rings = near ? [[footingY, 0], [18.3, 0], [19.5, 1], [wing, 1]] : [[footingY, 0], [19, 0], [wing, 1]];
  stacked(out, plan, by, rings, [wing]);
  const hall = outwardRing([[-10.5, -47.2], [19, -47.2], [19, -38], [-10.5, -38]]);
  const eave = overhangs(hall, () => 1.3);
  stacked(out, hall, eave, near ? [[footingY, 0], [24.2, 0], [25.2, 1], [26.2, 1], [26.2, 0.2], [27, 0.2]] : [[footingY, 0], [24.8, 0], [26.6, 1]], [near ? 27 : 26.6]);
  // Screens with a small round pattern, drawn as shaded panels.
  const S = facade([0, -47.2], [-1, 0]);
  const pane = (F, u, y0, y1, width, d) =>
    quad4(out, 'panel', F.P(u - width / 2, y0, d), F.P(u + width / 2, y0, d), F.P(u + width / 2, y1, d), F.P(u - width / 2, y1, d), color.lattice);
  for (const x of [15.1, 8, 0.9, -6.2]) {
    pane(S, -x, 20.2, 23.5, 5.7, 0.06);
    pane(S, -x, 14.2, 18.5, 5.7, 0.06);
  }
  const T = facade([0, -46], [-1, 0]);
  for (const x of [30.1, 22.9]) {
    if (near) fbox(out, 'plaster', T, -x - 1.95, -x + 1.95, footingY, 16.6, 0, 0.4, color.white);
    pane(T, -x, 6.7, 15.7, 2.7, near ? 0.46 : 0.06);
  }
  const W = facade([34.4, 0], [0, -1]);
  for (const z of [-40.9, -31.3, -21.7]) {
    const outline = [[-1.7, 7.4], [1.7, 7.4], [1.7, 13.8], [0.9, 15], [-0.9, 15], [-1.7, 13.8]];
    if (near) face(out, 'panel', outline.map(([u, y]) => W.P(u - z, y, 0.06)), [1, 0, 0], color.lattice);
    else pane(W, -z, 7.4, 15, 3.2, 0.06);
  }
  if (fine) rail(out, 'garden', [14.5, wing, -12], [35, wing, -12], 1.2, 0.8, wing - 0.1, color.hedge);
}

function lawn(out, { near }) {
  const plan = outwardRing([[-11, 57], [stairRight(130), 130], [18.7, 127.5], [31.2, 81], [31.5, 39.5], [6.5, 38.6]]);
  solid(out, plan, (_, z) => lawnY(z), 'concrete', color.base, 'garden', color.lawn);
  if (!near) return;
  // Hedges along the west edge, and the raised basin where the palms stand.
  for (const [a, b] of [[[30.6, 40.5], [30.3, 81]], [[30.3, 81], [18, 126.6]]])
    rail(out, 'garden', [a[0], lawnY(a[1]), a[1]], [b[0], lawnY(b[1]), b[1]], 1, 0.7, footingY + 1, color.hedge);
  abox(out, 'plaster', [7, 7.5, 60], [23, 10.2, 67], color.white, { bottom: false });
  abox(out, 'metal', [7.4, 10.1, 60.4], [22.6, 10.25, 66.6], color.water, { bottom: false });
  abox(out, 'garden', [6, 7.5, 67], [24, 9.8, 68.4], color.hedge, { bottom: false });
}

function stair(out, { near, fine }) {
  const [top, foot] = [57, 138.5];
  const across = (z) => [stairLeft(z), stairRight(z)];
  const count = fine ? 42 : near ? 14 : 1;
  for (let i = 0; i < count; i++) {
    const z0 = foot - ((foot - top) * i) / count;
    const z1 = foot - ((foot - top) * (i + 1)) / count;
    const [a, b] = [across(z0), across(z1)];
    if (!near) {
      face(out, 'stair', [[a[0], 0, z0], [a[1], 0, z0], [b[1], terrace, z1], [b[0], terrace, z1]], up, color.red);
      continue;
    }
    const y = stairY(z1);
    face(out, 'stair', [[a[0], i ? stairY(z0) : footingY, z0], [a[1], i ? stairY(z0) : footingY, z0], [a[1], y, z0], [a[0], y, z0]], [0, 0, 1], color.red);
    face(out, 'stair', [[a[0], y, z0], [a[1], y, z0], [b[1], y, z1], [b[0], y, z1]], up, color.red);
  }
  rail(out, 'plaster', [stairRight(top), terrace, top], [stairRight(foot), 0, foot], 0.6, near ? 0.9 : 0.6, footingY, color.white);
  const teeth = fine ? 16 : 1;
  for (let i = 0; i < teeth; i++) {
    const [z0, z1] = [foot - ((foot - top) * i) / teeth, foot - ((foot - top) * (i + 1)) / teeth];
    // Each tooth climbs steeply, then drops back to the line of the stair.
    const start = stairY(z0) + (fine ? 0.3 : 0.8);
    const end = stairY(z1) + (fine ? 1.3 : 0.8);
    rail(out, 'plaster', [stairLeft(z0) - 0.3, start, z0], [stairLeft(z1) - 0.3, end, z1], 0.6, 0, footingY, color.white);
  }
  // A planted bank falls away to the service road in the east.
  const bank = [[stairLeft(top) - 0.6, top], [stairLeft(foot) - 0.6, foot], [-32, foot], [-32, top]];
  const height = (x, z) => Math.max(0, stairY(z) + 0.2) * (x > -31 ? 1 : 0.55);
  const [a, b, c, d] = bank.map(([x, z]) => [x, height(x, z), z]);
  face(out, 'garden', [a, b, c], up, color.hedge);
  face(out, 'garden', [a, c, d], up, color.hedge);
  for (const [p, q, hint] of [[c, d, [-1, 0, 0]], [b, c, [0, 0, 1]]])
    face(out, 'concrete', [[p[0], footingY, p[2]], [q[0], footingY, q[2]], q, p], hint, color.base);
}

const levels = [{}, { near: true }, { near: true, fine: true }];
function build(out, tier) {
  const options = levels[tier];
  tower(out, options);
  block(out, options);
  foyer(out, options);
  lawn(out, options);
  stair(out, options);
}
export const rawBuild = build;

const over = { over: ['concrete', 'garden', 'plaster', 'stair', 'panel', 'glass', 'metal'], grade: -1.5 };
const drawn = (tier, maxTriangles) =>
  layered(outward((out) => build(out, tier), { grade: -1.5, maxTriangles, dropUnseen: true }), { ...over, maxTriangles });

export const buildSkyline = drawn(0, 1000);
export const buildDistrict = drawn(1, 4000);
export const buildModel = drawn(2, 16000);
