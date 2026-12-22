import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.78 },
};
const {
  axis,
  front,
  shape: { body, tower, apse, crown, eastDrum, crossTop, towerTop },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const stone = rgb('b8a185'),
  base = rgb('968570'),
  brick = rgb('aa7355'),
  arch = rgb('ab6b4e'),
  ivory = rgb('c8b393'),
  chalk = rgb('9c9986'),
  tile = rgb('af5740'),
  rim = rgb('933e2c'),
  timber = rgb('49352a'),
  recess = rgb('584a3b'),
  iron = rgb('4e5252');
const tint = (color, variance) => color.map((c) => Math.max(0, Math.min(1, c + variance)));
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const ring = (shape) => outwardRing(shape.map(xz));
const segment = (out, slot, f, a, b, y0, y1, d, color) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), color);
const course = (out, f, left, right, y, width, color, depth = 0.043) =>
  segment(out, 'brick', f, left, right, y, y + width, depth, color);

function archPath(u, y, half, spring, steps) {
  return [
    [u - half, y],
    ...roundArch(half, steps).map(([a, b]) => [u + a, spring + b]),
    [u + half, y],
  ];
}

function archBand(out, f, u, y, half, spring, width, depth, level) {
  const count = level > 1 ? 10 : 4;
  const inside = archPath(u, y, half, spring, count);
  const outside = archPath(u, y - 0.025, half + width, spring, count);
  for (let i = 0; i < inside.length - 1; i++) {
    const a = inside[i],
      b = inside[i + 1],
      c = outside[i + 1],
      d = outside[i];
    quad4(
      out,
      'brick',
      f.P(...a, depth),
      f.P(...b, depth),
      f.P(...c, depth),
      f.P(...d, depth),
      tint(arch, level > 1 ? (((i * 37) % 7) - 3) * 0.019 : 0),
    );
  }
}

function wall(out, f, y0, y1, color, slot, hole, level) {
  if (!hole) {
    segment(out, slot, f, 0, f.length, y0, y1, 0, color);
    return;
  }
  const { width, bottom, spring, door, bars, twin, passage } = hole;
  const u = f.length / 2,
    half = width / 2,
    depth = door ? 0.39 : 0.22;
  const head = roundArch(half, level > 1 ? 8 : level ? 5 : 4).map(([a, b]) => [u + a, spring + b]);
  const shape = archPath(u, bottom, half, spring, level > 1 ? 8 : level ? 5 : 4);
  segment(out, slot, f, 0, u - half, y0, y1, 0, color);
  segment(out, slot, f, u + half, f.length, y0, y1, 0, color);
  if (bottom > y0 + 0.015) segment(out, slot, f, u - half, u + half, y0, bottom, 0, color);
  for (let i = 0; i < head.length - 1; i++) {
    const a = head[i],
      b = head[i + 1];
    quad4(out, slot, f.P(...a, 0), f.P(...b, 0), f.P(b[0], y1, 0), f.P(a[0], y1, 0), color);
  }
  const backing = door ? 'wood' : 'stone';
  const shade = door ? timber : recess;
  const fan = f.P(u, bottom + (spring - bottom) * 0.52, -depth);
  const closed = [...shape, shape[0]];
  for (let i = 0; i < shape.length; i++) {
    const a = closed[i],
      b = closed[i + 1];
    quad4(out, 'stone', f.P(...b, 0), f.P(...a, 0), f.P(...a, -depth), f.P(...b, -depth), base);
    if (!passage) tri(out, backing, fan, f.P(...b, -depth), f.P(...a, -depth), shade);
  }
  if (level) archBand(out, f, u, bottom, half, spring, door ? 0.14 : 0.1, 0.025, level);
  if (level && !door) {
    fbox(
      out,
      'stone',
      f,
      u - half - 0.085,
      u + half + 0.085,
      bottom - 0.08,
      bottom,
      -0.08,
      0.085,
      chalk,
    );
    if (twin) {
      const face = -0.091;
      const high = spring + 0.155;
      for (const center of [u - 0.297, u + 0.297]) {
        for (const x of [center - 0.206, center, center + 0.206])
          fbox(
            out,
            'stone',
            f,
            x - 0.024,
            x + 0.024,
            bottom,
            high - (x === center ? 0.01 : 0.1),
            -depth,
            face,
            ivory,
          );
        for (let i = 0; i <= (level > 1 ? 5 : 4); i++) {
          const y = bottom + ((high - bottom) * i) / 6;
          fbox(out, 'stone', f, center - 0.206, center + 0.206, y, y + 0.034, -depth, face, ivory);
        }
        archBand(out, f, center, bottom, 0.215, high - 0.108, 0.044, -0.095, level);
      }
    } else if (bars) {
      fbox(out, 'stone', f, u - 0.045, u + 0.045, bottom, spring, -depth, -0.045, ivory);
      for (let i = 1; i <= 3; i++) {
        const y = bottom + (spring - bottom) * (i / 4);
        fbox(
          out,
          'stone',
          f,
          u - half + 0.005,
          u + half - 0.005,
          y - 0.025,
          y + 0.025,
          -depth,
          -0.055,
          chalk,
        );
      }
    }
  }
  if (level > 1 && door) {
    for (const p of [-0.35, -0.18, 0, 0.18, 0.35])
      fbox(
        out,
        'wood',
        f,
        u + p - 0.012,
        u + p + 0.012,
        bottom + 0.04,
        spring - 0.04,
        -depth,
        -depth + 0.015,
        tint(timber, 0.04),
      );
    for (const y of [bottom + 0.31, spring - 0.38])
      fbox(
        out,
        'metal',
        f,
        u - half + 0.06,
        u + half - 0.06,
        y,
        y + 0.043,
        -depth + 0.01,
        -depth + 0.029,
        iron,
      );
  }
}

