/**
 * Intendencia Fluvial, Barranquilla: two-storey port office with banded corners, a parapet round a
 * steep hip roof, a portico of paired pillars toward the canal and a walled porch toward the plaza.
 * Heights and bays come from a solve of two open photographs; u runs along a wall seen from outside.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fbox, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  sash: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.05 },
};
const blue = rgb('a8c8ea');
const shade = rgb('93b4d8');
const white = rgb('f0f0ec');
const groove = rgb('c3c6c8');
const pane = rgb('4a5a5e');
const gloom = rgb('24292d');
const frame = rgb('587270');
const grille = rgb('3a4246');
const tiles = rgb('b5573f');

/** Body in the frame of the model: canal front at +z, plaza front at -z. */
const [left, right, rear, front] = [-10.85, 11.05, -9.2, 7.2];
export const foot = -1.9;
const PLINTH = 0.48;
const BAND = 4.86;
const ARCH = 8.68;
const CORNICE = 9.34;
const RAIL = 10.25;
export const ridge = 14;
const grade = 0;

const canal = wallFace([left, front], [right, front]);
const north = wallFace([right, front], [right, rear]);
const plaza = wallFace([right, rear], [left, rear]);
const south = wallFace([left, rear], [left, front]);
const L = canal.length;
const W = north.length;
/** Openings: middle, half width, foot, head. */
const LOW = [0.56, 3.13];
const HIGH = [5.71, 8.01];

const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Wall between y0 and y1 with rectangular holes [u0, u1, y0, y1], their reveals and backs. */
function wall(out, F, length, y0, y1, holes, depth, color = blue) {
  const cuts = [...new Set([0, length, ...holes.flatMap(([a, b]) => [a, b])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    let y = y0;
    for (const h of holes.filter((o) => o[0] < b - 1e-6 && o[1] > a + 1e-6).sort((p, q) => p[2] - q[2])) {
      if (h[2] > y) panel(out, 'shell', F, a, b, y, h[2], 0, color);
      y = h[3];
    }
    if (y < y1) panel(out, 'shell', F, a, b, y, y1, 0, color);
  }
  for (const [a, b, low, high, back = gloom] of holes) {
    const p = (u, y, d) => F.P(u, y, d);
    quad4(out, 'shell', p(a, low, 0), p(b, low, 0), p(b, low, -depth), p(a, low, -depth), color);
    quad4(out, 'shell', p(b, high, 0), p(a, high, 0), p(a, high, -depth), p(b, high, -depth), color);
    quad4(out, 'shell', p(a, high, 0), p(a, low, 0), p(a, low, -depth), p(a, high, -depth), color);
    quad4(out, 'shell', p(b, low, 0), p(b, high, 0), p(b, high, -depth), p(b, low, -depth), color);
    panel(out, 'glass', F, a, b, low, high, -depth, back);
  }
}

/** White label over an opening; the lower ones stand on a stepped corbel. */
function hood(out, F, u, half, y, tier, stepped) {
  fbox(out, 'trim', F, u - half, u + half, y, y + 0.14, 0, 0.26, white, { bottom: tier > 1 });
  if (stepped && tier > 1) fbox(out, 'trim', F, u - half + 0.2, u + half - 0.2, y - 0.2, y, 0, 0.16, white, { bottom: true });
}

/** Bars over a hole: `across` upright and `rows` level ones. */
function bars(out, F, u0, u1, y0, y1, across, rows, d, w, color) {
  for (let i = 1; i < across; i++) {
    const u = u0 + ((u1 - u0) * i) / across;
    panel(out, 'sash', F, u - w / 2, u + w / 2, y0, y1, d, color);
  }
  for (let i = 1; i < rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows;
    panel(out, 'sash', F, u0, u1, y - w / 2, y + w / 2, d + 0.004, color);
  }
}

/** Pierced white panel above a ground-floor opening. */
function lattice(out, F, u, half, tier) {
  panel(out, 'trim', F, u - half, u + half, 3.42, 3.8, 0.035, white);
  if (tier < 3) return;
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 2; j++) {
      const x = u - half + ((i + 0.5 + j * 0.25) * 2 * half) / 7.4;
      const y = 3.52 + j * 0.17;
      const s = 0.05;
      quad4(out, 'glass', F.P(x - s, y, 0.07), F.P(x, y - s, 0.07), F.P(x + s, y, 0.07), F.P(x, y + s, 0.07), gloom);
    }
}

/** One bay with a barred window below and a paned one above. */
function windows(out, F, u, half, tier) {
  if (tier < 2) {
    panel(out, 'glass', F, u - half, u + half, ...LOW, 0.05, gloom);
    panel(out, 'glass', F, u - half, u + half, ...HIGH, 0.05, pane);
  } else {
    bars(out, F, u - half, u + half, ...LOW, tier === 3 ? 9 : 5, tier === 3 ? 5 : 3, -0.06, 0.035, grille);
    fbox(out, 'sash', F, u - 0.05, u + 0.05, ...HIGH, -0.26, -0.2, frame);
    for (const [a, b] of [[-half, -0.05], [0.05, half]]) bars(out, F, u + a, u + b, ...HIGH, 2, 4, -0.215, 0.05, frame);
    for (const s of [-1, 1]) panel(out, 'sash', F, u + s * (half - 0.04) - 0.04, u + s * (half - 0.04) + 0.04, ...HIGH, -0.21, frame);
  }
  if (!tier) return;
  fbox(out, 'trim', F, u - half - 0.26, u + half + 0.26, HIGH[0] - 0.13, HIGH[0], 0, 0.26, white, { bottom: tier > 1 });
  if (tier > 1) fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, HIGH[0] - 0.28, HIGH[0] - 0.13, 0, 0.14, white, { bottom: true });
  hood(out, F, u, half + 0.22, 8.18, tier, false);
  hood(out, F, u, half + 0.36, 4.3, tier, true);
  lattice(out, F, u, half, tier);
}

