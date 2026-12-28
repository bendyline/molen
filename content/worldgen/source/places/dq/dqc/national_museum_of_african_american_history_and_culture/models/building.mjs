/**
 * National Museum of African American History and Culture: David Adjaye's three-tiered bronze corona
 * on a glazed ground floor. Each tier leans outward by 17.5 degrees and is hung with patterned
 * bronze-colored panels, broken by a few "lens" windows. A glass-edged penthouse and a roof of solar
 * panels stand inside; the long porch shelters the south entrance behind its pool, and the round skylight
 * of the Contemplative Court lies in the north lawn.
 *
 * Frame (footprint.json): the origin is the centre of the square plan, +X runs east and +Z south to
 * the Mall. The plan follows the mapped outlines; tier heights are read from the photographs listed in
 * reference-observations.json. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  bronze: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  stone: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
};

const BASE = 4.7,
  TIER = 8.2,
  LOW = 29.4,
  HIGH = 32,
  INNER = 27,
  TOP = BASE + 3 * TIER,
  ROOF = 31.9;
const SHADOW = rgb('54483e'),
  FRAME = rgb('65574a'),
  PANELS = [rgb('bfae9b'), rgb('b3a18e'), rgb('cab9a6'), rgb('a89784')],
  MOTIF = rgb('877665'),
  SOFFIT = rgb('6f665c');
const GLASS = rgb('414b50'),
  GLASS_LIT = rgb('4d5a60'),
  WATER = rgb('2f3c3f'),
  SOLAR = rgb('27313f'),
  LENS = rgb('171b1e');
const WHITE = rgb('d6d6cf'),
  GREY = rgb('9a9c99'),
  DARK = rgb('4c4e4e'),
  PAVE = rgb('8f8d87');

/** The four faces: along (+u, to the right of someone in front) and outward normal. */
const SIDES = {
  south: [1, 0, 0, 1],
  east: [0, -1, 1, 0],
  north: [-1, 0, 0, -1],
  west: [0, 1, -1, 0],
};
/** Point on a leaning face: f -1..1 along it, t 0..1 up it, d metres in front. */
const on = (side, tier, f, t, d = 0) => {
  const [ax, az, nx, nz] = SIDES[side];
  const h = LOW + (HIGH - LOW) * t;
  return [ax * f * h + nx * (h + d), BASE + TIER * (tier + t), az * f * h + nz * (h + d)];
};
const patch = (out, slot, side, tier, f0, f1, t0, t1, d, color, lean = 0) =>
  quad4(
    out,
    slot,
    on(side, tier, f0, t0, d),
    on(side, tier, f1, t0, d),
    on(side, tier, f1 + lean, t1, d),
    on(side, tier, f0 + lean, t1, d),
    color,
  );

/** Lens windows: side, tier, f0, f1, first and last panel row, lean. */
const LENSES = [
  ['south', 2, 0.1, 0.18, 0, 2, 0],
  ['south', 1, -0.25, -0.04, 1, 3, 0],
  ['west', 2, -0.74, 0.76, 0, 1, 0],
  ['west', 1, 0.24, 0.31, 0, 7, 0.07],
  ['north', 2, 0.72, 0.92, 1, 3, 0],
  ['east', 1, 0.38, 0.66, 2, 4, 0],
  ['east', 2, -0.8, -0.66, 1, 2, 0],
];
const ROWS = 7;

