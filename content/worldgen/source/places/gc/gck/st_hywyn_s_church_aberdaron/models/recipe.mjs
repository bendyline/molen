// St Hywyn's Church, Aberdaron: St Hywyn's Church at Aberdaron, above the beach: two equal low naves side by side with their own slate gables, rubble walls, a round-arched Norman doorway with stepped orders in the north gable and a sturdy bellcote above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_hywyn_s_church_aberdaron',
  title: 'St Hywyn\'s Church, Aberdaron',
  anchor: [-4.71137625,52.8038487],
  heading: 72.34987578,
  description: 'St Hywyn\'s Church at Aberdaron, above the beach: two equal low naves side by side with their own slate gables, rubble walls, a round-arched Norman doorway with stepped orders in the north gable and a sturdy bellcote above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '918b7e', trim: 'b09c84', roof: '4f535c', base: '767166', glass: '2d353e', door: '8a6a48' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-4,0.2,7.4,23,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      faces: {
        "2": 'blank',
        "3": { style: 'gothic', bay: 5.6, w: 1.2, h: 0.5, sillAt: 0.3, head: 'pointed', surround: 'hood', trim: 'b09c84' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.15, gableColor: '918b7e', verge: 'coped' }
    },
    {
      of: { rect: [3.45,-0.2,7.5,22.6,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5.6, w: 1.2, h: 0.5, sillAt: 0.3, head: 'pointed', surround: 'hood', trim: 'b09c84' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.15, gableColor: '918b7e', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 1, edge: 0, y: 3.6, w: 1.2, h: 1.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, y: 1.2, w: 2.2, h: 3, head: 'pointed', lights: [4,3] },
    { t: 'window', mass: 1, edge: 2, y: 1.2, w: 2.2, h: 3, head: 'pointed', lights: [4,3] },
    { t: 'box', at: [-4,6.5,11.3], size: [1.9,0.7,0.88], color: '918b7e' },
    { t: 'box', at: [-4.65,7.16,11.3], size: [0.6,1.6800000000000002,0.8], color: '918b7e' },
    { t: 'box', at: [-3.35,7.16,11.3], size: [0.6,1.6800000000000002,0.8], color: '918b7e' },
    { t: 'box', at: [-4,8.8,11.3], size: [2.02,0.28,0.92], color: '918b7e' },
    {
      t: 'sheet',
      color: '918b7e',
      faces: [
        [[-5.03,9.06,11.73],[-2.9699999999999998,9.06,11.73],[-4,9.360000000000001,11.73]],
        [[-2.9699999999999998,9.06,10.870000000000001],[-5.03,9.06,10.870000000000001],[-4,9.360000000000001,10.870000000000001]],
        [[-5.03,9.06,10.870000000000001],[-5.03,9.06,11.73],[-4,9.360000000000001,11.73],[-4,9.360000000000001,10.870000000000001]],
        [[-2.9699999999999998,9.06,11.73],[-2.9699999999999998,9.06,10.870000000000001],[-4,9.360000000000001,10.870000000000001],[-4,9.360000000000001,11.73]]
      ]
    },
    { t: 'turned', at: [-4,11.3], layers: [[7.45,0.21],[7.7,0.13999999999999999],[7.9,0.05]], color: '3f4038', n: 6 },
    { t: 'rods', lines: [[[-4,7.88,11.3],[-4,8.850000000000001,11.3],0.04]], color: '3f4038' }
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
