/**
 * Exhibition hall of the Fujian Museum in Fuzhou. A court open to the west: relief wing on its north
 * side, broad stairs up to the entrance under a roof bent like the character ji, a terrace and a
 * glazed bridge on the south side that ends at the 40 m pillar with the globe. Behind the entrance
 * a square block with stepped corners and ribbon windows carries a shallow dome.
 * The west side is measured in three open photographs over the mapped outline.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  relief: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  step: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.1 },
};

const stone = rgb('bbb7ab');
const stoneB = rgb('b3afa3');
const seam = rgb('99958a');
const warm = rgb('beb299');
const plinth = rgb('a7a499');
const stairTone = rgb('b0aea6');
const riser = rgb('a6a49b');
const roofTone = rgb('a09d95');
const silver = rgb('a9afae');
const silverDark = rgb('7f8686');
const shade = rgb('4d5150');
const blue = rgb('6f9cb0');
const navy = rgb('33434f');
const pane = rgb('566062');
const bar = rgb('b9bcb8');
const domeTone = [rgb('787e80'), rgb('6f7577')];
const green = rgb('5d6f43');
const tiles = ['b7b2a6', 'b0aba0', 'b4afa3', 'aca79b', 'bbb6aa'].map(rgb);

/** Mapped outline, in metres in the frame of the model. */
export const museumOutline = [
  [-60.9835, -11.3693],
  [-57.57, -36.1183],
  [6.736, -36.1183],
  [5.8594, -29.8682],
  [52.5532, -30.9348],
  [51.6229, -22.9897],
  [60.8528, -22.4429],
  [58.2644, -7.6785],
  [47.6302, -6.7427],
  [46.2606, 7.0423],
  [60.9467, 6.7438],
  [58.9498, 32.3011],
  [24.0429, 30.8565],
  [19.1804, 37.0653],
  [12.2001, 40.4923],
  [4.5065, 39.6548],
  [-4.152, 34.4601],
  [-34.7698, 36.8842],
  [-33.9983, 28.5946],
  [-24.3045, 27.8835],
  [-22.6329, -11.5125],
];
const footing = -6;
const axis = -0.6; // z of the line through stairs, entrance and dome
const landing = 6.3;
const bodyTop = 13.2;
const courtTop = 14.7;

/** Horizontal joints of the stone cladding. */
function courses(out, face, u0, u1, y0, y1, pitch = 1.2, slot = 'wall') {
  for (let y = y0 + pitch; y < y1 - 0.3; y += pitch)
    quad4(out, slot, face.P(u0, y, 0.03), face.P(u1, y, 0.03), face.P(u1, y + 0.07, 0.03), face.P(u0, y + 0.07, 0.03), seam);
}
/** Flat pane or slit a little in front of a wall. */
const patch = (out, slot, face, u0, u1, y0, y1, tint, d = 0.05) =>
  quad4(out, slot, face.P(u0, y0, d), face.P(u1, y0, d), face.P(u1, y1, d), face.P(u0, y1, d), tint);

