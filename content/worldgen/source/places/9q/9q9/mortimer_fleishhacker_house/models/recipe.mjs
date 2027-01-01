// Mortimer Fleishhacker House: The Fleishhacker house at Green Gables, Woodside: a long two-storey buff stucco country house with a soft brown shingle roof, a central gable and gabled wings, and a low arched loggia along the garden side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mortimer_fleishhacker_house',
  title: 'Mortimer Fleishhacker House',
  anchor: [-122.2702682,37.4331578],
  heading: 0.445608,
  description: 'The Fleishhacker house at Green Gables, Woodside: a long two-storey buff stucco country house with a soft brown shingle roof, a central gable and gabled wings, and a low arched loggia along the garden side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.56,6.29],[-21.76,7.6],[-26.68,5.25],[-29.65,10.93],[-15.76,17.04],[-13.52,11.81],[10.03,12.02],[9.59,17.32],[16.17,17.31],[15.96,11.69],[12.04,11.66],[16.57,-7.19],[14.56,-7.37],[15.54,-11.63],[13.3,-12.43],[14.47,-18.18],[7.02,-19.64],[5.55,-12.72],[8.32,-11.92],[7.21,-8.51],[5.62,-9.01],[3.26,1.96],[-19.42,2.15]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  bury: 2.8,
  tone: { wall: 'd6c295', trim: 'ece2c8', roof: '73513a', base: 'a2917a', glass: '37424a', door: '5a3c28' },
  mat: { wall: 'stucco', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 2.7, w: 1.4, h: 0.55, frame: 'ece2c8' },
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'hip', pitch: 36, over: 0.8 }
    },
    {
      of: { rect: [-1.7999999999999998,7.675,8,9.35,0] },
      y: 0.02,
      h: 6.5,
      floors: 2,
      face: { style: 'cottage', bay: 2.7, w: 1.4, h: 0.55, frame: 'ece2c8' },
      faces: { "1": 'blank', "3": 'blank' },
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.75, verge: 'board', gableColor: 'd6c295' }
    },
    {
      of: { rect: [12.9,10.7,6.400000000000002,13.399999999999999,0] },
      y: 0.02,
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 2.5, w: 1.4, h: 0.55, frame: 'ece2c8' },
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.75, verge: 'board', gableColor: 'd6c295' }
    },
    {
      of: { ring: [[-28.4,6.2],[-20.6,9.7],[-23.3,13.6],[-29.4,10.9]] },
      y: 0.02,
      h: 5.8,
      floors: 2,
      face: { style: 'cottage', bay: 2.7, w: 1.4, h: 0.55, frame: 'ece2c8' },
      roof: { type: 'hip', pitch: 38, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 5,
      depth: 2.6,
      h: 3,
      bay: 2.6,
      w: 1.9,
      open: 2.5,
      thick: 0.45,
      head: 'round',
      roofColor: '73513a'
    },
    { t: 'chimneys', at: [[-12.5,7,11.4,0.9,1.3],[5.8,7,11.4,0.9,1.3],[10.5,-15,10.8,1.3,0.9],[-22,10,10.2,1,1]] },
    { t: 'dormers', mass: 0, edge: 21, n: 3, w: 1.4, h: 1.2, roof: 'gable' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
