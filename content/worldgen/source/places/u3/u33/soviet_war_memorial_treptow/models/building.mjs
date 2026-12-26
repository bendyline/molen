/**
 * Soviet War Memorial in Treptower Park, Berlin (1949): the two lowered flags of red granite with the
 * kneeling soldiers, the terrace and stairs down to the sunken field, five hedged grave plots with
 * their wreaths, sixteen white sarcophagi beside grass graves, and the grass mound with its long stair,
 * the round mausoleum and the bronze soldier carrying a child over a broken swastika.
 *
 * Frame (footprint.json): the origin is the axis of the mausoleum, +Z runs down the field to the flags,
 * so the soldier faces +Z. Y = 0 is the graded ground of the sunken field. Plan positions are the mapped
 * ones; heights follow the published totals (mound, mausoleum and statue about 30 m, flags 14 m).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import {
  beam,
  cross,
  loft,
  normalize,
  sphere,
  torus,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  red: { slot: 'wall', graph: 'stone_granite', roughness: 0.72 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.25 },
};

const PAVE = rgb('a39d92'),
  PAVE_LIGHT = rgb('b9b3a6'),
  MOSAIC = rgb('7d5f57'),
  GRANITE = rgb('9b978d'),
  GRANITE_DARK = rgb('7c7972');
const GRASS = rgb('66734a'),
  GRASS_DARK = rgb('5b6943'),
  HEDGE = rgb('3d4f33');
const STONE = rgb('d3ccba'),
  STONE_SHADE = rgb('b3ab97'),
  PATINA = rgb('8fb3a0');
const MARBLE = rgb('d6d3ca'),
  RELIEF = rgb('c3c0b5');
const RED = rgb('7d5550'),
  RED_DARK = rgb('644340'),
  RED_LIGHT = rgb('8b625c');
const BRONZE = rgb('4a3a30'),
  BRONZE_LIGHT = rgb('66513f'),
  GRILLE = rgb('2c2623');

const FIELD = 0.35; // paving of the sunken field over the graded ground
const SIDE = 1; // terraces with the sarcophagi
const GATE = 2.3; // terrace of the flags
const MOUND = 8.6; // platform on the mound
const pick = (detail, ...values) => values[detail];

/** A rounded limb through points [x, y, z, r], drawn with rings square to its path. */
function limb(out, slot, points, sides, color) {
  const rings = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)];
    const t = normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const across = normalize(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0]));
    const other = cross(t, across);
    return Array.from({ length: sides }, (_, k) => {
      const w = (k / sides) * 2 * Math.PI;
      const c = Math.cos(w) * p[3],
        s = Math.sin(w) * p[3];
      return [0, 1, 2].map((q) => p[q] + across[q] * c + other[q] * s);
    });
  });
  // Triangles: where a limb bends sharply its sides are warped.
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      tri(out, slot, rings[j][i], rings[j][k], rings[j + 1][k], color);
      tri(out, slot, rings[j][i], rings[j + 1][k], rings[j + 1][i], color);
    }
  fan(out, slot, rings[0].slice().reverse(), color);
  fan(out, slot, rings.at(-1), color);
}

/** Elliptical rings [y, rx, rz, cx, cz] about a moving centre, seen counterclockwise from outside. */
function body(out, slot, [ox, oy, oz], layers, sides, color) {
  loft(
    out,
    slot,
    layers.map(([y, rx, rz, cx = 0, cz = 0]) =>
      Array.from({ length: sides }, (_, i) => {
        const a = -(i / sides) * 2 * Math.PI;
        return [ox + cx + rx * Math.cos(a), oy + y, oz + cz + rz * Math.sin(a)];
      }),
    ),
    color,
  );
}

/** The cloak: a thick sheet from one side round the back to the other, open in front. */
function cloak(out, slot, [ox, oy, oz], layers, steps, color) {
  const ring = ([y, rx, rz, open, thick, cz = 0]) => {
    const at = (t, k) => {
      const a = Math.PI / 2 + open + t * (2 * Math.PI - 2 * open);
      return [ox + (rx - k) * Math.cos(a), oy + y, oz + cz + (rz - k) * Math.sin(a)];
    };
    const outer = Array.from({ length: steps + 1 }, (_, i) => at(i / steps, 0));
    const inner = Array.from({ length: steps + 1 }, (_, i) => at(i / steps, thick));
    return { outer, inner };
  };
  const rings = layers.map(ring);
  for (let j = 0; j + 1 < rings.length; j++) {
    const a = rings[j],
      b = rings[j + 1];
    for (let i = 0; i < steps; i++) {
      quad4(out, slot, a.outer[i + 1], a.outer[i], b.outer[i], b.outer[i + 1], color);
      quad4(out, slot, a.inner[i], a.inner[i + 1], b.inner[i + 1], b.inner[i], color);
    }
    quad4(out, slot, a.outer[0], a.inner[0], b.inner[0], b.outer[0], color);
    quad4(out, slot, a.inner[steps], a.outer[steps], b.outer[steps], b.inner[steps], color);
  }
  const first = rings[0],
    last = rings.at(-1);
  for (let i = 0; i < steps; i++) {
    quad4(out, slot, first.outer[i], first.outer[i + 1], first.inner[i + 1], first.inner[i], color);
    quad4(out, slot, last.outer[i + 1], last.outer[i], last.inner[i], last.inner[i + 1], color);
  }
}

