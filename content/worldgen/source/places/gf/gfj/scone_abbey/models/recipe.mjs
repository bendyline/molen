// Scone Abbey: The small Gothic chapel on the Moot Hill beside Scone Palace, near the site of the abbey where Scottish kings were made. The abbey itself was burned in 1559 and nothing of it stands above the ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scone_abbey',
  title: 'Scone Abbey',
  anchor: [-3.43760053,56.42358609],
  heading: 89,
  description: 'The small Gothic chapel on the Moot Hill beside Scone Palace, near the site of the abbey where Scottish kings were made. The abbey itself was burned in 1559 and nothing of it stands above the ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[3.24,-6.28],[-6.41,-2.15],[-3.24,5],[6.42,0.87]]}], parts: [] };

const design = {
  deg: -23.2,
  front: 2,
  tone: { wall: 'a8988a', wall2: '978779', roof: '5f646b', trim: 'c0b1a2', base: '8f8175', glass: '323a42', door: '4b3527' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', dir: -23.2, pitch: 44, over: 0.05, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 4.6, h: 3.6, finial: 'cross' },
    { t: 'door', mass: 0, edge: 2, w: 1.4, h: 2.7, head: 'pointed', surround: 'arch', steps: 1 },
    { t: 'window', mass: 0, edge: 2, x: 5.25, y: 3.5, w: 1.5, h: 2.6, head: 'pointed', lights: [3,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 1.75, y: 1.5, w: 1.3, h: 2.9, head: 'pointed', lights: [2,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 8.75, y: 1.5, w: 1.3, h: 2.9, head: 'pointed', lights: [2,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 2.6, y: 1.5, w: 1.3, h: 2.9, head: 'pointed', lights: [2,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 7.9, y: 1.5, w: 1.3, h: 2.9, head: 'pointed', lights: [2,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 1, y: 1.6, w: 1.9, h: 4, head: 'pointed', lights: [3,1], surround: 'arch' },
    { t: 'window', mass: 0, edge: 3, y: 1.6, w: 1.9, h: 4, head: 'pointed', lights: [3,1], surround: 'arch' },
    { t: 'buttresses', mass: 0, edges: [2], n: 4, w: 0.55, d: 0.5, pinnacle: true },
    { t: 'buttresses', mass: 0, edges: [0], n: 3, w: 0.55, d: 0.5 }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
