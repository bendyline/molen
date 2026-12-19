/** Paired light-well recesses within a silver loop raised from the retail podium. */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  silver: { slot: 'wall', graph: 'metal_painted', roughness: 0.64, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.18 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.18 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
};

const silver = ['c3c8c8', 'c1c8c9', 'c7cdcc', 'bac3c4'].map(rgb);
const flatSilver = ['b5c1c4', 'bfc6c5', 'b9c4c5', 'b7c0c1'].map(rgb);
const glazing = ['486774', '4c717f', '547582', '587a88', '577685'].map(rgb);
const shop = ['5b7478', '687d7c', '6b8184', '4e6269'].map(rgb);
const rail = rgb('899b9f');
const cement = rgb('9e9b91');
const terrace = rgb('a6aca3');
const planting = [rgb('6c7c60'), rgb('788462')];

const podium = [
  { y: 0, x: -4, z: -1, rx: 89, rz: 28.1 },
  { y: 1.3, x: -4, z: -1, rx: 90.3, rz: 28.3 },
  { y: 6.8, x: -3.5, z: -0.2, rx: 90.7, rz: 28.55 },
  { y: 11.9, x: -3, z: 0.4, rx: 92.1, rz: 29 },
  { y: 15.1, x: -2, z: 0.5, rx: 93, rz: 29.7 },
  { y: 21.1, x: -0.7, z: 0.1, rx: 93.2, rz: 31 },
  { y: 27.9, x: -0.3, z: -0.45, rx: 91.9, rz: 29.6 },
  { y: 33.1, x: 0.3, z: -0.55, rx: 90.5, rz: 28.5 },
  { y: 36.4, x: 1.3, z: -1.2, rx: 87.2, rz: 26.7 },
];

// The two indented faces turn in opposite directions as the building narrows.
const hotel = [
  { y: 28, x: 43, z: -0.4, rx: 42, rz: 28.1, turn: -0.06, front: 1.78, back: -1.64, inset: 3.0 },
  { y: 39, x: 51, z: -0.25, rx: 37, rz: 28, turn: -0.09, front: 1.99, back: -1.75, inset: 6.5 },
  { y: 50, x: 55, z: -0.25, rx: 33.7, rz: 29, turn: -0.11, front: 2.03, back: -1.87, inset: 10.4 },
  { y: 65, x: 57.5, z: -1, rx: 31.2, rz: 28.8, turn: -0.07, front: 1.94, back: -1.98, inset: 13.2 },
  {
    y: 85,
    x: 59.5,
    z: -1.7,
    rx: 29.6,
    rz: 28.4,
    turn: 0.11,
    front: 1.63,
    back: -1.94,
    inset: 12.2,
  },
  { y: 107, x: 60, z: -2.2, rx: 27.8, rz: 26.5, turn: 0.23, front: 1.23, back: -1.84, inset: 12.1 },
  {
    y: 129,
    x: 57.8,
    z: -2.65,
    rx: 26.4,
    rz: 24.6,
    turn: 0.39,
    front: 0.93,
    back: -1.62,
    inset: 10.9,
  },
  {
    y: 150,
    x: 57.1,
    z: -3.2,
    rx: 24.8,
    rz: 22.8,
    turn: 0.47,
    front: 0.76,
    back: -1.37,
    inset: 10.6,
  },
  {
    y: 166,
    x: 58.8,
    z: -3.6,
    rx: 22.4,
    rz: 21.8,
    turn: 0.44,
    front: 0.69,
    back: -1.18,
    inset: 9.2,
  },
  {
    y: 179,
    x: 57.9,
    z: -4.3,
    rx: 20.1,
    rz: 20.3,
    turn: 0.34,
    front: 0.57,
    back: -1.04,
    inset: 7.6,
  },
];

// Separate plan sections for the retail podium and the much shallower mapped tower.
// Values are signed metres in the retained W244115004 and W536840064 model frame.
const fitPodium = [[-92,-20.3],[87,-22.1],[86,0.8],[77.1,21.3],[44.9,22.2],[-18,31.6],[-76.6,31.6],[-84.5,24.1],[-85.9,8.8]];
const fitTower = [[31,0.35],[88.4,2.8],[79.5,22.9],[52.2,22.3],[34.8,19.7]];

