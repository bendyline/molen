// Vileišis Palace: Vileišis Palace in Vilnius: a cream neo-baroque villa of three storeys over a basement, with pedimented and arched windows, gilded ornament, two curved silver grey domed roofs over the front corners, a curved gable on the side and an arched door under a balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vileisis_palace',
  title: 'Vileišis Palace',
  anchor: [25.30531454,54.69513588],
  heading: 45,
  description: 'Vileišis Palace in Vilnius: a cream neo-baroque villa of three storeys over a basement, with pedimented and arched windows, gilded ornament, two curved silver grey domed roofs over the front corners, a curved gable on the side and an arched door under a balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.33,-7.63],[-9.96,-1.41],[-13.38,-1.16],[-13.14,3.48],[-10.08,3.35],[-9.72,9.33],[11.63,8.24],[11.27,1.77],[13.96,1.53],[13.71,-2.62],[11.14,-2.5],[10.66,-8.85]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'ded3b4', trim: 'efe8d6', roof: '858d92', base: 'a39a84', glass: '39424a', door: '55301f' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [3.2,4.4,3.8],
      face: {
        bay: 4.2,
        w: 1.35,
        h: 0.62,
        lights: [2,3],
        surround: 'pediment',
        trim: 'efe8d6',
        frame: '5a4434',
        glass: '39424a',
        rows: {
          "0": { surround: 'flat', head: 'segment', h: 0.6 },
          "1": { head: 'round', surround: 'arch' },
          "2": { surround: 'hood' }
        }
      },
      base: { h: 1.6 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'efe8d6',
      dentils: true,
      roof: { type: 'mansard', lower: 1, lowerRise: 2.4, upper: 18, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [7.3,-5.1],
      n: 4,
      deg: 45,
      color: '8e99a0',
      layers: [[14.6,3.9],[16,3.7],[17.3,3],[18.3,1.7],[18.7,0.8]]
    },
    { t: 'turned', near: 1, at: [7.3,-5.1], n: 8, color: 'efe8d6', layers: [[18.6,0.8],[19.4,0.8]] },
    { t: 'turned', at: [7.3,-5.1], n: 8, color: '8e99a0', layers: [[19.4,0.95],[19.9,0.7],[20.3,0.15],[21.2,0.05]] },
    {
      t: 'turned',
      at: [7.6,4.8],
      n: 4,
      deg: 45,
      color: '8e99a0',
      layers: [[14.6,3.9],[16,3.7],[17.3,3],[18.3,1.7],[18.7,0.8]]
    },
    { t: 'turned', near: 1, at: [7.6,4.8], n: 8, color: 'efe8d6', layers: [[18.6,0.8],[19.4,0.8]] },
    { t: 'turned', at: [7.6,4.8], n: 8, color: '8e99a0', layers: [[19.4,0.95],[19.9,0.7],[20.3,0.15],[21.2,0.05]] },
    { t: 'box', at: [11.45,4.8,-8.4], size: [0.35,8.4,0.6], color: 'efe8d6', deg: 0, near: 1 },
    { t: 'box', at: [11.53,12.6,-8.4], size: [0.4,0.7,0.85], color: 'b8954e', deg: 0, near: 1 },
    { t: 'box', at: [11.45,4.8,-3.1], size: [0.35,8.4,0.6], color: 'efe8d6', deg: 0, near: 1 },
    { t: 'box', at: [11.53,12.6,-3.1], size: [0.4,0.7,0.85], color: 'b8954e', deg: 0, near: 1 },
    { t: 'box', at: [11.75,4.8,2.1], size: [0.35,8.4,0.6], color: 'efe8d6', deg: 0, near: 1 },
    { t: 'box', at: [11.83,12.6,2.1], size: [0.4,0.7,0.85], color: 'b8954e', deg: 0, near: 1 },
    { t: 'box', at: [11.95,4.8,7.8], size: [0.35,8.4,0.6], color: 'efe8d6', deg: 0, near: 1 },
    { t: 'box', at: [12.03,12.6,7.8], size: [0.4,0.7,0.85], color: 'b8954e', deg: 0, near: 1 },
    { t: 'door', mass: 0, edge: 8, w: 2, h: 3.4, y: 1.6, head: 'round', surround: 'arch', color: '55301f' },
    { t: 'balcony', mass: 0, edge: 8, w: 4, depth: 1.1, y: 5.9 },
    { t: 'balcony', mass: 0, edge: 8, w: 4, depth: 0.8, y: 10 },
    { t: 'box', at: [15,0,-0.55], size: [2.2,0.55,5.4], color: 'cfc8b6', deg: 0 },
    { t: 'box', at: [14.7,0.55,-0.55], size: [1.5,0.55,4.4], color: 'cfc8b6', deg: 0 },
    { t: 'box', at: [14.4,1.1,-0.55], size: [0.8,0.55,3.4], color: 'cfc8b6', deg: 0 },
    {
      t: 'front',
      mass: 0,
      edge: 11,
      shape: 'baroque',
      w: 8,
      h: 6.2,
      thick: 0.6,
      finial: 'ball',
      holes: [{"x":0,"y":2.2,"w":1.4,"h":1.6,"head":"round"}]
    },
    { t: 'front', mass: 0, edge: 8, shape: 'arch', w: 5.6, h: 3.4, thick: 0.5 },
    { t: 'dormers', mass: 0, edges: [5,11], n: 4, w: 1.1, h: 1.3, roof: 'round', near: 1 },
    { t: 'chimneys', at: [[-5,-4,19,1.4,0.8],[-5,4,19,1.4,0.8],[1,-4.5,19,1.4,0.8],[1,4.5,19,1.4,0.8]], color: 'ded3b4' }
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
