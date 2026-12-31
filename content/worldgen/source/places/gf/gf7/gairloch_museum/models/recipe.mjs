// Gairloch Museum: Gairloch Museum in its present home: a plain white two-storey block with tall dark windows, a low entrance porch with a railed flat roof, a black name board and a large red funnel-shaped ventilator in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gairloch_museum',
  title: 'Gairloch Museum',
  anchor: [-5.6891008,57.7256643],
  heading: -0.236344,
  description: 'Gairloch Museum in its present home: a plain white two-storey block with tall dark windows, a low entrance porch with a railed flat roof, a black name board and a large red funnel-shaped ventilator in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'eceae4', trim: 'd8d6d0', roof: '8c8f90', base: '8a8880', glass: '39434c', door: '2c3034' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-12,-12.9],[12.9,-12.9],[12.9,-5.4],[15.7,-5.4],[15.7,4.1],[12.7,4.1],[12.7,12.7],[-12,12.6]] },
      h: 8.6,
      floors: 2,
      face: { style: 'modern', bay: 5.5, w: 1.1, h: 0.5 },
      faces: { "7": 'blank' },
      base: { h: 0.25, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, color: '9a9c9c' }
    },
    {
      of: { rect: [-14.04,-0.55,4.12,8.1,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-12.06,-8.8],
      deg: 90,
      y: 0.8,
      w: 2.4,
      h: 3.2,
      head: 'flat',
      surround: 'none',
      frame: '2c3034',
      glass: '39434c',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-12.06,-8.8],
      deg: 90,
      y: 5.2,
      w: 2.4,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      frame: '2c3034',
      glass: '39434c',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-12.06,-1.2],
      deg: 90,
      y: 4.7,
      w: 3.4,
      h: 1.2,
      head: 'flat',
      surround: 'none',
      frame: '2c3034',
      glass: '39434c',
      lights: [3,1]
    },
    {
      t: 'window',
      at: [-12.06,6.1],
      deg: 90,
      y: 0.3,
      w: 3.2,
      h: 6.6,
      head: 'flat',
      surround: 'none',
      frame: '2c3034',
      glass: '39434c',
      lights: [3,5]
    },
    { t: 'box', at: [-12.1,4.2,10.1], size: [0.08,2.4,3.2], color: '17191a', deg: 0 },
    { t: 'sign', at: [-12.16,10.1], deg: 90, y: 4.55, h: 0.55, w: 2.9, text: 'GAIRLOCH\nMUSEUM', color: 'f2f0ea' },
    { t: 'door', at: [-16.14,1.9], deg: 90, w: 1.5, h: 2.6, color: '3a444c' },
    { t: 'window', at: [-16.14,-2.4], deg: 90, y: 1, w: 1.2, h: 1.4, frame: '2c3034' },
    {
      t: 'rods',
      color: '33373a',
      near: 1,
      lines: [
        [[-16,4.8,-4.5],[-16,4.8,3.4],0.06],
        [[-16,4.8,-4.5],[-12,4.8,-4.5],0.06],
        [[-16,4.8,3.4],[-12,4.8,3.4],0.06],
        [[-16,3.7,-4.5],[-16,4.8,-4.5],0.04],
        [[-16,3.7,-3.38],[-16,4.8,-3.38],0.04],
        [[-16,3.7,-2.26],[-16,4.8,-2.26],0.04],
        [[-16,3.7,-1.14],[-16,4.8,-1.14],0.04],
        [[-16,3.7,-0.02],[-16,4.8,-0.02],0.04],
        [[-16,3.7,1.1],[-16,4.8,1.1],0.04],
        [[-16,3.7,2.22],[-16,4.8,2.22],0.04],
        [[-16,3.7,3.34],[-16,4.8,3.34],0.04]
      ]
    },
    {
      t: 'rods',
      color: 'a03428',
      slot: 'paint',
      lines: [[[-18.8,0,-1.6],[-18.8,2,-1.6],0.62],[[-18.8,2,-1.6],[-19.7,2.9,-1.6],0.85]]
    },
    { t: 'rods', color: '5a1c16', slot: 'paint', near: 1, lines: [[[-19.66,2.86,-1.6],[-19.8,3,-1.6],0.7]] },
    {
      t: 'rods',
      color: 'b8bcbc',
      near: 1,
      lines: [[[-18,0,-6.5],[-18,0.9,-6.5],0.06],[[-18,0,-5.4],[-18,0.9,-5.4],0.06],[[-18,0,-4.3],[-18,0.9,-4.3],0.06]]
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
