import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};

const lower = [[-22.538, 8.261], [-22.308, -8.092], [22.482, -8.429], [22.363, 8.261]];
const upper = [[-22.538, 8.261], [-22.293, -12.025], [22.495, -11.801], [22.363, 8.261]];
const annex = [[-43.681, 41.786], [-42.674, 13.018], [10.599, 13.443], [10.322, 42.158]];
const link = [[-19.016, 13.275], [-18.997, 8.218], [10.562, 8.216], [10.599, 13.443]];
const entrance = [[-19.016, 13.275], [-39.078, 13.144], [-39.059, 8.086], [-18.997, 8.218]];
const wing = [[10.388, 39.517], [10.599, 13.443], [10.562, 8.216], [22.363, 8.261], [22.286, 13.711], [15.712, 13.63], [15.615, 39.48]];
const shell = [[-22.538, 8.261], [-22.308, -8.092], [22.482, -8.429],
  [22.286, 13.711], [15.712, 13.63], [15.615, 39.48], [10.388, 39.517], [10.322, 42.158],
  [-43.681, 41.786], [-42.674, 13.018], [-39.078, 13.144], [-39.059, 8.086]];
const deep = rgb('46605f');
const silver = rgb('c3c9c4');
const graphite = rgb('5d6462');
const slab = rgb('97a8a5');
const sidewalk = rgb('9e9c8d');
const joint = rgb('56605d');
const soffit = rgb('4b322b');
const white = rgb('d9ddd8');
const tones = { P: rgb('bac2bc'), G: rgb('7f8587'), F: rgb('c9c6c1'), T: rgb('7fb0a6'), S: rgb('35504f') };
const teal = ['3f6263', '4a6e6e', '3a5a5c', '557877', '44686a'].map(rgb);
const blind = rgb('a7bbb0');
const blue = ['3d5a6e', '46647a', '38546a', '4b6a7c'].map(rgb);
const black = rgb('26292b');
const south = ['7f9798', '849c9c', '7b9395'].map(rgb);
const curtain = ['93a8a5', '879d9c', '9bb0ac', '7c9293', '8fa4a2'].map(rgb);
const lobby = ['34463f', '4c655b', '6b8c7d'].map(rgb);
const annexe = ['5c7473', '647c7a', '566d6d'].map(rgb);

/*
 * The west front read strip by strip from the Liverpool Road photograph, from its north edge.
 * Across: modules of about 1.18 m. Down: storeys of 3 m counted from the setback at 72 m.
 * P pale panel, G grey panel, T bright glazing, S the glazed corridor slot.
 */