function corona(out, detail) {
  const columns = [0, 4, 14, 40][detail];
  for (let tier = 0; tier < 3; tier++) {
    const y = BASE + tier * TIER;
    for (const side of Object.keys(SIDES)) {
      patch(out, 'bronze', side, tier, -1, 1, 0, 1, 0, detail < 2 ? PANELS[1] : SHADOW);
      const holes = LENSES.filter((l) => l[0] === side && l[1] === tier);
      for (const [, , f0, f1, r0, r1, lean] of holes)
        patch(out, 'glass', side, tier, f0, f1, (r0 + 0.04) / ROWS, r1 / ROWS - 0.004, 0.05 + 0.1 * (detail === 1), LENS, lean);
      if (detail === 1)
        for (let r = 1; r < ROWS; r += 2)
          patch(out, 'bronze', side, tier, -1, 1, (r + 0.05) / ROWS, (r + 0.95) / ROWS, 0.08, PANELS[r % 4 === 1 ? 0 : 3]);
      if (detail < 2) continue;
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < columns; c++) {
          const f0 = (2 * c) / columns - 1,
            f1 = (2 * (c + 1)) / columns - 1;
          const cuts = holes.filter((l) => r >= l[4] && r < l[5]);
          const lean = (l) => (l[6] * (r + 0.5)) / ROWS;
          const spans = cuts.reduce(
            (s, l) =>
              s.flatMap(([a, b]) => {
                const p = l[2] + lean(l),
                  q = l[3] + lean(l);
                if (q <= a || p >= b) return [[a, b]];
                return [
                  [a, p],
                  [q, b],
                ].filter(([m, n]) => n - m > 0.004);
              }),
            [[f0, f1]],
          );
          const gap = detail === 3 ? 0.0011 : 0.0006;
          // Panels vary in how open their pattern is.
          const tone = (c * 7 + r * 13 + tier * 5 + (c * r) / 2) | 0;
          for (const [a, b] of spans) {
            const t0 = (r + 0.05) / ROWS,
              t1 = (r + 0.96) / ROWS;
            patch(out, 'bronze', side, tier, a + gap, b - gap, t0, t1, 0.09, PANELS[tone % 4]);
            if (detail < 3 || b - a < 0.045) continue;
            // The cast pattern, reduced to two darker lozenges of open work a panel.
            const m = (a + b) / 2,
              w = (b - a) * 0.2,
              tm = (t0 + t1) / 2,
              h = (t1 - t0) * 0.4;
            for (const s of [-1, 1]) {
              const at = m + s * (b - a) * 0.235;
              quad4(
                out,
                'bronze',
                on(side, tier, at, tm - h, 0.12),
                on(side, tier, at + w, tm, 0.12),
                on(side, tier, at, tm + h, 0.12),
                on(side, tier, at - w, tm, 0.12),
                MOTIF,
              );
            }
          }
        }
      if (detail === 3)
        for (const [, , f0, f1, r0, r1, lean] of holes) {
          const n = Math.max(1, Math.round((f1 - f0) * 12));
          for (let i = 0; i <= n; i++) {
            const f = f0 + ((f1 - f0) * i) / n;
            beam(out, 'bronze', on(side, tier, f, r0 / ROWS, 0.08), on(side, tier, f + lean, r1 / ROWS, 0.08), 0.16, 0.12, FRAME);
          }
        }
    }
    // Behind the screen: its rim, its dark back, and the slot down to the inner glass wall.
    const top = y + TIER,
      deep = tier === 2 ? 2.4 : 1;
    const rim = HIGH - 0.35,
      foot = rim - (deep * (HIGH - LOW)) / TIER;
    for (const [ax, az, nx, nz] of Object.values(SIDES)) {
      const p = (f, h, v) => [ax * f * h + nx * h, v, az * f * h + nz * h];
      quad4(out, 'bronze', p(-1, HIGH, top), p(1, HIGH, top), p(1, rim, top), p(-1, rim, top), FRAME);
      quad4(out, 'bronze', p(1, foot, top - deep), p(-1, foot, top - deep), p(-1, rim, top), p(1, rim, top), FRAME);
      quad4(out, 'bronze', p(-1, foot, top - deep), p(1, foot, top - deep), p(1, INNER - 0.2, top - deep), p(-1, INNER - 0.2, top - deep), SHADOW);
      quad4(out, 'bronze', p(1, LOW, y), p(-1, LOW, y), p(-1, INNER - 0.4, y), p(1, INNER - 0.4, y), SOFFIT);
      if (tier === 2 && detail > 1)
        for (let i = 0; i <= 14; i++) {
          const f = (i / 7 - 1) * 0.92;
          const at = (h, v) => [ax * f * INNER + nx * h, v, az * f * INNER + nz * h];
          beam(out, 'bronze', at(INNER - 0.1, top - 0.9), at(rim - 0.1, top - 0.5), 0.22, 0.25, FRAME);
        }
    }
  }
}

