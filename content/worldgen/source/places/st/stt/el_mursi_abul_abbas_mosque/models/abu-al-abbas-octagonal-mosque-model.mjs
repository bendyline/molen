import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  relief: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  rouge: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  grille: { slot: 'window', graph: 'metal_rosette_screen', roughness: 0.88 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.77, metallic: 0.17 },
};

const g = site.grade;
const cream = rgb('d7c6a9');
const beige = rgb('b7a489');
const pale = rgb('dbd0b8');
const red = rgb('a88472');
const dark = rgb('63594d');
const verdigris = rgb('5e6c5c');
const iron = rgb('55534b');
const tau = Math.PI * 2;

function yBox(out, slot, F, a, b, low, high, d0, d1, color) {
  fbox(out, slot, F, a, b, g + low, g + high, d0, d1, color);
}

function rings(out, slot, center, data, n, tint, cap = true) {
  lathe(
    out,
    slot,
    center,
    data.map(([h, r]) => [g + h, r, r]),
    n,
    tint,
    { capTop: cap },
  );
}

function roundedPoint([x, z], a, h, r) {
  return [x + Math.cos(a) * r, g + h, z + Math.sin(a) * r];
}

function parapet(out, F, L, Y, level) {
  yBox(out, 'relief', F, 0, L, Y - 0.18, Y + 0.09, -0.24, 0.072, pale);
  if (!level || L < 0.8) return;
  yBox(out, 'grille', F, 0, L, Y + 0.08, Y + 0.74, -0.041, 0.039, pale);
  yBox(out, 'relief', F, 0, L, Y + 0.71, Y + 0.87, -0.079, 0.075, pale);
  Y += 0.84;
  const n = Math.max(1, Math.round(L / (level === 1 ? 1.86 : 1.07)));
  const pitch = L / n;
  const b = pitch * 0.23;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * pitch;
    const P = (v, y) => F.P(u + v, g + Y + y, 0.041);
    const w = Math.min(b, 0.28);
    const m = w * 0.72;
    quad4(out, 'relief', P(-w, 0), P(w, 0), P(m, 0.42), P(-m, 0.42), pale);
    tri(out, 'relief', P(-m, 0.42), P(m, 0.42), P(0, 0.72), cream);
    if (level >= 2) {
      quad4(out, 'grille', P(-w, 0.048), P(w, 0.048), P(w, 0.31), P(-w, 0.31), dark);
      yBox(out, 'relief', F, u - w - 0.043, u - w + 0.038, Y + 0.02, Y + 0.38, -0.048, 0.082, pale);
      yBox(out, 'relief', F, u + w - 0.043, u + w + 0.038, Y + 0.02, Y + 0.38, -0.048, 0.082, pale);
    }
  }
}

function faceWork(out, level) {
  if (!level) return;
  const r = outwardRing(site.outline);
  const frames = site.gates.map((p) => ({ F: facade(p.front, p.axis), p }));
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]),
      L = F.length;
    if (L < 1.25) continue;
    parapet(out, F, L, 22.56, level);
    if (L < 4.1) continue;
    const n = Math.max(1, Math.round(L / (level === 1 ? 8.2 : 4.66)));
    for (let j = 0; j < n; j++) {
      const u = (L * (j + 0.5)) / n;
      const [x, , z] = F.P(u, 0);
      const gate = frames.some(({ F: G, p }) => {
        const dx = x - p.front[0],
          dz = z - p.front[1];
        return (
          Math.abs(dx * G.along[0] + dz * G.along[1]) < p.width * 0.5 + 0.64 &&
          Math.abs(dx * G.normal[0] + dz * G.normal[1]) < 0.36
        );
      });
      if (gate) continue;
      if (level >= 2) {
        const half = Math.min(0.97, (L / n) * 0.28);
        for (const v of [-half, half])
          yBox(out, 'relief', F, u + v - 0.075, u + v + 0.075, 0.67, 18.37, 0.002, 0.118, pale);
        for (const y of [3.22, 10.6, 17.53])
          yBox(out, 'rouge', F, u - half, u + half, y, y + 0.123, 0.008, 0.105, red);
      }
      for (const [base, y, width] of [
        [4.14, 2.77, 1.26],
        [12.86, 3.07, 1.36],
      ]) {
        opening(out, F, u, g + base, Math.min((L / n) * 0.51, width), y, {
          head: 'pointed',
          glassSlot: 'grille',
          frameSlot: 'relief',
          glass: dark,
          frame: pale,
          frameWidth: level === 3 ? 0.18 : 0,
          sill: false,
          d: 0.045,
        });
      }
    }
  }
}

