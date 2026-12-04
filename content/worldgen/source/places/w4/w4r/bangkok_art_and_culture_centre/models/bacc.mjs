/** Pathum Wan corner drum, open gallery balconies, slit windows and public landing. */
import { beam, normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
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
// Retained W48966995 footprint in the signed southeast-front model frame,
// inset from the mapped polygon to leave corner quantization and routes clear.
const deck = [
  [-42.0331, -8.9402],
  [0.0383, -39.0481],
  [37.8466, 13.9635],
  [29.7277, 17.6540],
  [18.0289, 19.6710],
  [3.0299, 18.0495],
  [-5.8524, 15.2233],
  [-14.9642, 10.1612],
  [-19.2435, 6.7828],
  [-27.0891, 12.2143],
];
const wing = [deck[0], deck[1], [26.9, 0.15], [18, 4], [-13, -3], [-29, 2.5]];
const foundation = -4.7;
const deckHeight = 12.2;
const levels = {
  skyline: { sides: 12, columns: 5, slits: 3 },
  district: { sides: 24, columns: 7, slits: 5 },
  street: { sides: 40, columns: 9, slits: 8 },
  closeup: { sides: 56, columns: 11, slits: 10 },
};

const tone = (palette, i) => palette[i % palette.length];
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function podium(out, options, fine) {
  const lower = outwardRing(deck);
  for (let i = 0; i < lower.length; i++) {
    const F = wallFace(lower[i], lower[(i + 1) % lower.length]);
    const strip = (slot, x0, x1, y0, y1, color, depth = 0) =>
      quad(out, slot, F.P(x0, y0, depth), F.P(x1, y0, depth),
        F.P(x1, y1, depth), F.P(x0, y1, depth), color);
    const street = i < 7;
    const landing = i === 0;
    const sill = landing ? 0.3 : i > 3 && street ? 4.9 : 1.2;
    const approach = i === lower.length - 1;
    const top = approach ? deckHeight : landing ? 10.9 : 9.4;
    strip('base', 0, F.length, foundation, sill, concrete);
    if (!approach) strip('concrete', 0, F.length, top, deckHeight, tone(pearl, i));
    if (street) {
      const setback = landing ? -0.95 : -0.2;
      const count = Math.max(2, Math.round(F.length * options.columns / 27));
      for (let bay = 0; bay < count; bay++) {
        const a = F.length * (bay + 0.025) / count;
        const b = F.length * (bay + 0.975) / count;
        strip('glass', a, b, sill, top, tone(glass, bay), setback);
        if (fine) {
          const middle = F.length * (bay + 0.5) / count;
          beam(out, 'trim', F.P(middle, sill, setback + 0.02), F.P(middle, top, setback + 0.02), 0.08, 0.08, steel);
        }
      }
      for (const end of [0, F.length - 0.2])
        fbox(out,'concrete',F,end,end+0.2,sill,top,setback,0,pearl[1]);
      for (const y of [sill, top - 0.19])
        fbox(out,'concrete',F,0.16,F.length-0.16,y,y+0.19,setback,0,pearl[1]);
      if (landing)
        fbox(out, 'base', F, 0.16, F.length - 0.7, 9.0, 9.36, setback, 0.20, pearl[1]);
    } else if (approach) {
      const start = F.length - 5.4;
      const threshold = 9.36;
      strip('concrete', 0, F.length, sill, threshold, pearl[2]);
      strip('concrete', 0, start, threshold, deckHeight, pearl[2]);
      strip('concrete', F.length - 0.2, F.length, threshold, deckHeight, pearl[2]);
      strip('glass', start, F.length - 0.2, threshold, deckHeight, glass[1], -0.54);
      fbox(out, 'base', F, start, F.length - 0.2, 9.0, threshold, -0.54, 0.28, pearl[1]);
    } else {
      strip('concrete', 0, F.length, sill, top, pearl[2]);
    }
    tri(out,'roof',[-10,deckHeight,-6],F.P(0,deckHeight),F.P(F.length,deckHeight),gray);
  }
  const upper = outwardRing(wing);
  const roof = upper.map(([x,z]) => [x + (-5 - x)*0.055, z + (-15 - z)*0.055]);
  for (let i = 0; i < upper.length; i++) {
    const j = (i + 1) % upper.length;
    const F = wallFace(upper[i], upper[j]);
    const point = (u, y, depth = 0) => {
      const blend = (y - deckHeight) / (31.8 - deckHeight);
      const [x, z] = upper[i].map((a, axis) => {
        const lower = a + (upper[j][axis] - a) * u;
        const higher = roof[i][axis] + (roof[j][axis] - roof[i][axis]) * u;
        return lower + (higher - lower) * blend + F.normal[axis] * depth;
      });
      return [x, y, z];
    };
    quad(out, 'concrete', point(0,deckHeight),point(1,deckHeight),point(1,31.8),point(0,31.8),tone(pearl,i));
    if(i!==1 && i!==2) {
      const number = Math.max(2, Math.round(F.length * options.slits / 44));
      for(let k=0;k<number;k++) {
        const a=(k+0.36)/number, b=(k+0.57)/number, low=15.2+(k%3)*1.25;
        quad(out,'glass',point(a,low,.028),point(b,low,.028),point(b,29.4,.028),point(a,29.4,.028),tone(glass,k+i));
      }
    }
    tri(out,'roof',[-8,31.8,-13],point(0,31.8),point(1,31.8),gray);
  }
}

function galleryFrame(out) {
  const geometry = {};
  // A small plan shear aligns the gallery drum with the retained curved frontage.
  const position = ([x, y, z]) => [
    -1 + (x - center[0]) * 1.02 + (z - center[1]) * 0.4692,
    y,
    -3 + (z - center[1]) * 0.92,
  ];
  const normal = ([x, y, z]) => normalize([x / 1.02, y, (z - 0.4692 * x / 1.02) / 0.92]);
  for (const method of ['addTriangle', 'addQuad', 'addConvexPolygon'])
    geometry[method] = (slot, ref, points, direction, uv, color) =>
      out[method](slot, ref, points.map(position), normal(direction), uv, color);
  return geometry;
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

function build(out, tier) {
  const options = levels[tier];
  const fine = tier === 'street' || tier === 'closeup';
  podium(out, options, fine);
  roundedGallery(galleryFrame(out), options, fine);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