const hotelTop = 72;
const hotelBase = 10.5;
const storey = 3;
const hotel = [
  [0, 0.5, 0, 4, 'P'], [0.5, 1.5, 0, 4, 'G'], [1.5, 2.05, 0, 4, 'P'], [2.05, 3.45, 0, 2, 'T'],
  [2.05, 3.45, 2, 4, 'G'], [3.45, 4.45, 0, 8, 'P'], [4.45, 5.45, 0, 8, 'G'], [5.45, 6.45, 0, 8, 'P'],
  [0, 1.5, 4, 8, 'G'], [1.5, 2.4, 4, 8, 'P'], [2.4, 3.45, 4, 8, 'G'],
  [0, 1.1, 8, 12, 'G'], [1.1, 1.5, 8, 12, 'P'], [1.5, 2.5, 8, 14, 'G'], [2.5, 3.5, 8, 14, 'P'],
  [3.5, 4.5, 8, 16, 'G'], [4.5, 5.5, 8, 16, 'P'], [5.5, 6.45, 8, 16, 'G'],
  [0, 1.5, 12, 21, 'P'], [1.5, 2.9, 14, 21, 'G'], [2.9, 3.5, 14, 21, 'P'], [3.5, 5.5, 16, 21, 'G'],
  [5.5, 6.45, 16, 21, 'P'], [6.45, 7.1, 0, 21, 'S'],
  [7.1, 7.4, 0, 16, 'P'], [7.4, 8.4, 0, 11, 'G'], [8.4, 9.4, 0, 11, 'P'], [9.4, 10.4, 0, 11, 'G'],
  [10.4, 10.8, 0, 4, 'P'], [10.8, 11.9, 0, 3, 'T'], [10.8, 11.9, 3, 4, 'G'], [11.9, 12.3, 0, 7, 'P'],
  [12.3, 13.3, 0, 3, 'T'], [12.3, 13.3, 3, 7, 'G'], [13.3, 14, 0, 7, 'P'],
  [10.4, 11.4, 4, 11, 'P'], [11.4, 11.9, 4, 7, 'G'], [11.4, 12.4, 7, 11, 'G'], [12.4, 13.5, 7, 11, 'P'],
  [13.5, 14, 7, 11, 'G'], [7.4, 7.9, 11, 16, 'G'], [7.9, 8.4, 11, 16, 'P'], [8.4, 9.4, 11, 16, 'G'],
  [9.4, 10.4, 11, 16, 'P'], [10.4, 11.4, 11, 16, 'G'], [11.4, 12.4, 11, 21, 'P'],
  [12.4, 13.5, 11, 21, 'G'], [13.5, 14, 11, 21, 'P'], [7.1, 7.5, 16, 21, 'G'], [7.5, 7.9, 16, 21, 'P'],
  [7.9, 9.4, 16, 21, 'G'], [9.4, 10, 16, 21, 'P'], [10, 11.4, 16, 21, 'G'],
];
/* The apartments: storeys of 3 m counted up from 82 m; F is a fin that stands out. */
const homesBase = 82;
const homes = [
  [0.65, 1.2, 0, 4, 'P'], [1.2, 1.5, 0, 4, 'F'], [1.5, 2, 0, 11, 'G'], [2, 2.65, 0, 11, 'P'],
  [2.65, 3.1, 0, 4, 'P'], [2.65, 3.1, 4, 11, 'F'], [4.6, 5.2, 0, 5, 'P'], [5.2, 5.65, 0, 5, 'F'],
  [6.65, 7.2, 0, 7, 'P'], [7.2, 7.6, 0, 7, 'F'], [7.6, 8.5, 0, 6, 'G'], [8.5, 9.3, 0, 6, 'P'],
  [9.3, 9.75, 0, 6, 'F'], [10.7, 11.7, 0, 6, 'P'], [11.7, 12.2, 0, 6, 'F'], [13.8, 14.2, 0, 5, 'P'],
  [0.65, 1.5, 4, 11, 'P'], [3.6, 4.3, 5, 11, 'P'], [4.3, 4.65, 5, 11, 'F'], [5.6, 6.05, 7, 11, 'F'],
  [6.05, 6.6, 7, 11, 'P'], [8, 8.6, 6, 15, 'P'], [9.6, 10.05, 6, 15, 'F'], [10.05, 11.2, 6, 15, 'P'],
  [12.1, 12.55, 6, 15, 'F'], [12.55, 13.5, 6, 15, 'P'],
  [1.1, 1.55, 11, 17, 'F'], [1.55, 2, 11, 17, 'P'], [2, 2.6, 11, 17, 'G'], [2.6, 3.6, 11, 17, 'P'],
  [4.6, 5.05, 11, 17, 'F'], [5.05, 5.6, 11, 17, 'P'], [6.6, 7.3, 11, 17, 'P'], [7.3, 7.65, 11, 17, 'F'],
  [1.6, 2, 17, 22, 'P'], [2.55, 3, 17, 23, 'F'], [3, 3.6, 17, 22, 'P'], [6.55, 7, 17, 23, 'F'],
  [7, 7.5, 17, 22, 'P'], [7.65, 8.5, 15, 22, 'G'], [8.6, 9.05, 15, 23, 'F'], [9.05, 9.7, 15, 22, 'P'],
  [10.6, 11.65, 15, 22, 'P'], [11.65, 12.1, 15, 22, 'F'], [13.6, 14, 15, 22, 'P'],
  [14.65, 15.6, 0, 22, 'G'],
];
const plant = [0.55, 1.15, 1.6, 2.55, 3.55, 4.6, 6.65, 7.15, 7.65, 8.6, 10.6, 11.65, 12.65, 13.6, 14.1, 14.7, 15.6];
const pale = new Set([1, 3, 5, 7, 9, 11, 13, 15]);

