/**
 * A tall glass slab standing on a base a third as wide: straight sloping undersides on the river and
 * the rail side, flat ends that run down to the plaza, fluted long walls and a stepped crown.
 * +X runs north along the tower, +Z faces the river.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.34 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.49 },
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

const blues = ['4a6684', '53708d', '47617e', '5b7893', '4e6b88', '638199'].map(rgb);
const deep = rgb('3a526c');
const lobby = rgb('6d8b96');
const fin = rgb('93a5b2');
const line = rgb('2f4256');
const metal = rgb('7d848a');
const rib = rgb('5f666c');
const panel = rgb('8a8d92');
const paving = rgb('b3b0a8');
const planting = rgb('68796a');
const roofing = rgb('8d9290');

const top = 229.2;
const knee = 40.7; // the long walls end here and the undersides begin
const ankle = 15.1; // the undersides meet the base here
const half = 36.9; // half length
const mid = 26; // the long walls stand forward between these
const wide = 18.95; // half width of the forward part
const slim = 17.55; // half width at the corners
const foot = 5.94; // half width of the base, 39 feet over all
const middle = 5.3; // half width of the middle strip on the ends
const pitch = 4.09;
const river = 212.3; // roof of the river side strip
const rail = 223; // roof of the rail side strip
const step = 11.8; // the tall crown stands between z = -west and z = step
const west = 7.4;
const below = -2;

/** Half width of the tower at height y, for the forward part or the corners. */
const reach = (y, full) =>
  y >= knee ? full : foot + ((full - foot) * Math.max(0, y - ankle)) / (knee - ankle);

/** Upright pane wall on a line from a to b ([x, z], outside to the right of a viewer walking b to a). */
function panes(out, a, b, y0, y1, cols, rows, shift, color) {
  const at = (u, y) => [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [u, v] = [i / cols, (i + 1) / cols];
      const [p, q] = [y0 + ((y1 - y0) * j) / rows, y0 + ((y1 - y0) * (j + 1)) / rows];
      const tint = color ?? blues[(i * 5 + shift + j * 3 + ((i + 2) * (j + 1)) % 4) % blues.length];
      quad4(out, 'glass', at(u, p), at(v, p), at(v, q), at(u, q), tint);
    }
}