/** White strip with level joints from the plinth to the entablature. */
function pilaster(out, F, u0, u1, tier) {
  for (const [y0, y1] of [[PLINTH, BAND - 0.2], [BAND, ARCH]]) {
    fbox(out, 'trim', F, u0, u1, y0, y1, 0, 0.08, white);
    if (tier < 2) continue;
    const rows = 10;
    for (let i = 1; i < rows; i++) {
      const y = y0 + ((y1 - y0) * i) / rows;
      panel(out, 'trim', F, u0, u1, y - 0.014, y + 0.014, 0.112, groove);
    }
  }
}

/** Banded corner: every other block reaches farther along both walls. */
function corner(out, F, G, tier) {
  for (const [A, at, dir] of [[F, F.length, -1], [G, 0, 1]]) {
    // The strip on the first wall also fills the edge between both strips.
    const strip = (w, y0, y1, d) => fbox(out, 'trim', A, dir < 0 ? at - w : 0, dir < 0 ? at + d : w, y0, y1, 0, d, white);
    for (const [y0, y1] of [[PLINTH, BAND - 0.2], [BAND, ARCH]]) {
      strip(0.83, y0, y1, 0.1);
      if (tier < 2) continue;
      const rows = 10;
      const h = (y1 - y0) / rows;
      for (let i = 0; i < rows; i++) {
        const y = y0 + h * i;
        if (i % 2 === 0) fbox(out, 'trim', A, at + (dir > 0 ? 0.83 : -0.95), at + (dir > 0 ? 0.95 : -0.83), y, y + h, 0, 0.1, white);
        if (i) panel(out, 'trim', A, dir > 0 ? -0.13 : at - 0.83, dir > 0 ? 0.83 : at + 0.13, y - 0.014, y + 0.014, 0.132, groove);
      }
    }
  }
}

/** Belt round the whole body, `d` meters proud of the walls. */
function belt(out, y0, y1, d, color = white) {
  for (const F of [canal, north, plaza, south]) {
    const p = (u, y, e) => F.P(u, y, e);
    const l = F.length;
    quad4(out, 'trim', p(-d, y0, d), p(l + d, y0, d), p(l + d, y1, d), p(-d, y1, d), color);
    quad4(out, 'trim', p(-d, y1, d), p(l + d, y1, d), p(l, y1, 0), p(0, y1, 0), color);
    quad4(out, 'trim', p(0, y0, 0), p(l, y0, 0), p(l + d, y0, d), p(-d, y0, d), color);
  }
}

