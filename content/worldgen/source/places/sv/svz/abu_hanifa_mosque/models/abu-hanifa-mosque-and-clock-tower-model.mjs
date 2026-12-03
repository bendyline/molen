import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  dress: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.67 },
  dome: { slot: 'roof', graph: 'tile_glazed', roughness: 0.7 },
  terrace: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98 },
  glass: { slot: 'door', localRef: 'deep-window-shadow', roughness: 0.6 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.7 },
};
const C = {
  brick: rgb('c29b63'),
  limestone: rgb('d9c099'),
  tile: rgb('458c84'),
  glass: rgb('384749'),
  roof: rgb('c4b18c'),
  teal: rgb('418880'),
  deepTeal: rgb('367573'),
  rim: rgb('b9aa86'),
  dial: rgb('e7dec8'),
  hands: rgb('404842'),
  metal: rgb('736044'),
};
const Y = site.grade;
const ring = outwardRing(site.outline);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

function courtyardFace(out, W, detail) {
  const count = 15,
    start = Y + 1.02,
    top = Y + 10.06;
  const bay = W.length / count,
    width = bay * 0.73,
    half = width / 2;
  const rise = 2.14;
  const spring = Y + 6.57,
    depth = 0.63;
  const path = pointedArch(half, rise, detail < 2 ? 3 : 7);
  fbox(out, 'dress', W, 0, W.length, Y + 0.33, start, -0.4, 0.016, C.limestone);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * bay;
    const left = i ? u - bay + half : 0;
    fbox(out, 'brick', W, left, u - half, start, top, -depth, 0, C.brick);
    for (let j = 1; j < path.length; j++) {
      const [a, h] = path[j - 1],
        [b, k] = path[j];
      const A = W.P(u + a, spring + h),
        B = W.P(u + b, spring + k);
      quad4(out, 'brick', A, B, W.P(u + b, top), W.P(u + a, top), C.brick);
      quad4(
        out,
        'dress',
        W.P(u + a, spring + h, -depth),
        W.P(u + b, spring + k, -depth),
        B,
        A,
        C.limestone,
      );
    }
    opening(out, W, u, start, width, spring + rise - start, {
      head: 'pointed',
      rise,
      d: -depth + 0.012,
      glass: C.glass,
      glassSlot: 'glass',
      frameSlot: 'tile',
      frame: C.tile,
      frameWidth: detail > 1 ? 0.17 : 0,
      frameDepth: depth + 0.072,
      sill: detail > 1,
      mullions: detail > 1 ? 2 : 0,
      transoms: detail > 1 ? 2 : 0,
    });
  }
  fbox(out, 'brick', W, W.length - (bay - width) / 2, W.length, start, top, -depth, 0, C.brick);
}

function mosque(out, detail) {
  extrude(
    out,
    detail ? 'dress' : 'brick',
    ring,
    site.foundation,
    Y + (detail ? 0.33 : 10.1),
    detail ? C.limestone : C.brick,
    { top: detail === 0 },
  );
  if (detail)
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        W = wallFace(a, b);
      const front = site.front.some((p) => same(p, a)) && site.front.some((p) => same(p, b));
      if (front && detail) courtyardFace(out, W, detail);
      else {
        fbox(out, 'brick', W, 0, W.length, Y + 0.33, Y + 10.06, -0.32, 0, C.brick);
        const n = front ? 15 : detail > 1 ? Math.floor(W.length / 7.2) : 0;
        for (let j = 0; j < n; j++)
          opening(
            out,
            W,
            (W.length * (j + 0.5)) / n,
            Y + 1.25,
            front ? 4.55 : 2.36,
            front ? 7.22 : 5.19,
            {
              head: 'pointed',
              rise: front ? 2.03 : 1.15,
              glass: C.glass,
              glassSlot: 'glass',
              frameSlot: 'dress',
              frameWidth: detail ? 0.095 : 0,
              sill: false,
              frame: C.limestone,
              d: 0.017,
            },
          );
      }
      fbox(out, 'dress', W, 0, W.length, Y + 10.06, Y + 10.42, -0.24, 0.07, C.limestone);
    }
  if (detail) extrude(out, 'terrace', ring, Y + 10.39, Y + 10.64, C.roof);
  for (const [i, dome] of site.domes.entries()) {
    const { center, radius, top, rise } = dome;
    const base = Y + top - rise;
    if (detail) extrude(out, 'brick', dome.ring, Y + 10.62, base, C.brick);
    else
      lathe(
        out,
        'brick',
        center,
        [
          [Y + 10.08, radius, radius],
          [base, radius, radius],
        ],
        8,
        C.brick,
        { capTop: false },
      );
    const profile = [
      [0, 1],
      [0.17, 1.031],
      [0.34, 0.963],
      [0.55, 0.842],
      [0.71, 0.662],
      [0.84, 0.453],
      [0.94, 0.225],
      [0.976, 0.045],
    ];
    const rows = profile
      .filter((_, j) => detail > 0 || j === 0 || j === 3 || j === 6 || j === profile.length - 1)
      .map(([h, r]) => [base + h * rise, r * radius, r * radius]);
    lathe(out, 'dome', center, rows, [8, 16, 26, 42][detail], i % 2 ? C.teal : C.deepTeal);
    lathe(
      out,
      'metal',
      center,
      [
        [Y + top - rise * 0.039, 0.17, 0.17],
        [Y + top, 0.081, 0.081],
      ],
      6,
      C.metal,
    );
  }
}

