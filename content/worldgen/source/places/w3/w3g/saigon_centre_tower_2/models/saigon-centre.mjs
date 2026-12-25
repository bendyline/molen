/** Saigon Centre: the phase-two tower, the older phase-one tower beside it and their two retail podiums. */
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
const fin = rgb('4b555c');
const granite = rgb('585d66');
const graniteLight = rgb('676c74');
const ribbon = rgb('4f6064');
const slotBlue = rgb('6d95b8');
const line = rgb('c3c4c0');
const panel = rgb('d3d5d2');
const stone = rgb('b9b3a9');
const plate = rgb('5b6268');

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

/** A Keppel sign panel. `from` is its left end as a visitor reads it, `low` its lower edge. */
function sign(out, face, from, low, size, tint = rgb('8593a0')) {
  const along = face.side === '-x' || face.side === '+z' ? 1 : -1;
  const outward = face.side[0] === '-' ? -1 : 1;
  const p = (t, y) => {
    const d = face.at + outward * 0.26;
    const s = from + along * t;
    return face.side[1] === 'x' ? [d, y, s] : [s, y, d];
  };
  const ends = [from, from + along * size * 5.3].sort((l, r) => l - r);
  sheet(out, 'trim', face, ...ends, low, low + size * 1.67, 0.16, tint);
  const strokes = {
    K: [[0.1, 0, 0.1, 1], [0.1, 0.42, 0.78, 1], [0.3, 0.55, 0.82, 0]],
    e: [[0.1, 0.36, 0.66, 0.36], [0.66, 0.36, 0.66, 0.66], [0.1, 0.68, 0.66, 0.68], [0.1, 0.04, 0.1, 0.68], [0.1, 0.05, 0.66, 0.05]],
    p: [[0.1, -0.3, 0.1, 0.7], [0.1, 0.68, 0.66, 0.68], [0.66, 0.05, 0.66, 0.68], [0.1, 0.05, 0.66, 0.05]],
    l: [[0.12, 0, 0.12, 1]],
  };
  let at = size * 0.26;
  for (const letter of 'Keppel') {
    for (const [x0, y0, x1, y1] of strokes[letter]) {
      const q = (x, y) => p(at + x * size, low + (0.4 + y) * size);
      beam(out, 'trim', q(x0, y0), q(x1, y1), size * 0.17, 0.12, white);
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
  fins(out, detail);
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
  // The face toward Nam Ky Khoi Nghia: a wide dark opening at every hotel storey of the lower slab.
  for (let i = 0; i < 13; i++) {
    const y = hotel + i * 3.69 + 1.2;
    sheet(out, 'trim', faces[9], -2.6, 0.9, y, y + 1.7, 0.16, shadow);
    sheet(out, 'trim', faces[9], -7.4, -6.3, y, y + 1.3, 0.16, shadow);
  }
  sheet(out, 'trim', faces[1], 4.2, 14.6, office + 9.6, office + 12.4, 0.16, shadow);
  sign(out, faces[0], 4.4, 187.1, 2.1);
  sign(out, faces[1], 15.4, 187.1, 2.1);
  sign(out, faces[7], 9.6, 187.1, 2.1);
}

/** Dark upright fins on the lower slab and the steps toward Nam Ky Khoi Nghia, and the dark slot beside them. */
function fins(out, detail) {
  if (!detail.fins) return;
  const put = (face, a, b, low, high, count) => {
    for (let i = 0; i < count; i++) {
      const t = a + ((b - a) * (i + 0.5)) / count;
      if (detail.fine) box(out, 'trim', [face.at - 0.1, low, t - 0.24], [face.at + 0.42, high, t + 0.24], fin);
      else sheet(out, 'trim', face, t - 0.3, t + 0.3, low, high, 0.2, fin);
    }
  };
  put(faces[9], -18.1, 0.9, office, 134.2, detail.fins);
  put(faces[15], 27.4, 32, office, lowerWing, Math.round(detail.fins / 3));
  put(faces[12], 20.4, 27, office, lowerWing, Math.round(detail.fins / 2.4));
  sheet(out, 'glass', faces[12], 18.4, 20, office, upperWing, 0.14, shadow);
}

/** The seam between the two podiums, from the step in the mapped rear wall. */
const seam = -30.5;
const podiumRing = [
  [seam, -26.5],
  [31.75, -27.07],
  [30.59, 41.44],
  [seam, 69.19],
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
  // Toward the old podium only the top storey shows: a plain white wall.
  if (index === 3) {
    facing('wall', 0, 1, 18.6, 26.59, white);
    for (const y of [22.6, 26.1]) facing('trim', 0, 1, y, y + 0.12, silver, 0.1);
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
  prism(out, 'base', podiumRing, -1.5, 0.54, warm);
  prism(out, 'glass', podiumRing, 0.52, 26.73, lobby);
  prism(out, 'roof', podiumRing, 26.69, 26.95, slate);
  for (let i = 0; i < podiumRing.length; i++) retailEdge(out, i, detail);
  if (detail.pattern >= 8) {
    box(out, 'roof', [-24.4, 26.95, 35.6], [-10.2, 27.22, 48.85], green);
    box(out, 'roof', [2.95, 26.95, 35.5], [12.75, 27.22, 44.15], green);
  }
}

/** Points on the circle through three plan points, from the first to the last. */
function arcThrough([ax, az], [bx, bz], [cx, cz], count) {
  const d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
  const [a, b, c] = [ax * ax + az * az, bx * bx + bz * bz, cx * cx + cz * cz];
  const ox = (a * (bz - cz) + b * (cz - az) + c * (az - bz)) / d;
  const oz = (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / d;
  const radius = Math.hypot(ax - ox, az - oz);
  const from = Math.atan2(az - oz, ax - ox);
  let sweep = Math.atan2(cz - oz, cx - ox) - from;
  if (sweep < 0) sweep += Math.PI * 2;
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = from + (sweep * i) / count;
    return [ox + Math.cos(t) * radius, oz + Math.sin(t) * radius];
  });
}

/** One plan edge of a ring with the outside on its left: sheets on it by metres along and metres up. */
function edge([x, z], [endX, endZ]) {
  const length = Math.hypot(endX - x, endZ - z);
  const [dx, dz] = [(endX - x) / length, (endZ - z) / length];
  const at = (t, y, off) => [x + dx * t + dz * off, y, z + dz * t - dx * off];
  return {
    length,
    at,
    sheet(out, slot, a, b, low, high, off, tint) {
      const points = [at(b, low, off), at(a, low, off), at(a, high, off), at(b, high, off)];
      quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
    },
  };
}

/** A thin ledge that follows a plan curve and stands out from it: top, underside and front. */
function ledge(out, points, low, high, off, tint) {
  const far = points.map((point, i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(after[0] - before[0], after[1] - before[1]);
    return [point[0] + ((after[1] - before[1]) / length) * off, point[1] - ((after[0] - before[0]) / length) * off];
  });
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[i], points[i + 1], far[i + 1], far[i]];
    const up = [a, b, c, d].map(([x, z]) => [x, high, z]);
    const down = [d, c, b, a].map(([x, z]) => [x, low, z]);
    const front = [[c[0], low, c[1]], [d[0], low, d[1]], [d[0], high, d[1]], [c[0], high, c[1]]];
    const flip = normalFor(...up.slice(0, 3))[1] < 0;
    for (const points of [up, down]) {
      const face = flip ? [...points].reverse() : points;
      quad(out, 'trim', face, normalFor(...face.slice(0, 3)), tint);
    }
    quad(out, 'trim', front, normalFor(...front.slice(0, 3)), tint);
  }
}