const levels = {
  skyline: { sides: 16, storey: 20, tile: false },
  district: { sides: 28, storey: 10, tile: false },
  street: { sides: 44, storey: 5.8, tile: true },
  closeup: { sides: 60, storey: 4.25, tile: true },
};

const tint = (palette, index) => palette[index % palette.length];
const blend = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const raised = ([x, y, z], dy) => [x, y + dy, z];
const angular = (i, n) => (-i * Math.PI * 2) / n;
const superCoordinate = (value, shape) => Math.sign(value) * Math.pow(Math.abs(value), shape);
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function cut(angle, centre) {
  const t = Math.max(0, (Math.cos(angle - centre) - 0.62) / 0.38);
  return t * t;
}

function hotelPoint(section, theta) {
  const { x, y, z, rx, rz, turn, front, back, inset } = section;
  const depth = Math.max(cut(theta, front), cut(theta, back));
  const a = theta + turn;
  const crown = Math.max(0, (y - 162) / 17);
  return [
    x + (rx - inset * depth) * superCoordinate(Math.cos(a), 0.82),
    y - crown * 5.7 * Math.sin(theta * 0.5) ** 2,
    z + (rz - inset * depth) * superCoordinate(Math.sin(a), 0.82),
  ];
}

function podiumPoint(section, theta) {
  const { x, y, z, rx, rz } = section;
  const wave = Math.max(0, Math.sin(theta)) * 2.7 * Math.cos(theta + y * 0.038);
  return [
    x + rx * superCoordinate(Math.cos(theta), 0.39),
    y,
    z + rz * superCoordinate(Math.sin(theta), 0.56) + wave,
  ];
}

function cap(out, slot, fn, profile, n, color) {
  const center = [profile.x, profile.y - (profile.y > 150 ? 2.9 : 0), profile.z];
  for (let i = 0; i < n; i++) {
    tri(out, slot, center, fn(profile, angular(i, n)), fn(profile, angular(i + 1, n)), color);
  }
}

function mall(out, options) {
  const n = options.sides;
  for (let r = 0; r < podium.length - 1; r++) {
    const a = podium[r];
    const b = podium[r + 1];
    for (let i = 0; i < n; i++) {
      const t0 = angular(i, n);
      const t1 = angular(i + 1, n);
      const middle = (t0 + t1) / 2;
      const pale = r === 0 || r >= 3;
      const glazed = !pale || (r === 5 && Math.sin(middle) > 0.18);
      const p = podiumPoint(a, t0);
      const q = podiumPoint(a, t1);
      const s = podiumPoint(b, t0);
      const u = podiumPoint(b, t1);
      quad(
        out,
        glazed ? 'glazing' : r === 0 ? 'paving' : 'silver',
        p,
        q,
        u,
        s,
        tint(glazed ? shop : silver, i + r),
      );
      if (glazed && options.tile) {
        const z = Math.sin(t0) * 0.11;
        const x = Math.cos(t0) * 0.11;
        beam(
          out,
          'trim',
          [p[0] + x, p[1], p[2] + z],
          [s[0] + x, s[1], s[2] + z],
          0.105,
          0.105,
          rail,
        );
      }
    }
  }
  cap(out, 'roof', podiumPoint, podium.at(-1), n, terrace);
  abox(out, 'paving', [-82, 0, 26], [79, 0.38, 36], cement);
  abox(out, 'paving', [-25, 0.38, 29], [-4, 0.75, 36], cement);
  abox(out, 'glazing', [-21.4, 0.75, 28.5], [-8.4, 6.63, 30.1], shop[0]);
  abox(out, 'silver', [-23, 6.56, 28], [-6.8, 7.0, 32.8], silver[1]);
  if (options.tile) {
    for (const x of [-21.4, -17.2, -12.9, -8.4]) {
      beam(out, 'trim', [x, 0.75, 30.15], [x, 6.63, 30.15], 0.11, 0.13, rail);
    }
  }
}