const edges = (outline) => {
  const ring = outwardRing(outline);
  const all = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
  const facing = (axis, sign) =>
    all.reduce((a, b) => (sign * mid(b)[axis] > sign * mid(a)[axis] ? b : a));
  return { west: facing(0, -1), east: facing(0, 1), north: facing(2, -1), south: facing(2, 1) };
};
const mid = (F) => F.P(F.length / 2, 0, 0);

const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A raised panel: front only far away, with its sides near by. */
function strip(out, F, u0, u1, y0, y1, d, color, detail) {
  pane(out, 'metal', F, u0, u1, y0, y1, d, color);
  if (detail === 0) return;
  const side = (u, a, b) =>
    quad4(out, 'metal', F.P(u, y0, a), F.P(u, y0, b), F.P(u, y1, b), F.P(u, y1, a), color);
  side(u0, 0, d);
  side(u1, d, 0);
  if (detail === 2)
    quad4(out, 'metal', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
}

/** A thin horizontal line that stands off the face, closed above and below. */
function band(out, F, u0, u1, y, height, d, color, detail) {
  const y0 = y - height / 2;
  const y1 = y + height / 2;
  pane(out, 'metal', F, u0, u1, y0, y1, d, color);
  if (detail < 2) return;
  quad4(out, 'metal', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, 'metal', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}

/** Flush glazing in regular bays, one pane for each bay and row. */
function glazing(out, F, u0, u1, y0, y1, rows, bays, tints, d = 0.04) {
  const w = (u1 - u0) / bays;
  const h = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++)
    for (let b = 0; b < bays; b++)
      pane(out, 'glass', F, u0 + b * w, u0 + (b + 1) * w, y0 + r * h, y0 + (r + 1) * h, d,
        tints[(b * 7 + r * 5 + ((r * b) % 3)) % tints.length]);
}

/** The clear foot of the tower: tall panes between thin posts, darker towards the street. */
function lobbyGlass(out, F, u0, u1, top, bays, detail) {
  const rows = [0.5, 3.6, 7.2, 10.5].filter((y) => y < top - 0.5).concat(top);
  for (let r = 1; r < rows.length; r++)
    pane(out, 'glass', F, u0, u1, rows[r - 1], rows[r], 0.04, lobby[Math.min(r - 1, 2)]);
  if (detail < 2) return;
  for (let r = 1; r < rows.length - 1; r++) band(out, F, u0, u1, rows[r], 0.08, 0.09, joint, detail);
  for (let b = 0; b <= bays; b++) {
    const u = u0 + 0.04 + (b * (u1 - u0 - 0.08)) / bays;
    strip(out, F, u - 0.04, u + 0.04, 0.5, top, 0.1, joint, 1);
  }
}

/** The low glazed blocks beside the shaft: long panes in level storeys. */
function lowBlock(out, outline, top, rows, detail, skip = []) {
  const ring = outwardRing(outline);
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    if (skip.some((s) => s(mid(F)))) return;
    glazing(out, F, 0, F.length, 0.5, top, detail === 0 ? 1 : rows, detail === 2 ? Math.max(1, Math.round(F.length / 2.6)) : 1, annexe);
    if (detail === 0) return;
    for (let r = 1; r <= rows; r++)
      band(out, F, 0, F.length, 0.5 + (r * (top - 0.5)) / rows - 0.12, 0.24, 0.12, graphite, detail);
  });
}

/** Runs along `u` that no strip covers in one storey. */
function gaps(strips, row, end) {
  const open = [];
  let at = 0;
  for (const [a, b] of strips.filter((s) => s[2] <= row && row < s[3]).sort((p, q) => p[0] - q[0])) {
    if (a > at + 0.01) open.push([at, a]);
    at = Math.max(at, b);
  }
  if (at < end - 0.01) open.push([at, end]);
  return open;
}