/**
 * The phase-one tower: 25 storeys and 106 m, cut from the photographs of 2009, 2017 and 2020. Ten low storeys of
 * flats stand on eleven office storeys, and those on the four storeys of the old podium.
 */
const oldRoof = 98.6;
const oldTop = 106;
const oldPodium = 18.9;
const wingTop = 63.6;
const oldStoreys = [
  ...Array.from({ length: 11 }, (_, i) => ({ low: 22.3 + i * 3.7, high: 24.1 + i * 3.7 })),
  ...Array.from({ length: 10 }, (_, i) => ({ low: 66.2 + i * 3.12, high: 67.8 + i * 3.12 })),
];
const bays = [
  { side: '-x', at: -72.9, a: 34.8, b: 61 },
  { side: '+x', at: -39.2, a: 34.8, b: 61 },
  { side: '-z', at: 32.8, a: -69.3, b: -41.5 },
  { side: '+z', at: 64.1, a: -69.3, b: -41.5, from: wingTop },
];
const recesses = [
  { side: '-z', at: 34.8, a: -72.9, b: -69.3 },
  { side: '-z', at: 34.8, a: -41.5, b: -39.2 },
  { side: '+z', at: 61, a: -72.9, b: -69.3 },
  { side: '+z', at: 61, a: -41.5, b: -39.2 },
  { side: '-x', at: -69.3, a: 61, b: 64.1 },
  { side: '+x', at: -41.5, a: 61, b: 64.1 },
];

