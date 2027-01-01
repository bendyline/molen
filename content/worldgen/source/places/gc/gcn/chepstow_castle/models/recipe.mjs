// Chepstow Castle: Chepstow Castle on its cliff above the Wye: the twin towered gatehouse, the tall round fronted Marten's Tower, the hall range over the river, the long roofless Norman great tower in the middle and the baileys and barbican up to the western gate. The buildings follow the two mapped towers, the path through the castle and the edge of the cliff.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chepstow_castle',
  title: 'Chepstow Castle',
  anchor: [-2.6757724,51.6440527],
  heading: -6.056292504420323,
  description: 'Chepstow Castle on its cliff above the Wye: the twin towered gatehouse, the tall round fronted Marten\'s Tower, the hall range over the river, the long roofless Norman great tower in the middle and the baileys and barbican up to the western gate. The buildings follow the two mapped towers, the path through the castle and the edge of the cliff.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -116.5,
    z: -43.7,
    step: 10,
    nx: 25,
    h: [-15,-15.8,-16.3,-16.4,-16.6,-16.7,-16.8,-16.7,-16.4,-16.1,-16,-15.9,-15.8,-15.2,-14.4,-13.5,-12.2,-10.8,-9.6,-8.7,-8,-7.6,-7.4,-7.3,-7.5,-12.3,-13.3,-13.9,-14.3,-14.8,-15.1,-15.4,-15.1,-14.8,-14.5,-14.2,-13.9,-13.2,-12.4,-11.4,-10.3,-8.9,-7.4,-6.2,-5.6,-5.4,-5.4,-5.8,-6.4,-7,-8,-9.2,-10.2,-10.8,-11.3,-11.7,-11.7,-11.6,-11.6,-11.5,-11.2,-10.5,-9.6,-8.6,-7.4,-6.2,-4.9,-3.8,-3.1,-2.9,-3.2,-3.9,-4.8,-5.9,-6.7,-3,-4.5,-5.5,-6,-6.2,-6.4,-6.5,-6.8,-7,-7.1,-6.8,-6.3,-5.4,-4.4,-3.3,-2.1,-1.3,-0.7,-0.6,-1,-1.8,-3.1,-4.4,-5.6,-6.5,2,0.4,-0.4,-0.6,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-1.8,-1.3,-0.5,0.3,0.9,1.2,1.2,0.8,-0.1,-1.5,-2.9,-4.3,-5.6,-6.5,6.5,4.9,4.3,3.8,3.7,3.6,3.5,3.5,3,2.5,2.2,2.1,2.3,2.5,2.5,2.5,2.3,1.9,0.9,-0.4,-1.9,-3.3,-4.5,-5.7,-6.5,10.3,8.5,7.6,7,6.7,6.5,6.3,5.9,5.3,4.9,4.6,4.4,4.2,3.8,3.3,2.8,2.2,1.3,0.1,-1.4,-2.7,-3.9,-4.9,-5.8,-6.3,12.7,10.7,9.6,8.9,8.3,7.8,7.1,6.4,5.8,5.4,5,4.6,4.1,3.6,3,2.2,1.2,0.1,-1.1,-2.4,-3.5,-4.4,-5.1,-5.6,-5.8,13.2,11.5,10.3,9.6,8.9,8.1,7.2,6.4,5.6,4.8,4.1,3.6,3.1,2.5,1.9,1,-0.1,-1,-2.1,-3.1,-4,-4.5,-4.9,-5.2,-5.2,12.9,11.4,10.4,9.7,9.2,8.6,7.8,6.9,5.8,4.7,3.9,3.1,2.3,1.6,0.7,0,-0.9,-1.6,-2.4,-3.1,-3.7,-4.1,-4.3,-4.4,-4.5,12.3,11.2,10.3,9.9,9.7,9.6,9.1,8.3,7.3,6.2,5,3.8,2.6,1.4,0.6,-0.1,-0.8,-1.4,-2,-2.5,-2.8,-3.1,-3.3,-3.4,-3.4]
  }
};