/** The two narrow fronts. The west one follows the photograph; the east one mirrors it. */
function narrowFronts(out, detail) {
  const depth = { P: 0.11, G: 0.05, F: 0.3 };
  for (const face of ['west', 'east']) {
    const low = edges(lower)[face];
    const high = edges(upper)[face];
    const across = (F, modules) => (a, b) => {
      const k = F.length / modules;
      return face === 'west' ? [a * k, b * k] : [F.length - b * k, F.length - a * k];
    };
    const L = across(low, 14);
    const H = across(high, 17.1);
    const lift = detail === 0 ? 0.12 : 0;

    lobbyGlass(out, low, 0, low.length, hotelBase, 14, detail);
    for (const [a, b, r0, r1, tone] of hotel) {
      const y1 = hotelTop - r0 * storey;
      const y0 = Math.max(hotelBase, hotelTop - r1 * storey);
      const [u0, u1] = L(a, b);
      if (tone === 'S' || tone === 'T') pane(out, 'glass', low, u0, u1, y0, y1, 0.04 + lift, tones[tone]);
      else if (tone === 'G') pane(out, 'metal', low, u0, u1, y0, y1, depth.G + lift, tones.G);
      else strip(out, low, u0, u1, y0, y1, depth[tone] + lift, tones[tone], detail);
    }
    if (detail > 0) {
      for (let r = 1; r < 20; r++) {
        const y = hotelTop - r * storey;
        band(out, low, 0, low.length, y, 0.07, 0.145, joint, detail);
        const [u0, u1] = L(6.55, 7);
        band(out, low, u0, u1, y - 0.22, 0.2, 0.145, white, detail);
      }
      band(out, low, 0, low.length, hotelBase, 0.16, 0.16, joint, detail);
    }

    // Two plant storeys over the cantilever, then the apartments.
    const row = [0, ...plant];
    for (let i = 0; i < row.length; i++) {
      const [u0, u1] = H(row[i], row[i + 1] ?? 17.1);
      const last = i === row.length - 1;
      const light = pale.has(i);
      const color = last ? tones.S : light ? tones.P : tones.G;
      pane(out, last ? 'glass' : 'metal', high, u0, u1, 77, homesBase, (light ? 0.11 : 0.05) + lift, color);
      const glazed = last || !light || i > 6;
      if (glazed) pane(out, 'glass', high, u0, u1, 72.9, 77, 0.05 + lift, light ? tones.T : teal[i % 5]);
      else pane(out, 'metal', high, u0, u1, 72.9, 77, 0.11 + lift, tones.P);
    }
    band(out, high, 0, high.length, 72.45, 0.9, 0.12 + lift, graphite, detail);

    if (detail === 0) pane(out, 'glass', high, 0, high.length, homesBase, 157, 0.05, teal[1]);
    else
      for (let r = 0; r < 22; r++)
        gaps(homes, r, 15.65).forEach(([a, b], i) => {
          const [u0, u1] = H(a, b);
          const y = homesBase + r * storey;
          const shade = b - a < 1.3 && (r * 5 + i * 7) % 11 === 0 ? blind : teal[(r * 3 + i * 7) % 5];
          pane(out, 'glass', high, u0, u1, y, y + storey, 0.04, shade);
        });
    for (const [a, b, r0, r1, tone] of homes) {
      const [u0, u1] = H(a, b);
      const y0 = homesBase + r0 * storey;
      const y1 = homesBase + r1 * storey;
      if (tone === 'G') pane(out, 'metal', high, u0, u1, y0, y1, depth.G + lift, tones.G);
      else strip(out, high, u0, u1, y0, y1, depth[tone] + lift, tones[tone], detail);
    }

    // Top storeys: curtain glass to the north, a terrace cut in beside the glass blade.
    const [t0, t1] = H(0, 9.6);
    glazing(out, high, t0, t1, 148, 157, detail === 0 ? 1 : 3, detail === 0 ? 1 : 10,
      [blind, teal[3], blind], 0.05 + lift);
    const [c0, c1] = H(9.6, 14.4);
    pane(out, 'roof', high, c0, c1, 148, 156.1, 0.05 + lift, rgb('30302f'));
    pane(out, 'metal', high, c0, c1, 156.1, 157, 0.11 + lift, white);
    const [j0, j1] = H(14.4, 15.65);
    pane(out, 'glass', high, j0, j1, 148, 157, 0.05 + lift, teal[2]);

    // The south edge is open to its slabs behind a clear outer skin.
    const [w0, w1] = H(15.65, 17.1);
    pane(out, 'glass', high, w0, w1, homesBase, 157, 0.05 + lift, tones.S);
    if (detail === 0) continue;
    for (let r = 0; r <= 25; r++) {
      const y = homesBase + r * storey;
      const [u0] = H(0, 15.65);
      const [, u1] = H(0, 15.65);
      if (r < 25) band(out, high, u0, u1, y, 0.07, 0.145, joint, detail);
      band(out, high, w0, w1, Math.min(y, 156.85), 0.28, 0.16, white, detail);
    }
    for (const [a, b, c] of [[15.6, 15.72, joint], [16.98, 17.1, silver]]) {
      const [u0, u1] = H(a, b);
      strip(out, high, u0, u1, homesBase, 157, 0.2, c, detail);
    }
  }
}

