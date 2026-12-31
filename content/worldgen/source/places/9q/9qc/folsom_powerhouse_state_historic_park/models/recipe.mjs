// The Powerhouse That Beat Niagara Falls: The Folsom Powerhouse: a tall brick generator hall with a low metal gable roof, brick panels between piers, high arched windows, a white arched door and a round vent in the gable end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'folsom_powerhouse_state_historic_park',
  title: 'The Powerhouse That Beat Niagara Falls',
  anchor: [-121.17698292,38.67958133],
  heading: -35,
  description: 'The Folsom Powerhouse: a tall brick generator hall with a low metal gable roof, brick panels between piers, high arched windows, a white arched door and a round vent in the gable end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a6e58', trim: 'a87d64', roof: '6e6a66', base: '7d6a5c', glass: '36434a', door: 'e6e3da' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.25,0,29.6,20,0] },
      h: 13.6,
      face: 'blank',
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, over: 0.7, gableColor: '9a6e58', verge: 'board' }
    },
    {
      of: { rect: [-9,-12.6,11,5.2,0] },
      h: 6.5,
      y: 0,
      slot: 'wall2',
      color: '9da3a3',
      face: 'blank',
      roof: { type: 'shed', down: -90, pitch: 14, color: '8b9092' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-15.05,0,10.05,0.65,13.5,0.3],[-10.82,0,10.05,0.65,13.5,0.3],[-6.59,0,10.05,0.65,13.5,0.3],[-2.3599999999999994,0,10.05,0.65,13.5,0.3],[1.870000000000001,0,10.05,0.65,13.5,0.3],[6.100000000000001,0,10.05,0.65,13.5,0.3],[10.330000000000002,0,10.05,0.65,13.5,0.3],[14.560000000000002,0,10.05,0.65,13.5,0.3]],
      color: 'a87d64'
    },
    {
      t: 'boxes',
      at: [[-15.05,0,-10.05,0.65,13.5,0.3],[-10.82,0,-10.05,0.65,13.5,0.3],[-6.59,0,-10.05,0.65,13.5,0.3],[-2.3599999999999994,0,-10.05,0.65,13.5,0.3],[1.870000000000001,0,-10.05,0.65,13.5,0.3],[6.100000000000001,0,-10.05,0.65,13.5,0.3],[10.330000000000002,0,-10.05,0.65,13.5,0.3],[14.560000000000002,0,-10.05,0.65,13.5,0.3]],
      color: 'a87d64'
    },
    {
      t: 'boxes',
      at: [[-15.1,0,-9.7,0.3,13.5,0.65],[-15.1,0,-3.3,0.3,13.5,0.65],[-15.1,0,3.3,0.3,13.5,0.65],[-15.1,0,9.7,0.3,13.5,0.65]],
      color: 'a87d64'
    },
    {
      t: 'boxes',
      at: [[14.6,0,-9.7,0.3,13.5,0.65],[14.6,0,-3.3,0.3,13.5,0.65],[14.6,0,3.3,0.3,13.5,0.65],[14.6,0,9.7,0.3,13.5,0.65]],
      color: 'a87d64'
    },
    { t: 'bands', ys: [6.3,8,13.1], h: 0.36, out: 0.2, color: 'a87d64' },
    { t: 'window', edge: 0, u: 0.07, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.21, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.36, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.5, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.64, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.79, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 0, u: 0.93, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.07, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.21, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.36, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.5, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.64, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.79, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 2, u: 0.93, y: 8.6, w: 1.7, h: 3.9, head: 'round', lights: [3,5], color: 'b98f76' },
    { t: 'window', edge: 3, u: 0.2, y: 8.4, w: 1.9, h: 3.8, head: 'round', lights: [3,5] },
    { t: 'window', edge: 3, u: 0.5, y: 8.4, w: 1.9, h: 3.8, head: 'round', lights: [3,5] },
    { t: 'window', edge: 3, u: 0.79, y: 9.4, w: 3.6, h: 2.7, head: 'flat', lights: [4,3] },
    { t: 'rose', edge: 3, u: 0.79, y: 7, r: 0.75 },
    { t: 'door', edge: 3, u: 0.66, w: 3.6, h: 5.2, head: 'round', color: 'e6e3da', surround: 'arch' },
    { t: 'door', edge: 3, u: 0.88, w: 1.1, h: 2.6, color: 'd8d5cc' },
    {
      t: 'rods',
      lines: [
        [[-15.4,2.8,5.499999999999999],[-15.4,7.6,5.499999999999999],0.06],
        [[-15.4,2.8,6.3999999999999995],[-15.4,7.6,6.3999999999999995],0.06],
        [[-15.4,3,5.5],[-15.4,3,6.4],0.035],
        [[-15.4,3.5,5.5],[-15.4,3.5,6.4],0.035],
        [[-15.4,4,5.5],[-15.4,4,6.4],0.035],
        [[-15.4,4.5,5.5],[-15.4,4.5,6.4],0.035],
        [[-15.4,5,5.5],[-15.4,5,6.4],0.035],
        [[-15.4,5.5,5.5],[-15.4,5.5,6.4],0.035],
        [[-15.4,6,5.5],[-15.4,6,6.4],0.035],
        [[-15.4,6.5,5.5],[-15.4,6.5,6.4],0.035],
        [[-15.4,7,5.5],[-15.4,7,6.4],0.035],
        [[-15.4,7.5,5.5],[-15.4,7.5,6.4],0.035]
      ],
      color: '4a3a30',
      slot: 'paint'
    }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