/** The bronze soldier, 12 m, on the drum at height y. */
function liberator(out, y, detail) {
  const o = [0, y, 0];
  const at = (x, h, z, r) => [x, y + h, z, r];
  if (detail === 0) {
    body(out, 'bronze', o, [[0, 2.3, 2.3], [1.4, 1.9, 1.8], [5.5, 1.7, 1.4], [9.4, 1.6, 1], [10.2, 0.5, 0.5], [12, 0.45, 0.5]], 6, BRONZE);
    return;
  }
  const n = pick(detail, 5, 6, 8, 14),
    m = pick(detail, 4, 5, 6, 10);
  // The mound of rubble and the smashed emblem under his boot.
  body(out, 'bronze', o, [[-0.1, 2.45, 2.45], [0.45, 2.4, 2.4], [0.9, 1.95, 1.9, -0.1, 0.1], [1.5, 1.35, 1.2, 0, 0.1]], n, BRONZE);
  beam(out, 'bronze', at(0.1, 1.2, 1.35).slice(0, 3), at(1.95, 1.75, 0.9).slice(0, 3), 0.75, 0.6, BRONZE_LIGHT);
  beam(out, 'bronze', at(1.75, 0.5, 0.9).slice(0, 3), at(2.05, 3.1, 0.5).slice(0, 3), 0.6, 0.7, BRONZE);
  if (detail > 1) {
    beam(out, 'bronze', at(-1.9, 0.5, 0.9).slice(0, 3), at(-0.6, 1.5, 1.5).slice(0, 3), 0.65, 0.55, BRONZE);
    beam(out, 'bronze', at(-1.2, 0.7, -1.5).slice(0, 3), at(0.8, 1.1, -1.7).slice(0, 3), 0.7, 0.6, BRONZE);
  }
  // Legs: the right one straight, the left one stepping up on the rubble.
  limb(out, 'bronze', [at(-0.6, 1.2, 0.35, 0.46), at(-0.62, 3.4, 0.1, 0.56), at(-0.5, 5, 0, 0.72), at(-0.4, 6.4, 0, 0.8)], m, BRONZE);
  limb(out, 'bronze', [at(0.72, 1.7, 0.95, 0.44), at(0.72, 3, 0.95, 0.52), at(0.68, 4.2, 1, 0.62), at(0.5, 5.4, 0.5, 0.78), at(0.35, 6.4, 0.1, 0.8)], m, BRONZE_LIGHT);
  if (detail > 1)
    for (const [x, h, z] of [[-0.62, 1.2, 0.75], [0.75, 1.75, 1.35]])
      body(out, 'bronze', [x, y + h, z], [[-0.25, 0.42, 0.75], [0.1, 0.4, 0.7], [0.4, 0.3, 0.4, 0, -0.2]], m, BRONZE);
  // Tunic, belt, chest, neck and head.
  body(out, 'bronze', o, [[5.1, 1.3, 1], [6.2, 1.18, 0.92], [7, 1.02, 0.82], [7.05, 1.12, 0.9], [7.3, 1.12, 0.9], [7.35, 1.02, 0.82], [8.6, 1.28, 0.92], [9.4, 1.42, 0.8], [9.85, 0.75, 0.6], [10, 0.42, 0.44]], n, BRONZE_LIGHT);
  body(out, 'bronze', o, [[9.9, 0.4, 0.44], [10.25, 0.4, 0.44, 0, 0.04], [10.4, 0.46, 0.54, 0, 0.12], [10.9, 0.55, 0.62, 0, 0.08], [11.4, 0.57, 0.6, 0, 0.04], [11.7, 0.42, 0.44]], n, detail > 1 ? BRONZE_LIGHT : BRONZE);
  // His hair: a cap over the crown and the back of the head.
  body(out, 'bronze', o, [[10.85, 0.42, 0.4, 0, -0.26], [11.3, 0.62, 0.58, 0, -0.16], [11.62, 0.6, 0.68, 0, -0.02], [11.86, 0.44, 0.5, 0, -0.02], [12, 0.22, 0.26]], n, BRONZE);
  if (detail === 3) {
    beam(out, 'bronze', at(0, 10.95, 0.62).slice(0, 3), at(0, 11.25, 0.72).slice(0, 3), 0.16, 0.22, BRONZE);
    beam(out, 'bronze', at(-0.32, 11.3, 0.62).slice(0, 3), at(0.32, 11.3, 0.62).slice(0, 3), 0.1, 0.12, BRONZE);
  }
  // Cloak over both shoulders, hanging to the calves, its collar thrown back over the right one.
  cloak(
    out,
    'bronze',
    o,
    [
      [2.3, 2.25, 1.85, 0.95, 0.22, -0.25],
      [4.6, 2.05, 1.6, 0.95, 0.24, -0.2],
      [7, 1.85, 1.35, 0.9, 0.26, -0.1],
      [9, 1.75, 1.15, 0.85, 0.3, -0.05],
      [9.75, 1.15, 0.85, 0.8, 0.35, -0.05],
    ],
    pick(detail, 6, 8, 12, 24),
    BRONZE,
  );
  if (detail > 1) {
    if (detail === 3)
      for (const w of [0.12, 0.65, 1.2, 1.75, 2.3, 2.85, 3.4, 3.95]) {
        const p = (h, rx, rz, cz) => [rx * Math.cos(w + Math.PI / 2 + 1.08), y + h, cz + rz * Math.sin(w + Math.PI / 2 + 1.08)];
        limb(out, 'bronze', [[...p(2.32, 2.24, 1.84, -0.25), 0.17], [...p(4.6, 2.04, 1.59, -0.2), 0.15], [...p(7, 1.84, 1.34, -0.1), 0.12], [...p(9, 1.7, 1.1, -0.05), 0.07]], 5, BRONZE_LIGHT);
      }
    body(out, 'bronze', [-0.95, y + 9.7, -0.2], [[-0.35, 0.75, 0.65], [0.1, 1.05, 0.85], [0.5, 1.2, 0.95, -0.15, -0.1], [0.62, 1, 0.8, -0.15, -0.1]], n, BRONZE_LIGHT);
  }
  // Right arm with the lowered sword across the rubble.
  limb(out, 'bronze', [at(-1.3, 9.2, 0.1, 0.5), at(-1.72, 7.7, 0.15, 0.44), at(-1.8, 7.1, 0.25, 0.42), at(-1.6, 6, 0.8, 0.34), at(-1.52, 5.6, 1, 0.36)], m, BRONZE_LIGHT);
  beam(out, 'bronze', at(-1.62, 6.3, 0.95).slice(0, 3), at(-1.32, 5, 1.25).slice(0, 3), 0.2, 0.22, BRONZE);
  beam(out, 'bronze', at(-1.75, 4.95, 1.2).slice(0, 3), at(-0.9, 5.15, 1.3).slice(0, 3), 0.2, 0.24, BRONZE);
  beam(out, 'bronze', at(-1.34, 5.05, 1.25).slice(0, 3), at(0.25, 0.05, 2.6).slice(0, 3), 0.44, 0.16, BRONZE);
  // The child on his left arm, holding on to his chest.
  body(out, 'bronze', [0.98, y, 0.62], [[7.3, 0.5, 0.42], [8, 0.52, 0.46], [8.9, 0.46, 0.4], [9.35, 0.3, 0.28], [9.5, 0.16, 0.16]], m, BRONZE_LIGHT);
  sphere(out, 'bronze', [0.82, y + 9.85, 0.68], [0.42, 0.46, 0.44], BRONZE_LIGHT, pick(detail, 4, 5, 8, 12), pick(detail, 3, 3, 5, 8));
  limb(out, 'bronze', [at(1.35, 9.2, 0, 0.48), at(1.75, 7.9, 0.1, 0.42), at(1.6, 7.35, 0.6, 0.38), at(0.85, 7.35, 1.05, 0.3)], m, BRONZE);
  if (detail > 1) {
    limb(out, 'bronze', [at(0.75, 9.1, 0.95, 0.15), at(0.3, 9.15, 1.05, 0.14), at(-0.05, 9.3, 0.95, 0.12)], 5, BRONZE_LIGHT);
    for (const [x, z] of [[0.85, 0.9], [1.2, 0.8]])
      limb(out, 'bronze', [at(x, 7.4, z, 0.2), at(x + 0.05, 6.8, z + 0.1, 0.17), at(x + 0.02, 6.1, z - 0.05, 0.13)], 5, BRONZE_LIGHT);
  }
}