function tileRoof(out, a, b, width, yEave, yRidge, level, ends = [true, true]) {
  const [u0, v0] = a,
    [u1, v1] = b;
  const cut = 0.13;
  gableRoof(out, 'tile', xz(a), xz(b), width, yEave, yRidge, tile, {
    overhang: cut,
    endSlot: 'brick',
    endColor: brick,
    ends,
  });
  if (!level) return;
  const len = Math.hypot(u1 - u0, v1 - v0),
    A = [(u1 - u0) / len, (v1 - v0) / len];
  const V = [-A[1], A[0]],
    r0 = width / 2 + cut;
  const y0 = yEave - (cut * (yRidge - yEave)) / (width / 2);
  const row = (cross, along, h) =>
    P(u0 + A[0] * along + V[0] * cross, h, v0 + A[1] * along + V[1] * cross);
  const count = level > 1 ? Math.ceil(len / (level === 3 ? 0.23 : 0.31)) : Math.ceil(len / 1.67);
  for (const sign of [-1, 1]) {
    for (let i = 0; i <= count; i++) {
      const x = -0.08 + ((len + 0.16) * i) / count;
      const base = [row(sign * r0, x - 0.024, y0 + 0.011), row(0, x - 0.024, yRidge + 0.011)];
      const high = [row(sign * r0, x + 0.018, y0 + 0.05), row(0, x + 0.018, yRidge + 0.047)];
      const back = [row(sign * r0, x + 0.047, y0 + 0.012), row(0, x + 0.047, yRidge + 0.012)];
      const c = tint(tile, (((i * 13 + sign + 17) % 7) - 3) * 0.022);
      const first = [base[1], high[1], high[0], base[0]];
      const second = [high[1], back[1], back[0], high[0]];
      for (const [points, color] of [
        [first, c],
        [second, tint(c, -0.018)],
      ]) {
        const [a, b, c] = points;
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
        quad4(out, 'tile', ...(up ? points : points.toReversed()), color);
      }
    }
  }
}

