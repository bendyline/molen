/**
 * MOCAPE in Shenzhen: one skin of pale stone panels over two museums. On the west a leaning slab, a
 * canopy that swells out of the roof and lands on one foot, and a wall that leans out to the southwest
 * corner; elsewhere the skin stops above dark lattice glass. The west side follows open photographs,
 * the outline of the roof follows the map.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_granite', roughness: 0.85, metallic: 0 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.15 },
};

const skin = ['b8b4ad', 'b4b0a9', 'bcb8b0', 'b1ada7'].map(rgb);
const roofTone = ['aeaba5', 'aaa7a1', 'b1aea8'].map(rgb);
const under = ['93908a', '8f8c86', '97948e'].map(rgb);
const joint = rgb('938f89');
const pane = ['3f4e53', '384649', '46575c'].map(rgb);
const bar = rgb('6d7576');
const recess = rgb('2f3436');
const deckTone = rgb('a5a29c');
const white = rgb('e4e2dc');
const footing = -8;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Point on a line through given points, by share of its number of legs. */
const along = (line, t) => {
  const s = Math.min(Math.max(t, 0), 1) * (line.length - 1);
  const i = Math.min(line.length - 2, Math.floor(s));
  return mix(line[i], line[i + 1], s - i);
};
/** The same, rounded at the points. */
const smooth = (line, t) => {
  const s = Math.min(Math.max(t, 0), 1) * (line.length - 1);
  const i = Math.min(line.length - 2, Math.floor(s));
  const f = s - i;
  const p = (k) => line[Math.min(line.length - 1, Math.max(0, k))];
  return [0, 1, 2].map((k) => {
    const [a, b, c, d] = [p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k]];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  });
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a, b) => a.map((v, i) => v - b[i]);
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((n) => n / l);
};

/** Thin line of a joint or a bar lying on a surface, lifted to the side `way` points to. */
function line(out, slot, a, b, normal, width, lift, tint) {
  const side = unit(cross(normal, minus(b, a))).map((v) => (v * width) / 2);
  const up = normal.map((v) => v * lift);
  const p = (q, s) => q.map((v, i) => v + s * side[i] + up[i]);
  quad4(out, slot, p(a, -1), p(b, -1), p(b, 1), p(a, 1), tint);
}

/** Curved sheet of triangular panels between two lines; `sag` bends it, `way` is its outer side. */
function sheet(out, slot, upper, lower, [nu, nv], tones, { sag, way, joints, tint = joint, width = 0.09 } = {}) {
  const grid = Array.from({ length: nu + 1 }, (_, i) =>
    Array.from({ length: nv + 1 }, (_, j) => {
      const [u, v] = [i / nu, j / nv];
      const p = mix(upper(u), lower(u), v);
      return sag ? p.map((n, k) => n + sag(u, v)[k]) : p;
    }),
  );
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      const cuts = (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      cuts.forEach((t, k) => {
        const n = unit(cross(minus(t[1], t[0]), minus(t[2], t[0])));
        if (!(Math.hypot(...cross(minus(t[1], t[0]), minus(t[2], t[0]))) > 0.01)) return;
        const facing = way ? n[0] * way[0] + n[1] * way[1] + n[2] * way[2] : 1;
        const three = facing < 0 ? [t[0], t[2], t[1]] : t;
        tri(out, slot, ...three, tones[(i * 5 + j * 3 + k * 2) % tones.length]);
        if (!joints) return;
        const m = facing < 0 ? n.map((v) => -v) : n;
        const edges = k === 0 ? [[t[0], t[1]], [t[1], t[2]]] : [[t[1], t[2]]];
        for (const [p, q] of edges)
          if (Math.hypot(...minus(p, q)) > 0.6) line(out, 'trim', p, q, m, width, 0.05, tint);
      });
    }
}

