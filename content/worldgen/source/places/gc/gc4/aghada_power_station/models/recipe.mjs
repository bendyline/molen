// Aghada Power Station: Aghada Power Station on Cork Harbour: a tall slender chimney with red and white bands at its head, a high grey boiler house, a long cream turbine hall toward the water, a second tall cream block with its steel stack and white storage tanks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aghada_power_station',
  title: 'Aghada Power Station',
  anchor: [-8.2360835,51.8345746],
  heading: -72.962,
  description: 'Aghada Power Station on Cork Harbour: a tall slender chimney with red and white bands at its head, a high grey boiler house, a long cream turbine hall toward the water, a second tall cream block with its steel stack and white storage tanks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.07,15.26],[21.09,15.44],[21.11,9.84],[49.93,10.07],[50.27,-13.39],[24.49,-13.78],[24.73,-21.19],[63.3,-20.65],[63.55,-45.62],[45.7,-45.95],[45.84,-53.71],[-9.94,-54.36],[-10.11,-37.91],[-63.38,-38.57],[-64.15,26.31],[-44.96,26.61],[-45.21,53.5],[-34.53,53.7],[-34.32,26.05],[9.03,26.47]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd3cfc2', wall2: '7e8286', trim: '9a988e', roof: '8a8a86', base: '8a8478', glass: '2e3a42' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: { style: 'modern', bay: 7, w: 2, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [12,-37,62,30,0] },
      y: 0.02,
      h: 26,
      face: 'blank',
      pilasters: { bay: 8, w: 0.8, d: 0.3, color: 'c2beb0' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [31,-5,28,30,0] },
      y: 0.02,
      h: 54,
      slot: 'wall2',
      color: '7e8286',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [31,-5,18,20,0] },
      y: 54,
      h: 6,
      slot: 'wall2',
      color: '66696e',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-40,-18,32,36,0] },
      y: 0.02,
      h: 39,
      face: 'blank',
      pilasters: { bay: 8, w: 0.7, d: 0.3, color: 'c2beb0' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'turned', at: [72,-22], layers: [[0,5.6],[88,3.9]], color: '8d8a86' },
    { t: 'turned', at: [72,-22], layers: [[88,3.9],[96,3.79]], color: 'a8362e' },
    { t: 'turned', at: [72,-22], layers: [[96,3.79],[104,3.6799999999999997]], color: 'deded8' },
    { t: 'turned', at: [72,-22], layers: [[104,3.6799999999999997],[112,3.57]], color: 'a8362e' },
    { t: 'turned', at: [72,-22], layers: [[112,3.57],[120,3.46]], color: 'deded8' },
    { t: 'turned', at: [72,-22], layers: [[120,3.46],[128,3.3499999999999996]], color: 'a8362e' },
    { t: 'turned', at: [72,-22], layers: [[128,3.3499999999999996],[136,3.2399999999999998]], color: 'deded8' },
    { t: 'turned', at: [72,-22], layers: [[136,3.2399999999999998],[144,3.13]], color: 'a8362e' },
    { t: 'turned', at: [72,-22], layers: [[144,3.13],[152,3.02]], color: 'deded8' },
    { t: 'turned', at: [-66,-16], layers: [[0,2.4],[10.5,2.4]], color: 'b9bcbc' },
    { t: 'turned', at: [-66,-16], layers: [[10.5,2.4],[21,2.4]], color: 'b9bcbc' },
    { t: 'turned', at: [-66,-16], layers: [[21,2.4],[31.5,2.4]], color: 'b9bcbc' },
    { t: 'turned', at: [-66,-16], layers: [[31.5,2.4],[42,2.4]], color: 'b9bcbc' },
    { t: 'turned', at: [-66,-16], layers: [[42,2.4],[52.5,2.4]], color: 'b9bcbc' },
    { t: 'turned', at: [-66,-16], layers: [[52.5,2.4],[63,2.4]], color: 'b0564a' },
    { t: 'turned', at: [-66,-16], layers: [[63,2.4],[73.5,2.4]], color: 'b9bcbc' },
    {
      t: 'rods',
      lines: [
        [[-70,0,-20],[-70,62,-20],0.22],
        [[-62,0,-20],[-62,62,-20],0.22],
        [[-62,0,-12],[-62,62,-12],0.22],
        [[-70,0,-12],[-70,62,-12],0.22],
        [[-70,10,-20],[-62,10,-20],0.22],
        [[-62,10,-20],[-62,10,-12],0.22],
        [[-62,10,-12],[-70,10,-12],0.22],
        [[-70,10,-12],[-70,10,-20],0.22],
        [[-70,20,-20],[-62,20,-20],0.22],
        [[-62,20,-20],[-62,20,-12],0.22],
        [[-62,20,-12],[-70,20,-12],0.22],
        [[-70,20,-12],[-70,20,-20],0.22],
        [[-70,30,-20],[-62,30,-20],0.22],
        [[-62,30,-20],[-62,30,-12],0.22],
        [[-62,30,-12],[-70,30,-12],0.22],
        [[-70,30,-12],[-70,30,-20],0.22],
        [[-70,40,-20],[-62,40,-20],0.22],
        [[-62,40,-20],[-62,40,-12],0.22],
        [[-62,40,-12],[-70,40,-12],0.22],
        [[-70,40,-12],[-70,40,-20],0.22],
        [[-70,50,-20],[-62,50,-20],0.22],
        [[-62,50,-20],[-62,50,-12],0.22],
        [[-62,50,-12],[-70,50,-12],0.22],
        [[-70,50,-12],[-70,50,-20],0.22],
        [[-70,60,-20],[-62,60,-20],0.22],
        [[-62,60,-20],[-62,60,-12],0.22],
        [[-62,60,-12],[-70,60,-12],0.22],
        [[-70,60,-12],[-70,60,-20],0.22]
      ],
      color: '6e7276',
      near: 1
    },
    { t: 'turned', at: [92,-24], layers: [[0,10],[15,10],[17.5,0.5]], color: 'deded8' },
    { t: 'turned', at: [0,4], layers: [[11,9],[27,9],[29.5,6],[30.5,0.5]], color: 'a8c0b4' }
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