/** A long wall with its fluted mullions: their depth swells and fades along the wall and up it. */
function longWall(out, side, o) {
  const F = (x, y, z) => [side * x, y, side * z];
  const heights = side > 0 ? [219, river] : [rail, rail];
  const wall = (x0, x1, z, y1, cols, rows, shift) =>
    panes(out, [side * x0, side * z], [side * x1, side * z], knee, y1, cols, rows, shift);
  const rows = Math.round((heights[0] - knee) / pitch / o.floors);
  wall(-mid, mid, wide, heights[0], o.panes, rows, 0);
  wall(-half, -mid, slim, heights[1], o.corner, rows, 2);
  wall(mid, half, slim, heights[1], o.corner, rows, 3);
  for (const s of [-1, 1]) {
    const [p, q] = s > 0 ? [wide, slim] : [slim, wide];
    const x = s * mid;
    quad4(out, 'glass', F(x, knee, p), F(x, knee, q), F(x, heights[0], q), F(x, heights[0], p), deep);
  }
  // Floor edges.
  if (o.lines)
    for (let y = knee + pitch * o.lines; y < heights[0] - 1; y += pitch * o.lines)
      for (const [x0, x1, z] of [
        [-mid, mid, wide],
        [-half, -mid, slim],
        [mid, half, slim],
      ]) {
        if (z === slim && y > heights[1] - 1) continue;
        const d = z + 0.04;
        quad4(out, 'trim', F(x0, y, d), F(x1, y, d), F(x1, y + 0.34, d), F(x0, y + 0.34, d), line);
      }
  // Mullion fins.
  for (let i = 0; i <= o.fins; i++) {
    const x = -mid + 0.3 + ((2 * mid - 0.6) * i) / o.fins;
    for (let k = 0; k < o.waves; k++) {
      const y = (q) => knee + ((heights[0] - knee) * q) / o.waves;
      const depth = (q) =>
        0.16 + 0.42 * (0.5 + 0.5 * Math.sin((i / o.fins) * 15 + Math.sin((q / o.waves) * 5) * 2.4));
      const [d0, d1] = [wide + depth(k), wide + depth(k + 1)];
      const w = o.finWidth;
      quad4(
        out,
        'trim',
        F(x - w, y(k), d0),
        F(x + w, y(k), d0),
        F(x + w, y(k + 1), d1),
        F(x - w, y(k + 1), d1),
        fin,
      );
      if (!o.cheeks) continue;
      const b = wide - 0.02;
      quad4(
        out,
        'trim',
        F(x - w, y(k), b),
        F(x - w, y(k), d0),
        F(x - w, y(k + 1), d1),
        F(x - w, y(k + 1), b),
        metal,
      );
      quad4(
        out,
        'trim',
        F(x + w, y(k), d0),
        F(x + w, y(k), b),
        F(x + w, y(k + 1), b),
        F(x + w, y(k + 1), d1),
        metal,
      );
    }
  }
  // The cheek between the forward slope and the corner slopes.
  for (const x of [-mid, mid]) {
    const p = [F(x, ankle, foot), F(x, knee, slim), F(x, knee, wide)];
    tri(out, 'trim', ...(x > 0 ? p : p.reverse()), metal);
  }
  // Undersides: a ribbed metal slope on the river, the same slope behind the lobby glass on the rail side.
  for (const [x0, x1, full] of [
    [-half, -mid, slim],
    [-mid, mid, wide],
    [mid, half, slim],
  ]) {
    quad4(
      out,
      'trim',
      F(x0, ankle, foot),
      F(x1, ankle, foot),
      F(x1, knee, full),
      F(x0, knee, full),
      metal,
    );
    if (!o.ribs || side < 0) continue;
    const n = Math.max(1, Math.round(((x1 - x0) / 52) * o.ribs));
    for (let i = 0; i < n; i++) {
      const c = x0 + ((x1 - x0) * (i + 0.5)) / n;
      const lift = 0.14;
      const run = Math.hypot(knee - ankle, full - foot);
      const [dy, dz] = [(-(full - foot) / run) * lift, ((knee - ankle) / run) * lift];
      const P = (x, y, z) => F(x, y + dy, z + dz);
      quad4(
        out,
        'trim',
        P(c - 0.45, ankle, foot),
        P(c + 0.45, ankle, foot),
        P(c + 0.45, knee - 0.1, full),
        P(c - 0.45, knee - 0.1, full),
        rib,
      );
    }
  }
}