function parapet(out, tier) {
  const t = 0.3;
  const piers = (F) => (F.length > 20 ? [0.42, 4.78, 7.7, L - 7.7, L - 4.78, L - 0.42] : [0.42, 5.6, W - 5.6, W - 0.42]);
  for (const F of [canal, north, plaza, south]) {
    fbox(out, 'shell', F, 0, F.length, CORNICE, RAIL - 0.14, -t, 0, blue);
    fbox(out, 'trim', F, -0.06, F.length + 0.06, RAIL - 0.14, RAIL, -t - 0.06, 0.06, white, { bottom: tier > 1 });
    if (!tier) continue;
    fbox(out, 'trim', F, 0, F.length, CORNICE, CORNICE + 0.26, 0, 0.05, white);
    for (const u of piers(F)) {
      const h = Math.abs(u - 0.42) < 1e-6 || Math.abs(u - F.length + 0.42) < 1e-6 ? 0.42 : 0.33;
      fbox(out, 'trim', F, u - h - (u < 0.5 ? 0.1 : 0), u + h, CORNICE, RAIL + 0.12, -t - 0.1, 0.1, white);
    }
    if (F.length < 20) continue;
    // Raised blue field in the middle of both long fronts.
    const c = L / 2;
    fbox(out, 'shell', F, c - 1.75, c + 1.75, CORNICE, 10.42, -t - 0.09, 0.1, blue);
    fbox(out, 'shell', F, c - 1.4, c + 1.4, 10.42, 10.7, -t - 0.09, 0.1, blue);
    if (tier < 2) continue;
    for (const [a, b, y] of [[-1.4, 1.4, 10.7], [-1.75, -1.4, 10.42], [1.4, 1.75, 10.42]]) fbox(out, 'trim', F, c + a, c + b, y, y + 0.05, -t - 0.12, 0.14, white);
  }
}

function hipRoof(out) {
  const y = 9.3;
  const i = 0.36;
  const [x0, x1, z0, z1] = [left + i, right - i, rear + i, front - i];
  const zm = (z0 + z1) / 2;
  const half = (z1 - z0) / 2;
  const [u, v] = [[x0 + half, ridge, zm], [x1 - half, ridge, zm]];
  const [a, b, c, d] = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  quad4(out, 'roof', a, b, v, u, tiles);
  quad4(out, 'roof', c, d, u, v, tiles);
  tri(out, 'roof', b, c, v, tiles);
  tri(out, 'roof', d, a, u, tiles);
}

/** White balusters under a rail, with piers at the given places. */
function balustrade(out, F, u0, u1, d0, d1, y, piers, tier, step = 0.3) {
  const top = y + 0.95;
  fbox(out, 'trim', F, u0, u1, y, y + 0.14, d0, d1, white);
  fbox(out, 'trim', F, u0 - 0.03, u1 + 0.03, top - 0.13, top, d0 - 0.03, d1 + 0.03, white, { bottom: true });
  for (const [a, b] of piers) fbox(out, 'trim', F, a, b, y, top + 0.02, d0 - 0.02, d1 + 0.02, white);
  if (tier < 2) {
    if (tier) panel(out, 'trim', F, u0, u1, y + 0.14, top - 0.13, (d0 + d1) / 2, groove);
    return;
  }
  const m = (d0 + d1) / 2;
  const n = Math.round((u1 - u0) / step);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    if (piers.some(([a, b]) => u > a - 0.06 && u < b + 0.06)) continue;
    fbox(out, 'trim', F, u - 0.055, u + 0.055, y + 0.14, top - 0.13, m - 0.055, m + 0.055, white);
  }
}

/** Frame of the side of something that stands out from F at u, seen from beyond it. */
const sideOf = (F, u, d, dir) =>
  dir < 0 ? wallFace(...[F.P(u, 0, 0), F.P(u, 0, d)].map(([x, , z]) => [x, z])) : wallFace(...[F.P(u, 0, d), F.P(u, 0, 0)].map(([x, , z]) => [x, z]));

