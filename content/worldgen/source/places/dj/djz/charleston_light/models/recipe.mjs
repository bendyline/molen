// Charleston Light: The Charleston Light on Sullivan’s Island: a tall triangular tower, white in its lower half and black above, with a column of small windows and a larger black lantern room projecting at the top, over a low white base building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charleston_light',
  title: 'Charleston Light',
  anchor: [-79.84325,32.75792565],
  heading: 12,
  description: 'The Charleston Light on Sullivan’s Island: a tall triangular tower, white in its lower half and black above, with a column of small windows and a larger black lantern room projecting at the top, over a low white base building.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-1.98,-5.86],[-4.97,-0.6],[-3.15,3.11],[2.86,3.64],[5.08,-0.43],[2.46,-5.52]]}], parts: [] };

const design = {
  tone: { wall: 'eceae4', wall2: '33373a', trim: 'dcdad4', roof: '4a4d50', base: 'b8b4aa', glass: '1e262c', door: '8a4a3a' },
  mat: {
    wall: 'metal_painted',
    wall2: 'metal_painted',
    trim: 'metal_painted',
    roof: 'metal_standing_seam',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 2,
      face: { style: 'modern', bay: 2.8, w: 0.9, h: 0.36 },
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[3.83,1],[0.4,-5.4],[-3.77,0.55]] },
      h: 24,
      floors: 8,
      face: { style: 'modern', n: 1, w: 0.85, h: 0.34 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[3.83,1],[0.4,-5.4],[-3.77,0.55]] },
      y: 24,
      h: 20,
      floors: 7,
      slot: 'wall2',
      face: { style: 'modern', n: 1, w: 0.85, h: 0.34, trim: '9a9c9c' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[4.9,1.6],[2,-5.2],[-1.2,-5.2],[-4.9,0.1],[-3.4,2.4],[3.2,2.9]] },
      y: 42.5,
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', slot: 'wall2' }
    },
    {
      of: { ring: [[4.6,1.5],[1.8,-4.9],[-1,-4.9],[-4.6,0.2],[-3.2,2.2],[3.1,2.6]] },
      y: 46.9,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 1.1, w: 0.9, h: 0.62, sillAt: 0.2, glass: '7a8c96' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'rods',
      slot: 'trim',
      color: '3a3e42',
      near: 1,
      lines: [[[0,49.6,-1],[0,53,-1],0.07],[[-2,49.6,0],[-2,51.4,0],0.05],[[2,49.6,-1],[2,51,-1],0.05]]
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
