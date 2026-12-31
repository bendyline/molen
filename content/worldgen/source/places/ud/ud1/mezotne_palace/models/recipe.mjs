// Mežotne Palace: Neoclassical palace in yellow and white with pale green roofs: a domed round bow in the middle of the front and two pedimented end pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mezotne_palace',
  title: 'Mežotne Palace',
  anchor: [24.05293626,56.4382423],
  heading: -16.26020471,
  description: 'Neoclassical palace in yellow and white with pale green roofs: a domed round bow in the middle of the front and two pedimented end pavilions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.6,
    z: -17.6,
    step: 6,
    nx: 12,
    h: [-2,-1.7,-1.4,-1,-0.7,-0.4,0,0.3,0.5,0.8,1.1,1.3,-1.9,-1.6,-1.3,-0.9,-0.6,-0.3,0.1,0.4,0.6,0.9,1.2,1.4,-1.8,-1.5,-1.2,-0.8,-0.5,-0.2,0.2,0.5,0.8,1,1.3,1.5,-1.7,-1.4,-1.1,-0.7,-0.4,-0.1,0.3,0.6,0.9,1.2,1.4,1.6,-1.6,-1.3,-1,-0.6,-0.3,0,0.4,0.7,1,1.2,1.4,1.6,-1.5,-1.2,-0.9,-0.6,-0.2,0.1,0.4,0.8,1.1,1.3,1.5,1.7,-1.5,-1.1,-0.8,-0.5,-0.1,0.2,0.5,0.9,1.1,1.4,1.6,1.8]
  }
};

const design = {
  tone: { wall: 'ebcf8e', roof: '9fc4b4', trim: 'f2efe6', base: 'c9c5ba', glass: '36414a', door: '5a4632' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,0,37,16.4,0.5] },
      h: 4.4,
      floors: 1,
      color: 'ece9df',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.6 },
      base: { h: 0.7, out: 0.14 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,37,16.4,0.5] },
      y: 4.4,
      h: 8.4,
      floors: [5,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.2, h: 0.55, surround: 'lintel', rows: { "1": { h: 0.5, surround: 'flat' } } },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { rect: [-22.4,0,9.2,26,0] },
      h: 4.4,
      floors: 1,
      color: 'ece9df',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.6 },
      base: { h: 0.7, out: 0.14 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-22.4,0,9.2,26,0] },
      y: 4.4,
      h: 8.4,
      floors: [5,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.2, h: 0.55, surround: 'lintel', rows: { "1": { h: 0.5, surround: 'flat' } } },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [22.4,0,9.2,26,0] },
      h: 4.4,
      floors: 1,
      color: 'ece9df',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.6 },
      base: { h: 0.7, out: 0.14 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [22.4,0,9.2,26,0] },
      y: 4.4,
      h: 8.4,
      floors: [5,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.2, h: 0.55, surround: 'lintel', rows: { "1": { h: 0.5, surround: 'flat' } } },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.4 }
    },
    {
      of: { circle: [0,6.6,6,20] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      color: 'ece9df',
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.65 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,6.6,5.9,20] },
      y: 4.4,
      h: 10,
      floors: [5,3.4],
      face: { style: 'classical', bay: 3, w: 1.2, h: 0.55 },
      base: false,
      cornice: 'classical',
      roof: { type: 'saucer', rise: 4.2, over: 0.1 }
    },
    {
      of: { rect: [0,-9.4,12,2.4,0.5] },
      h: 12.8,
      floors: [4.4,5,3.4],
      face: { style: 'classical', bay: 3.3, w: 1.2, h: 0.55, surround: 'lintel' },
      roof: { type: 'hip', pitch: 22 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 0, y: 5.8, w: 3.4, h: 3, head: 'round' },
    { t: 'window', mass: 5, edge: 0, y: 5.8, w: 3.4, h: 3, head: 'round' },
    { t: 'door', mass: 6, edge: 5, w: 1.8, h: 3, head: 'round', steps: 4 },
    { t: 'balcony', mass: 7, edge: 4, u: 1, w: 4, depth: 1.1, y: 0.1 },
    { t: 'chimneys', at: [[-14,0,17.5,0.9,0.9],[-7,-2,17.5,0.9,0.9],[7,-2,17.5,0.9,0.9],[14,0,17.5,0.9,0.9]] }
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
