// Millennium Manor: Millennium Manor in Alcoa, a house built by hand of pink Tennessee marble: thick coursed walls, round-arched doors and windows and a stone vault for a roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'millennium_manor',
  title: 'Millennium Manor',
  anchor: [-83.9652321,35.7801985],
  heading: 0,
  description: 'Millennium Manor in Alcoa, a house built by hand of pink Tennessee marble: thick coursed walls, round-arched doors and windows and a stone vault for a roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: 90,
  tone: { wall: 'bf9a92', trim: 'd2b6ae', roof: '8f7d79', base: '9d8078', glass: '2e3538', door: '4d3a2e' },
  mat: { wall: 'stone_drywall', roof: 'stone_drywall', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,0,19,22,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.56, sillAt: 0.22, surround: 'arch' },
      base: { h: 0.6, out: 0.2 },
      cornice: 'band',
      roof: { type: 'barrel', rise: 4.2, over: 0.35, gableColor: 'bf9a92', dir: 0 }
    },
    {
      of: { rect: [-10.5,0,2.1999999999999993,6,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', at: [-11.62,0], deg: 90, w: 2, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'box', at: [-11.65,0,-2.2], size: [0.25,3.6,0.5], color: 'd2b6ae' },
    { t: 'box', at: [-11.65,0,2.2], size: [0.25,3.6,0.5], color: 'd2b6ae' },
    { t: 'chimneys', at: [[4,-7,9.6,1.2,1.2,0]] }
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