function body(out, detail) {
  const p = museumOutline;
  // North wing, middle and the two east wings in one; the south bay is separate.
  const ring = outwardRing([...p.slice(0, 13), [24.0429, 26], [-6, 26], p[19], p[20]]);
  extrude(out, 'wall', ring, footing, bodyTop, stone, { topSlot: 'roof', topColor: roofTone });
  // The south part of the court wall stands higher.
  extrude(out, 'wall', [[-23.503, 9], [-24.3045, 27.8835], [2, 27.4], [2, 9]], bodyTop, courtTop, stone, { topSlot: 'roof', topColor: roofTone });
  // Lower block at the end of the terrace, with a curved skylight against the hall.
  extrude(out, 'wall', [p[17], p[18], p[19], [-6, 26], [-2, 30], p[16]], footing, 8.9, stone, { topSlot: 'roof', topColor: roofTone });
  const n = [2, 3, 6][detail];
  for (let i = 0; i < n; i++) {
    const at = (k, x) => [x, 8.9 + 3.9 * Math.cos((k / n) * (Math.PI / 2)), 28 + 4.6 * Math.sin((k / n) * (Math.PI / 2))];
    quad4(out, 'glass', at(i, -23), at(i + 1, -23), at(i + 1, -8), at(i, -8), i % 2 ? pane : navy);
  }
  for (const x of [-23, -8]) {
    const arc = Array.from({ length: n + 1 }, (_, i) => [x, 8.9 + 3.9 * Math.cos((i / n) * (Math.PI / 2)), 28 + 4.6 * Math.sin((i / n) * (Math.PI / 2))]);
    fan(out, 'glass', x < -10 ? [[x, 8.9, 28], ...arc.reverse()] : [[x, 8.9, 28], ...arc], pane);
  }
  // Round stair turret on it.
  lathe(out, 'wall', [-17, 34.6], [[8.5, 2.35, 2.35], [15.1, 2.35, 2.35]], [8, 12, 20][detail], stoneB);
  if (detail < 2) return;
  for (const [from, to] of [[p[18], p[17]], [p[17], p[16]]]) {
    const face = wallFace(from, to);
    courses(out, face, 0, face.length, 0, 8.9);
  }
  for (let i = 0; i < ring.length; i++) {
    const face = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (face.length < 4 || (face.normal[0] < -0.9 && ring[i][0] < -50)) continue;
    const court = face.normal[0] < -0.9;
    courses(out, face, 0, face.length, 0, bodyTop);
    // Narrow windows on the sides no open photograph shows, as in the terrace wall.
    if (!court && face.length > 20)
      for (let u = 5; u < face.length - 5; u += 9)
        for (const s of [0, 1.15]) patch(out, 'glass', face, u + s, u + s + 0.42, 1.2, 4.2, navy);
  }
}

/** Relief wall and colonnade of the north wing. */
function reliefWing(out, detail) {
  const face = wallFace(museumOutline[1], museumOutline[0]);
  const w = face.length;
  if (detail > 0) {
    // Slabs of the relief stand out by different amounts.
    const [nu, nv] = detail > 1 ? [17, 6] : [8, 3];
    const [y0, y1] = [5.5, 11.8];
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const k = (i * 7 + j * 5 + ((i * j) % 3)) % 5;
        const [u, y] = [0.6 + ((w - 1.2) * i) / nu, y0 + ((y1 - y0) * j) / nv];
        const [du, dy] = [(w - 1.2) / nu - 0.05, (y1 - y0) / nv - 0.05];
        if (detail > 1) fbox(out, 'relief', face, u, u + du, y, y + dy, 0, 0.06 + 0.045 * k, tiles[k], { bottom: true });
        else patch(out, 'relief', face, u, u + du, y, y + dy, tiles[k], 0.08);
      }
  }
  if (detail > 1) {
    // The larger figures: coins, a mask, a bell, a seated warrior.
    const disc = (u, y, r, d, tint) => {
      const ring = Array.from({ length: 12 }, (_, i) => [u + r * Math.cos((i / 12) * Math.PI * 2), y + r * Math.sin((i / 12) * Math.PI * 2)]);
      fan(out, 'relief', ring.map(([a, b]) => face.P(a, b, d)), tint);
      ring.forEach(([a, b], i) => {
        const [c, e] = ring[(i + 1) % 12];
        quad4(out, 'relief', face.P(a, b, 0.1), face.P(c, e, 0.1), face.P(c, e, d), face.P(a, b, d), tiles[3]);
      });
    };
    const slab = (u0, u1, y0, y1, d, tint) => fbox(out, 'relief', face, u0, u1, y0, y1, 0.08, d, tiles[tint], { bottom: true });
    disc(5.2, 9.7, 0.75, 0.42, tiles[4]);
    disc(5.2, 9.7, 0.5, 0.46, tiles[1]);
    disc(10.9, 10, 0.28, 0.42, tiles[4]);
    disc(14, 10, 0.28, 0.42, tiles[4]);
    disc(15.8, 10.6, 0.5, 0.45, tiles[4]);
    // Mask, seated warrior, ewer and cauldron.
    slab(13.9, 15.3, 7.5, 8.7, 0.45, 4);
    slab(14.15, 15.05, 7, 7.5, 0.42, 0);
    slab(13.6, 13.9, 8.3, 9, 0.4, 2);
    slab(15.3, 15.6, 8.3, 9, 0.4, 2);
    slab(14.45, 14.75, 7.8, 8.4, 0.58, 1);
    disc(18.8, 9.2, 0.36, 0.55, tiles[4]);
    slab(18.3, 19.4, 7.4, 8.85, 0.5, 4);
    slab(18.1, 20, 6.7, 7.4, 0.55, 2);
    slab(2, 3.3, 6.9, 7.6, 0.45, 4);
    slab(2.35, 2.95, 7.6, 8.8, 0.42, 0);
    slab(6.2, 8.4, 6.6, 7.9, 0.4, 0);
    slab(6.5, 8.1, 8.2, 8.9, 0.38, 4);
    slab(22.2, 23.6, 7.5, 8.4, 0.45, 4);
    slab(22.5, 23.3, 6.7, 7.5, 0.38, 1);
    courses(out, face, 0, w, -0.2, 5.4, 1.3);
    courses(out, face, 0, w, 11.4, bodyTop, 0.7);
    fbox(out, 'step', face, 0.5, w - 0.5, -1.5, 0.75, 0, 1.8, plinth);
    quad4(out, 'step', face.P(0.7, 0.78, 1.6), face.P(w - 0.7, 0.78, 1.6), face.P(w - 0.7, 0.78, 0.1), face.P(0.7, 0.78, 0.1), green);
  }
  // Gallery along the court, level with the landing.
  const side = wallFace([-59.5, -11.42], [-23.4, -11.5]);
  const [u0, u1] = [3, side.length];
  fbox(out, 'wall', side, u0, u1, 10.6, 11.9, 0, 2.7, stone, { bottom: true });
  fbox(out, 'wall', side, u0 + 0.6, u1, 5.0, landing, 0, 2.5, stone, { bottom: true });
  if (detail < 1) return;
  const count = detail > 1 ? 8 : 4;
  for (let i = 0; i < count; i++) {
    const u = u0 + 1.4 + ((u1 - u0 - 3) * i) / (count - 1);
    fbox(out, 'wall', side, u, u + 0.42, landing, 10.6, 1.2, 2.1, stoneB);
  }
  if (detail < 2) return;
  for (let i = 0; i < 7; i++) {
    const u = u0 + 3.4 + i * 4.4;
    patch(out, 'glass', side, u, u + 1.6, landing, 9.3, i % 2 ? navy : pane);
  }
  for (const y of [landing + 0.5, landing + 1]) fbox(out, 'frame', side, u0 + 0.6, 12.5, y, y + 0.06, 2.4, 2.46, bar, { bottom: true });
}

