import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  painted: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};

const { body, center, stair } = site;
const white = rgb('f1eee3');
const wood = rgb('bcb6a2');
const gray = rgb('b1b0a8');
const plinth = rgb('908f87');
const dark = rgb('55514b');
const tile = rgb('746755');
const eave = 4.17;
const ledge = stair.floorHeight;
const P = ([x, z], y) => [x, y, z];
const tint = (color, f) => color.map((c) => c * f);
const mix = (a, b, t) => a + (b - a) * t;
const interpolate = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const ring = (t) => outwardRing(body.map((v) => interpolate(center, v, t)));
const planes = (r) => r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
const shape = (out, slot, r, h0, h1, color) => extrude(out, slot, r, h0, h1, color);
function mold(out, slot, bands, color, variation = 0) {
  const loops = bands.map(([y, t]) => ring(t).map((p) => P(p, y)));
  for (let j = 1; j < loops.length; j++) {
    const a = loops[j - 1],
      b = loops[j];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      quad4(
        out,
        slot,
        a[i],
        a[k],
        b[k],
        b[i],
        tint(color, 1 + variation * Math.cos(i * 1.4 + j * 0.64)),
      );
    }
  }
  fan(out, slot, loops.at(-1), color);
  fan(out, slot, loops[0].toReversed(), tint(color, 0.83));
}

function podium(out, level) {
  shape(out, 'deck', ring(0.89), -1.72, ledge - 0.22, plinth);
  shape(out, 'deck', ring(0.925), ledge - 0.225, ledge, gray);
  if (level > 0) {
    mold(
      out,
      'painted',
      [
        [ledge - 0.165, 0.927],
        [ledge - 0.118, 0.934],
        [ledge - 0.057, 0.931],
      ],
      white,
    );
  }
  const [backA, backB, toeB, toeA] = stair.baseCorners;
  const pad = [interpolate(center, backA, 0.9), interpolate(center, backB, 0.9)];
  const n = level === 0 ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const t = 1 - i / n,
      a = interpolate(backA, toeA, t),
      b = interpolate(backB, toeB, t);
    const y = mix(stair.footHeight, ledge, (i + 1) / n);
    shape(
      out,
      'deck',
      [pad[0], pad[1], b, a],
      stair.footHeight - 0.33,
      y,
      tint(gray, 0.965 + 0.06 * Math.cos(i * 0.81)),
    );
  }
  if (level < 2) return;
  for (const [toe, back] of [
    [toeA, backA],
    [toeB, backB],
  ]) {
    const f = wallFace(toe, back);
    const start = stair.footHeight + 0.87,
      finish = ledge + 0.86;
    for (let i = 0; i <= 4; i++) {
      const q = 0.07 + i * 0.205;
      const x = f.length * q,
        y = mix(stair.footHeight, ledge, q);
      fbox(
        out,
        'painted',
        f,
        x - 0.021,
        x + 0.021,
        y + 0.09,
        mix(start, finish, q),
        -0.041,
        0.041,
        white,
      );
    }
    const a = f.P(0.02, start, -0.043),
      b = f.P(f.length - 0.01, finish, -0.043);
    const c = f.P(0.02, start, 0.043),
      d = f.P(f.length - 0.01, finish, 0.043);
    const up = ([x, y, z]) => [x, y + 0.055, z];
    quad4(out, 'painted', a, b, up(b), up(a), white);
    quad4(out, 'painted', d, c, up(c), up(d), white);
    quad4(out, 'painted', up(a), up(b), up(d), up(c), white);
  }
}

function bar(out, f, u0, u1, y0, y1, d0, d1, color, level) {
  if (level === 0) {
    quad4(
      out,
      'painted',
      f.P(u0, y0, d1),
      f.P(u1, y0, d1),
      f.P(u1, y1, d1),
      f.P(u0, y1, d1),
      color,
    );
  } else {
    fbox(out, 'painted', f, u0, u1, y0, y1, d0, d1, color, { bottom: true });
  }
}

function verticalLattice(out, f, s, level) {
  const start = s < 0 ? 0.035 : f.length - 0.4;
  const width = 0.365;
  const top = eave - 0.145;
  const d = 0.04;
  const n = level < 2 ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const w = ((width - 0.038) * i) / (n - 1);
    bar(out, f, start + w, start + w + 0.035, ledge + 0.04, top, -0.039, d, white, level);
  }
  const count = [3, 5, 13, 17][level];
  for (let i = 0; i < count; i++) {
    const y = mix(ledge + 0.21, top - 0.07, i / (count - 1));
    bar(
      out,
      f,
      start + 0.035,
      start + width - 0.035,
      y,
      y + (i % 5 === 0 ? 0.045 : 0.027),
      -0.026,
      d + 0.008,
      white,
      level,
    );
  }
  if (level > 0) {
    bar(
      out,
      f,
      start - 0.035,
      start + width + 0.035,
      ledge + 0.04,
      ledge + 0.145,
      -0.078,
      d + 0.04,
      white,
      level,
    );
    bar(
      out,
      f,
      start - 0.025,
      start + width + 0.025,
      top - 0.13,
      top,
      -0.075,
      d + 0.05,
      white,
      level,
    );
  }
}

