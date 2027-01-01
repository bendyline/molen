// Minoan Fountain: The so-called Minoan Fountain on Delos: a square basin walled in thin courses of grey stone, a broad flight of treads down one side to dark water and a single slender column standing in it. The real basin lies below ground; here its rim is raised.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'minoan_fountain',
  title: 'Minoan Fountain',
  anchor: [25.2678861,37.4012131],
  heading: 0,
  description: 'The so-called Minoan Fountain on Delos: a square basin walled in thin courses of grey stone, a broad flight of treads down one side to dark water and a single slender column standing in it. The real basin lies below ground; here its rim is raised.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-3.4,-3.1],[-3.4,3.2],[3.4,3.2],[3.4,-3.1]],
      closed: true,
      h: 0.95,
      thick: 0.7,
      color: '8d877a'
    },
    { t: 'box', at: [-3,0.95,-3.1], size: [0.68,0.09,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3,0.95,3.2], size: [0.68,0.09,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,-2.35], size: [0.78,0.09,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [3.4,0.95,-2.35], size: [0.78,0.09,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-2.25,0.95,-3.1], size: [0.68,0.12,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-2.25,0.95,3.2], size: [0.68,0.12,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,-1.75], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,-1.75], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-1.5,0.95,-3.1], size: [0.68,0.15,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-1.5,0.95,3.2], size: [0.68,0.15,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,-1.1500000000000001], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,-1.1500000000000001], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-0.75,0.95,-3.1], size: [0.68,0.09,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-0.75,0.95,3.2], size: [0.68,0.09,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,-0.5500000000000003], size: [0.78,0.13,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [3.4,0.95,-0.5500000000000003], size: [0.78,0.13,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [0,0.95,-3.1], size: [0.68,0.12,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [0,0.95,3.2], size: [0.68,0.12,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,0.04999999999999982], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,0.04999999999999982], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [0.75,0.95,-3.1], size: [0.68,0.15,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [0.75,0.95,3.2], size: [0.68,0.15,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,0.6499999999999999], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,0.6499999999999999], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [1.5,0.95,-3.1], size: [0.68,0.09,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [1.5,0.95,3.2], size: [0.68,0.09,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,1.2499999999999996], size: [0.78,0.09,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [3.4,0.95,1.2499999999999996], size: [0.78,0.09,0.55], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [2.25,0.95,-3.1], size: [0.68,0.12,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [2.25,0.95,3.2], size: [0.68,0.12,0.78], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,1.85], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,1.85], size: [0.78,0.13,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3,0.95,-3.1], size: [0.68,0.15,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3,0.95,3.2], size: [0.68,0.15,0.78], color: '8d877a', slot: 'base' },
    { t: 'box', at: [-3.4,0.95,2.4499999999999997], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [3.4,0.95,2.4499999999999997], size: [0.78,0.09,0.55], color: '8d877a', slot: 'base' },
    { t: 'box', at: [0,0,-2.6], size: [6.05,0.86,0.36], color: '999388', slot: 'base' },
    { t: 'box', at: [0,0,-2.24], size: [6.05,0.72,0.36], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [0,0,-1.8800000000000001], size: [6.05,0.58,0.36], color: '999388', slot: 'base' },
    { t: 'box', at: [0,0,-1.52], size: [6.05,0.43999999999999995,0.36], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [0,0,-1.1600000000000001], size: [6.05,0.29999999999999993,0.36], color: '999388', slot: 'base' },
    { t: 'box', at: [0,0,-0.8000000000000003], size: [6.05,0.15999999999999992,0.36], color: 'a9a397', slot: 'base' },
    { t: 'box', at: [0,0.02,1.2], size: [6.1,0.06,3.3], color: '33412f', slot: 'trim' },
    { t: 'turned', at: [0,-0.35], layers: [[0,0.26],[0.2,0.24],[3.3,0.21]], color: 'cdc8bb', slot: 'trim', n: 12 }
  ],
  tone: { wall: '8d877a', trim: 'a9a397', base: '8d877a' },
  mat: { wall: 'stone_drywall', trim: 'stone_marble', base: 'stone_drywall' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
