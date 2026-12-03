import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
};
const tone = {
  plaster: rgb('e1ddd3'),
  annex: rgb('d6cfc3'),
  marble: rgb('b8bec0'),
  gray: rgb('9ca6aa'),
  tile: rgb('aa6950'),
  tileAlt: rgb('9b5e48'),
  wood: rgb('583925'),
  panel: rgb('70492d'),
  iron: rgb('403b39'),
  pane: rgb('292e30'),
  base: rgb('a9a39b'),
};
const front = wallFace(...site.corners.slice(0, 2));
const width = front.length;
const eave = 7.24;
const ridge = 10.74;
const foot = -0.82;
const threshold = 0.24;
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const up = (p, y) => [p[0], y, p[1]];
const plate = (out, slot, f, a, b, lo, hi, color, d = 0) =>
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), color);

function portal(out, center, lod) {
  const f = front;
  const half = 1.48,
    shoulder = 2.57,
    rim = 0.42,
    d = -0.27;
  const inner = roundArch(half, [6, 8, 12, 16][lod]);
  const outer = inner.map((p) => p.map((n) => (n * (half + rim)) / half));
  const arch = ([u, y], depth) => f.P(center + u, shoulder + y * 0.86, depth);
  const top = (u) => f.P(center + u, 4.53, 0);
  for (const [i, a] of inner.slice(0, -1).entries()) {
    const b = inner[i + 1],
      c = outer[i],
      e = outer[i + 1];
    quad4(out, 'plaster', arch(a, 0), arch(b, 0), top(b[0]), top(a[0]), tone.plaster);
    quad4(
      out,
      'marble',
      arch(a, 0.075),
      arch(b, 0.075),
      arch(e, 0.075),
      arch(c, 0.075),
      i % 4 === 1 ? tone.gray : tone.marble,
    );
    quad4(out, 'marble', arch(a, 0.075), arch(a, d), arch(b, d), arch(b, 0.075), tone.gray);
    tri(out, 'wood', f.P(center, shoulder, d), arch(b, d), arch(a, d), tone.wood);
    if (lod > 1) {
      quad4(out, 'marble', arch(c, 0), arch(c, 0.075), arch(e, 0.075), arch(e, 0), tone.gray);
      if (i > 0) {
        const cut = mix(a, c, 0.92),
          next = mix(a, c, 0.07);
        quad4(
          out,
          'marble',
          arch([next[0] - 0.014, next[1]], 0.079),
          arch([next[0] + 0.014, next[1]], 0.079),
          arch([cut[0] + 0.014, cut[1]], 0.079),
          arch([cut[0] - 0.014, cut[1]], 0.079),
          tone.gray,
        );
      }
    }
  }
  // The shell opening and returns are separate from the two dark door leaves.
  plate(out, 'wood', f, center - half, center + half, threshold, shoulder, tone.wood, d);
  for (const side of [-1, 1]) {
    const jamb = center + side * half;
    const a = Math.min(jamb, jamb + side * rim),
      b = Math.max(jamb, jamb + side * rim);
    const t = [
      f.P(jamb, threshold, 0.075),
      f.P(jamb, threshold, d),
      f.P(jamb, shoulder, d),
      f.P(jamb, shoulder, 0.075),
    ];
    quad4(out, 'marble', ...(side < 0 ? t : t.reverse()), tone.gray);
    if (lod < 2) fbox(out, 'marble', f, a, b, threshold, shoulder, -0.005, 0.075, tone.marble);
    else
      for (let i = 0; i < 6; i++) {
        const y = threshold + ((shoulder - threshold) * i) / 6;
        fbox(
          out,
          'marble',
          f,
          a,
          b,
          y + 0.009,
          y + (shoulder - threshold) / 6 - 0.009,
          -0.025,
          0.075,
          i % 3 ? tone.marble : tone.gray,
        );
      }
    const u = center + side * 0.72;
    if (lod >= 1) {
      for (const [lo, hi] of [
        [0.43, 1.23],
        [1.39, 2.43],
      ]) {
        fbox(out, 'wood', f, u - 0.47, u + 0.47, lo, hi, d, d + 0.035, tone.panel);
      }
      plate(
        out,
        'iron',
        f,
        center - 0.016,
        center + 0.016,
        threshold,
        shoulder,
        tone.pane,
        d + 0.042,
      );
    }
    if (lod >= 2)
      fbox(
        out,
        'iron',
        f,
        center + side * 0.19 - 0.037,
        center + side * 0.19 + 0.037,
        1.12,
        1.2,
        d,
        d + 0.092,
        tone.iron,
      );
  }
  fbox(
    out,
    'base',
    f,
    center - 1.7,
    center + 1.7,
    threshold - 0.46,
    threshold,
    -0.29,
    0.51,
    tone.base,
  );
}