function hotelSections(step) {
  const sections = [];
  for (let i = 0; i < hotel.length - 1; i++) {
    const a = hotel[i];
    const b = hotel[i + 1];
    const rows = Math.ceil((b.y - a.y) / step);
    for (let row = 0; row < rows; row++) {
      const f = row / rows;
      sections.push(
        Object.fromEntries(Object.keys(a).map((key) => [key, a[key] + (b[key] - a[key]) * f])),
      );
    }
  }
  return [...sections, hotel.at(-1)];
}

function tower(out, options) {
  const n = options.sides;
  const sections = hotelSections(options.storey);
  for (let row = 0; row < sections.length - 1; row++) {
    const a = sections[row];
    const b = sections[row + 1];
    for (let i = 0; i < n; i++) {
      const t0 = angular(i, n);
      const t1 = angular(i + 1, n);
      const middle = (t0 + t1) / 2;
      const inWell = Math.max(cut(middle, a.front), cut(middle, a.back)) > 0.22;
      const rooms = Math.cos(middle + a.turn) > 0.43 && Math.sin(middle + a.turn) < -0.13;
      const showGlass = inWell || rooms;
      const slot = showGlass ? 'glazing' : 'silver';
      const palette = showGlass ? glazing : silver;
      const p = hotelPoint(a, t0);
      const q = hotelPoint(a, t1);
      const r = hotelPoint(b, t1);
      const s = hotelPoint(b, t0);
      if (options.tile) {
        const foot = blend(p, s, 0.085);
        const toe = blend(q, r, 0.085);
        quad(out, showGlass ? 'trim' : 'silver', p, q, toe, foot, tint(flatSilver, i + row));
        tri(out, slot, foot, toe, r, tint(palette, i + (row % 3)));
        tri(out, slot, foot, r, s, tint(palette, i + (row % 3) + Number(!showGlass)));
      } else quad(out, slot, p, q, r, s, tint(palette, i + row));
    }
  }
  cap(out, 'roof', hotelPoint, hotel.at(-1), n, terrace);
}

function loopFlare(out, options) {
  const points = [
    [-88, 24.5, 8.5],
    [-75, 25.2, 22.8],
    [-55, 27.8, 29.9],
    [-30, 30.4, 31.2],
    [-9, 34.4, 31.5],
    [11, 41.3, 30.3],
    [29, 51.4, 26],
    [47, 65.2, 24],
    [64, 78.7, 23],
    [79, 94.5, 14.4],
  ];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const lipA = raised(a, 6.3);
    const lipB = raised(b, 6.3);
    const inner = ([x, y, z]) => [x, y - 0.6, z - 6.1];
    quad(out, 'silver', a, b, lipB, lipA, tint(silver, i + 1));
    quad(out, 'silver', lipA, lipB, inner(lipB), inner(lipA), tint(flatSilver, i));
    const support = ([x, y, z]) => [x, Math.max(25.9, y - 18), z - 6.4];
    quad(out, 'silver', support(a), support(b), b, a, tint(flatSilver, i));
    if (options.tile && i > 1) beam(out, 'trim', lipA, lipB, 0.1, 0.12, rail);
  }
  for (const [i, x] of [-51, -23, 2].entries()) {
    abox(out, 'lawn', [x, 36.4, -10.5], [x + 12.5, 36.66, 0.2], planting[i % 2]);
  }
}

function wellTerraces(out, options) {
  for (const index of [2, 3, 5, 7, 8]) {
    const profile = hotel[index];
    for (const angle of [profile.front, profile.back]) {
      const count = options.tile ? 8 : 4;
      const deckPoint = (theta, inner) => {
        const adjusted = { ...profile, inset: inner ? profile.inset : profile.inset * 0.44 };
        const [x, , z] = hotelPoint(adjusted, theta);
        return [x, profile.y + 0.07, z];
      };
      for (let i = 0; i < count; i++) {
        const a = angle + 0.43 - (i * 0.86) / count;
        const b = angle + 0.43 - ((i + 1) * 0.86) / count;
        const p = deckPoint(a, false);
        const q = deckPoint(b, false);
        quad(out, 'roof', p, q, deckPoint(b, true), deckPoint(a, true), terrace);
        if (options.tile) {
          beam(out, 'trim', raised(p, 1.05), raised(q, 1.05), 0.09, 0.09, rail);
          beam(out, 'trim', p, raised(p, 1.05), 0.075, 0.075, rail);
        }
      }
    }
  }
}

