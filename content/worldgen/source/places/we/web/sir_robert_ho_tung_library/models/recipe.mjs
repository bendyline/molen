// Sir Robert Ho Tung Library: A yellow Macau mansion with tiers of round arches framed by white pilasters and dark green shutters, behind a yellow arcaded garden wall with a balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sir_robert_ho_tung_library',
  title: 'Sir Robert Ho Tung Library',
  anchor: [113.53760703,22.19242095],
  heading: -26.565,
  description: 'A yellow Macau mansion with tiers of round arches framed by white pilasters and dark green shutters, behind a yellow arcaded garden wall with a balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.14,-9.71],[-25.04,-4.28],[-16.64,9.2],[-12.8,6.48],[-11.81,8.22],[-3.28,2.89],[-3.4,11.79],[6.73,10.06],[8.09,20.94],[22.81,18.72],[18.6,-10.59],[24.91,-12.69],[22.69,-20.6],[-6.74,-9.34],[-15.03,-21.22],[-20.96,-17.38]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcae52', trim: 'eee9da', roof: '8a6a58', base: '7d766a', glass: '254038', door: '3a2c22' },
  mat: { wall: 'stucco', roof: 'tile_flat', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.6,4.5,4.1],
      face: { style: 'arched', bay: 3.6, w: 2.4, h: 0.76, surround: 'arch', frame: '2f5a48', trim: 'eee9da' },
      pilasters: { bay: 3.6, w: 0.42, d: 0.2, color: 'eee9da' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 8, w: 1.8, h: 3.4, head: 'round' },
    { t: 'front', mass: 0, edge: 8, shape: 'stepped', w: 7, h: 2.2, thick: 0.4 },
    { t: 'gate', at: [-1.5999999999999996,25], w: 3.8, h: 5, thick: 0.6, arches: [{"w":2.7,"h":4}], color: 'dcae52' },
    { t: 'gate', at: [2.2,25], w: 3.8, h: 5, thick: 0.6, arches: [{"w":2.7,"h":4}], color: 'dcae52' },
    { t: 'gate', at: [6,25], w: 3.8, h: 5, thick: 0.6, arches: [{"w":2.7,"h":4}], color: 'dcae52' },
    { t: 'gate', at: [9.8,25], w: 3.8, h: 5, thick: 0.6, arches: [{"w":2.7,"h":4}], color: 'dcae52' },
    { t: 'gate', at: [13.6,25], w: 3.8, h: 5, thick: 0.6, arches: [{"w":2.7,"h":4}], color: 'dcae52' },
    { t: 'bands', mass: 0, ys: [4.6], h: 0.1, out: 0.05, edges: [], color: 'eee9da' },
    { t: 'box', at: [6,5,25], size: [19.2,0.3,0.9], color: 'eee9da' },
    {
      t: 'rods',
      color: '3f6a66',
      lines: [
        [[-3.2,5.15,25],[-3.2,6.1,25],0.1],
        [[-2.68,5.15,25],[-2.68,6.1,25],0.1],
        [[-2.16,5.15,25],[-2.16,6.1,25],0.1],
        [[-1.6400000000000001,5.15,25],[-1.6400000000000001,6.1,25],0.1],
        [[-1.12,5.15,25],[-1.12,6.1,25],0.1],
        [[-0.6000000000000001,5.15,25],[-0.6000000000000001,6.1,25],0.1],
        [[-0.08000000000000007,5.15,25],[-0.08000000000000007,6.1,25],0.1],
        [[0.43999999999999995,5.15,25],[0.43999999999999995,6.1,25],0.1],
        [[0.96,5.15,25],[0.96,6.1,25],0.1],
        [[1.4799999999999995,5.15,25],[1.4799999999999995,6.1,25],0.1],
        [[2,5.15,25],[2,6.1,25],0.1],
        [[2.5200000000000005,5.15,25],[2.5200000000000005,6.1,25],0.1],
        [[3.04,5.15,25],[3.04,6.1,25],0.1],
        [[3.5599999999999996,5.15,25],[3.5599999999999996,6.1,25],0.1],
        [[4.08,5.15,25],[4.08,6.1,25],0.1],
        [[4.6000000000000005,5.15,25],[4.6000000000000005,6.1,25],0.1],
        [[5.12,5.15,25],[5.12,6.1,25],0.1],
        [[5.64,5.15,25],[5.64,6.1,25],0.1],
        [[6.159999999999999,5.15,25],[6.159999999999999,6.1,25],0.1],
        [[6.680000000000001,5.15,25],[6.680000000000001,6.1,25],0.1],
        [[7.2,5.15,25],[7.2,6.1,25],0.1],
        [[7.72,5.15,25],[7.72,6.1,25],0.1],
        [[8.240000000000002,5.15,25],[8.240000000000002,6.1,25],0.1],
        [[8.760000000000002,5.15,25],[8.760000000000002,6.1,25],0.1],
        [[9.280000000000001,5.15,25],[9.280000000000001,6.1,25],0.1],
        [[9.8,5.15,25],[9.8,6.1,25],0.1],
        [[10.32,5.15,25],[10.32,6.1,25],0.1],
        [[10.84,5.15,25],[10.84,6.1,25],0.1],
        [[11.36,5.15,25],[11.36,6.1,25],0.1],
        [[11.879999999999999,5.15,25],[11.879999999999999,6.1,25],0.1],
        [[12.400000000000002,5.15,25],[12.400000000000002,6.1,25],0.1],
        [[12.920000000000002,5.15,25],[12.920000000000002,6.1,25],0.1],
        [[13.440000000000001,5.15,25],[13.440000000000001,6.1,25],0.1],
        [[13.96,5.15,25],[13.96,6.1,25],0.1],
        [[14.48,5.15,25],[14.48,6.1,25],0.1],
        [[15,5.15,25],[15,6.1,25],0.1]
      ]
    },
    { t: 'box', at: [6,6.1,25], size: [19.2,0.2,0.6], color: 'eee9da' }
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
