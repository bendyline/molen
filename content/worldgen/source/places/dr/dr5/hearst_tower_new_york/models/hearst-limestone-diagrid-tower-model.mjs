import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.89 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.38, metallic: 0.13 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.07 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.89 },
};

const C = {
  stone: rgb('baab8b'),
  trim: rgb('d5c5a1'),
  glass: rgb('667b89'),
  recess: rgb('4f636a'),
  steel: rgb('dddeda'),
  roof: rgb('777974'),
};
const S = site.shaft;
const F = facade(site.origin, site.axis);
const g = site.grade;
const y = (h) => g + h;
const plan = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const w = S.width,
  d = S.depth;

function perimeter(c, inset = 0) {
  const a = w - inset,
    b = d - inset;
  return [
    [-a + c, b],
    [a - c, b],
    [a, b - c],
    [a, -b + c],
    [a - c, -b],
    [-a + c, -b],
    [-a, -b + c],
    [-a, b - c],
  ];
}

function glazing(out, low, high, h0, h1) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const A = F.P(low[i][0], y(h0), low[i][1]),
      B = F.P(low[j][0], y(h0), low[j][1]);
    const Ctop = F.P(high[j][0], y(h1), high[j][1]),
      D = F.P(high[i][0], y(h1), high[i][1]);
    const [a, b, c] = B.map((v, k) => v - A[k]),
      [p, q, r] = Ctop.map((v, k) => v - A[k]);
    const n = normalize([b * r - c * q, c * p - a * r, a * q - b * p]);
    const tangent = normalize([a, 0, c]);
    out.addQuad(
      'glass',
      'metric:uv',
      [A, B, Ctop, D],
      n,
      [A, B, Ctop, D].map(([x, h, z]) => [
        ((x - site.origin[0]) * tangent[0] + (z - site.origin[1]) * tangent[2]) / 3.43,
        (h - g) / 4.125,
      ]),
      i % 2 ? C.recess : C.glass,
    );
  }
}

/** The ribbons are on the four flat exterior walls and follow their folding edges. */
function ribbon(out, W, a, b, width, inset = 0.059) {
  const du = b[0] - a[0],
    dv = b[1] - a[1];
  const length = Math.hypot(du, dv);
  const nu = (-dv * width) / (2 * length),
    nv = (du * width) / (2 * length);
  quad4(
    out,
    'steel',
    W.P(a[0] - nu, y(a[1] - nv), inset),
    W.P(b[0] - nu, y(b[1] - nv), inset),
    W.P(b[0] + nu, y(b[1] + nv), inset),
    W.P(a[0] + nu, y(a[1] + nv), inset),
    C.steel,
  );
}

function diagrid(out, mesh, detail) {
  const base = perimeter(0.18);
  const skirt = perimeter(0.23, 1.28);
  glazing(out, skirt, skirt, site.podium.height - 0.012, S.base);
  glazing(out, skirt, base, S.base - 0.32, S.base);
  for (const i of [0, 2, 4, 6]) {
    const W = wallFace(plan(...base[i]), plan(...base[i + 1]));
    fbox(out, 'steel', W, 0, W.length, y(S.base - 0.48), y(S.base + 0.23), -0.15, 0.17, C.steel);
    if (detail)
      for (const u of [W.length / 3, (W.length * 2) / 3]) {
        fbox(
          out,
          'steel',
          W,
          u - 0.36,
          u + 0.36,
          y(site.podium.height - 0.02),
          y(S.base - 0.36),
          -1.36,
          0.035,
          C.steel,
        );
      }
  }
  const h = Array.from({ length: 9 }, (_, i) => S.base + i * S.step).concat(S.top);
  const cuts = h.map((_, i) => (i % 2 && i < h.length - 1 ? S.notch : 0.18));
  const rings = cuts.map((c) => perimeter(c));
  const grid = cuts.map((_, i) => (i % 2 ? [0, 1 / 6, 0.5, 5 / 6, 1] : [0, 1 / 3, 2 / 3, 1]));
  for (let j = 0; j < h.length - 1; j++) {
    glazing(out, rings[j], rings[j + 1], h[j], h[j + 1]);
    for (const i of [0, 2, 4, 6]) {
      const a = base[i],
        b = base[i + 1];
      const W = wallFace(plan(...a), plan(...b));
      const u = (t, level) => cuts[level] - 0.18 + (W.length - 2 * (cuts[level] - 0.18)) * t;
      for (const a of grid[j])
        for (const b of grid[j + 1]) {
          if (Math.abs(a - b) > 1 / 6 + 0.0001) continue;
          if (a === b && a !== 0 && a !== 1) continue;
          ribbon(out, W, [u(a, j), h[j]], [u(b, j + 1), h[j + 1]], 0.86);
        }
      if (detail > 0 || j % 2 === 0) {
        ribbon(
          out,
          W,
          [u(0, j), h[j] + 0.11],
          [u(1, j), h[j] + 0.11],
          j === 0 ? 0.51 : 0.264,
          0.053,
        );
      }
    }
  }
  const top = rings.at(-1).map((p) => plan(...p));
  extrude(mesh, 'steel', top, y(S.top - 0.31), y(S.top), C.steel, {
    topSlot: 'roof',
    topColor: C.roof,
  });
}

