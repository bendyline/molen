// Leicester Castle: Great Hall of Leicester Castle, a medieval aisled hall that served as a courthouse until the twentieth century. A two-storey red-brick front of the 1690s with stone dressings faces the castle yard under a broad slate roof, with a brick court wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leicester_castle',
  title: 'Leicester Castle',
  anchor: [-1.14119,52.6323],
  heading: 5,
  description: 'Great Hall of Leicester Castle, a medieval aisled hall that served as a courthouse until the twentieth century. A two-storey red-brick front of the 1690s with stone dressings faces the castle yard under a broad slate roof, with a brick court wing behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.6,-23.29],[-8.16,3.5],[-14.68,3.89],[-14.33,9.87],[-2.75,9.22],[3.23,25.62],[14.69,21.34],[8.25,3.9],[8.12,2.45],[9.75,2.31],[8.14,-24.29]]
    }
  ],
  parts: [],
  ground: {
    x: -19,
    z: -28.7,
    step: 6,
    nx: 8,
    h: [-1.5,-0.8,-0.2,0.3,0.6,0.8,0.9,1,-1.4,-0.7,-0.2,0.3,0.6,0.8,0.9,1,-1.5,-0.8,-0.2,0.3,0.6,0.8,0.9,1,-1.6,-0.9,-0.3,0.2,0.5,0.8,0.9,0.9,-1.8,-1.1,-0.5,0.1,0.4,0.7,0.8,1,-2,-1.3,-0.7,-0.1,0.3,0.7,0.9,1,-2.3,-1.6,-0.9,-0.3,0.2,0.6,0.9,1.2,-2.5,-1.8,-1.1,-0.5,0.1,0.7,1,1.4,-2.7,-2,-1.3,-0.6,0,0.7,1.2,1.6,-2.9,-2.2,-1.5,-0.7,0,0.8,1.3,1.8,-3.1,-2.4,-1.7,-0.8,0,0.8,1.5,2]
  }
};

const design = {
  front: 9,
  tone: { wall: 'a85e46', wall2: 'b8a68c', roof: '596067', trim: 'd8ccb4', base: 'a3937b', glass: '39464e', door: '4a3226' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-9.6,-23.3],[-8.1,4.6],[8.2,4.6],[9.8,2.3],[8.1,-24.3]] },
      h: 8.2,
      floors: [4.4,3.8],
      face: { style: 'georgian', bay: 3.8, w: 1.45, h: 0.58, lights: [2,4], surround: 'flat' },
      faces: { "0": { style: 'cottage', bay: 5, w: 1.2 } },
      base: { h: 0.8 },
      courses: [1],
      quoins: true,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 37, over: 0.35 }
    },
    {
      of: { ring: [[-2.75,9.3],[3.2,25.6],[14.7,21.3],[8.3,3.5],[-4,3.5]] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, lights: [3,4] },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { rect: [-9.6,6.6,9.6,6,-3.5] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    { of: 'plan', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 3,
      x: 13.3,
      w: 3.6,
      h: 4.4,
      d: 0.5,
      doorW: 1.7,
      doorH: 3,
      rise: 1.1,
      color: 'd8ccb4',
      slot: 'trim',
      roofColor: 'c9bda4'
    },
    { t: 'steps', mass: 0, edge: 3, x: 13.3, n: 3, w: 3, h: 0.4, out: 0.6 },
    { t: 'chimneys', at: [[-6.4,-12,13.6,1.6,0.9],[4.6,14.6,11.8,1.4,0.9]], color: 'a85e46', from: 8 },
    {
      t: 'cupola',
      at: [-0.3,-10],
      y: 14.2,
      r: 1.05,
      n: 8,
      drum: 1.9,
      wins: 8,
      rise: 1.3,
      shape: 'dome',
      color: 'e6e0d0',
      slot: 'trim',
      finial: 'ball',
      finialH: 0.9
    }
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
