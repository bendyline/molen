/**
 * Downtown arena: a white metal box with a louvred crown and a low dome, a tall glass lobby on
 * Church Street and a corner tower with a round lobby, a lifted glass prow, a golden mesh tube and
 * a mast. Plans are written in meters east and south of the anchor; the model turns them so that
 * +Z faces Church Street in the north and +X faces west. Height 0 is the sidewalk.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.66, metallic: 0.12 },
  stone: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.15 },
};

const silver = rgb('dde1e3');
const seam = rgb('b9c0c4');
const louvre = rgb('b3b9bb');
const louvreGap = rgb('8d9497');
const vent = rgb('3b4144');
const beige = rgb('e2d4bc');
const beigeSeam = rgb('c4b59c');
const night = ['3c546c', '34495f', '445e77', '395067'].map(rgb);
const teal = rgb('4f8f97');
const tealPanes = ['5d8d90', '6b9a9c', '56858a'].map(rgb);
const slotDark = rgb('26364a');
const mullion = rgb('c9cfd1');
const dark = rgb('2a3134');
const sand = rgb('d3cbb6');
const deckColor = rgb('b7b3a8');
const mesh = ['a08a55', 'b09a63', '94804f'].map(rgb);
const mast = rgb('d4d7d8');
const screen = ['2f6bb0', '3a7cc4', '285d9c'].map(rgb);

const foot = -0.8;
const top = 34.5;
const crown = 30.4; // lower edge of the louvre band
const baseTop = 10;

/** Plan point (east, south) to the model frame. */
const T = ([e, s]) => [-e, -s];
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];

const main = [
  [-60.5, -32], [-60.5, -78.6], [-34.7, -85], [34.9, -84.3], [56.4, -79.4], [65.7, -75.3], [66, -61.5],
  [67.2, 52.6], [59.9, 52.7], [59.9, 79.2], [45.5, 79.3], [45.6, 86.3], [38.2, 86.4], [37.2, 82.6],
  [-55, 82.9], [-55, 78], [-58, 78], [-58, 74.4], [-68.6, 74.3], [-68.4, 47.4], [-65, 47.4], [-65.7, -32],
];
const dome = [
  [-60.3, 20], [-60.7, -17.4], [-59.7, -26.2], [-56.4, -37.2], [-53.6, -45.8], [-47.7, -54.3], [-41.1, -60.8],
  [-28.3, -67.9], [-11.1, -73.9], [-1.1, -74.8], [9.4, -74.1], [30.9, -66.2], [48.6, -53.4], [53.7, -44.9],
  [59.9, -19.3], [60, 3.4], [58.6, 29.3], [51.1, 50.4], [45.1, 58], [37.6, 63.5], [18.3, 72], [7.1, 73.8],
  [-1.4, 74.4], [-20.3, 71.8], [-32.8, 67.5], [-48.1, 54.8], [-54.1, 44.9], [-59.5, 27.9],
];

/** Walls of a plan ring, each as [face, first plan corner, second plan corner]. */
function walls(ring) {
  const r = outwardRing(ring.map(T));
  return r.map((a, i) => {
    const b = r[(i + 1) % r.length];
    return [wallFace(a, b), T(a), T(b)];
  });
}
function strip(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function cap(out, slot, ring, y, color) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring.map(T)), [], () => y, [0, 1, 0], (p) => p, color))
    throw new Error('roof triangulation failed');
}
/** Underside of a plan ring. */
function soffit(out, slot, ring, y, color) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring.map(T)), [], () => y, [0, -1, 0], (p) => p, color))
    throw new Error('soffit triangulation failed');
}
/** Seams of a panel wall. */
function seams(out, slot, F, u0, u1, y0, y1, dy, du, color) {
  const rows = Math.round((y1 - y0) / dy);
  for (let j = 1; j < rows; j++) {
    const y = y0 + ((y1 - y0) * j) / rows;
    strip(out, slot, F, u0, u1, y - 0.03, y + 0.03, 0.035, color);
  }
  const columns = Math.round((u1 - u0) / du);
  for (let i = 1; i < columns; i++) {
    const u = u0 + ((u1 - u0) * i) / columns;
    strip(out, slot, F, u - 0.03, u + 0.03, y0, y1, 0.035, color);
  }
}

