// Gruene Hall: Texas dance hall of 1878: white board walls, a stepped false front lettered GRUENE Hall, plank doors and tall narrow windows under a long tin roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gruene_hall',
  title: 'Gruene Hall',
  anchor: [-98.10449617,29.73831088],
  heading: -33.69,
  description: 'Texas dance hall of 1878: white board walls, a stepped false front lettered GRUENE Hall, plank doors and tall narrow windows under a long tin roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-16.39,-6.18],[-16.47,6.55],[16.33,6.91],[16.55,-6.04]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ebe9e2', roof: '8f8d89', trim: 'f1efe8', base: '9a948a', glass: '252a2e', door: '2a211c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, sillAt: 0.22 },
      faces: { "2": 'blank' },
      base: { h: 0.3, out: 0.04 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.5, gables: [0] }
    }
  ],
  parts: [
    { t: 'front', edge: 2, shape: [[0,1],[0.66,1],[0.66,0.72],[1,0.72]], h: 3.6, thick: 0.35, out: 0.1, color: 'ebe9e2' },
    { t: 'window', edge: 2, u: 0.1, y: 0.8, w: 0.85, h: 2.1, head: 'flat' },
    { t: 'window', edge: 2, u: 0.25, y: 0.8, w: 0.85, h: 2.1, head: 'flat' },
    { t: 'window', edge: 2, u: 0.53, y: 0.8, w: 0.85, h: 2.1, head: 'flat' },
    { t: 'window', edge: 2, u: 0.83, y: 0.8, w: 0.85, h: 2.1, head: 'flat' },
    { t: 'window', edge: 2, u: 0.94, y: 0.8, w: 0.85, h: 2.1, head: 'flat' },
    { t: 'door', edge: 2, u: 0.39, w: 1.3, h: 2.7 },
    { t: 'door', edge: 2, u: 0.69, w: 1.7, h: 2.8 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f2ec',
      near: 2,
      at: [[16.6,0.3,1.6,0.07,2.6,0.5,0],[16.62,0.3,-3.2,0.07,2.7,0.55,0],[16.62,0.3,-1,0.07,2.7,0.55,0]]
    },
    { t: 'sign', at: [16.62,3.75], deg: -90, y: 5.9, h: 0.82, text: 'G', color: '1d1d1f' },
    { t: 'sign', at: [16.62,2.45], deg: -90, y: 6.3, h: 0.82, text: 'R', color: '1d1d1f' },
    { t: 'sign', at: [16.62,1.15], deg: -90, y: 6.52, h: 0.82, text: 'U', color: '1d1d1f' },
    { t: 'sign', at: [16.62,-0.15000000000000036], deg: -90, y: 6.52, h: 0.82, text: 'E', color: '1d1d1f' },
    { t: 'sign', at: [16.62,-1.4500000000000002], deg: -90, y: 6.3, h: 0.82, text: 'N', color: '1d1d1f' },
    { t: 'sign', at: [16.62,-2.75], deg: -90, y: 5.9, h: 0.82, text: 'E', color: '1d1d1f' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1d1d1f',
      at: [[16.62,7.48,1.32,0.05,0.13,0.13],[16.62,7.48,0.98,0.05,0.13,0.13]]
    },
    { t: 'sign', at: [16.62,0.45], deg: -90, y: 4.55, h: 0.5, text: 'HALL', color: '1d1d1f', w: 2 }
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