/** A soldier kneeling on one knee with his helmet off, facing local +Z turned by `side` to the axis. */
function kneeling(out, [x, y, z], side, detail) {
  const at = (u, h, w, r) => [x + side * w, y + h, z - side * u, r];
  const n = pick(detail, 5, 6, 8, 12);
  const P = (u, h, w) => at(u, h, w).slice(0, 3);
  abox(out, 'bronze', [x - 1, y, z - 0.9], [x + 1, y + 0.25, z + 0.9], BRONZE);
  const oval = (layers, color) =>
    loft(
      out,
      'bronze',
      layers.map(([h, r, q, w = 0]) =>
        Array.from({ length: n }, (_, i) => {
          const a = -(i / n) * 2 * Math.PI;
          return [x + side * w + q * Math.cos(a), y + h, z + r * Math.sin(a)];
        }),
      ),
      color,
    );
  oval([[0.25, 0.85, 0.75, -0.35], [1, 0.72, 0.6, -0.3], [1.7, 0.6, 0.45, -0.2], [2.4, 0.72, 0.45, -0.05], [2.85, 0.5, 0.35, 0.05], [3, 0.2, 0.2, 0.12]], BRONZE);
  sphere(out, 'bronze', P(0, 3.18, 0.28), [0.3, 0.34, 0.27], BRONZE_LIGHT, pick(detail, 4, 5, 8, 10), pick(detail, 3, 3, 5, 7));
  if (detail < 1) return;
  limb(out, 'bronze', [at(0.35, 1, -0.1, 0.34), at(0.38, 1.35, 0.75, 0.3), at(0.38, 0.35, 0.85, 0.22)], 6, BRONZE_LIGHT);
  limb(out, 'bronze', [at(-0.35, 1, -0.1, 0.34), at(-0.4, 0.5, 0.65, 0.3), at(-0.4, 0.4, -0.7, 0.2)], 6, BRONZE_LIGHT);
  limb(out, 'bronze', [at(0.65, 2.5, 0, 0.23), at(0.78, 1.8, 0.2, 0.19), at(0.4, 1.55, 0.8, 0.15)], 6, BRONZE);
  limb(out, 'bronze', [at(-0.65, 2.5, 0, 0.23), at(-0.8, 1.8, 0.25, 0.19), at(-0.6, 1.5, 0.95, 0.15)], 6, BRONZE);
  if (detail > 1) beam(out, 'bronze', P(-0.6, 0.3, 1), P(-0.6, 2.2, 0.95), 0.14, 0.2, BRONZE);
}

