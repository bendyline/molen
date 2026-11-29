import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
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
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.99 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#2f3332', roughness: 0.88 },
  shutter: { slot: 'trim', graph: 'wood_vertical', roughness: 0.98 },
};
const tan = rgb('d0b9a1');
const apricot = rgb('bb967f');
const lime = rgb('c4b8a4');
const stone = rgb('c2b7a6');
const brick = rgb('a1836d');
const red = rgb('966f5d');
const dark = rgb('434640');
const brown = rgb('745951');
const green = rgb('55655a');
const lead = rgb('8d9993');
const faces = (ring) => outwardRing(ring).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
const pt = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const plan = (F, u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const dot = ([x, z], [a, b], [u, v]) => (x - a) * u + (z - b) * v;

function clean(ring, level) {
  const r = ring.slice();
  const epsilon = level > 1 ? 0.09 : level ? 0.35 : 3.42;
  for (let i = r.length - 1; i >= 0 && r.length > 4; i--) {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.014) continue;
    const f = wallFace(a, b),
      u = dot(r[i], a, f.along);
    if (u >= 0 && u <= f.length && Math.abs(dot(r[i], a, f.normal)) < epsilon) r.splice(i, 1);
  }
  return r;
}

function roof(out, p, top, detail, tint = red) {
  if (p.holes.length || p.kind === 'cloister') {
    out.addCap(
      'roof',
      'metric:uv',
      p.ring,
      p.holes,
      () => top + 0.06,
      [0, 1, 0],
      (q) => q,
      tint,
    );
    return;
  }
  const r = outwardRing(clean(p.ring, detail));
  const [[a, b], [l, h]] = p.bounds,
    F = facade(p.origin, p.axis);
  const u = (a + b) * 0.5,
    v = (h + l) * 0.5;
  const t = r.map((q) =>
    plan(F, u + (dot(q, p.origin, p.axis) - u) * 0.74, v + (dot(q, p.origin, p.cross) - v) * 0.08),
  );
  const high = top + p.rise;
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    const A = pt(r[i], top),
      B = pt(r[j], top),
      C = pt(t[j], high),
      D = pt(t[i], high);
    tri(out, 'roof', A, B, C, tint);
    tri(out, 'roof', A, C, D, tint);
  }
  out.addCap(
    'roof',
    'metric:uv',
    t,
    [],
    () => high,
    [0, 1, 0],
    (q) => q,
    tint,
  );
}

function stringcourses(out, r, y, lines, scale, detail) {
  for (const f of faces(r)) {
    if (f.length < 0.92) continue;
    for (const line of lines) {
      const v = y + line;
      fbox(
        out,
        'stone',
        f,
        0,
        f.length,
        v - 0.22 * scale,
        v + 0.07 * scale,
        -0.043,
        0.14 * scale,
        stone,
      );
    }
    if (detail > 1 && f.length > 4.5) {
      const top = y + lines.at(-1);
      const n = Math.max(2, Math.round(f.length / (detail > 2 ? 1.18 : 2.27)));
      for (let i = 1; i < n; i++) {
        const u = (f.length * i) / n;
        fbox(out, 'stone', f, u - 0.116, u + 0.116, top - 0.42, top - 0.18, 0.04, 0.25, stone);
      }
    }
  }
}

