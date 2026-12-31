// Bois Forte Heritage Center and Cultural Museum: The Bois Forte heritage center near Tower, Minnesota: a tan brick hall under a high arched roofline, two lower arched stucco fronts with a round emblem, and a rounded glass end under a flat black roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bois_forte_heritage_center_and_cultural_museum',
  title: 'Bois Forte Heritage Center and Cultural Museum',
  anchor: [-92.34917235,47.82610831],
  heading: -63.435,
  description: 'The Bois Forte heritage center near Tower, Minnesota: a tan brick hall under a high arched roofline, two lower arched stucco fronts with a round emblem, and a rounded glass end under a flat black roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 13,
  tone: { wall: 'b19a75', wall2: 'a9855a', trim: '33302c', roof: '54493c', base: '8c7c64', glass: '2c363c', door: '3a3430' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-4,-3.4,21.8,18.6,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'barrel', rise: 4.2, dir: 90, verge: 'coped', gableColor: 'a9855a', color: '54493c' }
    },
    {
      of: { rect: [-7,6.3,13,1.5,0] },
      y: 0.02,
      h: 3.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 2.5, dir: 90, verge: 'coped', gableColor: 'b19a75', color: '33302c' }
    },
    {
      of: { rect: [3,7.4,8,2.2,0] },
      y: 0.02,
      h: 3.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 2, dir: 90, verge: 'coped', gableColor: 'b19a75', color: '33302c' }
    },
    {
      of: {
        ring: [[5,9],[5,11.1],[7.9,12],[10.9,11.3],[13.4,9.6],[15,6.8],[15.1,3.9],[14,0.8],[11.7,-1.1],[9.2,-1.9],[7,-1.9],[7,9]]
      },
      h: 3.6,
      floors: 1,
      face: { style: 'curtain', bay: 1.6, frame: '2c2a28' },
      color: '8a6a50',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[4.6,9.4],[4.6,11.8],[8,13],[11.4,12.2],[14.3,10.2],[16.2,7],[16.2,3.8],[14.8,0],[12.2,-2],[7,-2.8],[7,9.4]]
      },
      y: 3.6,
      h: 0.45,
      face: 'blank',
      color: '2e2b28',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-1.2,2.9,8.6], size: [4.2,0.3,2.2], color: '2e2b28' },
    { t: 'rose', mass: 1, edge: 0, y: 2.7, r: 1.35, petals: 8 },
    { t: 'relief', mass: 1, edge: 0, w: 0.9, y: 2.3, h: 0.9, d: 0.25, color: 'a03c30' },
    { t: 'door', mass: 2, edge: 0, w: 2.2, h: 2.5 },
    { t: 'box', at: [-10.8,2.4,7.15], size: [0.35,0.5,0.2], color: '33302c' },
    { t: 'box', at: [-3.2,2.4,7.15], size: [0.35,0.5,0.2], color: '33302c' }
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