function canalPortico(out, tier) {
  const F = canal;
  const c = L / 2;
  const [half, d] = [3.28, 2.5];
  fbox(out, 'trim', F, c - half, c + half, foot, 0.12, 0, d, white);
  // Pedestals with pairs of square pillars at both ends, and low walls back to the building.
  for (const s of [-1, 1]) {
    const at = (a, b) => [c + s * a, c + s * b].sort((p, q) => p - q);
    const [p0, p1] = at(half, half - 1.5);
    fbox(out, 'trim', F, p0, p1, 0, 0.72, d - 0.68, d, white);
    const [w0, w1] = at(half - 0.04, half - 0.42);
    fbox(out, 'trim', F, w0, w1, 0, 0.72, 0, d - 0.68, white);
    if (tier > 1) {
      const S = sideOf(F, c + s * (half - 0.04), d, s);
      const v = s < 0 ? [0.3, d - 0.9] : [0.9, d - 0.3];
      panel(out, 'shell', S, ...v, 0.2, 0.55, 0.04, shade);
    }
    for (const [a, b] of [[half - 0.08, half - 0.64], [half - 0.86, half - 1.42]]) {
      const [u0, u1] = at(a, b);
      pillar(out, F, u0, u1, d - 0.62, d - 0.06, tier);
    }
    const [e0, e1] = at(half - 0.08, half - 0.64);
    pillar(out, F, e0, e1, 0, 0.18, tier);
  }
  // Entablature with sunk blue fields under the balcony.
  fbox(out, 'trim', F, c - half - 0.12, c + half + 0.12, 3.86, 4.0, 0, d + 0.12, white, { bottom: true });
  fbox(out, 'trim', F, c - half + 0.04, c + half - 0.04, 4.0, 4.66, 0, d - 0.04, white);
  fbox(out, 'trim', F, c - half - 0.36, c + half + 0.36, 4.66, 4.86, 0, d + 0.36, white, { bottom: tier > 0 });
  if (tier) {
    for (const [a, b] of [[-2.95, -2.35], [-1.85, 1.85], [2.35, 2.95]]) panel(out, 'shell', F, c + a, c + b, 4.12, 4.5, d + 0.01, shade);
    for (const s of [-1, 1]) panel(out, 'shell', sideOf(F, c + s * (half - 0.04), d, s), 0.45, d - 0.45, 4.12, 4.5, 0.05, shade);
  }
  const y = 4.86;
  balustrade(out, F, c - half + 0.1, c + half - 0.1, d - 0.3, d - 0.08, y, [[c - half + 0.06, c - half + 0.5], [c - 1.95, c - 1.6], [c + 1.6, c + 1.95], [c + half - 0.5, c + half - 0.06]], tier);
  for (const s of [-1, 1]) balustrade(out, sideOf(F, c + s * (half - 0.08), d, s), s < 0 ? 0 : 0.3, s < 0 ? d - 0.3 : d, -0.22, 0, y, [], tier);
  // Bent wall lamps beside the balcony door.
  if (tier === 3)
    for (const s of [-1, 1]) {
      fbox(out, 'sash', F, c + s * 2.35 - 0.02, c + s * 2.35 + 0.02, 7.45, 7.5, 0, 0.42, gloom);
      fbox(out, 'sash', F, c + s * 2.35 - 0.1, c + s * 2.35 + 0.1, 7.12, 7.4, 0.3, 0.5, grille, { bottom: true });
    }
}

/** Square pillar with a base and a leafy capital, drawn as three flaring steps. */
function pillar(out, F, u0, u1, d0, d1, tier) {
  const step = (y0, y1, g) => fbox(out, 'trim', F, u0 - g, u1 + g, y0, y1, d0 ? d0 - g : 0, d1 + g, white, { bottom: g > 0 && tier > 1 });
  step(0.72, 3.36, 0);
  if (!tier) return;
  step(0.72, 0.86, 0.06);
  step(3.36, 3.5, 0.03);
  if (tier > 1) step(3.5, 3.66, 0.06);
  step(tier > 1 ? 3.66 : 3.5, 3.86, 0.1);
}

