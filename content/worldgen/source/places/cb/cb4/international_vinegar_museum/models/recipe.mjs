// International Vinegar Museum: The International Vinegar Museum in Roslyn, South Dakota, in the town's Depression-era auditorium: a plain dark red brick hall with a flat stone-capped parapet and corner piers, and a lower projecting entrance bay with a dark door, two narrow tall windows and the name board over the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_vinegar_museum',
  title: 'International Vinegar Museum',
  anchor: [-97.49145408,45.49662508],
  heading: 0,
  description: 'The International Vinegar Museum in Roslyn, South Dakota, in the town\'s Depression-era auditorium: a plain dark red brick hall with a flat stone-capped parapet and corner piers, and a lower projecting entrance bay with a dark door, two narrow tall windows and the name board over the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-13.91,6.41],[8.06,5.99],[8.27,7.25],[13.5,7.25],[13.08,-7.19],[7.01,-6.98],[7.01,-5.94],[-14.12,-5.73]] }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '85503f', trim: 'b0a690', roof: '5a5650', base: '8a847a', glass: '23292d', door: '343a3c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 2.4, sillAt: 0.28 },
      faces: { "7": 'blank' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      corniceColor: 'b0a690',
      roof: { type: 'flat', parapet: 0.35, coping: true }
    },
    {
      of: { rect: [-14.575,0.3500000000000001,1.3499999999999996,8.100000000000001,0] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      corniceColor: 'b0a690',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-14.14,0,-5.35], size: [0.3,7.1,0.7], color: '85503f' },
    { t: 'box', at: [-14.14,0,6.05], size: [0.3,7.1,0.7], color: '85503f' },
    { t: 'box', at: [-15.33,0,-3.45], size: [0.25,4.9,0.55], color: '85503f' },
    { t: 'box', at: [-15.33,0,4.15], size: [0.25,4.9,0.55], color: '85503f' },
    { t: 'door', mass: 1, edge: 3, w: 1.6, h: 2.9, lights: [1,2], steps: 1 },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 1.75,
      y: 1.5,
      w: 0.65,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      frame: '3a4042'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 6.35,
      y: 1.5,
      w: 0.65,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      frame: '3a4042'
    },
    { t: 'box', at: [-15.32,3.55,0.35], size: [0.1,0.8,2.8], color: '262a2c' },
    {
      t: 'sign',
      at: [-15.4,0.35],
      deg: 90,
      y: 3.68,
      h: 0.24,
      text: 'THE INTERNATIONAL\nVINEGAR MUSEUM',
      color: 'e8e6dc',
      w: 2.5
    },
    { t: 'box', at: [-17,0,0.35], size: [3.4,0.1,2.2], color: 'bab6ac' }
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
