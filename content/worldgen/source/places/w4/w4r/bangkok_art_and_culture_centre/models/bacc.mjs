/** Pathum Wan corner drum, open gallery balconies, slit windows and public landing. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  fbox,
  lathe,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.12 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.63, metallic: 0.23 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.16 },
};

const pearl = ['e0dfd7', 'd6d5cc', 'd9d9d0', 'cdcdc5'].map(rgb);
const gray = rgb('90948c');
const concrete = rgb('b1b0a6');
const dark = rgb('595f61');
const gold = rgb('bd9853');
const skylight = rgb('78949a');
const glass = ['587580', '65828a', '759096', '6c888c'].map(rgb);
const steel = rgb('969e9b');
const center = [-2.8, 2.4];
const deck = [
  [-32, 2],
  [-22, 15.8],
  [18, 20],
  [29, 15],
  [33, -11],
  [24, -31],
  [-19, -34],
  [-31, -23],
];
const upperDeck = [
  [-30, 0],
  [-19, 14],
  [16, 15.4],
  [27, 14],
  [31, -12],
  [23, -28],
  [-18, -31],
  [-29, -21],
];
const levels = {
  skyline: { sides: 12, columns: 5, slits: 3, rampSteps: 5 },
  district: { sides: 24, columns: 7, slits: 5, rampSteps: 8 },
  street: { sides: 40, columns: 9, slits: 8, rampSteps: 12 },
  closeup: { sides: 56, columns: 11, slits: 10, rampSteps: 16 },
};

const tone = (palette, i) => palette[i % palette.length];
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function podium(out, options, fine) {
  for (let i = 0; i < deck.length; i++) {
    const j = (i + 1) % deck.length;
    const F = wallFace(deck[i], deck[j]);
    const point = (t, y, offset = 0) => {
      const rise = (y - 0.66) / 31.14;
      const [x, z] = deck[i].map((a, axis) => {
        const ground = a + (deck[j][axis] - a) * t;
        const upper = upperDeck[i][axis] + (upperDeck[j][axis] - upperDeck[i][axis]) * t;
        return ground + (upper - ground) * rise + F.normal[axis] * offset;
      });
      return [x, y, z];
    };
    const strip = (slot, x0, x1, y0, y1, color, depth = 0) =>
      quad(
        out,
        slot,
        point(x0, y0, depth),
        point(x1, y0, depth),
        point(x1, y1, depth),
        point(x0, y1, depth),
        color,
      );
    fbox(out, 'base', F, 0, F.length, 0, 0.66, -0.19, 0.015, concrete);
    const color = tone(pearl, i);
    if (i === 2 || i === 3) {
      const sill = 3.4;
      const top = 17.2;
      strip('concrete', 0, 1, 0.66, sill, color);
      strip('concrete', 0, 1, top, 31.8, color);
      const count = options.columns + 2;
      for (let k = 0; k < count; k++) {
        const x0 = k / count;
        const x1 = (k + 1) / count;
        strip('glass', x0, x1, sill, top, tone(glass, k));
        if (fine && k > 0) {
          beam(out, 'trim', point(x0, sill, 0.04), point(x0, top, 0.04), 0.095, 0.11, steel);
        }
      }
      for (const y of [sill, 9.5, 13.5, top]) {
        strip('concrete', 0, 1, y - 0.12, y + 0.13, pearl[1], 0.075);
      }
    } else {
      strip('concrete', 0, 1, 0.66, 31.8, color);
    }
    if (i === 0 || i === 3 || i === 4 || i > 5) {
      for (let k = 0; k < options.slits; k++) {
        const t0 = (k + 0.33) / options.slits;
        const t1 = t0 + 0.4 / options.slits;
        const y0 = i === 3 ? 20.1 : 10.3 + (k % 3) * 2;
        const y1 = Math.min(30.5, y0 + (i === 3 ? 10 : 12.1));
        strip('glass', t0, t1, y0, y1, tone(glass, k + i), 0.034);
      }
    }
  }
  fan(
    out,
    'roof',
    upperDeck.map(([x, z]) => [x, 31.8, z]),
    gray,
  );
}

function roundedGallery(out, options, fine) {
  const n = options.sides;
  const hover = { capTop: false };
  // Separate facing bands follow the white fascia and dark, inset middle gallery.
  lathe(
    out,
    'concrete',
    center,
    [
      [0.55, 23.55, 21.5],
      [10.6, 23.5, 21.5],
    ],
    n,
    pearl[1],
    hover,
  );
  lathe(
    out,
    'glass',
    center,
    [
      [10.42, 23.65, 21.67],
      [13.4, 23.65, 21.67],
    ],
    n,
    glass[1],
    hover,
  );
  lathe(
    out,
    'concrete',
    center,
    [
      [13.4, 23.78, 21.8],
      [17.45, 23.75, 21.8],
    ],
    n,
    pearl[0],
  );
  lathe(
    out,
    'glass',
    center,
    [
      [17.45, 23.48, 21.55],
      [18.68, 23.48, 21.55],
    ],
    n,
    glass[3],
    hover,
  );
  lathe(
    out,
    'glass',
    center,
    [
      [17.45, 20.35, 18.43],
      [23.2, 20.35, 18.43],
    ],
    n,
    dark,
    hover,
  );
  lathe(
    out,
    'concrete',
    center,
    [
      [23.2, 24.68, 22.68],
      [23.58, 24.68, 22.68],
    ],
    n,
    gray,
    { ...hover, capBottom: true },
  );
  lathe(
    out,
    'concrete',
    center,
    [
      [23.58, 24.67, 22.68],
      [30.5, 24.3, 22.35],
    ],
    n,
    pearl[0],
    hover,
  );
  lathe(
    out,
    'glass',
    center,
    [
      [30.5, 24.36, 22.42],
      [32.75, 24.17, 22.25],
    ],
    n,
    glass[1],
    hover,
  );
  lathe(
    out,
    'concrete',
    center,
    [
      [32.75, 24.23, 22.3],
      [37.75, 22.9, 21.2],
    ],
    n,
    pearl[1],
  );
  lathe(
    out,
    'roof',
    center,
    [
      [37.75, 22.9, 21.2],
      [39.78, 20.5, 19.15],
    ],
    n,
    pearl[0],
  );
  lathe(
    out,
    'roof',
    center,
    [
      [39.78, 12.9, 11.7],
      [40.85, 12.9, 11.7],
    ],
    n,
    gray,
  );
  lathe(
    out,
    'glass',
    center,
    [
      [40.85, 12.7, 11.5],
      [42.3, 9.85, 9.05],
      [42.8, 7.8, 7.1],
    ],
    n,
    skylight,
  );

  const visibleArc = (i, count) => -0.085 + (i / count) * 1.17;
  for (let i = 0; i < options.columns; i++) {
    const theta = visibleArc(i, options.columns - 1) * Math.PI;
    const [x, z] = [center[0] + 22.08 * Math.cos(theta), center[1] + 20.32 * Math.sin(theta)];
    lathe(
      out,
      'trim',
      [x, z],
      [
        [17.45, 0.33, 0.33],
        [23.2, 0.34, 0.34],
      ],
      fine ? 9 : 5,
      dark,
      hover,
    );
  }
  const capAngle = (i) => (0.07 + 0.91 * (i / n)) * Math.PI;
  const rim = (t, y, rx, rz) => [
    center[0] + rx * Math.cos(t),
    y + 0.72 * Math.sin(t),
    center[1] + rz * Math.sin(t),
  ];
  for (let i = 0; i < n; i++) {
    const a = capAngle(i + 1);
    const b = capAngle(i);
    quad(
      out,
      'gold',
      rim(a, 37.55, 23.48, 21.79),
      rim(b, 37.55, 23.48, 21.79),
      rim(b, 38.19, 22.86, 21.36),
      rim(a, 38.19, 22.86, 21.36),
      gold,
    );
    quad(
      out,
      'gold',
      rim(a, 38.19, 22.86, 21.36),
      rim(b, 38.19, 22.86, 21.36),
      rim(b, 38.06, 21.28, 19.84),
      rim(a, 38.06, 21.28, 19.84),
      gold,
    );
    if (fine && i % 2 === 0) {
      const low = rim(b, 30.51, 24.44, 22.48);
      const hi = rim(b, 32.71, 24.3, 22.34);
      const flatY = (p, y) => [p[0], y, p[2]];
      beam(out, 'trim', flatY(low, 30.51), flatY(hi, 32.71), 0.08, 0.08, steel);
    }
  }
}

function arrival(out, options, fine) {
  abox(out, 'base', [-29, 0, 18], [29, 0.25, 32.6], concrete);
  abox(out, 'base', [10.5, 0, 23], [26.7, 1.05, 30], gray);
  abox(out, 'base', [13.8, 8.85, 17.9], [25.9, 9.57, 34.2], pearl[1]);
  abox(out, 'glass', [14, 9.57, 25.5], [14.2, 10.71, 34.2], glass[3]);
  abox(out, 'glass', [25.69, 9.57, 25.5], [25.9, 10.71, 34.2], glass[3]);
  for (const x of [15.1, 24.55]) {
    lathe(
      out,
      'trim',
      [x, 28.4],
      [
        [0.25, 0.25, 0.25],
        [8.85, 0.26, 0.26],
      ],
      fine ? 9 : 5,
      steel,
      { capTop: false },
    );
  }
  const count = options.rampSteps;
  for (let i = 0; i < count; i++) {
    const z = 37.5 - (i * 14.9) / count;
    abox(
      out,
      'base',
      [-22.6, 0.25, z - 14.9 / count],
      [-13.4, 0.25 + (2.89 * (i + 1)) / count, z],
      concrete,
    );
  }
  if (fine) {
    for (const x of [14.03, 25.82]) {
      beam(out, 'trim', [x, 10.75, 24.9], [x, 10.75, 34.2], 0.09, 0.09, steel);
      for (let j = 0; j < 5; j++) {
        const z = 25 + j * 2.25;
        beam(out, 'trim', [x, 9.57, z], [x, 10.77, z], 0.08, 0.08, steel);
      }
    }
    for (const x of [-22.42, -13.52]) {
      beam(out, 'trim', [x, 1.29, 37.45], [x, 4.11, 22.57], 0.075, 0.075, steel);
    }
  }
}

function build(out, tier) {
  const options = levels[tier];
  const fine = tier === 'street' || tier === 'closeup';
  podium(out, options, fine);
  roundedGallery(out, options, fine);
  arrival(out, options, fine);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
