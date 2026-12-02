import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.69 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const limestone = rgb('c3b8a4');
const pilaster = rgb('bcb19e');
const granitic = rgb('888781');
const redBrick = rgb('9e6957');
const zinc = rgb('807d72');
const painted = rgb('666961');
const glazing = rgb('637675');
const dark = rgb('575b57');
const { grade, floor, outline, memorial, hallBase, hallRoof, tallRoof } = site;
const Y = (h) => grade + h;

function capParts(mesh, parts, surface, base, top, tint) {
  for (const [outer, ...holes] of parts)
    extrude(mesh, surface, outer, Y(base), Y(top), tint, {
      holes,
      topSlot: 'roof',
      topColor: zinc,
    });
}

function glassPanel(out, F, l, r, lo, hi, depth, tint = glazing) {
  quad4(
    out,
    'glass',
    F.P(l, Y(lo), depth),
    F.P(r, Y(lo), depth),
    F.P(r, Y(hi), depth),
    F.P(l, Y(hi), depth),
    tint,
  );
}

function grille(out, F, l, r, lo, hi, depth, columns, rows, style, tint) {
  glassPanel(out, F, l, r, lo, hi, depth - 0.065, dark);
  const w = style === 'masonry' ? 0.18 : 0.055;
  for (let k = 1; k < columns; k++) {
    const u = l + ((r - l) * k) / columns;
    fbox(out, style, F, u - w, u + w, Y(lo), Y(hi), depth - 0.1, depth + 0.11, tint);
  }
  for (let k = 1; k < rows; k++) {
    const h = lo + ((hi - lo) * k) / rows;
    fbox(out, style, F, l, r, Y(h - w), Y(h + w), depth - 0.1, depth + 0.11, tint);
  }
}

function hall(out, mesh, level) {
  extrude(mesh, 'base', memorial, floor, Y(hallBase + 0.72), granitic);
  extrude(mesh, 'masonry', memorial, Y(hallBase + 0.71), Y(hallRoof), limestone, {
    topSlot: 'roof',
    topColor: zinc,
  });
  const center = memorial.reduce((a, p) => a.map((q, i) => q + p[i] / 6), [0, 0]);
  const inset = (f) => memorial.map((p) => p.map((x, i) => center[i] + (x - center[i]) * f));
  for (const [lo, hi, scale] of [
    [15.44, 15.8, 1.014],
    [16.25, 16.56, 1.021],
    [17.01, 17.58, 1.036],
  ])
    extrude(mesh, 'trim', inset(scale), Y(lo), Y(hi), pilaster, { bottom: true });
  extrude(mesh, 'frame', inset(0.44), Y(hallRoof - 0.08), Y(hallRoof + 0.39), painted);
  extrude(mesh, 'glass', inset(0.415), Y(hallRoof + 0.38), Y(hallRoof + 0.66), glazing);
  if (level < 1) return;
  const ring = outwardRing(memorial);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    const c = F.length / 2;
    const depth = 0.045;
    for (const [w, y, h] of [
      [3.7, 2.18, 3.57],
      [2.61, 7.96, 2.58],
    ]) {
      fbox(out, 'trim', F, c - w * 0.58, c + w * 0.58, Y(y), Y(y + h), -0.03, depth, pilaster);
      fbox(
        out,
        'masonry',
        F,
        c - w / 2,
        c + w / 2,
        Y(y + 0.14),
        Y(y + h - 0.15),
        depth - 0.01,
        depth + 0.135,
        limestone,
      );
    }
    if (level >= 2) {
      for (const u of [0.23, F.length - 0.24])
        glassPanel(out, F, u - 0.065, u + 0.065, 1.38, 15.27, 0.06, dark);
    }
  }
}