function portal(out, p, level) {
  const F = facade(p.front, p.axis);
  const half = p.width * 0.5;
  const spring = p.top - 4.93;
  const rise = 3.27;
  const d = p.depth;
  const top = p.top + 0.041;
  const arch = pointedArch(half, rise, [4, 6, 10, 16][level]);
  for (let i = 1; i < arch.length; i++) {
    const [[a, y], [b, Y]] = arch.slice(i - 1, i + 1);
    const A = F.P(a, g + spring + y, 0),
      B = F.P(b, g + spring + Y, 0);
    const C = F.P(b, g + spring + Y, -d + 0.034),
      D = F.P(a, g + spring + y, -d + 0.034);
    quad4(out, 'stone', A, B, F.P(b, g + top, 0), F.P(a, g + top, 0), cream);
    quad4(out, 'relief', D, C, B, A, i % 2 ? pale : beige);
    if (level >= 2) {
      const rim = 1.112;
      quad4(
        out,
        i % 3 === 0 ? 'rouge' : 'relief',
        F.P(a, g + spring + y, 0.068),
        F.P(b, g + spring + Y, 0.068),
        F.P(b * rim, g + spring + Y * rim, 0.073),
        F.P(a * rim, g + spring + y * rim, 0.073),
        i % 3 === 0 ? red : pale,
      );
    }
  }
  yBox(out, 'stone', F, -half, half, top, 22.39, -d + 0.03, 0, cream);
  if (!level) return;
  const jamb = half * 0.49;
  yBox(out, 'door', F, -jamb, jamb, 0.24, 4.52, -d + 0.029, -d + 0.083, rgb('4b3c30'));
  yBox(out, 'rouge', F, -jamb - 0.15, jamb + 0.15, 4.52, 4.68, -d + 0.024, -d + 0.117, red);
  for (const s of [-1, 1]) {
    const u = s * (half + 0.19);
    yBox(out, 'relief', F, u - 0.19, u + 0.19, 0.24, spring, -0.07, 0.15, pale);
    yBox(out, 'rouge', F, u - 0.24, u + 0.24, 0.25, 1.05, -0.078, 0.19, red);
  }
  const corners = [-0.63, 0, 0.63];
  if (level >= 2) {
    for (const t of corners) {
      const u = t * half;
      opening(out, F, u, g + spring * 0.6, half * 0.49, Math.min(3.37, spring * 0.32), {
        head: 'pointed',
        glassSlot: 'grille',
        frameSlot: 'relief',
        glass: dark,
        frame: pale,
        frameWidth: 0.123,
        sill: false,
        d: -d + 0.075,
      });
    }
  }
}

function dome(out, p, level) {
  const base = p.base;
  const radius = p.radius;
  const drum = base + 2.81;
  const span = p.crown - drum;
  const shell = [
    [drum, radius],
    [drum + span * 0.28, radius * 0.995],
    [drum + span * 0.54, radius * 0.883],
    [drum + span * 0.78, radius * 0.62],
    [drum + span * 0.934, radius * 0.28],
    [p.crown, 0.12],
  ];
  const n = [8, 12, 20, 28][level];
  if (!level) {
    rings(
      out,
      'relief',
      p.center,
      [[base - 0.46, radius], [drum, radius], shell[2], shell[4], shell[5]],
      n,
      cream,
    );
  } else {
    rings(
      out,
      'stone',
      p.center,
      [
        [base - 0.45, radius + 0.15],
        [base + 0.46, radius + 0.16],
        [base + 0.6, radius - 0.03],
      ],
      n,
      pale,
    );
    rings(out, 'relief', p.center, shell, n, cream);
    rings(
      out,
      'relief',
      p.center,
      [
        [drum - 0.37, radius + 0.02],
        [drum - 0.27, radius + 0.16],
        [drum - 0.02, radius + 0.16],
      ],
      n,
      pale,
      false,
    );
    const posts = level === 1 ? 10 : 14;
    for (let i = 0; i < posts; i++) {
      const a = (tau * i) / posts;
      const [x, , z] = roundedPoint(p.center, a, 0, radius * 0.91);
      const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      const half = level === 1 ? 0.19 : 0.25;
      yBox(out, 'stone', F, -half, half, base + 0.52, drum - 0.15, -0.25, 0.18, cream);
      if (level >= 2) {
        yBox(
          out,
          'relief',
          F,
          -half - 0.07,
          half + 0.07,
          drum - 0.53,
          drum - 0.25,
          -0.26,
          0.22,
          pale,
        );
      }
    }
    if (level === 3) {
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14,
          w = tau / 28;
        const low = roundedPoint(p.center, a, drum + 0.28, radius + 0.022);
        const right = roundedPoint(p.center, a + w, drum + span * 0.28, radius + 0.023);
        const high = roundedPoint(p.center, a, drum + span * 0.53, radius * 0.895);
        const left = roundedPoint(p.center, a - w, drum + span * 0.28, radius + 0.022);
        beamPath(out, 'relief', [low, right, high, left], 0.061, 0.052, pale, true);
      }
    }
  }
  const F = facade(p.center, site.axis);
  yBox(out, 'iron', F, -0.037, 0.037, p.crown - 0.04, p.crown + 0.69, -0.036, 0.037, iron);
}

