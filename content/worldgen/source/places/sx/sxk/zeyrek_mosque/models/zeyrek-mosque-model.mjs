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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  glass: {
    slot: 'window',
    name: 'zeyrek-deep-openings',
    localRef: 'palette:#ffffff',
    roughness: 0.72,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.2 },
};

const C = {
  brick: rgb('b28973'),
  darkBrick: rgb('a37a63'),
  band: rgb('baa891'),
  stucco: rgb('d0b7a0'),
  cream: rgb('c8b59b'),
  recess: rgb('9d8270'),
  roof: rgb('8d9190'),
  gray: rgb('828886'),
  lead: rgb('a2a3a0'),
  dark: rgb('615e56'),
  shade: rgb('776d64'),
  glass: rgb('777975'),
};
const F = facade(site.frame.origin, site.frame.axis),
  P = F.P;
const xz = ([x, , z]) => [x, z];
const facing = (f, d) => f.normal[0] * d[0] + f.normal[1] * d[1];
const faces = (ring) => {
  const r = outwardRing(ring);
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};
function panel(out, slot, f, a, b, y, h, d, t) {
  quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, h, d), f.P(a, h, d), t);
}
function profile(out, slot, center, rings, n, tint, capTop = true) {
  lathe(
    out,
    slot,
    center,
    rings.map(([h, r]) => [h, r, r]),
    n,
    tint,
    { capTop },
  );
}
function arch(out, f, u, y, w, h, level, offset = 0.027, tint = C.shade) {
  if (level === 0) {
    panel(out, 'glass', f, u - w / 2, u + w / 2, y, y + h, offset, tint);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'round',
    d: offset,
    glassSlot: 'glass',
    glass: tint,
    frameSlot: 'brick',
    frame: C.brick,
    frameWidth: level === 3 ? 0.082 : 0,
    frameDepth: offset + 0.085,
    mullions: level === 3 && w > 0.8 ? 1 : 0,
    transoms: level === 3 ? 1 : 0,
    mullionColor: C.cream,
  });
}
function archCourse(out, f, u, spring, r, rise, level, d, c) {
  const steps = level >= 3 ? 10 : level === 2 ? 7 : 4;
  const pts = roundArch(r, steps),
    p = f.P;
  for (let j = 1; j < pts.length; j++) {
    const [a, b] = pts[j - 1],
      [x, z] = pts[j];
    const v = (b / r) * rise,
      h = (z / r) * rise;
    quad4(
      out,
      'brick',
      p(u + a, spring + v, d),
      p(u + x, spring + h, d),
      p(u + x * 1.085, spring + h * 1.098, d + 0.015),
      p(u + a * 1.085, spring + v * 1.098, d + 0.015),
      c,
    );
  }
}
function pilasters(out, f, lo, hi, j, level) {
  const w = level === 3 ? 0.22 : 0.184;
  for (const u of [0.23, f.length - 0.23]) {
    panel(out, 'plaster', f, u - w, u + w, lo, hi, 0.047, j ? C.cream : C.recess);
    if (level >= 2)
      panel(out, 'stone', f, u - 0.254, u + 0.254, hi - 0.36, hi - 0.18, 0.061, C.cream);
  }
}
function compound(out, level) {
  for (const { ring, eave, foot, tone, v0, v1 } of site.sections) {
    const slot = tone === 2 ? 'plaster' : 'brick',
      tint = tone === 2 ? C.stucco : C.brick;
    extrude(out, slot, ring, foot, eave, tint, { topSlot: 'roof', topColor: C.roof });
    if (level === 0) continue;
    for (const f of faces(ring)) {
      const L = f.length,
        east = facing(f, F.along) > 0.34,
        west = facing(f, F.along) < -0.85;
      const v = F.normal.reduce((sum, x, i) => sum + x * xz(f.P(L * 0.5, 0))[i], 0);
      if (L < 1.36 || Math.min(Math.abs(v - v0), Math.abs(v - v1)) < 0.018) continue;
      if (west && v < 27.08) continue;
      if (east && v < 22) {
        const n = Math.max(1, Math.round(L / [0, 4.27, 2.72, 2.58][level]));
        for (let j = 0; j < n; j++) {
          const u = (L * (j + 0.5)) / n;
          arch(out, f, u, 2.1, Math.min((L / n) * 0.53, 1.13), 2.98, level, 0.03, C.dark);
          arch(
            out,
            f,
            u,
            eave - 4.29,
            Math.min((L / n) * 0.45, 1.01),
            2.51,
            level,
            0.031,
            C.recess,
          );
          if (level >= 2) {
            archCourse(
              out,
              f,
              u,
              eave - 2.92,
              Math.min((L / n) * 0.45, 0.78),
              1.59,
              level,
              0.058,
              C.darkBrick,
            );
            panel(
              out,
              'plaster',
              f,
              u - (L / n) * 0.45,
              u - (L / n) * 0.39,
              0.27,
              eave - 0.46,
              0.041,
              C.cream,
            );
          }
        }
        pilasters(out, f, -0.47, eave - 0.42, tone, level);
      } else if (L >= 2.6) {
        const n = Math.max(1, Math.round(L / (level === 1 ? 5.7 : 3.9)));
        for (let j = 0; j < n; j++) {
          const u = (L * (j + 0.5)) / n;
          arch(
            out,
            f,
            u,
            eave * 0.2,
            Math.min((L / n) * 0.35, 0.93),
            Math.min(eave * 0.41, 3.65),
            level,
          );
          if (level >= 2 && tone === 2)
            archCourse(
              out,
              f,
              u,
              eave * 0.47,
              Math.min((L / n) * 0.44, 1.01),
              1.4,
              level,
              0.047,
              C.darkBrick,
            );
        }
      }
      panel(out, 'stone', f, 0, L, eave - 0.261, eave + 0.059, 0.046, C.band);
      if (level >= 2) {
        const offsets =
          tone === 2 ? [1.28, 3.18, eave - 1.07] : [1.04, 2.12, 3.34, 4.84, 6.11, eave - 1.08];
        for (const y of offsets)
          panel(out, 'stone', f, 0.023, L - 0.023, y, y + 0.09, 0.011, C.band);
      }
    }
  }
}

