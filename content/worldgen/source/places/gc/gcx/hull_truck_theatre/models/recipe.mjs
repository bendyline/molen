// Hull Truck Theatre: Hull Truck Theatre on Ferensway: a sheer box of dark grey brick with a tall glazed foyer at one corner, a black sign box above it and a red open frame on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hull_truck_theatre',
  title: 'Hull Truck Theatre',
  anchor: [-0.3466291,53.7463797],
  heading: 248.629,
  description: 'Hull Truck Theatre on Ferensway: a sheer box of dark grey brick with a tall glazed foyer at one corner, a black sign box above it and a red open frame on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.51,-24.26],[4.27,-16.4],[-0.25,-16.46],[-0.18,-24.39],[-17.73,-24.62],[-16.99,25.34],[17.31,24.92],[17.16,-24.63]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: '3e3f44', trim: '55575c', roof: '77756f', base: '33343a', glass: '41545c', door: '202226', wall2: '17181b' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      base: { h: 0.3, out: 0.05 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [8.1,22.9,19.4,6.4,0] },
      y: 0.02,
      h: 10.2,
      floors: 3,
      face: { style: 'curtain', bay: 1.9, frame: '9a9ea2', glass: '6a8088' },
      faces: { "2": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [13,23.3,9.6,5.4,0] },
      y: 10.4,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'sign', text: 'HULL\nTRUCK\nTHEATRE', mass: 2, edge: 0, h: 1.15, y: 0.8, color: 'f1efe8', w: 7.6 },
    { t: 'box', at: [-7.5,5.2,25.3], size: [11,4.6,0.14], color: 'b08a52', deg: -0.7 },
    { t: 'sign', text: 'HULL TRUCK', at: [-7.5,25.42], deg: -0.7, h: 0.95, y: 7, color: '27221c', w: 9.8 },
    { t: 'door', mass: 1, edge: 0, u: 0.7, w: 2.4, h: 2.8 },
    { t: 'window', mass: 0, edge: 6, u: 0.82, y: 1, w: 12, h: 8, lights: [8,4] },
    {
      t: 'rods',
      color: 'c03a2c',
      lines: [
        [[17.5,12.6,-2],[17.5,18.4,-2],0.09],
        [[17.5,12.6,-1.15],[17.5,18.4,-1.15],0.09],
        [[17.5,12.6,-0.3],[17.5,18.4,-0.3],0.09],
        [[17.5,12.6,0.55],[17.5,18.4,0.55],0.09],
        [[17.5,12.6,1.4],[17.5,18.4,1.4],0.09],
        [[17.5,12.6,2.25],[17.5,18.4,2.25],0.09],
        [[17.5,12.6,3.1],[17.5,18.4,3.1],0.09],
        [[17.5,12.6,3.95],[17.5,18.4,3.95],0.09],
        [[17.5,12.6,4.8],[17.5,18.4,4.8],0.09],
        [[17.5,12.6,5.65],[17.5,18.4,5.65],0.09],
        [[17.5,12.6,6.5],[17.5,18.4,6.5],0.09],
        [[17.5,12.6,7.35],[17.5,18.4,7.35],0.09],
        [[17.5,12.6,8.2],[17.5,18.4,8.2],0.09],
        [[17.5,12.6,9.05],[17.5,18.4,9.05],0.09],
        [[17.5,14.4,-2],[17.5,14.4,9.05],0.09],
        [[17.5,16.4,-2],[17.5,16.4,9.05],0.09],
        [[17.5,18.4,-2],[17.5,18.4,9.05],0.09],
        [[13.8,12.6,-2],[13.8,18.4,-2],0.09],
        [[13.8,12.6,0.21],[13.8,18.4,0.21],0.09],
        [[13.8,12.6,2.42],[13.8,18.4,2.42],0.09],
        [[13.8,12.6,4.63],[13.8,18.4,4.63],0.09],
        [[13.8,12.6,6.84],[13.8,18.4,6.84],0.09],
        [[13.8,12.6,9.05],[13.8,18.4,9.05],0.09],
        [[13.8,18.4,-2],[13.8,18.4,9.05],0.09],
        [[13.8,18.4,-2],[17.5,18.4,-2],0.09],
        [[13.8,18.4,9.05],[17.5,18.4,9.05],0.09]
      ]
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
