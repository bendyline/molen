// Khanenko Museum: The Khanenko Museum in Kyiv: a two-storey palazzo in pink and cream with a rusticated ground floor, a tall upper row of arched windows between columns, a balustraded parapet and a carriage arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'khanenko_museum',
  title: 'Khanenko Museum',
  anchor: [30.51461388,50.44117279],
  heading: 15.709,
  description: 'The Khanenko Museum in Kyiv: a two-storey palazzo in pink and cream with a rusticated ground floor, a tall upper row of arched windows between columns, a balustraded parapet and a carriage arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[16.33,14.96],[16.53,-8.21],[1.17,-8.04],[1.07,-14.73],[-16.46,-14.54],[-16.43,15.08]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd9ab8e', trim: 'e9ddc8', roof: '6f6c68', base: 'c9bca6', glass: '353d44', door: '4a3224' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [6,8],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.45,
        h: 0.66,
        rows: { "0": { w: 1.3, h: 0.5, surround: 'none' }, "1": { surround: 'arch', h: 0.7 } }
      },
      faces: { "3": 'blank', "5": 'blank' },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 3.3, w: 0.45, d: 0.28, y: 6.6, edges: [4] },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [4], y: 14.4, h: 1.1 },
    { t: 'bands', mass: 0, edges: [4], ys: [1.5,2.2,2.9,3.6,4.3,5], h: 0.1, d: 0.07 },
    { t: 'portal', mass: 0, edge: 4, u: 0.6, w: 3.2, h: 4.6, d: 0.7, doorW: 1.7, doorH: 3.4, rise: 1 },
    { t: 'door', mass: 0, edge: 4, u: 0.08, w: 3, h: 4.6, head: 'round', steps: 0 },
    { t: 'balustrade', mass: 0, edges: [4], y: 6.1, h: 0.8 }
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