/** Entrance wall, and the canopy bent like the character ji. */
function entrance(out, detail) {
  const court = wallFace([-22.633, -11.5], [-24.3, 27.88]);
  const at = axis + 11.5;
  const pat = (a, b, y0, y1, tint, d, slot = 'glass') => patch(out, slot, court, at + a, at + b, y0, y1, tint, d);
  pat(-4, 4, landing, 12.2, pane, 0.06);
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-6.3, -4.1] : [4.1, 6.3];
      fbox(out, 'wall', court, at + a, at + b, landing - 1, 14, 0, 0.55, stoneB);
      fbox(out, 'wall', court, at + (s < 0 ? -6.7 : 5.5), at + (s < 0 ? -5.5 : 6.7), 13, 14.1, 0.5, 3.4, stoneB, { bottom: true });
    }
    fbox(out, 'wall', court, at - 4.1, at + 4.1, 12.2, 13.3, 0, 0.4, stoneB, { bottom: true });
  }
  if (detail > 1) {
    const post = (u, w, y0, y1) => fbox(out, 'frame', court, at + u - w / 2, at + u + w / 2, y0, y1, 0.06, 0.2, bar);
    for (const u of [-3.92, -3.05, -1, 1, 3.05, 3.92]) post(u, 0.15, landing, 12.2);
    for (const y of [10, 12.05]) fbox(out, 'frame', court, at - 4, at + 4, y, y + 0.14, 0.06, 0.18, bar, { bottom: true });
    for (const u of [-2, 0, 2]) post(u, 0.09, landing, 10);
    for (const u of [-2.4, 2.4]) pat(u - 0.4, u + 0.4, landing, 9.7, shade, 0.09);
    // Openwork ornament over the doors.
    for (const [u, y, r] of [[0, 13.5, 0.55], [-0.7, 13.1, 0.4], [0.7, 13.1, 0.4], [0, 14.2, 0.32], [-1.2, 12.9, 0.24], [1.2, 12.9, 0.24]])
      fan(out, 'frame', Array.from({ length: 6 }, (_, i) => court.P(at + u + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3), 0.62 + 0.03 * Math.abs(u))), shade);
    // Reliefs over the pilasters of the court wall.
    for (const u of [14.2, 18.3]) {
      fbox(out, 'wall', court, at + u - 0.45, at + u + 0.45, landing - 1, 12.7, 0, 0.16, stoneB);
      fbox(out, 'relief', court, at + u - 0.4, at + u + 0.4, 11.8, 12.7, 0.1, 0.42, tiles[1], { bottom: true });
    }
    courses(out, wallFace([-23.503, 9], [-24.3045, 27.8835]), 0, 18.9, bodyTop - 0.3, courtTop, 0.8);
  }

  // Canopy: under and upper edge of one half, from the middle outwards (distance from axis, height).
  const low = [[1.35, 17.8], [1.4, 16.3], [2, 15.2], [3.1, 14.5], [4.6, 14.15], [8.1, 14.1]];
  const high = [[2.55, 19.9], [2.55, 17.6], [2.95, 16.2], [3.7, 15.6], [4.9, 15.3], [8.1, 16.1]];
  const pick = detail ? [0, 1, 2, 3, 4, 5] : [0, 2, 5];
  const [front, rear] = [-26.8, -19];
  const pt = (x, s, [z, y], dy = 0) => [x, y + dy, axis + s * z];
  const strip = (x0, x1, s, lift, cover) => {
    for (let k = 0; k + 1 < pick.length; k++) {
      const [a, b] = [pick[k], pick[k + 1]];
      const wide = ([z, y]) => (cover ? [z + 0.05, y + 0.04] : [z, y]);
      const [l0, l1, h0, h1] = [low[a], low[b], wide(high[a]), wide(high[b])];
      const q = (slot, tint, ...c) => quad4(out, slot, ...(s > 0 ? c : c.reverse()), tint);
      q('frame', silver, pt(x0, s, l0), pt(x0, s, l1), pt(x0, s, h1, lift), pt(x0, s, h0, lift));
      q('frame', silver, pt(x1, s, l1), pt(x1, s, l0), pt(x1, s, h0, lift), pt(x1, s, h1, lift));
      q('frame', cover ? silver : silverDark, pt(x0, s, h0, lift), pt(x0, s, h1, lift), pt(x1, s, h1, lift), pt(x1, s, h0, lift));
      if (!cover) q('frame', shade, pt(x0, s, l1), pt(x0, s, l0), pt(x1, s, l0), pt(x1, s, l1));
    }
    const q = (tint, ...c) => quad4(out, 'frame', ...(s > 0 ? c : c.reverse()), tint);
    q(silver, pt(x0, s, low[5]), pt(x1, s, low[5]), pt(x1, s, high[5], lift), pt(x0, s, high[5], lift));
    // Inner side of the upright that rises beside the middle.
    const inner = cover ? 1.3 : 1.35;
    const top = (x) => [x, high[0][1] + lift, axis + s * inner];
    const foot = (x) => [x, low[0][1], axis + s * inner];
    q(silver, foot(x1), foot(x0), top(x0), top(x1));
    q(silver, pt(x0, s, high[0], lift), pt(x1, s, high[0], lift), top(x1), top(x0));
    const t = (...c) => tri(out, 'frame', ...(s > 0 ? c : c.reverse()), silver);
    t(foot(x0), pt(x0, s, high[0], lift), top(x0));
    t(pt(x1, s, high[0], lift), foot(x1), top(x1));
  };
  for (const s of [-1, 1]) {
    strip(front, rear, s, -0.45, false);
    if (detail > 0) strip(front - 0.05, front + 0.9, s, 0, true);
    if (detail > 1) for (let i = 1; i < 6; i++) strip(front + 0.9 + i * 1.05, front + 1.25 + i * 1.05, s, -0.05, true);
  }
  // Middle panel between the uprights, with the dark roof light behind it.
  const [a, b] = [axis - 1.35, axis + 1.35];
  const mid = (y0, y1, x0, x1, tint) => {
    quad4(out, 'frame', [x0, y0, a], [x0, y0, b], [x0, y1, b], [x0, y1, a], tint);
    quad4(out, 'frame', [x1, y0, b], [x1, y0, a], [x1, y1, a], [x1, y1, b], tint);
    quad4(out, 'frame', [x0, y1, a], [x0, y1, b], [x1, y1, b], [x1, y1, a], tint);
    quad4(out, 'frame', [x0, y0, b], [x0, y0, a], [x1, y0, a], [x1, y0, b], shade);
  };
  mid(17.7, 18.85, front + 0.25, rear - 0.1, silver);
  // Dark glass that closes the bend above the entrance.
  const x = -22.4;
  for (const s of [-1, 1]) {
    const half = [[0, 13.3], [4.5, 13.3], [4.5, 14.2], [3.1, 14.55], [2, 15.25], [1.42, 16.3], [1.38, 17.75], [0, 17.75]];
    for (let i = 1; i + 1 < half.length; i++) {
      const t = [half[0], half[i], half[i + 1]].map(([z, y]) => [x, y, axis + s * z]);
      tri(out, 'glass', ...(s > 0 ? t : t.reverse()), navy);
    }
  }
}

