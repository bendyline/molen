import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  dark: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
};
const stone = rgb('b6ae9d'),
  mold = rgb('c1b9a8'),
  pale = rgb('bdb5a4'),
  recess = rgb('786f60');
const slate = rgb('596365'),
  blue = rgb('627078'),
  charcoal = rgb('56635e'),
  copper = rgb('81775f');
const glass = rgb('647b7e'),
  darkGlass = rgb('526064'),
  floor = site.floor;
const h = (y) => y + floor,
  xz = ([x, , z]) => [x, z];
const mid = (r) => r.reduce((a, b) => a.map((n, i) => n + b[i] / r.length), [0, 0]);
const lerp = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);

function frame({ center: [x, z], axis: [a, b] }) {
  return (u, y, v) => [x + u * a - v * b, h(y), z + u * b + v * a];
}

function canopy(out, part, eave) {
  const r = outwardRing(part.ring),
    center = part.center;
  if (part.shape === 'pyramidal') {
    for (const [i, a] of r.entries()) {
      const b = r[(i + 1) % r.length];
      tri(
        out,
        'roof',
        [a[0], h(eave), a[1]],
        [b[0], h(eave), b[1]],
        [center[0], h(part.height), center[1]],
        i % 2 ? slate : charcoal,
      );
    }
    return;
  }
  const at = frame(part),
    a = part.length * 0.5,
    b = part.width * 0.5;
  const gabled = part.shape === 'gabled',
    inset = gabled ? 0 : Math.min(a * 0.75, b * 0.66);
  const E = at(-a, eave, -b),
    F = at(-a, eave, b),
    G = at(a, eave, b),
    H = at(a, eave, -b);
  const L = at(-a + inset, part.height, 0),
    R = at(a - inset, part.height, 0);
  quad4(out, 'roof', F, G, R, L, slate);
  quad4(out, 'roof', H, E, L, R, charcoal);
  tri(out, gabled ? 'stone' : 'roof', E, F, L, gabled ? stone : slate);
  tri(out, gabled ? 'stone' : 'roof', G, H, R, gabled ? stone : slate);
}

function onion(out, part, level) {
  const ring = outwardRing(part.ring),
    center = mid(ring),
    height = part.height - part.base;
  const profile =
    level === 0
      ? [
          [0, 1],
          [0.44, 0.74],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.21, 1.03],
          [0.47, 0.91],
          [0.7, 0.54],
          [0.9, 0.19],
          [1, 0],
        ];
  const rows = profile.map(([t, r]) =>
    ring.map((p) => {
      const [x, z] = lerp(center, p, r);
      return [x, h(part.base + height * t), z];
    }),
  );
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    for (const [i, P] of a.entries()) {
      const k = (i + 1) % a.length;
      tri(out, 'roof', P, a[k], b[k], j % 2 ? slate : charcoal);
      if (j < rows.length - 1) tri(out, 'roof', P, b[k], b[i], slate);
    }
  }
  if (level >= 1)
    beam(
      out,
      'bronze',
      [center[0], h(part.height), center[1]],
      [center[0], h(part.height + 1.0), center[1]],
      0.101,
      0.113,
      copper,
    );
}

function body(out, mesh, level) {
  if (level >= 1) {
    const outline = level === 1 ? site.outline.filter((_, i) => i % 3 === 0) : site.outline;
    extrude(mesh, 'dark', outline, h(-1.9), h(6.28), pale);
  }
  for (const part of site.parts.filter((p) => p.use === 'body')) {
    const ring =
      level <= 1 && part.ring.length > 10 ? part.ring.filter((_, i) => i % 3 === 0) : part.ring;
    const eave = part.height - part.roof;
    extrude(mesh, 'stone', ring, h(-1.47), h(eave), stone, {
      topSlot: part.roof ? 'stone' : 'roof',
      topColor: part.roof ? pale : slate,
    });
    if (part.roof) canopy(out, part, eave);
    if (level === 0 || part.length < 6 || (level === 1 && eave < 28)) continue;
    const faces = outwardRing(ring);
    for (const [i, a] of faces.entries()) {
      const f = wallFace(a, faces[(i + 1) % faces.length]);
      if (f.length < (level === 1 ? 7.3 : 4.38)) continue;
      const n = Math.max(1, Math.round(f.length / (eave > 27 ? 9.1 : 7.2)));
      if (eave > 15 || part.height === 19) {
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * f.length) / n,
            y = eave > 28 ? 19.6 : 2.9;
          const width = Math.min(eave > 28 ? 3.24 : 2.44, (f.length / n) * 0.57),
            height = eave > 28 ? 11.74 : 8.18;
          opening(out, f, u, h(y), width, height, {
            head: 'pointed',
            frameSlot: 'trim',
            glassSlot: 'glass',
            glass: eave > 28 ? darkGlass : glass,
            frame: mold,
            frameWidth: level === 3 ? 0.134 : 0,
            frameDepth: 0.22,
            d: 0.087,
            mullions: level === 3 ? 2 : 0,
            transoms: level === 3 ? 1 : 0,
          });
          if (level >= 2)
            fbox(
              out,
              'trim',
              f,
              u + (f.length / n) * 0.41,
              u + (f.length / n) * 0.44,
              h(0.12),
              h(eave - 0.05),
              -0.04,
              0.37,
              stone,
            );
        }
      }
      if (level >= 2)
        fbox(out, 'trim', f, 0, f.length, h(eave - 0.64), h(eave - 0.38), -0.1, 0.29, pale);
    }
  }
}

