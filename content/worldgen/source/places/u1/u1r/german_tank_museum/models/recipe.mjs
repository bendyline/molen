// German Tank Museum: A long low hall with a cream front bearing a large quotation in red lettering under a projecting flat roof, a glazed entrance beside it and two tall sculpted poles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'german_tank_museum',
  title: 'German Tank Museum',
  anchor: [10.11074039,52.98694879],
  heading: -7.943,
  description: 'A long low hall with a cream front bearing a large quotation in red lettering under a projecting flat roof, a glazed entrance beside it and two tall sculpted poles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.88,13.48],[21.05,14.02],[21.44,-13.51],[-21.67,-14.08]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e4d8', wall2: '9c3a30', roof: '8c8e8a', trim: '6e7072', base: '8a8880', glass: '2e363c', door: '24282c' },
  mat: { wall: 'plaster_lime', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.24, sillAt: 0.62 },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'box', at: [0,6.2,14.2], size: [44.4,0.7,2.6], color: 'b9bab4', deg: 0 },
    { t: 'box', at: [-6.2,4.2,14.02], size: [2.2,0.45,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [-3.6,4.2,14.02], size: [2.2,0.45,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [-4.2,3.05,14.02], size: [6.2,0.85,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [0.1,3.05,14.02], size: [1.6,0.5,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [-4.6,2.2,14.02], size: [5.4,0.6,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [0,2.2,14.02], size: [2.4,0.6,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [-4.8,0.85,14.02], size: [5,1.1,0.14], color: 'b4432c', deg: 0 },
    { t: 'box', at: [10.5,0,14], size: [9,4.8,0.3], color: '2e363c', deg: 0 },
    { t: 'box', at: [6.2,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [7.92,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [9.64,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [11.36,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [13.08,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [14.8,0,14.22], size: [0.12,4.8,0.1], color: '9a9c9e', deg: 0 },
    { t: 'box', at: [5.3,0,14.6], size: [1,4.8,1.4], color: 'e8e4d8', deg: 0 },
    {
      t: 'rods',
      color: '55564f',
      lines: [[[-13,0,16],[-13,7.4,16],0.09],[[-11.4,0,16.4],[-11.2,8.2,16.4],0.09],[[-9.4,0,16],[-9.4,5.8,16],0.09]]
    },
    { t: 'box', at: [-13,7.1000000000000005,16], size: [0.6,0.7,0.6], color: '7d7c60', deg: 0 },
    { t: 'box', at: [-13,6.1000000000000005,16], size: [0.6,0.7,0.6], color: '7d7c60', deg: 0 },
    { t: 'box', at: [-11.2,7.8999999999999995,16.4], size: [0.6,0.7,0.6], color: '7d7c60', deg: 0 },
    { t: 'box', at: [-9.4,5.5,16], size: [0.6,0.7,0.6], color: '7d7c60', deg: 0 }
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