/** Stairs from the plaza to the entrance on the upper floor. */
function stairs(out, detail) {
  const [x0, x1] = [-61, -47.4];
  const [zl, zr] = [axis - 8, axis + 8.6];
  const count = [1, 9, 37][detail];
  const mid = 5.55;
  const flight = (xa, xb, ya, yb, za, zb, n) => {
    if (n === 1) {
      quad4(out, 'step', [xa, ya, za], [xa, ya, zb], [xb, yb, zb], [xb, yb, za], stairTone);
      return;
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [xa + ((xb - xa) * i) / n, xa + ((xb - xa) * (i + 1)) / n];
      const [c, d] = [ya + ((yb - ya) * i) / n, ya + ((yb - ya) * (i + 1)) / n];
      quad4(out, 'step', [a, c, za], [a, c, zb], [a, d, zb], [a, d, za], riser);
      quad4(out, 'step', [a, d, za], [a, d, zb], [b, d, zb], [b, d, za], stairTone);
    }
  };
  flight(x0, x1, 0, mid, zl, zr, count);
  quad4(out, 'step', [x0, footing, zl], [x0, footing, zr], [x0, 0, zr], [x0, 0, zl], plinth);
  // Side landings with planters, and five more steps in the middle.
  quad4(out, 'step', [x1, mid, zl], [x1, mid, zr], [-45.5, mid, zr], [-45.5, mid, zl], stairTone);
  flight(x1 + 0.2, -45.5, mid, landing, axis - 4.5, axis + 4.5, [1, 2, 5][detail]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [zl, axis - 4.5] : [axis + 4.5, zr];
    extrude(out, 'step', [[-46.4, a], [-46.4, b], [-43.6, b], [-43.6, a]], mid - 0.5, landing + 0.55, plinth, { topColor: green });
  }
  const edge = -8.9; // where the floor of the gallery ends
  quad4(out, 'step', [-45.6, landing, edge], [-45.6, landing, axis + 10.2], [-22.8, landing, axis + 10.2], [-22.8, landing, edge], stairTone);
  // Stepped balustrades of warmer stone.
  const n = detail ? 4 : 1;
  for (const [a, b] of [[zl - 1.3, zl], [zr, zr + 1.1]])
    for (let i = 0; i < n; i++) {
      const [xa, xb] = [-61.4 + (16.6 * i) / n, -61.4 + (16.6 * (i + 1)) / n];
      const ya = i === 0 ? 1.5 : 1.5 + (6.1 * i) / n;
      const yb = ya + (n === 1 ? 6 : 1.15);
      quad4(out, 'step', [xa, footing, a], [xa, footing, b], [xa, ya, b], [xa, ya, a], warm);
      quad4(out, 'step', [xa, ya, a], [xa, ya, b], [xb, yb, b], [xb, yb, a], warm);
      quad4(out, 'step', [xb, footing, a], [xa, footing, a], [xa, ya, a], [xb, yb, a], warm);
      quad4(out, 'step', [xa, footing, b], [xb, footing, b], [xb, yb, b], [xa, ya, b], warm);
      quad4(out, 'step', [xb, footing, b], [xb, footing, a], [xb, yb, a], [xb, yb, b], warm);
    }
}

