// Bonanzaville, USA: The main museum hall of Bonanzaville pioneer village in West Fargo: a low brown brick front with a dark parapet and behind it a taller blue-grey metal hall carrying the large Bonanzaville sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bonanzaville_usa',
  title: 'Bonanzaville, USA',
  anchor: [-96.92841539,46.87623026],
  heading: 0,
  description: 'The main museum hall of Bonanzaville pioneer village in West Fargo: a low brown brick front with a dark parapet and behind it a taller blue-grey metal hall carrying the large Bonanzaville sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-20.11,18.49],[0.1,18.49],[0.1,-8.65],[1.32,-8.65],[1.32,18.49],[19.69,18.49],[19.69,-18.86],[-20.11,-18.86]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '8a6248', trim: '3a332e', roof: '6a6c6e', base: '5a4438', glass: '39444c', door: '3a2e28', wall2: '7f8e9a' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 1.5, h: 0.4 },
      cornice: 'band',
      corniceColor: '3a332e',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [1,-2,36,26,0] },
      y: 0.02,
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      corniceColor: '3a332e',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-17,10,6,8,0] },
      y: 0.02,
      h: 10.6,
      floors: 2,
      face: { style: 'modern', bay: 3, w: 1, h: 0.45 },
      cornice: 'band',
      corniceColor: '3a332e',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [3,6,11.1], size: [21,3.4,0.16], color: 'ecebe4' },
    {
      t: 'rods',
      color: '1f4a32',
      lines: [
        [[-6.4,6.8,11.3],[-6.4,8.7,11.3],0.1],
        [[-6.4,8.7,11.3],[-5.448,8.415,11.3],0.1],
        [[-5.448,8.415,11.3],[-6.4,7.788,11.3],0.1],
        [[-6.4,7.788,11.3],[-5.28,7.2749999999999995,11.3],0.1],
        [[-5.28,7.2749999999999995,11.3],[-6.4,6.8,11.3],0.1],
        [[-4.8096000000000005,6.8,11.3],[-4.8096000000000005,8.7,11.3],0.1],
        [[-4.8096000000000005,8.7,11.3],[-3.6896000000000004,8.7,11.3],0.1],
        [[-3.6896000000000004,8.7,11.3],[-3.6896000000000004,6.8,11.3],0.1],
        [[-3.6896000000000004,6.8,11.3],[-4.8096000000000005,6.8,11.3],0.1],
        [[-3.2192000000000007,6.8,11.3],[-3.2192000000000007,8.7,11.3],0.1],
        [[-3.2192000000000007,8.7,11.3],[-2.0992000000000006,6.8,11.3],0.1],
        [[-2.0992000000000006,6.8,11.3],[-2.0992000000000006,8.7,11.3],0.1],
        [[-1.6288000000000007,6.8,11.3],[-1.0688000000000006,8.7,11.3],0.1],
        [[-1.0688000000000006,8.7,11.3],[-0.5088000000000006,6.8,11.3],0.1],
        [[-1.3824000000000007,7.56,11.3],[-0.7552000000000005,7.56,11.3],0.1],
        [[-0.038400000000000656,6.8,11.3],[-0.038400000000000656,8.7,11.3],0.1],
        [[-0.038400000000000656,8.7,11.3],[1.0815999999999995,6.8,11.3],0.1],
        [[1.0815999999999995,6.8,11.3],[1.0815999999999995,8.7,11.3],0.1],
        [[1.5519999999999994,8.7,11.3],[2.6719999999999997,8.7,11.3],0.1],
        [[2.6719999999999997,8.7,11.3],[1.5519999999999994,6.8,11.3],0.1],
        [[1.5519999999999994,6.8,11.3],[2.6719999999999997,6.8,11.3],0.1],
        [[3.1423999999999994,6.8,11.3],[3.7023999999999995,8.7,11.3],0.1],
        [[3.7023999999999995,8.7,11.3],[4.2623999999999995,6.8,11.3],0.1],
        [[3.3887999999999994,7.56,11.3],[4.016,7.56,11.3],0.1],
        [[4.732799999999999,8.7,11.3],[5.2928,6.8,11.3],0.1],
        [[5.2928,6.8,11.3],[5.852799999999999,8.7,11.3],0.1],
        [[6.883199999999999,6.8,11.3],[6.883199999999999,8.7,11.3],0.1],
        [[6.547199999999999,8.7,11.3],[7.219199999999999,8.7,11.3],0.1],
        [[6.547199999999999,6.8,11.3],[7.219199999999999,6.8,11.3],0.1],
        [[7.913599999999999,8.7,11.3],[7.913599999999999,6.8,11.3],0.1],
        [[7.913599999999999,6.8,11.3],[9.0336,6.8,11.3],0.1],
        [[9.504,8.7,11.3],[9.504,6.8,11.3],0.1],
        [[9.504,6.8,11.3],[10.623999999999999,6.8,11.3],0.1],
        [[12.214400000000001,8.7,11.3],[11.0944,8.7,11.3],0.1],
        [[11.0944,8.7,11.3],[11.0944,6.8,11.3],0.1],
        [[11.0944,6.8,11.3],[12.214400000000001,6.8,11.3],0.1],
        [[11.0944,7.75,11.3],[11.878400000000001,7.75,11.3],0.1]
      ]
    },
    { t: 'door', mass: 0, edge: 4, w: 3, h: 3 }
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