function westNarthex(out, level) {
  const f = wallFace(xz(P(-15.53, 0, -23.15)), xz(P(-15.82, 0, 27.1)));
  const n = 7,
    L = f.length / n;
  for (let i = 0; i < n; i++) {
    const a = i * L,
      b = a + L,
      u = (a + b) * 0.5,
      v = i * L - 23.15;
    const base = 0.02,
      high = v > 6.8 ? 13.34 : 11.6,
      rise = i % 3 === 0 ? 1.35 : 1.53;
    const pts = roundArch(L * 0.5, [2, 4, 6, 9][level]);
    const maxSpan = rise / (L * 0.5);
    panel(out, 'brick', f, a, b, base, high, 0.21, C.brick);
    for (let j = 1; j < pts.length; j++) {
      const [k, y] = pts[j - 1],
        [w, z] = pts[j];
      const p = f.P,
        h = high + y * maxSpan,
        g = high + z * maxSpan,
        x = u + k,
        t = u + w;
      const a = p(x, high, 0.213),
        b = p(t, high, 0.213),
        c = p(t, g, 0.213),
        d = p(x, h, 0.213);
      if (j === 1) tri(out, 'brick', a, b, c, C.brick);
      else if (j === pts.length - 1) tri(out, 'brick', a, b, d, C.brick);
      else quad4(out, 'brick', a, b, c, d, C.brick);
      quad4(out, 'roof', p(x, h, 0.22), p(t, g, 0.22), p(t, g, -4.61), p(x, h, -4.61), C.gray);
    }
    if (level >= 1) {
      archCourse(out, f, u, high - 0.06, L * 0.5 - 0.31, rise * 0.92, level, 0.264, C.darkBrick);
      arch(out, f, u, 1.02, 1.72, 2.47, level, 0.242, C.dark);
      arch(out, f, u, 5.12, 2.03, 3.27, level, 0.248, C.recess);
      for (const q of [a + 0.12, b - 0.12])
        panel(out, 'stone', f, q - 0.1, q + 0.1, 0.03, high - 0.1, 0.258, C.band);
    }
    if (level >= 2) {
      for (let j = 0; j < 9; j++) {
        const y = 0.77 + j * 0.89;
        panel(out, 'stone', f, a + 0.12, b - 0.12, y, y + 0.082, 0.231, C.band);
      }
    }
  }
}

function southGable(out, level) {
  const u = 3.36,
    w = 4.62,
    eave = 13.28,
    rise = 2.69,
    front = 27.21,
    back = 15.19;
  const shape = roundArch(w, [4, 6, 9, 13][level]);
  for (let i = 1; i < shape.length; i++) {
    const [a, h] = shape[i - 1],
      [b, g] = shape[i];
    const h0 = eave + (h / w) * rise,
      h1 = eave + (g / w) * rise;
    for (const depth of [front, back]) {
      const ring = [
        P(u + a, eave, depth),
        P(u + b, eave, depth),
        P(u + b, h1, depth),
        P(u + a, h0, depth),
      ];
      if (i === 1) ring.pop();
      if (i === shape.length - 1) ring.splice(2, 1);
      if (depth === back) ring.reverse();
      if (ring.length === 3) tri(out, 'plaster', ...ring, C.stucco);
      else quad4(out, 'plaster', ...ring, C.stucco);
    }
    quad4(
      out,
      'roof',
      P(u + a, h0, front),
      P(u + b, h1, front),
      P(u + b, h1, back),
      P(u + a, h0, back),
      C.lead,
    );
  }
  if (level >= 1) {
    arch(out, F, u, 9.11, 1.36, 5.43, level, front + 0.016, C.dark);
    archCourse(out, F, u, 13.34, w - 0.44, rise - 0.26, level, front + 0.045, C.darkBrick);
  }
}

