// Cerralbo Museum: The palace of the Marquis of Cerralbo in Madrid: salmon brick with pale stone surrounds and quoins, tall windows with balconies, a stone balustrade, and a chamfered corner tower and a second tower with steep slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cerralbo_museum',
  title: 'Cerralbo Museum',
  anchor: [-3.71443137,40.42373677],
  heading: -64.983,
  description: 'The palace of the Marquis of Cerralbo in Madrid: salmon brick with pale stone surrounds and quoins, tall windows with balconies, a stone balustrade, and a chamfered corner tower and a second tower with steep slate roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[14.84,-16.61],[-18.53,-16.08],[-22.35,-14.06],[-31.12,2.08],[-5.86,15.88],[1.83,1.75],[28.6,16.1],[30.94,11.99],[15,3.63]],
      holes: [[[-5.27,1.05],[-14.78,-4.29],[-18.62,2.52],[-9.11,7.86]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'ae6e58', trim: 'ddd5c3', roof: '50545c', base: 'a8a196', glass: '2b343d', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_granite', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: [4.6,5,4.6],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.35,
        h: 0.7,
        sillAt: 0.1,
        lights: [2,3],
        surround: 'pediment',
        frame: '5a4a3e',
        trim: 'ddd5c3',
        rows: { "0": { style: 'arched', w: 1.3, h: 0.66, head: 'round', surround: 'arch' } }
      },
      courtFace: { style: 'georgian' },
      base: { h: 1.2, out: 0.12 },
      quoins: 'ddd5c3',
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.4,
      corniceColor: 'ddd5c3',
      dentils: true,
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { ring: [[-19.6,-17.4],[-22.6,-15.2],[-23.2,-13.2],[-19.4,-8.8],[-13.6,-9.2],[-13.4,-16.6]] },
      y: 0.02,
      h: 19.4,
      floors: [4.6,5,4.6,5.2],
      face: { style: 'georgian', n: 1, w: 1.3, h: 0.66, lights: [2,3], surround: 'pediment', frame: '5a4a3e', edge: 0.4 },
      base: { h: 1.2, out: 0.12 },
      quoins: 'ddd5c3',
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.3,
      corniceColor: 'ddd5c3',
      roof: { type: 'hip', pitch: 56, over: 0.35, top: 24.4 }
    },
    {
      of: { rect: [11.6,-12.9,6.6,7.6,0] },
      y: 0.02,
      h: 17.8,
      floors: [4.6,5,4.6,3.6],
      face: { style: 'georgian', n: 2, w: 1.1, h: 0.66, surround: 'lintel', frame: '5a4a3e' },
      base: { h: 1.2, out: 0.12 },
      quoins: 'ddd5c3',
      courses: [1,2,3],
      cornice: 'classical',
      corniceColor: 'ddd5c3',
      roof: { type: 'hip', pitch: 56, over: 0.35 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edge: 0, y: 14.2, h: 1.1, color: 'ddd5c3' },
    { t: 'balustrade', mass: 0, edge: 2, y: 14.2, h: 1.1, color: 'ddd5c3' },
    { t: 'balcony', edge: 0, u: 0.5, w: 9, depth: 0.7, y: 4.7, rail: 'iron', color: 'cfc6b4' },
    { t: 'balcony', edge: 2, u: 0.5, w: 11, depth: 0.7, y: 4.7, rail: 'iron', color: 'cfc6b4' },
    { t: 'bands', mass: 0, edges: [0,1,2], ys: [0.9,1.9,2.9,3.8], h: 0.12, out: 0.05, color: 'c4bcab' },
    { t: 'door', edge: 2, u: 0.66, w: 2.4, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'finial', at: [-18.3,-13], y: 24.4, h: 1.8, kind: 'spire' },
    { t: 'finial', at: [11.6,-12.9], y: 22.6, h: 1.6, kind: 'spire' }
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
