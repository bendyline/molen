import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { centroid, loft, oculus } from './surveyed-church-geometry.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', graph: 'wood_shou_sugi_ban', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
};
const C = {
  buff: rgb('ab9475'),
  warm: rgb('bba083'),
  adobe: rgb('a68065'),
  dark: rgb('554941'),
  brick: rgb('986d57'),
  plinth: rgb('817b6d'),
  red: rgb('ac6357'),
  grey: rgb('6a6860'),
  cream: rgb('d3c8a4'),
  trim: rgb('bfaa8e'),
};
const xyz = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const offset = ([x, z], [u, v], d) => [x + u * d, z + v * d];
const scaleRing = (r, a, c = centroid(r)) =>
  r.map(([x, z]) => [c[0] + (x - c[0]) * a, c[1] + (z - c[1]) * a]);
const framePoint = ({ origin, axis, cross }, u, v) => offset(offset(origin, axis, u), cross, v);
const dot = (p, o, a) => (p[0] - o[0]) * a[0] + (p[1] - o[1]) * a[1];

function roofShell(out, r, color, wallSlot, wallColor) {
  const { a, b, l, h, ridge, eave, peak, profile, origin, axis, cross } = r;
  const height = (p) => {
    const across = dot(p, origin, cross);
    const along = dot(p, origin, axis);
    const fall = 1 - Math.abs(across - ridge) / ((h - l) * 0.5);
    const end = profile === 'hip' ? Math.min(along - a, b - along) / ((b - a) * 0.14) : 1;
    return eave + Math.max(0, Math.min(fall, end, 1)) * (peak - eave);
  };
  for (const [ring, ...holes] of r.cells) {
    if (!out.addCap('roof', 'metric:uv', ring, holes, height, [0, 1, 0], (p) => p, color))
      throw Error('The roof could not be triangulated');
  }
  const ring = outwardRing(r.ring);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const Q = xyz(q, height(q)),
      P = xyz(p, height(p));
    const aa = xyz(p, eave),
      bb = xyz(q, eave);
    if (Q[1] - bb[1] > 0.0001) tri(out, wallSlot, aa, bb, Q, wallColor);
    if (P[1] - aa[1] > 0.0001) tri(out, wallSlot, aa, Q, P, wallColor);
  }
}

function corridorWindows(out, ring, y, roofY, detail, tone, wallSlot) {
  const run = outwardRing(ring);
  for (const [i, p] of run.entries()) {
    const f = wallFace(p, run[(i + 1) % run.length]);
    if (f.length < 5.4) continue;
    const count = Math.max(1, Math.round(f.length / (detail === 1 ? 8.8 : 6.5)));
    const height = Math.max(2.2, Math.min(3.8, (roofY - y) * 0.34));
    fbox(out, 'trim', f, 0.035, f.length - 0.035, roofY - 0.63, roofY - 0.21, -0.18, 0.22, tone);
    for (let j = 0; j < count; j++) {
      const u = (f.length * (j + 0.5)) / count;
      opening(
        out,
        f,
        u,
        y + (roofY - y) * 0.34,
        Math.min(1.56, (f.length / count) * 0.35),
        height,
        {
          head: wallSlot === 'plaster' ? 'flat' : 'round',
          frame: C.trim,
          glass: C.dark,
          frameWidth: detail > 1 ? 0.14 : 0,
          frameDepth: 0.16,
          sill: detail > 1,
          mullions: detail > 1 ? 1 : 0,
        },
      );
    }
  }
}

function buttress(out, part, eave, tone) {
  const low = outwardRing(part.ring);
  // These rectangles share their axis and vertex winding.
  const upper = outwardRing(part.upper);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(
      out,
      'wall',
      xyz(low[i], part.base),
      xyz(low[j], part.base),
      xyz(upper[j], eave - 0.65),
      xyz(upper[i], eave - 0.65),
      tone,
    );
  }
  out.addCap(
    'trim',
    'metric:uv',
    upper,
    [],
    () => eave - 0.65,
    [0, 1, 0],
    (p) => p,
    C.trim,
  );
}