// Roof edge: the mapped outline, with heights judged from the photographs under the published 40 m.
const slabNorth = [-37.7, 30, -76.3];
const slabSouth = [-51, 32, -43.5];
const slabFoot = [-58.7, 0, -24];
const slabHeel = [-48, 0, -50];
const southwest = [-38.7, 29, 77.1];
const west = [slabSouth, [-47, 34.5, -25], [-43, 37.5, 0], [-41, 38.6, 20], [-40, 38, 36], [-39.4, 34.5, 58], southwest];
/** Other sides: roof corner, height of the lower edge of the stone, and foot of the glass inside. */
const rim = [
  [southwest, 0, [-24, 69]],
  [[6, 33, 76.4], 12, [6, 69]],
  [[40, 34, 75.8], 12, [40, 68]],
  [[72.6, 31, 75.3], 10, [65, 68]],
  [[71.6, 34, 15.1], 13, [64, 19]],
  [[54.1, 35, 15.2], 15, [47, 17]],
  [[74, 34, -9], 12, [65, -13]],
  [[72.3, 30, -71.8], 10, [64, -63]],
  [[35.3, 32, -71.4], 15, [33, -60]],
  [[22, 32, -76.4], 18, [20, -60]],
  [[-8, 31, -76.4], 20, [-8, -58]],
  [slabNorth, 22.4, [-36, -56]],
];
/** Outer edge of the canopy, from the slab over its highest point to its foot in the south. */
const lip = [[-55.8, 12, -31.3], [-66, 15.8, -31.5], [-72.4, 18.8, -24.5], [-74.7, 20.3, -13], [-73.6, 19, -2], [-69.5, 15.5, 11], [-64, 9, 23], [-58.6, 0, 33.4]];

const back = -46;
function canopy(out, detail) {
  const n = [6, 12, 18, 30][detail];
  const joints = detail > 1;
  // The skin leaves the edge of the slab, falls from the roof and swells out over the plaza.
  const head = [lip[0], mix(slabFoot, slabSouth, 0.68), ...west.slice(0, 5)];
  sheet(out, 'stone', (u) => along(head, u), (u) => smooth(lip, u), [n, [2, 3, 5, 6][detail]], skin, {
    way: [-1, 0.6, 0],
    joints,
    sag: (u, v) => {
      const s = Math.sin(Math.PI * v) * Math.sin(Math.PI * u) * Math.min(1, Math.max(0, (u - 0.1) / 0.3));
      return [3.2 * s, -3.4 * s, 0];
    },
  });
  // Rolled edge and the hollow under it, down to the glass of the hall.
  const inner = (u) => {
    const p = smooth(lip, u);
    const s = Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94));
    return [p[0] + 1.4 + 1.6 * s, Math.max(0, p[1] - 2.9 * s - 0.2), p[2] + 2.4 * Math.max(0, 1 - u / 0.3) - 2.4 * Math.max(0, (u - 0.7) / 0.3)];
  };
  sheet(out, 'stone', (u) => smooth(lip, u), inner, [n, 1], skin, { way: [-1, -0.5, 0], joints });
  const rear = (u) => {
    const p = inner(u);
    return [back, Math.max(0, p[1] * 0.78), -27 + (p[2] + 27) * 0.86];
  };
  sheet(out, 'stone', inner, rear, [n, [1, 2, 4, 5][detail]], under, {
    way: [-0.4, -1, 0],
    joints,
    sag: (u, v) => [0, 2.1 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u), 0],
  });
  // Dark lattice glass closes the hollow.
  const floor = (u) => [back, 0, rear(u)[2]];
  sheet(out, 'glass', rear, floor, [n, detail > 1 ? 3 : 1], [recess, pane[1]], { way: [-1, 0, 0], joints, tint: bar, width: 0.16 });
  // Under the end of the slab the hollow is closed by its flank.
  fan(out, 'stone', [slabFoot, lip[0], inner(0)], under[0]);
  fan(out, 'stone', [slabFoot, inner(0), rear(0)], under[0]);
  fan(out, 'stone', [slabFoot, rear(0), floor(0)], under[0]);
}

/** Paved ground under the canopy, level with the foot of the stairs. */
function forecourt(out) {
  const edge = [[-58.7, -24], [-66, -28], [-73, -20], [-74.5, -10], [-73, 0.7], [-66, 16.5], [-58.6, 33.4], [back, 20], [back, -28]];
  fan(out, 'deck', [...edge].reverse().map(([x, z]) => [x, 0.02, z]), deckTone);
  for (let i = 0; i < 6; i++) {
    const [[x0, z0], [x1, z1]] = [edge[i], edge[i + 1]];
    quad4(out, 'deck', [x0, footing, z0], [x1, footing, z1], [x1, 0.02, z1], [x0, 0.02, z0], deckTone);
  }
}

