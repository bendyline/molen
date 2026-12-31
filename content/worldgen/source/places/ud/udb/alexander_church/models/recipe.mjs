// Alexander Church: Alexander Church in Tampere: a red-brick Gothic Revival cross church with steep green-grey roofs and a front tower with a round window, four corner turrets, gables and a tall slender verdigris spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alexander_church',
  title: 'Alexander Church',
  anchor: [23.74918835,61.4971652],
  heading: 38.65980825,
  description: 'Alexander Church in Tampere: a red-brick Gothic Revival cross church with steep green-grey roofs and a front tower with a round window, four corner turrets, gables and a tall slender verdigris spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.9,
    z: -27.7,
    step: 6,
    nx: 10,
    h: [-0.1,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1.2,-1.4,-1.5,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.8,-1,-1.2,-1.4,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.8,-1,-1.2,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1,0.4,0.3,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,0.5,0.4,0.3,0.2,0,-0.1,-0.3,-0.5,-0.6,-0.7,0.6,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.5,0.7,0.6,0.5,0.4,0.2,0,-0.1,-0.2,-0.3,-0.3,0.8,0.7,0.6,0.4,0.3,0.1,0,-0.1,-0.2,-0.2,0.8,0.8,0.7,0.5,0.4,0.2,0.2,0.1,0,-0.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a85c42', trim: 'bd7a5c', roof: '6f8d82', base: '8d8880', glass: '2f3840', door: '5a3524' },
  mat: { wall: 'brick', roof: 'metal_copper', trim: 'brick' },
  masses: [
    {
      of: { rect: [1.379999999999999,-0.8405000000000022,36,18.6,-47] },
      h: 11.4,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.2, h: 0.68, sillAt: 0.2, lights: [2,4] },
      base: { h: 1.3, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, over: 0.4, dir: -47, maxGable: 24, verge: 'coped' }
    },
    {
      of: { rect: [0.35999999999999943,0.2589999999999968,16,31.6,-47] },
      h: 11.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.2, h: 0.68, sillAt: 0.2, lights: [2,4] },
      base: { h: 1.3, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, over: 0.4, dir: 43, maxGable: 36, verge: 'coped' }
    },
    {
      of: { circle: [-11.200000000000003,12.719999999999999,7.4,10,-47] },
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.6, h: 0.68, sillAt: 0.2, lights: [2,4] },
      base: { h: 1.3, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [16,-16.6,8.2,8.6,-47] },
      y: 0,
      h: 29,
      floors: [9,9,11],
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 3, w: 1.2, h: 0.62, rows: { "0": 'blank', "1": 'blank' } },
        "1": { style: 'arched', bay: 3, w: 1.2, h: 0.62, rows: { "0": 'blank', "1": 'blank' } },
        "2": { style: 'arched', bay: 3, w: 1.2, h: 0.62, rows: { "0": 'blank', "1": 'blank' } },
        "3": { style: 'arched', bay: 3, w: 1.2, h: 0.62, rows: { "0": 'blank', "1": 'blank' } }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: { h: 1.3, out: 0.2 },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 1, w: 2.8, h: 4.4, head: 'pointed', hood: 'pediment' },
    { t: 'rose', mass: 3, edge: 1, y: 14.4, r: 2.7, petals: 10 },
    { t: 'window', mass: 3, edge: 1, x: 2.6, y: 7, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 3, edge: 1, x: 6, y: 7, w: 0.9, h: 2.4, head: 'round' },
    {
      t: 'turned',
      at: [15.641399999999999,-22.388],
      layers: [[0,1.15],[31.4,1.15],[31.5,1.35],[32,1.35]],
      n: 8,
      color: 'a85c42'
    },
    { t: 'turned', at: [15.641399999999999,-22.388], layers: [[32,1.2],[37.6,0.06]], n: 8, color: '6d9a88' },
    { t: 'turned', at: [21.7986,-16.676], layers: [[0,1.15],[31.4,1.15],[31.5,1.35],[32,1.35]], n: 8, color: 'a85c42' },
    { t: 'turned', at: [21.7986,-16.676], layers: [[32,1.2],[37.6,0.06]], n: 8, color: '6d9a88' },
    { t: 'turned', at: [10.2014,-16.524], layers: [[0,1.15],[31.4,1.15],[31.5,1.35],[32,1.35]], n: 8, color: 'a85c42' },
    { t: 'turned', at: [10.2014,-16.524], layers: [[32,1.2],[37.6,0.06]], n: 8, color: '6d9a88' },
    {
      t: 'turned',
      at: [16.3586,-10.812000000000001],
      layers: [[0,1.15],[31.4,1.15],[31.5,1.35],[32,1.35]],
      n: 8,
      color: 'a85c42'
    },
    { t: 'turned', at: [16.3586,-10.812000000000001], layers: [[32,1.2],[37.6,0.06]], n: 8, color: '6d9a88' },
    {
      t: 'sheet',
      color: 'a85c42',
      faces: [
        [[20.86465499437176,29,-17.873854427831255],[16.91534500562824,29,-21.556645572168748],[18.89,34.4,-19.71525]],
        [[16.91534500562824,29,-21.556645572168748],[20.86465499437176,29,-17.873854427831255],[18.89,34.4,-19.71525]]
      ]
    },
    {
      t: 'sheet',
      color: 'a85c42',
      faces: [
        [[11.135345005628238,29,-15.326145572168747],[15.08465499437176,29,-11.643354427831257],[13.11,34.4,-13.484750000000002]],
        [[15.08465499437176,29,-11.643354427831257],[11.135345005628238,29,-15.326145572168747],[13.11,34.4,-13.484750000000002]]
      ]
    },
    {
      t: 'sheet',
      color: 'a85c42',
      faces: [
        [[21.103245572168746,29,-15.548654994371761],[17.420454427831253,29,-11.599345005628242],[19.26185,34.4,-13.574000000000002]],
        [[17.420454427831253,29,-11.599345005628242],[21.103245572168746,29,-15.548654994371761],[19.26185,34.4,-13.574000000000002]]
      ]
    },
    {
      t: 'sheet',
      color: 'a85c42',
      faces: [
        [[10.896754427831254,29,-17.65134500562824],[14.579545572168747,29,-21.600654994371762],[12.738150000000001,34.4,-19.626]],
        [[14.579545572168747,29,-21.600654994371762],[10.896754427831254,29,-17.65134500562824],[12.738150000000001,34.4,-19.626]]
      ]
    },
    { t: 'turned', at: [16,-16.6], layers: [[29,3.7],[33.4,3.7]], n: 8, deg: -24.5, color: 'a85c42' },
    { t: 'turned', at: [16,-16.6], layers: [[33.4,4],[35,3],[51,0.12]], n: 8, deg: -24.5, color: '6d9a88' },
    {
      t: 'rods',
      color: '3f4a46',
      lines: [[[16,50.6,-16.6],[16,53.6,-16.6],0.1],[[15.4136,52.4,-17.144000000000002],[16.5864,52.4,-16.056],0.09]]
    }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
