/** Aquatic, desert and rainforest glulam gridshells southwest of central Taiyuan. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  timber: { slot: 'trim', graph: 'wood_plain', metallic: 0, roughness: 0.74 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.91 },
  deck: { slot: 'foundation', graph: 'wood_plain', metallic: 0, roughness: 0.89 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.15,
    roughness: 0.39,
    doubleSided: true,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.71],
  },
  insulated: { slot: 'roof', graph: 'metal_painted', metallic: 0.09, roughness: 0.74 },
  grass: { slot: 'roof', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.96 },
};

const glulam = ['907663', '967a66', '9c7f66', 'a1856b'].map(rgb);
const glass = ['8faaa8', '89a3a5', '96acab', '9aadad', '879fa4'].map(rgb);
const insulated = ['9ca7a6', 'a5aeaa', '96a3a2'].map(rgb);
const base = rgb('a19f95');
const deck = rgb('a58d74');
const grass = rgb('82916c');
const window = rgb('59777a');

const domes = [
  { x: 0, z: 0, radius: 47.5, height: 30, inset: 0.04, deckZ: 2.1 },
  { x: -107.5, z: 64, radius: 30, height: 21, inset: 0.085, deckZ: 1.6 },
  { x: -46, z: 123.5, radius: 21.5, height: 12, inset: 0.053, deckZ: 1.1 },
];

function ringBand(out, slot, outer, inner, tint) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const p = [outer[i], outer[j], inner[j], inner[i]];
    quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
  }
}

function terrace(out, dome, level) {
  const { x, z, radius: r, deckZ } = dome;
  const n = [12, 18, 30, 44][level];
  const slab = (y, q) => radialRing(y, r + q, r * 0.9 + q, n, [x, z]);
  loft(out, 'foundation', [slab(-4, 0.87), slab(deckZ - 0.18, 1.48)], base);
  ringBand(out, 'deck', slab(deckZ - 0.11, 3.28), slab(deckZ - 0.1, 0.2), deck);
  if (level === 0) return;
  box(
    out,
    'glass',
    [x - r * 0.21, 0.58, z + r * 0.89],
    [x + r * 0.21, 3.56, z + r * 0.91 + 1.22],
    window,
  );
  box(
    out,
    'deck',
    [x - r * 0.25, 3.53, z + r * 0.88],
    [x + r * 0.25, 3.82, z + r * 0.91 + 1.84],
    deck,
  );
}

function shell(out, dome, level) {
  const { x, z, radius: r, height, deckZ, inset } = dome;
  const n = [12, 18, 23, 44][level];
  const rows = [3, 5, 8, 13][level];
  const p = (i, j, rib = 0) => {
    const phase = (Math.PI * 2 * (i + (j % 2) * 0.48)) / n;
    const a = -phase - 0.19 * Math.cos(phase);
    const t = (Math.PI * 0.968 * j) / (2 * rows);
    const sin = Math.sin(t),
      cos = Math.cos(t);
    const nudge = sin * (inset * r - 0.034 * r * Math.sin(a));
    const radialX = (r + rib) * cos * (1 + 0.025 * Math.sin(a));
    const radialZ = (r * 0.9 + rib) * cos;
    return [
      x + radialX * Math.cos(a),
      deckZ + (height - deckZ) * sin + rib,
      z + radialZ * Math.sin(a) + nudge,
    ];
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < n; i++) {
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        d = p(i, j + 1);
      const detail = j < 2 && (a[2] + b[2]) / 2 < z - r * 0.4 && i % 3 !== 0;
      const p1 = [a, b, d],
        p2 = [b, c, d];
      const slot = detail ? 'insulated' : 'glass';
      const colors = detail ? insulated : glass;
      for (const [k, points] of [p1, p2].entries())
        out.addTriangle(
          slot,
          'palette:#ffffff',
          points,
          normalFor(...points),
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          colors[(j + i + k * 2) % colors.length],
        );
      if (level === 0 || (level === 1 && i % 2 !== 0)) continue;
      const width = Math.max(0.11, r * (level === 1 ? 0.008 : 0.0064));
      const rib = 0.12;
      beam(
        out,
        'timber',
        p(i, j, rib),
        p(i, j + 1, rib),
        width,
        width * 0.75,
        glulam[(i + j) % glulam.length],
      );
      if (level > 1)
        beam(
          out,
          'timber',
          p(i + 1, j, rib),
          p(i, j + 1, rib),
          width * 0.72,
          width * 0.68,
          glulam[(i + 2) % glulam.length],
        );
    }
  }
  const peak = [x, height, z + inset * r];
  for (let i = 0; i < n; i++) {
    const points = [p(i, rows), p(i + 1, rows), peak];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      glass[0],
    );
  }
}

// Paired west and east edges, simplified from OSM way 1415432825.
// The projecting domes conceal the joins at the ends of the terrace.
function boardwalk(out, level) {
  const section = [
    [
      [-41, 0],
      [-19, 38],
    ],
    [
      [-78, 18],
      [-51, 65],
    ],
    [
      [-107, 34],
      [-81, 92],
    ],
    [
      [-132, 66],
      [-88, 104],
    ],
    [
      [-128, 127],
      [-93, 129],
    ],
    [
      [-122, 145],
      [-87, 147],
    ],
    [
      [-101, 162],
      [-74, 157],
    ],
    [
      [-63, 181],
      [-50, 163],
    ],
    [
      [-25, 200],
      [-21, 167],
    ],
    [
      [-10, 208],
      [-8, 182],
    ],
  ];
  const top = ([x, z]) => [x, 0.82, z],
    foot = ([x, z]) => [x, -4, z];
  const panel = (key, q, color) => quad(out, key, q, normalFor(...q.slice(0, 3)), color);
  for (let i = 1; i < section.length; i++) {
    const [a, b] = section[i - 1],
      [c, d] = section[i];
    panel('grass', [top(a), top(c), top(d), top(b)], grass);
    panel('foundation', [top(a), foot(a), foot(c), top(c)], base);
    panel('foundation', [top(b), top(d), foot(d), foot(b)], base);
  }
  const [a, b] = section.at(-1);
  panel('foundation', [top(a), foot(a), foot(b), top(b)], base);
  const path = [
    [-21, 1.87, 37],
    [-44, 1.54, 57],
    [-75, 1.39, 80],
    [-100, 1.44, 90],
    [-95, 1.32, 111],
    [-65, 1.03, 122],
  ];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    beam(out, 'deck', a, b, 4.8, 0.43, deck);
    if (level > 1) {
      const rail = ([x, y, z]) => [x, y + 1.15, z + 1.8];
      beam(out, 'timber', rail(a), rail(b), 0.14, 0.15, glulam[1]);
      beam(out, 'timber', [a[0], a[1], a[2] + 1.8], rail(a), 0.14, 0.15, glulam[0]);
    }
  }
}
function build(out, level) {
  boardwalk(out, level);
  for (const dome of domes) {
    terrace(out, dome, level);
    shell(out, dome, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