function historicBase(out, mesh, detail) {
  const p = site.podium;
  extrude(mesh, 'trim', site.outline, site.foundation, y(0.25), C.trim);
  extrude(mesh, 'stone', site.outline, y(0.25), y(p.height), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (!detail) return;
  for (const W of courtyardWalls(site.outline)) {
    if (W.length < 4.3) continue;
    for (const [h, a] of [
      [p.baseCourse, 0.18],
      [p.upperLedge, 0.24],
      [p.height - 0.47, 0.22],
    ]) {
      fbox(out, 'trim', W, 0, W.length, y(h - 0.096), y(h + 0.18), -0.035, a, C.trim);
    }
    const n = Math.max(1, Math.round(W.length / 3.89));
    for (let j = 0; j < n; j++) {
      const u = (W.length * (j + 0.5)) / n;
      const width = Math.min(1.89, (W.length / n) * 0.53);
      opening(out, W, u, y(0.3), Math.min(width * 1.19, (W.length / n) * 0.71), 4.01, {
        frame: C.trim,
        frameWidth: detail > 1 ? 0.16 : 0,
        glass: C.recess,
        mullions: detail > 1 ? 1 : 0,
        transoms: detail > 1 ? 1 : 0,
        sill: false,
      });
      for (const h of [6.62, 11.12, 15.59, 20.22, 26.04]) {
        opening(out, W, u, y(h), width * (h > 25 ? 0.81 : 1), h > 25 ? 2.76 : 3.21, {
          frame: C.trim,
          frameWidth: detail > 2 ? 0.115 : 0,
          glass: C.recess,
          mullions: detail > 1 ? 1 : 0,
          transoms: detail > 2 ? 1 : 0,
          mullionColor: C.steel,
          sill: detail > 1,
        });
      }
      if (detail > 1 && j + 1 < n) {
        const pilaster = (W.length * (j + 1)) / n;
        fbox(
          out,
          'stone',
          W,
          pilaster - 0.157,
          pilaster + 0.157,
          y(4.63),
          y(24.61),
          0.025,
          0.16,
          C.trim,
        );
      }
    }
  }
  for (const i of [2, 5, 8, 11]) {
    const [x, z] = site.outline[i];
    const W = facade([x, z], site.axis);
    fbox(out, 'trim', W, -0.56, 0.56, y(2.43), y(30.71), -0.53, 0.53, C.trim);
    if (detail > 1) {
      fbox(out, 'trim', W, -0.66, 0.66, y(26.03), y(26.51), -0.67, 0.67, C.trim);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [y(30.64), 0.47, 0.47],
          [y(31.03), 0.56, 0.56],
          [y(31.66), 0.37, 0.37],
          [y(32.33), 0.29, 0.29],
          [y(32.56), 0.085, 0.085],
        ],
        8,
        C.trim,
      );
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  historicBase(out, mesh, detail);
  diagrid(out, mesh, detail);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