function museumBays(out, ring, y, h, detail, kind, inward = false) {
  if (!detail) return;
  const walls = inward
    ? faces(ring).map((f) => wallFace(plan(f, f.length, 0), f.origin))
    : faces(ring);
  const antique = kind === 'cloister' || kind === 'basilica' || kind === 'octagonal';
  for (const f of walls) {
    if (f.length < (antique ? 4.76 : 2.28)) continue;
    const spacing = antique ? (detail > 2 ? 5.4 : 8.1) : detail > 1 ? 4.6 : 7.04;
    const n = Math.max(1, Math.round(f.length / spacing));
    const span = f.length / n;
    const one = kind === 'corner';
    const levels = one ? [h * 0.66] : antique ? [h * 0.32] : [h * 0.13, h * 0.46, h * 0.78];
    for (let i = 0; i < n; i++) {
      const u = span * (i + 0.5);
      for (const [j, bottom] of levels.entries()) {
        const arch =
          (antique && detail > 1) ||
          (kind === 'massimo' && j === 1) ||
          (kind === 'altemps' && j === 0);
        const w = Math.min(span * 0.62, antique ? 2.37 : j === 1 ? 2.13 : 1.58);
        const height = Math.min(h * (one ? 0.17 : 0.225), antique ? 3.6 : j === 1 ? 4.23 : 2.95);
        opening(out, f, u, y + bottom, w, height, {
          head: arch ? 'round' : 'flat',
          glassSlot: 'glass',
          glass: dark,
          frameSlot: 'stone',
          frame: stone,
          frameWidth: detail > 2 && kind !== 'cloister' ? (antique ? 0.105 : 0.16) : 0,
          frameDepth: 0.14,
          sill: !antique && detail > 2,
          mullions: detail > 2 && kind === 'massimo' && j === 1 ? 1 : 0,
        });
        if (detail > 1 && !arch && j === 1 && (kind === 'altemps' || kind === 'crypta')) {
          const tint = kind === 'altemps' ? brown : green;
          for (const side of [-1, 1]) {
            const k = u + side * w * 0.49;
            fbox(
              out,
              'shutter',
              f,
              k - 0.19,
              k + 0.19,
              y + bottom + 0.028,
              y + bottom + height,
              -0.013,
              0.14,
              tint,
            );
          }
        }
      }
    }
  }
}

function openTower(out, p, base, detail) {
  const F = facade(p.center, p.axis),
    a = p.size * 0.5;
  const outline = [plan(F, -a, -a), plan(F, a, -a), plan(F, a, a), plan(F, -a, a)];
  extrude(out, 'stone', outline, base - 0.42, base + 1.91, lime);
  const spring = base + 4.81;
  const top = base + p.height;
  for (const f of faces(outline)) {
    const n = f.length * 0.5,
      r = f.length * 0.27;
    fbox(out, 'stone', f, 0, n - r, base + 1.78, top, -0.73, 0.14, stone);
    fbox(out, 'stone', f, n + r, f.length, base + 1.78, top, -0.73, 0.14, stone);
    const arch = roundArch(r, detail > 1 ? 10 : 5);
    for (let i = 0; i + 1 < arch.length; i++) {
      const [[u, v], [w, q]] = [arch[i], arch[i + 1]];
      const A = f.P(n + u, spring + v, 0.136),
        B = f.P(n + w, spring + q, 0.136);
      quad4(out, 'stone', A, B, f.P(n + w, top, 0.136), f.P(n + u, top, 0.136), stone);
      quad4(out, 'stone', B, A, f.P(n + u, spring + v, -0.74), f.P(n + w, spring + q, -0.74), lime);
      quad4(
        out,
        'stone',
        f.P(n + w, spring + q, -0.74),
        f.P(n + u, spring + v, -0.74),
        f.P(n + u, top, -0.74),
        f.P(n + w, top, -0.74),
        lime,
      );
    }
  }
  const extra = 0.42;
  const canopy = [
    plan(F, -a - extra, -a - extra),
    plan(F, a + extra, -a - extra),
    plan(F, a + extra, a + extra),
    plan(F, -a - extra, a + extra),
  ];
  extrude(out, 'stone', canopy, top - 0.33, top, lime, { bottom: true });
  roof(
    out,
    {
      ring: canopy,
      holes: [],
      origin: p.center,
      axis: F.along,
      cross: F.normal,
      bounds: [
        [-a - extra, a + extra],
        [-a - extra, a + extra],
      ],
      rise: 1.76,
    },
    top,
    detail,
  );
}