function mausoleum(out, y, detail) {
  const n = pick(detail, 10, 14, 24, 40);
  for (let i = 0; i < pick(detail, 0, 2, 4, 4); i++) {
    const k = pick(detail, 1, 2, 4, 4);
    lathe(out, 'paving', [0, 0], [[y - 0.2, 8.6 - (i * 2.6) / k, 8.6 - (i * 2.6) / k], [y + (0.72 * (i + 1)) / k, 8.6 - (i * 2.6) / k, 8.6 - (i * 2.6) / k]], n, PAVE_LIGHT);
  }
  const b = y + 0.7;
  const go = (layers, color) => lathe(out, 'stone', [0, 0], layers.map(([h, r]) => [b + h, r, r]), n, color, { capTop: true });
  if (detail === 0) go([[-0.7, 4.8], [1.2, 4.8], [5.2, 3.9], [7, 3.1], [7.05, 2.7], [8.9, 2.5]], STONE);
  else {
    go([[-0.6, 4.8], [1.1, 4.75], [1.25, 4.5], [5.05, 3.95]], STONE);
    go([[5.05, 3.98], [5.1, 4.08], [5.3, 4.08], [5.35, 3.98], [6.2, 3.72], [6.75, 3.4], [7, 3.06]], STONE);
    go([[6.95, 2.72], [8.3, 2.56], [8.35, 2.66], [8.75, 2.64], [8.8, 2.52], [8.95, 2.5]], STONE);
    lathe(out, 'stone', [0, 0], [[b + 8.8, 2.62, 2.62], [b + 9, 2.6, 2.6]], n, PATINA);
  }
  const top = b + 8.95;
  // The door in its heavy frame.
  const F = facade([0, 4.3], [1, 0]);
  if (detail > 0) {
    fbox(out, 'stone', F, -1.95, 1.95, b - 0.6, b + 4.7, -1.5, 0.75, STONE);
    fbox(out, 'stone', F, -2.1, 2.1, b + 4.7, b + 4.95, -1.4, 0.95, STONE_SHADE, { bottom: true });
    if (detail > 1) {
      fbox(out, 'stone', F, -1.45, -1.05, b, b + 4.05, 0.7, 0.88, STONE_SHADE);
      fbox(out, 'stone', F, 1.05, 1.45, b, b + 4.05, 0.7, 0.88, STONE_SHADE);
      fbox(out, 'stone', F, -1.45, 1.45, b + 3.6, b + 4.05, 0.7, 0.9, STONE_SHADE);
    }
    quad4(out, 'bronze', F.P(-1.05, b, 0.8), F.P(1.05, b, 0.8), F.P(1.05, b + 3.6, 0.8), F.P(-1.05, b + 3.6, 0.8), GRILLE);
    if (detail === 3)
      for (let i = 0; i < 7; i++) fbox(out, 'bronze', F, -0.96 + i * 0.32 - 0.04, -0.96 + i * 0.32 + 0.04, b, b + 3.6, 0.8, 0.88, BRONZE_LIGHT);
  }
  if (detail > 1) {
    // Relief band: soldiers, wreathed stars and banners round the shoulder; laurel under the statue.
    const count = 12;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 2 * Math.PI + Math.PI / 2;
      const c = [Math.cos(a), Math.sin(a)];
      const G = facade([c[0] * 3.86, c[1] * 3.86], [c[1], -c[0]]);
      if (i % 2) {
        body(out, 'stone', [c[0] * 3.72, b + 5.4, c[1] * 3.72], [[0, 0.3, 0.3], [0.7, 0.26, 0.26], [0.95, 0.12, 0.12], [1.2, 0.14, 0.14]], detail === 3 ? 7 : 4, STONE);
        continue;
      }
      const ring = (r, d) => Array.from({ length: 10 }, (_, k) => G.P(r * Math.cos((k / 10) * 2 * Math.PI), b + 5.95 + r * 0.72 * Math.sin((k / 10) * 2 * Math.PI), d - 0.02 - 0.28 * (0.5 + 0.5 * Math.sin((k / 10) * 2 * Math.PI))));
      fan(out, 'stone', ring(0.78, 0.24), STONE_SHADE);
      for (let k = 0; k < 5; k++) {
        const p = (r, w) => G.P(r * Math.sin(w), b + 5.95 + r * 0.74 * Math.cos(w), 0.26 - 0.3 * (0.5 + 0.5 * (r / 0.6) * Math.cos(w)));
        const w = (k / 5) * 2 * Math.PI;
        fan(out, 'stone', [p(0, 0), p(0.24, w + 0.628), p(0.58, w), p(0.24, w - 0.628)].reverse(), STONE);
      }
    }
    if (detail === 3)
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * 2 * Math.PI;
        beam(out, 'stone', [2.68 * Math.cos(a), b + 8.42, 2.68 * Math.sin(a)], [2.68 * Math.cos(a + 0.15), b + 8.68, 2.68 * Math.sin(a + 0.15)], 0.16, 0.14, STONE_SHADE);
      }
  }
  liberator(out, top, detail);
}

