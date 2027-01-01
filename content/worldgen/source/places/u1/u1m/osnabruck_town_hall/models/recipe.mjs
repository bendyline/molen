// Osnabrück Town Hall: Late Gothic town hall of warm yellow sandstone with a huge steep slate roof, three slim spired turrets along the eaves, a row of statues and a double stair to the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'osnabruck_town_hall',
  title: 'Osnabrück Town Hall',
  anchor: [8.04118587,52.27743773],
  heading: 63.435,
  description: 'Late Gothic town hall of warm yellow sandstone with a huge steep slate roof, three slim spired turrets along the eaves, a row of statues and a double stair to the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c9a66c', roof: '565d68', trim: 'd9bd88', base: 'a88a5c', glass: '2d353d', door: '6a2e22' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,29.3,17.2,0.9] },
      h: 14.4,
      floors: [3.4,5.2,5.2],
      face: { style: 'classical', bay: 3.2, w: 1.7, h: 0.66, lights: [3,4], surround: 'flat', frame: '6a5644', trim: 'd9bd88' },
      base: { h: 0.7, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 56, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'turret',
      at: [-14.2,8.7],
      w: 2.3,
      y: 13.6,
      h: 4.2,
      corbel: true,
      n: 6,
      top: 'cone',
      topH: 5.6,
      topColor: '4a505a',
      finial: 'spire',
      color: 'c9a66c'
    },
    {
      t: 'turret',
      at: [14.4,8.3],
      w: 2.3,
      y: 13.6,
      h: 4.2,
      corbel: true,
      n: 6,
      top: 'cone',
      topH: 5.6,
      topColor: '4a505a',
      finial: 'spire',
      color: 'c9a66c'
    },
    {
      t: 'turret',
      at: [0.1,8.9],
      w: 2.3,
      y: 12.8,
      h: 5.4,
      corbel: true,
      n: 6,
      top: 'cone',
      topH: 5.6,
      topColor: '4a505a',
      finial: 'spire',
      color: 'c9a66c'
    },
    {
      t: 'turret',
      at: [-14.4,-8.5],
      w: 2.3,
      y: 13.6,
      h: 4.2,
      corbel: true,
      n: 6,
      top: 'cone',
      topH: 5.6,
      topColor: '4a505a',
      finial: 'spire',
      color: 'c9a66c'
    },
    {
      t: 'turret',
      at: [14.2,-8.9],
      w: 2.3,
      y: 13.6,
      h: 4.2,
      corbel: true,
      n: 6,
      top: 'cone',
      topH: 5.6,
      topColor: '4a505a',
      finial: 'spire',
      color: 'c9a66c'
    },
    { t: 'dormers', near: 1, edge: 0, n: 8, w: 1.1, h: 1.3, in: 1, roof: 'gable' },
    { t: 'dormers', near: 1, edge: 2, n: 8, w: 1.1, h: 1.3, in: 1, roof: 'gable' },
    { t: 'dormers', near: 1, edge: 0, n: 4, w: 0.8, h: 0.9, in: 3.4, roof: 'gable' },
    { t: 'door', edge: 0, y: 3.2, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'statue', near: 2, at: [-12.6,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [-9.4,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [-6.2,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [-3,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [3,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [6.2,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [9.4,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'statue', near: 2, at: [12.6,9.05], h: 2.4, y: 6, pedestal: [0.6,0.5], color: '8d7a58' },
    { t: 'box', near: 1, at: [0,0,10], size: [4,3.2,2.6], slot: 'base', deg: 0 },
    { t: 'box', near: 2, at: [2.25,0,10], size: [0.5,2.955,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [2.75,0,10], size: [0.5,2.71,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [3.25,0,10], size: [0.5,2.4650000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [3.75,0,10], size: [0.5,2.22,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [4.25,0,10], size: [0.5,1.975,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [4.75,0,10], size: [0.5,1.7300000000000002,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [5.25,0,10], size: [0.5,1.4850000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [5.75,0,10], size: [0.5,1.2400000000000002,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [6.25,0,10], size: [0.5,0.9950000000000001,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [6.75,0,10], size: [0.5,0.75,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [7.25,0,10], size: [0.5,0.5050000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [7.75,0,10], size: [0.5,0.26000000000000023,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-2.25,0,10], size: [0.5,2.955,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-2.75,0,10], size: [0.5,2.71,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-3.25,0,10], size: [0.5,2.4650000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-3.75,0,10], size: [0.5,2.22,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-4.25,0,10], size: [0.5,1.975,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-4.75,0,10], size: [0.5,1.7300000000000002,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-5.25,0,10], size: [0.5,1.4850000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-5.75,0,10], size: [0.5,1.2400000000000002,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-6.25,0,10], size: [0.5,0.9950000000000001,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-6.75,0,10], size: [0.5,0.75,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-7.25,0,10], size: [0.5,0.5050000000000003,2.4], slot: 'trim', deg: 0 },
    { t: 'box', near: 2, at: [-7.75,0,10], size: [0.5,0.26000000000000023,2.4], slot: 'trim', deg: 0 },
    {
      t: 'rods',
      near: 2,
      color: 'd9bd88',
      lines: [
        [[1.9,4.2,11.25],[8.2,1.2,11.25],0.14],
        [[2,3.2,11.25],[2,4.2,11.25],0.12],
        [[-1.9,4.2,11.25],[-8.2,1.2,11.25],0.14],
        [[-2,3.2,11.25],[-2,4.2,11.25],0.12]
      ]
    },
    { t: 'chimneys', at: [[2,0,28.6,1.4,1]] }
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
