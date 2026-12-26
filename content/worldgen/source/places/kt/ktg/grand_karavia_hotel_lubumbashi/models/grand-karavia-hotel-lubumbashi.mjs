/**
 * Grand Karavia hotel, Lubumbashi: a bent guest-room slab over a glazed terrace floor, with the low
 * public block beside it. Plan from OpenStreetMap way 52173055; the lake front with its fins, window
 * pairs and curved concrete tubs from one openly licensed photograph. Local +Z is the land side.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.82 },
  tub: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};
const cream = rgb('ddd4bf');
const bright = rgb('ebe4d2');
const beige = rgb('c6b59b');
const shade = rgb('b3a28a');
const brown = rgb('7d6a59');
const gravel = rgb('b0aa9d');
const paving = rgb('b4ab9b');
const curtain = ['5d686a', '6a7373', '566264'].map(rgb);
const dark = ['3f5054', '4a5b5e', '445558'].map(rgb);

const FOUNDATION = -4.6;
const TERRACE = 4.2;
const SOFFIT = 7.4;
const SILL = 9.2;
const FLOOR = 2.95;
const TOP = 19.2;
const PAIR = 4.3;

const slab = [
  [-1.4, 5.7],
  [45.4, 5.7],
  [71.1, -17.4],
  [82.5, -9.5],
  [50, 17.9],
  [-1.4, 17.4],
];
const lower = [
  [-1.4, 7.7],
  [46.2, 7.7],
  [72.4, -15.9],
  [81.7, -10.4],
  [49.7, 16.6],
  [-1.4, 16.2],
];
const terrace = [
  [-1.4, 3.3],
  [44.5, 3.3],
  [69.5, -19.2],
  [72.6, -16.1],
  [46.3, 7.8],
  [-1.4, 7.8],
];
const block = [
  [-1.7, 25.5],
  [-28, 25.3],
  [-27.6, 9.8],
  [-38.3, 9.6],
  [-38.2, 2.1],
  [-65.2, 1.7],
  [-64.9, -8.4],
  [-54.4, -8.2],
  [-54, -25.4],
  [-8.2, -24],
  [-8.8, -4],
  [-1.3, -3.9],
];

/** Guest-room front: window pairs between three fins, blank panels with flared edges, tubs below. */
function rooms(out, a, b, pairs, detail) {
  const F = wallFace(a, b);
  const blank = (F.length - pairs * PAIR) / (pairs + 1);
  for (let i = 0; i <= pairs; i++) {
    const u0 = i * (blank + PAIR),
      u1 = u0 + blank;
    if (detail > 0) {
      const curve = [
        [0, 0.72],
        [0.32, 0.36],
        [0.85, 0.14],
      ];
      const path = [
        ...curve.map(([u, d]) => [u0 + u, d]),
        ...curve.map(([u, d]) => [u1 - u, d]).reverse(),
      ];
      for (let k = 0; k + 1 < path.length; k++) {
        const [ua, da] = path[k],
          [ub, db] = path[k + 1];
        quad4(
          out,
          'wall',
          F.P(ua, SOFFIT + 0.9, da),
          F.P(ub, SOFFIT + 0.9, db),
          F.P(ub, TOP + 0.04, db),
          F.P(ua, TOP + 0.04, da),
          cream,
        );
        // The panel's top edge, so that the flare is closed from above.
        quad4(
          out,
          'wall',
          F.P(ua, TOP + 0.04, da),
          F.P(ub, TOP + 0.04, db),
          F.P(ub, TOP + 0.04, 0),
          F.P(ua, TOP + 0.04, 0),
          bright,
        );
      }
    }
    // The free ends of the first and the last panel.
    if (detail > 0)
      for (const [u, d0, d1] of [
        ...(i === 0 ? [[u0, 0, 0.72]] : []),
        ...(i === pairs ? [[u1, 0.72, 0]] : []),
      ])
        quad4(
          out,
          'wall',
          F.P(u, SOFFIT + 0.9, d0),
          F.P(u, SOFFIT + 0.9, d1),
          F.P(u, TOP + 0.04, d1),
          F.P(u, TOP + 0.04, d0),
          bright,
        );
    // The tub under the blank panel: a trough whose rim sweeps up at both ends.
    const t0 = Math.max(0.3, u0 - 0.35),
      t1 = Math.min(F.length - 1.1, u1 + 0.35);
    if (detail === 0) {
      fbox(out, 'tub', F, t0, t1, SOFFIT, 8.9, 0, 1.6, beige, { bottom: true });
    } else {
      const rim = [
        [0, 9.6],
        [0.35, 9.12],
        [1, 8.8],
      ];
      const steps = [
        ...rim.map(([u, y]) => [t0 + u, y]),
        ...rim.map(([u, y]) => [t1 - u, y]).reverse(),
      ];
      for (let k = 0; k + 1 < steps.length; k++) {
        const [ua, ya] = steps[k],
          [ub, yb] = steps[k + 1];
        quad4(
          out,
          'tub',
          F.P(ua, SOFFIT, 1.6),
          F.P(ub, SOFFIT, 1.6),
          F.P(ub, yb, 1.6),
          F.P(ua, ya, 1.6),
          beige,
        );
        quad4(out, 'tub', F.P(ua, ya, 1.6), F.P(ub, yb, 1.6), F.P(ub, yb, 0), F.P(ua, ya, 0), beige);
      }
      quad4(
        out,
        'tub',
        F.P(t0, SOFFIT, 0),
        F.P(t0, SOFFIT, 1.6),
        F.P(t0, 9.6, 1.6),
        F.P(t0, 9.6, 0),
        shade,
      );
      quad4(
        out,
        'tub',
        F.P(t1, SOFFIT, 1.6),
        F.P(t1, SOFFIT, 0),
        F.P(t1, 9.6, 0),
        F.P(t1, 9.6, 1.6),
        shade,
      );
      quad4(
        out,
        'tub',
        F.P(t0, SOFFIT, 0),
        F.P(t1, SOFFIT, 0),
        F.P(t1, SOFFIT, 1.6),
        F.P(t0, SOFFIT, 1.6),
        shade,
      );
    }
    if (i === pairs) break;
    const w0 = u1,
      w1 = u1 + PAIR,
      mid = (w0 + w1) / 2;
    // The recessed beam between two tubs.
    if (detail > 0)
      fbox(out, 'tub', F, w0 + 0.36, w1 - 0.36, SOFFIT, 8.25, 0, 0.75, beige, { bottom: true });
    if (detail === 0) {
      quad4(
        out,
        'glass',
        F.P(w0, SILL, 0.06),
        F.P(w1, SILL, 0.06),
        F.P(w1, SILL + 3 * FLOOR - 0.3, 0.06),
        F.P(w0, SILL + 3 * FLOOR - 0.3, 0.06),
        curtain[0],
      );
      fbox(out, 'wall', F, mid - 0.25, mid + 0.25, 8.9, TOP + 0.4, 0, 0.8, bright);
      continue;
    }
    for (let n = 0; n < 3; n++)
      for (const [s0, s1, k] of [
        [w0 + 0.12, mid - 0.12, 0],
        [mid + 0.12, w1 - 0.12, 1],
      ])
        quad4(
          out,
          'glass',
          F.P(s0, SILL + n * FLOOR, 0.06),
          F.P(s1, SILL + n * FLOOR, 0.06),
          F.P(s1, SILL + n * FLOOR + 2.68, 0.06),
          F.P(s0, SILL + n * FLOOR + 2.68, 0.06),
          curtain[(i + n + k) % 3],
        );
    for (const [y0, y1] of [
      [8.25, SILL],
      [SILL + 2.68, SILL + FLOOR],
      [SILL + FLOOR + 2.68, SILL + 2 * FLOOR],
      [SILL + 2 * FLOOR + 2.68, TOP - 0.02],
    ])
      fbox(out, 'wall', F, w0 + 0.05, w1 - 0.05, y0, y1, 0, 0.16, bright);
    for (const u of [w0, mid, w1])
      fbox(out, 'wall', F, u - 0.15, u + 0.15, 8.2, TOP + 0.5, 0.02, 0.86, bright, {
        bottom: true,
      });
  }
}