/** Terrace south of the stairs, its windows, the glazed bridge and the pillar with the globe. */
function terrace(out, detail) {
  const [xw, z0, z1, z2] = [-52.4, axis + 9.7, 22.4, 28.05];
  extrude(out, 'wall', [[xw, z0], [xw, z1], [-24.05, z1], [-23.45, z0]], footing, 6, stone, { topSlot: 'step', topColor: stairTone });
  extrude(out, 'wall', [[xw, z1], [xw, z2], [-24.31, 27.8], [-24.05, z1]], footing, 5.1, stoneB, { topSlot: 'step', topColor: stairTone });
  // The wall goes on down beside a ramp to the south.
  const line = [[z2, 5.1], [32.4, 3.1], [35.6, 3.1], [39.4, 1.1]];
  const deep = xw + 3;
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, ya], [b, yb]] = [line[i], line[i + 1]];
    quad4(out, 'wall', [xw, footing, a], [xw, footing, b], [xw, yb, b], [xw, ya, a], stone);
    quad4(out, 'wall', [deep, footing, b], [deep, footing, a], [deep, ya, a], [deep, yb, b], stone);
    quad4(out, 'step', [xw, ya, a], [xw, yb, b], [deep, yb, b], [deep, ya, a], stairTone);
  }
  quad4(out, 'wall', [xw, footing, 39.4], [deep, footing, 39.4], [deep, 1.1, 39.4], [xw, 1.1, 39.4], stone);
  quad4(out, 'wall', [deep, footing, z2], [xw, footing, z2], [xw, 5.1, z2], [deep, 5.1, z2], stone);
  if (detail > 0) {
    const face = wallFace([xw, z0], [xw, z2]);
    for (const z of [11.6, 12.8, 15.5, 16.7, 23.6, 24.7, 26.6]) patch(out, 'glass', face, z - z0 - 0.21, z - z0 + 0.21, 1.0, 4.0, navy);
    if (detail > 1) {
      courses(out, face, 0, z1 - z0, 0.2, 6, 1.2);
      courses(out, face, z1 - z0, z2 - z0, 0.2, 5.1, 1.2);
    }
    extrude(out, 'step', [[xw - 1.5, z0 + 0.6], [xw - 1.5, z2], [xw - 0.01, z2], [xw - 0.01, z0 + 0.6]], footing, 0.96, plinth, { topColor: green });
  }

  // Glazed bridge from the hall to the pillar, on slanted piers.
  const [bz0, bz1] = [18.4, 21.7];
  const north = wallFace([-23.5, bz0], [-54, bz0]);
  const south = wallFace([-54, bz1], [-23.5, bz1]);
  const long = 30.5;
  for (const [face, flip] of [[north, false], [south, true]]) {
    patch(out, 'wall', face, 0, long, 11.2, 12.8, stone, 0);
    patch(out, 'glass', face, 0, long, 7.9, 11.2, pane, -0.35);
    quad4(out, 'wall', face.P(0, 11.2, -0.35), face.P(long, 11.2, -0.35), face.P(long, 11.2, 0), face.P(0, 11.2, 0), stoneB);
    if (detail < 1) continue;
    const u = (x) => (flip ? x + 54 : -23.5 - x);
    for (const x of [-24.2, -33.4, -45.6]) fbox(out, 'wall', face, u(x) - 0.5, u(x) + 0.5, 5.9, 11.2, -0.6, 0.12, stoneB);
    if (detail < 2) continue;
    for (const y of [8.9, 9.9, 10.6]) patch(out, 'frame', face, 0, long, y, y + 0.06, silverDark, -0.3);
    for (let v = 1.5; v < long; v += 1.5) patch(out, 'frame', face, v - 0.03, v + 0.03, 7.9, 11.2, silverDark, -0.3);
  }
  quad4(out, 'wall', [-54, 12.8, bz1], [-23.5, 12.8, bz1], [-23.5, 12.8, bz0], [-54, 12.8, bz0], roofTone);
  quad4(out, 'wall', [-54, 7.9, bz0], [-23.5, 7.9, bz0], [-23.5, 7.9, bz1], [-54, 7.9, bz1], stoneB);

  // Pillar: 40 m to the top of the globe, which three curved arms hold up.
  const c = [-54.3, 20];
  const sides = [10, 16, 32][detail];
  const shaft = [[footing, 2.62, 2.62], [1, 2.62, 2.62], [1, 2.5, 2.5], [30.2, 2.5, 2.5], [30.2, 2.42, 2.42], [31.2, 2.45, 2.45], [31.2, 2.62, 2.62], [32.3, 2.8, 2.8]];
  if (detail === 0) lathe(out, 'wall', c, [[footing, 2.55, 2.55], [32.3, 2.6, 2.6]], sides, stone);
  else {
    lathe(out, 'wall', c, shaft.slice(0, 4), sides, stone, { capTop: false });
    lathe(out, 'glass', c, shaft.slice(4, 6), sides, blue, { capTop: false });
    lathe(out, 'wall', c, shaft.slice(6), sides, stone);
  
    // Two window strips up the west side.
    const ray = (deg, r) => [c[0] - r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
    for (const deg of [-10, 14]) {
      const f = wallFace(ray(deg - 4.2, 2.53), ray(deg + 4.2, 2.53));
      const rows = detail > 1 ? 24 : 1;
      for (let i = 0; i < rows; i++) {
        const [y0, y1] = [1.1 + (28.9 * i) / rows, 1.1 + (28.9 * (i + 1)) / rows - (detail > 1 ? 0.06 : 0)];
        patch(out, 'glass', f, 0, f.length, y0, y1, y0 < 10 ? navy : blue, 0.02);
      }
    }
    if (detail > 1)
      for (let y = 2.9; y < 30; y += 1.65) lathe(out, 'wall', c, [[y, 2.515, 2.515], [y + 0.07, 2.515, 2.515]], sides, seam, { capTop: false });
  }
  const g = [37.4, 2.6];
  const rows = [4, 6, 12][detail];
  const ball = Array.from({ length: rows + 1 }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / rows;
    const r = i === 0 || i === rows ? 0 : g[1] * Math.cos(t);
    return [g[0] + g[1] * Math.sin(t), r, r];
  });
  lathe(out, 'frame', c, ball, [8, 12, 24][detail], silverDark, { capTop: false });
  if (detail > 1) lathe(out, 'frame', c, [[37.32, 2.64, 2.64], [37.48, 2.64, 2.64]], 24, silver, { capTop: false });
  lathe(out, 'frame', c, [[32.3, 0.35, 0.35], [35.2, 0.35, 0.35]], 6, silverDark, { capTop: false });
  if (detail > 0) {
    for (let k = 0; k < 3; k++) {
      const t = Math.PI * (1 + (k * 2) / 3);
      const dir = [Math.cos(t), Math.sin(t)];
      const bend = [[2.2, 32.3], [2.35, 33.2], [1.6, 34.2], [1.75, 35.4]];
      for (let i = 0; i + 1 < bend.length; i++) {
        const [[ra, ya], [rb, yb]] = [bend[i], bend[i + 1]];
        const q = (r, y, w) => [c[0] + dir[0] * r - dir[1] * w, y, c[1] + dir[1] * r + dir[0] * w];
        const [h, w] = [0.3, 0.32];
        const corner = (r, y) => [q(r + h, y, -w), q(r + h, y, w), q(r - h, y, w), q(r - h, y, -w)];
        const [lo, hi] = [corner(ra, ya), corner(rb, yb)];
        for (let m = 0; m < 4; m++) quad4(out, 'frame', lo[m], lo[(m + 1) % 4], hi[(m + 1) % 4], hi[m], silver);
      }
    }
    // Axis of the globe.
    for (const s of [-1, 1]) {
      const f = wallFace([c[0] - 0.08, c[1] + s * 3.2], [c[0] + 0.08, c[1] + s * 3.2]);
      fbox(out, 'frame', f, 0, 0.16, 37.3, 37.46, -0.75, 0.75, silverDark, { bottom: true });
    }
  }
}

