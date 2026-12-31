// Château du Rivau: Fifteenth-century castle in Touraine: pale stone ranges with steep slate roofs, a tall square keep with a high pavilion roof and corner turret, and round towers with conical caps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_du_rivau',
  title: 'Château du Rivau',
  anchor: [0.32316639,47.10382026],
  heading: 70.34617594,
  description: 'Fifteenth-century castle in Touraine: pale stone ranges with steep slate roofs, a tall square keep with a high pavilion roof and corner turret, and round towers with conical caps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e2dac4', trim: 'ede6d4', roof: '59646e', base: 'c4bba4', glass: '36404a', door: '5a4632' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,-11.4,36,9.4,0] },
      h: 9.6,
      floors: [4.6,5],
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.55, surround: 'lintel', lights: [2,3] },
      courses: [1],
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.35 }
    },
    {
      of: { rect: [-14.8,-0.8,9.4,13,0] },
      h: 9.3,
      floors: [4.6,5],
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.55, surround: 'lintel', lights: [2,3] },
      courses: [1],
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [15.2,-1.6,5.4,14,0] },
      h: 8.4,
      floors: [4.6,5],
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.55, surround: 'lintel', lights: [2,3] },
      courses: [1],
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [14.6,9,4.4,11,0] },
      h: 7,
      floors: [4.6,5],
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.55, surround: 'lintel', lights: [2,3] },
      courses: [1],
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-15,3.6,9.4,9,0] },
      h: 19,
      floors: [5,4.8,4.8,4.4],
      y: 0.02,
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.1,
        h: 0.55,
        surround: 'lintel',
        lights: [2,3],
        rows: { "0": 'slits', "3": { style: 'classical', bay: 2.4, w: 0.8, h: 0.5 } }
      },
      base: { h: 1 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.8,
      dentils: true,
      roof: { type: 'hip', pitch: 62, over: 0.7, finial: 'spire' }
    },
    {
      of: { circle: [-16.2,-15.8,3.5,14,0] },
      h: 13.4,
      floors: [4.6,4.6,4.2],
      y: 0.03,
      face: { style: 'slits', bay: 3.6, w: 0.7, h: 0.4 },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.8, color: '59646e', finial: 'spire' }
    },
    {
      of: { circle: [17.6,-16.4,2.7,14,0] },
      h: 12.6,
      floors: [4.6,4.6,3.4],
      y: 0.03,
      face: { style: 'slits', bay: 3.6, w: 0.7, h: 0.4 },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.6, color: '59646e', finial: 'spire' }
    },
    {
      of: { circle: [16.6,16.6,3,14,0] },
      h: 11,
      floors: [4.6,4.6,1.8],
      y: 0.03,
      face: { style: 'slits', bay: 3.6, w: 0.7, h: 0.4 },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.6, color: '59646e', finial: 'spire' }
    },
    {
      of: { circle: [9.2,-6.4,1.9,14,0] },
      h: 15,
      floors: [4.6,4.6,5.8],
      y: 0.03,
      face: { style: 'slits', bay: 3.6, w: 0.7, h: 0.4 },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, color: '59646e', finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'turret',
      near: 1,
      mass: 4,
      corner: 3,
      w: 2.6,
      h: 8,
      y: 15,
      corbel: true,
      top: 'cone',
      topH: 4.6,
      topColor: '59646e'
    },
    { t: 'door', mass: 4, edge: 0, w: 2.6, h: 3.8, head: 'round' },
    { t: 'dormers', mass: 0, edges: [0,2], bay: 6.4, w: 1.6, h: 2, roof: 'gable' },
    { t: 'dormers', mass: 1, edges: [1,3], n: 2, w: 1.5, h: 1.9, roof: 'gable' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-6,-11.4,17.4,1.4,1],[5,-11.4,17.4,1.4,1],[-14.8,-5,17,1,1.4],[15.2,-4,14,1,1.2]],
      color: 'd8cfb8'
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
