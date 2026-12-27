/** Suyeong Bay's twin-cable suspension crossing and six adjoining truss spans. */
import {
  beam,
  beamPath,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: {
    slot: 'roof',
    localRef: 'palette:#565e60',
    name: 'Double roadway asphalt',
    roughness: 0.91,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  frame: { slot: 'wall', graph: 'metal_painted', roughness: 0.72 },
  support: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
};

const steel = rgb('a9b6bf'),
  pylon = rgb('e6e3d7'),
  concrete = rgb('aaa99d');
const deck = rgb('565e60'),
  dark = rgb('6b7882'),
  cable = rgb('cdd3d3');
const ends = 810,
  towers = 250,
  anchors = 450;

function leg(out, x, z) {
  const stations = [
    [-1.4, 7.7, 5.55, 0],
    [11, 6.6, 4.65, 0.12],
    [38, 5.98, 4.35, 0.6],
    [73.0, 5.35, 3.75, 1.3],
    [107.0, 4.5, 3.05, 2.05],
    [116.5, 3.78, 2.55, 2.15],
  ];
  const signs = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ];
  loft(
    out,
    'frame',
    stations.map(([y, width, depth, pinch]) =>
      signs.map(([a, b]) => [
        x + (a * width) / 2,
        y,
        Math.sign(z) * (Math.abs(z) - pinch) + (b * depth) / 2,
      ]),
    ),
    pylon,
  );
}

function pylons(out, detail) {
  for (const x of [-towers, towers]) {
    box(out, 'support', [x - 10, -4, -18], [x + 10, 7.8, 18], concrete);
    for (const z of [-13.25, 13.25]) {
      leg(out, x, z);
      if (detail > 0) {
        box(
          out,
          'trim',
          [x - 2.65, 113.8, z * 0.835 - 2.6],
          [x + 2.65, 116.3, z * 0.835 + 2.6],
          steel,
        );
      }
    }
    for (const [y, w] of [
      [24, 5.05],
      [77.5, 3.45],
      [103.0, 3.25],
    ]) {
      box(out, 'frame', [x - w / 2, y, -11.5], [x + w / 2, y + 3.46, 11.5], pylon);
    }
  }
  for (const x of [-anchors, anchors]) {
    box(out, 'support', [x - 13, -5, -22.2], [x + 13, 11.75, 22.2], concrete);
    box(out, 'support', [x - 9, 11.6, -18.3], [x + 9, 27, 18.3], concrete);
    box(out, 'support', [x - 4.2, 26.85, -16.45], [x + 4.2, 43, 16.45], concrete);
  }
  for (const x of [-810, -690, -570, 570, 690, 810]) {
    box(out, 'support', [x - 4.2, -2, -15], [x + 4.2, 4.75, 15], concrete);
    if (detail === 0) {
      box(out, 'support', [x - 2.82, 4.7, -10.9], [x + 2.82, 41.2, 10.9], concrete);
      continue;
    }
    for (const z of [-8.5, 8.5])
      box(out, 'support', [x - 2.82, 4.7, z - 2.35], [x + 2.82, 40.65, z + 2.35], concrete);
    box(out, 'support', [x - 3.8, 37.3, -12.15], [x + 3.8, 41.3, 12.15], concrete);
  }
}

function cableHeight(x) {
  const d = Math.abs(x);
  if (d <= towers) return 57.6 + 56.3 * (d / towers) ** 2;
  const t = (d - towers) / (anchors - towers);
  return 113.9 - 82.5 * t + 6 * t * t;
}

function hangers(out, detail) {
  const count = [4, 11, 21, 29][detail];
  const spacing = [140, 38, 18, 10][detail];
  for (const z of [-11.12, 11.12]) {
    const visits = [-anchors, -towers, towers, anchors];
    const curve = [];
    for (let span = 1; span < visits.length; span++)
      for (let i = 0; i < count; i++) {
        const a = visits[span - 1],
          b = visits[span];
        const x = a + ((b - a) * i) / count;
        curve.push([x, cableHeight(x), z]);
      }
    curve.push([anchors, cableHeight(anchors), z]);
    beamPath(out, 'trim', curve, 0.77, 0.74, cable);
    for (let x = -430; x < 430; x += spacing) {
      const y = cableHeight(x);
      if (y > 50.2) beam(out, 'trim', [x, 49.64, z], [x, y, z], 0.32, 0.29, cable);
    }
  }
}

function runBox(out, slot, low, high, color, segments) {
  for (let i = 0; i < segments; i++) {
    const x0 = low[0] + ((high[0] - low[0]) * i) / segments;
    const x1 = low[0] + ((high[0] - low[0]) * (i + 1)) / segments;
    box(out, slot, [x0, low[1], low[2]], [x1, high[1], high[2]], color);
  }
}

function decks(out, detail) {
  const segments = [1, 9, 24, 38][detail];
  for (const [y, w] of [
    [41.2, 11.37],
    [49.0, 11.8],
  ])
    runBox(out, 'deck', [-ends, y, -w], [ends, y + 0.84, w], deck, segments);
  for (const z of [-11.18, 11.18]) {
    for (const y of [40.24, 48.27]) {
      runBox(out, 'frame', [-ends, y, z - 0.58], [ends, y + 0.97, z + 0.58], dark, segments);
    }
    runBox(out, 'trim', [-ends, 49.85, z - 0.22], [ends, 50.2, z + 0.22], steel, segments);
    if (detail === 0) continue;
    const trussRuns = [
      [-810, -450],
      [-450, 450],
      [450, 810],
    ];
    for (const [a, b] of trussRuns) {
      const count = Math.ceil((b - a) / [0, 34, 18, 10][detail]);
      for (let i = 0; i < count; i++) {
        const x = a + ((b - a) * i) / count,
          end = a + ((b - a) * (i + 1)) / count;
        const up = i % 2 === 0;
        beam(
          out,
          'frame',
          [x, up ? 41.05 : 48.2, z],
          [end, up ? 48.2 : 41.05, z],
          0.77,
          0.57,
          steel,
        );
      }
    }
    if (detail < 2) continue;
    for (let x = -795; x < 805; x += 12.5) {
      box(out, 'trim', [x - 0.13, 49.8, z - 0.18], [x + 0.13, 50.22, z + 0.18], steel);
    }
    for (let x = -780; x < 805; x += 46) {
      const zz = z * 0.94;
      beam(out, 'trim', [x, 49.95, zz], [x, 54.6, zz], 0.25, 0.24, dark);
      beam(out, 'trim', [x, 54.6, zz], [x, 54.7, zz - Math.sign(zz) * 1.9], 0.17, 0.24, dark);
    }
  }
}

function build(out, detail) {
  decks(out, detail);
  pylons(out, detail);
  if (detail >= 2) {
    // Short transverse beams connect the two side trusses below the lower roadway.
    const pitch = detail === 2 ? 60 : 24;
    for (let x = -800; x < 810; x += pitch)
      box(out, 'frame', [x - 0.42, 40.32, -11.16], [x + 0.42, 41.25, 11.16], steel);
  }
  hangers(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