function railing(out, f, a, b, level) {
  if (b - a < 0.17) return;
  const bottom = ledge + 0.037,
    top = ledge + 0.8;
  for (const [y, w] of [
    [bottom, 0.055],
    [top - 0.055, 0.073],
  ]) {
    bar(out, f, a, b, y, y + w, -0.052, 0.066, white, Math.min(level, 1));
  }
  if (level > 0) {
    bar(out, f, a, b, ledge + 0.342, ledge + 0.377, -0.028, 0.046, white, level);
    bar(out, f, a, b, ledge + 0.545, ledge + 0.575, -0.028, 0.046, white, level);
  }
  const n = Math.max(2, Math.round((b - a) / [0.53, 0.34, 0.25, 0.21][level]));
  for (let i = 0; i <= n; i++) {
    const x = mix(a + 0.031, b - 0.031, i / n);
    bar(out, f, x - 0.018, x + 0.018, bottom + 0.035, top - 0.045, -0.03, 0.05, white, level);
  }
}

function openFrame(out, level) {
  const outlines = ring(0.891);
  const approachCenter = interpolate(stair.baseCorners[0], stair.baseCorners[1], 0.5);
  const planesAt = planes(outlines);
  for (const f of planesAt) {
    verticalLattice(out, f, -1, level);
    verticalLattice(out, f, 1, level);
    const opening = f.normal[0] > 0.9;
    const a = 0.401,
      b = f.length - 0.401;
    if (opening) {
      const offset =
        (approachCenter[0] - f.origin[0]) * f.along[0] +
        (approachCenter[1] - f.origin[1]) * f.along[1];
      railing(out, f, a, offset - 0.63, level);
      railing(out, f, offset + 0.63, b, level);
    } else {
      railing(out, f, a, b, level);
    }
    bar(out, f, 0.025, f.length - 0.025, eave - 0.39, eave - 0.325, -0.046, 0.056, white, level);
    bar(out, f, 0.025, f.length - 0.025, eave - 0.145, eave - 0.07, -0.043, 0.06, white, level);
    if (level < 1) continue;
    const latticeCount = Math.round(f.length / [0.45, 0.32, 0.22, 0.19][level]);
    for (let i = 0; i <= latticeCount; i++) {
      const x = mix(0.075, f.length - 0.075, i / latticeCount);
      bar(
        out,
        f,
        x - 0.018,
        x + 0.018,
        eave - 0.335,
        eave - 0.138,
        -0.018,
        0.041,
        white,
        level === 1 ? 0 : level,
      );
    }
  }
}

function strut(out, a, b, y, width) {
  const f = wallFace(a, b);
  fbox(out, 'painted', f, 0, f.length, y, y + 0.092, -width * 0.5, width * 0.5, tint(wood, 0.91), {
    bottom: true,
  });
}
function roof(out, level) {
  mold(
    out,
    'painted',
    [
      [eave - 0.1, 0.93],
      [eave + 0.04, 1.008],
      [eave + 0.135, 1.022],
    ],
    white,
  );
  mold(
    out,
    'painted',
    [
      [eave + 0.139, 1.021],
      [eave + 0.227, 1.021],
      [eave + 0.24, 1.002],
    ],
    white,
  );
  const profile = [
    [eave + 0.224, 1.02],
    [4.66, 0.869],
    [5.39, 0.68],
    [6.36, 0.452],
    [7.2, 0.24],
    [8.13, 0.024],
  ];
  const bands = level === 0 ? profile.filter((_, i) => i % 2 === 0 || i === 5) : profile;
  mold(out, 'tile', bands, tile, 0.083);
  const base = ring(0.929);
  fan(
    out,
    'painted',
    base.toReversed().map((p) => P(p, eave - 0.105)),
    tint(wood, 0.96),
  );
  if (level > 1) {
    for (const p of base) {
      strut(out, interpolate(center, p, 0.045), p, eave - 0.181, 0.095);
    }
    for (const [i, f] of planes(base).entries()) {
      const c = f.length * 0.5;
      fbox(out, 'painted', f, c - 0.29, c + 0.29, eave - 0.33, eave - 0.285, -0.15, -0.013, wood, {
        bottom: true,
      });
      const light = f.P(c, eave - 0.241, -f.length * 0.31);
      const capRing = outwardRing(
        Array.from({ length: 8 }, (_, k) => {
          const angle = k * Math.PI * 0.25;
          return [light[0] + 0.112 * Math.cos(angle), light[2] + 0.112 * Math.sin(angle)];
        }),
      );
      if (i % 2 === 0)
        shape(out, 'painted', capRing, eave - 0.245, eave - 0.196, tint(white, 1.015));
    }
  }
  const finial = (r) =>
    outwardRing([
      [center[0] - r, center[1] - r],
      [center[0] + r, center[1] - r],
      [center[0] + r, center[1] + r],
      [center[0] - r, center[1] + r],
    ]);
  shape(out, 'metal', finial(0.058), 8.1, 8.27, dark);
  shape(out, 'metal', finial(0.026), 8.25, 8.48, dark);
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  podium(out, level);
  openFrame(out, level);
  roof(out, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