function opening(out, f, u, w, lo, hi, frame, lod, door = false) {
  const a = u - w / 2,
    b = u + w / 2,
    d = -0.19;
  const { P } = f;
  quad4(out, 'marble', P(a, lo, 0), P(a, lo, d), P(a, hi, d), P(a, hi, 0), tone.gray);
  quad4(out, 'marble', P(b, lo, 0), P(b, hi, 0), P(b, hi, d), P(b, lo, d), tone.gray);
  quad4(out, 'marble', P(a, hi, 0), P(a, hi, d), P(b, hi, d), P(b, hi, 0), tone.gray);
  quad4(out, 'marble', P(a, lo, d), P(a, lo, 0), P(b, lo, 0), P(b, lo, d), tone.gray);
  plate(out, door ? 'wood' : 'iron', f, a, b, lo, hi, door ? tone.wood : tone.pane, d);
  for (const [start, end] of [
    [a - frame, a],
    [b, b + frame],
  ])
    fbox(out, 'marble', f, start, end, lo, hi, 0, 0.055, tone.marble);
  fbox(out, 'marble', f, a - frame, b + frame, hi, hi + frame, 0, 0.063, tone.marble);
  if (!door) {
    fbox(out, 'marble', f, a - frame, b + frame, lo - frame, lo, 0, 0.13, tone.marble);
    if (lod >= 1)
      for (let i = 1; i < 5; i++) {
        const g = a + (w * i) / 5;
        plate(out, 'iron', f, g - 0.016, g + 0.016, lo, hi, tone.iron, d + 0.065);
        if (lod >= 2) {
          const y = lo + ((hi - lo) * i) / 5;
          plate(out, 'iron', f, a, b, y - 0.013, y + 0.013, tone.iron, d + 0.07);
        }
      }
  }
}

function walls(out, lod) {
  const doors = [0.27, 0.74].map((t) => t * width);
  let edge = 0;
  for (const u of doors) {
    plate(out, 'plaster', front, edge, u - 1.48, foot, 4.53, tone.plaster);
    plate(out, 'plaster', front, u - 1.48, u + 1.48, foot, threshold, tone.plaster);
    portal(out, u, lod);
    edge = u + 1.48;
  }
  plate(out, 'plaster', front, edge, width, foot, 4.53, tone.plaster);
  const upper = [0.105, 0.61, 0.87].map((t) => t * width);
  let cursor = 0;
  for (const u of upper) {
    plate(out, 'plaster', front, cursor, u - 0.42, 4.53, eave, tone.plaster);
    plate(out, 'plaster', front, u - 0.42, u + 0.42, 4.53, 5.17, tone.plaster);
    plate(out, 'plaster', front, u - 0.42, u + 0.42, 6.66, eave, tone.plaster);
    opening(out, front, u, 0.84, 5.17, 6.66, 0.16, lod);
    cursor = u + 0.42;
  }
  plate(out, 'plaster', front, cursor, width, 4.53, eave, tone.plaster);
  const [a, b, c, d] = site.corners;
  const side = wallFace(d, a),
    north = wallFace(b, c),
    west = wallFace(c, d);
  cursor = 0;
  for (const u of [0.23, 0.33, 0.43].map((t) => t * side.length)) {
    plate(out, 'plaster', side, cursor, u - 0.46, foot, eave, tone.plaster);
    plate(out, 'plaster', side, u - 0.46, u + 0.46, foot, 0.24, tone.plaster);
    plate(out, 'plaster', side, u - 0.46, u + 0.46, 2.27, eave, tone.plaster);
    opening(out, side, u, 0.92, 0.24, 2.27, 0.06, lod, true);
    cursor = u + 0.46;
  }
  plate(out, 'plaster', side, cursor, side.length, foot, eave, tone.plaster);
  for (const f of [north, west]) plate(out, 'plaster', f, 0, f.length, foot, eave, tone.plaster);
  for (const [f, centers] of [
    [front, [0.21, width * 0.51, width - 0.19]],
    [side, [side.length - 0.2]],
    [north, [0.19]],
  ]) {
    for (const u of centers) {
      if (lod < 2) {
        fbox(out, 'marble', f, u - 0.17, u + 0.17, 0.22, eave, 0, 0.08, tone.marble);
        continue;
      }
      for (let i = 0; i < 19; i++) {
        const span = i % 2 ? 0.19 : 0.27,
          start = 0.2 + i * 0.367;
        fbox(
          out,
          'marble',
          f,
          Math.max(0.003, u - span),
          Math.min(f.length - 0.003, u + span),
          start,
          start + 0.353,
          0,
          0.075,
          i % 5 ? tone.marble : tone.gray,
        );
      }
    }
  }
  if (lod >= 1) {
    for (const [f, places] of [
      [side, [0.11, 0.65, 0.974]],
      [north, [0.034, 0.93]],
    ]) {
      for (const ratio of places) {
        const u = f.length * ratio;
        beam(out, 'iron', f.P(u, 6.95, 0.13), f.P(u, 0.25, 0.13), 0.085, 0.085, tone.iron);
        if (lod >= 2) {
          beam(
            out,
            'iron',
            f.P(u, 6.95, 0.13),
            f.P(u, eave + 0.055, 0.43),
            0.085,
            0.085,
            tone.iron,
          );
          beam(out, 'iron', f.P(u, 0.25, 0.13), f.P(u, 0.12, 0.28), 0.085, 0.085, tone.iron);
        }
      }
    }
  }
}

