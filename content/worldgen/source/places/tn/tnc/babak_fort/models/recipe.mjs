// Babak Fort: Ruined mountaintop citadel: broken walls of warm brown rubble masonry with round corner bastions following a rocky summit, a gate tower and small stone chambers, reached by a steep stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'babak_fort',
  title: 'Babak Fort',
  anchor: [46.9810175,38.8365213],
  heading: 67,
  description: 'Ruined mountaintop citadel: broken walls of warm brown rubble masonry with round corner bastions following a rocky summit, a gate tower and small stone chambers, reached by a steep stair.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.2,
    z: -26.7,
    step: 6,
    nx: 15,
    h: [9.8,4.6,2.6,0.6,-1.1,-2.9,-4.8,-8.7,-14.1,-20.1,-26.1,-32.2,-38.2,-43.2,-47.2,12.1,7.2,3.9,1.3,-0.3,-1.8,-3.7,-7.5,-12.1,-17.6,-23.6,-29.6,-35.7,-41.2,-46.2,14,9.2,5.2,2.2,0.7,-0.7,-2.5,-5.5,-9.4,-13.8,-19.1,-25.6,-33.7,-39.9,-44.2,16.2,10.7,5.8,3.2,1.6,0.1,-1.4,-3.3,-5.6,-8.9,-13.2,-19.5,-27.3,-35.5,-41.5,18.3,12.4,7.1,4.6,2.4,1.1,0.1,-1.4,-2.8,-4.4,-6.7,-13,-20.2,-27.8,-34.3,20,13.8,9.2,6.4,3.9,2.7,1.9,1,0.8,-0.2,-2.9,-7.9,-13.5,-20.6,-28,22.4,15.9,11.3,7.8,5.4,4.6,3.8,3.5,4.1,4.7,1.4,-3,-8.3,-15.7,-22.9,25.1,19.3,14.8,10.5,7.8,6.5,5.7,5.1,5.2,5.2,3.7,2.3,-3.6,-11.1,-18.5,28.1,22.8,18.1,13.6,11,9,7.5,6.2,5.7,4.3,2.6,1,-2.5,-7.4,-15.4,31.5,26.5,21.5,16.9,13.7,11.1,9.1,7.5,6.1,3.4,1.2,-0.5,-2.8,-6.5,-14.1,35.2,30.4,25.5,20.9,16.8,13,10.4,8.5,6.3,3.6,0.9,-0.4,-1.9,-4.6,-11.3]
  }
};

const design = {
  tone: { wall: 'b4946e', trim: 'c6ab85', roof: '9c7a58', base: '8f8676', glass: '2c2620', door: '2c2620' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof: 'stone_drywall', trim: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-9,-2,10,8,8] },
      h: 6.2,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.6 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [16,3,7.6,7.6,-10] },
      h: 10.5,
      floors: 2,
      face: { style: 'slits', bay: 3.6, w: 0.6 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.4, gap: 1, h: 0.8 } },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-27,-3],[-22,-13],[-9,-16],[6,-13],[18,-9],[26,-2],[24,8]],
      thick: 1.7,
      h: [7,8.5,6,5.5,8,9,7],
      ragged: 0.28,
      step: 2.2
    },
    {
      t: 'wall',
      path: [[22,10],[10,13],[-2,11],[-14,14],[-24,9],[-27.5,-1]],
      thick: 1.5,
      h: [6,5,6.5,4,6,6.5],
      ragged: 0.35,
      step: 2
    },
    { t: 'tower', at: [-27,-3], r: 3.6, n: 12, h: 9, faces: {  }, belfry: false, top: 'flat', y: 0.02 },
    { t: 'tower', at: [-9,-16], r: 3, n: 12, h: 8, faces: {  }, belfry: false, top: 'flat', y: 0.02 },
    { t: 'tower', at: [26,-2], r: 3.4, n: 12, h: 11, faces: {  }, belfry: false, top: 'flat', y: 0.02 },
    { t: 'tower', at: [-24,9], r: 3, n: 12, h: 7.5, faces: {  }, belfry: false, top: 'flat', y: 0.02 },
    {
      t: 'wall',
      path: [[-3,-5],[7,-5],[7,4],[-3,4]],
      thick: 0.9,
      h: [3.6,3,2.4,3.2],
      ragged: 0.4,
      step: 1.6,
      closed: true
    },
    { t: 'wall', path: [[2,-5],[2,4]], thick: 0.7, h: 2.8, ragged: 0.3, step: 1.4 },
    { t: 'door', mass: 0, edge: 0, w: 1.6, h: 2.8, head: 'round' },
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3.2, head: 'round' },
    { t: 'rock', at: [-31,3], w: 9, d: 6, h: 7, shape: 'crag', rough: 0.11, seed: 3, color: '8d897f', slot: 'base' },
    { t: 'rock', at: [31,3], w: 8, d: 6, h: 9, shape: 'crag', rough: 0.11, seed: 5, color: '8d897f', slot: 'base' },
    { t: 'rock', at: [-14,-20], w: 12, d: 5, h: 6, shape: 'crag', rough: 0.11, seed: 8, color: '8d897f', slot: 'base' },
    { t: 'rock', at: [9,-18], w: 9, d: 5, h: 7, shape: 'crag', rough: 0.11, seed: 11, color: '8d897f', slot: 'base' },
    { t: 'rock', at: [1,17], w: 11, d: 5, h: 5, shape: 'crag', rough: 0.11, seed: 13, color: '8d897f', slot: 'base' },
    { t: 'rock', at: [-22,16], w: 7, d: 5, h: 6, shape: 'crag', rough: 0.11, seed: 17, color: '8d897f', slot: 'base' },
    { t: 'box', at: [14,0,14], size: [2.4,2.4,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [13.8,0,15.25], size: [2.4,2.2199999999999998,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [13.6,0,16.5], size: [2.4,2.04,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [13.4,0,17.75], size: [2.4,1.8599999999999999,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [13.2,0,19], size: [2.4,1.68,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [13,0,20.25], size: [2.4,1.5,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [12.8,0,21.5], size: [2.4,1.3199999999999998,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [12.6,0,22.75], size: [2.4,1.14,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [12.4,0,24], size: [2.4,0.96,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [12.2,0,25.25], size: [2.4,0.78,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [12,0,26.5], size: [2.4,0.6000000000000001,1.1], color: 'a89c88', slot: 'base' },
    { t: 'box', at: [11.8,0,27.75], size: [2.4,0.41999999999999993,1.1], color: 'a89c88', slot: 'base' }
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
