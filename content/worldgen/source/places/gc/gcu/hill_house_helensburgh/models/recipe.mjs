// Hill House, Helensburgh: Charles Rennie Mackintosh house of 1904, harled in pale grey with slate roofs, tall chimneys and a round corner turret. It stands inside "The Box", the steel frame with a shallow roof that has kept the rain off it since 2019.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hill_house_helensburgh',
  title: 'Hill House, Helensburgh',
  anchor: [-4.7280828,56.01704137],
  heading: 16.699,
  description: 'Charles Rennie Mackintosh house of 1904, harled in pale grey with slate roofs, tall chimneys and a round corner turret. It stands inside "The Box", the steel frame with a shallow roof that has kept the rain off it since 2019.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 3.5,
  tone: {
    wall: 'd6d1c6',
    wall2: 'c9c4b8',
    roof: '565b63',
    roof2: 'a9aca9',
    trim: 'bfbab0',
    base: 'aaa598',
    glass: '39444c',
    door: '3a3f44',
    metal: 'c3c6c4'
  },
  mat: { wall: 'stucco', roof: 'slate', roof2: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [-6,4.45,22.4,12.3,0.3] },
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.7, w: 1.15, h: 0.46, lights: [3,3] },
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, over: 0.12, verge: 'coped' }
    },
    {
      of: { rect: [1.1,8.6,8.2,8.3,0.3] },
      h: 7.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.3, h: 0.46, lights: [3,3] },
      cornice: 'none',
      roof: { type: 'gable', dir: 90.3, pitch: 43, over: 0.12, verge: 'coped' }
    },
    {
      of: { rect: [-6.1,11.3,5.2,1.9,0.3] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', n: 1, w: 3.6, h: 0.5, lights: [6,3] },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [9.4,-2.6,12.2,10.2,0.3] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.44 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90.3, pitch: 42, over: 0.12, verge: 'coped' }
    },
    {
      of: { rect: [8.4,5.4,6.4,6.2,0.3] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.44 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90.3, pitch: 42, over: 0.12, verge: 'coped' }
    },
    {
      of: { rect: [12,-10.4,10,4.3,0.3] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.12, verge: 'coped' }
    },
    {
      of: { apse: [-9.5,-1.7,2.1,180,16,1] },
      h: 8.2,
      floors: 1,
      face: { style: 'cottage', bay: 2, w: 0.4, h: 0.6, lights: [1,4] },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'turret', at: [5.5,9.6], w: 3.5, h: 8.6, n: 'round', stages: 2, top: 'cone', topH: 3.6, finial: false },
    {
      t: 'chimneys',
      at: [[-16.4,4.4,15.1,1,3.2,0.3],[-2.4,4.45,15.2,2.6,1,0.3],[9.4,-7.2,13,2.6,1,0.3],[9.4,1.6,13,2.6,1,0.3]],
      from: 7,
      color: 'd6d1c6',
      trim: 'bfbab0'
    },
    { t: 'door', mass: 0, edge: 3, x: 4, w: 1.3, h: 2.5, surround: 'flat' },
    {
      t: 'rods',
      color: 'c3c6c4',
      lines: [
        [[-34.4,-3.6,5.4],[-34.4,15.72,5.4],0.13],
        [[-34.4,0.2,5.4],[-25.7,15.68,5.6],0.07],
        [[-34.4,7,5.4],[-25.7,7,5.6],0.1],
        [[-25.7,-3.6,5.6],[-25.7,15.68,5.6],0.13],
        [[-25.7,0.2,5.6],[-25.85,14.35,12.25],0.07],
        [[-25.85,-3.6,12.25],[-25.85,14.35,12.25],0.13],
        [[-25.85,14.35,12.25],[-26,0.2,18.9],0.07],
        [[-25.7,7,5.6],[-26,7,18.9],0.1],
        [[-26,-3.6,18.9],[-26,13.02,18.9],0.13],
        [[-26,0.2,18.9],[-16.88,12.98,19.1],0.07],
        [[-16.88,-3.6,19.1],[-16.88,12.98,19.1],0.13],
        [[-16.88,12.98,19.1],[-7.76,0.2,19.3],0.07],
        [[-7.76,-3.6,19.3],[-7.76,12.94,19.3],0.13],
        [[-7.76,0.2,19.3],[1.36,12.9,19.5],0.07],
        [[1.36,-3.6,19.5],[1.36,12.9,19.5],0.13],
        [[1.36,12.9,19.5],[10.48,0.2,19.7],0.07],
        [[10.48,-3.6,19.7],[10.48,12.86,19.7],0.13],
        [[10.48,0.2,19.7],[19.6,12.82,19.9],0.07],
        [[-26,7,18.9],[19.6,7,19.9],0.1],
        [[19.6,-3.6,19.9],[19.6,12.82,19.9],0.13],
        [[19.6,0.2,19.9],[19.78,14.61,10.95],0.07],
        [[19.78,-3.6,10.95],[19.78,14.61,10.95],0.13],
        [[19.78,14.61,10.95],[19.95,0.2,2],0.07],
        [[19.95,-3.6,2],[19.95,15.6,2],0.13],
        [[19.95,0.2,2],[20.13,13.81,-6.95],0.07],
        [[20.13,-3.6,-6.95],[20.13,13.81,-6.95],0.13],
        [[20.13,13.81,-6.95],[20.3,0.2,-15.9],0.07],
        [[19.6,7,19.9],[20.3,7,-15.9],0.1],
        [[20.3,-3.6,-15.9],[20.3,12.02,-15.9],0.13],
        [[20.3,0.2,-15.9],[11.07,11.98,-16.1],0.07],
        [[11.07,-3.6,-16.1],[11.07,11.98,-16.1],0.13],
        [[11.07,11.98,-16.1],[1.83,0.2,-16.3],0.07],
        [[1.83,-3.6,-16.3],[1.83,11.94,-16.3],0.13],
        [[1.83,0.2,-16.3],[-7.4,11.9,-16.5],0.07],
        [[20.3,7,-15.9],[-7.4,7,-16.5],0.1],
        [[-7.4,-3.6,-16.5],[-7.4,11.9,-16.5],0.13],
        [[-7.4,0.2,-16.5],[-7.5,12.96,-11.2],0.07],
        [[-7.4,7,-16.5],[-7.5,7,-11.2],0.1],
        [[-7.5,-3.6,-11.2],[-7.5,12.96,-11.2],0.13],
        [[-7.5,0.2,-11.2],[-16.4,12.93,-11.37],0.07],
        [[-16.4,-3.6,-11.37],[-16.4,12.93,-11.37],0.13],
        [[-16.4,12.93,-11.37],[-25.3,0.2,-11.53],0.07],
        [[-25.3,-3.6,-11.53],[-25.3,12.89,-11.53],0.13],
        [[-25.3,0.2,-11.53],[-34.2,12.86,-11.7],0.07],
        [[-7.5,7,-11.2],[-34.2,7,-11.7],0.1],
        [[-34.2,-3.6,-11.7],[-34.2,12.86,-11.7],0.13],
        [[-34.2,0.2,-11.7],[-34.3,14.57,-3.15],0.07],
        [[-34.3,-3.6,-3.15],[-34.3,14.57,-3.15],0.13],
        [[-34.3,14.57,-3.15],[-34.4,0.2,5.4],0.07],
        [[-34.2,7,-11.7],[-34.4,7,5.4],0.1]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'a9aca9',
      faces: [
        [[-26.2,16,4],[-26.4,12.94,19.3],[20,12.74,20.3],[20.3,16,4]],
        [[-34.8,16,4],[-34.8,15.64,5.8],[-26.2,15.64,5.8],[-26.2,16,4]],
        [[-7.8,16,4],[20.3,16,4],[20.7,11.94,-16.3],[-7.8,11.82,-16.9]],
        [[-34.8,16,4],[-7.8,16,4],[-7.8,12.88,-11.6],[-34.6,12.78,-12.1]]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
