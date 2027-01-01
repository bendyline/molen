// St Columba's Church, Long Tower: St Columba's Long Tower Church in Derry: a cross-shaped church of grey rubble with buff dressings and pale slate roofs, a front gable with three round-headed windows over a gabled mosaic porch and three red doors, broad steps, and a small octagonal lantern with a green dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_columba_s_church_long_tower',
  title: 'St Columba\'s Church, Long Tower',
  anchor: [-7.3284687,54.9929719],
  heading: 28,
  description: 'St Columba\'s Long Tower Church in Derry: a cross-shaped church of grey rubble with buff dressings and pale slate roofs, a front gable with three round-headed windows over a gabled mosaic porch and three red doors, broad steps, and a small octagonal lantern with a green dome.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19,
    z: -34.8,
    step: 6,
    nx: 8,
    h: [-1,-0.9,-0.7,-0.4,-0.2,0.1,0.5,0.8,-0.9,-0.8,-0.6,-0.4,-0.1,0.2,0.6,1,-0.8,-0.7,-0.5,-0.3,0,0.4,0.8,1.2,-0.6,-0.6,-0.4,-0.2,0.1,0.4,0.8,1.3,-0.5,-0.5,-0.3,-0.2,0.1,0.4,0.8,1.3,-0.3,-0.3,-0.2,-0.1,0.2,0.5,0.9,1.4,-0.1,-0.1,-0.2,0,0.2,0.5,0.9,1.4,0.1,0.1,0,0,0.3,0.5,0.9,1.3,0.4,0.3,0.2,0.2,0.4,0.6,0.9,1.3,0.6,0.5,0.5,0.5,0.5,0.7,1,1.4,0.9,0.8,0.8,0.8,0.7,0.9,1.1,1.4,1.1,1.1,1.1,1,1,1.1,1.3,1.5]
  }
};

const design = {
  front: 7,
  tone: { wall: '8a857b', trim: 'cdbd96', roof: '8a8d8f', base: '757167', glass: '39434f', door: '5a2b26' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.9,-14.4,14.6,20.8,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.64, sillAt: 0.2, lights: [2,4], surround: 'arch', trim: 'cdbd96' },
      faces: { "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.3, dir: 90, verge: 'coped', maxGable: 24 }
    },
    {
      of: { rect: [0.45,6.1,30.6,19.8,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.64, sillAt: 0.2, lights: [2,4], surround: 'arch', trim: 'cdbd96' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.3, dir: 0, verge: 'coped', maxGable: 24 }
    },
    {
      of: { rect: [0.75,19.9,13.6,8.2,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.64, sillAt: 0.2, lights: [2,4], surround: 'arch', trim: 'cdbd96' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.3, dir: 90, verge: 'coped', maxGable: 24 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 6.4, w: 1.6, h: 3.4, head: 'round', surround: 'arch', lights: [2,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.3, y: 6.2, w: 1.2, h: 2.6, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'window', mass: 0, edge: 2, u: 0.7, y: 6.2, w: 1.2, h: 2.6, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'portal', mass: 0, edge: 2, w: 5.6, h: 4.8, d: 1.3, doorW: 3, doorH: 3.2, rise: 1.7, roofColor: 'cdbd96' },
    { t: 'box', at: [-0.9,3.55,-26.16], size: [2.8,0.55,0.1], color: 'b9933c', deg: 0 },
    { t: 'box', at: [-0.9,4.1,-26.16], size: [2.1,0.45,0.1], color: '3f6a9a', deg: 0 },
    { t: 'door', mass: 0, edge: 2, u: 0.13, w: 1.3, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 2, u: 0.87, w: 1.3, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 0, edge: 2, w: 14, n: 6, h: 1.2, out: 4 },
    { t: 'buttresses', mass: 0, edges: [2], n: 2, w: 0.9, d: 0.7, h: 9.6, pinnacle: 0.9 },
    { t: 'tower', at: [-0.9,1.5], w: 5.4, h: 16.5, stages: 1, belfry: false, cornice: 'simple', top: 'none', y: 0.02 },
    {
      t: 'tower',
      at: [-0.9,1.5],
      w: 4.4,
      n: 8,
      h: 5.2,
      y: 16.5,
      stages: 1,
      color: 'a8a399',
      belfry: { n: 1, w: 1, h: 0.66 },
      cornice: 'classical',
      top: 'dome',
      topH: 3,
      topColor: '6fa08e',
      finial: 'cross',
      finialH: 2.6
    },
    { t: 'rose', mass: 1, edge: 1, y: 10.6, r: 1.3, petals: 8 },
    { t: 'rose', mass: 1, edge: 3, y: 10.6, r: 1.3, petals: 8 }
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
