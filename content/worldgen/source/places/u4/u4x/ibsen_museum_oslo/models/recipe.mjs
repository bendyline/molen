// Ibsen Museum (Oslo): The building at Arbins gate 1 in Oslo where Henrik Ibsen lived, now the Ibsen Museum: an ornate 1890s corner block with pale stone base, red brick between white stripes and window frames, iron balconies, red museum windows and a curved gable at the sharp corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ibsen_museum_oslo',
  title: 'Ibsen Museum (Oslo)',
  anchor: [10.72701263,59.91508926],
  heading: -55.305,
  description: 'The building at Arbins gate 1 in Oslo where Henrik Ibsen lived, now the Ibsen Museum: an ornate 1890s corner block with pale stone base, red brick between white stripes and window frames, iron balconies, red museum windows and a curved gable at the sharp corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.91,-12.99],[-12.7,-12.54],[-12.73,-9.42],[-10.03,-9.48],[-4.98,-1.14],[-6.22,1.54],[-17.55,1.74],[-17.03,14.86],[14.07,14.8],[15.19,15.12],[15.77,14.91],[17.63,11.79],[17.32,11.1],[16.23,10.04],[0.74,-15.47]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'a96a52', wall2: 'd9d4c6', trim: 'e8e3d5', base: '8e8a82', roof: '5a6068', glass: '333d46', door: '6e2a26' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      slot: 'wall2',
      base: { h: 0.5 },
      cornice: 'band',
      face: { style: 'shop', bay: 4.4, w: 3.2, frame: '6e2a26' },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5,
      h: 14,
      floors: 4,
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'e8e3d5',
      quoins: 'e8e3d5',
      face: {
        style: 'palazzo',
        bay: 3.2,
        w: 1.25,
        h: 0.66,
        sillAt: 0.16,
        lights: [2,3],
        surround: 'pediment',
        frame: '3a2e2a',
        rows: { "2": { surround: 'flat' }, "3": { surround: 'arch', head: 'round' } }
      },
      roof: { type: 'mansard', lower: 2.2, lowerRise: 2.8, deck: true, over: 0.4 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0.5,7.5], h: 0.2, out: 0.07, edges: [7,9,10,13], color: 'ded8c8' },
    { t: 'bands', mass: 1, ys: [1.3,8.3], h: 0.2, out: 0.07, edges: [7,9,10,13], color: 'ded8c8' },
    { t: 'bands', mass: 1, ys: [2.1,9.1], h: 0.2, out: 0.07, edges: [7,9,10,13], color: 'ded8c8' },
    { t: 'bands', mass: 1, ys: [2.9,9.9], h: 0.2, out: 0.07, edges: [7,9,10,13], color: 'ded8c8' },
    { t: 'balcony', mass: 1, edge: 7, y: 3.5, w: 11, depth: 1, color: '3a3c40' },
    { t: 'balcony', mass: 1, edge: 13, y: 3.5, w: 11, depth: 1, color: '3a3c40' },
    { t: 'balcony', mass: 1, edge: 7, y: 10.4, w: 5, depth: 0.9, color: '3a3c40' },
    { t: 'balcony', mass: 1, edge: 13, y: 10.4, w: 5, depth: 0.9, color: '3a3c40' },
    { t: 'sign', edge: 7, u: 0.3, y: 3.7, h: 0.55, text: 'IBSENMUSEET', color: 'f0ece2', board: '7a2a26' },
    { t: 'front', mass: 1, edge: 10, shape: 'baroque', w: 4.6, h: 3.6, thick: 0.5, finial: 'ball' },
    { t: 'turret', mass: 1, corner: 10, w: 2.6, h: 4.5, y: 12, top: 'dome', color: 'e8e3d5' },
    { t: 'chimneys', at: [[-8,8,23,1,1.4],[4,6,23,1,1.4],[7,-4,23,1,1.4]] }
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