function mound(out, detail) {
  const n = pick(detail, 14, 20, 36, 56);
  const profile = [
    [-1.2, 30.2],
    [FIELD + 0.35, 30.1],
    [2.6, 24.4],
    [5.4, 17.2],
    [7.6, 11.6],
    [MOUND - 0.35, 9.4],
  ];
  const layers = detail === 0 ? [profile[0], profile[1], profile[3], profile[5]] : profile;
  lathe(out, 'lawn', [0, 0], layers.map(([y, r]) => [y, r, r]), n, GRASS);
  if (detail > 0) lathe(out, 'paving', [0, 0], [[-1.2, 30.6, 30.6], [FIELD + 0.5, 30.6, 30.6]], n, GRANITE, { capTop: false });
  if (detail > 0)
    for (let i = 0; i < n; i++) {
      const p = (r, k) => [r * Math.cos((k / n) * 2 * Math.PI), FIELD + 0.5, r * Math.sin((k / n) * 2 * Math.PI)];
      quad4(out, 'paving', p(30.6, i + 1), p(30.6, i), p(29.9, i), p(29.9, i + 1), PAVE_LIGHT);
    }
  lathe(out, 'paving', [0, 0], [[MOUND - 1.2, 9.3, 9.3], [MOUND, 9.3, 9.3]], n, PAVE_LIGHT);
  // The long stair in five flights between stepped cheeks.
  const foot = 32.6,
    head = 9,
    rise = MOUND - FIELD;
  const flights = 5;
  if (detail === 0) {
    const S = (x, z, y) => [x, y, z];
    quad4(out, 'paving', S(-3.8, foot, FIELD), S(3.4, foot, FIELD), S(3.4, head, MOUND + 0.1), S(-3.8, head, MOUND + 0.1), PAVE_LIGHT);
    return;
  }
  const run = (foot - head) / flights;
  for (let f = 0; f < flights; f++) {
    const z0 = foot - f * run,
      y0 = FIELD + (rise * f) / flights;
    const per = pick(detail, 1, 1, 4, 11);
    const climb = rise / flights,
      deep = run * 0.72;
    if (detail === 1) {
      const y1 = y0 + climb,
        z1 = z0 - deep;
      quad4(out, 'paving', [-2.9, y0, z0], [2.9, y0, z0], [2.9, y1, z1], [-2.9, y1, z1], PAVE_LIGHT);
      quad4(out, 'paving', [-2.9, y1, z1], [2.9, y1, z1], [2.9, y1, z0 - run], [-2.9, y1, z0 - run], PAVE_LIGHT);
    } else
      for (let i = 0; i < per; i++) {
        const z = z0 - (deep * i) / per,
          back = i + 1 < per ? z0 - (deep * (i + 1)) / per : z0 - run - 0.02,
          y = y0 + (climb * (i + 1)) / per;
        quad4(out, 'paving', [-2.9, y - climb / per, z], [2.9, y - climb / per, z], [2.9, y, z], [-2.9, y, z], GRANITE);
        quad4(out, 'paving', [-2.9, y, z], [2.9, y, z], [2.9, y, back], [-2.9, y, back], PAVE_LIGHT);
      }
    for (const s of [-1, 1])
      abox(out, 'paving', [s < 0 ? -4.2 : 2.9, -1.2, z0 - run], [s < 0 ? -2.9 : 4.2, y0 + climb + 0.45, z0 + 0.2], GRANITE, { bottom: false });
  }
}