const west = -10.38;
const east = 10.32;
const lowerEave = 5.94;
const archEave = 8.8;
const archRidge = 10.45;
const n = -5.94;
const s = 5.87;
const startArm = -3.78;
const endArm = 3.74;
const facadeSet = (poly) => {
  const a = ring(poly);
  return a.map((p, i) => wallFace(p, a[(i + 1) % a.length]));
};
const shift = (f, a, b) => {
  const first = f.P(a, 0),
    second = f.P(b, 0);
  return wallFace([first[0], first[2]], [second[0], second[2]]);
};
const along = (f, direction) => f.normal[0] * direction[0] + f.normal[1] * direction[1];
const border = [body[0], body[1], body[2], body[3], ...apse];
const crossBody = [
  [-8.72, -2.72],
  [startArm, -2.72],
  [startArm, n],
  [endArm, n],
  [endArm, -2.72],
  [9.54, -2.72],
  [9.54, 2.72],
  [endArm, 2.72],
  [endArm, s],
  [startArm, s],
  [startArm, 2.72],
  [-8.72, 2.72],
];

function northFacade(out, f, level) {
  const panels = [0, 0.12, 0.262, 0.397, 0.604, 0.74, 0.88, 1].map((t) => f.length * t);
  for (let i = 0; i + 1 < panels.length; i++) {
    const F = shift(f, panels[i], panels[i + 1]);
    const main = i === 3,
      blind = i === 0 || i === 6;
    const hole = main
      ? { width: 1.83, bottom: 1.67, spring: 3.38, door: true }
      : !blind && (level > 1 || (level === 1 && (i === 2 || i === 4)))
        ? { width: 0.53, bottom: 2.16, spring: 3.42, bars: level > 1 }
        : undefined;
    wall(out, F, -1.99, lowerEave, stone, 'rubble', hole, level);
    if (level) {
      const c = F.length / 2;
      if (!blind) {
        archBand(
          out,
          F,
          c,
          main ? 1.66 : 1.97,
          main ? 1.14 : 0.77,
          main ? 3.44 : 3.16,
          main ? 0.18 : 0.11,
          0.052,
          level,
        );
        if (level > 1)
          archBand(
            out,
            F,
            c,
            main ? 1.65 : 1.9,
            main ? 1.42 : 0.989,
            main ? 3.48 : 3.16,
            main ? 0.158 : 0.091,
            0.066,
            level,
          );
      }
      for (const y of [5.03, 5.42, 5.68])
        course(out, F, 0.025, F.length - 0.025, y, 0.046, arch, 0.034);
      if (main) {
        fbox(out, 'stone', F, c - 1.07, c + 1.07, 1.47, 1.67, -0.22, 0.24, ivory, { bottom: true });
        // A warm mosaic panel under the arch follows the observed lunette.
        const arc = roundArch(0.78, level > 1 ? 10 : 5);
        for (let i = 0; i + 1 < arc.length; i++) {
          const [a, b] = arc[i],
            [d, e] = arc[i + 1];
          tri(
            out,
            'mosaic',
            F.P(c, 3.695, -0.015),
            F.P(c + d, 3.645 + e, -0.015),
            F.P(c + a, 3.645 + b, -0.015),
            tint(ivory, (((i * 21) % 8) - 3) * 0.019),
          );
        }
      }
    }
  }
}

