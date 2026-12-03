import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  court: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  rock: rgb('9c9175'),
  stone: rgb('aa9f89'),
  rubble: rgb('a89a7d'),
  court: rgb('aa9f86'),
  trim: rgb('beb29a'),
  dark: rgb('6c6252'),
  wood: rgb('725f4b'),
};
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const keyed = (out, slot, F, [a, b, c, d], g, h, c0, options) =>
  fbox(out, slot, F, a, b, g, h, c, d, c0, options);
const bridgeFrame = facade(site.origin, site.axis);
const upperGate = site.bridge.path[0];

function wallBand(out, outer, inner, base, top, slot, color) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const xyz = ([x, z], y) => [x, y, z];
    quad4(
      out,
      slot,
      xyz(outer[i], base),
      xyz(outer[j], base),
      xyz(inner[j], top),
      xyz(inner[i], top),
      color,
    );
  }
}

function terrace(out, zone, level) {
  const { outline, top, base } = zone;
  const paper = outwardRing(outline);
  const center = paper.reduce((s, p) => s.map((v, i) => v + p[i] / paper.length), [0, 0]);
  const shrink = (r, t) => r.map((p) => p.map((v, i) => mix(v, center[i], t)));
  const knee = shrink(paper, 0.031),
    eave = shrink(paper, 0.077);
  const spring = Math.max(top - 8.4, base + 0.25);
  wallBand(out, paper, knee, base, spring, 'rock', C.rock);
  wallBand(out, knee, eave, spring, top, 'stone', C.stone);
  withFootprintCaps(out).addCap(
    'court',
    'palette:#ffffff',
    eave,
    [],
    () => top,
    [0, 1, 0],
    () => [0, 0],
    C.court,
  );
  for (let i = 0; i < eave.length; i++) {
    // Edges introduced by splitting the native outline are open between the successive terraces.
    const a = eave[i],
      b = eave[(i + 1) % eave.length];
    const A = paper[i],
      B = paper[(i + 1) % paper.length];
    if (Math.abs(A[0] - B[0]) < 0.001 && [7, 17.2, 28.5].some((x) => Math.abs(x - A[0]) < 0.002))
      continue;
    const f = wallFace(a, b);
    if (f.length < 0.13) continue;
    const spans = [[0, f.length]];
    const road =
      f.origin[0] >= 38 &&
      b[0] >= 38 &&
      Math.min(a[1], b[1]) < upperGate[1] + 2.42 &&
      Math.max(a[1], b[1]) > upperGate[1] - 2.42;
    if (road) {
      const u = (upperGate[0] - a[0]) * f.along[0] + (upperGate[1] - a[1]) * f.along[1];
      spans.splice(0, 1, [0, Math.min(f.length, u - 2.35)], [Math.max(0, u + 2.35), f.length]);
    }
    for (const [p, q] of spans) {
      if (q - p < 0.08) continue;
      fbox(out, 'stone', f, p, q, top - 0.02, top + 0.69, -0.44, 0.02, C.stone);
      if (level >= 1) {
        const n = Math.max(1, Math.floor((q - p) / 4.35));
        const w = (q - p) / n;
        for (let k = 0; k < n; k++) {
          const u = p + k * w,
            U = u + w * 0.72;
          fbox(out, 'stone', f, u, U, top + 0.67, top + 1.25, -0.44, 0.022, C.stone);
          if (level >= 2) fbox(out, 'trim', f, u, U, top + 1.23, top + 1.315, -0.47, 0.051, C.trim);
        }
      }
    }
  }
}

function shoreWall(out, part, level) {
  const points = outwardRing(part.outline);
  const heights = new Map(part.outline.map((p, i) => [p.join(','), part.heights[i]]));
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const W = wallFace(a, b);
    const h = heights.get(a.join(',')),
      H = heights.get(b.join(','));
    const lows = [h - 1.72, H - 1.72].map((y) => Math.max(y, part.base));
    quad4(
      out,
      'stone',
      W.P(0, lows[0], 0),
      W.P(W.length, lows[1], 0),
      W.P(W.length, H, 0),
      W.P(0, h, 0),
      C.rubble,
    );
    if (level === 0) continue;
    quad4(
      out,
      'trim',
      W.P(0, h, 0.045),
      W.P(W.length, H, 0.045),
      W.P(W.length, H, -0.48),
      W.P(0, h, -0.48),
      C.trim,
    );
    if (level >= 1)
      quad4(
        out,
        'rubble',
        W.P(W.length, H, -0.47),
        W.P(W.length, lows[1], -0.47),
        W.P(0, lows[0], -0.47),
        W.P(0, h, -0.47),
        C.rubble,
      );
  }
}

