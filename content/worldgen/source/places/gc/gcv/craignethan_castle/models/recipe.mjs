// Craignethan Castle: Squat broad sandstone tower house with a corbelled parapet inside ruined inner walls, with the walled outer court to the west and the later house in its corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'craignethan_castle',
  title: 'Craignethan Castle',
  anchor: [-3.8850161,55.6960656],
  heading: -0.02588,
  description: 'Squat broad sandstone tower house with a corbelled parapet inside ruined inner walls, with the walled outer court to the west and the later house in its corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[9.98,8.32],[10.73,-8.36],[-10.66,-8.32],[-10.73,8.35]]}],
  parts: [],
  ground: {
    x: -102.7,
    z: -34.7,
    step: 6,
    nx: 22,
    h: [14,13.6,13.2,12.6,11.9,11.2,10.5,9.7,8.9,8.2,7.4,6.5,5.7,4.8,4,3.1,2.4,1.7,1.4,1.3,1.3,1.5,14,13.6,13.2,12.6,11.9,11.2,10.4,9.6,8.9,8.1,7.3,6.4,5.5,4.6,3.8,2.9,2.2,1.5,1.2,1,1.1,1.3,14.1,13.7,13.2,12.5,11.8,11.1,10.3,9.6,8.8,7.9,7.1,6.2,5.3,4.4,3.6,2.7,1.9,1.3,0.9,0.7,0.8,1.1,14.2,13.7,13.1,12.5,11.8,11,10.2,9.4,8.7,7.8,6.9,6.1,5.2,4.2,3.4,2.5,1.7,0.9,0.6,0.5,0.6,0.9,14.2,13.6,13,12.4,11.7,10.9,10.1,9.3,8.5,7.7,6.8,5.8,5,4.1,3.2,2.2,1.4,0.6,0.3,0.1,0.4,0.7,14.2,13.6,13,12.3,11.6,10.8,9.9,9.1,8.3,7.4,6.6,5.6,4.7,3.8,2.9,1.9,1.1,0.3,0,-0.1,0.1,0.4,14.2,13.6,12.9,12.2,11.5,10.6,9.8,8.9,8.1,7.2,6.3,5.4,4.4,3.5,2.6,1.6,0.8,0,-0.3,-0.4,-0.1,0.2,14.1,13.5,12.8,12.1,11.3,10.5,9.6,8.7,7.8,7,6.1,5.2,4.2,3.3,2.3,1.4,0.5,-0.3,-0.6,-0.7,-0.4,-0.1,14,13.3,12.6,11.9,11.1,10.3,9.5,8.5,7.6,6.7,5.8,4.9,4,3,2.1,1.1,0.2,-0.6,-0.9,-1,-0.7,-0.3,13.9,13.2,12.4,11.7,10.8,10,9.1,8.3,7.4,6.4,5.5,4.6,3.6,2.7,1.7,0.7,-0.1,-0.9,-1.2,-1.3,-1,-0.6,13.7,13,12.2,11.4,10.5,9.7,8.8,7.9,7.1,6.1,5.2,4.2,3.3,2.3,1.4,0.4,-0.5,-1.3,-1.5,-1.7,-1.3,-0.9,13.4,12.7,11.9,11.1,10.2,9.4,8.5,7.6,6.7,5.7,4.8,3.8,2.9,1.9,1,0,-0.8,-1.7,-2,-2.1,-1.7,-1.2,13.1,12.3,11.5,10.7,9.8,8.9,8.1,7.2,6.3,5.3,4.4,3.4,2.5,1.5,0.5,-0.4,-1.3,-2.1,-2.4,-2.5,-2.1,-1.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '96897a', trim: 'ab9d8a', roof: '55585e', base: '7e7366', glass: '26292d', door: '32271e' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.9, h: 0.35 },
      base: { h: 0.9, out: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 3, gap: 0.7, h: 0.4 } }
    },
    {
      of: { rect: [-85,21,14,8,0] },
      h: 4.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'stepped' }
    },
    {
      of: { rect: [-93,22,6,12,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 0.9 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 45 }
    }
  ],
  parts: [
    { t: 'door', edge: 2, w: 1.5, h: 2.6, head: 'round' },
    { t: 'window', edge: 2, y: 6, w: 1.1, h: 1.4 },
    { t: 'turret', mass: 0, corner: 0, w: 2.2, h: 1.6, y: 11.4, top: 'flat' },
    { t: 'wall', path: [[12,-18],[13,18]], h: [4,6], thick: 2, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[12,-18],[-10,-20],[-34,-21]], h: [6,4,3], thick: 1.6, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[13,18],[-10,21],[-34,22]], h: [6,4,3], thick: 1.6, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-34,-30],[-98,-30],[-98,30],[-34,30],[-34,22]], h: 3.6, thick: 1.4 },
    { t: 'wall', path: [[-34,-21],[-34,-30]], h: 3.6, thick: 1.4 }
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