function minaret(out, level) {
  const p = site.minaret,
    C = p.center;
  extrude(out, 'stone', p.ring, g + 0.21, g + 24.6, pale);
  const n = level >= 2 ? 16 : 8;
  const shape = [
    [23.51, 2.83],
    [25.25, 2.57],
    [34.3, 2.39],
    [35.15, 3.02],
    [36.43, 3.1],
    [37.35, 2.39],
    [46.5, 2.27],
    [47.51, 2.94],
    [49.08, 3.1],
    [50.29, 2.02],
    [57.8, 1.88],
    [58.97, 2.57],
    [60.06, 2.62],
    [64.6, 2.51],
    [65.42, 2.26],
    [67.03, 1.55],
    [69.12, 1.41],
  ];
  if (!level) {
    rings(out, 'stone', C, shape, n, cream);
  } else {
    rings(out, 'stone', C, shape.slice(0, 13), n, cream);
    rings(out, 'relief', C, shape.slice(13), n, cream);
    const count = level === 1 ? 8 : 10;
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count;
      const [x, , z] = roundedPoint(C, a, 0, 1.78);
      const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      yBox(out, 'relief', F, -0.16, 0.16, 60.02, 64.61, -0.19, 0.188, pale);
      if (level >= 2) {
        yBox(out, 'relief', F, -0.27, 0.27, 60.02, 60.5, -0.21, 0.203, pale);
        yBox(out, 'relief', F, -0.26, 0.26, 64.21, 64.61, -0.23, 0.224, pale);
      }
    }
    if (level >= 2) {
      const sid = outwardRing(p.ring);
      for (let i = 0; i < sid.length; i++) {
        const F = wallFace(sid[i], sid[(i + 1) % sid.length]);
        if (F.length < 3.1) continue;
        opening(out, F, F.length * 0.5, g + 18.09, 0.76, 2.88, {
          head: 'pointed',
          glassSlot: 'grille',
          frameSlot: 'relief',
          glass: dark,
          frame: pale,
          frameWidth: level === 3 ? 0.094 : 0,
          sill: false,
        });
      }
    }
  }
  rings(
    out,
    'iron',
    C,
    [
      [68.94, 1.41],
      [69.37, 1.45],
      [70.5, 0.93],
      [71.53, 0.105],
    ],
    n,
    verdigris,
  );
  const F = facade(C, p.axis);
  yBox(out, 'iron', F, -0.065, 0.065, 71.36, p.top, -0.062, 0.064, iron);
}

function build(out, level) {
  const model = withFootprintCaps(out);
  extrude(model, 'ashlar', site.outline, site.foundation, g + 0.23, beige);
  for (const r of site.body) extrude(model, 'stone', r, g + 0.22, g + 22.54, cream);
  extrude(model, 'stone', site.outline, g + 22.39, g + 22.68, cream);
  const h = 24.35;
  rings(
    model,
    'stone',
    site.center,
    [
      [22.49, 5.83],
      [23.29, 5.81],
      [h, 5.56],
    ],
    8,
    pale,
  );
  for (const p of site.domes) dome(model, p, level);
  for (const p of site.gates) portal(model, p, level);
  faceWork(model, level);
  minaret(model, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