function westEntrance(out, level) {
  const F = wallFace(outline[19], outline[18]);
  const w = F.length;
  const slab = (slot, l, r, h, top, d, tint) =>
    fbox(out, slot, F, l, r, Y(h), Y(top), -0.09, d, tint);
  // Openings sit behind the projecting portal piers and lintel.
  slab('masonry', 3.18, w, 3.62, 10.07, 0.69, limestone);
  slab('trim', 3.16, w + 0.03, 3.66, 4.26, 0.77, pilaster);
  slab('trim', 3.16, w + 0.03, 9.64, 10.19, 0.74, pilaster);
  for (const u of [3.36, 11.04, w - 0.82])
    slab('masonry', u - 0.37, u + 0.44, -0.42, 3.67, 0.68, limestone);
  for (const [l, r] of [
    [3.81, 10.66],
    [11.54, w - 1.24],
  ])
    grille(
      out,
      F,
      l,
      r,
      -0.34,
      3.64,
      0.085,
      level > 1 ? 7 : 3,
      level > 1 ? 4 : 2,
      'frame',
      painted,
    );
  grille(out, F, w * 0.52, w * 0.7, 5.06, 8.19, 0.765, 4, 4, 'frame', painted);

  const l = 5.94;
  const r = w + 0.16;
  const slope = (u, y, d) => F.P(u, Y(y), d);
  quad4(
    out,
    'glass',
    slope(l, 14.76, 0.52),
    slope(r, 14.76, 0.52),
    slope(r, 18.41, -2.32),
    slope(l, 18.41, -2.32),
    glazing,
  );
  const panes = [0, 6, 9, 12][level];
  for (let i = 0; i <= panes; i++) {
    const u = l + ((r - l) * i) / panes;
    beam(out, 'frame', slope(u, 14.77, 0.55), slope(u, 18.44, -2.3), 0.13, 0.14, painted);
  }
  const G = wallFace(
    [F.P(l, 0, -1.51)[0], F.P(l, 0, -1.51)[2]],
    [F.P(r, 0, -1.51)[0], F.P(r, 0, -1.51)[2]],
  );
  fbox(out, 'frame', G, 0, G.length, Y(18.38), Y(22.43), -4.8, -0.12, painted);
  glassPanel(out, G, 0.02, G.length - 0.02, 18.89, 21.96, -0.08, glazing);
  for (let i = 0; i < panes; i++) {
    const a = (G.length * i) / panes;
    const b = (G.length * (i + 1)) / panes;
    const v = (u, y) => G.P(u, Y(y), -0.048);
    beam(out, 'frame', v(a, 18.86), v(a, 22.0), 0.14, 0.17, painted);
    if (level >= 2) {
      beam(out, 'frame', v(a, 18.86), v(b, 22.0), 0.068, 0.062, painted);
      beam(out, 'frame', v(a, 22.0), v(b, 18.86), 0.068, 0.062, painted);
    }
  }
  for (let i = 0; i < 4; i++)
    fbox(out, 'base', F, 1.52, w, Y(-1.05), Y(-0.3 - i * 0.185), 0.03, 1.05 + i * 0.47, granitic);
}

function eastFront(out, level) {
  const eastArc = outline.slice(24).concat(outline.slice(0, 5));
  for (const [i, a] of eastArc.slice(0, -1).entries()) {
    const F = wallFace(eastArc[i + 1], a);
    const w = F.length;
    fbox(out, 'trim', F, -0.018, w + 0.018, Y(15.43), Y(16.21), -0.14, 0.175, pilaster);
    fbox(out, 'trim', F, -0.018, w + 0.018, Y(6.32), Y(6.85), -0.11, 0.135, limestone);
    if (level === 0) continue;
    const start = w * 0.16;
    const end = w * 0.84;
    const stoneCells = [0, 2, 4, 5][level];
    grille(out, F, start, end, 8.99, 12.29, 0.145, stoneCells, stoneCells, 'masonry', limestone);
    grille(
      out,
      F,
      start,
      end,
      0.21,
      5.98,
      0.101,
      level === 1 ? 2 : 5,
      level === 1 ? 2 : 4,
      'frame',
      painted,
    );
  }
}

function brickRanges(out, level) {
  for (const [a, b] of [
    [19, 20],
    [7, 8],
  ]) {
    const F = wallFace(outline[b], outline[a]);
    for (const h of [3.8, 12.36])
      fbox(out, 'trim', F, 0, F.length * 0.86, Y(h), Y(h + 0.29), -0.09, 0.093, pilaster);
    if (level < 2) continue;
    const count = Math.floor(F.length / 6.4);
    for (let i = 0; i < count; i++) {
      const u = (F.length * (i + 0.72)) / (count + 0.5);
      for (const h of [5.16, 9.51, 14.12])
        grille(out, F, u - 0.67, u + 0.67, h, h + 2.21, 0.106, 2, 2, 'frame', painted);
    }
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  capParts(mesh, site.body, 'brick', floor, 14.8, redBrick);
  capParts(mesh, site.north, 'brick', 14.8, 22.65, redBrick);
  capParts(mesh, site.south, 'brick', 14.8, 19.25, redBrick);
  capParts(mesh, site.east, 'masonry', floor, 22.67, limestone);
  capParts(mesh, site.annex, 'base', floor, 3.34, granitic);
  capParts(mesh, site.roundEast, 'masonry', floor, 18.73, limestone);
  abox(out, 'brick', [-46.02, Y(14.8), -24.99], [-35.76, Y(tallRoof - 1.95), -18.81], redBrick);
  abox(
    out,
    'glass',
    [-46.04, Y(tallRoof - 1.96), -25.01],
    [-35.73, Y(tallRoof - 0.27), -18.78],
    glazing,
  );
  abox(out, 'roof', [-46.16, Y(tallRoof - 0.29), -25.12], [-35.61, Y(tallRoof), -18.68], zinc);
  hall(out, mesh, level);
  eastFront(out, level);
  brickRanges(out, level);
  if (level >= 1) westEntrance(out, level);
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