function belfryArches(out, ring, floor, ceiling, detail, tone) {
  const shell = outwardRing(ring);
  for (const [i, p] of shell.entries()) {
    const f = wallFace(p, shell[(i + 1) % shell.length]);
    if (f.length < 1.5) {
      fbox(out, 'wall', f, 0, f.length, floor, ceiling, -0.5, 0, tone);
      continue;
    }
    const m = f.length * 0.5,
      w = f.length * 0.46,
      L = m - w * 0.5,
      R = m + w * 0.5;
    const sill = floor + 0.19,
      spring = ceiling - w * 0.5 - 0.52;
    if (!detail) {
      for (const [a, b, y, Y] of [
        [0, L, floor, ceiling],
        [R, f.length, floor, ceiling],
        [L, R, spring + w * 0.35, ceiling],
      ])
        quad4(out, 'wall', f.P(a, y), f.P(b, y), f.P(b, Y), f.P(a, Y), tone);
      continue;
    }
    fbox(out, 'wall', f, 0, L, floor, ceiling, -0.68, 0, tone);
    fbox(out, 'wall', f, R, f.length, floor, ceiling, -0.68, 0, tone);
    fbox(out, 'trim', f, L, R, floor, sill, -0.71, 0.028, C.trim);
    const arch = roundArch(w * 0.5, detail > 1 ? 8 : 4).map(([u, y]) => [m + u, spring + y]);
    for (let j = 0; j < arch.length - 1; j++) {
      const [a, y] = arch[j],
        [b, Y] = arch[j + 1];
      quad4(out, 'wall', f.P(a, y), f.P(b, Y), f.P(b, ceiling), f.P(a, ceiling), tone);
      quad4(out, 'trim', f.P(b, Y), f.P(a, y), f.P(a, y, -0.69), f.P(b, Y, -0.69), C.trim);
    }
  }
}

function finial(out, center, y, color, width = 0.94, height = 1.25) {
  const F = facade(center, [1, 0]);
  fbox(out, 'trim', F, -0.085, 0.085, y, y + height, -0.075, 0.075, color);
  fbox(
    out,
    'trim',
    F,
    -width * 0.5,
    width * 0.5,
    y + height * 0.63,
    y + height * 0.77,
    -0.075,
    0.075,
    color,
  );
}

function tower(out, t, detail, tone) {
  const { foot, base, start, top, kind, center } = t,
    H = top - start;
  const stages =
    kind === 'santa'
      ? [0.27, 0.48, 0.67, 0.82]
      : kind === 'paoay'
        ? [0.31, 0.54, 0.76, 0.87]
        : [0.28, 0.51, 0.69, 0.8];
  const pointed = kind === 'miagao-pointed';
  const miagao = kind.startsWith('miagao');
  const wide = miagao ? 0.83 : 0.91;
  const startRing = scaleRing(foot, wide);
  loft(
    out,
    'wall',
    foot,
    [
      [base, 1],
      [start + 0.96, 1],
      [start + H * stages[0], wide],
    ],
    tone,
  );
  if (miagao) {
    const plinth = scaleRing(foot, 1.025);
    loft(
      out,
      'base',
      plinth,
      [
        [base, 1],
        [start + 2.85, 0.95],
      ],
      C.plinth,
    );
    const belt = start + H * stages[0];
    extrude(out, 'trim', scaleRing(foot, wide + 0.091), belt - 0.56, belt - 0.27, C.trim);
  }
  for (let i = 0; i < stages.length - 1; i++) {
    const y = start + H * stages[i],
      next = start + H * stages[i + 1];
    const scale = wide - i * 0.072;
    const ring = scaleRing(foot, scale);
    extrude(out, 'trim', scaleRing(foot, scale + 0.044), y - 0.28, y + 0.23, C.trim);
    belfryArches(out, ring, y + 0.21, next - 0.04, detail, tone);
  }
  const y = start + H * stages.at(-1),
    cut = wide - 0.13;
  extrude(out, 'trim', scaleRing(foot, cut + 0.032), y - 0.33, y + 0.24, C.trim);
  if (pointed) {
    loft(
      out,
      'roof',
      foot,
      [
        [y + 0.22, cut],
        [top - 1.2, 0.035],
      ],
      C.grey,
      true,
    );
  } else if (kind === 'santa' || kind === 'paoay') {
    loft(
      out,
      'roof',
      foot,
      [
        [y + 0.17, cut],
        [y + (top - y) * 0.43, cut * 0.72],
        [top - 1.2, 0.19],
      ],
      C.grey,
      true,
    );
    extrude(out, 'trim', scaleRing(foot, 0.18), top - 1.45, top - 0.96, C.trim);
  } else {
    loft(
      out,
      'roof',
      foot,
      [
        [y + 0.1, cut + 0.055],
        [top - 1.2, 0.11],
      ],
      C.grey,
      true,
    );
  }
  finial(out, center, top - 1.2, C.cream, 1.3, 1.2);
  if (detail > 1) {
    const ring = outwardRing(startRing);
    for (const [i, p] of ring.entries()) {
      const f = wallFace(p, ring[(i + 1) % ring.length]);
      if (f.length > 3)
        opening(out, f, f.length * 0.5, start + H * 0.11, 0.71, 2.3, {
          head: 'round',
          glass: C.dark,
          frame: C.trim,
          frameWidth: 0.12,
          sill: false,
        });
    }
  }
}