/** Slot windows: [start and end along the wall, lower and upper edge, pale or dark]. */
const eastSlots = [
  // Read from a photograph taken straight on; meters north of the south corner.
  ...[[28, 31.7], [41.4, 44.2], [45, 48.7], [53, 60.4], [68, 77.1], [81.2, 91.9], [101.3, 111.7]].map((s) => [...s, 23.8, 24.6, 1]),
  ...[[32, 33.6], [37.7, 41.4], [43.5, 45.1], [49.2, 54.7], [58.8, 67.9], [70, 75.6], [77.4, 82.5], [84.7, 93.8], [100, 110.2]].map((s) => [...s, 20.9, 22.2, 0]),
  ...[[41.7, 43.3], [47.1, 51.1], [53.4, 56.8], [66.2, 73], [75.8, 81.2], [82.8, 91.9], [94.2, 100.6], [103, 111.7]].map((s) => [...s, 18.6, 19.4, 1]),
  ...[[30.2, 31.8], [35.9, 39.6], [43.5, 47.1], [51.3, 56.8], [58.8, 62.3], [66.2, 70.1], [73.7, 80.8], [83.1, 92.2], [94.2, 106.7]].map((s) => [...s, 16.1, 17.4, 0]),
  ...[[36.4, 39.6], [41.6, 45.5], [47.1, 50], [51.6, 56.8], [60.1, 64], [70.8, 74], [78.1, 82.8], [87.7, 91.9], [99.4, 106]].map((s) => [...s, 13.6, 14.4, 1]),
  ...[[28.1, 31.8], [33.9, 37.7], [43.5, 47.6], [49.2, 52.9], [62.7, 70], [74, 81.2], [90.6, 100.2], [103.2, 112.2]].map((s) => [...s, 11.1, 12.4, 0]),
];
const northWestSlots = [
  [6.6, 15, 24.6, 25.8, 0], [10.3, 13.6, 22.3, 22.9, 1], [7, 8.4, 21.6, 22.2, 1], [8, 13.6, 20, 21, 0], [15.2, 19, 20.6, 21.9, 0],
];
const northEastSlots = [
  [1.6, 4.2, 24.8, 25.5, 1], [0.6, 8, 21.8, 23.2, 0], [7.4, 9, 24, 24.6, 1], [0.6, 5.4, 19.4, 20, 1], [0.8, 3.8, 17.2, 18.4, 0],
];
const westSlots = [
  [4, 5.6, 24.6, 25.8, 0], [2.4, 4, 21.4, 22.6, 0], [12, 13.4, 20.6, 21.8, 0], [13.6, 15, 24.2, 25.4, 0],
  [6.4, 8, 15.4, 16.6, 0], [20.4, 21.8, 24.2, 25.4, 0], [18.2, 19.6, 20.6, 21.8, 0], [19.6, 21, 15.4, 16.6, 0],
];

