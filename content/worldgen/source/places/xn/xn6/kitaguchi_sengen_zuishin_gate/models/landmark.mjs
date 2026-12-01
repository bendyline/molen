import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../gate-plan.json' with { type: 'json' };

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_vertical', roughness: 0.91 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
};

const { across, front } = fit;
const P = (u, y, v) => [across[0] * u + front[0] * v, y, across[1] * u + front[1] * v];
const F = { P };
const box = (out, slot, u, U, y, Y, v, V, tint) => fbox(out, slot, F, u, U, y, Y, v, V, tint);
const red = rgb('844236'),
  darkRed = rgb('6a4438'),
  clay = rgb('995640'),
  slate = rgb('98a3a6'),
  coal = rgb('414340'),
  timber = rgb('5e5146'),
  fabric = rgb('b8afa0'),
  stone = rgb('908d82'),
  moss = rgb('79776a'),
  antiqued = rgb('807c6c');
const floor = 0.99,
  eave = 5.64,
  ridge = 8.1;

function tileRoof(out, detail) {
  const r = [0, 0.13, 0.27, 0.43, 0.62, 0.81, 1];
  const tiles = [2, 6, 30, 44][detail];
  const divisions = detail < 2 ? tiles : tiles * 2;
  const ends = Array.from({ length: divisions + 1 }, (_, i) => (2 * i) / divisions - 1);
  const roof = (t, s, sign, lift = 0) =>
    P(
      t * (6.32 - 1.67 * Math.min(s / 0.43, 1)),
      eave +
        (ridge - eave) * (0.53 * s + 0.47 * s * s) +
        0.29 * Math.pow(Math.abs(t), 6) * (1 - s) +
        lift * (1 - 0.56 * s),
      sign * (5.49 * (1 - s)),
    );
  const face = (a, b, c, d) => {
    const vertices = normalFor(a, b, c)[1] > 0 ? [a, b, c, d] : [a, d, c, b];
    const uv = vertices.map(([x, , z]) => [
      x * across[0] + z * across[1],
      x * front[0] + z * front[1],
    ]);
    out.addQuad('tile', 'metric:uv', vertices, normalFor(...vertices), uv, slate);
  };
  for (const side of [-1, 1]) {
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1],
        b = ends[i];
      const ribA = detail >= 2 && i % 2 === 0 ? 0.038 : 0,
        ribB = detail >= 2 && i % 2 === 1 ? 0.038 : 0;
      for (let j = 1; j < r.length; j++)
        face(
          roof(a, r[j - 1], side, ribA),
          roof(b, r[j - 1], side, ribB),
          roof(b, r[j], side, ribB),
          roof(a, r[j], side, ribA),
        );
    }
    const fascia = (detail === 0 ? [-1, 0, 1] : [-1, -0.78, -0.44, 0, 0.44, 0.78, 1]).map((t) => {
      const p = roof(t, 0, side);
      p[1] -= 0.16;
      return p;
    });
    beamPath(out, 'wood', fascia, 0.16, 0.26, timber);
  }
  for (const end of [-1, 1])
    for (let j = 1; j < r.length; j++) {
      const s = r[j - 1],
        S = r[j];
      const a = roof(end, s, -1),
        b = roof(end, s, 1),
        c = roof(end, S, 1),
        d = roof(end, S, -1);
      if (s < 0.43) face(a, b, c, d);
      else if (S === 1) tri(out, 'wood', a, ...(end < 0 ? [b, c] : [c, b]), darkRed);
      else quad4(out, 'wood', ...(end < 0 ? [a, b, c, d] : [a, d, c, b]), darkRed);
    }
  beam(out, 'tile', P(-4.78, ridge + 0.15, 0), P(4.78, ridge + 0.15, 0), 0.25, 0.33, coal);
}

