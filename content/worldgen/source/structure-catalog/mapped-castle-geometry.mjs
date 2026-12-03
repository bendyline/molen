import { openArcade } from '../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const castleSurfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  masonry: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  rubble: { slot: 'trim', graph: 'stone_drywall', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.72 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.92 },
};
const C = {
  ashlar: rgb('ab9d89'),
  pale: rgb('dcd0b8'),
  base: rgb('8e8571'),
  rock: rgb('aa9b86'),
  roof: rgb('925c4b'),
  dark: rgb('75534b'),
  glass: rgb('505b55'),
  trim: rgb('d0bd9e'),
};

function battered(out, W, a, b, heights, width, detail) {
  const [y0, y1, h0, h1] = heights;
  if (b - a < 0.003) return;
  const a0 = W.P(a, y0, 0.15),
    b0 = W.P(b, y1, 0.15),
    a1 = W.P(a, h0),
    b1 = W.P(b, h1);
  const c0 = W.P(a, y0, -width),
    d0 = W.P(b, y1, -width),
    c1 = W.P(a, h0, -width),
    d1 = W.P(b, h1, -width);
  quad4(out, 'ashlar', a0, b0, b1, a1, C.ashlar);
  quad4(out, 'masonry', d0, c0, c1, d1, C.base);
  quad4(out, 'rubble', a1, b1, d1, c1, C.rock);
  if (detail >= 2) {
    quad4(out, 'rubble', c0, a0, a1, c1, C.rock);
    quad4(out, 'rubble', b0, d0, d1, b1, C.rock);
  }
}
function ruinedRange(out, p, detail) {
  const rim = outwardRing(p.ring),
    major = p.kind === 'keepRuined';
  for (const [i, a] of rim.entries()) {
    const W = wallFace(a, rim[(i + 1) % rim.length]),
      l = W.length,
      h = p.grade + p.wallHeight;
    const topA = h - (major ? (i % 4) * 1.73 : (i % 3) * 0.23),
      topB = h - (major ? ((i + 1) % 4) * 1.73 : (i % 3) * 0.23);
    if (major && W.length > 3.1) {
      const mid = l * 0.54,
        span = 0.55;
      battered(out, W, 0, mid - span, [p.base, p.base, topA, topA - 1.3], 1.73, detail);
      battered(out, W, mid + span, l, [p.base, p.base, topB - 1.0, topB], 1.73, detail);
      for (const [low, upper] of [
        [p.grade - 0.4, p.grade + 3.69],
        [p.grade + 6.43, p.grade + 8.29],
        [p.grade + 11.11, Math.min(topA, topB)],
      ]) {
        if (upper > low + 0.15)
          fbox(out, 'ashlar', W, mid - span, mid + span, low, upper, -1.71, 0, C.ashlar);
      }
    } else {
      const gap = detail && i % 3 === 1 && W.length > 4.5;
      for (const [a, b] of gap
        ? [
            [0, l * 0.41],
            [l * 0.57, l],
          ]
        : [[0, l]])
        battered(out, W, a, b, [p.base, p.base, topA, topB], major ? 1.72 : 0.93, detail);
    }
  }
}
function roof(out, p) {
  const top = p.grade + p.wallHeight;
  if (p.kind === 'tower') {
    const rim = outwardRing(p.ring),
      crest = [p.center[0], top + p.peak, p.center[1]];
    for (const [i, a] of rim.entries()) {
      const b = rim[(i + 1) % rim.length];
      tri(out, 'roof', [a[0], top, a[1]], [b[0], top, b[1]], crest, C.dark);
    }
    return;
  }
  const r = p.roof,
    axis = r.axis ? p.cross : p.axis;
  const h = ([x, z]) =>
    top +
    p.peak *
      Math.max(
        0,
        1 -
          Math.abs((x - p.center[0]) * axis[0] + (z - p.center[1]) * axis[1] - r.mid) /
            ((r.hi - r.lo) / 2),
      );
  for (const [ring, ...holes] of r.cuts)
    if (!out.addCap('roof', 'metric:uv', ring, holes, h, [0, 1, 0], (p) => p, C.roof))
      throw new Error(`Castle roof triangulation failed for ${p.id}`);
}
function roofedRange(out, p, detail) {
  const top = p.grade + p.wallHeight,
    ring = outwardRing(p.ring);
  if (p.kind === 'gate') {
    const [[a, b], [c, d]] = p.ext;
    const point = (u, v) => p.center.map((x, i) => x + u * p.axis[i] + v * p.cross[i]);
    for (const v of [c, d]) {
      const W = wallFace(point(a, v), point(b, v));
      openArcade(out, W, {
        bottom: p.base,
        top: top - 0.015,
        spring: p.grade + 1.91,
        count: 1,
        openRatio: 0.25,
        depth: 0.59,
        steps: detail >= 2 ? 8 : 4,
        shallow: detail === 0,
        slot: 'ashlar',
        color: C.ashlar,
      });
    }
    for (const u of [a, b]) {
      const W = wallFace(point(u, c), point(u, d));
      fbox(out, 'ashlar', W, 0, W.length, p.base, top, -0.24, 0.21, C.ashlar);
    }
    if (p.peak) roof(out, p);
    return;
  }
  extrude(out, 'masonry', ring, p.base, p.grade + 1.23, C.base, { top: false });
  extrude(
    out,
    p.kind === 'tower' ? 'pale' : 'ashlar',
    ring,
    p.grade + 1.23,
    top,
    p.kind === 'tower' ? C.pale : C.ashlar,
    { topSlot: 'ashlar', topColor: C.ashlar },
  );
  if (p.peak) roof(out, p);
  if (!detail) return;
  for (const [i, p0] of ring.entries()) {
    const W = wallFace(p0, ring[(i + 1) % ring.length]),
      l = W.length;
    if (l < 2.3) continue;
    const n = Math.max(1, Math.round(l / 4.1));
    for (let j = 0; j < n; j++) {
      const u = (l * (j + 0.5)) / n;
      for (let y = p.grade + 2.88; y + 1.42 < top - 1.21; y += p.kind === 'tower' ? 5.6 : 4.57) {
        const w = p.kind === 'tower' ? 0.77 : 1.17;
        if (detail === 1 || (detail === 2 && p.kind !== 'tower')) {
          quad4(
            out,
            'glass',
            W.P(u - w / 2, y, 0.027),
            W.P(u + w / 2, y, 0.027),
            W.P(u + w / 2, y + 1.79, 0.027),
            W.P(u - w / 2, y + 1.79, 0.027),
            C.glass,
          );
        } else
          opening(out, W, u, y, w, 1.93, {
            d: 0.029,
            head: p.kind === 'tower' ? 'round' : 'flat',
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.126,
            frameDepth: 0.11,
            sill: detail === 3,
          });
      }
    }
  }
}

