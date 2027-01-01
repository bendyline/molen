// Norwegian Aviation Museum: Two long curved-roof silver hangar wings joined by a dark glass drum with a control tower cab on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwegian_aviation_museum',
  title: 'Norwegian Aviation Museum',
  anchor: [14.41371066,67.27606006],
  heading: 75.556,
  description: 'Two long curved-roof silver hangar wings joined by a dark glass drum with a control tower cab on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b8bec4', trim: 'd8dce0', base: '6a6e72', roof: '9aa0a6', glass: '26384c', door: '2a3440' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-15,-20.5],[-122,-20.5],[-122,19.5],[-15,19.5]] },
      h: 7,
      floors: 2,
      face: { style: 'ribbon', bay: 9, w: 8.4, h: 0.22, head: 'flat', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd8dce0',
      roof: { type: 'barrel', rise: 5.5, dir: 0, over: 0.6, color: '9aa0a6' },
      gableColor: 'b8bec4'
    },
    {
      of: { ring: [[122,-20],[17,-20],[17,21],[122,21]] },
      h: 7,
      floors: 2,
      face: { style: 'ribbon', bay: 9, w: 8.4, h: 0.22, head: 'flat', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd8dce0',
      roof: { type: 'barrel', rise: 5.5, dir: 0, over: 0.6, color: '9aa0a6' },
      gableColor: 'b8bec4'
    },
    {
      of: { ring: [[18,-17],[-16,-17],[-16,17],[18,17]] },
      h: 8,
      y: 0.02,
      face: { style: 'curtain', bay: 3 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1,0,15.5,28,0] },
      h: 19,
      floors: 4,
      y: 0.04,
      color: '39505e',
      face: { style: 'curtain', bay: 3.4 },
      cornice: 'modern',
      corniceColor: 'c8ccd0',
      roof: { type: 'flat', parapet: 0.8 }
    },
    { of: { circle: [1,0,5.5,16,0] }, y: 19, h: 3.4, face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { circle: [1,0,7,8,22.5] },
      y: 22.4,
      h: 3.6,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      cornice: 'modern',
      corniceColor: 'e0e4e6',
      roof: { type: 'hip', pitch: 12, over: 0.8 }
    }
  ],
  parts: [
    { t: 'rods', slot: 'trim', color: 'd0d4d8', lines: [[[1,26,0],[1,34,0],0.12]] },
    { t: 'portal', mass: 3, edge: 6, w: 9, h: 6, d: 3, doorW: 4, doorH: 3.6, color: 'd8dce0' }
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