/** One wide side: granite with two ribbons of windows a storey and a strip of blue glass between them. */
function bay(out, face, detail) {
  const low = face.from ?? oldPodium;
  const mid = (face.a + face.b) / 2;
  sheet(out, 'glass', face, mid - 1.5, mid + 1.5, low, oldRoof - 1.7, 0.05, slotBlue);
  if (!detail.every) return;
  for (const s of [-1, 1]) sheet(out, 'trim', face, mid + s * 1.72 - 0.2, mid + s * 1.72 + 0.2, low, oldRoof, 0.14, line);
  const halves = [
    [face.a + 0.9, mid - 2.6],
    [mid + 2.6, face.b - 0.9],
  ];
  for (const [k, storey] of oldStoreys.entries()) {
    if (storey.low < low + 0.3) continue;
    if (detail.fine) sheet(out, 'trim', face, mid - 1.5, mid + 1.5, storey.high + 0.5, storey.high + 0.72, 0.1, fin);
    for (const [a, b] of halves) {
      sheet(out, 'glass', face, a, b, storey.low, storey.high, 0.06, ribbon);
      if (!detail.fine) continue;
      sheet(out, 'trim', face, a - 0.25, b + 0.25, storey.high, storey.high + 0.2, 0.2, line);
      sheet(out, 'trim', face, a - 0.25, b + 0.25, storey.low - 0.2, storey.low, 0.2, line);
      // One or two panes stand open or dark in most rows, as in the photograph.
      if (detail.panes < 5 && k % 3 !== 1) {
        const at = a + ((k * 5) % 7) * 1.25 + 0.4;
        sheet(out, 'glass', face, at, at + 1.15, storey.low + 0.06, storey.high - 0.06, 0.1, shadow);
      }
    }
  }
  if (detail.fine && low < 60)
    for (const [a, b] of halves) sheet(out, 'trim', face, a, b, 62.8, 63.9, 0.1, graniteLight);
}

function phaseOneTower(out, detail) {
  const [x0, x1, z0, z1] = [-69.3, -41.5, 32.8, 64.1];
  box(out, 'base', [x0, oldPodium - 0.4, z0], [x1, oldRoof - 0.03, z1], granite);
  box(out, 'base', [-72.9, oldPodium - 0.4, 34.8], [-39.2, oldRoof, 61], granite);
  for (const face of bays) bay(out, face, detail);
  if (detail.fine)
    for (const face of recesses)
      for (const storey of oldStoreys) {
        const inset = (face.b - face.a) * 0.18;
        sheet(out, 'glass', face, face.a + inset, face.b - inset, storey.low, storey.high, 0.06, ribbon);
        sheet(out, 'trim', face, face.a + 0.08, face.b - 0.08, storey.high, storey.high + 0.2, 0.12, line);
      }
  // The penthouse behind the open crown, and the pale plates that ride on slim columns over each side.
  box(out, 'roof', [-71.6, oldRoof - 0.4, 36.1], [-40.5, oldRoof + 0.08, 59.7], slate);
  box(out, 'glass', [-67.4, oldRoof - 0.2, 37.9], [-43.4, 103.4, 57.9], shadow);
  const thick = 0.45;
  for (const face of bays) {
    const wide = face.side[1] === 'x';
    const top = wide ? oldTop : oldTop - 2;
    const mid = (face.a + face.b) / 2;
    const sign = face.side[0] === '-' ? -1 : 1;
    const span = (from, to, low, high, a, b, tint) => {
      const [n, f] = [face.at + sign * from, face.at + sign * to].sort((l, r) => l - r);
      if (wide) box(out, 'trim', [n, low, a], [f, high, b], tint);
      else box(out, 'trim', [a, low, n], [b, high, f], tint);
    };
    const ends = [
      [face.a - 0.5, mid - 1.7],
      [mid + 1.7, face.b + 0.5],
    ];
    for (const [a, b] of ends) span(-5.4, 0.9, top - thick, top, a, b, plate);
    if (!detail.every) continue;
    for (const [a, b] of ends)
      for (const t of detail.fine ? [0.09, 0.5, 0.91] : [0.09, 0.91]) {
        const c = a + (b - a) * t;
        span(-0.75, -0.35, oldRoof - 0.1, top - thick + 0.02, c - 0.2, c + 0.2, line);
      }
  }
  if (!detail.fine) return;
  for (const face of [
    { side: '-x', at: -67.4, a: 37.9, b: 57.9 },
    { side: '+x', at: -43.4, a: 37.9, b: 57.9 },
    { side: '-z', at: 37.9, a: -67.4, b: -43.4 },
    { side: '+z', at: 57.9, a: -67.4, b: -43.4 },
  ])
    for (let t = face.a + 0.8; t < face.b; t += 1.6) sheet(out, 'trim', face, t - 0.07, t + 0.07, oldRoof + 0.1, 103.3, 0.05, line);
  // The two sign boards hang between the columns of the crown.
  box(out, 'trim', [-73.4, 99.4, 36], [-73.05, 102.7, 45.6], rgb('747e88'));
  box(out, 'trim', [-39.05, 99.4, 50.2], [-38.7, 102.7, 59.8], rgb('747e88'));
  sign(out, { side: '-x', at: -73.3 }, 36.2, 99.5, 1.76, rgb('7b8690'));
  sign(out, { side: '+x', at: -38.8 }, 59.6, 99.5, 1.76, rgb('7b8690'));
}