/** Stairs and escalators to the public floor at 10 m, seen through the canopy. */
function stairs(out, detail) {
  const [x0, x1, z0, z1] = [-61, back + 0.2, -16, 2];
  const count = [1, 6, 24, 40][detail];
  const top = 9.4;
  for (let i = 0; i < count; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / count, x0 + ((x1 - x0) * (i + 1)) / count];
    const [y, z] = [(top * i) / count, (top * (i + 1)) / count];
    if (count === 1) quad4(out, 'deck', [a, 0, z1], [b, top, z1], [b, top, z0], [a, 0, z0], deckTone);
    else {
      quad4(out, 'deck', [a, y, z0], [a, y, z1], [a, z, z1], [a, z, z0], under[0]);
      quad4(out, 'deck', [a, z, z1], [b, z, z1], [b, z, z0], [a, z, z0], deckTone);
    }
  }
  for (const [z, way] of [[z0, -1], [z1, 1]]) {
    const wall = [[x0, 0, z], [x1, 0, z], [x1, top + 1, z], [x0, 1, z]];
    fan(out, 'stone', way > 0 ? wall : wall.reverse(), under[1]);
  }
  if (detail === 0) return;
  // Pale frame of the escalators.
  const [f0, f1] = [3.4, 11.6];
  const x = back - 6;
  const frame = (a0, a1, y0, y1) => {
    quad4(out, 'stone', [x, y0, a0], [x, y0, a1], [x, y1, a1], [x, y1, a0], skin[2]);
    for (const [y, d] of [[y0, -1], [y1, 1]]) {
      const q = [[x, y, a0], [x, y, a1], [back, y, a1], [back, y, a0]];
      quad4(out, 'stone', ...(d > 0 ? q : q.reverse()), under[0]);
    }
    for (const [z, d] of [[a0, -1], [a1, 1]]) {
      const q = [[x, y0, z], [back, y0, z], [back, y1, z], [x, y1, z]];
      quad4(out, 'stone', ...(d > 0 ? q : q.reverse()), under[2]);
    }
  };
  frame(f0, f1, 10.4, 11.4);
  frame(f0, f0 + 0.9, 0, 10.4);
  frame(f1 - 0.9, f1, 3, 10.4);
  quad4(out, 'deck', [x0 + 1, 0, f0 + 1], [x0 + 1, 0, f1 - 1], [back, 8, f1 - 1], [back, 8, f0 + 1], recess);
}

function slab(out, detail) {
  // One flat, leaning face whose foot is much farther south than its head.
  const low = [slabNorth[0], 22.4, slabNorth[2]];
  const n = [1, 4, 8, 10][detail];
  sheet(
    out,
    'stone',
    (u) => mix(slabNorth, slabSouth, u),
    (u) => (u < 0.5 ? mix(low, slabHeel, u * 2) : mix(slabHeel, slabFoot, u * 2 - 1)),
    [Math.max(2, n), Math.max(1, n - 2)],
    skin,
    { way: [-1, 0, -0.35], joints: detail > 1 },
  );
  // Its underside turns back to the glass of the north side.
  const [a, b] = [[-30, 20, -73.5], [-36, 0, -52]];
  quad4(out, 'stone', low, slabHeel, b, a, under[1]);
  quad4(out, 'deck', slabHeel, slabFoot, [slabFoot[0], footing, slabFoot[2]], [slabHeel[0], footing, slabHeel[2]], deckTone);
}

function westWall(out, detail) {
  const n = [3, 6, 12, 12][detail];
  const foot = [[-58.6, 0, 33.4], [-55, 0, 46], [-47, 0, 58.5], [-37, 0, 66], [-24, 0, 69]];
  sheet(
    out,
    'stone',
    (u) => along([west[4], west[5], southwest, [-20, 31, 76.7]], u),
    (u) => along(foot, u),
    [n, [2, 3, 6, 7][detail]],
    skin,
    {
      way: [-1, 0, 0.5],
      joints: detail > 1,
      // The wall hollows out below the leaning corner.
      sag: (u, v) => {
        const s = Math.sin(Math.PI * v) * Math.sin(Math.PI * Math.min(1, u * 1.1));
        return [3 * s, 0, -2.6 * s];
      },
    },
  );
  for (let i = 0; i + 1 < foot.length; i++) {
    const [a, b] = [foot[i], foot[i + 1]];
    quad4(out, 'deck', a, b, [b[0], footing, b[2]], [a[0], footing, a[2]], deckTone);
  }
}

