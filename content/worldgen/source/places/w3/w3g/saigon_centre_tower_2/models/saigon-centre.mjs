/** Phase-two Saigon Centre office and residence tower with its retail podium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.33 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.49 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};
const glazing = rgb('617d90');
const blue = rgb('7792a3');
const lobby = rgb('3e5763');
const white = rgb('e0e0d8');
const silver = rgb('a3b4b9');
const warm = rgb('cbc3ad');
const bronze = rgb('a29785');
const slate = rgb('747e83');
const green = rgb('788c6d');

function volume(out, slot, x, z, width, depth, low, high, tint, cut = 0.8) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, cut),
      chamferedRectangle(x, high, z, width, depth, cut),
    ],
    tint,
  );
}

const spandrel = rgb('55718a');
const mullion = rgb('a7bccb');
const shadow = rgb('33434f');
const notchTone = rgb('8b9295');

/** Office storeys of 4.5 m from the podium roof, then hotel storeys of 3.69 m. */
const office = 26.6;
const hotel = office + 24 * 4.5;
const storeys = [
  ...Array.from({ length: 24 }, (_, i) => office + i * 4.5),
  ...Array.from({ length: 17 }, (_, i) => hotel + i * 3.69),
];
const crown = 193.7;
const lowRoof = 183.9;
const upperWing = 125.4;
const lowerWing = 107.6;

/** One upright rectangle of a face: `side` names the outward axis, `a` to `b` runs along the face. */
const faces = [
  // The taller slab on the Le Loi side.
  { side: '-x', at: -22.65, a: 1.2, b: 18.35, low: office, high: crown },
  { side: '+x', at: 26.1, a: 1.2, b: 18.35, low: office, high: crown },
  { side: '-z', at: 1.2, a: -22.65, b: -21.45, low: office, high: lowRoof },
  { side: '-z', at: 1.2, a: 21.2, b: 26.1, low: office, high: lowRoof },
  { side: '-z', at: 1.2, a: -22.65, b: 26.1, low: lowRoof, high: crown },
  { side: '+z', at: 18.35, a: -22.65, b: -19.1, low: office, high: upperWing },
  { side: '+z', at: 18.35, a: 23.3, b: 26.1, low: office, high: upperWing },
  { side: '+z', at: 18.35, a: -22.65, b: 26.1, low: upperWing, high: crown },
  // The lower slab behind it.
  { side: '-x', at: -21.45, a: -18.35, b: 1.2, low: office, high: lowRoof },
  { side: '+x', at: 21.2, a: -18.35, b: 1.2, low: office, high: lowRoof },
  { side: '-z', at: -18.35, a: -21.45, b: 21.2, low: office, high: lowRoof },
  // Two steps toward Le Loi.
  { side: '-x', at: -19.1, a: 18.35, b: 27.2, low: office, high: upperWing },
  { side: '+x', at: 23.3, a: 18.35, b: 27.2, low: office, high: upperWing },
  { side: '+z', at: 27.2, a: -19.1, b: 23.3, low: lowerWing, high: upperWing },
  { side: '-x', at: -18.9, a: 27.2, b: 32.2, low: office, high: lowerWing },
  { side: '+x', at: 23.1, a: 27.2, b: 32.2, low: office, high: lowerWing },
  { side: '+z', at: 32.2, a: -18.9, b: 23.1, low: office, high: lowerWing },
];