// Keep each authored sector's proportion between the two mapped facade lines.
function planPosition([x, y, z], ring, original, targetRange) {
  const [oldWest, oldEast, oldNorth, oldSouth] = original;
  const [west, east] = targetRange;
  const xRatio = (x - oldWest) / (oldEast - oldWest);
  const plannedX = west + xRatio * (east - west);
  const section = ring.flatMap(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    if (plannedX < Math.min(a, c) || plannedX > Math.max(a, c) || a === c) return [];
    return [b + ((plannedX - a) / (c - a)) * (d - b)];
  });
  const north = Math.min(...section);
  const south = Math.max(...section);
  const depth = (z - oldNorth) / (oldSouth - oldNorth);
  return [plannedX, y, north + depth * (south - north)];
}

const retailPoint = (point) => planPosition(point, fitPodium, [-96, 93.5, -32, 37], [-91, 86.3]);
const shaftPoint = (point) => planPosition(point, fitTower, [-3, 93.5, -33, 33], [31.4, 87.9]);

function flaredPoint(point) {
  const retail = retailPoint(point);
  if (point[1] < 41) return retail;
  const shaft = shaftPoint(point);
  const progress = Math.min(1, (point[1] - 41) / 48);
  return blend(retail, shaft, progress);
}

function fitted(out, transform) {
  const face = (slot, ref, points, color) => {
    out.addTriangle(slot, ref, points, normalFor(...points), undefined, color);
  };
  return {
    addTriangle(slot, ref, points, _normal, _uv, color) {
      face(slot, ref, points.map(transform), color);
    },
    addQuad(slot, ref, points, _normal, _uv, color) {
      const [a, b, c, d] = points.map(transform);
      face(slot, ref, [a, b, c], color);
      face(slot, ref, [a, c, d], color);
    },
    addConvexPolygon(slot, ref, points, _normal, _uv, color) {
      const vertices = points.map(transform);
      for (let i = 1; i + 1 < vertices.length; i++) {
        face(slot, ref, [vertices[0], vertices[i], vertices[i + 1]], color);
      }
    },
  };
}

function foundation(out, options) {
  for (let i = 0; i < options.sides; i++) {
    const p = podiumPoint(podium[0], angular(i, options.sides));
    const q = podiumPoint(podium[0], angular(i + 1, options.sides));
    quad(out, 'paving', raised(p, -5.25), raised(q, -5.25), q, p, cement);
  }
}

function bridgeLandings(out) {
  // Only the short enclosed tips inside the podium. The two external paths remain mapped.
  abox(out, 'paving', [-96.05, 7.5, -8.46], [-82.3, 7.92, -4.55], cement);
  abox(out, 'glazing', [-96.05, 7.92, -8.46], [-82.3, 10.55, -4.55], shop[0]);
  abox(out, 'silver', [-96.05, 10.55, -8.46], [-82.3, 10.92, -4.55], silver[1]);
  abox(out, 'paving', [65.7, 7.5, 17.4], [71.0, 7.92, 22.84], cement);
  abox(out, 'glazing', [65.7, 7.92, 17.4], [71.0, 10.72, 22.84], shop[1]);
  abox(out, 'silver', [65.7, 10.72, 17.4], [71.0, 10.98, 22.84], silver[1]);
}

function build(out, tier) {
  const options = levels[tier];
  const retail = fitted(out, retailPoint);
  const shaft = fitted(out, shaftPoint);
  mall(retail, options);
  foundation(retail, options);
  tower(shaft, options);
  loopFlare(fitted(out, flaredPoint), options);
  wellTerraces(shaft, options);
  bridgeLandings(out);
}

export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildStreet = outward((out) => build(out, 'street'));
export const buildCloseup = outward((out) => build(out, 'closeup'));
