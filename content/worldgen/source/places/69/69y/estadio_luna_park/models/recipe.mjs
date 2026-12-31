// Estadio Luna Park: Estadio Luna Park in Buenos Aires: a long red-brown hall filling its block, with a ribbed green glazing band under the roof edge, red lettering, a rounded billboard corner at Lavalle and white dancing figures at the Corrientes corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'estadio_luna_park',
  title: 'Estadio Luna Park',
  anchor: [-58.3687049,-34.6023193],
  heading: 83.991,
  description: 'Estadio Luna Park in Buenos Aires: a long red-brown hall filling its block, with a ribbed green glazing band under the roof edge, red lettering, a rounded billboard corner at Lavalle and white dancing figures at the Corrientes corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[46.58,28.27],[49.82,25.65],[50.79,23.53],[50.75,-25.41],[49.07,-28.31],[-47.36,-27.83],[-49.71,-26.59],[-51.14,-24.77],[-51,23.19],[-47.15,26.56],[-43.83,27.89]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 10,
  tone: { wall: '9c4a38', trim: 'd9d6cc', base: '6a3a30', roof: '808a8c', glass: '2a3034', door: '33302e' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [4.6,4.4,5.6],
      face: {
        style: 'shop',
        bay: 4.6,
        w: 3.2,
        h: 0.68,
        frame: '3a2a26',
        glass: '26282a',
        rows: {
          "1": 'blank',
          "2": { style: 'ribbon', ribbon: true, h: 0.82, sillAt: 0.08, glass: '7f9d8a', frame: 'b9c6bc', lights: [1,1] }
        }
      },
      faces: {
        "1": { style: 'shop', bay: 4.6, w: 3.2, h: 0.68, frame: '3a2a26', glass: '26282a', rows: { "1": 'blank', "2": 'blank' } },
        "8": { style: 'shop', bay: 4.6, w: 3.2, h: 0.68, frame: '3a2a26', glass: '26282a', rows: { "1": 'blank', "2": 'blank' } }
      },
      cornice: 'band',
      corniceColor: 'd9d6cc',
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,0,94,47,0] },
      y: 14.55,
      h: 0.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '7c868a',
      roof: { type: 'hip', pitch: 7 }
    },
    {
      of: { rect: [-2,0,66,31,0] },
      y: 14.6,
      h: 4,
      floors: 1,
      color: 'd9d6cc',
      face: { style: 'ribbon', ribbon: true, h: 0.5, sillAt: 0.3, glass: '7a8c90' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 10, over: 0.6 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.45], h: 0.35, out: 0.9, color: 'd9d6cc' },
    { t: 'canopy', mass: 0, edges: [10,7,2], depth: 2.2, y: 3.6, thick: 0.75, color: 'a3242a' },
    { t: 'fins', mass: 0, edge: 10, bay: 1.5, w: 0.14, depth: 0.3, y: 9.2, h: 4.9, color: 'a8b8ac', near: 1 },
    { t: 'fins', mass: 0, edge: 4, bay: 1.5, w: 0.14, depth: 0.3, y: 9.2, h: 4.9, color: 'a8b8ac', near: 1 },
    { t: 'sign', at: [4,29.6], deg: 0, y: 6.3, h: 2.3, text: 'LUNA PARK', color: 'b3262c', weight: 0.2, w: 26 },
    { t: 'sign', at: [-20,27.6], deg: 0, y: 15.2, h: 2.4, text: 'LUNA PARK', color: 'b3262c', weight: 0.2, w: 24 },
    { t: 'sign', at: [-52,-2], deg: 90, y: 6.3, h: 2.2, text: 'LUNA PARK', color: 'b3262c', weight: 0.2, w: 24 },
    { t: 'sign', at: [51.6,0], deg: -90, y: 15.2, h: 2.4, text: 'LUNA PARK', color: 'b3262c', weight: 0.2, w: 24 },
    { t: 'turned', at: [-45.5,22], color: '9c4a38', layers: [[0,6],[15.4,6]] },
    { t: 'turned', at: [-45.5,22], color: 'd9d6cc', layers: [[15.4,6.35],[17.6,6.35],[17.6,5.6],[18.1,4.5]] },
    { t: 'box', at: [-50.0254833995939,11,26.525483399593906], size: [8,4.2,0.5], color: 'b02028', deg: 45 },
    {
      t: 'sign',
      at: [-50.2517575695736,26.7517575695736],
      deg: 45,
      y: 12.3,
      h: 1.5,
      text: 'COCA-COLA',
      color: 'f6f2ea',
      w: 7
    },
    { t: 'box', at: [-50.0254833995939,8.1,26.525483399593906], size: [8,2.7,0.5], color: 'd8d2d0', deg: 45 },
    {
      t: 'sign',
      at: [-50.2517575695736,26.7517575695736],
      deg: 45,
      y: 8.9,
      h: 0.9,
      text: 'EN CONCIERTO',
      color: '6a2a4a',
      w: 7
    },
    { t: 'box', at: [-50.0254833995939,4.9,26.525483399593906], size: [8,3,0.5], color: '343a52', deg: 45 },
    {
      t: 'sign',
      at: [-50.2517575695736,26.7517575695736],
      deg: 45,
      y: 5.7,
      h: 1.4,
      text: '60 X 60',
      color: 'e8e4da',
      w: 7
    },
    {
      t: 'sign',
      at: [-49.742640687119284,26.242640687119284],
      deg: 45,
      y: 18.2,
      h: 1.8,
      text: 'LUNA PARK',
      color: 'b3262c',
      weight: 0.2,
      w: 9.5
    },
    {
      t: 'statue',
      near: 1,
      at: [48.06360389693211,27.63639610306789],
      y: 7.4,
      h: 3.6,
      deg: -45,
      pose: 'walk',
      wear: 'dress',
      arms: ["down","out"],
      color: 'e6e2d8',
      pedestal: [0,0]
    },
    {
      t: 'statue',
      near: 1,
      at: [49.3363961030679,26.36360389693211],
      y: 7.4,
      h: 3.6,
      deg: -45,
      pose: 'walk',
      wear: 'suit',
      arms: ["out","down"],
      color: 'e6e2d8',
      pedestal: [0,0]
    },
    {
      t: 'statue',
      near: 1,
      at: [49.536396103067894,-25.96360389693211],
      y: 7.4,
      h: 3.6,
      deg: -135,
      pose: 'walk',
      wear: 'dress',
      arms: ["down","out"],
      color: 'e6e2d8',
      pedestal: [0,0]
    },
    {
      t: 'statue',
      near: 1,
      at: [48.2636038969321,-27.236396103067893],
      y: 7.4,
      h: 3.6,
      deg: -135,
      pose: 'walk',
      wear: 'suit',
      arms: ["out","down"],
      color: 'e6e2d8',
      pedestal: [0,0]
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