function southGallery(out, f, level) {
  const sections = [0, 0.14, 0.295, 0.448, 0.603, 0.76, 0.88, 1].map((t) => t * f.length);
  for (let i = 0; i + 1 < sections.length; i++) {
    const F = shift(f, sections[i], sections[i + 1]);
    const opening = i >= 2 && i <= 5;
    wall(
      out,
      F,
      -1.97,
      lowerEave,
      stone,
      'rubble',
      opening
        ? { width: Math.min(2.01, F.length * 0.7), bottom: -1.14, spring: 2.07, passage: true }
        : level
          ? { width: 0.55, bottom: 0.8, spring: 2.33, bars: level > 1 }
          : undefined,
      level,
    );
    if (level) {
      const mid = F.length / 2;
      const rr = opening ? Math.min(F.length * 0.4, 1.15) : 0.76;
      archBand(out, F, mid, opening ? -1.09 : 0.59, rr, opening ? 2.07 : 2.39, 0.116, 0.081, level);
      for (const y of [4.46, 5.08, 5.54])
        course(out, F, 0.02, F.length - 0.02, y, 0.045, arch, 0.03);
    }
  }
  // Four visibly open bays share a continuous floor and terminate at the nave wall.
  fbox(out, 'stone', f, sections[2] - 0.24, sections[6] + 0.14, -1.97, -1.15, -3.04, 0.13, base, {
    bottom: true,
  });
  fbox(
    out,
    'rubble',
    f,
    sections[2] - 0.25,
    sections[6] + 0.13,
    -1.2,
    4.64,
    -3.06,
    -2.77,
    tint(stone, -0.105),
  );
  fbox(
    out,
    'stone',
    f,
    sections[2] - 0.26,
    sections[6] + 0.13,
    3.47,
    3.59,
    -2.77,
    0.006,
    tint(ivory, -0.04),
  );
}

function lowerBody(out, level) {
  for (const f of facadeSet(border)) {
    const north = along(f, front) < -0.96,
      south = along(f, front) > 0.96;
    if (north && f.length > 17) {
      northFacade(out, f, level);
      continue;
    }
    if (south && f.length > 17) {
      southGallery(out, f, level);
      continue;
    }
    const chancel = along(f, axis) > 0.22;
    const narrow = f.length < 1.8;
    const hole =
      level > 0 && chancel && (!narrow || level > 1) && f.length > 1.12
        ? { width: Math.min(0.55, f.length * 0.36), bottom: 1.02, spring: 2.48, bars: level > 1 }
        : undefined;
    wall(
      out,
      f,
      -1.87,
      lowerEave,
      chancel ? tint(brick, 0.11) : stone,
      chancel ? 'brick' : 'rubble',
      hole,
      level,
    );
    if (level) {
      for (const y of [0.47, 3.93, 5.38, 5.65])
        course(out, f, 0.012, f.length - 0.012, y, 0.04, arch, 0.035);
      if (chancel && hole && level > 1)
        archBand(
          out,
          f,
          f.length / 2,
          0.91,
          Math.min(0.7, f.length * 0.44),
          2.47,
          0.097,
          0.053,
          level,
        );
    }
  }
  extrude(out, 'rubble', ring(border), -1.99, -1.92, base, { bottom: true });
}

function uppers(out, level) {
  for (const f of facadeSet(crossBody)) {
    const center = f.P(f.length / 2, 0);
    const localV = center[0] * front[0] + center[2] * front[1];
    const gable = Math.abs(localV) > 5.8 && f.length > 6.9;
    const hole = gable
      ? { width: 1.35, bottom: 6.35, spring: 7.79, twin: level > 1, bars: level === 1 }
      : undefined;
    wall(out, f, lowerEave, archEave, brick, 'brick', hole, level);
    if (level) {
      course(out, f, 0.018, f.length - 0.018, 8.44, 0.081, arch, 0.055);
      if (gable) {
        archBand(out, f, f.length / 2, 6.19, 1.61, 7.57, 0.163, 0.078, level);
        if (level > 1) archBand(out, f, f.length / 2, 6.12, 1.92, 7.55, 0.14, 0.09, level);
      }
    }
  }
  tileRoof(out, [west + 0.04, 0], [east - 0.1, 0], 16.65, lowerEave, 8.23, level);
  tileRoof(out, [-8.72, 0], [9.54, 0], 5.44, archEave, archRidge - 0.12, level);
  tileRoof(out, [-0.02, n], [-0.02, s], endArm - startArm, archEave, archRidge, level);
  if (level) {
    tileRoof(out, [0.12, -8.47], [0.12, -6.12], 4.29, 5.93, 7.045, level > 1 ? level : 0, [
      true,
      false,
    ]);
  }
  const center = P(east - 0.55, 7.41, 0.135);
  for (let i = 0; i + 1 < apse.length; i++) {
    const [a, b] = [apse[i], apse[i + 1]];
    const m = P(a[0] + 0.123, 6.08, a[1] * 1.035),
      n = P(b[0] + 0.123, 6.08, b[1] * 1.035);
    tri(out, 'tile', m, n, center, tint(tile, ((i % 4) - 1.6) * 0.023));
    quad4(out, 'tile', [m[0], 5.9, m[2]], [n[0], 5.9, n[2]], n, m, tile);
    quad4(
      out,
      'tile',
      [n[0], 5.9, n[2]],
      [m[0], 5.9, m[2]],
      P(a[0] - 0.18, 5.92, a[1]),
      P(b[0] - 0.18, 5.92, b[1]),
      tile,
    );
  }
}