function arrowGap(out, f, lo, hi, base, top, level) {
  const width = hi - lo,
    r = width * 0.5,
    u = (lo + hi) * 0.5;
  const spring = base + (top - base) * 0.49;
  const arch = pointedArch(r, top - spring - 0.4, level >= 2 ? 6 : 2);
  const d = 0.16,
    e = -0.62;
  for (const [i, [x, y]] of arch.slice(0, -1).entries()) {
    const [a, b] = arch[i + 1],
      Y = spring + y,
      Z = spring + b;
    quad4(
      out,
      'stone',
      f.P(u + x, Y, d),
      f.P(u + a, Z, d),
      f.P(u + a, top, d),
      f.P(u + x, top, d),
      stone,
    );
    quad4(
      out,
      'dark',
      f.P(u + a, Z, d),
      f.P(u + x, Y, d),
      f.P(u + x, Y, e),
      f.P(u + a, Z, e),
      recess,
    );
    if (level >= 2)
      beam(out, 'trim', f.P(u + x, Y, d + 0.1), f.P(u + a, Z, d + 0.1), 0.082, 0.091, mold);
  }
}

function tower(out, mesh, part, level) {
  const full = outwardRing(part.ring);
  const r = level === 0 && full.length > 8 ? full.filter((_, i) => i % 2 === 0) : full;
  const cap = part.height - part.roof;
  const open =
    level >= 1 && ((part.use === 'north' && [70, 90].includes(part.base)) || part.id === 668938774);
  const base = part.id === 668938774 ? 50.9 : part.base;
  if (open) {
    const height = cap - base;
    for (const [i, a] of r.entries()) {
      const f = wallFace(a, r[(i + 1) % r.length]),
        w = f.length;
      const u = w * 0.22,
        v = w * 0.78,
        start = h(base),
        top = h(cap);
      fbox(out, 'stone', f, 0, u, start, top, -0.73, 0.16, stone);
      fbox(out, 'stone', f, v, w, start, top, -0.73, 0.16, stone);
      fbox(out, 'trim', f, u - 0.04, v + 0.04, start, start + height * 0.17, -0.69, 0.22, pale);
      arrowGap(out, f, u, v, start + height * 0.17, top, level);
      if (level >= 2)
        fbox(
          out,
          'trim',
          f,
          w * 0.49,
          w * 0.512,
          start + height * 0.17,
          top - height * 0.27,
          -0.18,
          0.11,
          mold,
        );
    }
    if (part.roof) canopy(out, part, cap);
  } else if (part.shape === 'onion') onion(out, part, level);
  else if (part.id === 668938773) {
    const rim = { ...part, height: part.height };
    canopy(out, rim, part.base);
  } else if (cap > base + 0.02) {
    extrude(mesh, 'stone', r, h(base || -1.18), h(cap), stone, { topSlot: 'trim', topColor: pale });
    if (part.roof) canopy(out, part, cap);
  } else if (part.roof) canopy(out, part, base);
  if (level === 0 || part.shape === 'onion' || part.id === 668938773) return;
  if (level === 3 && part.id === 668947297) {
    const [x, z] = part.center;
    beam(out, 'bronze', [x, h(122.27), z], [x, h(123.0), z], 0.063, 0.063, copper);
    beam(out, 'bronze', [x - 0.32, h(122.69), z], [x + 0.32, h(122.69), z], 0.057, 0.061, copper);
  }
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]),
      l = f.length;
    if (l < (level === 1 ? 3.5 : 1.18)) continue;
    if (part.base === 0 && part.use !== 'lantern' && part.id !== 668938774) {
      const stage =
        part.use === 'north'
          ? [
              [5.83, 15.86],
              [23.94, 20.71],
              [49.4, 17.0],
            ]
          : [
              [5.02, 16.04],
              [23.68, 20.91],
            ];
      for (const [y, height] of stage)
        opening(out, f, l * 0.5, h(y), Math.min(l * 0.51, 3.92), height, {
          head: 'pointed',
          frameSlot: 'trim',
          glassSlot: 'glass',
          glass: darkGlass,
          frame: mold,
          frameWidth: level === 3 ? 0.19 : 0,
          frameDepth: 0.35,
          d: 0.18,
          mullions: level === 3 ? 2 : 0,
          transoms: level === 3 ? 1 : 0,
        });
      if (level >= 2)
        for (const u of [l * 0.14, l * 0.85]) {
          fbox(out, 'trim', f, u - 0.135, u + 0.135, h(0.81), h(cap - 0.58), -0.05, 0.61, pale);
          fbox(out, 'trim', f, u - 0.26, u + 0.26, h(4.81), h(6.91), 0.17, 0.67, mold);
        }
    }
    fbox(out, 'trim', f, -0.04, l + 0.04, h(cap - 0.57), h(cap + 0.12), -0.54, 0.51, pale);
    if (level >= 2 && part.use === 'north' && part.base >= 70) {
      const P = f.P(l * 0.1, h(cap - 0.65), 0.38),
        Q = f.P(l * 0.1, h(cap + Math.min(4.6, l * 0.8)), 0.33);
      beam(out, 'trim', P, Q, Math.min(0.42, l * 0.14), Math.min(0.46, l * 0.14), mold);
    }
    if (level === 3 && open) {
      const y0 = h(base + (cap - base) * 0.2),
        y1 = h(base + (cap - base) * 0.6);
      const u = l * 0.5;
      for (const sign of [-1, 1]) {
        const A = f.P(u + sign * l * 0.13, y0, 0.208),
          B = f.P(u + sign * l * 0.13, y1, 0.207);
        const C = f.P(u, h(base + (cap - base) * 0.74), 0.209);
        beam(out, 'trim', A, B, 0.094, 0.123, mold);
        beam(out, 'trim', B, C, 0.095, 0.12, pale);
      }
    }
  }
}