function palace(out, s, detail) {
  const p = s.components[0],
    y = s.grade,
    h = y + p.h;
  const r = clean(p.ring, detail),
    holes = p.holes.map((q) => clean(q, detail));
  const needsDeck = p.kind === 'massimo';
  extrude(out, 'plaster', r, p.foundation, h, needsDeck ? tan : apricot, {
    holes,
    top: needsDeck,
    topSlot: 'roof',
    topColor: red,
  });
  for (const roofPart of s.roofs) {
    if (!needsDeck || !roofPart.holes.length) roof(out, roofPart, h, detail);
  }
  if (s.belvedere) openTower(out, s.belvedere, h + 0.94, detail);
  if (!detail) return;
  stringcourses(out, r, y, [0.46, p.h * 0.38, p.h * 0.71, p.h - 0.09], 1, detail);
  museumBays(out, r, y, p.h, detail, p.kind);
  for (const q of holes) museumBays(out, q, y, p.h, detail, p.kind, true);
  if (detail > 1) {
    for (const f of faces(r)) {
      if (f.length < 3.2) continue;
      const depth = f.length < 8 ? 0.1 : 0.18;
      for (const u of [0.14, f.length - 0.14]) {
        const blocks = detail > 2 ? 14 : 8;
        for (let i = 0; i < blocks; i++) {
          const a = y + 0.52 + (i * (p.h - 0.68)) / blocks,
            b = y + 0.52 + ((i + 0.91) * (p.h - 0.68)) / blocks;
          const width = (i % 2 ? 0.72 : 1.05) * (p.kind === 'massimo' ? 0.91 : 0.75);
          fbox(
            out,
            'stone',
            f,
            Math.max(0.014, u - width),
            Math.min(f.length - 0.014, u + width),
            a,
            b,
            -0.05,
            depth,
            stone,
          );
        }
      }
    }
    if (p.kind === 'massimo') {
      const { begin, end } = s.facade,
        F = wallFace(begin, end);
      const u = F.length * 0.43,
        w = Math.min(2.95, F.length * 0.31);
      opening(out, F, u, y + 0.36, w, 5.42, {
        head: 'round',
        glassSlot: 'glass',
        glass: dark,
        frameSlot: 'stone',
        frame: stone,
        frameWidth: 0.32,
        frameDepth: 0.23,
        mullions: 1,
      });
    }
  }
}

function block(out, p, level, tint, y = p.grade) {
  const r = clean(p.ring, level),
    top = y + p.h;
  const ancient =
    p.kind === 'cloister' || p.kind === 'basilica' || p.kind === 'octagonal' || p.kind === 'ruin';
  const material = ancient ? 'brick' : 'plaster';
  const holes = p.holes.map((h) => clean(h, level));
  extrude(out, material, r, p.foundation, top, tint, { holes, top: p.rise === 0 });
  if (p.rise) roof(out, p, top, level);
  if (p.kind === 'ruin') return;
  museumBays(out, r, y, p.h, level, p.kind);
  if (level > 1 && p.kind !== 'cloister') {
    stringcourses(
      out,
      r,
      y,
      p.kind === 'corner' ? [0.52, p.h - 0.13] : [0.52, p.h * 0.61, p.h - 0.13],
      ancient ? 0.7 : 0.83,
      level,
    );
    for (const q of holes) museumBays(out, q, y, p.h, level, p.kind, true);
  }
}

function baths(out, s, level) {
  for (const p of s.components) {
    if (!level && p.kind === 'ruin') continue;
    if (p.kind === 'dome') {
      const [[l, h], [a, b]] = p.bounds,
        r = Math.min(h - l, b - a) * 0.51,
        y = p.grade + p.h;
      lathe(
        out,
        'lead',
        p.center,
        [
          [y - 0.36, r, r],
          [y + 0.48, r, r],
          [y + 2.34, r * 0.86, r * 0.86],
          [y + 4.31, r * 0.55, r * 0.55],
          [y + p.rise, 0, 0],
        ],
        level ? 20 : 10,
        lead,
      );
    } else block(out, p, level, p.kind === 'basilica' ? apricot : brick);
  }
  if (!level) return;
  for (const p of s.wallRuns) {
    for (let i = 0; i + 1 < p.run.length; i++) {
      const [x, z, y] = p.run[i],
        [u, v, h] = p.run[i + 1],
        f = wallFace([x, z], [u, v]);
      if (f.length < 0.15) continue;
      fbox(
        out,
        'brick',
        f,
        0,
        f.length,
        Math.min(y, h) - 0.71,
        (y + h) * 0.5 + 2.3 + (i % 3) * 0.26,
        -0.61,
        0.6,
        brick,
      );
    }
  }
}

export function buildRomanMuseum(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  if (s.kind === 'bathsDiocletian') baths(out, s, detail);
  else if (s.kind === 'cryptaBalbi') {
    for (const p of s.components) block(out, p, detail, p.kind === 'corner' ? lime : tan, s.grade);
  } else palace(out, s, detail);
}