/** One flat end: glass down to the slopes, the forward middle strip, the grey panel below it. */
function endWall(out, end, o) {
  const x = (d = 0) => end * (half + d);
  const quad = (slot, d, z0, z1, z2, z3, y0, y1, color) => {
    // z0..z1 at y0, z2..z3 at y1, given west to east
    const p = [
      [x(d), y0, z0],
      [x(d), y0, z1],
      [x(d), y1, z3],
      [x(d), y1, z2],
    ];
    quad4(out, slot, ...(end > 0 ? [p[1], p[0], p[3], p[2]] : p), color);
  };
  const floors = Math.round((river - knee) / pitch / o.floors);
  for (let j = 0; j < floors; j++) {
    const y0 = knee + ((river - knee) * j) / floors;
    const y1 = knee + ((river - knee) * (j + 1)) / floors;
    for (const [a, b, n, shift] of [
      [middle, slim, o.corner, 1],
      [-slim, -middle, o.corner, 4],
    ])
      for (let i = 0; i < n; i++) {
        const [p, q] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
        quad('glass', 0, p, q, p, q, y0, y1, blues[(i * 5 + j * 2 + shift) % blues.length]);
      }
    for (let i = 0; i < o.center; i++) {
      const w = (2 * middle) / o.center;
      const p = -middle + i * w;
      quad('glass', 0.55, p, p + w, p, p + w, y0, y1, blues[(i * 3 + j) % blues.length]);
    }
    if (o.lines)
      for (const [a, b, d] of [
        [middle + 0.05, slim, 0.04],
        [-slim, -middle - 0.05, 0.04],
        [-middle, middle, 0.59],
      ])
        quad('trim', d, a, b, a, b, y0, y0 + 0.3, line);
  }
  // Closely set mullions on the middle strip.
  for (let i = 0; i <= o.mullions; i++) {
    const z = -middle + 0.1 + ((2 * middle - 0.2) * i) / o.mullions;
    quad('trim', 0.62, z - 0.09, z + 0.09, z - 0.09, z + 0.09, knee, top - 0.1, fin);
  }
  // Glass between the slopes and the grey panel.
  const rows = o.taper;
  for (let j = 0; j < rows; j++) {
    const y0 = ankle + ((knee - ankle) * j) / rows;
    const y1 = ankle + ((knee - ankle) * (j + 1)) / rows;
    const tint = blues[(j * 2 + 1) % blues.length];
    quad('glass', 0, middle, reach(y0, slim), middle, reach(y1, slim), y0, y1, tint);
    quad('glass', 0, -reach(y0, slim), -middle, -reach(y1, slim), -middle, y0, y1, tint);
    if (o.lines && j) {
      quad('trim', 0.04, middle, reach(y0, slim), middle, reach(y0, slim), y0, y0 + 0.3, line);
      quad('trim', 0.04, -reach(y0, slim), -middle, -reach(y0, slim), -middle, y0, y0 + 0.3, line);
    }
  }
  const [a, b] = [Math.min(x(-0.2), x(0.6)), Math.max(x(-0.2), x(0.6))];
  abox(out, 'concrete', [a, below, -middle], [b, knee, middle], panel);
  // Sides and head of the forward strip.
  abox(out, 'glass', [Math.min(x(-0.2), x(0.53)), knee, -middle], [Math.max(x(-0.2), x(0.53)), top - 0.1, middle], deep);
}

function crown(out, o) {
  abox(out, 'roof', [-half + 0.1, river - 1, step - 0.5], [half - 0.1, river - 0.6, slim - 0.1], roofing);
  abox(out, 'roof', [-half + 0.1, rail - 1, -slim + 0.1], [half - 0.1, rail - 0.6, -west + 0.5], roofing);
  // The same roofs under the forward middle part.
  abox(out, 'roof', [-mid + 0.1, river - 1, slim - 0.2], [mid - 0.1, river - 0.6, wide - 0.4], roofing);
  abox(out, 'roof', [-mid + 0.1, rail - 1, -wide + 0.1], [mid - 0.1, rail - 0.6, -slim + 0.2], roofing);
  // The river wall ends as a free screen over the lower roof, joined to the crown by a beam at each corner.
  abox(out, 'trim', [-mid + 0.1, river - 1, wide - 0.45], [mid - 0.1, 218.9, wide - 0.1], metal);
  // Tall middle block.
  const [z0, z1] = [-west, step];
  const w = z1 - z0;
  const n = o.floors > 3 ? 1 : 4;
  panes(out, [-half, z1], [half, z1], river - 1, top, o.panes, n, 1);
  panes(out, [half, z0], [-half, z0], rail - 1, top, o.panes, 1, 2);
  for (const e of [1, -1]) {
    const [p, q] = e > 0 ? [z1, z0] : [z0, z1];
    panes(out, [e * half, p], [e * half, q], river, top, Math.max(2, Math.round(w / 5)), n, 3);
    if (!o.cheeks) continue;
    // Rail side strip of the end wall above the river roof.
    const [r, s] = e > 0 ? [-west, -slim] : [-slim, -west];
    panes(out, [e * half, r], [e * half, s], river, rail, 2, 2, 2);
    const [a, b] = [Math.min(e * mid, e * half), Math.max(e * mid, e * half)];
    abox(out, 'trim', [a, 217.6, slim - 0.6], [b, 218.9, slim], metal);
    abox(out, 'trim', [Math.min(e * (half - 0.6), e * half), 217.6, step], [Math.max(e * (half - 0.6), e * half), 218.9, slim], metal);
    abox(out, 'trim', [Math.min(e * (half - 0.6), e * half), river - 1, slim - 0.6], [Math.max(e * (half - 0.6), e * half), 217.7, slim], metal);
  }
  if (!o.cheeks)
    for (const e of [1, -1]) {
      const [r, s] = e > 0 ? [-west, -slim] : [-slim, -west];
      panes(out, [e * half, r], [e * half, s], river, rail, 1, 1, 2);
    }
  for (let i = 0; i <= o.crownFins; i++) {
    const x = -half + 0.2 + ((2 * half - 0.4) * i) / o.crownFins;
    abox(out, 'trim', [x - 0.1, river - 0.7, step - 0.05], [x + 0.1, top - 0.05, step + 0.35], fin);
  }
  abox(out, 'roof', [-half + 0.05, top - 0.6, z0 + 0.05], [half - 0.05, top - 0.25, z1 - 0.05], planting);
}