function frontispiece(out, s, detail, tone, slot) {
  const { nave, grade, id } = s;
  const paoay = id === 'paoay_church',
    santa = id === 'santa_maria_church_ilocos_sur';
  const f = facade(
    framePoint(nave, nave.a + (paoay ? -0.035 : santa ? -0.29 : 1.42), nave.ridge),
    nave.cross,
  );
  const half = paoay ? 16.82 : santa ? 9.93 : 10.82;
  const y0 = santa ? nave.eave - 10.25 : grade;
  const eave = nave.eave,
    top = nave.peak + (santa ? 0.65 : 0);
  const ridgeHeight = top - eave;
  const cuts = paoay ? 5 : 4;
  for (let i = 0; i < cuts; i++) {
    const w = half * (1 - i / cuts);
    const y = eave + ((ridgeHeight - 0.34) * i) / cuts;
    const y1 = eave + ((ridgeHeight - 0.34) * (i + 1)) / cuts;
    if (!paoay && i === 0) {
      tri(out, slot, f.P(-w, eave, 0.36), f.P(w, eave, 0.36), f.P(0, top, 0.36), tone);
      tri(out, slot, f.P(w, eave, -0.47), f.P(-w, eave, -0.47), f.P(0, top, -0.47), tone);
      quad4(
        out,
        'trim',
        f.P(-w, eave, -0.47),
        f.P(-w, eave, 0.36),
        f.P(0, top, 0.36),
        f.P(0, top, -0.47),
        C.trim,
      );
      quad4(
        out,
        'trim',
        f.P(w, eave, 0.36),
        f.P(w, eave, -0.47),
        f.P(0, top, -0.47),
        f.P(0, top, 0.36),
        C.trim,
      );
      break;
    }
    fbox(out, slot, f, -w, w, y - 0.08, y1, -0.68, 0.46, tone);
    if (detail) fbox(out, 'trim', f, -w - 0.12, w + 0.12, y1 - 0.21, y1, -0.59, 0.59, C.trim);
  }
  fbox(out, slot, f, -half, half, y0 - 0.58, eave, -1.52, 0.35, tone);
  fbox(out, 'trim', f, -half - 0.04, half + 0.04, eave - 0.51, eave - 0.14, -0.62, 0.56, C.trim);
  for (const side of [-1, 1]) {
    for (const u of paoay ? [0.31, 0.58, 0.82, 0.94] : [0.56, 0.93]) {
      const a = side * half * u;
      const w = paoay ? 0.48 : 0.56;
      fbox(
        out,
        slot,
        f,
        a - w,
        a + w,
        y0 - 0.18,
        eave + (paoay ? (1 - u) * 4.8 : 0),
        -0.06,
        1.06,
        tone,
      );
      fbox(
        out,
        'trim',
        f,
        a - w - 0.13,
        a + w + 0.13,
        eave - 0.85,
        eave - 0.48,
        -0.03,
        1.18,
        C.trim,
      );
    }
  }
  opening(out, f, 0, y0 + 0.03, paoay ? 3.68 : santa ? 3.22 : 4.91, paoay ? 6.43 : 5.9, {
    head: 'round',
    frame: C.trim,
    glass: C.dark,
    frameWidth: detail ? 0.32 : 0,
    frameDepth: 0.28,
    d: 0.37,
    sill: false,
  });
  if (detail) {
    for (const u of paoay ? [0] : [-4.9, 4.9]) {
      oculus(out, f, u, eave - 0.14, 0.85, {
        level: detail,
        frame: 'trim',
        border: C.trim,
        panel: 'glass',
        field: C.dark,
        ribs: 0,
        depth: 0.37,
      });
    }
    if (id === 'miagao_church') {
      const stem = eave + 0.21;
      fbox(out, 'trim', f, -0.18, 0.18, stem, top - 0.51, 0.36, 0.69, C.trim);
      for (let i = 1; i < 5; i++) {
        for (const sign of [-1, 1]) {
          const y = stem + i * 0.95;
          tri(
            out,
            'trim',
            f.P(0, y, 0.71),
            f.P(sign * (4.05 - i * 0.55), y - 0.72, 0.71),
            f.P(0, y + 0.28, 0.71),
            C.trim,
          );
        }
      }
      for (let i = -2; i <= 2; i++)
        fbox(
          out,
          'trim',
          f,
          i * 2.36 - 0.25,
          i * 2.36 + 0.25,
          eave - 2.21,
          eave - 1.08,
          0.35,
          0.56,
          C.trim,
        );
    }
  }
}

