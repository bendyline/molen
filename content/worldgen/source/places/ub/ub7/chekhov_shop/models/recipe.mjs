// Chekhov Shop: The Chekhov family shop in Taganrog: a two-storey brick house painted red with white-framed windows, a rounded street corner with green doors under a black and gold shop board, green window grilles at ground level and a low hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chekhov_shop',
  title: 'Chekhov Shop',
  anchor: [38.91807274,47.21599102],
  heading: 30.964,
  description: 'The Chekhov family shop in Taganrog: a two-storey brick house painted red with white-framed windows, a rounded street corner with green doors under a black and gold shop board, green window grilles at ground level and a low hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'ab4a3a', trim: 'b5513f', roof: '6c6f70', base: '8f877a', glass: '35424a', door: '2f7a4c' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'brick' },
  masses: [
    {
      of: { ring: [[5.6,6.1],[7.3,5.6],[8.7,4.2],[9.1,2.4],[8.5,-6.6],[-8.8,-5.9],[-8.2,6.5]] },
      h: 7.4,
      floors: [3.2,4.2],
      face: {
        style: 'georgian',
        bay: 2.5,
        w: 1.1,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,3],
        surround: 'hood',
        trim: 'b5513f',
        frame: 'f2efe8',
        edge: 0.5,
        rows: { "0": { h: 0.46, sillAt: 0.28, frame: '2f7a4c', lights: [3,3] } }
      },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.7, h: 2.7, color: '2f7a4c', steps: 3 },
    { t: 'box', at: [7.34,0.5,5.76], size: [0.42,2.3,0.14], deg: -45, color: '242320' },
    { t: 'box', at: [8.86,0.5,4.24], size: [0.42,2.3,0.14], deg: -45, color: '242320' },
    { t: 'box', at: [8.13,3.35,5.03], size: [2.5,1.15,0.18], deg: -45, color: 'b7933f' },
    { t: 'box', at: [8.17,3.43,5.07], size: [2.3,0.99,0.2], deg: -45, color: '1d1c1a' },
    { t: 'chimneys', at: [[-5,-1,11.2,0.8,0.8],[2,-1,11.2,0.8,0.8]], color: 'a04436' }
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