function garita(out, center, g, r, level) {
  const segments = [6, 9, 14, 20][level],
    top = g + 2.51;
  lathe(
    out,
    'stone',
    center,
    [
      [g - 0.35, r * 0.87, r * 0.87],
      [g + 0.29, r, r],
      [top - 0.13, r, r],
      [top, r * 1.09, r * 1.09],
    ].filter((_, i) => level > 0 || i !== 1),
    segments,
    C.stone,
  );
  const scale = r * 1.12;
  const roof = [
    [0, 1],
    [0.18, 0.98],
    [0.45, 0.86],
    [0.7, 0.63],
    [0.89, 0.39],
    [1, 0.16],
  ];
  lathe(
    out,
    'trim',
    center,
    roof
      .filter(
        (_, i) =>
          level >= 2 || (level === 1 && i % 2 === 0) || i === 0 || i === 2 || i === roof.length - 1,
      )
      .map(([y, t]) => [top + y * 1.18 * scale, scale * t, scale * t]),
    segments,
    C.trim,
  );
  const F = facade(center, [1, 0]);
  keyed(out, 'trim', F, [-0.09, 0.09, -0.09, 0.09], top + 1.17 * scale, top + 1.47 * scale, C.trim);
  if (level >= 1)
    for (const [a, b, d] of [
      [0.1, 0.24, r + 0.013],
      [-0.23, -0.06, -r - 0.014],
    ]) {
      fbox(out, 'wood', F, a, b, g + 1.07, g + 1.79, d - 0.015, d + 0.015, C.dark);
    }
}

function enclosedRange(out, A, B, width, base, top, level) {
  const F = wallFace(A, B);
  keyed(out, 'rubble', F, [0, F.length, -width, 0], base, top, C.rubble);
  keyed(
    out,
    'trim',
    F,
    [-0.12, F.length + 0.12, -width - 0.11, 0.1],
    top - 0.08,
    top + 0.19,
    C.trim,
  );
  if (level === 0) return;
  const n = Math.max(1, Math.floor(F.length / 4.1));
  for (let i = 0; i < n; i++) {
    const u = (F.length * (i + 0.5)) / n;
    opening(out, F, u, base + 0.15, 1.44, 2.54, {
      head: 'round',
      glassSlot: 'wood',
      frameSlot: 'trim',
      glass: C.dark,
      frame: C.trim,
      frameWidth: 0.12,
      frameDepth: 0.055,
      sill: false,
      mullions: 0,
      transoms: 0,
    });
  }
}

function steps(out, A, B, start, end, width, level) {
  const F = wallFace(A, B);
  const count = Math.max(3, Math.ceil((end - start) / (level >= 2 ? 0.23 : 0.63)));
  for (let i = 0; i < count; i++) {
    const t = i / count;
    fbox(
      out,
      'court',
      F,
      t * F.length,
      F.length,
      mix(start, end, t) - 0.25,
      mix(start, end, (i + 1) / count),
      -width * 0.5,
      width * 0.5,
      C.court,
    );
  }
  fbox(
    out,
    'court',
    F,
    F.length,
    F.length + 1.48,
    start - 0.17,
    end,
    -width * 0.57,
    width * 0.57,
    C.court,
  );
  if (level >= 1)
    for (const d of [-1, 1]) {
      const span = width * d * 0.5;
      const bars = level >= 2 ? 5 : 3;
      for (let i = 0; i <= bars; i++) {
        const t = i / bars,
          u = t * F.length,
          y = mix(start, end, t);
        fbox(
          out,
          'wood',
          F,
          u - 0.049,
          u + 0.049,
          y - 0.12,
          y + 0.78,
          span - 0.047,
          span + 0.047,
          C.wood,
        );
      }
      beam(
        out,
        'wood',
        F.P(0, start + 0.75, width * d * 0.5),
        F.P(F.length, end + 0.75, width * d * 0.5),
        0.083,
        0.085,
        C.wood,
      );
    }
}

