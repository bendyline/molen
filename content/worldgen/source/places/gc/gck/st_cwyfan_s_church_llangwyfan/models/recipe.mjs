// St Cwyfan's Church, Llangwyfan: St Cwyfan's, the little church in the sea off Anglesey: a small limewashed chapel with a dark slate roof and a stone bellcote on one gable, standing on a round islet held by a high dry-stone sea wall with a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_cwyfan_s_church_llangwyfan',
  title: 'St Cwyfan\'s Church, Llangwyfan',
  anchor: [-4.49183753,53.18553593],
  heading: 56.30993247,
  description: 'St Cwyfan\'s, the little church in the sea off Anglesey: a small limewashed chapel with a dark slate roof and a stone bellcote on one gable, standing on a round islet held by a high dry-stone sea wall with a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd8d0ba', trim: 'c9c1ac', roof: '5c5a63', base: '79736a', glass: '272e36', door: '8a3326', roof2: '6d7a45' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'stone_drywall', roof2: 'gravel' },
  masses: [
    {
      of: {
        ring: [[8.266365894244634e-16,17.5],[3.803389517359302,16.791127038253705],[7.298651035650568,14.721936824545669],[10.202619253782487,11.46006284404249],[12.280031937286,7.269762727533012],[13.362589465392592,2.4905096697824924],[13.362589465392592,-2.4905096697824884],[12.280031937286,-7.269762727533012],[10.202619253782487,-11.46006284404249],[7.298651035650564,-14.721936824545674],[3.803389517359305,-16.791127038253702],[8.266365894244634e-16,-17.5],[-3.8033895173592978,-16.791127038253705],[-7.298651035650568,-14.721936824545669],[-10.202619253782485,-11.460062844042492],[-12.280031937285994,-7.269762727533024],[-13.362589465392592,-2.4905096697824907],[-13.362589465392592,2.4905096697824862],[-12.280031937285994,7.2697627275330206],[-10.202619253782483,11.460062844042493],[-7.298651035650576,14.721936824545663],[-3.8033895173593013,16.791127038253705]]
      },
      h: 4.3,
      floors: 1,
      slot: 'base',
      color: '79736a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6d7a45' }
    },
    {
      of: { rect: [0,0,6.2,14.4,0] },
      y: 4.3,
      h: 3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'arched', bay: 4.6, w: 0.7, h: 0.4, sillAt: 0.36, lights: [1,2], n: 2 } },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.2, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, u: 0.8, w: 1.1, h: 2.2, head: 'round' },
    { t: 'window', mass: 1, edge: 0, y: 1.4, w: 1.2, h: 2.1, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, y: 1.4, w: 1.2, h: 2.1, head: 'pointed' },
    { t: 'box', at: [0,9.7,-6.95], size: [1.25,1.7,0.5], color: 'b5ad9a', deg: 0 },
    { t: 'box', at: [0,10.2,-6.95], size: [0.45,0.75,0.56], color: '2c2a28', deg: 0 },
    {
      t: 'sheet',
      color: 'b5ad9a',
      faces: [
        [[-0.75,11.399999999999999,-6.7],[0.75,11.399999999999999,-6.7],[0,12.2,-6.7]],
        [[0.75,11.399999999999999,-7.2],[-0.75,11.399999999999999,-7.2],[0,12.2,-7.2]]
      ]
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[0,12.1,-6.95],[0,13,-6.95],0.12],
        [[-0.25200000000000006,12.712,-6.95],[0.25200000000000006,12.712,-6.95],0.11]
      ]
    },
    { t: 'box', at: [10,0,12.4], size: [0.7,0.5,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [9.45,0,12.8], size: [0.7,1.02,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [8.9,0,13.200000000000001], size: [0.7,1.54,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [8.35,0,13.600000000000001], size: [0.7,2.06,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [7.8,0,14], size: [0.7,2.58,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [7.25,0,14.4], size: [0.7,3.1,1.6], color: '8b857a', deg: 0 },
    { t: 'box', at: [6.699999999999999,0,14.8], size: [0.7,3.62,1.6], color: '8b857a', deg: 0 },
    {
      t: 'box',
      at: [6.1499999999999995,0,15.200000000000001],
      size: [0.7,4.140000000000001,1.6],
      color: '8b857a',
      deg: 0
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
