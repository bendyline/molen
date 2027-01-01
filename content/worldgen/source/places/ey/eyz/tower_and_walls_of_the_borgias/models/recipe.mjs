// Tower and walls of the Borgias: The Borgia tower at Canals near Valencia: a tall square tower of tan masonry with a paler upper panel, three small square windows under merlons, an arched door above a battered rubble foot, and broken stretches of the old wall round it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tower_and_walls_of_the_borgias',
  title: 'Tower and walls of the Borgias',
  anchor: [-0.5892895,38.9562175],
  heading: -15.255,
  description: 'The Borgia tower at Canals near Valencia: a tall square tower of tan masonry with a paler upper panel, three small square windows under merlons, an arched door above a battered rubble foot, and broken stretches of the old wall round it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b69a72', base: '8f7a5c', trim: 'c3ab82', glass: '241d16', door: '3a2a1c', roof: '8e7658' },
  mat: { wall: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [1.8,-0.2,7.2,6.2,0] },
      h: 23,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8e7658' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [1.8,-0.2,10.2,7.800000000000001] },
      y: -0.4,
      h: 3.9,
      inset: 0.75,
      slot: 'base',
      color: '8f7a5c'
    },
    {
      t: 'wall',
      path: [[-1.55,-3.0500000000000003],[5.15,-3.0500000000000003],[5.15,2.65],[-1.55,2.65]],
      closed: true,
      thick: 0.5,
      y: 23,
      h: 0.75,
      color: 'b69a72'
    },
    {
      t: 'boxes',
      at: [[-1.16,23.72,-3.05,0.78,0.85,0.5,0],[-0.08,23.72,-3.05,0.78,0.85,0.5,0],[1,23.72,-3.05,0.78,0.85,0.5,0],[2.08,23.72,-3.05,0.78,0.85,0.5,0],[3.16,23.72,-3.05,0.78,0.85,0.5,0],[4.24,23.72,-3.05,0.78,0.85,0.5,0],[5.15,23.72,-2.66,0.78,0.85,0.5,-90],[5.15,23.72,-1.58,0.78,0.85,0.5,-90],[5.15,23.72,-0.5,0.78,0.85,0.5,-90],[5.15,23.72,0.58,0.78,0.85,0.5,-90],[5.15,23.72,1.66,0.78,0.85,0.5,-90],[4.76,23.72,2.65,0.78,0.85,0.5,-180],[3.68,23.72,2.65,0.78,0.85,0.5,-180],[2.6,23.72,2.65,0.78,0.85,0.5,-180],[1.52,23.72,2.65,0.78,0.85,0.5,-180],[0.44,23.72,2.65,0.78,0.85,0.5,-180],[-0.64,23.72,2.65,0.78,0.85,0.5,-180],[-1.55,23.72,2.26,0.78,0.85,0.5,90],[-1.55,23.72,1.18,0.78,0.85,0.5,90],[-1.55,23.72,0.1,0.78,0.85,0.5,90],[-1.55,23.72,-0.98,0.78,0.85,0.5,90],[-1.55,23.72,-2.06,0.78,0.85,0.5,90]],
      color: 'b69a72',
      near: 1
    },
    { t: 'box', at: [1.8,22.9,-0.2], size: [7.5,0.3,6.5], color: 'c3ab82', deg: 0 },
    { t: 'box', at: [1.8,14.4,2.9299999999999997], size: [5.2,7.9,0.08], color: 'cbb794', deg: 0 },
    { t: 'box', at: [1.8,17.1,2.975], size: [5.15,0.07,0.04], color: 'b7a27f', deg: 0, near: 2 },
    { t: 'box', at: [1.8,18.6,2.975], size: [5.15,0.07,0.04], color: 'b7a27f', deg: 0, near: 2 },
    { t: 'box', at: [1.8,20,2.975], size: [5.15,0.07,0.04], color: 'b7a27f', deg: 0, near: 2 },
    { t: 'window', at: [0.3500000000000001,3.04], deg: 0, y: 20.7, w: 0.6, h: 0.85 },
    { t: 'window', at: [1.8,3.04], deg: 0, y: 20.7, w: 0.6, h: 0.85 },
    { t: 'window', at: [3.25,3.04], deg: 0, y: 20.7, w: 0.6, h: 0.85 },
    { t: 'box', at: [2,15.8,3], size: [0.18,0.75,0.06], color: '2a221a', deg: 0 },
    { t: 'box', at: [2.1,10.4,3], size: [0.18,0.75,0.06], color: '2a221a', deg: 0 },
    { t: 'door', at: [1.5,2.98], deg: 0, y: 3.55, w: 1.25, h: 2.5, head: 'round', surround: 'arch' },
    { t: 'wall', path: [[-9.4,3],[-5.4,2.9]], thick: 0.9, ragged: 0.25, h: [6.5,4.5], color: '9d8563', step: 1.1 },
    { t: 'wall', path: [[5.4,-2.2],[9.3,-2.5]], thick: 0.9, ragged: 0.35, h: [7.5,5.5], color: '9d8563', step: 1 },
    {
      t: 'wall',
      path: [[-9.2,2.6],[-9.3,-2.2],[-3,-2.4]],
      thick: 0.8,
      ragged: 0.3,
      h: [5,3.5,4.5],
      color: '96805f',
      step: 1.2
    },
    { t: 'wall', path: [[-4.8,4.7],[8.8,4.5]], thick: 0.55, ragged: 0.3, h: 0.95, color: '8f7a5c', step: 0.9 },
    { t: 'wall', path: [[9,2],[9.1,3.4]], thick: 1, ragged: 0.15, h: [7,6.4], color: '9d8563', step: 0.8 }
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