function hillApproach(out, s, detail) {
  for (const steps of s.stairs) {
    const f = facade(steps.origin, steps.cross);
    const count = detail > 1 ? steps.count : detail ? 18 : 7;
    for (let i = 0; i < count; i++) {
      const y = steps.start + ((steps.end - steps.start) * (i + 1)) / count;
      fbox(
        out,
        'base',
        f,
        -steps.width * 0.5,
        steps.width * 0.5,
        steps.base,
        y,
        (-steps.length * (i + 1)) / count,
        (-steps.length * i) / count,
        C.plinth,
      );
    }
  }
  for (const p of s.terraces) {
    extrude(out, 'base', p.ring, p.base, p.top, C.plinth);
    const f = wallFace(...p.ends);
    fbox(out, 'trim', f, 0, f.length, p.top + 0.84, p.top + 1.04, -0.16, 0.15, C.cream);
    const n = Math.round(f.length / (detail > 1 ? 0.84 : 2.95));
    for (let i = 0; i < n; i++) {
      const u = (f.length * (i + 0.5)) / n;
      fbox(out, 'trim', f, u - 0.14, u + 0.14, p.top, p.top + 0.9, -0.11, 0.12, C.cream);
    }
  }
}

export function buildChurch(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  const { nave, id } = s;
  const paoay = id === 'paoay_church',
    santa = id === 'santa_maria_church_ilocos_sur';
  const tone = paoay ? C.buff : santa ? C.brick : C.adobe;
  const slot = santa ? 'brick' : 'wall';
  for (const [foot, ...holes] of nave.wallPolys ?? [[nave.foot]]) {
    extrude(out, slot, foot, nave.bottom, nave.eave, tone, { holes });
    if (detail) corridorWindows(out, foot, nave.bottom + 0.6, nave.eave, detail, C.trim, slot);
  }
  roofShell(out, nave, paoay ? C.grey : C.red, slot, tone);
  frontispiece(out, s, detail, tone, slot);
  for (const [i, p] of s.parts.entries()) {
    if (p.kind === 'convent') {
      extrude(out, 'plaster', p.ring, p.base, p.eave, C.cream);
      roofShell(out, p, C.red, 'plaster', C.cream);
      if (detail) corridorWindows(out, p.ring, p.grade, p.eave, detail, C.cream, 'plaster');
    } else if (detail || i % 4 < 2) buttress(out, p, nave.eave, tone);
  }
  for (const t of s.towers) tower(out, t, detail, paoay ? C.buff : santa ? C.plinth : C.warm);
  hillApproach(out, s, detail);
}
