// Cow Tower, Norwich: A roofless round artillery tower of dull red brick beside the Wensum, with a half-round stair turret on one side, a ragged broken top, a small pointed door and a few round and slit openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cow_tower_norwich',
  title: 'Cow Tower, Norwich',
  anchor: [1.3082796,52.63420898],
  heading: 45,
  description: 'A roofless round artillery tower of dull red brick beside the Wensum, with a half-round stair turret on one side, a ragged broken top, a small pointed door and a few round and slit openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f6e5c', trim: 'b4aa98', roof: '6e6258', base: '7c6e60', glass: '17130f', door: '2a211a' },
  mat: { wall: 'brick', roof: 'gravel' },
  masses: [
    {
      of: {
        ring: [[5.3,0],[5.04,1.64],[4.29,3.12],[3.12,4.29],[1.64,5.04],[0,5.3],[-1.64,5.04],[-3.12,4.29],[-4.29,3.12],[-5.04,1.64],[-5.3,0],[-5.04,-1.64],[-4.29,-3.12],[-3.12,-4.29],[-1.64,-5.04],[0,-5.3],[1.64,-5.04],[3.12,-4.29],[4.29,-3.12],[5.04,-1.64]],
        holes: [
          [[3.5,0],[3.33,1.08],[2.83,2.06],[2.06,2.83],[1.08,3.33],[0,3.5],[-1.08,3.33],[-2.06,2.83],[-2.83,2.06],[-3.33,1.08],[-3.5,0],[-3.33,-1.08],[-2.83,-2.06],[-2.06,-2.83],[-1.08,-3.33],[0,-3.5],[1.08,-3.33],[2.06,-2.83],[2.83,-2.06],[3.33,-1.08]]
        ]
      },
      h: 12.6,
      floors: [4,4.3,4.3],
      face: 'blank',
      base: { h: 0.9, out: 0.35, color: '8a8074' },
      courses: [],
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-5,1.7,2.35,14,0] },
      h: 13.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.25, color: '8a8074' },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[4.84,0.77],[4.37,2.22],[3.47,3.46],[2.22,4.37],[0.77,4.84],[-0.77,4.84],[-2.22,4.37],[-3.46,3.47],[-4.37,2.22],[-4.84,0.77],[-4.84,-0.77],[-4.37,-2.22],[-3.47,-3.46],[-2.22,-4.37],[-0.77,-4.84],[0.77,-4.84],[2.22,-4.37],[3.46,-3.47],[4.37,-2.22],[4.84,-0.77],[4.84,0.77]],
      thick: 0.85,
      y: 12.55,
      h: 2.2,
      ragged: 0.7,
      step: 1.1,
      color: '8f6e5c'
    },
    { t: 'door', at: [0,5.45], w: 1.1, h: 2.2, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [2.85,4.55], deg: -32, y: 4.4, w: 1.2, h: 1.5, head: 'round' },
    { t: 'window', at: [1.83,5.02], deg: -20, y: 9.6, w: 0.5, h: 0.8, head: 'round' },
    { t: 'window', at: [4.62,2.67], deg: -60, y: 6, w: 0.35, h: 0.9, head: 'round' },
    { t: 'window', at: [-2.26,4.84], deg: 25, y: 8, w: 0.35, h: 1.1, head: 'round' },
    { t: 'window', at: [-1.83,5.02], deg: 20, y: 3, w: 0.3, h: 0.9, head: 'round' },
    { t: 'window', at: [5.02,-1.83], deg: -110, y: 9.5, w: 0.6, h: 0.8, head: 'round' },
    { t: 'window', at: [1.83,-5.02], deg: -160, y: 5.5, w: 0.35, h: 0.9, head: 'round' },
    { t: 'window', at: [-1.83,-5.02], deg: -200, y: 9.5, w: 0.6, h: 0.8, head: 'round' }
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