/* Lights that stand open and dark in the south skin: metres from the west edge, storey from 82 m. */
const open = [
  [2, 23], [2, 22], [2, 21], [7.4, 23], [7.4, 22], [10, 23], [10, 22], [13, 23], [13, 22], [18, 23],
  [18, 22], [22, 23], [22, 22], [25, 23], [25, 22], [30, 23], [30, 22], [36, 22], [36, 21], [39, 22],
  [13, 18], [16, 18], [8, 15], [10, 15], [15, 15], [18, 15], [3, 13], [9, 13], [14, 13], [31, 12],
  [1.5, 10], [14, 10], [42, 9], [14, 8], [22, 8], [20, 7], [28, 7], [8, 3], [13, 1],
];

/** The flat south front: curtained hotel glass, a plain plant band, then the double skin of the flats. */
function southFront(out, F, detail) {
  const L = F.length;
  const columns = detail === 2 ? 28 : detail === 1 ? 14 : 4;
  for (let b = 0; b < columns; b++)
    pane(out, 'glass', F, (b * L) / columns, ((b + 1) * L) / columns, 11.7, 72, 0.04, curtain[(b * 3 + ((b * b) % 7)) % 5]);
  pane(out, 'metal', F, 0, L, 72, homesBase, 0.05, rgb('838b92'));
  const rows = detail === 2 ? 24 : detail === 1 ? 6 : 1;
  glazing(out, F, 0, L, homesBase, 154, rows, detail === 2 ? 5 : 1, south);
  pane(out, 'glass', F, 0, L, 154, 157, 0.05, south[1]);
  if (detail === 0) return;
  for (let r = 1; r < 20; r++) band(out, F, 0, L, hotelTop - r * storey, 0.08, 0.075, slab, 1);
  band(out, F, 0, L, hotelTop, 0.12, 0.1, joint, detail);
  for (let r = 0; r < 24; r++) {
    // Slab edges show through the skin as a row of short pale dashes.
    if (detail === 1) {
      band(out, F, 0, L, homesBase + r * storey, 0.1, 0.09, slab, 1);
      continue;
    }
    for (let d = 0; d < 15; d++) {
      const u = 0.5 + d * 2.95 + ((d * 5) % 3) * 0.25;
      band(out, F, u, u + (d % 4 === 2 ? 2 : 1), homesBase + r * storey, 0.28, 0.08, white, 1);
    }
  }
  for (const [u, r] of open)
    pane(out, 'glass', F, u, u + 1.1, homesBase + r * storey + 0.35, homesBase + (r + 1) * storey - 0.35, 0.12, rgb('2c3638'));
}

/*
 * The north front, read from a photograph taken from the north-east, in 33 modules from its east edge.
 * Upper storeys: a fin, the pale panel beside it (minus: before it), first and last storey from 82 m.
 */