function core(out, detail) {
  // Lobby: glass between the plaza and the corona, with its fins.
  const L = 28.2;
  abox(out, 'glass', [-L, -1.2, -L], [L, BASE + 0.1, L], GLASS, { bottom: false });
  abox(out, 'stone', [-L - 0.3, -1.2, -L - 0.3], [L + 0.3, 0.32, L + 0.3], DARK, { bottom: false });
  if (detail > 1)
    for (const [ax, az] of Object.values(SIDES)) {
      const F = facade([-az * L - ax * L, ax * L - az * L], [ax, az]);
      const n = detail === 3 ? 24 : 12;
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n) * 2 * L;
        fbox(out, 'bronze', F, u - 0.07, u + 0.07, 0.3, BASE, 0, 0.25, FRAME);
        if (detail === 3 && i % 3 === 1)
          quad4(out, 'glass', F.P(u + 0.1, 0.5, 0.05), F.P(u + 2.2, 0.5, 0.05), F.P(u + 2.2, BASE - 0.2, 0.05), F.P(u + 0.1, BASE - 0.2, 0.05), GLASS_LIT);
      }
    }
  // The building inside, its glazed penthouse edge, and the roof.
  const well = 21.6,
    floor = ROOF - 1.3;
  const square = (h) => [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];
  if (detail === 0) {
    abox(out, 'glass', [-INNER, BASE, -INNER], [INNER, ROOF - 0.2, INNER], GLASS, { bottom: false });
    extrude(out, 'stone', square(INNER + 0.1), ROOF - 0.6, ROOF, WHITE, { holes: [square(well)] });
    quad4(out, 'glass', [-well, ROOF - 0.15, well], [well, ROOF - 0.15, well], [well, ROOF - 0.15, -well], [-well, ROOF - 0.15, -well], SOLAR);
    return;
  }
  extrude(out, 'glass', square(INNER), BASE, ROOF - 0.55, GLASS, { top: false });
  extrude(out, 'stone', square(INNER + 0.15), ROOF - 0.6, ROOF, WHITE, { holes: [square(well)], bottom: true });
  for (let i = 0; i < 4; i++) {
    const [a, b] = [square(well)[i], square(well)[(i + 1) % 4]];
    quad4(out, 'stone', [a[0], floor, a[1]], [a[0], ROOF - 0.6, a[1]], [b[0], ROOF - 0.6, b[1]], [b[0], floor, b[1]], GREY);
  }
  quad4(out, 'stone', [-well, floor, well], [well, floor, well], [well, floor, -well], [-well, floor, -well], GREY);
  if (detail > 1)
    for (const [ax, az] of Object.values(SIDES)) {
      const F = facade([-az * INNER - ax * INNER, ax * INNER - az * INNER], [ax, az]);
      for (let i = 0; i <= 18; i++) fbox(out, 'bronze', F, i * 3 - 0.06, i * 3 + 0.06, TOP - 2.3, ROOF - 0.6, 0, 0.12, FRAME);
    }
  // Roof fields as the orthophoto shows them: solar arrays on both axes, plant in the corners.
  const arrays = [
    [-7, -9.8, 6.2, 5.6],
    [-7, -21.6, -0.6, -11],
    [-7, 7, -0.6, 17.6],
    [0, 7, 6.2, 17.6],
    [-18.8, -8.8, -8.6, -4.8],
    [8, -9.6, 19.4, -4.8],
    [-20, -1.2, -8, 3],
    [8, -1.2, 20.4, 3],
    [-18, 4.6, -8.6, 6],
    [8.6, 4.6, 19, 6],
  ];
  for (const [x0, z0, x1, z1] of arrays) {
    abox(out, 'glass', [x0, floor, z0], [x1, floor + 0.7, z1], SOLAR, { bottom: false });
    if (detail < 3) continue;
    for (let x = x0 + 1.7; x < x1 - 0.8; x += 1.7) abox(out, 'stone', [x - 0.09, floor + 0.7, z0], [x + 0.09, floor + 0.76, z1], GREY, { bottom: false });
  }
  for (const [x0, z0, x1, z1, h, c] of [
    [1.2, -21, 5.4, -11.4, 1.6, DARK],
    [-20.6, -21, -8.4, -11, 0.8, DARK],
    [7.2, -21, 12, -11, 0.9, DARK],
    [13, -21, 21, -11, 1.1, GREY],
    [-20.8, 8.6, -8.2, 21, 0.9, DARK],
    [8.4, 8.6, 20.8, 21, 0.9, DARK],
  ]) {
    abox(out, 'stone', [x0, floor, z0], [x1, floor + h, z1], c, { bottom: false });
    if (detail > 1)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          const x = x0 + ((x1 - x0) * (i + 0.5)) / 3,
            z = z0 + ((z1 - z0) * (j + 0.5)) / 2;
          lathe(out, 'stone', [x, z], [[floor + h - 0.05, 0.62, 0.62], [floor + h + 0.4, 0.62, 0.62]], 8, c === DARK ? GREY : DARK);
        }
  }
}