function facade(out, level) {
  const f = wallFace(...site.front),
    w = f.length,
    u = w * 0.5;
  fbox(out, 'stone', f, -0.54, w + 0.9, h(-1.32), h(36.94), -3.24, 0.115, stone);
  opening(out, f, u, h(0.23), w * 0.73, 11.72, {
    head: 'pointed',
    frameSlot: 'trim',
    glassSlot: 'dark',
    frame: mold,
    glass: recess,
    d: 0.213,
    frameDepth: level === 0 ? 0.6 : 1.05,
    frameWidth: level === 0 ? 0 : 0.47,
    mullions: level >= 1 ? 1 : 0,
    transoms: 0,
  });
  opening(out, f, u, h(15.23), w * 0.7, 16.74, {
    head: 'pointed',
    frameSlot: 'trim',
    glassSlot: 'glass',
    frame: pale,
    glass: glass,
    frameDepth: 0.54,
    frameWidth: level === 0 ? 0 : 0.23,
    d: 0.193,
    mullions: [1, 2, 4, 5][level],
    transoms: level >= 2 ? 2 : 1,
  });
  tri(
    out,
    'stone',
    f.P(-0.52, h(35.97), 0.17),
    f.P(w + 0.58, h(35.97), 0.17),
    f.P(u, h(45.0), 0.17),
    stone,
  );
  for (const sign of [-1, 1]) {
    beam(
      out,
      'trim',
      f.P(u + sign * (u + 0.58), h(35.97), 0.19),
      f.P(u, h(45), 0.26),
      0.29,
      0.33,
      mold,
    );
    if (level >= 1)
      for (let j = 0; j < 4; j++) {
        const q = u + (sign * (j + 0.53) * u) / 4;
        fbox(
          out,
          'trim',
          f,
          q - 0.105,
          q + 0.105,
          h(34.3),
          h(44.55 - Math.abs(q - u) * 1.21),
          0.12,
          0.35,
          pale,
        );
      }
  }
  if (level >= 2)
    for (let j = 0; j < 10; j++) {
      const u = ((j + 0.5) * w) / 10;
      opening(out, f, u, h(12.3), 0.68, 1.78, {
        head: 'pointed',
        frameSlot: 'trim',
        glassSlot: 'dark',
        frame: pale,
        glass: recess,
        d: 0.24,
        frameDepth: 0.37,
        frameWidth: 0.066,
        sill: false,
      });
    }
}

function flyingButtresses(out, level) {
  if (level === 0) return;
  const common = site.parts.find((p) => p.id === 666242485),
    center = common.center,
    axis = common.axis;
  for (const part of site.parts.filter((p) => p.id >= 779066511 && p.id <= 779066522)) {
    const u = part.center.reduce((sum, n, i) => sum + (n - center[i]) * axis[i], 0);
    const axisPoint = center.map((n, i) => n + u * axis[i]);
    const C = [part.center[0], h(15.1), part.center[1]],
      top = lerp(part.center, axisPoint, 0.68);
    const A = [top[0], h(28.68), top[1]],
      B = lerp(C, A, 0.51);
    B[1] -= 1.68;
    beam(out, 'trim', C, B, 0.64, 0.83, stone);
    beam(out, 'trim', B, A, 0.49, 0.69, mold);
    if (level >= 2) {
      beam(out, 'trim', C, [C[0], h(19.07), C[2]], 0.51, 0.58, stone);
      beam(out, 'trim', A, [A[0], h(31.11), A[2]], 0.54, 0.49, pale);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  body(out, mesh, level);
  for (const part of site.parts.filter((p) => p.use !== 'body')) tower(out, mesh, part, level);
  facade(out, level);
  flyingButtresses(out, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
