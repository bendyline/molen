// Derby Castle Depot: The Manx Electric Railway car shed at Derby Castle, Douglas: a wide low-gabled shed of green corrugated sheeting with tall blue-green sliding doors, some open to the tram tracks, and a small pale hut beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'derby_castle_depot',
  title: 'Derby Castle Depot',
  anchor: [-4.45592842,54.16699757],
  heading: -7.8533133,
  description: 'The Manx Electric Railway car shed at Derby Castle, Douglas: a wide low-gabled shed of green corrugated sheeting with tall blue-green sliding doors, some open to the tram tracks, and a small pale hut beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.89,-17.15],[-1.59,-21.01],[-11.82,-35.12],[-17.12,-31.27]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a9a7e', trim: '6f7e66', roof: '808c74', wall2: 'd8d6c8', base: '6e6a62', glass: '2b343a', door: '2f6a78' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', wall2: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-5.25,0.35,42.5,29,0] },
      h: 5.4,
      floors: 1,
      face: { bay: 5.4, w: 1.6, h: 0.3, sillAt: 0.45 },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 13, dir: 0, over: 0.5, gableColor: '8a9a7e' }
    },
    {
      of: { rect: [21.5,-1.5,11,17,0] },
      h: 4.6,
      floors: 1,
      face: { bay: 4, w: 1.4, h: 0.3, sillAt: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 13, dir: 0, over: 0.4, gableColor: '8a9a7e' }
    },
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { bay: 4, w: 1, h: 0.4 },
      roof: { type: 'gable', pitch: 18, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-26.6,0,-10.2], size: [0.16,4.6,4.7], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.7,0,-10.2], size: [0.08,4.6,0.12], color: '1d444e', deg: 0, near: 2 },
    { t: 'box', at: [-26.58,0,-4.8999999999999995], size: [0.14,4.6,4.4], color: '15181a', deg: 0 },
    { t: 'box', at: [-26.7,0,-7.5], size: [0.16,4.7,0.9], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.7,0,-2.3499999999999996], size: [0.16,4.7,0.7], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.6,0,0.4], size: [0.16,4.6,4.7], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.7,0,0.4], size: [0.08,4.6,0.12], color: '1d444e', deg: 0, near: 2 },
    { t: 'box', at: [-26.58,0,5.7], size: [0.14,4.6,4.4], color: '15181a', deg: 0 },
    { t: 'box', at: [-26.7,0,3.0999999999999996], size: [0.16,4.7,0.9], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.7,0,8.25], size: [0.16,4.7,0.7], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.6,0,11], size: [0.16,4.6,4.7], color: '2f6a78', deg: 0 },
    { t: 'box', at: [-26.7,0,11], size: [0.08,4.6,0.12], color: '1d444e', deg: 0, near: 2 },
    { t: 'box', at: [-26.65,4.75,0.4], size: [0.3,0.35,27.6], color: '5c6a54', deg: 0 },
    {
      t: 'rods',
      color: '57504a',
      lines: [
        [[-35.5,0.08,-5.9799999999999995],[-26.9,0.08,-10.75],0.07],
        [[-35.5,0.08,-4.88],[-26.9,0.08,-9.649999999999999],0.07],
        [[-35.5,0.08,-3.065],[-26.9,0.08,-5.449999999999999],0.07],
        [[-35.5,0.08,-1.9650000000000003],[-26.9,0.08,-4.35],0.07],
        [[-35.5,0.08,-0.15000000000000002],[-26.9,0.08,-0.15000000000000002],0.07],
        [[-35.5,0.08,0.9500000000000001],[-26.9,0.08,0.9500000000000001],0.07],
        [[-35.5,0.08,2.765],[-26.9,0.08,5.15],0.07],
        [[-35.5,0.08,3.8649999999999998],[-26.9,0.08,6.25],0.07],
        [[-35.5,0.08,5.680000000000001],[-26.9,0.08,10.45],0.07],
        [[-35.5,0.08,6.78],[-26.9,0.08,11.55],0.07]
      ],
      near: 1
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