function topSurface(out, slot, points, color) {
  const [a, b, c] = points;
  const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  fan(out, slot, area < 0 ? points : [...points].reverse(), color);
}

function hipRoof(out, lod) {
  const ring = site.corners.map((p) => [p[0] * 1.025, p[1] * 1.048]);
  const [a, b, c, d] = ring;
  const start = mix(mix(a, b, 0.5), mix(c, d, 0.5), 0.265);
  const end = mix(mix(a, b, 0.5), mix(c, d, 0.5), 0.741);
  for (const [u, v, w, x] of [
    [b, c, end, start],
    [d, a, start, end],
  ]) {
    const count = [1, 3, 7, 12][lod];
    for (let i = 0; i < count; i++) {
      const t = i / count,
        s = (i + 1) / count;
      const lo = eave + 0.13 + (ridge - eave) * t,
        hi = eave + 0.13 + (ridge - eave) * s;
      topSurface(
        out,
        'roof',
        [up(mix(u, x, t), lo), up(mix(v, w, t), lo), up(mix(v, w, s), hi), up(mix(u, x, s), hi)],
        i % 5 === 3 ? tone.tileAlt : tone.tile,
      );
    }
  }
  topSurface(
    out,
    'roof',
    [up(a, eave + 0.13), up(b, eave + 0.13), up(start, ridge + 0.13)],
    tone.tileAlt,
  );
  topSurface(
    out,
    'roof',
    [up(c, eave + 0.13), up(d, eave + 0.13), up(end, ridge + 0.13)],
    tone.tileAlt,
  );
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      f = wallFace(p, q);
    plate(out, 'wood', f, 0, f.length, eave - 0.1, eave + 0.13, tone.wood);
    if (lod > 0) {
      const step = lod === 1 ? 1.58 : lod === 2 ? 0.91 : 0.67;
      for (let u = step / 2; u < f.length - 0.15; u += step) {
        fbox(
          out,
          'wood',
          f,
          u - 0.048,
          u + 0.048,
          eave - 0.225,
          eave - 0.08,
          -0.46,
          0.042,
          tone.panel,
          { bottom: true },
        );
      }
    }
  }
  if (lod >= 2)
    beam(out, 'roof', up(start, ridge + 0.166), up(end, ridge + 0.166), 0.28, 0.14, tone.tile);
}

function extension(out, ring, hi) {
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    plate(out, 'plaster', f, 0, f.length, foot, hi, tone.annex);
    plate(out, 'wood', f, 0, f.length, hi - 0.14, hi + 0.07, tone.wood);
  }
  topSurface(
    out,
    'roof',
    ring.map((p) => up(p, hi + 0.07)),
    tone.tileAlt,
  );
}

function build(out, lod) {
  walls(out, lod);
  hipRoof(out, lod);
  extension(out, site.annex, 4.84);
  extension(out, site.projection, 3.46);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
