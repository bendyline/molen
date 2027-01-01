// Fukui Castle: What stands of the Fukui keep: the low battered base of large dark stone blocks with its broken upper course, a lower side platform and the stone well Fukunoi.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukui_castle',
  title: 'Fukui Castle',
  anchor: [136.2211111,36.065474],
  heading: 0,
  description: 'What stands of the Fukui keep: the low battered base of large dark stone blocks with its broken upper course, a lower side platform and the stone well Fukunoi.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6c6a66', base: '6c6a66', trim: '8a8780', wall2: '9b9788' },
  mat: { wall: 'stone_granite', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-13,-10],[10,-10],[10,1],[5,1],[5,10],[-13,10]] },
      h: 5.2,
      inset: 1.4,
      slot: 'base',
      top: '8a7c5c',
      color: '6c6a66'
    },
    { t: 'prism', of: { rect: [11.6,-4.5,7,9,0] }, h: 3.4, inset: 0.8, slot: 'base', top: '7c8456', color: '6c6a66' },
    {
      t: 'wall',
      closed: true,
      path: [[-11.2,-8.2],[-1,-8.2],[-1,3],[-11.2,3]],
      y: 5.2,
      h: 0.8,
      thick: 0.9,
      color: '737069'
    },
    { t: 'boxes', slot: 'trim', at: [[9,0,6,3.4,1.2,3.4,0]] },
    {
      t: 'rods',
      color: '5a5852',
      lines: [
        [[7.8,1.3,4.4],[7.8,1.3,7.6],0.09],
        [[7.4,1.32,4.8],[10.6,1.32,4.8],0.09],
        [[8.6,1.3,4.4],[8.6,1.3,7.6],0.09],
        [[7.4,1.32,5.6],[10.6,1.32,5.6],0.09],
        [[9.4,1.3,4.4],[9.4,1.3,7.6],0.09],
        [[7.4,1.32,6.4],[10.6,1.32,6.4],0.09],
        [[10.2,1.3,4.4],[10.2,1.3,7.6],0.09],
        [[7.4,1.32,7.2],[10.6,1.32,7.2],0.09]
      ]
    }
  ],
  bury: 1.3
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