/** The pale office wing on the Le Loi side with its round glass end and a sunshade at every storey. */
function roundWing(out, detail) {
  const curve = arcThrough([-61.1, 76.3], [-66.1, 76], [-69.7, 69.4], detail.arc);
  const ring = [[-69.42, 63.9], [-41.32, 63.9], [-41.3, 67.3], ...curve];
  prism(out, 'wall', ring, oldPodium - 0.4, wingTop - 0.02, panel);
  prism(out, 'roof', ring.map(([x, z]) => [x + (x < -55 ? 0.35 : -0.35), z - 0.3]), wingTop - 0.3, wingTop + 0.06, slate);
  const long = edge([-41.3, 67.3], [-61.1, 76.3]);
  const short = edge([-69.7, 69.4], [-69.45, 64.1]);
  const floors = Array.from({ length: 12 }, (_, i) => oldPodium + 0.75 + i * 3.7);
  for (let i = 0; i + 1 < curve.length; i++) {
    const piece = edge(curve[i], curve[i + 1]);
    piece.sheet(out, 'glass', 0, piece.length, oldPodium, wingTop - 0.4, 0.06, slotBlue);
  }
  if (!detail.every) {
    for (let i = 0; i < 12; i += 3) long.sheet(out, 'glass', 0.6, long.length - 0.4, floors[i] + 0.6, floors[i] + 5, 0.1, blue);
    return;
  }
  for (const y of floors) {
    if (y + 2.3 > wingTop) continue;
    long.sheet(out, 'glass', 0.7, long.length - 0.5, y + 0.6, y + 2.3, 0.05, blue);
    short.sheet(out, 'glass', 0.6, short.length - 0.7, y + 0.6, y + 2.3, 0.05, blue);
    if (detail.fine) {
      for (const side of [long, short]) {
        side.sheet(out, 'trim', 0.1, side.length - 0.1, y + 2.3, y + 2.42, 0.12, slate);
        side.sheet(out, 'trim', 0.1, side.length - 0.1, y + 0.42, y + 0.6, 0.12, slate);
      }
      ledge(out, curve, y + 2.75, y + 2.95, 1.15, plate);
    } else
      for (let i = 0; i + 1 < curve.length; i++) {
        const piece = edge(curve[i], curve[i + 1]);
        piece.sheet(out, 'trim', 0, piece.length, y + 2.5, y + 3, 0.16, plate);
      }
  }
  if (detail.fine)
    for (let i = 1; i + 1 < curve.length; i++) {
      const piece = edge(curve[i], curve[i + 1]);
      piece.sheet(out, 'trim', -0.05, 0.05, oldPodium, wingTop - 0.4, 0.1, slate);
    }
  ledge(out, [[-41.3, 67.3], ...curve, [-69.4, 64.2]], wingTop - 0.1, wingTop + 0.3, 1, plate);
  if (detail.fine) box(out, 'roof', [-58, wingTop, 64.6], [-46, wingTop + 1.5, 67.4], green);
}