const northHomes = [
  [2.6, 0.7, 14, 22], [6.9, -1.1, 14, 23], [9.9, 0.9, 13, 22], [12.7, 0.6, 8, 22], [15.2, 0.7, 12, 21],
  [18.2, -1.3, 11, 21], [21.3, -1, 10, 20], [24, -0.7, 9, 20], [26.2, 0.5, 8, 20], [31.2, -0.8, 8, 19],
  [3.4, -0.8, 8, 14], [6.6, -1.4, 8, 14], [9.5, -1, 8, 13], [15.9, 0.8, 5, 12], [18.6, -0.8, 4, 11],
  [21.9, -1, 4, 10], [24.6, -0.9, 4, 9], [27.2, 0.6, 3, 8], [29.9, -1, 3, 8],
  [4.5, 1, 0, 8], [7.8, 1.1, 0, 8], [10.4, -0.9, 0, 8], [13.1, -1.2, 0, 8], [15.3, 1, 0, 5],
  [19, 1, 0, 4], [22.3, -1, 0, 4], [25.2, 0.9, 0, 4], [28.4, -1, 0, 3], [31.4, 0.6, 0, 3],
];
/* Hotel storeys of the same front: P pale, G grey, W window. */
const northHotel = [
  [0, 1.2, 'W'], [1.2, 2.1, 'W'], [2.1, 3.3, 'P'], [3.3, 4.4, 'W'], [4.4, 5.4, 'P'], [5.4, 6.7, 'G'],
  [6.7, 7, 'P'], [7, 8.8, 'G'], [8.8, 9.6, 'P'], [9.6, 11, 'W'], [11, 11.8, 'P'], [11.8, 14, 'G'],
  [14, 15, 'P'], [15, 17, 'W'], [17, 18, 'P'], [18, 20, 'W'], [20, 21, 'G'], [21, 21.7, 'P'],
  [21.7, 22.5, 'G'], [22.5, 23, 'P'], [23, 24.1, 'W'], [24.1, 25, 'G'], [25, 25.6, 'P'], [25.6, 26.5, 'G'],
  [26.5, 27, 'P'], [27, 28.6, 'W'], [28.6, 29.9, 'P'], [29.9, 31.6, 'W'], [31.6, 33, 'W'],
];

function northFront(out, low, high, detail) {
  const K = high.length / 33;
  const k = low.length / 33;
  const lift = detail === 0 ? 0.1 : 0;
  lobbyGlass(out, low, 0, low.length, hotelBase, 28, detail);
  // Hotel: the strips swap ends half way up, as they do on the west front.
  if (detail === 0) pane(out, 'glass', low, 0, low.length, hotelBase, hotelTop, 0.04, curtain[3]);
  for (const [y0, y1, swap] of [[42, hotelTop, false], [hotelBase, 42, true]])
    for (const [a, b, tone] of northHotel) {
      const [u0, u1] = swap ? [(33 - b) * k, (33 - a) * k] : [a * k, b * k];
      if (tone === 'P') strip(out, low, u0, u1, y0, y1, 0.11 + lift, tones.P, detail);
      else if (detail > 0 || tone === 'G')
        pane(out, tone === 'G' ? 'metal' : 'glass', low, u0, u1, y0, y1, 0.05 + lift, tone === 'G' ? tones.G : curtain[Math.round(a) % 2 ? 1 : 3]);
    }
  // A glazed storey hangs out over them, with a panelled plant storey on top.
  pane(out, 'glass', high, 0, high.length, 72.9, 77, 0.05 + lift, rgb('6b8e8c'));
  pane(out, 'metal', high, 0, high.length, 77, homesBase, 0.05 + lift, tones.G);
  for (const u of [7, 12.4, 23.2, 28.6])
    pane(out, 'metal', high, u * K, (u + 2) * K, 77, homesBase, 0.09 + lift, black);
  if (detail > 0)
    for (const u of [3.5, 6, 11.4, 14.8, 18, 22, 25.6, 31])
      strip(out, high, u * K, (u + 0.9) * K, 77, homesBase, 0.11, tones.P, detail);
  band(out, high, 0, high.length, 72.45, 0.9, 0.12 + lift, graphite, detail);

  // Homes: dark blue glass between the staggered fins.
  if (detail === 0) pane(out, 'glass', high, 0, high.length, homesBase, 157, 0.04, blue[1]);
  else {
    const across = detail === 2 ? 16 : 4;
    const up = detail === 2 ? 24 : 8;
    for (let row = 0; row < up; row++)
      for (let b = 0; b < across; b++) {
        const hash = (row * 13 + b * 29 + ((row * b) % 5) * 3) % 23;
        const [y0, y1] = [homesBase + (row * 72) / up, homesBase + ((row + 1) * 72) / up];
        pane(out, 'glass', high, (b * high.length) / across, ((b + 1) * high.length) / across, y0, y1, 0.04,
          detail === 2 && hash < 2 ? blind : blue[hash % 4]);
      }
  }
  if (detail > 0) pane(out, 'glass', high, 0, high.length, 154, 157, 0.05, teal[3]);
  for (const [u, beside, r0, r1] of northHomes) {
    const y0 = homesBase + r0 * storey;
    const y1 = homesBase + r1 * storey;
    const [p0, p1] = beside < 0 ? [u + beside, u] : [u + 0.35, u + 0.35 + beside];
    if (detail === 0) {
      pane(out, 'metal', high, Math.min(u, p0) * K, Math.max(u + 0.35, p1) * K, y0, y1, 0.2, tones.P);
      continue;
    }
    strip(out, high, u * K, (u + 0.35) * K, y0, y1, 0.3, tones.F, detail);
    strip(out, high, p0 * K, p1 * K, y0, y1, 0.11, tones.P, detail);
  }
  if (detail === 0) return;
  for (let r = 1; r < 20; r++) band(out, low, 0, low.length, hotelTop - r * storey, 0.07, 0.145, joint, detail);
  for (let r = 0; r < 25; r++) band(out, high, 0, high.length, homesBase + r * storey, 0.07, 0.145, joint, detail);
  if (detail === 2)
    for (let m = 1; m < 33; m++) pane(out, 'metal', high, m * K - 0.04, m * K + 0.04, 148, 157, 0.09, joint);
}