function bridge(out, level) {
  const B = site.bridge,
    F = bridgeFrame,
    length = B.length,
    w = B.width * 0.5;
  const Y = (u) => mix(...B.deckHeights, u / length);
  const rail = (d, u, y) => F.P(u, Y(u) + y, d);
  const board = (a, b, y) => [rail(-w, a, y), rail(w, a, y), rail(w, b, y), rail(-w, b, y)];
  quad4(out, 'wood', ...board(0, length, 0), C.wood);
  for (const s of [-1, 1]) {
    const d = s * w;
    const [a, b] = s === 1 ? [0, length] : [length, 0];
    quad4(out, 'wood', rail(d, a, -0.24), rail(d, b, -0.24), rail(d, b, 0), rail(d, a, 0), C.wood);
    if (level >= 1) {
      beam(out, 'wood', rail(d, 0, 0.91), rail(d, length, 0.91), 0.1, 0.14, C.wood);
      beam(out, 'wood', rail(d, 0, 0.51), rail(d, length, 0.51), 0.07, 0.074, C.wood);
      const n = level >= 2 ? 13 : 6;
      for (let i = 0; i <= n; i++) {
        const u = (length * i) / n,
          y = Y(u);
        fbox(out, 'wood', F, u - 0.055, u + 0.055, y, y + 0.95, d - 0.056, d + 0.056, C.wood);
      }
    }
    if (level >= 2) {
      beam(out, 'wood', rail(d, 0, -3.6), rail(d, length * 0.44, -0.27), 0.16, 0.21, C.dark);
      beam(out, 'wood', rail(d, length, -4.3), rail(d, length * 0.62, -0.27), 0.16, 0.21, C.dark);
    }
  }
}

function gate(out, level) {
  const g = site.bridge.deckHeights[0],
    F = facade(upperGate, [-site.axis[1], site.axis[0]]);
  const a = -4.14,
    b = 4.14,
    c = -0.46,
    d = 2.57,
    spring = g + 2.21,
    r = 1.53,
    Y = g + 5.19;
  for (const [u, U] of [
    [a, -r],
    [r, b],
  ])
    keyed(out, 'stone', F, [u, U, c, d], g - 0.4, Y, C.stone);
  const arc = roundArch(r, [5, 7, 11, 16][level]);
  for (let i = 1; i < arc.length; i++) {
    const [x, h] = arc[i - 1],
      [z, H] = arc[i];
    quad4(
      out,
      'stone',
      F.P(x, spring + h, d),
      F.P(z, spring + H, d),
      F.P(z, Y, d),
      F.P(x, Y, d),
      C.stone,
    );
    quad4(
      out,
      'stone',
      F.P(z, spring + H, c),
      F.P(x, spring + h, c),
      F.P(x, Y, c),
      F.P(z, Y, c),
      C.rubble,
    );
    quad4(
      out,
      'trim',
      F.P(z, spring + H, d),
      F.P(x, spring + h, d),
      F.P(x, spring + h, c),
      F.P(z, spring + H, c),
      C.trim,
    );
  }
  keyed(out, 'trim', F, [a - 0.13, b + 0.13, c - 0.13, d + 0.13], Y - 0.14, Y + 0.17, C.trim);
  keyed(out, 'court', F, [-r, r, c, d], g - 0.19, g, C.court);
}

function build(out, level) {
  extrude(withFootprintCaps(out), 'rock', site.ditch, site.sea + 1, 34.72, C.rock);
  for (const z of site.zones) terrace(out, z, level);
  for (const p of site.retaining) shoreWall(out, p, level);
  bridge(out, level);
  gate(out, level);
  garita(out, [47.1, -41.51], 42.37, 1.05, level);
  garita(out, [53.33, 21.62], 42.37, 1.08, level);
  garita(out, [27.54, -30.49], 31.3, 0.91, level);
  garita(out, [3.12, -34.64], 1.32, 0.89, level);
  enclosedRange(out, [29.35, -39.05], [40.2, -39.41], 3.35, 42.37, 46.97, level);
  enclosedRange(out, [38.17, 11.22], [30.68, 11.13], 3.81, 42.37, 46.15, level);
  enclosedRange(out, [13.12, -27.52], [16.76, -22.28], 2.84, 14.2, 17.52, level);
  if (level >= 1) {
    steps(out, [29.65, -18.21], [38.95, -20.45], 42.42, 44.86, 2.08, level);
    steps(out, [20.08, -21.96], [27.83, -19.2], 31.38, 33.58, 1.85, level);
    steps(out, [8.22, -27.13], [14.87, -24.71], 14.25, 16.26, 1.8, level);
    steps(out, [-14.82, -29.45], [-2.58, -25.06], 1.36, 4.28, 1.68, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