/** The old podium: stone walls with a finned upper storey, a blank rear and the round glass corner on Pasteur Street. */
function phaseOnePodium(out, detail) {
  const top = 19;
  const corner = arcThrough([-54.9, 80.3], [-65.4, 82.4], [-79.6, 73.4], Math.max(4, detail.arc));
  const ring = [[-79.7, -37.5], [seam + 0.05, -37.9], [seam + 0.05, 69.15], ...corner];
  prism(out, 'base', ring, -1.5, 0.5, warm);
  prism(out, 'wall', ring, 0.46, top, stone);
  prism(out, 'roof', ring.map(([x, z]) => [x + (x < -55 ? 0.7 : -0.7), z + (z < 0 ? 0.7 : -0.9)]), top - 0.3, top + 0.07, slate);
  const loi = edge([seam + 0.05, 69.15], corner[0]);
  const pasteur = edge(corner.at(-1), ring[0]);
  edge(ring[0], ring[1]).sheet(out, 'wall', 0, 49.2, 0.6, top - 0.05, 0.06, white);
  for (let i = 0; i + 1 < corner.length; i++) {
    const piece = edge(corner[i], corner[i + 1]);
    piece.sheet(out, 'glass', 0, piece.length, 0.6, 15.2, 0.06, slotBlue);
    piece.sheet(out, 'wall', 0, piece.length, 15.2, 16.8, 0.1, white);
    piece.sheet(out, 'glass', 0, piece.length, 16.8, top - 0.9, 0.06, shadow);
    if (!detail.every) continue;
    for (const y of [4.6, 8.1, 11.6]) piece.sheet(out, 'trim', 0, piece.length, y, y + 0.35, 0.1, silver);
    if (i) piece.sheet(out, 'trim', -0.1, 0.1, 0.6, 15.2, 0.14, silver);
  }
  for (const side of [loi, pasteur]) {
    side.sheet(out, 'glass', 0.4, side.length - 0.4, 0.6, 5, 0.06, lobby);
    side.sheet(out, 'glass', 0.4, side.length - 0.4, 13.4, 18, 0.06, lobby);
    if (!detail.every) continue;
    side.sheet(out, 'trim', 0, side.length, 5, 5.5, 0.2, silver);
    side.sheet(out, 'trim', 0, side.length, top - 1, top - 0.02, 0.24, silver);
    const count = Math.round(side.length / (detail.fine ? 2.4 : 8));
    for (let i = 0; i <= count; i++) {
      const t = 0.3 + ((side.length - 0.6) * i) / count;
      side.sheet(out, 'trim', t - 0.14, t + 0.14, 13.4, 18, 0.16, silver);
      if (i % 3 === 0) side.sheet(out, 'wall', t - 0.3, t + 0.3, 0.6, 5, 0.14, stone);
    }
    if (detail.fine) for (const y of [7.6, 9.7, 11.8]) side.sheet(out, 'trim', 0, side.length, y, y + 0.08, 0.1, notchTone);
  }
  if (!detail.every) return;
  // The round canopy over the corner carries on as a flat rim. Two tall piers stand under its ends.
  ledge(out, corner, top - 0.9, top - 0.3, 1.1, plate);
  for (const [piece, t] of [
    [loi, loi.length - 0.9],
    [pasteur, 0.9],
  ])
    piece.sheet(out, 'wall', t - 0.85, t + 0.85, 0.6, top - 1, 0.3, white);
}

function build(out, detail) {
  tower(out, detail);
  podium(out, detail);
  phaseOnePodium(out, detail);
  phaseOneTower(out, detail);
  roundWing(out, detail);
}
export const buildSkyline = (out) => build(out, { belts: 6, pattern: 3, arc: 3 });
export const buildDistrict = (out) => build(out, { belts: 1, mullions: 7, pattern: 11, fins: 6, every: true, arc: 4 });
export const buildStreet = (out) =>
  build(out, { fine: true, belts: 1, mullions: 2.9, panes: 11, pattern: 15, fins: 9, every: true, arc: 7 });
export const buildCloseup = (out) =>
  build(out, { fine: true, belts: 1, mullions: 1.5, panes: 4.4, pattern: 21, fins: 9, every: true, arc: 9 });