/** The south porch: a wedge that thins to its edge, on two leaning piers. */
function porch(out, detail) {
  const back = 28,
    front = 41.6;
  const w = [26.6, 29.2],
    y = [6.6, 7.2],
    low = [4.9, 6.65];
  const at = (s, i, v) => [s * w[i], v, i ? front : back];
  quad4(out, 'bronze', at(-1, 1, y[1]), at(1, 1, y[1]), at(1, 0, y[0]), at(-1, 0, y[0]), SOFFIT);
  quad4(out, 'bronze', at(1, 1, low[1]), at(-1, 1, low[1]), at(-1, 0, low[0]), at(1, 0, low[0]), SOFFIT);
  quad4(out, 'bronze', at(-1, 1, low[1]), at(1, 1, low[1]), at(1, 1, y[1]), at(-1, 1, y[1]), FRAME);
  quad4(out, 'bronze', at(1, 1, low[1]), at(1, 0, low[0]), at(1, 0, y[0]), at(1, 1, y[1]), FRAME);
  quad4(out, 'bronze', at(-1, 0, low[0]), at(-1, 1, low[1]), at(-1, 1, y[1]), at(-1, 0, y[0]), FRAME);
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    // Broad slab piers, leaning outward to the ground.
    const x = (v) => s * (24.4 + (5.6 - v) * 0.52);
    const p = (v, a, z) => [x(v) + s * a, v, z];
    const ring = (v) => {
      const r = [p(v, -1.3, 38.2), p(v, 1.3, 38.2), p(v, 1.3, 36.6), p(v, -1.3, 36.6)];
      return s > 0 ? r : r.reverse();
    };
    const [a, b] = [ring(-0.6), ring(6.2)];
    for (let i = 0; i < 4; i++) quad4(out, 'stone', a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], PAVE);
  }
  // Entrance vestibule and the plinth under the porch.
  abox(out, 'glass', [10, 0, 27.9], [19, 3.4, 31.4], GLASS, { bottom: false });
  abox(out, 'bronze', [9.8, 3.4, 27.9], [19.2, 3.75, 31.7], FRAME);
}

function setting(out, detail) {
  // Reflecting pool before the entrance.
  abox(out, 'stone', [-20.5, -1.2, 46.4], [21, 0.45, 51.4], DARK, { bottom: false });
  quad4(out, 'glass', [-20, 0.52, 51], [20.5, 0.52, 51], [20.5, 0.52, 46.8], [-20, 0.52, 46.8], WATER);
  // The oculus over the Contemplative Court, in the lawn 0.9 m below the entrance.
  const n = [10, 16, 28, 48][detail],
    c = [0.9, -46.9];
  const ring = (r, y) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((-i / n) * Math.PI * 2), y, c[1] + r * Math.sin((-i / n) * Math.PI * 2)]);
  lathe(out, 'stone', c, [[-2.4, 7.4, 7.4], [-0.15, 7.4, 7.4]], n, DARK, { capTop: false });
  const a = ring(7.4, -0.15),
    b = ring(6.5, -0.15),
    g = ring(6.5, -0.5);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    quad4(out, 'stone', a[i], a[k], b[k], b[i], GREY);
    quad4(out, 'stone', b[i], b[k], g[k], g[i], DARK);
  }
  fan(out, 'glass', g, WATER);
}

function build(out, detail) {
  corona(out, detail);
  core(out, detail);
  porch(out, detail);
  setting(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'bronze', 'glass'] });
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