/** Square block with stepped corners, ribbon windows round every corner, and the dome. */
function crown(out, detail) {
  const [cx, a, s] = [21, 16.3, 3.65];
  const [b, d] = [a - s, a - 2 * s];
  const quarter = [[a, d], [b, d], [b, b], [d, b], [d, a]];
  const turn = ([x, z], k) => [[x, z], [-z, x], [-x, -z], [z, -x]][k];
  const plan = [0, 1, 2, 3].flatMap((k) => quarter.map((q) => turn(q, k)));
  const grown = (e) => {
    const out2 = [];
    for (let k = 0; k < 4; k++) {
      const [A, B, D] = [a + e, b + e, d + e];
      for (const q of [[A, D], [B, D], [B, B], [D, B], [D, A]]) out2.push(turn(q, k));
    }
    return out2;
  };
  const place = (r) => r.map(([x, z]) => [cx + x, axis + z]);
  extrude(out, 'wall', place(plan), bodyTop - 0.4, 22.5, stone, { top: false });
  extrude(out, 'wall', place(grown(0.55)), 22.5, 24, stone, { bottom: true, topSlot: 'roof', topColor: roofTone });
  // Shallow dome with ribs.
  const [R, top] = [11.2, 29.3];
  const steps = [2, 3, 6][detail];
  const spin = [10, 16, 32][detail];
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const r = 9.3 * (1 - i / steps);
    return [top - R + Math.sqrt(R * R - r * r), r, r];
  });
  layers[0][0] = 23.9;
  for (let j = 0; j < steps; j++) lathe(out, 'frame', [cx, axis], [layers[j], layers[j + 1]], spin, domeTone[j % 2], { capTop: false });
  const ring = outwardRing(place(plan));
  const rows = detail === 0 ? [[19.9, 22.3]] : [0, 1, 2, 3].map((i) => [21.95 - i * 0.72, 22.36 - i * 0.72]);
  for (let i = 0; i < ring.length; i++) {
    const face = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const long = face.length > 5;
    const spans = long ? [[0.5, 4.9], [face.length - 4.9, face.length - 0.5]] : [[0.4, face.length - 0.4]];
    if (detail === 0 && !long) continue;
    for (const [u0, u1] of spans)
      for (const [y0, y1] of rows) patch(out, 'glass', face, u0, u1, y0, y1, detail === 0 ? pane : blue);
    if (long && detail > 0) patch(out, 'glass', face, face.length / 2 - 0.4, face.length / 2 + 0.4, 19.8, 22.2, navy);
    if (detail > 1) courses(out, face, 0, face.length, bodyTop, 19.6, 1.2);
  }
  if (detail > 1)
    for (let k = 0; k < 32; k += 2) {
      const t = (k / 32) * Math.PI * 2;
      const [c0, s0] = [Math.cos(t), Math.sin(t)];
      for (let j = 0; j + 1 < layers.length; j++) {
        const [[ya, ra], [yb, rb]] = [layers[j], layers[j + 1]];
        const q = (r, y, w) => [cx + c0 * r - s0 * w, y + 0.06, axis + s0 * r + c0 * w];
        const w = 0.09;
        quad4(out, 'frame', q(ra, ya, w), q(ra, ya, -w), q(rb, yb, -w * 0.6), q(rb, yb, w * 0.6), rgb('8b9192'));
      }
    }
}

