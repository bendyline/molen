// Kodak Fortress: The monument of the Kodak fortress: a tall tapered stone obelisk with a gilt star on a stepped pedestal, set on a paved square above the Dnipro.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kodak_fortress',
  title: 'Kodak Fortress',
  anchor: [35.1389938,48.3831047],
  heading: -0.40142572795869574,
  description: 'The monument of the Kodak fortress: a tall tapered stone obelisk with a gilt star on a stepped pedestal, set on a paved square above the Dnipro.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b49678', trim: 'c9b092', base: '9a9690', gold: 'd9a83a' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', base: 'stone_granite' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'prism', of: { rect: [0,0,9,9,0] }, y: 0, h: 0.3, slot: 'base', color: 'a8a49c' },
    { t: 'prism', of: { rect: [0,0,3,3,0] }, y: 0.3, h: 0.45, slot: 'base', color: '9c9890' },
    { t: 'prism', of: { rect: [0,0,2.2,2.2,0] }, y: 0.75, h: 0.4, slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,1.8,1.8,0] }, y: 1.15, h: 1.5, slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,2.1,2.1,0] }, y: 2.65, h: 0.3, slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,1.45,1.45,0] }, y: 2.95, h: 0.6, inset: 0.15, slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,1.15,1.15,0] }, y: 3.55, h: 5, inset: 0.24, slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,0.68,0.68,0] }, y: 8.55, h: 0.45, inset: 0.3, slot: 'trim' },
    {
      t: 'rods',
      color: 'd9a83a',
      lines: [
        [[0,9,0],[0,9.55,0],0.05],
        [[0,9.55,0],[0,9.930000000000001,0],0.07],
        [[0,9.55,0],[0.36140147619215834,9.667426457862481,0],0.07],
        [[0,9.55,0],[0.22335839587113984,9.24257354213752,0],0.07],
        [[0,9.55,0],[-0.22335839587113976,9.24257354213752,0],0.07],
        [[0,9.55,0],[-0.3614014761921584,9.667426457862481,0],0.07]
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