function box(out, o) {
  for (const [F, a, b] of walls(main)) {
    const L = F.length;
    strip(out, 'stone', F, 0, L, foot, baseTop, 0, beige);
    strip(out, 'panel', F, 0, L, baseTop, crown, 0, silver);
    strip(out, 'panel', F, 0, L, crown, top, 0, louvre);
    if (!o.piers) continue;
    if (o.joints) {
      seams(out, 'stone', F, 0, L, 0, baseTop, 2, 4.4, beigeSeam);
      seams(out, 'panel', F, 0, L, baseTop, crown, 1.02, 3.2, seam);
    }
    for (let y = crown + 0.3; y < top - 0.2; y += o.joints ? 0.6 : 1.2)
      strip(out, 'trim', F, 0, L, y, y + (o.joints ? 0.22 : 0.45), 0.05, louvreGap);
    if (L > 24) strip(out, 'trim', F, L * 0.58, L * 0.86, crown + 0.9, top - 0.7, 0.09, vent);
    // `from` counts along the wall, starting at the plan corner named by `start`.
    const row = (list, start) => {
      const flip = Math.hypot(a[0] - start[0], a[1] - start[1]) > 0.1;
      for (const [p, q, y0, y1, light] of list) {
        const [u0, u1] = flip ? [L - q, L - p] : [p, q];
        strip(out, 'glass', F, u0, u1, y0, y1, 0.07, light ? teal : slotDark);
      }
    };
    const on = (p, q) => [a, b].every((c) => [p, q].some((k) => k[0] === c[0] && k[1] === c[1]));
    if (on([66, -61.5], [67.2, 52.6])) row(eastSlots, [67.2, 52.6]);
    if (on([-34.7, -85], [-60.5, -78.6])) row(northWestSlots, [-34.7, -85]);
    if (on([34.9, -84.3], [56.4, -79.4])) row(northEastSlots, [34.9, -84.3]);
    if (on([-60.5, -78.6], [-60.5, -32])) row(westSlots, [-60.5, -78.6]);
    if (on([-34.7, -85], [-60.5, -78.6])) {
      strip(out, 'glass', F, 1.5, L - 1.5, 0.3, 4, 0.06, night[1]);
      fbox(out, 'trim', F, 1, L - 1, 4.2, 4.6, 0, 3, dark, { bottom: true });
    }
    if (on([66, -61.5], [67.2, 52.6])) strip(out, 'glass', F, 5, 22, 13, 28, 0.12, rgb('24302f'));
  }
  cap(out, 'roof', main, o.joints ? top - 0.5 : top, deckColor);
  // Low dome in rings.
  const heights = o.dome;
  const C = [-0.3, -0.2];
  const ring = dome.filter((_, i) => o.piers || i % 2 === 0);
  const at = (p, k, y) => {
    const [x, z] = T([C[0] + (p[0] - C[0]) * k, C[1] + (p[1] - C[1]) * k]);
    return [x, y, z];
  };
  for (let j = 0; j < heights.length; j++) {
    const [k0, y0] = heights[j];
    const [k1, y1] = heights[j + 1] ?? [0, 42];
    for (let i = 0; i < ring.length; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % ring.length]];
      const face = k1 ? [at(p, k0, y0), at(p, k1, y1), at(q, k1, y1), at(q, k0, y0)] : [at(p, k0, y0), at(p, 0, y1), at(q, k0, y0)];
      fan(out, 'roof', face.reverse(), sand);
    }
  }
}

/** Plain high blocks and the low service wing. */
function blocks(out, o) {
  const block = (ring, y1, slot, color, line, dy, du) => {
    for (const [F] of walls(ring)) {
      strip(out, slot, F, 0, F.length, foot, y1, 0, color);
      if (o.joints) seams(out, slot, F, 0, F.length, 0, y1, dy, du, line);
    }
    cap(out, 'roof', ring, y1, deckColor);
  };
  block([[-73.6, -52.7], [-60.4, -52.7], [-60.4, -32], [-73.6, -32]], 38.5, 'stone', beige, beigeSeam, 2, 4.4);
  block([[61.5, 67.2], [47, 67.2], [47, 52.4], [61.5, 52.4]], 36.8, 'stone', beige, beigeSeam, 2, 4.4);
  block([[48, 79], [36, 79], [36, 66], [48, 66]], 38.2, 'panel', louvre, louvreGap, 0.8, 12);
  block(
    [[-89.5, -37.2], [-73.6, -37.2], [-73.5, -32], [-65.7, -32], [-65, 47.4], [-68.4, 47.4], [-68.6, 74.4], [-66.5, 74.4], [-66.5, 77], [-87.1, 77], [-87.1, 29.7], [-89.5, 29.7]],
    15, 'stone', beige, beigeSeam, 2.5, 5,
  );
}

