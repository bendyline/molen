// Clonfert Cathedral: Clonfert Cathedral: a small gray stone Irish church with a tall slim square tower rising over its west gable and a deeply stepped Romanesque doorway under a steep pointed gablet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clonfert_cathedral',
  title: 'Clonfert Cathedral',
  anchor: [-8.05845081,53.24067296],
  heading: 85.23635831,
  description: 'Clonfert Cathedral: a small gray stone Irish church with a tall slim square tower rising over its west gable and a deeply stepped Romanesque doorway under a steep pointed gablet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a3a298', trim: 'bdbbae', roof: '6f7780', base: '8d8c82', glass: '2c3440', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-3.5,4.6,11.4,23.8,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 6, w: 0.9, h: 0.55 },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.4, gableColor: 'a3a298', verge: 'coped' }
    },
    {
      of: { rect: [-3.8,-12,8.9,9.5,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3, sillAt: 0.35 },
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.4, gableColor: 'a3a298', verge: 'coped' }
    },
    {
      of: { rect: [5.2,2.6,6.6,7,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3, sillAt: 0.35 },
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.4, gableColor: 'a3a298', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-3.4,14.2],
      w: 4.6,
      h: 21,
      stages: [2.2,1,1],
      shrink: 0.96,
      belfry: { n: 1, w: 0.6, h: 0.45, head: 'round' },
      top: 'crenel',
      crenel: true
    },
    { t: 'box', at: [-5.3,21.4,12.299999999999999], size: [0.8,1.5,0.8], color: 'a3a298' },
    { t: 'box', at: [-1.5,21.4,12.299999999999999], size: [0.8,1.5,0.8], color: 'a3a298' },
    { t: 'box', at: [-5.3,21.4,16.099999999999998], size: [0.8,1.5,0.8], color: 'a3a298' },
    { t: 'box', at: [-1.5,21.4,16.099999999999998], size: [0.8,1.5,0.8], color: 'a3a298' },
    { t: 'box', at: [-3.4,0,16.6], size: [4.6,2.9,0.16], color: 'bdbbae' },
    { t: 'box', at: [-3.4,0,16.740000000000002], size: [3.8999999999999995,2.9,0.16], color: 'a79a82' },
    { t: 'box', at: [-3.4,0,16.880000000000003], size: [3.1999999999999997,2.9,0.16], color: 'bdbbae' },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3.4, head: 'round', y: 0 },
    {
      t: 'rods',
      lines: [[[-6,2.8,17.05],[-3.4,7.6,17.05],0.2],[[-3.4,7.6,17.05],[-0.8,2.8,17.05],0.2]],
      color: 'bdbbae'
    },
    {
      t: 'rods',
      lines: [
        [[-1.2999999999999998,2.6,17.05],[-1.4598529817262977,3.4036352079666887,17.05],0.17],
        [[-1.4598529817262977,3.4036352079666887,17.05],[-1.91507575950825,4.08492424049175,17.05],0.17],
        [[-1.91507575950825,4.08492424049175,17.05],[-2.5963647920333113,4.540147018273702,17.05],0.17],
        [[-2.5963647920333113,4.540147018273702,17.05],[-3.4,4.7,17.05],0.17],
        [[-3.4,4.7,17.05],[-4.2036352079666885,4.540147018273702,17.05],0.17],
        [[-4.2036352079666885,4.540147018273702,17.05],[-4.88492424049175,4.08492424049175,17.05],0.17],
        [[-4.88492424049175,4.08492424049175,17.05],[-5.3401470182737025,3.4036352079666887,17.05],0.17],
        [[-5.3401470182737025,3.4036352079666887,17.05],[-5.5,2.6000000000000005,17.05],0.17],
        [[-1.7999999999999998,2.6,17.01],[-1.921792747981941,3.212293491784144,17.01],0.17],
        [[-1.921792747981941,3.212293491784144,17.01],[-2.268629150101524,3.731370849898476,17.01],0.17],
        [[-2.268629150101524,3.731370849898476,17.01],[-2.787706508215856,4.078207252018059,17.01],0.17],
        [[-2.787706508215856,4.078207252018059,17.01],[-3.4,4.2,17.01],0.17],
        [[-3.4,4.2,17.01],[-4.012293491784144,4.078207252018059,17.01],0.17],
        [[-4.012293491784144,4.078207252018059,17.01],[-4.531370849898476,3.731370849898476,17.01],0.17],
        [[-4.531370849898476,3.731370849898476,17.01],[-4.878207252018059,3.212293491784144,17.01],0.17],
        [[-4.878207252018059,3.212293491784144,17.01],[-5,2.6,17.01],0.17]
      ],
      color: 'c4bca6'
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