const hedge = (out, x0, z0, x1, z1, y, detail) => {
  const w = 0.8,
    h = y + 0.55;
  for (const [a, b, c, d] of [
    [x0, z0, x1, z0 + w],
    [x0, z1 - w, x1, z1],
    [x0, z0 + w, x0 + w, z1 - w],
    [x1 - w, z0 + w, x1, z1 - w],
  ])
    abox(out, 'lawn', [a, y - 0.1, b], [c, h, d], HEDGE, { bottom: false });
  if (detail < 0) return;
};

function field(out, detail) {
  // Sunken court, rounded behind the mound; side terraces; terrace of the flags.
  const n = pick(detail, 10, 16, 24, 40);
  const arc = (r, from, to) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / n;
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  extrude(out, 'paving', [[-47.5, 243.8], ...arc(47.5, Math.PI, 2 * Math.PI), [47.5, 243.8]], -1.2, FIELD, PAVE, { bottom: true });
  const steps = pick(detail, 1, 1, 2, 4);
  for (const s of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const x = 31 + (1.3 * i) / steps,
        y = FIELD + ((SIDE - FIELD) * (i + 1)) / steps;
      const [a, b] = s < 0 ? [-47.5, -x] : [x, 47.5];
      if (i + 1 < steps) abox(out, 'paving', [s < 0 ? -x - 1.3 / steps - 0.1 : x, FIELD - 0.1, 34], [s < 0 ? -x : x + 1.3 / steps + 0.1, y, 231], PAVE_LIGHT, { bottom: false });
      else abox(out, 'paving', [a, -1.2, 34], [b, SIDE, 244], PAVE_LIGHT, { bottom: false });
    }
    // Grass graves between the sarcophagi, and the sarcophagi themselves.
    const x0 = s < 0 ? -44.4 : 39,
      x1 = s < 0 ? -39.4 : 43.4;
    for (let i = 0; i < 8; i++) {
      const z = 33.4 + 31.95 * (i - 1) + (s < 0 ? 0 : 0.1);
      const y = i < 2 ? FIELD : SIDE;
      if (detail > 0 && i < 7) {
        abox(out, 'paving', [s < 0 ? -43.7 : 39, y - 0.1, z + 2.6], [s < 0 ? -39.8 : 43.3, y + 0.28, z + 29.4], GRANITE, { bottom: false });
        abox(out, 'lawn', [s < 0 ? -43.3 : 39.4, y, z + 3], [s < 0 ? -40.2 : 42.9, y + 0.38, z + 29], GRASS, { bottom: false });
      }
      sarcophagus(out, (x0 + x1) / 2, z, y, detail);
    }
    if (detail > 0) sarcophagus(out, (x0 + x1) / 2, 225, SIDE, detail);
  }
  // Five common graves: mosaic border, hedge, lawn, a stone slab and its bronze wreath.
  if (detail > 0) abox(out, 'paving', [-21, 0, 46.5], [21, FIELD + 0.12, 211.5], MOSAIC, { bottom: false });
  if (detail > 1)
    for (const x of [-20.2, 19.6]) abox(out, 'paving', [x, 0, 47.2], [x + 0.6, FIELD + 0.2, 210.8], PAVE_LIGHT, { bottom: false });
  for (let i = 0; i < 5; i++) {
    const z0 = 51.7 + 32.05 * i,
      z1 = z0 + 26.7,
      y = FIELD + 0.12;
    if (detail === 0) {
      abox(out, 'lawn', [-16.3, 0, z0], [16, FIELD + 0.5, z1], GRASS_DARK, { bottom: false });
      continue;
    }
    abox(out, 'lawn', [-15.6, 0, z0 + 0.7], [15.3, y + 0.25, z1 - 0.7], i % 2 ? GRASS_DARK : GRASS, { bottom: false });
    hedge(out, -16.3, z0, 16, z1, y, detail);
    const c = (z0 + z1) / 2;
    abox(out, 'paving', [-4.6, 0, c - 3.4], [4.3, y + 0.45, c + 3.4], GRANITE, { bottom: false });
    abox(out, 'paving', [-3, 0, c - 2.1], [2.7, y + 0.95, c + 2.1], PAVE_LIGHT, { bottom: false });
    if (detail > 1) torus(out, 'bronze', [-0.15, y + 1.1, c], 1.35, 0.28, BRONZE_LIGHT, detail === 3 ? 22 : 10, detail === 3 ? 7 : 4);
  }
}