function dome(out, D, level) {
  const { center, r, base, spring, rise } = D;
  const n = [9, 15, 24, 36][level];
  const drum = [
    [base - 0.01, r * 0.92],
    [base + 0.38, r * 0.985],
    [spring - 0.35, r * 0.985],
    [spring - 0.1, r * 1.026],
    [spring, r],
  ];
  profile(out, 'brick', center, level === 0 ? [drum[0], drum[2], drum.at(-1)] : drum, n, C.brick);
  const shell = [
    [0, 1],
    [0.14, 0.995],
    [0.35, 0.941],
    [0.57, 0.823],
    [0.76, 0.65],
    [0.916, 0.4],
    [1, 0],
  ];
  const steps = (level <= 1 ? shell.filter((_, i) => i % 2 === 0) : shell).map(([h, a]) => [
    spring + h * rise,
    r * a,
  ]);
  profile(out, 'roof', center, steps, n, C.roof);
  if (level >= 1) {
    const count = level === 1 ? 7 : level === 2 ? 9 : 12;
    for (let i = 0; i < count; i++) {
      const theta = (i * 2 * Math.PI) / count,
        dx = Math.cos(theta),
        dz = Math.sin(theta);
      const face = facade([center[0] + dx * r * 0.986, center[1] + dz * r * 0.986], [dz, -dx]);
      const clear = spring - base - 1.17;
      const y = base + 0.49,
        w = r * 0.25;
      arch(out, face, 0, y, w, Math.min(clear, 2.74), level, 0.039, C.dark);
      if (level >= 2) {
        panel(out, 'stone', face, -w * 0.66, w * 0.66, y - 0.13, y - 0.038, 0.044, C.cream);
        const phi = theta + 0.027;
        const node = ([y, r], a) => [
          center[0] + (r + 0.033) * Math.cos(a),
          y,
          center[1] + (r + 0.033) * Math.sin(a),
        ];
        for (let j = 1; j < steps.length - 1; j++)
          quad4(
            out,
            'roof',
            node(steps[j - 1], theta),
            node(steps[j - 1], phi),
            node(steps[j], phi),
            node(steps[j], theta),
            C.lead,
          );
      }
    }
  }
}

function minaret(out, level) {
  const { center, grade, top } = site.minaret;
  const n = [7, 11, 17, 23][level];
  const pedestal = [
    [grade - 0.36, 1.46],
    [grade + 3.8, 1.46],
    [grade + 4.73, 0.87],
    [grade + 5.36, 0.66],
  ];
  profile(out, 'brick', center, pedestal, level === 0 ? 6 : 8, C.brick);
  profile(
    out,
    'brick',
    center,
    [
      [grade + 5.29, 0.665],
      [16.53, 0.63],
      [22.26, 0.47],
    ],
    n,
    C.darkBrick,
  );
  const c = [
    [15.77, 0.615],
    [15.87, 0.74],
    [16.05, 0.77],
    [16.28, 0.95],
    [16.48, 1.05],
    [16.55, 1.12],
    [17.04, 1.1],
    [17.15, 1.14],
    [17.23, 1.04],
  ];
  profile(out, 'stone', center, level === 0 ? [c[0], c[3], c[5], c.at(-1)] : c, n, C.cream);
  if (level >= 2) {
    const k = level === 2 ? 7 : 11;
    for (let i = 0; i < k; i++) {
      const a = (i * Math.PI * 2) / k,
        x = center[0] + Math.cos(a) * 1.07,
        z = center[1] + Math.sin(a) * 1.07;
      profile(
        out,
        'stone',
        [x, z],
        [
          [16.55, 0.05],
          [17.16, 0.048],
          [17.23, 0.057],
        ],
        4,
        C.band,
      );
    }
  }
  profile(
    out,
    'roof',
    center,
    [
      [22.16, 0.5],
      [22.37, 0.57],
      [23.39, 0.43],
      [25.58, 0.105],
      [top - 0.3, 0.032],
    ],
    n,
    C.gray,
  );
  profile(
    out,
    'metal',
    center,
    [
      [top - 0.44, 0.055],
      [top - 0.14, 0.068],
      [top, 0.024],
    ],
    5,
    C.dark,
  );
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  compound(out, level);
  westNarthex(out, level);
  southGable(out, level);
  for (const D of site.domes) dome(out, D, level);
  minaret(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