function clockFace(out, F, y, d, detail) {
  const sides = detail > 1 ? 22 : 12;
  const dial = (r, depth) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i * Math.PI * 2) / sides;
      return F.P(r * Math.cos(a), y + r * Math.sin(a), depth);
    });
  fan(out, 'metal', dial(0.91, d), C.metal);
  fan(out, 'dress', dial(0.81, d + 0.014), C.dial);
  fbox(out, 'metal', F, -0.038, 0.04, y - 0.04, y + 0.59, d + 0.021, d + 0.034, C.hands);
  const P = (x, z) => F.P(x, y + z, d + 0.039);
  quad4(out, 'metal', P(-0.46, -0.21), P(0.01, -0.05), P(0.025, 0.024), P(-0.48, -0.14), C.hands);
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = 0.664 * Math.cos(a),
        h = y + 0.664 * Math.sin(a);
      fbox(
        out,
        'metal',
        F,
        x - 0.032,
        x + 0.032,
        h - 0.037,
        h + 0.037,
        d + 0.018,
        d + 0.025,
        C.hands,
      );
    }
}

function towers(out, detail) {
  const { center, ring: outline, grade, height } = site.tower;
  const peak = grade + height;
  extrude(out, 'brick', outline, grade - 1.64, grade + 0.92, C.brick);
  const turn = Math.atan2(site.axis[1], site.axis[0]);
  const sides = [12, 20, 32, 48][detail];
  lathe(
    out,
    'brick',
    center,
    [
      [grade + 0.78, 3.2, 3.2],
      [grade + 3.42, 3.11, 3.11],
      [peak - 4.5, 2.61, 2.61],
      [peak - 0.54, 2.63, 2.63],
    ],
    sides,
    C.brick,
    { rotation: turn },
  );
  lathe(
    out,
    'dress',
    center,
    [
      [peak - 0.76, 2.65, 2.65],
      [peak, 2.72, 2.72],
    ],
    sides,
    C.limestone,
    { rotation: turn },
  );
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2;
    clockFace(out, facade(center, [Math.cos(a), Math.sin(a)]), peak - 3.23, 2.65, detail);
  }
  const minaret = site.minaret.center,
    top = Y + site.minaret.height;
  const profile = (rows) => rows.map(([y, r]) => [y, r, r]);
  lathe(
    out,
    'brick',
    minaret,
    profile([
      [Y + 9.84, 1.82],
      [Y + 12.23, 1.67],
      [Y + 22.85, 1.31],
      [Y + 23.73, 1.61],
      [Y + 25.04, 1.87],
      [Y + 25.08, 1.13],
      [Y + 28.28, 0.93],
    ]),
    [10, 16, 24, 32][detail],
    C.brick,
  );
  lathe(
    out,
    'dress',
    minaret,
    profile([
      [Y + 24.25, 1.84],
      [Y + 25.1, 1.92],
    ]),
    sides,
    C.limestone,
  );
  lathe(
    out,
    'dome',
    minaret,
    profile([
      [Y + 28.22, 1.02],
      [Y + 29.53, 0.72],
      [Y + 30.27, 0.159],
    ]),
    [10, 14, 20, 28][detail],
    C.deepTeal,
  );
  lathe(
    out,
    'metal',
    minaret,
    profile([
      [Y + 30.25, 0.17],
      [top, 0.08],
    ]),
    6,
    C.metal,
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  mosque(out, detail);
  towers(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
