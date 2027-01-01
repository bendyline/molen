// Kaunas Castle: Kaunas Castle: a red brick round tower with a tall red cone, a low round bastion in front of it, a covered curtain wall and a stone western tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaunas_castle',
  title: 'Kaunas Castle',
  anchor: [23.8847813,54.8989248],
  heading: 0,
  description: 'Kaunas Castle: a red brick round tower with a tall red cone, a low round bastion in front of it, a covered curtain wall and a stone western tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[16.84,13.64],[18.73,17.93],[21.48,21.88],[25.6,25.66],[28.18,27.2],[30.92,28.41],[33.67,29.26],[36.93,29.61],[40.19,29.61],[43.46,29.26],[46.55,28.41],[49.47,27.03],[51.87,25.49],[54.62,23.08],[57.19,20.16],[58.91,17.07],[60.28,13.81],[61.31,9],[61.14,4.37],[60.45,0.76],[59.6,-1.64],[57.02,-6.45],[55.13,-8.51],[51.01,-12.11],[48.61,-13.49],[45.35,-14.52],[44.66,-9.2],[47.92,-7.65],[50.5,-5.59],[53.24,-2.5],[54.96,1.28],[55.65,4.03],[55.99,6.77],[55.13,12.09],[53.93,14.84],[52.38,17.42],[50.15,19.65],[47.58,21.54],[43.63,23.25],[41.05,23.77],[38.82,23.94],[33.67,23.08],[29.72,21.19],[26.29,18.28],[23.54,14.33],[23.03,12.95],[22.85,11.41],[16.84,11.24]]
    }
  ],
  parts: [],
  ground: {
    x: -66.3,
    z: -34.2,
    step: 6,
    nx: 24,
    h: [-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.3,-2.3,-2.3,-2.2,-2,-1.9,-1.8,-1.7,-1.5,-1.3,-1.2,-1,-0.7,-0.6,-0.5,-0.3,-1.8,-1.8,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.7,-1.6,-1.5,-1.4,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.1,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.1,-1,-1,-0.8,-0.7,-0.5,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,-0.8,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.2,-0.1,0,0.1,0.3,0.4,0.5,0.6,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0,0,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.8,0,0,0,0,0,0,0,0,0,0,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,0.8,0.9,0.9,1,1.1,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.5,0.6,0.7,0.8,0.9,0.9,0.9,1,1.1,1.2,1.2,1.3,1.3,1,1,1,0.9,0.8,0.8,0.9,0.9,1,1,1,1,1,1.1,1.2,1.2,1.3,1.3,1.4,1.4,1.5,1.6,1.6,1.6,1.4,1.4,1.4,1.4,1.3,1.3,1.4,1.4,1.4,1.4,1.4,1.4,1.5,1.5,1.6,1.6,1.6,1.7,1.7,1.8,1.9,1.9,2,2.1,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.9,2,2,2,2,2.1,2.1,2.1,2.2,2.3,2.4,2.5,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.3,2.4,2.4,2.4,2.4,2.5,2.5,2.5,2.6,2.6,2.7,2.7,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.7,2.7,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.9,2.9,3,3,3.1,3.1,3.1,3.3]
  }
};

const design = {
  front: 1,
  tone: { wall: '9a5844', wall2: '877b6b', trim: 'b9a58a', roof: 'a2503c', base: '877b6b', glass: '1d1812', door: '4a3424' },
  mat: { wall: 'brick', wall2: 'stone_drywall', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { circle: [38.1,6.9,8.1,20,9] },
      h: 24,
      y: 0.02,
      floors: 4,
      face: {
        style: 'arched',
        bay: 10,
        w: 1,
        h: 0.3,
        edge: 0.3,
        surround: 'none',
        rows: { "0": 'blank', "3": { w: 1.3, h: 0.4, bay: 8 } }
      },
      base: { h: 6.5, out: 0.25, color: '877b6b' },
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-46.6,-7.4],[31.6,3.6],[30.6,8.2],[-47.2,-2.8]] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 1 }
    },
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'slits', bay: 7, w: 1.1, h: 0.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7 }
    },
    {
      of: { ring: [[-59.2,-15],[-45.4,-14.4],[-46.7,-2.8],[-60.6,-1.1]] },
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 3.4, w: 1.4, h: 0.3, rows: { "0": 'blank' } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1.4 }
    },
    {
      of: { rect: [37.7,-13,4,16,0] },
      h: 11.5,
      floors: 3,
      color: '7b4a36',
      face: { style: 'slits', bay: 2.6, w: 1.1, h: 0.3, rows: { "0": 'blank', "1": 'blank' } },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.8 }
    }
  ],
  parts: [
    { t: 'turned', at: [38.1,6.9], n: 20, layers: [[23.9,8.9],[24.5,9.6],[38.6,0.25],[39.4,0.15]], color: 'a2503c' },
    { t: 'rods', color: '35302a', lines: [[[38.1,39,6.9],[38.1,42.5,6.9],0.1],[[38.1,42,6.9],[39.6,41.8,6.9],0.22]] },
    {
      t: 'wall',
      path: [[-45,-13.6],[-51,-14.6],[-41.4,-27.4],[-45.6,-29.6],[-55.6,-15]],
      closed: false,
      h: [5,4.4,3,2.6,4],
      thick: 1.1,
      ragged: 0.3,
      color: '877b6b'
    },
    { t: 'wall', path: [[-46.6,-2.6],[30.4,8.3]], closed: false, h: 1.2, y: 4.9, thick: 0.6, color: '9a5844' },
    { t: 'buttresses', mass: 1, edges: [2], bay: 9, w: 1.6, d: 0.9, h: 3.6, near: 2 },
    { t: 'flag', at: [-32,-5.5], y: 7.5, h: 13, color: 'b8322c' }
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
