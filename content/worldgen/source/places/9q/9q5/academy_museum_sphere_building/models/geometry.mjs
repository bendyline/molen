/** Academy Museum Sphere Building, circulation bridges and freestanding stairs. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.25 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  domeGlass: {
    slot: 'window',
    localRef: 'palette:#a0afb8',
    name: 'Translucent blue-gray terrace canopy',
    roughness: 0.36,
    metallic: 0.10,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.47],
    doubleSided: true,
  },
  linkGlass: {
    slot: 'window',
    localRef: 'palette:#adbbc0',
    name: 'Clear bridge glazing',
    roughness: 0.37,
    metallic: 0.04,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.27],
    doubleSided: true,
  },
  foldedGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
};
const shell = rgb('d1cec7');
const pale = rgb('dedbd3');
const seam = rgb('bdb9b1');
const shadow = rgb('686a66');
const rods = rgb('a5aaa9');
const steel = rgb('b0b0aa');
const glass = ['94a7b3', 'a1b0b9', '8c9fac', 'a5b3ba'].map(rgb);
const linkTint = rgb('aebdc2');
const red = rgb('a34235');
const deckY = 24.82;
const crownY = 39.7;

function triangle(out, slot, pts, shade) {
  out.addTriangle(slot, 'palette:#ffffff', pts, normalFor(...pts), [[0, 0], [1, 0], [1, 1]], shade);
}

function panel(out, slot, a, b, c, d, shade) {
  triangle(out, slot, [a, b, c], shade);
  triangle(out, slot, [a, c, d], shade);
}

function bowl(out, detail, n) {
  const profile = [
    [4.92, 9.35],
    [6.36, 13.48],
    [8.82, 17.0],
    [12.36, 19.82],
    [16.91, 22.05],
    [21.42, 22.86],
    [24.38, 22.56],
  ];
  const selected = detail ? profile : profile.filter((_, i) => i !== 1 && i !== 3);
  loft(out, 'concrete', selected.map(([y, r]) => radialRing(y, r, r, n)), shell);
  loft(out, 'concrete', [[24.35, 22.56], [deckY, 22.4]]
    .map(([y, r]) => radialRing(y, r, r, n)), pale);
  if (detail >= 2) {
    for (const [y, r] of profile.slice(2, 6)) {
      const ring = y => radialRing(y, r + .031, r + .031, n);
      loft(out, 'concrete', [ring(y - .03), ring(y + .025)], seam, { cap: false });
    }
  }
  for (const x of [-7.1, 7.1]) {
    for (const z of [-4.2, 4.2]) {
      box(out, 'concrete', [x - 1.22, -.38, z - 3.05], [x + 1.22, 4.58, z + 3.05], pale);
      for (const offset of [-1.53, 1.53]) {
        const top = 5.17;
        box(out, 'frame', [x - 1.02, 4.55, z + offset - 1.04], [x + 1.02, top, z + offset + 1.04], shadow);
      }
    }
  }
  box(out, 'concrete', [-5.75, 13.3, -22.8], [5.52, 19.72, -19.84], shell);
  if (detail) {
    box(out, 'deck', [-4.37, 13.47, -22.84], [4.37, 18.08, -22.74], shadow);
    for (const x of [-2.89, 0, 2.89]) {
      box(out, 'frame', [x - 1.17, 13.54, -22.9], [x + 1.17, 17.7, -22.83], red);
    }
  }
}

function canopy(out, detail, n) {
  const baseR = 21.48;
  const height = crownY - deckY;
  const ringCount = [4, 6, 9, 12][detail];
  // The lower canopy edge is cut back above the north-facing public terrace.
  function surface(i, u) {
    const a = -(i / n) * Math.PI * 2;
    const north = Math.max(0, -Math.sin(a));
    const edge = 0.022 + 0.464 * north * north * north;
    const t = edge + (Math.PI / 2 - .064 - edge) * u;
    const r = baseR * Math.cos(t);
    return [r * Math.cos(a), deckY + height * Math.sin(t), r * Math.sin(a)];
  }
  const rows = Array.from({ length: ringCount + 1 }, (_, j) =>
    Array.from({ length: n }, (_, i) => surface(i, j / ringCount)));
  const handrail = radialRing(deckY + 1.05, 22.12, 22.12, n);
  const pane = detail ? 'domeGlass' : 'foldedGlass';
  for (let j = 0; j < ringCount; j++) {
    const lower = rows[j], upper = rows[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      panel(out, pane, lower[i], lower[k], upper[k], upper[i], glass[detail ? (i * 3 + j) % 4 : 1]);
      if (detail >= 2) {
        beam(out, 'frame', lower[i], upper[i], .055, .045, rods);
        if (j % 2 === 0 || detail === 3) beam(out, 'frame', lower[i], lower[k], .055, .043, rods);
        if ((i + j) % 2 === 0) beam(out, 'frame', lower[i], upper[k], .032, .028, rods);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const top = rows.at(-1);
    triangle(out, pane, [top[i], top[(i + 1) % n], [0, crownY, 0]], glass[i % 4]);
    if (detail) {
      const k = (i + 1) % n;
      beam(out, 'frame', rows[0][i], rows[0][k], .136, .103, rods);
      if (i % 3 === 0 && rows[0][i][1] > deckY + .75) {
        const [x,,z] = rows[0][i];
        beam(out, 'frame', [x, deckY, z], rows[0][i], .077, .087, rods);
      }
      const [x, y, z] = handrail[i];
      beam(out, 'frame', [x, y, z], handrail[k], .072, .063, rods);
      if (i % 2 === 0) beam(out, 'frame', [x, deckY, z], [x, y, z], .055, .056, rods);
    }
  }
}

// Surveyed plan centerlines are parallel to the Saban north wall.
const bridgeParts = [
  { x: -1.32, y: 3.58, begin: 24.12, end: 37.44, width: 4.25, portal: 18.25 },
  { x: -15.96, y: 7.47, begin: 24.34, end: 37.60, width: 2.63, portal: 14.1 },
  { x: .59, y: deckY, begin: 19.16, end: 37.52, width: 4.32, portal: 19.16 },
];

function bridges(out, detail) {
  for (const {x, y, begin, end, width, portal} of bridgeParts) {
    const left = x - width / 2, right = x + width / 2, topY = y + 2.59;
    const frames = detail >= 2 ? 5 : 3;
    box(out, 'frame', [left, y - .32, portal], [right, y, end], steel);
    if (!detail) {
      box(out, 'foldedGlass', [left, y, begin], [right, topY, end], glass[2]);
      continue;
    }
    panel(out, 'linkGlass', [left, topY, begin], [left, topY, end], [right, topY, end], [right, topY, begin], linkTint);
    for (const side of [left, right]) {
      panel(out, 'linkGlass', [side, y, begin], [side, y, end], [side, topY, end], [side, topY, begin], linkTint);
      beam(out, 'frame', [side, topY, begin], [side, topY, end], .11, .12, rods);
      for (let i = 0; i <= frames; i++) {
        const z = begin + (end - begin) * i / frames;
        beam(out, 'frame', [side, y, z], [side, topY, z], .115, .12, steel);
        if (i < frames) {
          const next = begin + (end - begin) * (i + 1) / frames;
          beam(out, 'frame', [side, i % 2 ? topY : y, z], [side, i % 2 ? y : topY, next], .119, .11, steel);
        }
      }
    }
  }
  // Solid low portal pods attach the two shorter spans to the lower theater.
  box(out, 'concrete', [-4.15, 3.22, 16.7], [1.24, 6.22, 25.95], shell);
  box(out, 'concrete', [-17.34, 7.1, 12.81], [-14.48, 10.18, 26.13], shell);
}

function stairs(out, detail) {
  const levels = [0, 4.13, 8.27, 12.42, 16.56, 20.69, deckY];
  for (const [left, right] of [[-21.44, -15.38], [15.5, 21.56]]) {
    const front = 14.85, back = 22.8;
    for (const x of [left, right]) {
      for (const z of [front, back]) {
        box(out, 'frame', [x - .13, -.55, z - .13], [x + .13, deckY + 3, z + .13], steel);
      }
    }
    if (!detail) continue;
    const middle = (left + right) / 2;
    for (let i = 1; i < levels.length; i++) {
      const lower = levels[i - 1], top = levels[i], halfway = (lower + top) / 2;
      box(out, 'frame', [left, top - .27, back - 1.73], [right, top, back + .11], steel);
      box(out, 'frame', [left, halfway - .25, front - .05], [right, halfway, front + 1.58], steel);
      for (const [start, end, y1, y2] of [
        [back - 1.66, front + 1.51, lower, halfway],
        [front + 1.51, back - 1.66, halfway, top],
      ]) {
        const x = start > end ? middle - 1.41 : middle + 1.41;
        beam(out, 'frame', [x, y1 - .08, start], [x, y2 - .08, end], 2.52, .21, steel);
        if (detail >= 2) {
          for (const side of [-1, 1]) {
            const xx = x + side * 1.22;
            beam(out, 'frame', [xx, y1 + .98, start], [xx, y2 + .98, end], .057, .064, rods);
          }
          for (let step = 1; step < 12; step++) {
            const y = y1 + (y2 - y1) * step / 12;
            const z = start + (end - start) * step / 12;
            box(out, 'frame', [x - 1.18, y - .095, z - .204], [x + 1.18, y, z + .204], rods);
          }
        }
      }
    }
    const west = left < 0;
    const inside = west ? right : left;
    const deckEnd = west ? -12.1 : 12.1;
    box(out, 'frame', [Math.min(inside, deckEnd), deckY - .22, 16.2], [Math.max(inside, deckEnd), deckY, 18.23], steel);
  }
}

function buildSphere(out, detail) {
  const n = [12, 20, 34, 48][detail];
  bowl(out, detail, n);
  canopy(out, detail, n);
  bridges(out, detail);
  stairs(out, detail);
}

export const buildSkyline = out => buildSphere(out, 0);
export const buildDistrict = out => buildSphere(out, 1);
export const buildStreet = out => buildSphere(out, 2);
export const buildCloseup = out => buildSphere(out, 3);