function gate(out, detail) {
  const frontSteps = detail === 0 ? 3 : 6;
  for (let i = 0; i < frontSteps; i++) {
    const top = 0.08 + ((floor - 0.08) * (i + 1)) / frontSteps;
    box(
      out,
      'granite',
      -4.73,
      4.73,
      -0.56,
      top,
      3.29,
      7.68 - ((i + 1) * 3.0) / frontSteps,
      i % 3 === 0 ? moss : stone,
    );
  }
  const backSteps = detail === 0 ? 3 : 7;
  for (let i = 0; i < backSteps; i++) {
    const top = -0.34 + ((floor + 0.34) * (i + 1)) / backSteps;
    box(
      out,
      'granite',
      -2.03,
      2.03,
      -0.6,
      top,
      -7.78 + ((i + 1) * 3.35) / backSteps,
      -3.81,
      i % 3 === 0 ? moss : stone,
    );
  }
  box(out, 'granite', -5.35, 5.35, -0.63, floor, -4.41, 4.71, stone);
  const inner = 1.94;
  for (const v of [-3.88, 3.88])
    for (const u of [-4.88, -inner, inner, 4.88]) {
      box(out, 'granite', u - 0.37, u + 0.37, 0.86, 1.16, v - 0.36, v + 0.36, moss);
      box(out, 'wood', u - 0.22, u + 0.22, 1.1, 5.27, v - 0.23, v + 0.23, red);
      for (let k = 0; k < 3; k++) {
        const w = 0.27 + k * 0.11,
          y = 4.91 + k * 0.22;
        box(out, 'wood', u - w, u + w, y, y + 0.2, v - w, v + w, k === 1 ? darkRed : clay);
      }
    }
  for (const side of [-1, 1]) {
    const v = side * 3.88;
    box(out, 'wood', -5.18, 5.18, 4.36, 5.55, v - 0.1, v + 0.1, darkRed);
    for (const [y, Y, tint] of [
      [4.32, 4.59, darkRed],
      [4.67, 5.03, red],
      [5.3, 5.56, timber],
    ])
      box(out, 'wood', -5.38, 5.38, y, Y, v - 0.31, v + 0.31, tint);
    for (const [u, U] of [
      [-4.8, -2.2],
      [2.2, 4.8],
    ]) {
      box(out, 'wood', u, U, floor, 1.64, v - 0.26, v + 0.27, darkRed);
      box(out, 'wood', u, U, 3.81, 4.29, v - 0.18, v + 0.16, timber);
      const bars = detail < 1 ? 4 : 11;
      for (let i = 1; i < bars; i++) {
        const q = u + ((U - u) * i) / bars;
        box(out, 'wood', q - 0.043, q + 0.043, 1.62, 3.82, v - 0.16, v + 0.16, timber);
      }
    }
  }
  for (const u of [-4.88, -inner, inner, 4.88])
    box(out, 'wood', u - 0.21, u + 0.21, 5.19, 5.61, -4.1, 4.1, timber);
  for (const side of [-1, 1]) {
    const u = side * 4.87;
    box(out, 'wood', u - 0.105, u + 0.105, floor, 4.29, -3.73, 3.73, darkRed);
  }
  tileRoof(out, detail);
  if (detail > 0) {
    box(out, 'trim', -0.32, 0.32, 4.51, 5.42, 4.11, 4.19, antiqued);
    if (detail >= 2) {
      for (let i = 0; i < 15; i++) {
        const x = -4.78 + i * 0.67;
        beam(out, 'trim', P(x, 4.63, 4.22), P(x + 0.11, 4.74, 4.22), 0.036, 0.041, antiqued);
        beam(out, 'trim', P(x + 0.11, 4.74, 4.22), P(x + 0.24, 4.68, 4.22), 0.036, 0.041, antiqued);
      }
      for (const [u, U] of [
        [-4.36, -2.34],
        [2.33, 4.41],
      ])
        for (let x = u; x < U - 0.13; x += 0.4)
          box(out, 'trim', x, x + 0.32, 3.83, 4.36, 4.078, 4.104, fabric);
    }
  }
}

export const buildSkyline = (out) => gate(out, 0);
export const buildDistrict = (out) => gate(out, 1);
export const buildStreet = (out) => gate(out, 2);
export const buildCloseup = (out) => gate(out, 3);
export const buildMaster = buildCloseup;
