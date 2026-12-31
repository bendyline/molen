// Valle Crucis Episcopal Mission: The Church of the Holy Cross of the Valle Crucis mission: a low church of rough brown stone under a steep grey slate roof, a broad traceried window and white cross in the end gable, a small gabled porch with a red door and a cross wing at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valle_crucis_episcopal_mission',
  title: 'Valle Crucis Episcopal Mission',
  anchor: [-81.788444,36.197072],
  heading: 81,
  description: 'The Church of the Holy Cross of the Valle Crucis mission: a low church of rough brown stone under a steep grey slate roof, a broad traceried window and white cross in the end gable, a small gabled porch with a red door and a cross wing at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a4927a', roof: '8a8e92', trim: 'e2ded2', base: '847660', glass: '343a46', door: '9a2c28' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,2,9.6,21,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1, h: 1.9, sillAt: 0.32, frame: 'd8d4c8' },
      faces: { "0": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3, gableColor: 'a4927a', verge: 'coped' }
    },
    {
      of: { rect: [1,-10,14,7.4,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1, h: 1.9, sillAt: 0.32, frame: 'd8d4c8' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: 'a4927a', verge: 'coped' }
    },
    {
      of: { rect: [6,5.4,3,3.4,0] },
      y: 0.04,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.3, gableColor: 'a4927a', verge: 'coped', cap: '6f9a86' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 1.7,
      w: 3.4,
      h: 4.6,
      head: 'pointed',
      surround: 'arch',
      frame: 'd8d4c8',
      lights: [4,4]
    },
    { t: 'door', mass: 2, edge: 1, w: 1.5, h: 3, head: 'pointed' },
    { t: 'door', at: [6.4,-6.25], deg: 0, w: 1.2, h: 2.6, head: 'pointed' },
    { t: 'window', mass: 0, edge: 1, u: 0.16, y: 1.2, w: 1.1, h: 2.4, head: 'pointed', frame: 'd8d4c8' },
    { t: 'finial', at: [0,12.4], y: 9.6, h: 1.6, kind: 'cross', color: 'e2ded2' },
    { t: 'box', at: [9.5,0,12], size: [0.14,2,0.14], color: '24221f' },
    { t: 'box', at: [9.5,1.9,12], size: [1.5,2,0.1], color: '9a2c28' },
    {
      t: 'sign',
      at: [9.5,12.07],
      deg: 0,
      y: 2.25,
      h: 0.24,
      text: 'CHURCH\nOF THE\nHOLY CROSS',
      w: 1.3,
      color: 'e0c060',
      near: 2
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