function plazaPorch(out, tier) {
  const F = plaza;
  const [a, b, d] = [8.55, 13.4, 1.4];
  const top = 4.52;
  // Front wall with the way in on the left and an open window beside it.
  const Fr = { P: (u, y, e = 0) => F.P(u, y, d + e), length: b - a };
  const own = { P: (u, y, e = 0) => Fr.P(a + u, y, e) };
  const door = [0.65, 2.75, -0.2, 3.88];
  const niche = [3.3, 4.05, 1.85, 3.88];
  if (tier < 2) {
    fbox(out, 'shell', F, a, b, foot, top, 0, d, blue);
    panel(out, 'glass', own, door[0], door[1], 0, door[3], 0.05, gloom);
    panel(out, 'glass', own, niche[0], niche[1], niche[2], niche[3], 0.05, shade);
  } else {
    const spans = [[0, door[0], foot, top], [door[1], niche[0], foot, top], [niche[1], b - a, foot, top], [door[0], door[1], door[3], top], [niche[0], niche[1], foot, niche[2]], [niche[0], niche[1], niche[3], top]];
    for (const [u0, u1, y0, y1] of spans) fbox(out, 'shell', F, a + u0, a + u1, y0, y1, d - 0.32, d, blue, { bottom: y0 > 0 });
    for (const [u0, u1] of [[a, a + 0.32], [b - 0.32, b]]) fbox(out, 'shell', F, u0, u1, foot, top, 0, d - 0.32, blue);
    fbox(out, 'trim', F, a + door[0], a + door[1], foot, -0.06, 0, d, white);
    fbox(out, 'trim', own, niche[0] - 0.12, niche[1] + 0.12, niche[2] - 0.14, niche[2], -0.1, 0.16, white, { bottom: true });
    for (const [u, h] of [[0.5, 0.42], [1.7, 0.42], [3.65, 0.5]]) hood(out, own, u + (h > 0.45 ? 0 : 0.2), h + 0.1, 4.12, tier, false);
  }
  for (const [u0, u1] of tier < 2 ? [[0, b - a]] : [[0, door[0]], [door[1], b - a]]) fbox(out, 'trim', own, u0, u1, foot, 0.42, 0, 0.08, white);
  if (tier > 1) for (const [s, u] of [[-1, a], [1, b]]) fbox(out, 'trim', sideOf(F, u, d, s), 0, d, foot, 0.42, 0, 0.08, white);
  fbox(out, 'trim', F, a - 0.4, b + 0.25, 4.62, 4.8, 0, d + 0.35, white, { bottom: true });
  fbox(out, 'shell', F, a, b, top, 4.62, 0, d, blue);
  if (tier === 3) for (let i = 0; i < 11; i++) fbox(out, 'trim', own, 0.1 + i * 0.45, 0.24 + i * 0.45, 4.5, 4.62, 0, 0.2, white, { bottom: true });
  balustrade(out, F, a, b, d - 0.22, d, 4.8, [[a, a + 0.52], [a + 1.45, a + 1.9], [b - 1.9, b - 1.45], [b - 0.52, b]], tier, 0.2);
  for (const s of [-1, 1]) balustrade(out, sideOf(F, s < 0 ? a : b, d, s), s < 0 ? 0 : 0.24, s < 0 ? d - 0.24 : d, -0.22, 0, 4.8, [], tier);
}

/** Small balcony over the door of a short side. */
function sideBalcony(out, F, tier) {
  const c = W / 2;
  const [h, d] = [1.68, 0.95];
  fbox(out, 'trim', F, c - h - 0.1, c + h + 0.1, 4.62, 4.82, 0, d + 0.1, white, { bottom: true });
  if (tier > 1) {
    fbox(out, 'trim', F, c - 0.95, c + 0.95, 4.2, 4.4, 0, 0.3, white, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'trim', F, c + s * 1.3 - 0.13, c + s * 1.3 + 0.13, 4.3, 4.62, 0, 0.7, white, { bottom: true });
  }
  balustrade(out, F, c - h, c + h, d - 0.22, d, 4.82, [[c - h, c - h + 0.3], [c + h - 0.3, c + h]], tier, 0.26);
  for (const s of [-1, 1]) balustrade(out, sideOf(F, c + s * h, d, s), s < 0 ? 0 : 0.24, s < 0 ? d - 0.24 : d, -0.22, 0, 4.82, [], tier);
}