/** A white sarcophagus with a carved scene on both long faces. */
function sarcophagus(out, x, z, y, detail) {
  if (detail === 0) {
    abox(out, 'stone', [x - 2.3, y - 0.2, z - 0.8], [x + 2.3, y + 2.6, z + 0.8], MARBLE, { bottom: false });
    return;
  }
  // Grey granite plinth in two steps, the white block above it.
  abox(out, 'paving', [x - 2.6, y - 0.3, z - 1.15], [x + 2.6, y + 0.7, z + 1.15], GRANITE, { bottom: false });
  if (detail > 1) abox(out, 'paving', [x - 2.42, y + 0.6, z - 0.97], [x + 2.42, y + 0.88, z + 0.97], GRANITE_DARK, { bottom: false });
  abox(out, 'stone', [x - 2.3, y + 0.6, z - 0.8], [x + 2.3, y + 2.75, z + 0.8], MARBLE, { bottom: false });
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const F = facade([x, z + s * 0.8], [s, 0]);
    fbox(out, 'stone', F, -2.3, 2.3, y + 2.55, y + 2.75, 0, 0.1, MARBLE, { bottom: true });
    const count = detail === 3 ? 9 : 5;
    for (let i = 0; i < count; i++) {
      const u = -1.95 + (3.9 * i) / (count - 1),
        h = 0.95 + 0.4 * Math.abs(Math.sin(i * 2.3 + z));
      const w = detail === 3 ? 0.17 : 0.27;
      fan(out, 'stone', [F.P(u - w, y + 1.02, 0.07), F.P(u + w, y + 1.02, 0.07), F.P(u + w * 0.9, y + 1.02 + h * 0.8, 0.09), F.P(u, y + 1.02 + h, 0.09), F.P(u - w * 0.9, y + 1.02 + h * 0.8, 0.09)], RELIEF);
    }
  }
}

/** One lowered flag: a wedge of red granite, its staff head leaning over the passage. */
function flag(out, s, detail) {
  const y = GATE;
  const X = (x) => (s > 0 ? x : -x - 1.4);
  // Profile in (x, y), inner edge first; half thickness grows from the inner edge to the tail.
  const outer = 33.7,
    c = 267.6;
  const half = (x) => 1.15 + ((x - 12.6) / (outer - 12.6)) * 0.7;
  const profile = [
    [12.6, 0.9],
    [outer, 0.9],
    [outer - 0.3, 2.1],
    [24.4, 7.3],
    [15.4, 12.9],
    [14.5, 13.1],
    [13.7, 11],
  ];
  const side = (k) => profile.map(([x, h]) => [X(x), y + h, c + k * half(x) * (1 - h * 0.022)]);
  const front = side(1),
    back = side(-1);
  // Counterclockwise from +Z for the right flag, mirrored for the left one.
  const f = s > 0 ? front : front.slice().reverse(),
    b = s > 0 ? back.slice().reverse() : back;
  const half2 = (p, slotColor) => {
    // The side is slightly warped, so it is drawn as a fan of triangles from the foot.
    for (let i = 1; i + 1 < p.length; i++) fan(out, 'red', [p[0], p[i], p[i + 1]], slotColor);
  };
  half2(f, RED);
  half2(b, RED);
  for (let i = 0; i < profile.length; i++) {
    const j = (i + 1) % profile.length;
    const q = [front[i], back[i], back[j], front[j]];
    const colour = i === profile.length - 1 || i === profile.length - 2 ? RED_LIGHT : RED;
    const w = s > 0 ? q : q.slice().reverse();
    fan(out, 'red', [w[0], w[1], w[2]], colour);
    fan(out, 'red', [w[0], w[2], w[3]], colour);
  }
  // Grey plinth, longer than the flag.
  const [p0, p1] = s > 0 ? [11.4, 35] : [-36.4, -12.8];
  abox(out, 'paving', [p0, y - 0.6, c - 2.6], [p1, y + 0.95, c + 2.6], GRANITE, { bottom: false });
  if (detail > 1) abox(out, 'paving', [p0 - 0.4, y - 0.6, c - 3.1], [p1 + 0.4, y + 0.4, c + 3.1], GRANITE_DARK, { bottom: false });
  // The staff head, and the band under it.
  const P = (x, h) => [X(x), y + h];
  const slab = (pts, d, color) => {
    const q = s > 0 ? pts : pts.slice().reverse();
    const A = q.map(([x, h]) => [...P(x, h), c + d]),
      Z = q.map(([x, h]) => [...P(x, h), c - d]);
    fan(out, 'red', A, color);
    fan(out, 'red', Z.slice().reverse(), color);
    q.forEach((_, i) => {
      const j = (i + 1) % q.length;
      quad4(out, 'red', A[i], Z[i], Z[j], A[j], color);
    });
  };
  slab([[12.7, 11.2], [14.4, 10.6], [15, 13.6], [13.3, 14.2]], 1.05, RED_DARK);
  if (detail === 0) return;
  slab([[12.35, 4.6], [14.6, 4.6], [14.7, 5.7], [12.35, 5.7]], 1.42, RED_DARK);
  slab([[12.45, 6.2], [14.7, 6.2], [14.75, 6.7], [12.5, 6.7]], 1.35, RED_DARK);
  if (detail < 2) return;
  // Folds of the lowered cloth: three close to the staff, nearly upright, and a short one farther out.
  for (const k of [-1, 1])
    for (const [x0, h0, x1, h1, w] of [
      [15.1, 11.9, 14.3, 1.1, 0.4],
      [16.2, 11.5, 16, 1.1, 0.5],
      [17.3, 10.7, 17.8, 1.1, 0.6],
      [23.4, 7, 23.8, 1.1, 0.45],
    ]) {
      const at = (x, h, d) => [X(x), y + h, c + k * (half(x) * (1 - h * 0.022) + d)];
      const q = [at(x1 - w, h1, 0.03), at(x1 + w, h1, 0.03), at(x0 + w * 0.3, h0, 0.03), at(x0 - w * 0.3, h0, 0.03)];
      const ridge = [at(x1, h1, 0.26), at(x0, h0, 0.1)];
      const flip = (k > 0) === s > 0;
      const face = (p, color) => fan(out, 'red', flip ? p : p.slice().reverse(), color);
      face([q[0], ridge[0], ridge[1]], RED_LIGHT);
      face([q[0], ridge[1], q[3]], RED_LIGHT);
      face([ridge[0], q[1], q[2]], RED_DARK);
      face([ridge[0], q[2], ridge[1]], RED_DARK);
    }
  if (detail < 3) return;
  // Courses of the granite cladding.
  for (const k of [-1, 1])
    for (let h = 2; h < 12; h += 1.1) {
      const end = h < 7.3 ? 33.4 - ((h - 2.1) / 5.2) * 9 : 24.4 - ((h - 7.3) / 5.6) * 9;
      const at = (x, d) => [X(x), y + h, c + k * (half(x) * (1 - h * 0.022) + d)];
      beam(out, 'red', at(12.9 + h * 0.06, -0.02), at(Math.min(33.2, end), -0.02), 0.06, 0.07, RED_DARK);
    }
}