/** A flat sheet on a face, turned outward. */
function sheet(out, slot, face, a, b, low, high, off, tint) {
  const d = face.side[0] === '-' ? face.at - off : face.at + off;
  const p = (t, y) => (face.side[1] === 'x' ? [d, y, t] : [t, y, d]);
  const forward = face.side === '-x' || face.side === '+z';
  const [l, r] = forward ? [a, b] : [b, a];
  const points = [p(l, low), p(r, low), p(r, high), p(l, high)];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function facade(out, face, detail) {
  const { a, b, low, high } = face;
  // Panes in slightly different tones, one storey high and about four metres wide.
  if (detail.panes) {
    const count = Math.max(1, Math.round((b - a) / detail.panes));
    for (const [k, y] of storeys.entries()) {
      const top = storeys[k + 1] ?? crown;
      if (y >= high - 0.5 || top <= low + 0.5) continue;
      for (let i = 0; i < count; i++) {
        const tone = panes[(((i * 7) ^ (k * 5)) + k * 3) % panes.length];
        sheet(out, 'glass', face, a + ((b - a) * i) / count, a + ((b - a) * (i + 1)) / count, Math.max(low, y), Math.min(high, top), 0.03, tone);
      }
    }
  }
  if (detail.mullions && b - a > detail.mullions) {
    const count = Math.round((b - a) / detail.mullions);
    for (let i = 1; i < count; i++) {
      const t = a + ((b - a) * i) / count;
      sheet(out, 'trim', face, t - 0.045, t + 0.045, low, high, 0.06, mullion);
    }
  }
  for (const [k, y] of storeys.entries()) {
    if (k % detail.belts || y < low - 0.01 || y > high - 1) continue;
    sheet(out, 'glass', face, a, b, y, y + (y < hotel - 0.1 ? 1.25 : 1.05), 0.1, spandrel);
  }
  sheet(out, 'trim', face, a, b, high - 0.45, high, 0.12, slate);
}

/** The sign panel near the top of the end face toward Pasteur Street. */
function sign(out, face) {
  sheet(out, 'trim', face, 4.4, 15.5, 187.1, 190.6, 0.16, rgb('8593a0'));
  const strokes = {
    K: [[0.1, 0, 0.1, 1], [0.1, 0.42, 0.78, 1], [0.3, 0.55, 0.82, 0]],
    e: [[0.1, 0.36, 0.66, 0.36], [0.66, 0.36, 0.66, 0.66], [0.1, 0.68, 0.66, 0.68], [0.1, 0.04, 0.1, 0.68], [0.1, 0.05, 0.66, 0.05]],
    p: [[0.1, -0.3, 0.1, 0.7], [0.1, 0.68, 0.66, 0.68], [0.66, 0.05, 0.66, 0.68], [0.1, 0.05, 0.66, 0.05]],
    l: [[0.12, 0, 0.12, 1]],
  };
  const size = 2.1;
  let at = 4.95;
  for (const letter of 'Keppel') {
    for (const [x0, y0, x1, y1] of strokes[letter]) {
      const p = (x, y) => [face.at - 0.26, 187.95 + y * size, at + x * size];
      beam(out, 'trim', p(x0, y0), p(x1, y1), 0.36, 0.12, white);
    }
    at += (letter === 'K' ? 0.98 : 0.84) * size;
  }
}

const panes = ['7996ac', '7f9cb1', '7491a7', '85a1b5', '7a98ad'].map(rgb);

function tower(out, detail) {
  // Plain bodies behind the drawn faces. They reach into each other, so no gap can open.
  box(out, 'glass', [-22.65, 26.3, 1.2], [26.1, crown - 0.3, 18.35], blue);
  box(out, 'glass', [-21.45, 26.3, -18.35], [21.2, lowRoof - 0.02, 1.6], blue);
  box(out, 'glass', [-19.1, 26.3, 18], [23.3, upperWing - 0.02, 27.2], blue);
  box(out, 'glass', [-18.9, 26.3, 27], [23.1, lowerWing - 0.02, 32.2], blue);
  for (const face of faces) facade(out, face, detail);
  // Roofs, the glass rail of the lower slab, the planted step and the plant on the upper one.
  box(out, 'roof', [-22.3, crown - 0.4, 1.55], [25.75, crown, 18], slate);
  box(out, 'roof', [-21.1, lowRoof - 0.1, -18], [20.85, lowRoof + 0.1, 1.3], slate);
  box(out, 'roof', [-18.75, upperWing - 0.1, 18.3], [22.95, upperWing + 0.1, 26.85], slate);
  box(out, 'roof', [-18.55, lowerWing - 0.1, 27.1], [22.75, lowerWing + 0.5, 31.85], green);
  if (!detail.fine) return;
  for (const [x0, x1, z0, z1] of [
    [-21.35, 21.1, -18.25, -18.17],
    [-21.35, -21.27, -18.17, 1.15],
    [21.02, 21.1, -18.17, 1.15],
  ])
    box(out, 'glass', [x0, lowRoof, z0], [x1, lowRoof + 1.25, z1], mullion);
  for (const x of [-16.5, -5, 6.5]) box(out, 'trim', [x, upperWing + 0.1, 19.4], [x + 8, upperWing + 2.1, 25.6], shadow);
  const end = faces[8];
  const back = faces[10];
  for (let i = 0; i < 13; i++) {
    const y = hotel + i * 3.69 + 1.35;
    sheet(out, 'trim', end, -9.2, -7.8, y, y + 1.3, 0.16, shadow);
    sheet(out, 'trim', end, -9.2, -7.8, y - 0.12, y + 0.08, 0.2, notchTone);
    sheet(out, 'trim', back, 7.7, 9.1, y, y + 1.3, 0.16, shadow);
    sheet(out, 'trim', faces[0], 1.24, 2.35, y, y + 1.3, 0.16, notchTone);
  }
  sheet(out, 'trim', end, -0.1, 1.1, office + 3, hotel - 1, 0.16, shadow);
  sheet(out, 'trim', faces[11], 18.45, 19.6, office, lowerWing, 0.16, shadow);
  sign(out, faces[0]);
}

const podiumRing = [
  [-28, -26.5],
  [31.75, -27.07],
  [30.59, 41.44],
  [-28, 68.05],
];

function retailEdge(out, index, detail) {
  const [x, z] = podiumRing[index];
  const [endX, endZ] = podiumRing[(index + 1) % podiumRing.length];
  const dx = endX - x;
  const dz = endZ - z;
  const length = Math.hypot(dx, dz);
  const east = dz / length;
  const south = -dx / length;
  const at = (t, y, off = 0.05) => [x + dx * t + east * off, y, z + dz * t + south * off];
  function facing(slot, a, b, low, high, tint, off) {
    const points = [at(b, low, off), at(a, low, off), at(a, high, off), at(b, high, off)];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  // The rear wall is blank and white. Only its corner on Nam Ky Khoi Nghia is glass behind fins.
  if (index === 0) {
    facing('wall', 0, 0.9, 0.2, 26.59, white);
    facing('glass', 0.9, 1, 0.2, 26.59, lobby);
    for (let i = 0; i < 6; i++) facing('trim', 0.905 + i * 0.017, 0.911 + i * 0.017, 7.5, 26.55, silver, 0.2);
    for (const t of [0.18, 0.36, 0.54, 0.72]) facing('trim', t, t + 0.0015, 0.4, 26.4, silver, 0.08);
    return;
  }
  const main = index === 2;
  const publicEdge = main || index === 1;
  facing('glass', 0, 1, 0.22, 7.65, lobby);
  facing('glass', 0, 1, 7.68, 19.2, blue);
  facing('wall', 0, 1, 19.2, 26.59, white);
  const count = publicEdge ? detail.pattern : Math.max(3, Math.floor(detail.pattern / 2));
  for (let i = 0; i < count; i++) {
    const a = i / count;
    const b = (i + 1) / count;
    const span = detail.pattern > 8 ? 0.055 / (length / count) : 0.18 / (length / count);
    facing('trim', a, a + span / count, 1.05, 26.56, bronze, 0.12);
    if (i % 4 !== 3) facing('glass', a + 0.13 / count, b - 0.13 / count, 20.46, 24.68, blue, 0.12);
    if (!publicEdge || i > Math.floor(count * (main ? 0.59 : 0.5))) continue;
    facing('glass', a + 0.045 / count, b - 0.045 / count, 8.1, 19.15, rgb('9da9ac'), 0.08);
    if (detail.pattern < 8) continue;
    const motifs = detail.pattern >= 15 ? 3 : 2;
    for (let j = 0; j < motifs; j++) {
      const mid = a + ((j + 0.5) * (b - a)) / motifs;
      const width = 0.34 / (count * motifs);
      for (const y of [9.28, 11.22, 13.16, 15.1, 17.04, 18.78]) {
        const points = [
          at(mid, y - 0.66, 0.13),
          at(mid - width, y, 0.13),
          at(mid, y + 0.66, 0.13),
          at(mid + width, y, 0.13),
        ];
        quad(out, 'trim', points, normalFor(...points.slice(0, 3)), white);
      }
    }
  }
  for (const y of [0.67, 7.7, 12.3, 16.7, 19.2, 24.8]) {
    facing('trim', 0, 1, y, y + (y === 7.7 || y === 19.2 ? 0.31 : 0.095), silver, 0.17);
  }
  if (!publicEdge) return;
  const doors = main ? [0.11, 0.31] : [0.5, 0.68];
  const threshold = main ? 0.65 : 0;
  const stepOutline = (a, b, far) =>
    [at(b, 0), at(a, 0), at(a, 0, far), at(b, 0, far)].map(([x, , z]) => [x, z]);
  for (const [d, t, h] of [
    [0.29, 1.23, 0.19],
    [0.12, 0.86, 0.36],
    [0.0, 0.5, 0.54],
  ]) {
    prism(
      out,
      'base',
      stepOutline(doors[0] - d / length, doors[1] + d / length, t),
      -0.8,
      h + threshold,
      slate,
    );
  }
  facing(
    'trim',
    doors[0] - 0.005,
    doors[1] + 0.005,
    threshold + 0.54,
    threshold + 5.7,
    bronze,
    0.19,
  );
  facing('glass', doors[0], doors[1], threshold + 0.57, threshold + 4.03, lobby, 0.22);
  if (detail.pattern >= 8) {
    for (let i = 1; i < 6; i++) {
      const t = doors[0] + ((doors[1] - doors[0]) * i) / 6;
      beam(
        out,
        'trim',
        at(t, threshold + 0.59, 0.25),
        at(t, threshold + 4.035, 0.25),
        0.06,
        0.058,
        bronze,
      );
    }
  }
}

function podium(out, detail) {
  prism(out, 'base', podiumRing, -1.6, 0.54, warm);
  prism(out, 'glass', podiumRing, 0.52, 26.73, lobby);
  prism(out, 'roof', podiumRing, 26.69, 26.95, slate);
  for (let i = 0; i < podiumRing.length; i++) retailEdge(out, i, detail);
  if (detail.pattern >= 8) {
    box(out, 'roof', [-24.4, 26.95, 35.6], [-10.2, 27.22, 48.85], green);
    box(out, 'roof', [2.95, 26.95, 35.5], [12.75, 27.22, 44.15], green);
  }
}

function build(out, detail) {
  tower(out, detail);
  podium(out, detail);
}
export const buildSkyline = (out) => build(out, { belts: 5, pattern: 3 });
export const buildDistrict = (out) => build(out, { belts: 1, mullions: 7, pattern: 11 });
export const buildStreet = (out) => build(out, { fine: true, belts: 1, mullions: 2.9, panes: 11, pattern: 15 });
export const buildCloseup = (out) => build(out, { fine: true, belts: 1, mullions: 1.5, panes: 4.4, pattern: 21 });