/** Higher hall on the south side with a round glazed bay in front of it. */
function southBay(out, detail) {
  extrude(out, 'wall', [[4, 11], [4, 30.6], [24, 30.6], [24, 11]], bodyTop - 0.4, 18, stoneB, { topSlot: 'roof', topColor: roofTone });
  const [cx, cz, r] = [8.92, 23.87, 16.71];
  const arc = [3, 6, 14][detail];
  const [t0, t1] = [Math.atan2(30.8565 - cz, 24.0429 - cx), Math.atan2(34.4601 - cz, -4.152 - cx)];
  const edge = Array.from({ length: arc + 1 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / arc;
    return [cx + r * Math.cos(t), cz + r * Math.sin(t)];
  });
  extrude(out, 'wall', [...edge, [-6, 26], [24.0429, 26]], footing, 12.9, stone, { topSlot: 'roof', topColor: roofTone });
  // Glass slopes from the rim up to the hall.
  const foot = edge.map(([x, z]) => [cx + (x - cx) * 0.97, 12.95, cz + (z - cz) * 0.97]);
  const head = edge.map((_, i) => [22.6 - (17.2 * i) / arc, 17.7, 30.7]);
  for (let i = 0; i < arc; i++) {
    quad4(out, 'glass', foot[i + 1], foot[i], head[i], head[i + 1], i % 2 ? pane : domeTone[1]);
    if (detail < 2) continue;
    const f = wallFace(edge[i + 1], edge[i]);
    courses(out, f, 0, f.length, 0, 12.9, 1.2);
    if (i % 3 === 1) patch(out, 'glass', f, f.length / 2 - 0.25, f.length / 2 + 0.25, 1.2, 4.6, navy);
  }
}

function make(out, detail) {
  body(out, detail);
  reliefWing(out, detail);
  entrance(out, detail);
  stairs(out, detail);
  terrace(out, detail);
  crown(out, detail);
  southBay(out, detail);
}
const closed = outward(make, { maxTriangles: [1000, 4000, 16000] });
export const buildMaster = (out) => closed(out, 2);
export const buildDistrict = (out) => closed(out, 1);
export const buildSkyline = (out) => closed(out, 0);
