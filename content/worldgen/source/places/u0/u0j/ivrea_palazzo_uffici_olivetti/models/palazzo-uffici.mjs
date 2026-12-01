import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.96 },
  trim: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#e7eff2', roughness: 0.47 },
  pave: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
};
const C = {
  stone: rgb('bdbab2'),
  light: rgb('d2cfc6'),
  exposed: rgb('a19c90'),
  edge: rgb('97958d'),
  metal: rgb('aaa9a2'),
  dark: rgb('5b6164'),
  rail: rgb('70797a'),
  gray: rgb('8c8c84'),
  glass: rgb('708089'),
  shade: rgb('586269'),
  bright: rgb('94a0a0'),
  blinds: rgb('949186'),
  glassCap: rgb('8fabb2'),
  roof: rgb('a5a6a1'),
  floor: rgb('b9b7ae'),
  hex: rgb('a5a79d'),
};
const { plan, porchGrid } = site;
const wingSets = [
  [0, 1, 2, 3, 4, 5, 20],
  [6, 7, 8, 9, 10, 11],
  [12, 13, 14, 15, 16, 17, 18, 19],
];
const centerIds = [5, 6, 11, 12, 19, 20];
const wings = wingSets.map((ids) => outwardRing(ids.map((i) => plan[i])));
const center = outwardRing(centerIds.map((i) => plan[i]));
const edge0 = plan[17],
  edge1 = plan[18],
  span0 = Math.hypot(edge1[0] - edge0[0], edge1[1] - edge0[1]);
const porchAxis = wallFace(edge0, edge1);
const porchWidth = 22.45,
  porchA = span0 - 25.3,
  porchB = porchA + porchWidth;
const levelStart = 4.33,
  story = 3.19,
  lastLevel = 6,
  mainRoof = levelStart + lastLevel * story + 0.66;