/** The blade carries the south skin on above the roof as an open white frame. */
function blade(out, detail) {
  const x0 = -22.29;
  const x1 = 22.32;
  const front = 8.18;
  const back = 6.95;
  const F = wallFace([x0, front], [x1, front]);
  const bays = detail === 2 ? 10 : detail === 1 ? 5 : 2;
  const rows = detail === 2 ? 10 : detail === 1 ? 4 : 1;
  const w = F.length / bays;
  const h = 12 / rows;
  const glass = [rgb('8fb0aa'), rgb('9bbab3'), rgb('86a8a3')];
  for (let b = 0; b < bays; b++)
    for (let r = 0; r < rows; r++) {
      // Each row of glass slats leaves a gap, so the sky shows through the frame.
      const [u0, u1, y0, y1] = [b * w, (b + 1) * w, detail === 0 ? 157 : 157 + (r + 0.12) * h, detail === 0 ? 169 : 157 + (r + 0.72) * h];
      const color = glass[(b * 2 + r) % 3];
      pane(out, 'glass', F, u0, u1, y0, y1, -0.05, color);
      quad4(out, 'glass', F.P(u1, y0, -0.09), F.P(u0, y0, -0.09), F.P(u0, y1, -0.09), F.P(u1, y1, -0.09), color);
    }
  if (detail === 0) return;
  for (let r = 0; r <= rows; r++) {
    const y = Math.min(157 + r * h, 168.88);
    fbox(out, 'metal', F, 0, F.length, y - 0.06, y + 0.12, -0.2, 0, slab, { bottom: true });
  }
  for (let b = 0; b <= bays; b++) {
    const u = Math.min(Math.max(b * w, 0.08), F.length - 0.08);
    // Each frame is a ladder that thins towards the top, with a brace behind its foot.
    abox(out, 'metal', [x0 + u - 0.08, 156.9, front - 0.3], [x0 + u + 0.08, 168.94, front - 0.04], white);
    const post = (z0, z1, y0, y1) => loft(out, 'metal', [
      [[x0 + u - 0.07, y0, z0 - 0.09], [x0 + u + 0.07, y0, z0 - 0.09], [x0 + u + 0.07, y0, z0 + 0.09], [x0 + u - 0.07, y0, z0 + 0.09]].reverse(),
      [[x0 + u - 0.07, y1, z1 - 0.09], [x0 + u + 0.07, y1, z1 - 0.09], [x0 + u + 0.07, y1, z1 + 0.09], [x0 + u - 0.07, y1, z1 + 0.09]].reverse(),
    ], white);
    post(back, front - 0.95, 156.9, 168.9);
    if (detail < 2) continue;
    post(back - 1.3, back + 0.08, 156.9, 163.2);
    for (let y = 158; y < 168.9; y += 1.25)
      abox(out, 'metal', [x0 + u - 0.05, y, back + 0.05], [x0 + u + 0.05, y + 0.12, front - 0.1], white, { bottom: false });
  }
}