export function buildMappedCastle(output, site, detail) {
  const out = withFootprintCaps(output);
  const layered = site.walls.length > 9;
  for (const p of site.volumes) {
    if (detail === 0 && layered && p.id !== site.mapWay) {
      const [[a, b], [c, d]] = p.ext;
      const ring = [
        [a, c],
        [b, c],
        [b, d],
        [a, d],
      ].map(([u, v]) => p.center.map((x, i) => x + u * p.axis[i] + v * p.cross[i]));
      const top = p.grade + p.wallHeight;
      if (p.kind === 'ruin') ruinedRange(out, { ...p, ring }, detail);
      else {
        extrude(out, 'ashlar', ring, p.base, top, C.ashlar, { topSlot: 'roof', topColor: C.roof });
        roof(out, { ...p, ring, kind: 'tower' });
      }
      continue;
    }
    if (p.kind === 'ruin' || p.kind === 'keepRuined') ruinedRange(out, p, detail);
    else roofedRange(out, p, detail);
  }
  const walls =
    detail === 0 && layered ? site.walls.filter((w) => w.points.length >= 20) : site.walls;
  for (const w of walls) {
    const skip = detail === 0 && layered ? 5 : detail === 1 && layered ? 3 : 1;
    for (let i = skip; i < w.points.length + skip - 1; i += skip) {
      const index = Math.min(i, w.points.length - 1),
        start = i - skip;
      const W = wallFace(w.points[start], w.points[index]),
        a = w.grades[start],
        b = w.grades[index];
      const from = a + w.height,
        till = b + w.height + (detail ? (i % 5) * 0.076 : 0);
      battered(out, W, 0, W.length, [a - 1.22, b - 1.22, from, till], w.width, detail);
    }
  }
}
