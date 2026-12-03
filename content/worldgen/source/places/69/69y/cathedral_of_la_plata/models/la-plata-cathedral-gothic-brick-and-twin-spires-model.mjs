import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'brick', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.73 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const C = {
  brick: rgb('895947'),
  trim: rgb('ac7960'),
  roof: rgb('7d8f79'),
  glass: rgb('516169'),
  foot: rgb('ab9980'),
  gable: rgb('a96950'),
};
const g = site.grade;
const pt = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
function scaleRing(r, c, s) {
  return r.map((p) => p.map((x, i) => c[i] + (x - c[i]) * s));
}

function pointedRoof(out, part, eave, detail) {
  const cap = outwardRing(part.ring);
  const ring = detail || cap.length < 12 ? cap : cap.filter((_, i) => i % 2 === 0);
  const peak = pt(part.center, g + part.top);
  const shoulder = scaleRing(ring, part.center, 0.59),
    y = eave + (g + part.top - eave) * 0.46;
  for (const [i, p] of ring.entries()) {
    const j = (i + 1) % ring.length,
      q = ring[j];
    const a = pt(p, eave),
      b = pt(q, eave),
      c = pt(shoulder[j], y),
      d = pt(shoulder[i], y);
    tri(out, 'trim', a, b, c, C.trim);
    tri(out, 'trim', a, c, d, C.brick);
    tri(out, 'trim', d, c, peak, C.brick);
  }
  if (part.tower && detail) {
    for (const [i, p] of scaleRing(ring, part.center, 1.011).entries()) {
      if (i % Math.max(2, Math.floor(ring.length / 4))) continue;
      spire(out, 'trim', p, 0.55, detail > 1 ? 7 : 4, eave - 0.55, 8.42, C.gable);
    }
  }
}
function gable(out, part, eave) {
  const end = ([x, z]) => {
    const u = (x - part.origin[0]) * part.cross[0] + (z - part.origin[1]) * part.cross[1];
    return eave + part.rise * Math.max(0, 1 - Math.abs(u - part.mid) / part.half);
  };
  for (const [cap, ...holes] of part.caps)
    if (!out.addCap('roof', 'metric:uv', cap, holes, end, [0, 1, 0], (p) => p, C.roof))
      throw new Error('Cathedral gable cap could not be triangulated');
  const ring = outwardRing(part.ring);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      a = pt(p, eave),
      b = pt(q, eave),
      c = pt(q, end(q)),
      d = pt(p, end(p));
    tri(out, 'brick', a, b, c, C.brick);
    tri(out, 'brick', a, c, d, C.brick);
  }
}
function bays(out, ring, base, eave, detail) {
  const r = outwardRing(ring);
  for (const [i, p] of r.entries()) {
    const F = wallFace(p, r[(i + 1) % r.length]);
    if (F.length < [6.61, 6.61, 5.28, 3.45][detail] || eave - base < 5.88) continue;
    const n = Math.max(1, Math.round(F.length / (detail > 1 ? 6.9 : 11.6)));
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n;
      opening(
        out,
        F,
        u,
        base + 1.02,
        Math.min(2.16, F.length * 0.48),
        (eave - base - 1.65) * 0.68,
        {
          head: 'pointed',
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: detail > 1 ? 0.115 : 0,
          frameDepth: 0.15,
          sill: false,
        },
      );
      if (detail > 1 && j === 0)
        fbox(
          out,
          'trim',
          F,
          Math.max(0, u - 1.7),
          Math.max(0.16, u - 1.49),
          base,
          eave + 0.22,
          -0.025,
          0.21,
          C.trim,
        );
    }
  }
}
function roseAndDoors(out, detail) {
  const F = facade(
    site.front,
    site.axis.map((x) => -x * site.back),
  );
  const from = 6.25,
    to = 10.2;
  const facadeOffset = site.outline.reduce((d, p) => {
    const v = p.reduce((sum, x, i) => sum + (x - site.front[i]) * F.normal[i], 0);
    const u = p.reduce((sum, x, i) => sum + (x - site.front[i]) * F.along[i], 0);
    return Math.abs(u) < 8.15 ? Math.max(d, v) : d;
  }, 1.6);
  const mid = F.P(0, 0, facadeOffset + 0.07),
    deck = facade([mid[0], mid[2]], F.along);
  fbox(out, 'brick', deck, -8.11, 8.11, g + 1.1, g + 39.85, -1.07, 0.11, C.brick);
  for (const [a, b] of [
    [-8.1, 0],
    [0, 8.1],
  ])
    tri(
      out,
      'brick',
      deck.P(a, g + 39.83, 0.11),
      deck.P(b, g + 39.83, 0.11),
      deck.P(0, g + 48.12, 0.11),
      C.brick,
    );
  const n = detail ? 24 : 12;
  const wheel = (r, offset) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i * 2 * Math.PI) / n;
      return deck.P(r * Math.cos(t), g + 29.31 + r * Math.sin(t), offset);
    });
  const large = wheel(5.7, 0.158),
    small = wheel(5.28, 0.163);
  fan(out, 'glass', wheel(5.44, 0.152), C.glass);
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    quad4(out, 'trim', large[j], large[k], small[k], small[j], C.trim);
    if (detail && j % 2 === 0) {
      const near = wheel(1.37, 0.167),
        core = wheel(1.09, 0.17);
      tri(out, 'trim', near[j], small[j], small[k], C.trim);
      tri(out, 'trim', near[j], small[k], core[k], C.trim);
    }
  }
  for (const [u, width, h] of [
    [-5.12, 2.34, from],
    [0, 3.96, to],
    [5.12, 2.34, from],
  ])
    opening(out, deck, u, g + 1.3, width, h, {
      head: 'pointed',
      d: 0.139,
      glassSlot: 'glass',
      glass: C.glass,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: detail ? 0.35 : 0,
      frameDepth: 0.25,
      sill: false,
    });
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const outline = detail ? site.outline : site.outline.filter((_, i) => i % 3 === 0);
  extrude(out, 'brick', outline, site.foundation, g + 19.96, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const main = new Set([
    1450098096, 1450098097, 1450098098, 1450098099, 1450098101, 1450098102, 1450098107, 1450098108,
    1450098139, 1450098140,
  ]);
  for (const p of site.parts) {
    if (!detail && !main.has(p.id)) continue;
    const high = g + p.top;
    const pointed = p.tower || p.id === 1450098139 || p.id === 1450098140;
    const eave = high - (p.rise || (pointed ? 7.6 : 0));
    const base = g + (p.id === 1450098139 ? 58.9 : 19.8);
    const body = detail || p.ring.length < 12 ? p.ring : p.ring.filter((_, i) => i % 2 === 0);
    extrude(out, 'brick', body, base, eave, C.brick, {
      top: !pointed && !p.pitched,
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (pointed) pointedRoof(out, p, eave, detail);
    else if (p.pitched) gable(out, p, eave);
    if (detail > 0) bays(out, p.ring, base, eave, detail);
    if (p.tower && detail) {
      const radius = Math.min(
        ...p.ring.map((q) => Math.hypot(q[0] - p.center[0], q[1] - p.center[1])),
      );
      lathe(
        out,
        'trim',
        p.center,
        [
          [eave - 0.24, radius * 1.07, radius * 1.07],
          [eave + 0.4, radius * 1.04, radius * 1.04],
        ],
        8,
        C.trim,
        { capTop: false },
      );
    }
  }
  if (detail) roseAndDoors(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
