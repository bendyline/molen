import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.91 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.61 },
};

const concrete = rgb('c4b69b');
const warm = rgb('b8a78d');
const apron = rgb('b4ad9b');
const metal = rgb('877e6b');
const glass = rgb('6a6d66');
const lite = rgb('8a8777');
const { grade, foundation, center, crown, podium, wings, topWings } = site;
const Y = (h) => grade + h;

function ring(c, r, steps) {
  return Array.from({ length: steps }, (_, i) => {
    const a = (-i * Math.PI * 2) / steps;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
}

function deck(mesh, p, lo, hi, tint = concrete, surface = 'concrete') {
  extrude(mesh, surface, p, Y(lo), Y(hi), tint, { topSlot: 'roof', topColor: metal });
}

function pane(out, F, lo, hi, left, right, d, tint, slot = 'glass') {
  quad4(
    out,
    slot,
    F.P(left, Y(lo), d),
    F.P(right, Y(lo), d),
    F.P(right, Y(hi), d),
    F.P(left, Y(hi), d),
    tint,
  );
}

function clerestory(out, F, lo, hi, profile, level) {
  const w = F.length;
  const pitch = profile === 0 ? 2.05 : 2.5;
  const count = level < 2 ? 1 : Math.max(1, Math.round(w / (level === 2 ? pitch * 1.26 : pitch)));
  for (let j = 0; j < count; j++) {
    const start = (w * j) / count,
      end = (w * (j + 1)) / count;
    const margin = Math.min(0.34, (end - start) * 0.12);
    pane(out, F, lo, hi, start + margin, end - margin, 0.047, j % 3 === 0 ? glass : lite);
    if (level === 3)
      fbox(
        out,
        'trim',
        F,
        start + 0.014,
        start + margin * 0.86,
        Y(lo - 0.17),
        Y(hi + 0.19),
        -0.042,
        0.18,
        concrete,
      );
    else if (level === 2)
      pane(
        out,
        F,
        lo - 0.17,
        hi + 0.19,
        start + 0.014,
        start + margin * 0.86,
        0.087,
        concrete,
        'trim',
      );
    if (level >= 2) {
      const c = (start + end) / 2;
      pane(out, F, lo, hi, c - 0.043, c + 0.043, 0.079, metal, 'steel');
      if (level === 3) {
        const h = (lo + hi) * 0.5;
        pane(out, F, h - 0.032, h + 0.032, start + margin, end - margin, 0.082, metal, 'steel');
      }
    }
  }
}

function drum(out, mesh, c, r, lo, hi, level, { isCrown = false, windows = true } = {}) {
  const sides = (isCrown ? [12, 24, 36, 48] : [8, 16, 24, 30])[level];
  const body = ring(c, r, sides);
  const lip = isCrown ? 0.39 : 0.29;
  if (level === 0) deck(mesh, body, lo, hi);
  else {
    deck(mesh, body, lo, hi - 0.33);
    deck(mesh, ring(c, r + lip, sides), hi - 0.38, hi, warm, 'trim');
  }
  if (!windows) return;
  const h = hi - lo;
  for (const [i, a] of body.entries()) {
    const b = body[(i + 1) % body.length];
    const F = wallFace(a, b);
    clerestory(out, F, lo + h * 0.37, hi - h * 0.19, isCrown ? 0 : 1, level);
    if (level === 3 && h > 4)
      fbox(
        out,
        'trim',
        F,
        0.013,
        F.length - 0.013,
        Y(lo + h * 0.26),
        Y(lo + h * 0.28 + 0.13),
        -0.041,
        0.12,
        warm,
      );
  }
}

function portico(out, level) {
  const F = wallFace(...site.entryFront),
    w = F.length;
  const roof = (l, r, lo, hi, a, b) => fbox(out, 'trim', F, l, r, Y(lo), Y(hi), a, b, concrete);
  roof(-0.33, w + 0.33, 7.39, 8.23, -2.78, 1.15);
  roof(-0.18, w + 0.18, 0.15, 0.54, -1.94, 1.36);
  const c = level === 0 ? 5 : 7;
  for (let i = 0; i < c; i++) {
    const x = (w * i) / (c - 1);
    fbox(out, 'concrete', F, x - 0.43, x + 0.43, Y(0.49), Y(7.49), 0.16, 0.96, concrete);
  }
  const row = level === 0 ? 3 : 6;
  for (let i = 0; i < row; i++) {
    const x = ((i + 0.52) * w) / row,
      r = (w / row) * 0.36;
    pane(out, F, 0.76, 4.84, x - r, x + r, -0.07, glass);
  }
  if (level >= 1)
    for (let j = 0; j < 3; j++)
      roof(-0.18, w + 0.18, -0.49, 0.3 - j * 0.135, 1.27, 1.58 + j * 0.17);
}

function baseWindows(out, p, level) {
  if (level === 0) return;
  const ring = outwardRing(p);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    if (F.length < 2.3) continue;
    clerestory(out, F, 1.05, 4.27, 1, level);
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  const p = level === 0 ? podium.filter((_, i) => i % 3 === 0) : podium;
  extrude(mesh, 'base', p, foundation, Y(0.77), apron);
  deck(mesh, p, 0.76, 5.51);
  baseWindows(out, p, level);
  for (const wing of wings) drum(out, mesh, wing.center, wing.radius, 5.48, 15.4, level);
  for (const wing of topWings) drum(out, mesh, wing.center, wing.radius, 15.36, 19.5, level);
  for (const [i, stage] of crown.entries()) {
    const lo = i === 0 ? 15.32 : crown[i - 1].top - 0.027;
    drum(out, mesh, center, stage.radius, lo, stage.top, level, { isCrown: true, windows: i < 5 });
  }
  if (level >= 2) {
    const rim = ring(center, crown.at(-1).radius - 0.13, level === 2 ? 18 : 30);
    for (const [i, a] of rim.entries()) {
      const F = wallFace(a, rim[(i + 1) % rim.length]);
      fbox(out, 'steel', F, 0.03, F.length - 0.03, Y(41.43), Y(41.84), 0.12, 0.185, metal);
    }
  }
  portico(out, level);
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