/** Glass lobby: a tall upper field over a recessed lower one with a canopy. */
function lobby(out, o) {
  const [x0, x1, back, front] = [-34.7, 34.9, -84.2, -92.4];
  const ring = [[x0, front], [x1, front], [x1, back], [x0, back]];
  const [split, high] = [11, 27];
  for (const [F, a, b] of walls(ring)) {
    if (a[1] === back && b[1] === back) continue;
    const L = F.length;
    const face = a[1] === front && b[1] === front;
    const n = Math.max(1, Math.round(L / 3.48));
    const rows = 14;
    if (!o.panes) {
      strip(out, 'glass', F, 0, L, foot, split, face ? -1 : 0, night[1]);
      for (let i = 0; i < Math.max(1, Math.round(n / 4)); i++) {
        const m = Math.max(1, Math.round(n / 4));
        strip(out, 'glass', F, (L * i) / m, (L * (i + 1)) / m, split, high, 0, night[(i * 3) % 4]);
      }
    } else {
      for (let i = 0; i < n; i++) {
        const [u, v] = [(L * i) / n, (L * (i + 1)) / n];
        for (let j = 0; j < rows; j += 2) {
          const y = split + ((high - split) * j) / rows;
          strip(out, 'glass', F, u, v, y, split + ((high - split) * Math.min(rows, j + 2)) / rows, 0, night[(i * 3 + j * 5 + (i % 3) * j) % 4]);
        }
        const mark = (i * 5) % 11;
        for (const r of [3 + (mark % 4), 8 + (mark % 5)])
          if (mark % 3 !== 1) strip(out, 'glass', F, u, v, split + (r * (high - split)) / rows, split + ((r + 0.42) * (high - split)) / rows, 0.05, teal);
        strip(out, 'trim', F, u - 0.04, u + 0.04, face ? split : foot, high, 0.12, mullion);
      }
      for (let j = 1; j < rows; j++) {
        const y = split + ((high - split) * j) / rows;
        strip(out, 'trim', F, 0, L, y - 0.035, y + 0.035, 0.09, mullion);
      }
      strip(out, 'glass', F, 0, L, foot, split, face ? -1 : 0, night[2]);
      const m = n * 3;
      if (face) {
        for (let i = 0; i < m; i++) strip(out, 'trim', F, (L * i) / m, (L * i) / m + 0.08, 0, split, -0.95, mullion);
        for (const y of [4.8, 7.9]) strip(out, 'trim', F, 0, L, y, y + 0.1, -0.92, mullion);
        fbox(out, 'trim', F, 0, L, 4.3, 4.7, -1, 2.6, dark, { bottom: true });
        for (let i = 0; i < 9; i++) {
          const u = 5 + ((L - 10) * i) / 8;
          strip(out, 'stone', F, u - 1.4, u + 1.4, foot, 4.3, -0.85, beige);
          fbox(out, 'trim', F, u - 0.08, u + 0.08, 0, 4.4, 2.2, 2.36, mast);
        }
      }
    }
    if (face) {
      quad4(out, 'trim', F.P(0, split, -1), F.P(L, split, -1), F.P(L, split, 0), F.P(0, split, 0), dark);
      if (o.panes) fbox(out, 'trim', F, 0, L, split - 0.1, split + 0.35, 0, 0.16, mullion, { bottom: true });
    }
    fbox(out, 'trim', F, 0, L, high - 0.1, high + 0.7, -0.4, 0.3, mullion, { bottom: true });
  }
  cap(out, 'roof', ring, high + 0.4, deckColor);
}

const center = [73.9, -87.3]; // round lobby on the street corner
const axis = [Math.SQRT1_2, -Math.SQRT1_2]; // toward the crossing in the northeast
const mirror = ([e, s]) => [center[0] - (s - center[1]), center[1] - (e - center[0])];