/** Stone skirt under the roof edge with slanted joints, and dark lattice glass set back below it. */
function otherSides(out, detail) {
  const joints = detail > 1;
  const start = [[-20, 31, 76.7], 0, [-24, 69]];
  const list = [start, ...rim.slice(1)];
  for (let i = 0; i + 1 < list.length; i++) {
    const [[a, la, ga], [b, lb, gb]] = [list[i], list[i + 1]];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = [1, 2, Math.ceil(length / 7), Math.ceil(length / 5)][detail];
    const outer = unit([-(b[2] - a[2]), 0, b[0] - a[0]]);
    const lowA = i === 0 ? [ga[0], 0, ga[1]] : [a[0], la, a[2]];
    const lowB = [b[0], lb, b[2]];
    sheet(out, 'stone', (u) => mix(a, b, u), (u) => mix(lowA, lowB, u), [n, [1, 2, 4, 5][detail]], skin, { way: outer, joints });
    const [headA, headB] = [i === 0 ? lowA : [ga[0] + (a[0] - ga[0]) * 0.35, la, ga[1] + (a[2] - ga[1]) * 0.35], [gb[0] + (b[0] - gb[0]) * 0.35, lb, gb[1] + (b[2] - gb[1]) * 0.35]];
    if (i > 0) quad4(out, 'stone', lowA, headA, headB, lowB, under[0]);
    else fan(out, 'stone', [lowA, headB, lowB], under[0]);
    const [footA, footB] = [[ga[0], 0, ga[1]], [gb[0], 0, gb[1]]];
    sheet(out, 'glass', (u) => mix(headA, headB, u), (u) => mix(footA, footB, u), [n, detail > 1 ? 3 : 1], pane, { way: outer, joints, tint: bar, width: 0.2 });
    quad4(out, 'deck', footA, footB, [gb[0], footing, gb[1]], [ga[0], footing, ga[1]], deckTone);
  }
  // The glass of the north side meets the underside of the slab.
  fan(out, 'glass', [[-36, 0, -56], [-36.2, 22.4, -63], [-30, 20, -73.5], [-36, 0, -52]], pane[1]);
}

function roof(out, detail) {
  const ring = [
    ...[slabNorth, slabSouth, ...west.slice(1)],
    [-20, 31, 76.7],
    ...rim.slice(1, -1).map(([p]) => p),
  ];
  // The roof climbs to a wide, nearly level glazed field over the hall between the two museums.
  const [cx, cz] = [8, 0];
  const inner = ring.map(([x, y, z]) => {
    const p = [cx + (x - cx) * 0.52, 0, cz + (z - cz) * 0.52];
    return [p[0], Math.min(39.6, y + (39.6 - y) * 0.86), p[2]];
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const rows = detail > 1 ? 3 : 1;
    sheet(out, 'roof', (u) => mix(inner[i], inner[j], u), (u) => mix(ring[i], ring[j], u), [detail > 1 ? 2 : 1, rows], roofTone, { way: [0, 1, 0], joints: detail > 1 });
  }
  const middle = [cx, 40, cz];
  for (let i = 0; i < inner.length; i++) {
    const three = [middle, inner[i], inner[(i + 1) % inner.length]];
    const n = cross(minus(three[1], three[0]), minus(three[2], three[0]));
    tri(out, 'glass', ...(n[1] < 0 ? three.reverse() : three), pane[i % 2 ? 0 : 2]);
    if (detail > 0) {
      const up = unit(n[1] < 0 ? n.map((v) => -v) : n);
      line(out, 'trim', inner[i], inner[(i + 1) % inner.length], up, 0.7, 0.12, skin[2]);
      line(out, 'trim', middle, inner[i], up, 0.4, 0.12, bar);
    }
  }
}

/** Low planter along the wall south of the canopy. */
function planter(out, detail) {
  if (detail < 1) return;
  const outer = [[-59.6, 33], [-61.4, 44.6], [-62.1, 53.2], [-59.5, 59.7], [-53.9, 65.1], [-43.4, 70], [-36, 71.6]];
  const inner = [[-58.6, 33.4], [-55, 46], [-51, 52.5], [-47, 58.5], [-42, 62.3], [-37, 66], [-30, 67.6]];
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
    const at = (p, y) => [p[0], y, p[1]];
    quad4(out, 'deck', at(a, footing), at(b, footing), at(b, 0.55), at(a, 0.55), white);
    quad4(out, 'deck', at(a, 0.55), at(b, 0.55), at(c, 0.55), at(d, 0.55), rgb('77806a'));
  }
}

function build(out, detail) {
  slab(out, detail);
  canopy(out, detail);
  forecourt(out);
  stairs(out, detail);
  westWall(out, detail);
  otherSides(out, detail);
  roof(out, detail);
  planter(out, detail);
}
const closed = outward(build, { maxTriangles: [1000, 4000, 16000, 64000], bowl: true });
export const buildSkyline = (out) => closed(out, 0);
export const buildDistrict = (out) => closed(out, 1);
export const buildStreet = (out) => closed(out, 2);
export const buildCloseup = (out) => closed(out, 3);