const design = {
  tone: { wall: 'a99f8c', wall2: 'a0907a', trim: 'b5a892', roof: '8a8f86', base: '958b78', glass: '2c2a28', door: '4a3626' },
  mat: { wall: 'stone_drywall', wall2: 'stone_sandstone', roof: 'gravel', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [
    {
      of: { apse: [103.13,8.93,7.4,8,12,7.4] },
      h: 21,
      floors: 5,
      face: { style: 'slits', bay: 4.2, w: 0.5, h: 0.4 },
      base: { h: 3.4, out: 0.8 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.6 } }
    },
    {
      of: { rect: [65.36,-20.83,34,9,-22] },
      h: 8.5,
      floors: 2,
      face: { style: 'gothic', bay: 5, w: 1.1, h: 0.5, glass: '33302c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, color: '7d7a72', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'turned', at: [103.21,-33.64], layers: [[0,6.2],[2.5,5.2],[17,5],[17.02,4.3]] },
    { t: 'turned', at: [104.9,-20.94], layers: [[0,5.2],[2.5,4.3],[15.5,4.1],[15.52,3.4]] },
    { t: 'wall', path: [[101.42,-39.19],[94.37,-26.45],[102.54,-17.38]], h: 14, thick: 1.6, ragged: 0.16, step: 2.4 },
    { t: 'wall', path: [[106.02,-32.48],[106.92,-23.04]], h: 15, thick: 2, crenel: { w: 1.2, gap: 0.8, h: 1 } },
    { t: 'wall', path: [[104.49,-16.93],[104.56,0.53]], h: 9.5, thick: 1.9, crenel: { w: 1.4, gap: 0.9, h: 1 } },
    { t: 'wall', path: [[94.36,13.58],[72.4,19.79],[47.44,21.22]], h: 9.5, thick: 1.9, ragged: 0.12, step: 3 },
    { t: 'wall', path: [[99.24,-38.67],[79,-31.02]], h: 7.5, thick: 1.6, ragged: 0.2, step: 2.6 },
    { t: 'wall', path: [[40.25,-14.31],[24.59,-8.69],[6.52,-1.57]], h: 6, thick: 1.6, ragged: 0.3, step: 2.6 },
    { t: 'turned', at: [47.22,22.19], layers: [[0,5],[1.5,4.5],[12.5,4.4],[12.52,3.6]] },
    { t: 'turned', at: [42.8,-7.57], layers: [[0,4],[1.5,3.6],[11,3.5],[11.02,2.8]] },
    { t: 'wall', path: [[45.57,18.22],[45.46,5.36]], h: 9, thick: 1.8, ragged: 0.1, step: 3 },
    { t: 'wall', path: [[45.23,-0.33],[43.1,-4.42]], h: 9, thick: 1.8, ragged: 0.1, step: 3 },
    { t: 'wall', path: [[42.87,23.24],[22.78,25.79],[1.2,25.93]], h: 9, thick: 1.8, ragged: 0.14, step: 3 },
    { t: 'turned', at: [22.45,27.25], layers: [[0,4],[10.5,3.6],[10.52,2.9]] },
    {
      t: 'wall',
      path: [[-42.31,27.69],[-35.62,15.59],[0.32,13.72],[1.03,27.54]],
      closed: true,
      h: [18,17,20,16],
      thick: 2.3,
      ragged: 0.12,
      step: 2.2,
      holes: [
        { edge: 0, n: 1, w: 1.6, h: 3.4, sill: 8, head: 'round' },
        { edge: 1, n: 5, bay: 6.4, w: 1.5, h: 3.4, sill: 7, head: 'round' },
        { edge: 2, n: 1, w: 1.6, h: 3.4, sill: 8, head: 'round' },
        { edge: 3, n: 5, bay: 6.4, w: 1.5, h: 3.4, sill: 7, head: 'round' },
        { edge: 1, n: 4, bay: 7, w: 1.8, h: 3, sill: 12, head: 'pointed' }
      ]
    },
    { t: 'prism', of: { rect: [-2.17,15.61,5,4.2,-3] }, slot: 'wall', y: 0, h: 25.5, inset: 0.25, top: '8f8674' },
    { t: 'prism', of: { rect: [-5.92,15.87,3.4,3,-3] }, slot: 'wall', y: 0, h: 22, inset: 0.2, top: '8f8674' },
    { t: 'wall', path: [[6.52,-1.57],[-10.42,0.67],[-35.6,3.07]], h: 5, thick: 1.4, ragged: 0.3, step: 2.4 },
    { t: 'wall', path: [[-35.6,3.07],[-54.72,5.84],[-72.63,7.86]], h: 6, thick: 1.6, ragged: 0.25, step: 2.6 },
    { t: 'wall', path: [[-43.4,27.95],[-59.89,28.25],[-75.86,30.72]], h: 8.5, thick: 1.8, ragged: 0.14, step: 3 },
    { t: 'wall', path: [[-72.63,7.86],[-72.48,16.11]], h: 8.5, thick: 1.8, ragged: 0.1, step: 3 },
    { t: 'wall', path: [[-74.32,21.84],[-75.86,30.72]], h: 9, thick: 1.8, ragged: 0.1, step: 3 },
    {
      t: 'tower',
      at: [-74.88,30.95],
      deg: -20,
      w: 8.5,
      h: 12.5,
      belfry: false,
      cornice: 'none',
      top: 'crenel',
      slitsW: 0.4
    },
    { t: 'wall', path: [[-76.68,12.06],[-90.99,11.83],[-102.39,12.28]], h: 7, thick: 1.6, ragged: 0.2, step: 3 },
    { t: 'wall', path: [[-83.8,34.02],[-91.75,37.32]], h: 8.5, thick: 1.7, crenel: { w: 1.3, gap: 0.8, h: 0.9 } },
    { t: 'wall', path: [[-99.77,36.49],[-107.49,25.47]], h: 8.5, thick: 1.7, crenel: { w: 1.3, gap: 0.8, h: 0.9 } },
    { t: 'turned', at: [-96.09,38.37], layers: [[0,5.2],[1.5,4.8],[12.5,4.6],[12.52,3.8]] },
    {
      t: 'gate',
      at: [-106.88,18.43],
      deg: -60,
      w: 9,
      h: 12.5,
      thick: 7.5,
      arches: [{"w":2.8,"h":4}],
      head: 'pointed',
      cornice: 'none',
      crenel: { w: 1.3, gap: 0.8, h: 1 }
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
