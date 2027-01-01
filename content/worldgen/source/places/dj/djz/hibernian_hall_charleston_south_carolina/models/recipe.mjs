// Hibernian Hall (Charleston, South Carolina): Hibernian Hall in Charleston: a white Greek temple front of six giant Ionic columns under a pediment with a round window, an iron fence with a gilded harp gate, and a long plain side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hibernian_hall_charleston_south_carolina',
  title: 'Hibernian Hall (Charleston, South Carolina)',
  anchor: [-79.93154832,32.7774568],
  heading: -7.125,
  description: 'Hibernian Hall in Charleston: a white Greek temple front of six giant Ionic columns under a pediment with a round window, an iron fence with a gilded harp gate, and a long plain side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e2e0d8', trim: 'edebe4', base: 'aaa69c', roof: '77726a', glass: '2c3438', door: '5a3a26' },
  mat: { wall: 'stucco', trim: 'plaster_lime', base: 'stone_granite', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-23.4,10.6],[19.4,10.6],[19.4,-9.6],[-23.4,-9.6]] },
      h: 13.4,
      floors: [2.2,6,5.2],
      face: { bay: 4.6, w: 1.5, h: 0.62, lights: [3,4], surround: 'flat', rows: { "0": { h: 0.45 } } },
      faces: { "1": 'blank' },
      base: { h: 1.6, out: 0.15 },
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'gable', pitch: 19, dir: 0, over: 0.5, gableColor: 'e2e0d8' }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 1, w: 20.2, depth: 4.4, y: 1.6, h: 11.8, n: 6, r: 0.68, order: 'ionic', ped: 3.6 },
    { t: 'window', mass: 0, edge: 1, y: 14.7, w: 1.4, h: 1.4, head: 'round' },
    { t: 'door', mass: 0, edge: 1, w: 2.4, h: 4.6, y: 1.6, surround: 'flat', color: '6a4428' },
    { t: 'boxes', slot: 'trim', color: '33533a', near: 1, at: [[19.52,8,0.5,0.1,2,1.3,0]] },
    { t: 'steps', mass: 0, edge: 1, n: 9, w: 8, h: 1.6, out: 6.6 },
    {
      t: 'rods',
      color: '1c1c1e',
      near: 1,
      lines: [
        [[26.6,0,-9.3],[26.6,2.1,-9.3],0.05],
        [[26.6,0,-8.7],[26.6,2.1,-8.7],0.05],
        [[26.6,0,-8.1],[26.6,2.1,-8.1],0.05],
        [[26.6,0,-7.5],[26.6,2.1,-7.5],0.05],
        [[26.6,0,-6.9],[26.6,2.1,-6.9],0.05],
        [[26.6,0,-6.3],[26.6,2.1,-6.3],0.05],
        [[26.6,0,-5.7],[26.6,2.1,-5.7],0.05],
        [[26.6,0,-5.1],[26.6,2.1,-5.1],0.05],
        [[26.6,0,-4.5],[26.6,2.1,-4.5],0.05],
        [[26.6,0,-3.9000000000000004],[26.6,2.1,-3.9000000000000004],0.05],
        [[26.6,0,-3.3],[26.6,2.1,-3.3],0.05],
        [[26.6,0,-2.7],[26.6,2.1,-2.7],0.05],
        [[26.6,0,-2.1],[26.6,2.1,-2.1],0.05],
        [[26.6,0,-1.5],[26.6,2.1,-1.5],0.05],
        [[26.6,0,2.5],[26.6,2.1,2.5],0.05],
        [[26.6,0,3.1],[26.6,2.1,3.1],0.05],
        [[26.6,0,3.7],[26.6,2.1,3.7],0.05],
        [[26.6,0,4.3],[26.6,2.1,4.3],0.05],
        [[26.6,0,4.9],[26.6,2.1,4.9],0.05],
        [[26.6,0,5.5],[26.6,2.1,5.5],0.05],
        [[26.6,0,6.1],[26.6,2.1,6.1],0.05],
        [[26.6,0,6.7],[26.6,2.1,6.7],0.05],
        [[26.6,0,7.3],[26.6,2.1,7.3],0.05],
        [[26.6,0,7.9],[26.6,2.1,7.9],0.05],
        [[26.6,0,8.5],[26.6,2.1,8.5],0.05],
        [[26.6,0,9.1],[26.6,2.1,9.1],0.05],
        [[26.6,0,9.7],[26.6,2.1,9.7],0.05],
        [[26.6,0,10.3],[26.6,2.1,10.3],0.05],
        [[26.6,0.3,-9.3],[26.6,0.3,-1.5],0.07],
        [[26.6,1.8,-9.3],[26.6,1.8,-1.5],0.07],
        [[26.6,0.3,2.5],[26.6,0.3,10.3],0.07],
        [[26.6,1.8,2.5],[26.6,1.8,10.3],0.07],
        [[26.6,0,-1.6],[26.6,3.6,-1.6],0.12],
        [[26.6,0,2.6],[26.6,3.6,2.6],0.12]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'c29a3e', near: 1, at: [[26.6,2.3,0.5,0.12,0.9,1.1,0]] },
    {
      t: 'rods',
      color: '1c1c1e',
      near: 1,
      lines: [
        [[26.6,2.4,-1.6],[26.6,2.4,2.6],0.05],
        [[26.6,3.15,-1.6],[26.6,3.15,2.6],0.05],
        [[26.6,0,-1.6],[26.6,3.2,-1.6],0.07],
        [[26.6,0,2.6],[26.6,3.2,2.6],0.07]
      ]
    }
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
