// Shakespeare Theatre of New Jersey: F. M. Kirby Shakespeare Theatre at Drew University, Madison: a dark red brick house with a gabled entrance bay holding a tall arched window, white clerestory bands on the wings and a brick terrace with white balusters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shakespeare_theatre_of_new_jersey',
  title: 'Shakespeare Theatre of New Jersey',
  anchor: [-74.4265652,40.7618231],
  heading: 127.875,
  description: 'F. M. Kirby Shakespeare Theatre at Drew University, Madison: a dark red brick house with a gabled entrance bay holding a tall arched window, white clerestory bands on the wings and a brick terrace with white balusters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '854c40', trim: 'd9d4c6', roof: '3c4040', base: '7d5348', door: '2e3430', glass: '26333a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [-7.3500000000000005,-5.85,5.9,21.7] },
      h: 7.2,
      floors: 2,
      face: { style: 'blank' },
      courses: false,
      cornice: 'band',
      corniceColor: 'b7a58c',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.1000000000000005,-5.85,5.4,21.7] },
      h: 7.2,
      floors: 2,
      face: { style: 'blank' },
      courses: false,
      cornice: 'band',
      corniceColor: 'b7a58c',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.3500000000000005,-5.85,5.9,21.7] },
      y: 7.2,
      h: 2.6,
      floors: 1,
      color: 'e4e2da',
      base: false,
      face: { style: 'georgian', bay: 1.5, w: 0.95, h: 0.7, lights: [2,2], surround: 'none', frame: 'eceae2' },
      cornice: 'band',
      corniceColor: 'e4e2da',
      roof: { type: 'flat', parapet: 0.25, color: '8b8d8c' }
    },
    {
      of: { rect: [7.1000000000000005,-5.85,5.4,21.7] },
      y: 7.2,
      h: 2.6,
      floors: 1,
      color: 'e4e2da',
      base: false,
      face: { style: 'georgian', bay: 1.5, w: 0.95, h: 0.7, lights: [2,2], surround: 'none', frame: 'eceae2' },
      cornice: 'band',
      corniceColor: 'e4e2da',
      roof: { type: 'flat', parapet: 0.25, color: '8b8d8c' }
    },
    {
      of: { rect: [0,-6.4,8.8,22.8] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '303432',
      roof: { type: 'gable', pitch: 27, over: 0.55, gables: [0,2], verge: 'board' }
    },
    {
      of: { rect: [-0.25,11.3,20.1,12.600000000000001] },
      h: 12.6,
      floors: 3,
      face: { style: 'slits', bay: 4 },
      cornice: 'band',
      corniceColor: 'b7a58c',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 4,
      edge: 2,
      y: 1.7,
      w: 3.6,
      h: 8,
      head: 'segment',
      lights: [3,7],
      frame: '4a524a',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 1.5000000000000004,
      head: 'flat',
      y: 1.7,
      w: 1.05,
      h: 5,
      lights: [1,5],
      frame: '4a524a'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 7.300000000000001,
      head: 'flat',
      y: 1.7,
      w: 1.05,
      h: 5,
      lights: [1,5],
      frame: '4a524a'
    },
    { t: 'box', at: [-6.4,0,-19.8], size: [7,2.6,0.4], slot: 'base' },
    { t: 'box', at: [6.4,0,-19.8], size: [7,2.6,0.4], slot: 'base' },
    { t: 'box', at: [-9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-8.45,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [8.45,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-7.9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [7.9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-7.35,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [7.35,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-6.8,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [6.8,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-5.9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [5.9,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-5.35,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [5.35,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-4.8,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [4.8,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-4.25,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [4.25,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-3.7,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [3.7,1.55,-20.04], size: [0.34,0.85,0.06], color: 'eeeade' },
    { t: 'box', at: [-6.4,0,-18.8], size: [7,1.5,1.6], slot: 'base' },
    { t: 'box', at: [6.4,0,-18.8], size: [7,1.5,1.6], slot: 'base' },
    { t: 'steps', at: [0,-17.9], deg: 180, w: 4.4, n: 7, h: 1.5, out: 3 }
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
