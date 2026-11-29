import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  concrete: { slot: 'trim', graph: 'concrete_panel', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.16 },
};

const center = site.center;
const [rx, rz] = site.roofRadii;
const rim = site.domeEave;
const height = site.roofHeight;
const brick = rgb('825c4f');
const concrete = rgb('aaa69c');
const roof = rgb('bcbeb7');
const dark = rgb('394b5e');
const glaze = [rgb('445a66'), rgb('526875'), rgb('627887')];
const pale = rgb('e5e2d4');
const blue = rgb('8898a6');
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const polar = (theta, y, r = 1) => [
  center[0] + r * rx * Math.cos(theta),
  y,
  center[1] + r * rz * Math.sin(theta),
];
const circle = (rap, n) =>
  Array.from({ length: n }, (_, i) => {
    const [x, , z] = polar((2 * Math.PI * i) / n, 0, rap);
    return [x, z];
  });

function dome(out, level) {
  const sides = [24, 48, 72, 96][level];
  const bands = [7, 14, 26, 44][level];
  const capR = 14.9;
  const h = height - rim - 1.2;
  const radius = (rx * rx + h * h) / (2 * h);
  const angleAt = Math.asin(rx / radius);
  const topAt = Math.asin(capR / radius);
  const p = (row, i) => {
    const angle = angleAt + ((topAt - angleAt) * row) / bands;
    const r = Math.sin(angle) * radius;
    const y = rim + h - radius * (1 - Math.cos(angle));
    return polar((2 * Math.PI * i) / sides, y, r / rx);
  };
  const tint = (row, col, top) => {
    const sectorPhase = ((col + 0.5) * 16) / sides;
    const peak = 0.5 - Math.abs((sectorPhase % 1) - 0.5);
    const band = (row + (top ? 0.67 : 0.33)) / bands;
    // The light paint forms a repeating pointed band above the blue-gray eave.
    const highlight = Math.min(1, Math.max(0, (band + peak * 0.22 - 0.08) * 2.13));
    return mix(blue, pale, highlight);
  };
  for (let row = 0; row < bands; row++) {
    for (let k = 0; k < sides; k++) {
      const a = p(row, k),
        b = p(row, k + 1),
        c = p(row + 1, k + 1),
        d = p(row + 1, k);
      if (Math.floor((k * 16) / sides) % 2 === 0) {
        tri(out, 'roof', a, d, c, tint(row, k, 0));
        tri(out, 'roof', a, c, b, tint(row, k, 1));
      } else {
        tri(out, 'roof', a, d, b, tint(row, k, 0));
        tri(out, 'roof', b, d, c, tint(row, k, 1));
      }
    }
  }
  lathe(
    out,
    'metal',
    center,
    [
      [p(bands, 0)[1] - 0.2, 15.03, 14.93],
      [height - 0.82, 15.03, 14.93],
    ],
    sides,
    dark,
    { capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    [
      [height - 0.83, 15.04, 14.94],
      [height, 11.65, 11.65],
    ],
    sides,
    pale,
  );
  if (level >= 1) {
    beam(
      out,
      'metal',
      [center[0], height, center[1]],
      [center[0], height + 6.9, center[1]],
      0.22,
      0.22,
      concrete,
    );
    const flag = rgb('9f5445'),
      flagX = center[0] + 0.13,
      flagZ = center[1];
    const count = level >= 2 ? 7 : 3;
    for (let i = 0; i < count; i++) {
      const y = height + 6.75 - (i * 1.69) / count,
        low = y - 1.69 / count;
      const a = [flagX, low, flagZ],
        b = [flagX + 3.45, low - 0.33, flagZ + 0.59],
        c = [flagX + 3.45, y - 0.33, flagZ + 0.59],
        d = [flagX, y, flagZ];
      const color = i % 2 === 0 ? flag : pale;
      quad4(out, 'metal', a, b, c, d, color);
      quad4(out, 'metal', b, a, d, c, color);
    }
  }
}

function base(out, level) {
  const n = [24, 48, 72, 96][level];
  const ring = circle(1, n);
  extrude(out, 'brick', ring, -6.1, rim, brick, { top: false });
  const trim = circle(1.004, n);
  extrude(out, 'metal', trim, rim - 1.04, rim + 0.03, dark, { top: false });
  extrude(out, 'concrete', trim, 1.55, 1.85, concrete, { top: false });
  if (level >= 1) extrude(out, 'concrete', trim, 5.3, 5.57, concrete, { top: false });
  if (level >= 2) {
    const bays = 48;
    for (let i = 0; i < bays; i++) {
      const theta = (2 * Math.PI * i) / bays;
      beam(
        out,
        'concrete',
        polar(theta, -1.7, 1.007),
        polar(theta, rim - 1.05, 1.007),
        0.26,
        0.36,
        concrete,
      );
    }
  }
  const entries = [-2.78, -0.29, 0.72, 1.66, 2.61];
  for (let i = 0; i < entries.length; i++) {
    const theta = entries[i];
    const nPanels = [1, 3, 5, 8][level];
    const y0 = theta < 0 ? -1.4 : 0.02;
    const y1 = 5.3;
    for (let j = 0; j < nPanels; j++) {
      const a = theta - 0.077 + (0.154 * j) / nPanels,
        b = theta - 0.077 + (0.154 * (j + 1)) / nPanels;
      quad4(
        out,
        'glazing',
        polar(a, y0, 1.005),
        polar(a, y1, 1.005),
        polar(b, y1, 1.005),
        polar(b, y0, 1.005),
        glaze[j % glaze.length],
      );
      if (level >= 1) beam(out, 'metal', polar(a, y0, 1.009), polar(a, y1, 1.009), 0.22, 0.2, dark);
    }
    const a = theta - 0.083,
      b = theta + 0.083;
    const canopy = [polar(a, y1, 1), polar(b, y1, 1), polar(b, y1, 1.047), polar(a, y1, 1.047)].map(
      ([x, , z]) => [x, z],
    );
    extrude(out, 'metal', canopy, y1, y1 + 0.42, dark);
  }
}

function northWing(out, level) {
  const wing = site.annex;
  extrude(out, 'brick', wing, -7.2, 8.42, brick, { top: false });
  extrude(out, 'concrete', wing, 8.42, 9.02, concrete, { topSlot: 'roof', topColor: roof });
  const left = wing[6];
  const right = wing[5];
  const length = Math.hypot(right[0] - left[0], right[1] - left[1]);
  const F = facade(
    left,
    right.map((v, i) => (v - left[i]) / length),
  );
  const windows = [4, 8, 13, 18][level];
  for (let i = 0; i < windows; i++) {
    const start = (length * i) / windows,
      end = (length * (i + 1)) / windows;
    fbox(
      out,
      'glazing',
      F,
      start + 0.32,
      end - 0.32,
      -3.4,
      5.09,
      -0.23,
      0.04,
      glaze[i % glaze.length],
    );
    if (level >= 2)
      fbox(out, 'concrete', F, start + 0.07, start + 0.31, -3.6, 7.15, -0.28, 0.04, concrete);
  }
  if (level >= 1) {
    const y = 9.03;
    const skylights = [
      [-33, -117],
      [-9, -123],
      [-38, -131],
      [-13, -136],
    ];
    for (const [x, z] of skylights) {
      const r = [
        [x - 2.3, z - 1.15],
        [x + 2.3, z - 1.15],
        [x + 2.3, z + 1.15],
        [x - 2.3, z + 1.15],
      ];
      extrude(out, 'metal', r, y, y + 1, dark, { topSlot: 'glazing', topColor: glaze[1] });
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  base(out, level);
  northWing(out, level);
  dome(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