function shade(color, seed, a = 0.09) {
  const w = 1 + a * ((Math.imul(seed + 57, 0x3c4f91ad) >>> 16) / 32767 - 1);
  return color.map((v) => v * w);
}
function polySlab(out, slot, outline, bottom, top, tint) {
  const ring = outwardRing(outline);
  const points = earcut(ring.flat());
  const p = (i, y) => [ring[i][0], y, ring[i][1]];
  for (let i = 0; i < points.length; i += 3) {
    const [a, b, c] = points.slice(i, i + 3);
    const [A, B, D] = [ring[a], ring[b], ring[c]];
    const ccw = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) > 0;
    if (ccw) {
      tri(out, slot, p(a, top), p(c, top), p(b, top), tint);
      tri(out, slot, p(a, bottom), p(b, bottom), p(c, bottom), tint);
    } else {
      tri(out, slot, p(a, top), p(b, top), p(c, top), tint);
      tri(out, slot, p(a, bottom), p(c, bottom), p(b, bottom), tint);
    }
  }
  for (let i = 0; i < ring.length; i++) {
    const k = (i + 1) % ring.length;
    quad4(out, slot, p(i, bottom), p(k, bottom), p(k, top), p(i, top), tint);
  }
}
const shrink = (ring, f) => {
  const avg = ring[0].map((_, i) => ring.reduce((s, p) => s + p[i], 0) / ring.length);
  return ring.map((p) => p.map((v, i) => avg[i] + (v - avg[i]) * f));
};
function face(out, F, slot, a, b, bot, top, depth, col) {
  if (b - a < 0.002 || top - bot < 0.002) return;
  quad4(
    out,
    slot,
    F.P(a, bot, depth),
    F.P(b, bot, depth),
    F.P(b, top, depth),
    F.P(a, top, depth),
    col,
  );
}
function glassBay(out, F, a, b, low, high, d, seed, stage) {
  face(
    out,
    F,
    'glass',
    a,
    b,
    low,
    high,
    d,
    shade(
      seed % 11 === 1 ? C.bright : seed % 9 === 0 ? C.blinds : seed % 4 === 0 ? C.shade : C.glass,
      seed,
      0.15,
    ),
  );
  if (stage >= 2) {
    const trim = 0.034;
    const mid = (a + b) * 0.5,
      bar = low + (high - low) * 0.43;
    for (const u of stage === 2 ? [mid] : [a + 0.04, mid, b - 0.04])
      face(out, F, 'metal', u - trim, u + trim, low, high, d + 0.022, C.metal);
    for (const y of stage === 2 ? [bar] : [low + 0.031, bar, high - 0.022])
      face(out, F, 'metal', a, b, y - trim, y + trim, d + 0.022, C.metal);
    if (stage === 3 && seed % 23 === 0) {
      quad4(
        out,
        'glass',
        F.P(a + 0.062, bar, d + 0.048),
        F.P(mid - 0.039, bar, d + 0.048),
        F.P(mid - 0.039, high - 0.021, d + 0.184),
        F.P(a + 0.06, high - 0.021, d + 0.184),
        shade(C.bright, seed, 0.07),
      );
    }
  }
}
function officeElevation(out, F, stage, wing, i) {
  const w = F.length,
    floor = levelStart,
    roof = mainRoof;
  const panel = shade(C.stone, wing * 183 + i * 14, 0.071);
  const bays = Math.max(1, Math.round(w / 3.69));
  if (w < 8.2) {
    if (stage === 0) face(out, F, 'stone', 0, w, floor, roof - 0.42, 0, panel);
    else fbox(out, 'stone', F, 0, w, floor, roof - 0.42, -0.055, 0, panel);
    if (stage > 0 && w > 2.7)
      for (let j = 0; j < lastLevel; j++) {
        const y = floor + j * story,
          wid = w * 0.46;
        glassBay(
          out,
          F,
          (w - wid) / 2,
          (w + wid) / 2,
          y + 0.58,
          y + 2.74,
          0.025,
          i * 71 + j * 569,
          stage,
        );
      }
    return;
  }
  // Recess glass behind structural stone piers and the shallow graphite brise-soleil.
  face(out, F, 'stone', 0, w, floor, roof - 0.32, -0.83, panel);
  for (let j = 0; j < lastLevel; j += stage === 0 ? 2 : 1) {
    const y = floor + j * story,
      dusk = shade(C.dark, i * 719 + j * 193 + wing * 23, 0.094);
    const fascia = stage === 0 ? 0.064 : 0.133;
    if (stage >= 2) fbox(out, 'metal', F, 0, w, y + 0.03, y + 0.47, -0.72, fascia, dusk);
    else face(out, F, 'metal', 0, w, y + 0.03, y + 0.47, fascia, dusk);
    if (stage === 0) {
      face(
        out,
        F,
        'glass',
        0.17,
        w - 0.17,
        y + 0.53,
        y + 6.07,
        -0.715,
        shade(C.glass, i * 21 + j * 92, 0.09),
      );
    } else {
      const row = stage === 1 ? Math.ceil(bays * 0.51) : bays;
      for (let k = 0; k < row; k++) {
        const span = w / row,
          a = k * span,
          b = (k + 1) * span,
          fin = k === 0 ? 0.21 : 0.143;
        glassBay(
          out,
          F,
          a + fin,
          b - 0.113,
          y + 0.57,
          y + 2.95,
          -0.69,
          149 * k + 17 * j + 89 * i + 419 * wing,
          stage,
        );
        if (stage === 3)
          fbox(out, 'stone', F, a, a + fin, y + 0.48, y + story - 0.022, -0.71, 0.065, panel);
        else
          face(
            out,
            F,
            'stone',
            a,
            a + fin,
            y + 0.48,
            y + story - 0.022,
            stage === 2 ? 0.05 : -0.72,
            panel,
          );
        if (stage >= 2)
          face(
            out,
            F,
            'concrete',
            a + fin,
            b - 0.04,
            y + 0.48,
            y + 0.556,
            -0.01,
            shade(C.edge, 19 * k + 419 * i, 0.13),
          );
      }
    }
  }
  if (stage !== 0)
    fbox(
      out,
      'stone',
      F,
      0,
      w,
      roof - 0.758,
      roof - 0.274,
      -0.148,
      0.088,
      shade(C.light, i * 45 + wing * 71, 0.033),
    );
}
function wallBase(out, F, stage, I) {
  const w = F.length;
  const isPorch = (F.origin === edge0 || F.origin === edge1) && Math.abs(w - span0) < 0.03;
  const reversed = F.origin === edge1;
  const a = reversed ? w - porchB : porchA,
    b = reversed ? w - porchA : porchB;
  const runs = isPorch
    ? [
        [0, a],
        [b, w],
      ]
    : [[0, w]];
  for (const [from, to] of runs) {
    face(out, F, 'concrete', from, to, -5.17, levelStart, 0, shade(C.exposed, I * 72, 0.1));
    if (stage > 0) {
      for (let j = 0; j <= 1; j++) {
        const y = -0.67 + j * 2.62;
        for (let k = 1; k < Math.floor((to - from) / 4.37); k++) {
          const t = from + 4.37 * k;
          glassBay(
            out,
            F,
            t - 0.79,
            t + 0.79,
            y,
            y + 1.79,
            0.014,
            245 * I + 11 * k + 17 * j,
            stage,
          );
        }
      }
    }
  }
  if (!isPorch) return;
  const inset = -6.12;
  face(out, F, 'stone', a, b, -4.18, levelStart - 0.04, inset, C.gray);
  for (const t of [a, b]) {
    const A = F.P(t, -4.12, inset),
      B = F.P(t, -4.12, 0),
      C = F.P(t, levelStart, 0),
      D = F.P(t, levelStart, inset);
    quad4(out, 'stone', ...(t === a ? [A, B, C, D] : [B, A, D, C]), shade(colorStone, 17 * I));
  }
  for (const [j, t] of [a + 2.2, (a + b) * 0.5, b - 2.24].entries()) {
    const p = F.P(t, 0, -0.68);
    lathe(
      out,
      'stone',
      [p[0], p[2]],
      [
        [-3.68, 0.421, 0.421],
        [-3.41, 0.455, 0.455],
        [levelStart - 0.14, 0.423, 0.423],
      ],
      stage < 2 ? 6 : 12,
      shade(C.light, I * 113 + j * 73, 0.045),
    );
  }
  const panels = stage === 0 ? 4 : 8;
  for (let j = 0; j < panels; j++) {
    const t = a + 1.8 + (j * (b - a - 3.6)) / panels,
      w = (b - a - 3.6) / panels;
    glassBay(out, F, t + 0.035, t + w - 0.05, -2.3, 1.32, inset + 0.014, j * 51 + 17, stage);
  }
  const place = (u, d) => {
    const [x, , z] = F.P(u, 0, d);
    return [x, z];
  };
  for (let i = 0; i < porchGrid.length - 1; i++) {
    const [A, B] = porchGrid[i],
      [C, D] = porchGrid[i + 1];
    const shade0 = shade(colorStone, 113 + i * 17, 0.047);
    tri(out, 'pave', A, B, D, shade0);
    tri(out, 'pave', A, D, C, shade0);
    const toe = (p) => [p[0], p[1] - 0.19, p[2]];
    quad4(out, 'pave', toe(B), toe(D), D, B, shade0);
  }
  if (stage >= 1) {
    const darkBase = [
      place(a + 9.19, -5.56),
      place(a + 12.49, -5.56),
      place(a + 13.25, -4.85),
      place(a + 9.19, -4.27),
    ];
    polySlab(out, 'stone', darkBase, -2.73, 3.86, C.hex);
    if (stage >= 2)
      for (let j = 0; j < 6; j++) {
        const [x0, z0] = place(a + 9.29 + (j % 2) * 0.84, -4.24 - 0.084 * (j % 3)),
          [x1, z1] = place(a + 9.67 + (j % 2) * 0.87, -4.25 - 0.084 * (j % 3));
        beam(
          out,
          'pave',
          [x0, -1.53 + j * 0.55, z0],
          [x1, -1.42 + j * 0.55, z1],
          0.049,
          0.057,
          C.light,
        );
      }
  }
}
const colorStone = C.stone;
function penthouse(out, ring, stage, index) {
  const inset = shrink(ring, 0.745);
  polySlab(out, 'trim', inset, mainRoof - 0.018, mainRoof + 0.214, C.roof);
  for (const [i, a] of inset.entries()) {
    const F = wallFace(a, inset[(i + 1) % inset.length]);
    face(
      out,
      F,
      'metal',
      0,
      F.length,
      mainRoof + 0.17,
      mainRoof + 2.68,
      0,
      shade(C.dark, index * 33 + i * 53, 0.061),
    );
    if (stage > 0 && F.length > 13) {
      const n = Math.round(F.length / 3.28);
      for (let j = 0; j < n; j++)
        glassBay(
          out,
          F,
          (j * F.length) / n + 0.07,
          ((j + 1) * F.length) / n - 0.07,
          mainRoof + 0.67,
          mainRoof + 2.55,
          0.043,
          index * 21 + j * 137,
          stage,
        );
    }
  }
  polySlab(out, 'trim', inset, mainRoof + 2.67, mainRoof + 2.98, shade(C.roof, index * 19, 0.046));
}
function build(out, stage) {
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length];
    const same = outwardRing(plan)[0] === plan[0];
    const F = same ? wallFace(a, b) : wallFace(b, a);
    wallBase(out, F, stage, i);
  }
  polySlab(out, 'concrete', plan, levelStart - 0.51, levelStart + 0.016, C.edge);
  for (const [i, ring] of wings.entries()) {
    for (const [j, p] of ring.entries())
      officeElevation(out, wallFace(p, ring[(j + 1) % ring.length]), stage, i, j);
    polySlab(out, 'trim', shrink(ring, 1.011), mainRoof - 0.32, mainRoof + 0.124, C.roof);
    penthouse(out, ring, stage, i);
  }
  for (const [i, a] of center.entries()) {
    const F = wallFace(a, center[(i + 1) % center.length]);
    face(out, F, 'stone', 0, F.length, levelStart, mainRoof + 0.31, -0.045, C.light);
    if (F.length > 6)
      for (let j = 0; j < lastLevel; j++) {
        const y = levelStart + j * story;
        glassBay(out, F, 1.12, F.length - 1.12, y + 0.48, y + 2.91, 0.104, i * 33 + j * 19, stage);
      }
  }
  polySlab(out, 'trim', center, mainRoof + 0.21, mainRoof + 0.56, C.edge);
  const monitor = shrink(center, 0.48);
  for (const [i, a] of monitor.entries()) {
    const F = wallFace(a, monitor[(i + 1) % monitor.length]);
    fbox(
      out,
      'glass',
      F,
      0,
      F.length,
      mainRoof + 0.52,
      mainRoof + 3.25,
      -0.109,
      0,
      shade(C.glassCap, i * 53),
    );
    if (stage > 0)
      fbox(out, 'metal', F, 0.032, 0.139, mainRoof + 0.53, mainRoof + 3.29, -0.051, 0.09, C.dark);
  }
  polySlab(out, 'glass', monitor, mainRoof + 3.24, mainRoof + 3.43, C.glassCap);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