function walls(out, tier) {
  const depth = 0.26;
  const bay = (u, half) => [[u - half, u + half, ...LOW], [u - half, u + half, ...HIGH, pane]];
  const long = [[2.65, 0.62], [6.81, 0.64], [L - 6.81, 0.64], [L - 2.65, 0.62]];
  const short = [[2.86, 0.6], [W - 2.86, 0.6]];
  for (const F of [canal, north, plaza, south]) {
    const across = F.length > 20;
    const c = F.length / 2;
    const bays = across ? long : short;
    // Middle bay: door, balcony door and the narrow lights beside them.
    const middle =
      F === canal
        ? [[c - 0.65, c + 0.65, 0.12, 3.1], [c - 0.6, c + 0.6, 4.86, 8.02], [c - 1.75, c - 1.35, 0.9, 3.1], [c + 1.35, c + 1.75, 0.9, 3.1], [c - 1.75, c - 1.4, 5.3, 7.95], [c + 1.4, c + 1.75, 5.3, 7.95]]
        : F === plaza
          ? [[9.85, 11.2, -0.06, 3.0], [10.5, 11.4, 4.8, 8.02], [9.15, 9.9, 6.6, 8.0], [12, 12.75, 6.6, 8.0]]
          : [[c - 0.54, c + 0.54, 0.1, 3.1], [c - 0.54, c + 0.54, 4.82, 8.05]];
    if (tier > 1) wall(out, F, F.length, foot, ARCH, [...bays.flatMap(([u, h]) => bay(u, h)), ...middle], depth);
    else {
      panel(out, 'shell', F, 0, F.length, foot, ARCH, 0, blue);
      for (const [a, b, y0, y1] of middle) if (b - a > 0.6 || tier) panel(out, 'glass', F, a, b, Math.max(y0, 0.12), y1, 0.05, gloom);
    }
    for (const [u, h] of bays) windows(out, F, u, h, tier);
    if (tier > 1) {
      for (const [a, b, y0, y1] of middle) bars(out, F, a, b, y0, y1, b - a > 0.8 ? 5 : 3, y1 - y0 > 2 ? 6 : 3, -0.12, 0.035, grille);
      if (across) for (const [a, b, y0] of middle.filter((m) => m[2] > 5)) fbox(out, 'trim', F, a - 0.12, b + 0.12, y0 - 0.14, y0, 0, 0.16, white, { bottom: true });
      if (F === plaza) for (const [a, b] of [[9.02, 10.03], [10.4, 11.5], [11.88, 12.87]]) hood(out, F, (a + b) / 2, (b - a) / 2, 8.2, tier, false);
      if (!across) hood(out, F, c, 0.95, 8.2, tier, false);
      lattice(out, F, F === plaza ? 10.52 : c, 0.55, tier);
    }
    if (tier) {
      for (const [a, b] of across ? [[4.45, 5.11], [L - 5.11, L - 4.45]] : [[5.25, 5.95], [W - 5.95, W - 5.25]]) pilaster(out, F, a, b, tier);
      if (F === canal) for (const u of [7.45, L - 8.0]) pilaster(out, F, u, u + 0.55, tier);
    }
  }
  if (tier) {
    for (const [F, G] of [[canal, north], [north, plaza], [plaza, south], [south, canal]]) corner(out, F, G, tier);
    belt(out, BAND - 0.2, BAND, 0.18);
  }
  belt(out, foot, PLINTH, 0.05);
  belt(out, ARCH, ARCH + 0.3, 0.12);
  belt(out, ARCH + 0.3, CORNICE - 0.12, 0.3);
  belt(out, CORNICE - 0.12, CORNICE, 0.51);
}

function build(out, tier) {
  walls(out, tier);
  parapet(out, tier);
  hipRoof(out);
  canalPortico(out, tier);
  plazaPorch(out, tier);
  for (const F of [north, south]) sideBalcony(out, F, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { grade, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade, maxTriangles: 16000 });
