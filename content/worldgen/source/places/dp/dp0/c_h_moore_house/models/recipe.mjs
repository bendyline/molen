// C. H. Moore House: C. H. Moore Homestead in Clinton, Illinois, the DeWitt County Museum: a two storey brown brick Victorian house with a dormered mansard roof and a long white porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'c_h_moore_house',
  title: 'C. H. Moore House',
  anchor: [-88.95859111,40.16042358],
  heading: 0,
  description: 'C. H. Moore Homestead in Clinton, Illinois, the DeWitt County Museum: a two storey brown brick Victorian house with a dormered mansard roof and a long white porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.13,8.05],[-3.05,8.05],[-3.05,10.33],[10.18,10.33],[10.18,-2.45],[-1.23,-2.68],[-1.23,-9.75],[-10.13,-9.75]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d6a52', trim: 'ece6d8', roof: '4b434a', base: '7d756a', door: '4a3226' },
  mat: { wall: 'brick', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 2.9,
        w: 1.05,
        h: 0.64,
        head: 'segment',
        surround: 'hood',
        frame: 'eee8da',
        trim: 'e6dfcf'
      },
      cornice: 'classical',
      corniceColor: 'e6dfcf',
      corniceScale: 1.3,
      roof: { type: 'mansard', lower: 1.3, lowerRise: 2.5, upper: 12, over: 0.35 }
    },
    {
      of: { rect: [5.1,10.65,5,0.6999999999999993] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 2.2,
        w: 1.05,
        h: 0.64,
        head: 'segment',
        surround: 'hood',
        frame: 'eee8da',
        trim: 'e6dfcf'
      },
      cornice: 'classical',
      corniceColor: 'e6dfcf',
      roof: { type: 'mansard', lower: 0.8, lowerRise: 2.9, upper: 18 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, bay: 3.6, w: 1.2, h: 1.5, in: 0.25, roof: 'round' },
    { t: 'veranda', mass: 0, edges: [2], depth: 2.6, h: 3.5, bay: 3, r: 0.1, order: 'square', roof: 0.5 },
    { t: 'veranda', mass: 0, edges: [0], depth: 2.6, h: 3.5, bay: 3, r: 0.1, order: 'square', roof: 0.5 },
    { t: 'door', mass: 0, edge: 2, u: 0.2, w: 1.5, h: 2.8, lights: true, head: 'round' },
    { t: 'chimneys', at: [[-6,-5,12.4,0.8,0.8],[7,1,12.4,0.8,0.8]], pots: 2 }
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