function base(out, o) {
  // Clad base along the river side; the lobby fills the space under the rail side slope with clear glass.
  abox(out, 'concrete', [-half + 0.1, below, -foot], [half - 0.1, ankle + 0.3, foot], panel);
  const glassWall = (a, b, cols) => panes(out, a, b, below, knee, cols, o.lobbyRows, 0, lobby);
  glassWall([half - 0.2, -slim + 0.3], [-half + 0.2, -slim + 0.3], o.lobby);
  for (const e of [1, -1]) {
    const [p, q] = e > 0 ? [-foot, -slim + 0.3] : [-slim + 0.3, -foot];
    glassWall([e * (half - 0.2), p], [e * (half - 0.2), q], 3);
  }
  if (!o.cheeks) return;
  for (let i = 0; i <= o.lobby; i++) {
    const x = -half + 0.2 + ((2 * half - 0.4) * i) / o.lobby;
    abox(out, 'trim', [x - 0.12, below, -slim - 0.05], [x + 0.12, knee, -slim + 0.35], fin);
  }
  // Ribs on the clad river side of the base.
  for (let i = 0; i <= o.ribs; i++) {
    const x = -half + 1 + ((2 * half - 2) * i) / o.ribs;
    abox(out, 'concrete', [x - 0.35, below, foot - 0.05], [x + 0.35, ankle - 0.3, foot + 0.3], metal);
  }
  abox(out, 'base', [-half - 1, below, -slim - 0.6], [half + 1, 0.12, foot + 1.6], paving);
}

function build(out, o) {
  base(out, o);
  for (const side of [1, -1]) longWall(out, side, o);
  for (const end of [1, -1]) endWall(out, end, o);
  crown(out, o);
}

const levels = {
  skyline: {
    floors: 11, panes: 4, corner: 1, center: 1, fins: 8, waves: 2, finWidth: 0.5, cheeks: false,
    lines: 0, ribs: 0, mullions: 2, taper: 1, crownFins: 0, lobby: 3, lobbyRows: 1,
  },
  district: {
    floors: 4, panes: 7, corner: 2, center: 2, fins: 17, waves: 5, finWidth: 0.3, cheeks: false,
    lines: 4, ribs: 6, mullions: 5, taper: 3, crownFins: 12, lobby: 6, lobbyRows: 3,
  },
  street: {
    floors: 1, panes: 9, corner: 2, center: 2, fins: 34, waves: 9, finWidth: 0.14, cheeks: true,
    lines: 1, ribs: 14, mullions: 7, taper: 6, crownFins: 30, lobby: 12, lobbyRows: 6,
  },
};

const wrap = (o) =>
  layered(outward((out) => build(out, o)), { over: ['concrete', 'glass', 'roof', 'trim'] });
export const buildSkyline = wrap(levels.skyline);
export const buildDistrict = wrap(levels.district);
export const buildStreet = wrap(levels.street);
export const buildCloseup = wrap(levels.street);