function arrival(out, detail) {
  const F = wallFace(annex[1], annex[0]);
  const left = 7.6;
  const right = 22;
  const bottom = -0.5;
  const top = 5.2;
  fbox(out,'metal',F,left,right,bottom,top,0,0.14,graphite);
  fbox(out,'roof',F,left - 0.55,right + 0.55,4.81,5.12,0.09,2.0,graphite);
  const sill = u => 0.294 - 0.0157*u;
  const near = left - 0.4;
  const far = right + 0.4;
  const ring = (edge, y) => [F.P(near,y(near),edge), F.P(far,y(far),edge)];
  loft(out,'base',[
    [...ring(0.94,()=>-2.25), ...ring(-0.05,()=>-2.25).reverse()],
    [...ring(0.94,sill), ...ring(-0.05,u=>sill(u)+0.065).reverse()],
  ],sidewalk);
  if (detail === 0) return;
  for (let bay = 0; bay < 6; bay++) {
    const start = left + 0.14 + bay * 2.365;
    quad4(out,'glass',F.P(start,sill(start)+0.045,0.15),F.P(start+2.18,sill(start+2.18)+0.045,0.15),
      F.P(start+2.18,4.56,0.15),F.P(start,4.56,0.15),lobby[bay % 3]);
    if (detail === 2) {
      fbox(out,'metal',F,start+1.03,start+1.13,sill(start+1.08)+0.07,4.58,0.146,0.202,silver);
    }
  }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  extrude(out,'base',shell,-2.4,0.44,sidewalk,{bottom:true});
  extrude(out,'metal',lower,0.4,72,deep);
  extrude(out,'metal',upper,72,157,deep,{bottom:true,topSlot:'roof',topColor:graphite});
  extrude(out,'metal',annex,0.42,14.7,graphite,{topSlot:'roof'});
  extrude(out,'metal',link,0.42,11.65,graphite,{topSlot:'roof'});
  extrude(out,'metal',entrance,0.42,5.82,graphite,{topSlot:'roof'});
  extrude(out,'metal',wing,0.42,5.8,graphite,{topSlot:'roof'});
  extrude(out,'roof',annex,14.7,15.0,graphite);
  abox(out,'roof',[-9.7,156.84,-5.55],[9.55,158.35,5.18],graphite);
  // The dark red-brown soffit under the four metres that the apartments stand out.
  const [nw, ne] = [upper[1], upper[2]];
  quad4(out,'metal',[nw[0]+0.05,71.96,nw[1]+0.05],[ne[0]-0.05,71.96,ne[1]+0.05],[22.4,71.96,-8.48],[-22.25,71.96,-8.14],soffit);
  // Sides that stand against a neighbour of the same height carry no glass.
  const inner = (p) => Math.abs(p[2] - 13.2) < 0.3;
  lowBlock(out,annex,14.7,4,detail,detail === 2 ? [] : [inner]);
  lowBlock(out,link,11.65,3,detail,[inner, (p) => p[2] < 8.4]);
  lowBlock(out,entrance,5.82,1,detail,[inner, (p) => p[0] > -20]);
  lowBlock(out,wing,5.8,1,detail,[(p) => p[0] < 11, (p) => p[2] < 8.4]);
  narrowFronts(out,detail);
  northFront(out,edges(lower).north,edges(upper).north,detail);
  southFront(out,edges(upper).south,detail);
  blade(out,detail);
  arrival(out,detail);
}

export const buildSkyline = out => build(out,0);
export const buildDistrict = out => build(out,1);
export const buildMaster = out => build(out,2);
