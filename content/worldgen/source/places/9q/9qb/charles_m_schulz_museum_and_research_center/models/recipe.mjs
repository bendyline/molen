// Good Grief, It's a Museum: The Charles M. Schulz Museum in Santa Rosa: a rounded white entrance block with a curved strip window and lettering over a glazed door, a low wing with a sea-green metal roof and yellow piers, and flat white galleries.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charles_m_schulz_museum_and_research_center',
  title: 'Good Grief, It\'s a Museum',
  anchor: [-122.73596365,38.46035034],
  heading: 0,
  description: 'The Charles M. Schulz Museum in Santa Rosa: a rounded white entrance block with a curved strip window and lettering over a glazed door, a low wing with a sea-green metal roof and yellow piers, and flat white galleries.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'e2ded4',
    trim: 'f0ede6',
    roof: '8d8a84',
    base: 'b9b5aa',
    glass: '33424c',
    door: '2a2e30',
    wall2: 'd9ab25',
    roof2: '3f8a7c'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-13.2,-13.65,32.4,22.7,0] },
      h: 9,
      floors: 2,
      face: { style: 'ribbon', rows: { "0": { style: 'modern', bay: 4, w: 1.6 } } },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [4.5,-9.5,25,27,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 2, h: 0.45 },
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { circle: [11,-6,10,32,0] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [14.25,12,21.5,20,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.3, w: 1.8, h: 0.7 },
      pilasters: { bay: 4.3, w: 1, d: 0.35, color: 'd9ab25' },
      roof: { type: 'hip', pitch: 27, over: 1.3, color: '3f8a7c', slot: 'roof2', top: 7 }
    },
    { of: { rect: [15,12,14,10,0] }, h: 8.6, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.5 }, y: 0.02 }
  ],
  parts: [
    { t: 'turned', at: [11,-6], n: 32, slot: 'glass', color: '2f4656', layers: [[6,10.12],[8.1,10.12]] },
    { t: 'box', near: 1, at: [16.08,6,2.798818102449898], size: [0.14,2.1,0.14], slot: 'trim', deg: -30 },
    { t: 'box', near: 1, at: [18.184204896855324,6,1.1842048968553236], size: [0.14,2.1,0.14], slot: 'trim', deg: 45 },
    { t: 'box', near: 1, at: [19.798818102449896,6,-0.919999999999999], size: [0.14,2.1,0.14], slot: 'trim', deg: -60 },
    { t: 'box', near: 1, at: [20.813806395096933,6,-3.3703985017583893], size: [0.14,2.1,0.14], slot: 'trim', deg: -75 },
    { t: 'box', near: 1, at: [21.16,6,-5.999999999999999], size: [0.14,2.1,0.14], slot: 'trim', deg: 90 },
    { t: 'box', near: 1, at: [20.813806395096933,6,-8.629601498241612], size: [0.14,2.1,0.14], slot: 'trim', deg: -105 },
    { t: 'box', near: 1, at: [19.7988181024499,6,-11.079999999999998], size: [0.14,2.1,0.14], slot: 'trim', deg: -120 },
    { t: 'box', near: 1, at: [18.184204896855324,6,-13.184204896855324], size: [0.14,2.1,0.14], slot: 'trim', deg: 135 },
    { t: 'box', near: 1, at: [16.08,6,-14.798818102449898], size: [0.14,2.1,0.14], slot: 'trim', deg: -150 },
    { t: 'canopy', mass: 1, edge: 1, x: 17, w: 8, depth: 5.6, y: 3.7, thick: 0.45, color: 'd8d4ca' },
    { t: 'box', at: [20.9,0,-6], size: [0.5,3.5,7], slot: 'glass', color: '2a353c' },
    { t: 'box', at: [21.2,0,-9], size: [0.14,3.5,0.14], slot: 'trim', color: '2a2e30' },
    { t: 'box', at: [21.2,0,-7], size: [0.14,3.5,0.14], slot: 'trim', color: '2a2e30' },
    { t: 'box', at: [21.2,0,-5], size: [0.14,3.5,0.14], slot: 'trim', color: '2a2e30' },
    { t: 'box', at: [21.2,0,-3], size: [0.14,3.5,0.14], slot: 'trim', color: '2a2e30' },
    { t: 'box', at: [21.02,4.45,-6], size: [0.16,0.45,7.4], slot: 'trim', color: '45474a' },
    { t: 'box', at: [30,0,14], size: [0.5,3.2,5], slot: 'trim', color: 'e5b51e' },
    { t: 'box', at: [30.3,1,14], size: [0.14,1,4.4], slot: 'trim', color: '1e1c1a' }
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
