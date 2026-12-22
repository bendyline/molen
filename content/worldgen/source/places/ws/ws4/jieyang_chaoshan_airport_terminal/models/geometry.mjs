/** Original exterior of the joined 2011 and 2022 passenger terminal. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cleanRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { courtOutline, terminalOutline } from './terminal-plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.22, roughness: 0.68 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.36, roughness: 0.56 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey terminal curtain wall',
    metallic: 0.13,
    roughness: 0.29,
  },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.83 },
  asphalt: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Terminal drop-off carriageway',
    roughness: 0.94,
  },
};

const paleMetal = rgb('e4e6e1');
const lining = rgb('aebaba');
const fascia = rgb('b6c2c1');
const opaqueWall = rgb('bfc2bc');
const grayPaver = rgb('aeb2ab');
const grayAsphalt = rgb('575d5e');
const marking = rgb('c5c6bd');
const glazing = rgb('537181');
const doors = rgb('41616d');
const skylight = rgb('526d71');
const pan = (value, factor) => value.map((c) => c * factor);
const mix = (a, b, t) => a + (b - a) * t;
const outline = cleanRing(terminalOutline);
const court = cleanRing(courtOutline);
export const terminalDatum = 4.35;

// Sampled center of the mapped landside service road. The passenger pavement
// meets its building-side edge alongside the existing elevated drop-off.
export const curb = [
  [-137, 88.66, 9.99],
  [-120, 84.74, 10.26],
  [-100, 81.1, 10.24],
  [-80, 77.57, 9.99],
  [-60, 75.46, 10.02],
  [-42, 73.81, 10.25],
  [-23, 72.07, 10.88],
  [-3, 72.75, 11.89],
  [17, 73.42, 12.6],
  [37, 74.27, 12.38],
  [57, 76.33, 11.37],
  [77, 78.38, 10.15],
  [97, 80.87, 9.58],
  [117, 85.19, 9.81],
  [129, 87.79, 9.98],
];

function roofHeight(x, z) {
  const middle = 18.3 + 5.6 * Math.exp(-Math.pow((z + 10) / 101, 2));
  const landward = Math.min(1, Math.max(0, (z - 33) / 48));
  const fold = 1.65 * Math.sin(((x + 17) * Math.PI) / 26);
  return Math.min(23.9, middle + landward * (0.74 + fold));
}

function emitTriangle(out, key, points, toward, color) {
  const [a, b, c] = points;
  const ab = b.map((v, i) => v - a[i]);
  const ac = c.map((v, i) => v - a[i]);
  const area = Math.hypot(
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  );
  if (area < 1e-5) return;
  const n = normalFor(a, b, c);
  const face = n.reduce((sum, v, i) => sum + v * toward[i], 0) >= 0;
  out.addTriangle(
    key,
    'palette:#ffffff',
    face ? [a, b, c] : [a, c, b],
    face ? n : n.map((v) => -v),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function roofSpans(x) {
  const crossings = [];
  for (const ring of [outline, court]) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      if (x <= Math.min(a[0], b[0]) || x >= Math.max(a[0], b[0])) continue;
      const z = (along) =>
        mix(a[1], b[1], Math.max(0, Math.min(1, (along - a[0]) / (b[0] - a[0]))));
      crossings.push({ z, mid: z(x) });
    }
  }
  return crossings.sort((a, b) => a.mid - b.mid);
}

function roof(out, detail) {
  const cuts = new Set([...outline, ...court].map(([x]) => x));
  const bandStep = [50, 29, 17, 13][detail];
  for (let x = -330; x < 246; x += bandStep) cuts.add(x);
  const sorted = [...cuts].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    const left = sorted[i - 1];
    const right = sorted[i];
    if (right - left < 0.0002) continue;
    const bands = roofSpans((left + right) / 2);
    for (let b = 0; b + 1 < bands.length; b += 2) {
      const low = bands[b].z;
      const high = bands[b + 1].z;
      const rows = [1, 3, 5, 7][detail];
      const vertex = (x, t) => {
        const z = mix(low(x), high(x), t);
        return [x, roofHeight(x, z), z];
      };
      for (let j = 0; j < rows; j++) {
        const a = vertex(left, j / rows);
        const b = vertex(right, j / rows);
        const c = vertex(right, (j + 1) / rows);
        const d = vertex(left, (j + 1) / rows);
        const tone = pan(paleMetal, 0.97 + ((i + j) % 4) * 0.0075);
        emitTriangle(out, 'roof', [a, b, c], [0, 1, 0], tone);
        emitTriangle(out, 'roof', [a, c, d], [0, 1, 0], tone);
      }
    }
  }
}

function front(x) {
  return roofSpans(x).at(-1)?.mid ?? 78;
}

function insetWalls(ring) {
  return ring.map(([x, z], i) => {
    const before = ring[(i + ring.length - 1) % ring.length];
    const after = ring[(i + 1) % ring.length];
    const normal = (a, b) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz);
      return [dz / length, -dx / length];
    };
    const a = normal(before, [x, z]);
    const b = normal([x, z], after);
    const miter = Math.max(0.65, 1 + a[0] * b[0] + a[1] * b[1]);
    const frontness =
      ring === outline
        ? Math.min(1, Math.max(0, (z - 57) / 11)) * Math.min(1, Math.max(0, (x + 164) / 17))
        : 0;
    const depth = mix(1.23, 4.1, frontness);
    return [x - (depth * (a[0] + b[0])) / miter, z - (depth * (a[1] + b[1])) / miter];
  });
}

function facades(out, detail) {
  const widthOfBay = [25, 11, 7, 4.7][detail];
  for (const ring of [outline, court]) {
    const inner = insetWalls(ring);
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i];
      const q = ring[(i + 1) % ring.length];
      const a0 = inner[i],
        b0 = inner[(i + 1) % ring.length];
      const dx = q[0] - p[0],
        dz = q[1] - p[1];
      const width = Math.hypot(dx, dz);
      if (width < 0.055) continue;
      const normal = [dz / width, 0, -dx / width];
      const mid = (p[1] + q[1]) / 2;
      const publicFront = ring === outline && mid > 62 && (p[0] + q[0]) / 2 > -161;
      const point = (t, y, trimLift = 0) => [
        mix(a0[0], b0[0], t) + normal[0] * trimLift,
        y,
        mix(a0[1], b0[1], t) + normal[2] * trimLift,
      ];
      const rim = (t, delta) => {
        const [x, z] = [p[0] + dx * t, p[1] + dz * t];
        return [x, roofHeight(x, z) - delta, z];
      };
      const fasciaDepth = publicFront ? 1.32 : 0.77;
      quad(
        out,
        'metal',
        [rim(0, fasciaDepth), rim(1, fasciaDepth), rim(1, 0), rim(0, 0)],
        normal,
        fascia,
      );
      const cap = (t) => point(t, rim(t, fasciaDepth)[1] - 0.36);
      if (!detail) {
        quad(out, 'glass', [point(0, -2.3), point(1, -2.3), cap(1), cap(0)], normal, glazing);
        continue;
      }
      const p0 = rim(0, fasciaDepth);
      const p1 = rim(1, fasciaDepth);
      emitTriangle(out, 'metal', [p0, p1, cap(1)], [0, -1, 0], lining);
      emitTriangle(out, 'metal', [p0, cap(1), cap(0)], [0, -1, 0], lining);
      quad(
        out,
        'wall',
        [point(0, -2.3), point(1, -2.3), point(1, 1.1), point(0, 1.1)],
        normal,
        opaqueWall,
      );
      const count = Math.max(1, Math.ceil(width / widthOfBay));
      for (let j = 0; j < count; j++) {
        const a = j / count;
        const b = (j + 1) / count;
        const panelColor = pan(glazing, 0.88 + ((i + j) % 4) * 0.073);
        const x = (p[0] + q[0]) / 2;
        const shoulder = ring === outline && (x < -140 || x > 126) && i % 5 !== 0;
        const band = publicFront ? 9.7 : 8.2;
        quad(
          out,
          'glass',
          [point(a, 1.1), point(b, 1.1), point(b, band), point(a, band)],
          normal,
          panelColor,
        );
        quad(
          out,
          shoulder ? 'wall' : 'glass',
          [point(a, band), point(b, band), cap(b), cap(a)],
          normal,
          shoulder ? opaqueWall : panelColor,
        );
        if (publicFront && detail > 1) {
          quad(
            out,
            'metal',
            [
              point(a, band - 0.65, 0.025),
              point(b, band - 0.65, 0.025),
              point(b, band - 0.33, 0.025),
              point(a, band - 0.33, 0.025),
            ],
            normal,
            fascia,
          );
        }
        if (detail >= 2 && publicFront && width / count > 1.5) {
          const at = a + 0.025 / count;
          const barBottom = point(at, 0.6, 0.1);
          const barTop = point(at, cap(at)[1], 0.1);
          beam(out, 'metal', barBottom, barTop, 0.13, 0.13, fascia);
        }
      }
    }
  }
}

function departureWalk(out, detail) {
  for (let i = 1; i < curb.length; i++) {
    const [a, az, ay] = curb[i - 1];
    const [b, bz, by] = curb[i];
    const u = ay - terminalDatum + 0.17;
    const v = by - terminalDatum + 0.17;
    const innerA = Math.min(front(a) - 5.2, az - 4.25);
    const innerB = Math.min(front(b) - 5.2, bz - 4.25);
    const outerA = az - 3.75;
    const outerB = bz - 3.75;
    const deckCorners = [
      [a, u, innerA],
      [b, v, innerB],
      [b, v, outerB],
      [a, u, outerA],
    ];
    quad(out, 'deck', deckCorners, [0, 1, 0], grayPaver);
    const roadLevelA = u - 0.17,
      roadLevelB = v - 0.17;
    quad(
      out,
      'asphalt',
      [
        [a, roadLevelA, outerA],
        [b, roadLevelB, outerB],
        [b, roadLevelB, bz + 3.75],
        [a, roadLevelA, az + 3.75],
      ],
      [0, 1, 0],
      grayAsphalt,
    );
    quad(
      out,
      'deck',
      [
        [a, roadLevelA - 0.66, az + 3.75],
        [b, roadLevelB - 0.66, bz + 3.75],
        [b, roadLevelB, bz + 3.75],
        [a, roadLevelA, az + 3.75],
      ],
      [0, 0, 1],
      opaqueWall,
    );
    quad(
      out,
      'deck',
      [
        [a, u - 0.48, outerA],
        [b, v - 0.48, outerB],
        [b, v, outerB],
        [a, u, outerA],
      ],
      [0, 0, 1],
      opaqueWall,
    );
    if (!detail) continue;
    const strip = (t, side) => [
      mix(a, b, t),
      mix(roadLevelA, roadLevelB, t) + 0.019,
      mix(az, bz, t) + side * 0.075,
    ];
    for (const [from, to] of [
      [0.08, 0.35],
      [0.6, 0.87],
    ]) {
      quad(
        out,
        'asphalt',
        [strip(from, -1), strip(to, -1), strip(to, 1), strip(from, 1)],
        [0, 1, 0],
        marking,
      );
    }
    const x = (a + b) / 2;
    const z = (outerA + outerB) / 2 - 0.75;
    box(
      out,
      'wall',
      [x - 0.45, -2.1, z - 0.45],
      [x + 0.45, (u + v) / 2 - 0.37, z + 0.45],
      opaqueWall,
    );
    if (detail < 2 || i % 2 === 0) continue;
    const mid = (u + v) / 2;
    const doorZ = Math.min(front(x) - 3.9, (innerA + innerB) / 2 + 0.41);
    box(out, 'glass', [x - 2.9, mid, doorZ], [x + 2.9, mid + 2.7, doorZ + 0.09], doors);
    beam(out, 'metal', [x, mid, doorZ + 0.11], [x, mid + 2.7, doorZ + 0.11], 0.12, 0.12, fascia);
  }
}

function forecourt(out, detail) {
  const stations = [-137, -108, -79, -50, -24, 1, 26, 51, 76, 101, 126];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const z = front(a);
    const w = front(b);
    quad(
      out,
      'deck',
      [
        [a, 0.27, z - 6],
        [b, 0.27, w - 6],
        [b, 0.27, w + 6.5],
        [a, 0.27, z + 6.5],
      ],
      [0, 1, 0],
      grayPaver,
    );
    quad(
      out,
      'deck',
      [
        [a, 0.27, z + 6.5],
        [b, 0.27, w + 6.5],
        [b, -2.28, w + 6.5],
        [a, -2.28, z + 6.5],
      ],
      [0, 0, 1],
      opaqueWall,
    );
    if (!detail) continue;
    const x = (a + b) / 2;
    const wallZ = front(x) - 4.69;
    for (const offset of [-4.5, 4.5]) {
      const span = x + offset;
      box(out, 'glass', [span - 1.86, 0.14, wallZ], [span + 1.86, 3.4, wallZ + 0.16], doors);
      if (detail > 1)
        beam(
          out,
          'metal',
          [span, 0.15, wallZ + 0.22],
          [span, 3.35, wallZ + 0.22],
          0.1,
          0.1,
          fascia,
        );
    }
  }
}

function roofGlass(out, detail) {
  if (!detail) return;
  // Roof skylights are omitted: no open source documents their positions.
  for (const [x, z, rx, rz] of []) {
    const point = (u, v) => [u, roofHeight(u, v) + 0.28, v];
    const a = point(x - rx, z),
      b = point(x, z - rz),
      c = point(x + rx, z),
      d = point(x, z + rz);
    emitTriangle(out, 'glass', [a, b, c], [0, 1, 0], skylight);
    emitTriangle(out, 'glass', [a, c, d], [0, 1, 0], skylight);
  }
}

function terminal(out, detail) {
  roof(out, detail);
  facades(out, detail);
  forecourt(out, detail);
  departureWalk(out, detail);
  roofGlass(out, detail);
}

export const buildSkyline = outward((out) => terminal(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => terminal(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => terminal(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => terminal(out, 3), { grade: -3 });
