// Lapworth Museum of Geology: The Lapworth Museum in the Aston Webb building of the University of Birmingham: red brick with cream stone bands, a pedimented gable end with a great round-headed window over three arched openings, and a balustraded wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lapworth_museum_of_geology',
  title: 'Lapworth Museum of Geology',
  anchor: [-1.93227658,52.44927379],
  heading: 56.31,
  description: 'The Lapworth Museum in the Aston Webb building of the University of Birmingham: red brick with cream stone bands, a pedimented gable end with a great round-headed window over three arched openings, and a balustraded wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[17,6.75],[17,-7.02],[-17.78,-7.02],[-17.87,6.91]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'a5533c', trim: 'd8c9a8', roof: '6a6e74', base: 'b3a58c', glass: '353f49', door: '4a3226' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [5.4,6.2],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.3,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8c9a8',
        rows: {
          "0": { style: 'arched', head: 'round', bay: 4.4, w: 2.9, h: 0.78, sillAt: 0.12, surround: 'arch', trim: 'd8c9a8' }
        }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-11.4,0,13,13.4,0] },
      y: 11.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', dir: 0, pitch: 30, over: 0.3, verge: 'coped' }
    },
    { of: { rect: [6,0,21.8,9,0] }, y: 11.6, h: 0.4, face: 'blank', roof: { type: 'hip', pitch: 32 } }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 3, w: 6.8, y: 0.2, h: 4.6, head: 'round' },
    { t: 'bands', mass: 0, ys: [3.6,8.2,9.6], h: 0.35, out: 0.08, color: 'd8c9a8' },
    { t: 'box', at: [-18,0,-6.696000000000001], size: [0.7,14,1.3], color: 'a5533c', deg: 0 },
    { t: 'box', at: [-18,0,6.696000000000001], size: [0.7,14,1.3], color: 'a5533c', deg: 0 },
    { t: 'box', at: [-18,14,-6.7], size: [1,0.5,1.6], color: 'd8c9a8', deg: 0 },
    { t: 'box', at: [-18,14,6.7], size: [1,0.5,1.6], color: 'd8c9a8', deg: 0 },
    { t: 'balustrade', mass: 0, edges: [3], y: 11.6, kind: 'stone' },
    { t: 'window', mass: 0, edge: 1, u: 0.82, w: 5.4, y: 1.2, h: 8.4, head: 'round' }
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