/** The glazed floors: panes between pale piers, one row for each given height range. */
function glazed(out, a, b, rows, pitch, detail, end = 0.4) {
  const F = wallFace(a, b);
  const n = Math.max(1, Math.round((F.length - 2 * end) / pitch)),
    step = (F.length - 2 * end) / n;
  for (const [y0, y1] of rows) {
    if (detail === 0) {
      quad4(
        out,
        'glass',
        F.P(end, y0, 0.05),
        F.P(F.length - end, y0, 0.05),
        F.P(F.length - end, y1, 0.05),
        F.P(end, y1, 0.05),
        dark[0],
      );
      continue;
    }
    for (let i = 0; i < n; i++) {
      const u0 = end + i * step + 0.28,
        u1 = end + (i + 1) * step - 0.28;
      quad4(
        out,
        'glass',
        F.P(u0, y0, 0.05),
        F.P(u1, y0, 0.05),
        F.P(u1, y1, 0.05),
        F.P(u0, y1, 0.05),
        dark[i % 3],
      );
      if (detail > 1)
        fbox(out, 'tub', F, (u0 + u1) / 2 - 0.05, (u0 + u1) / 2 + 0.05, y0, y1, 0.05, 0.13, shade);
    }
  }
}

function make(out, detail) {
  // Room slab over the glazed floors.
  extrude(out, 'wall', slab, SOFFIT, TOP, cream, {
    bottom: true,
    topSlot: 'roof',
    topColor: gravel,
  });
  extrude(out, 'wall', lower, FOUNDATION, SOFFIT, cream, { top: false });
  extrude(out, 'tub', terrace, FOUNDATION, TERRACE, beige);
  const [n0, n1, n2, s2, s1, s0] = slab;
  rooms(out, n1, n0, 5, detail);
  rooms(out, n2, n1, 4, detail);
  rooms(out, s0, s1, 6, detail);
  rooms(out, s1, s2, 5, detail);
  const [l0, l1, l2, m2, m1, m0] = lower;
  const rows = [
    [0.35, 2.9],
    [4.45, 7.1],
  ];
  glazed(out, l1, l0, [rows[1]], 4.1, detail);
  glazed(out, l2, l1, [rows[1]], 4.1, detail);
  // The ground rises by one floor toward the land side, so only the upper row shows there.
  glazed(out, m0, m1, [rows[1]], 4.1, detail);
  glazed(out, m1, m2, [rows[1]], 4.1, detail);
  const [t0, t1, t2] = terrace;
  glazed(out, t1, t0, [rows[0]], 4.1, detail);
  glazed(out, t2, t1, [rows[0]], 4.1, detail);
  if (detail > 0)
    for (const [a, b] of [
      [t1, t0],
      [t2, t1],
    ]) {
      // Glass balustrade with a steel rail along the terrace.
      const F = wallFace(a, b);
      fbox(out, 'glass', F, 0.1, F.length - 0.1, TERRACE, 5.2, -0.16, -0.08, rgb('a9b8b6'));
      fbox(out, 'tub', F, 0.1, F.length - 0.1, 5.2, 5.28, -0.18, -0.06, bright, { bottom: true });
    }
  // Plant room and mast on the roof.
  abox(out, 'tub', [14, TOP, 9.6], [27, TOP + 2.1, 14.4], brown, { bottom: false });
  abox(out, 'wall', [17.9, TOP, 8.6], [18.1, TOP + 7, 8.8], bright, { bottom: false });

  // Low public block.
  extrude(out, 'wall', block, FOUNDATION, SOFFIT, cream, { topSlot: 'roof', topColor: gravel });
  const ring = outwardRing(block);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    // The side toward the room slab has no openings.
    if (a[0] > -2 && b[0] > -2) return;
    fbox(out, 'tub', F, -0.12, F.length + 0.12, 6.35, SOFFIT + 0.35, -0.3, 0.14, beige, {
      bottom: true,
    });
    const upper = [3.75, 6];
    if (F.length > 6)
      glazed(out, a, b, (a[1] + b[1]) / 2 < 5 ? [rows[0], upper] : [upper], 4.4, detail, 0.7);
  });
  // Generic flat canopy over the entrance toward the drive, one floor above the lake side.
  abox(out, 'tub', [-22, 7, 25.4], [-8, 7.5, 31.5], beige);
  for (const x of [-21, -9.4])
    abox(out, 'wall', [x, 4, 30.4], [x + 0.4, 7, 30.8], bright, { bottom: false });
  abox(out, 'base', [-23.5, -1, 25.4], [-6.5, 4.15, 32.4], paving, { bottom: false });
}

export const buildSkyline = layered((out) => make(out, 0));
export const buildDistrict = layered((out) => make(out, 1));
export const buildMaster = layered((out) => make(out, 2));