function haloBand(out, pts, slot, y0, y1, color) {
  const k = ring(pts);
  for (let i = 0; i < k.length; i++) {
    const a = k[i],
      b = k[(i + 1) % k.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  }
}

function drumRing(c, r, count) {
  return Array.from({ length: count }, (_, i) => {
    const a = (-(i + 0.5) * Math.PI * 2) / count;
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  });
}

function capRoof(out, pts, center, eave, apex, level, scallop = 0) {
  const base = ring(pts),
    cam = P(center[0], apex, center[1]);
  for (let i = 0; i < base.length; i++) {
    const f = wallFace(base[i], base[(i + 1) % base.length]);
    const profile = scallop ? (level > 1 ? [0, 0.71, 1, 0.71, 0] : [0, 1, 0]) : [0, 0];
    for (let j = 0; j + 1 < profile.length; j++) {
      const x = (f.length * j) / (profile.length - 1),
        z = (f.length * (j + 1)) / (profile.length - 1);
      const a = f.P(x, eave + profile[j] * scallop),
        b = f.P(z, eave + profile[j + 1] * scallop);
      tri(out, 'tile', a, b, cam, tint(tile, (((i * 5 + j) % 7) - 3) * 0.012));
      const d = f.P(x, eave + profile[j] * scallop - 0.17),
        e = f.P(z, eave + profile[j + 1] * scallop - 0.17);
      quad4(out, 'tile', d, e, b, a, tint(tile, -0.047));
      const inside = (p) => p.map((x, i) => (i === 1 ? x : x + (cam[i] - x) * 0.1));
      quad4(out, 'tile', e, d, inside(d), inside(e), tile);
    }
  }
}

function crosses(out, c, y0, y1, level) {
  const f = wallFace(xz([c[0] - 0.46, c[1]]), xz([c[0] + 0.46, c[1]]));
  fbox(out, 'metal', f, 0.424, 0.496, y0, y1, -0.042, 0.042, iron, { bottom: true });
  fbox(out, 'metal', f, 0.113, 0.805, y1 - 0.29, y1 - 0.216, -0.044, 0.044, iron, { bottom: true });
  if (level > 1)
    fbox(out, 'metal', f, 0.24, 0.68, y1 - 0.51, y1 - 0.448, -0.036, 0.036, iron, { bottom: true });
}

function centralCupola(out, level) {
  const count = 8,
    r = 2.37,
    baseY = 11.4,
    eave = 15.24;
  extrude(out, 'brick', ring(drumRing(crown, 2.63, count)), 9.92, baseY, brick);
  for (const f of facadeSet(drumRing(crown, r, count))) {
    const mid = f.length / 2;
    wall(
      out,
      f,
      baseY,
      eave,
      brick,
      'brick',
      level ? { width: 0.47, bottom: 11.93, spring: 13.61, bars: level > 1 } : undefined,
      level,
    );
    const peak = f.P(mid, eave + 0.383);
    tri(out, 'brick', f.P(0, eave), f.P(f.length, eave), peak, brick);
    if (level) {
      archBand(out, f, mid, 11.64, 0.612, 13.69, 0.108, 0.043, level);
      if (level > 1) archBand(out, f, mid, 11.57, 0.722, 13.73, 0.085, 0.049, level);
      for (const y of [11.59, 14.76, 15.015])
        course(out, f, 0.01, f.length - 0.01, y, 0.047, arch, 0.029);
    }
  }
  capRoof(out, drumRing(crown, r + 0.13, count), crown, eave, 17.02, level, 0.48);
  haloBand(out, drumRing(crown, 2.57, count), 'stone', 11.24, 11.41, chalk);
  crosses(out, crown, 16.96, crossTop, level);
}

function eastCupola(out, level) {
  const c = eastDrum,
    count = level > 1 ? 16 : level ? 12 : 8,
    r = 2.41;
  extrude(out, 'brick', ring(drumRing(c, r + 0.19, count)), 7.06, 10.49, brick);
  const faces = facadeSet(drumRing(c, r, count));
  for (const [i, f] of faces.entries()) {
    const hole =
      level && i % 4 === 1
        ? { width: 0.31, bottom: 10.58, spring: 11.79, bars: level > 1 }
        : undefined;
    wall(out, f, 10.48, 13.74, brick, 'brick', hole, level);
    if (level)
      for (const y of [11.17, 12.1, 13.02, 13.52]) {
        if (!hole || y > 11.96)
          course(out, f, 0.012, f.length - 0.012, y, 0.071, i % 3 ? arch : chalk, 0.026);
      }
  }
  for (const [r, y, h] of [
    [2.46, 10.36, 0.145],
    [2.54, 13.52, 0.19],
  ])
    haloBand(out, drumRing(c, r, count), 'brick', y, y + h, arch);
  capRoof(out, drumRing(c, 2.55, count), c, 13.735, 14.61, level);
  crosses(out, c, 14.54, 15.4, level);
}

function belfry(out, level) {
  const shaft = tower.map(([u, v], i) => [i === 0 || i === 3 ? u + 1.18 : u, v]);
  const c = shaft[0].map((_, i) => shaft.reduce((s, p) => s + p[i], 0) / shaft.length);
  const local = ring(shaft);
  for (const [i, a] of local.entries()) {
    const f = wallFace(a, local[(i + 1) % local.length]),
      m = f.length / 2;
    const west = along(f, axis) < -0.87;
    const lo = west
      ? { width: 1.46, bottom: -0.1, spring: 2.11, door: true }
      : level
        ? { width: 0.66, bottom: 3.62, spring: 4.77, bars: level > 1 }
        : undefined;
    wall(out, f, -1.31, 6.42, stone, 'rubble', lo, level);
    wall(
      out,
      f,
      6.42,
      11.74,
      stone,
      'rubble',
      level ? { width: 0.75, bottom: 7.1, spring: 9.18, bars: level > 1 } : undefined,
      level,
    );
    wall(
      out,
      f,
      11.74,
      17.02,
      stone,
      'rubble',
      {
        width: Math.min(1.62, f.length * 0.5),
        bottom: 12.46,
        spring: 14.84,
        passage: true,
        twin: level > 1,
      },
      level,
    );
    if (level) {
      for (const y of [6.16, 9.66, 11.57, 16.75])
        course(out, f, 0.025, f.length - 0.025, y, 0.07, arch, 0.049);
      archBand(out, f, m, 12.39, Math.min(0.99, f.length * 0.295), 14.89, 0.15, 0.055, level);
      if (level > 1)
        archBand(out, f, m, 12.25, Math.min(1.19, f.length * 0.39), 14.89, 0.108, 0.072, level);
    }
    tri(out, 'brick', f.P(0, 17.02), f.P(f.length, 17.02), f.P(m, 17.52), brick);
  }
  const cap = shaft.map((p) => p.map((x, i) => c[i] + (x - c[i]) * 1.07));
  capRoof(out, cap, c, 17.03, 18.51, level, 0.52);
  crosses(out, c, 18.44, towerTop, level);
}

function build(target, level) {
  const out = withFootprintCaps(target);
  lowerBody(out, level);
  uppers(out, level);
  belfry(out, level);
  eastCupola(out, level);
  centralCupola(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