/** Smooth curve through plan points. */
function curve(points, each) {
  const P = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const fine = [];
  for (let i = 0; i + 1 < points.length; i++)
    for (let k = 0; k < each; k++) {
      const t = k / each;
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      fine.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
    }
  return [...fine, points.at(-1)];
}

function tower(out, o) {
  const terrace = 13.8;
  const [low, mid, high] = [18.6, 23, 29.2];
  const each = o.curve;
  // East side of the prow, from the arena wall to the cut at the tip; the north side mirrors it.
  const side = [[66, -61.5], [70.4, -71.6], [77.2, -79.9], [79.6, -84.4], [78.3, -87.9]];
  const east = curve(side, each);
  const wingEnd = 2 * each; // the glass comes down to the ground up to here
  const north = east.map(mirror);
  const notch = add(center, axis, 0.6);
  const face = (p, q, flip) => {
    const [a, b] = flip ? [q, p] : [p, q];
    return wallFace(T(a), T(b));
  };
  for (const [line, flip] of [[east, false], [north, true]]) {
    for (let i = 0; i + 1 < line.length; i++) {
      const F = face(line[i], line[i + 1], flip);
      const L = F.length;
      const wing = !flip && i < wingEnd;
      const bottom = wing ? foot : mid;
      const paint = night[(i * 3 + (flip ? 1 : 0)) % 4];
      strip(out, 'glass', F, 0, L, bottom, high - 1.5, 0, paint);
      strip(out, 'glass', F, 0, L, high - 1.5, high, 0, tealPanes[i % 3]);
      if (!wing) {
        strip(out, 'glass', F, 0, L, mid, mid + 1.2, 0.05, tealPanes[(i + 1) % 3]);
        strip(out, 'glass', F, 0, L, low, mid, -1.4, dark);
        fbox(out, 'trim', F, 0, L, low - 0.35, low, -0.5, 0.1, mullion, { bottom: true });
      }
      // The same glass seen from the terrace under the prow.
      if (wing) {
        const inner = face(line[i], line[i + 1], !flip);
        strip(out, 'glass', inner, 0, L, terrace - 0.1, low, 0.12, paint);
      }
      if (!o.panes) continue;
      const n = Math.max(1, Math.round(L / 1.5));
      for (let k = 0; k < n; k++) {
        const u = (L * k) / n;
        strip(out, 'trim', F, u - 0.035, u + 0.035, bottom, high, 0.1, mullion);
        if (!wing) fbox(out, 'trim', F, u - 0.05, u + 0.05, low, mid, -0.5, 0.05, mullion);
      }
      for (let y = high - 1.5; y > Math.max(1, bottom); y -= 1.55) strip(out, 'trim', F, 0, L, y - 0.03, y + 0.03, 0.14, mullion);
      if (wing && i % 2) for (const y of [6.4, 15.6, 21.8]) strip(out, 'glass', F, 0, L, y + (i % 3) * 1.55, y + 0.6 + (i % 3) * 1.55, 0.06, teal);
    }
    // Cut face beside the tube.
    const tip = line.at(-1);
    const F = face(tip, notch, flip);
    strip(out, 'glass', F, 0, F.length, low, high, 0, dark);
    if (o.panes) {
      for (const y of [mid, 24.6, 26.2, 27.8]) strip(out, 'trim', F, 0, F.length, y - 0.05, y + 0.05, 0.05, mullion);
      fbox(out, 'trim', F, flip ? F.length - 0.35 : 0, flip ? F.length : 0.35, low - 0.3, high + 0.2, -0.1, 0.1, mullion, { bottom: true });
    }
  }
  const plan = [...east, notch, ...north.slice().reverse(), [56, -78], [65.5, -75]];
  cap(out, 'roof', plan, high - (o.panes ? 0.5 : 0), deckColor);
  soffit(out, 'trim', plan, low - 0.3, louvre);

  // Glass from the foot of the east side to the round lobby.
  const low0 = face(east[wingEnd], [78.3, -84.2], false);
  strip(out, 'glass', low0, 0, low0.length, foot, 14.8, 0, night[1]);
  if (o.panes) {
    for (let k = 0; k < 4; k++) strip(out, 'trim', low0, (low0.length * k) / 4, (low0.length * k) / 4 + 0.07, 0, 14.8, 0.06, mullion);
    for (const y of [3.4, 6, 8.6, 11.4, 12.6, 14.7]) strip(out, 'trim', low0, 0, low0.length, y, y + 0.1, 0.09, mullion);
  }

  // Round lobby with a screen band and a glazed parapet.
  const n = o.round;
  const ring = (r, k) => {
    const t = (Math.PI * 2 * k) / n;
    return T([center[0] + r * Math.cos(t), center[1] + r * Math.sin(t)]);
  };
  for (let k = 0; k < n; k++) {
    const F = (r) => wallFace(ring(r, k + 1), ring(r, k));
    const [A, B] = [F(5.4), F(5.9)];
    strip(out, 'glass', A, 0, A.length, foot, 8.6, 0, tealPanes[k % 3]);
    strip(out, 'glass', B, 0, B.length, 8.4, 11.4, 0, screen[k % 3]);
    strip(out, 'glass', A, 0, A.length, 11.4, 14.8, 0, tealPanes[(k + 1) % 3]);
    for (const [y, up] of [[8.4, false], [11.4, true]]) {
      const [p, q, r, s] = [ring(5.3, k), ring(5.9, k), ring(5.9, k + 1), ring(5.3, k + 1)].map(([x, z]) => [x, y, z]);
      quad4(out, 'trim', ...(up ? [s, r, q, p] : [p, q, r, s]), dark);
    }
    if (o.panes) {
      strip(out, 'trim', A, -0.04, 0.04, 0, 8.4, 0.06, mullion);
      strip(out, 'trim', A, -0.04, 0.04, 11.4, 14.8, 0.06, mullion);
      for (const y of [3.4, 6, 12.6, 14.7]) strip(out, 'trim', A, 0, A.length, y, y + 0.12, 0.09, mullion);
    }
  }
  cap(out, 'roof', Array.from({ length: n }, (_, k) => T(ring(5.35, k))), terrace, deckColor);

  // Porch roof and terrace between the round lobby and the glass lobby.
  const porch = [[71.5, -92.2], [35, -92.3], [35, -84.4], [56.4, -79.4], [65.7, -75.3], [66.2, -62], [70.3, -71.6], [77, -79.9], [75.5, -84]];
  cap(out, 'roof', porch, terrace, deckColor);
  soffit(out, 'trim', porch, 10.9, louvre);
  const F = wallFace(T([71.5, -92.2]), T([35, -92.3]));
  const G = F.normal[1] > 0 ? F : wallFace(T([35, -92.3]), T([71.5, -92.2]));
  const m = o.panes ? 24 : 4;
  for (let k = 0; k < m; k++) strip(out, 'glass', G, (G.length * k) / m, (G.length * (k + 1)) / m, 11.1, 14.8, 0, tealPanes[k % 3]);
  strip(out, 'trim', G, 0, G.length, 10.8, 11.15, 0.05, mullion);
  if (o.panes) {
    for (let k = 1; k < m; k++) strip(out, 'trim', G, (G.length * k) / m - 0.03, (G.length * k) / m + 0.03, 11.1, 14.8, 0.06, mullion);
    strip(out, 'trim', G, 0, G.length, 12.3, 12.4, 0.09, mullion);
  }
  // Wall of the ticket hall under the porch.
  const H = wallFace(T([56.4, -79.4]), T([70.2, -91]));
  const W = H.normal[1] > 0 ? H : wallFace(T([70.2, -91]), T([56.4, -79.4]));
  strip(out, 'glass', W, 0, W.length, foot, 10.9, 0, night[0]);
  const post = ([e, s], r, y0, y1, color, sides = o.panes ? 8 : 4) => {
    for (let k = 0; k < sides; k++) {
      const p = (i) => T([e + r * Math.cos((Math.PI * 2 * i) / sides), s + r * Math.sin((Math.PI * 2 * i) / sides)]);
      const S = wallFace(p(k + 1), p(k));
      strip(out, 'trim', S, 0, S.length, y0, y1, 0, color);
    }
  };
  if (o.piers) {
    for (const e of [66, 59.2, 52.4, 45.6, 38.8]) post([e, -90.8], 0.5, foot, 10.9, mast);
    for (const [e, s] of [[77.4, -85], [71.6, -90.8], [74.2, -80.6], [67.3, -87.5], [70.5, -83.8]]) post([e, s], 0.45, terrace, low - 0.3, mast);
  }

  // Tube of golden mesh, cut on a slant, and the mast before it.
  const tube = add(center, axis, 3.2);
  const r = 1.75;
  const sides = o.round > 12 ? 12 : 8;
  const crest = (k) => 38 + 2 * Math.cos((Math.PI * 2 * k) / sides + Math.PI / 4);
  const at = (k, y) => {
    const t = (Math.PI * 2 * k) / sides;
    const [x, z] = T([tube[0] + r * Math.cos(t), tube[1] + r * Math.sin(t)]);
    return [x, y, z];
  };
  const stops = o.panes ? [terrace, 17.6, 21.2, 24.8, 28.4, 32, 35.6] : [terrace];
  for (let k = 0; k < sides; k++) {
    for (let j = 0; j < stops.length; j++) {
      const [y0, y1] = [stops[j], stops[j + 1]];
      quad4(out, 'panel', at(k + 1, y0), at(k, y0), at(k, y1 ?? crest(k)), at(k + 1, y1 ?? crest(k + 1)), mesh[(j + k) % 3]);
      if (!o.panes || !j) continue;
      const S = wallFace(flat(at(k + 1, 0)), flat(at(k, 0)));
      strip(out, 'trim', S, 0, S.length, y0 - 0.08, y0 + 0.08, 0.05, mast);
    }
  }
  fan(out, 'panel', Array.from({ length: sides }, (_, k) => at(sides - 1 - k, crest(sides - 1 - k))), mesh[2]);
  const M = add(center, axis, 5.6);
  const spar = (h, y) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([e, s]) => {
    const [x, z] = T([M[0] + e, M[1] + s]);
    return [x, y, z];
  });
  const [lower, tip] = [spar(0.42, 19.5), spar(0.12, 54.864)];
  for (let k = 0; k < 4; k++) quad4(out, 'trim', lower[(k + 1) % 4], lower[k], tip[k], tip[(k + 1) % 4], mast);
  fan(out, 'trim', tip.slice().reverse(), mast);
  fan(out, 'trim', lower, mast);
  if (o.panes)
    for (const y of [20.5, 25, 30, 35]) {
      const S = wallFace(T(tube), T(M));
      fbox(out, 'trim', S, r - 0.1, S.length, y, y + 0.18, -0.09, 0.09, mast, { bottom: true });
    }
}
const flat = ([x, , z]) => [x, z];

function build(out, o) {
  box(out, o);
  blocks(out, o);
  lobby(out, o);
  tower(out, o);
}

const levels = {
  skyline: { dome: [[1, 34.5], [0.6, 40]], curve: 1, round: 8 },
  district: { dome: [[1, 34.5], [0.8, 38], [0.45, 41]], curve: 2, round: 16, piers: true },
  master: { dome: [[1, 34.4], [0.85, 37.2], [0.65, 39.6], [0.4, 41.2]], curve: 4, round: 20, piers: true, panes: true, joints: 1 },
};
const lod = (o) => layered(outward((out) => build(out, o)), { over: ['trim', 'glass'] });

export const buildSkyline = lod(levels.skyline);
export const buildDistrict = lod(levels.district);
export const buildMaster = lod(levels.master);