function gates(out, detail) {
  // Terrace of the flags, with the broad stair to the field, side stairs and the four steps outside.
  abox(out, 'paving', [-37.5, -1.2, 258], [37, GATE, 281], PAVE_LIGHT, { bottom: false });
  abox(out, 'paving', [-17, -1.2, 243.8], [17, GATE, 258.2], PAVE_LIGHT, { bottom: false });
  const wide = pick(detail, 1, 3, 6, 12);
  for (let i = 0; i < wide; i++) {
    const y = GATE - ((GATE - FIELD) * (i + 1)) / (wide + 1),
      z = 243.8 - (i + 1) * (6.6 / wide);
    abox(out, 'paving', [-17, -0.4, z], [17, y, 243.9], i % 2 ? PAVE_LIGHT : PAVE, { bottom: false });
  }
  if (detail === 0) return;
  const n = pick(detail, 1, 2, 4, 8);
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x = 17 + (i + 1) * (3 / n),
        y = GATE - ((GATE - SIDE) * (i + 1)) / (n + 1);
      abox(out, 'paving', [s < 0 ? -x : 16.9, 0, 248.5], [s < 0 ? -16.9 : x, y, 258.1], i % 2 ? PAVE_LIGHT : PAVE, { bottom: false });
    }
    abox(out, 'paving', [s < 0 ? -47.5 : 17, -1.2, 231], [s < 0 ? -17 : 47.5, SIDE, 258.1], PAVE, { bottom: false });
    abox(out, 'lawn', [s < 0 ? -31.8 : 20.5, SIDE - 0.1, 235.6], [s < 0 ? -21.7 : 30.7, SIDE + 0.3, 244.1], GRASS, { bottom: false });
  }
  for (let i = 0; i < pick(detail, 1, 1, 2, 4); i++) {
    const k = pick(detail, 1, 1, 2, 4);
    abox(out, 'paving', [-17.2, -1.2, 280.9], [17.2, GATE - (0.65 * (i + 1)) / (k + 1), 280.9 + ((i + 1) * 2.4) / k], i % 2 ? PAVE_LIGHT : PAVE, { bottom: false });
  }
  // The inscription stone at the head of the stair.
  abox(out, 'lawn', [-3.4, GATE - 0.1, 245.4], [3.2, GATE + 0.16, 250.6], GRASS, { bottom: false });
  abox(out, 'paving', [-2.1, GATE - 0.1, 246.6], [1.9, GATE + 0.55, 249.4], GRANITE, { bottom: false });
  abox(out, 'red', [-1.7, GATE + 0.5, 247], [1.5, GATE + 0.95, 249], RED_LIGHT, { bottom: false });
  for (const [x, s] of [
    [-10.4, 1],
    [10.4, -1],
  ]) {
    abox(out, 'paving', [x - 1.9, GATE - 0.1, 265.4], [x + 1.9, GATE + 0.6, 269.8], GRANITE, { bottom: false });
    abox(out, 'paving', [x - 1.15, GATE, 266.4], [x + 1.15, GATE + 2.1, 268.8], PAVE_LIGHT, { bottom: false });
    kneeling(out, [x, GATE + 2.1, 267.6], s, detail);
  }
}

function build(out, detail) {
  field(out, detail);
  mound(out, detail);
  mausoleum(out, MOUND, detail);
  gates(out, detail);
  for (const s of [-1, 1]) flag(out, s, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['paving', 'lawn', 'stone', 'red', 'bronze'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
