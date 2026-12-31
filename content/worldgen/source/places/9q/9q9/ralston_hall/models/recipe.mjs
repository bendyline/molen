// Ralston Hall: Pale yellow Italianate mansion with brown hip roofs, a central gabled pavilion over a three-arched porch with a bay window, and a tower behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ralston_hall',
  title: 'Ralston Hall',
  anchor: [-122.28591076,37.51778063],
  heading: -53.13,
  description: 'Pale yellow Italianate mansion with brown hip roofs, a central gabled pavilion over a three-arched porch with a bay window, and a tower behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.09,6.47],[27.52,1.55],[25.02,-6.93],[23.59,-6.46],[23.5,-6.97],[18.19,-5.37],[18.29,-4.84],[16.68,-4.23],[16.25,-4.8],[11.09,-2.99],[11.04,-2.67],[9.48,-2.38],[9.43,-3.23],[4.03,-3.32],[3.94,-2.67],[2.09,-2.76],[2.18,-3.42],[-3.36,-3.71],[-3.46,-3.04],[-4.97,-3.09],[-5.06,-3.62],[-10.75,-4.09],[-10.84,-3.42],[-12.55,-3.33],[-12.45,-3.99],[-18.19,-4.13],[-18.08,-3.61],[-19.93,-3.71],[-20.03,-4.23],[-26.56,-4.65],[-26.9,4.77]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  tone: { wall: 'e2c49a', trim: 'f3ead6', base: 'b59c7a', roof: '80563c', glass: '37424c', door: '4a3020' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: { style: 'victorian', bay: 3.6, w: 1.2, h: 0.64 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.9 }
    },
    {
      of: { ring: [[6,-2],[-7,-2],[-7,8.6],[6,8.6]] },
      h: 14.2,
      floors: [3.8,3.5,3.5,3.4],
      y: 0.02,
      face: { style: 'victorian', bay: 4, w: 1.2, h: 0.64, rows: { "0": 'blank' } },
      courses: [1,3],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 1.1, verge: 'board' }
    },
    {
      of: { ring: [[3,-5],[-4,-5],[-4,2],[3,2]] },
      h: 18,
      floors: 5,
      y: 0.02,
      face: { style: 'victorian', bay: 2.6, w: 0.8, h: 0.6, rows: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 2,
      depth: 3.4,
      h: 4.2,
      bay: 4.2,
      w: 3,
      n: 3,
      thick: 0.6,
      open: 3.6,
      rise: 0.4,
      roofColor: '80563c'
    },
    { t: 'door', mass: 1, edge: 2, w: 2, h: 3, steps: 0, lights: 2 },
    { t: 'bay', mass: 1, edge: 2, w: 4.2, depth: 1.4, y: 4.6, h: 6, floors: 2, shape: 'cant' },
    { t: 'balcony', mass: 1, edge: 2, w: 4.6, depth: 1.7, y: 10.9, rail: 'f3ead6' },
    { t: 'window', mass: 1, edge: 2, y: 14.6, w: 1.6, h: 1.4, head: 'round' },
    { t: 'steps', mass: 1, edge: 2, w: 11, n: 3, out: 3.5 },
    { t: 'chimneys', at: [[-18,2,16.2,1,1],[14,3,16.2,1,1]], pots: 2 }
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
