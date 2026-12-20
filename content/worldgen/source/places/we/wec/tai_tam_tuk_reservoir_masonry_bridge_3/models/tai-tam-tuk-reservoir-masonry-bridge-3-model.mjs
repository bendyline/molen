import { readFileSync } from 'node:fs';
import {
  face,
  floorSampler,
  mix,
  pairs,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { createTaiTamTukMasonryBridge } from '../../../../../../../../packages/worldgen/scripts/tai-tam-tuk-masonry-bridge-geometry.mjs';

const bridge = createTaiTamTukMasonryBridge(import.meta.url, {
  scale: 0.32,
  camera: [9.36, 12.09, 39],
  lookAt: [0, 1.6, 0],
  yaw: -0.48,
  brief:
    'Historic Tai Tam Tuk Reservoir masonry bridge 3, with 3 granite-faced arches and a stone parapet.',
  views: [
    { name: 'granite-arch-elevation', position: [0, 5.85, 26.52], lookAt: [0, 0.45, 0] },
    { name: 'parapets-and-mapped-crossing', position: [16.77, 16.38, -17.94], lookAt: [0, 1.6, 0] },
    { name: 'imposts-and-ravine', position: [-10.14, 7.02, 16.38], lookAt: [0, -0.4, 0] },
  ],
});

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url)));
const { dimensions: plan } = read('plan-controls.json');
const survey = floorSampler(read('terrain-grid.json'));
const { wall } = palette({ wall: '928b7a' });
/** Under the lowest ground the World draws along the bridge, meters from the model's datum. */
const FOOT = -2.4;

/** Where the mapped outline's two sides are at `x`. */
function sides(x) {
  const crossings = pairs([...plan.outline, plan.outline[0]])
    .filter(([a, b]) => x >= Math.min(a[0], b[0]) && x < Math.max(a[0], b[0]))
    .map(([a, b]) => mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])));
  return [Math.min(...crossings), Math.max(...crossings)];
}

/**
 * The two abutments down to the ground. The shared bridge ends them 0.63 m under the surveyed
 * hillside, which rises to the road at the far end; the ground the World draws does not, and the
 * last arch's vault ended 2 m over it.
 */
function abutments(out) {
  const [start, end] = plan.roadAxis.map(([x]) => x);
  const deck = (x) => mix(...plan.deckEnds, (x - start) / (end - start));
  const lastArch =
    plan.openingStart +
    plan.widths.reduce((sum, width) => sum + width, 0) +
    (plan.widths.length - 1) * plan.pierWidth;
  for (const stations of [
    [start, plan.openingStart],
    [lastArch, end],
  ]) {
    const [a, b] = stations.map((x) =>
      sides(x).map((z) => ({
        top: [x, Math.min(deck(x) - 0.95, survey([x, z]) - 0.63), z],
        foot: [x, FOOT, z],
      })),
    );
    for (const [p, q, normal] of [
      [a[0], b[0], [0, 0, -1]],
      [b[1], a[1], [0, 0, 1]],
      [a[1], a[0], [-1, 0, 0]],
      [b[0], b[1], [1, 0, 0]],
    ])
      face(out, 'stone', [p.foot, q.foot, q.top, p.top], normal, wall);
  }
}

const build = (level, maxTriangles) =>
  outward(
    (out) => {
      bridge[level](out);
      abutments(out);
    },
    { maxTriangles },
  );
export const skyline = build('skyline', 1000);
export const district = build('district', 4000);
export const street = build('street', 16000);
export const closeup = build('closeup', 64000);
export const model = { ...bridge.model, build: closeup };
