// Charleston Museum: The Charleston Museum on Meeting Street: tall, nearly windowless blocks of red-brown brick around a court, a deep dark concrete hood over the recessed entrance, and the full-size black iron model of the Civil War submarine H. L. Hunley on the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charleston_museum',
  title: 'Charleston Museum',
  anchor: [-79.93575739,32.78989154],
  heading: 61.189,
  description: 'The Charleston Museum on Meeting Street: tall, nearly windowless blocks of red-brown brick around a court, a deep dark concrete hood over the recessed entrance, and the full-size black iron model of the Civil War submarine H. L. Hunley on the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.74,34.44],[10.66,22.08],[16.61,22.2],[16.48,31.29],[39.52,31.07],[39.3,-14.88],[26.6,-14.7],[26.7,-17.51],[33.12,-17.71],[33.09,-34.33],[16.12,-34.21],[16.26,-31.85],[-2.95,-31.82],[-5.54,-34.39],[-10.16,-34.35],[-10.08,-27.72],[-16.03,-27.84],[-15.89,-31.2],[-39.16,-31.1],[-39.08,15.63],[-29.64,15.67],[-29.52,21.18],[-33,21.27],[-32.98,34.75]],
      holes: [
        [[-15.9,12.05],[4.99,12.08],[5.69,11.32],[10.52,11.4],[10.51,14.55],[16.46,14.67],[16.26,-14.66],[19.06,-14.55],[19.07,-17.7],[-15.99,-17.5]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 23,
  ground: false,
  tone: { wall: '8a5a48', trim: '6e4a3c', roof: '77736c', base: '6a5248', glass: '2a343a', door: '2c2e30' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: 2,
      face: 'blank',
      faces: { "4": { style: 'slits', bay: 6, w: 0.8, h: 0.5 }, "18": { style: 'slits', bay: 6, w: 0.8, h: 0.5 } },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: '74503e',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { rect: [-17.5,-13,19,18,0] },
      y: 13.5,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-29,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [-20,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [-11,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [-2,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [7,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [20,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [36,0,34.95], size: [1.2,14.2,0.55], color: '7e5040' },
    { t: 'box', at: [14,4.4,33.5], size: [15,1.6,9], color: '35302c' },
    { t: 'box', at: [14,6,33], size: [13,0.7,7.6], color: '45403a' },
    { t: 'box', at: [20.6,0,37.2], size: [0.8,4.4,0.8], color: '35302c' },
    { t: 'box', at: [7.4,0,37.2], size: [0.8,4.4,0.8], color: '35302c' },
    { t: 'door', at: [13.3,22.4], deg: 0, w: 4.4, h: 3.2, lights: [4,1] },
    { t: 'sign', at: [-15.5,34.9], deg: 0, y: 5.6, h: 1.15, text: 'THE\nCHARLESTON\nMUSEUM', color: 'd8d0c0', w: 7.8 },
    {
      t: 'sculpt',
      at: [55,22],
      y: 0.65,
      h: 1.3,
      color: '24262a',
      shapes: [{"limb":[[-6,0.65,0,0.12],[-4.2,0.65,0,0.65],[4.2,0.65,0,0.65],[6,0.65,0,0.12]]}]
    },
    { t: 'box', at: [52.4,1.85,22], size: [0.8,0.5,0.6], color: '24262a' },
    { t: 'box', at: [57.4,1.85,22], size: [0.8,0.5,0.6], color: '24262a' },
    { t: 'box', at: [51.5,0,22], size: [0.35,0.75,1.1], color: '3a3c40' },
    { t: 'box', at: [55,0,22], size: [0.35,0.75,1.1], color: '3a3c40' },
    { t: 'box', at: [58.5,0,22], size: [0.35,0.75,1.1], color: '3a3c40' },
    { t: 'rods', lines: [[[61,1.3,22],[64.2,1.8,22],0.08]], color: '24262a' },
    {
      t: 'sculpt',
      at: [64.4,22],
      y: 1.55,
      h: 0.5,
      color: '24262a',
      shapes: [{"limb":[[-0.3,0.25,0,0.2],[0.3,0.25,0,0.25]]}]
    },
    { t: 'rods', lines: [[[62.5,0,23.6],[62.5,1.9,23.6],0.05]], color: '24262a' },
    { t: 'box', at: [62.5,1.1,23.6], size: [1.3,0.9,0.08], color: '24262a' }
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
