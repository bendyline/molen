// Lismore Castle: Lismore Castle above the Blackwater: long grey stone ranges round a courtyard with deep battlements, a very tall square tower with a slim round turret, further square towers and many thin chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lismore_castle',
  title: 'Lismore Castle',
  anchor: [-7.9326171,52.1407262],
  heading: 1,
  description: 'Lismore Castle above the Blackwater: long grey stone ranges round a courtyard with deep battlements, a very tall square tower with a slim round turret, further square towers and many thin chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.1,31.27],[1.03,37.87],[10.93,38.06],[10.81,31.47],[56.65,32.13],[63.61,31.82],[63.67,35.3],[69.89,35.02],[69.97,28.96],[66.86,29.2],[66.82,16.74],[69.95,16.87],[70.13,6.97],[67.57,7.01],[67.82,-20.85],[74.05,-20.96],[73.83,-33.05],[60.65,-32.82],[60.75,-26.77],[43.69,-27.03],[43.89,-37.11],[25.37,-37.34],[25.24,-24.13],[4.34,-24.51],[4.37,-33.3],[-9.57,-33.61],[-9.66,-28.85],[-16.63,-28.9],[-16.56,-35.14],[-32.14,-35.23],[-32.27,-22.03],[-26.04,-21.96],[-26.06,-12.25],[-11.76,-12.32],[-11.33,-19.47],[-7.48,-19.53],[-7.59,-14.58],[-0.62,-14.7],[-0.9,11.69],[-23.99,11.73],[-24.17,21.82],[-44.17,21.24],[-44.73,30.6]],
      holes: [
        [[10.69,-7.21],[11.16,9.1],[14.64,9.22],[14.74,14.54],[11.62,14.77],[11.8,25.03],[58.16,24.77],[57.94,-19.39],[44.39,-18.98],[43.15,-16.39],[41.51,-15.99],[39.5,-15.95],[38.2,-16.48],[37.27,-17.75],[36,-16.81],[15.67,-15.54],[16.54,-8.22]]
      ]
    },
    { ring: [[-31.74,-12.15],[-33.54,10.43],[-22.54,10.78],[-20.56,-12.34]] }
  ],
  parts: [],
  ground: {
    x: -48.7,
    z: -42.6,
    step: 6,
    nx: 23,
    h: [-3.4,-3.9,-4.4,-5,-5.6,-6.1,-6.7,-7.2,-7.6,-7.9,-8.3,-8.6,-9,-9.4,-9.7,-10,-10.3,-10.6,-10.9,-11.3,-11.6,-11.9,-12.3,-2.3,-2.9,-3.4,-4,-4.6,-5.1,-5.6,-6.2,-6.6,-6.9,-7.2,-7.6,-8,-8.3,-8.7,-9,-9.3,-9.6,-9.9,-10.3,-10.6,-10.9,-11.2,-1.4,-1.9,-2.4,-3,-3.6,-4.1,-4.6,-5.1,-5.5,-5.9,-6.2,-6.5,-6.9,-7.2,-7.6,-7.9,-8.2,-8.5,-8.9,-9.2,-9.5,-9.8,-10.1,-0.4,-0.9,-1.4,-2,-2.5,-3.1,-3.6,-4,-4.4,-4.8,-5.2,-5.4,-5.8,-6.1,-6.5,-6.8,-7.1,-7.4,-7.8,-8.1,-8.4,-8.7,-9,0.6,0.1,-0.4,-1,-1.5,-2,-2.5,-2.9,-3.3,-3.7,-4.1,-4.3,-4.7,-5,-5.4,-5.7,-6,-6.3,-6.6,-7,-7.3,-7.6,-7.9,1.6,1.1,0.5,0,-0.5,-1,-1.5,-1.9,-2.2,-2.6,-3,-3.2,-3.6,-3.9,-4.2,-4.6,-4.9,-5.2,-5.5,-5.9,-6.2,-6.5,-6.8,2.5,2,1.5,1,0.4,0,-0.4,-0.8,-1.1,-1.5,-1.9,-2.1,-2.4,-2.8,-3.1,-3.4,-3.8,-4.1,-4.4,-4.8,-5.1,-5.4,-5.7,3.5,2.9,2.4,1.9,1.4,1,0.6,0.3,-0.1,-0.4,-0.8,-1.1,-1.4,-1.7,-2,-2.4,-2.7,-3,-3.3,-3.7,-4,-4.3,-4.7,4.3,3.9,3.4,2.9,2.4,2,1.6,1.3,1,0.6,0.3,0,-0.4,-0.7,-1,-1.4,-1.7,-2,-2.3,-2.7,-3,-3.3,-3.6,5.2,4.7,4.3,3.8,3.4,3,2.5,2.2,1.9,1.6,1.3,0.9,0.6,0.3,0,-0.4,-0.7,-1.1,-1.4,-1.7,-2.1,-2.4,-2.7,6,5.5,5,4.7,4.3,3.9,3.5,3.1,2.8,2.5,2.2,1.9,1.5,1.2,0.8,0.5,0.2,-0.2,-0.5,-0.8,-1.1,-1.4,-1.7,6.6,6.2,5.8,5.4,5,4.6,4.2,3.9,3.5,3.2,2.9,2.6,2.3,1.9,1.6,1.3,0.9,0.5,0.2,-0.1,-0.4,-0.7,-0.9,7.2,6.8,6.4,6,5.6,5.3,4.9,4.6,4.2,3.9,3.6,3.3,3,2.7,2.3,1.9,1.5,1.2,0.8,0.5,0.2,0,-0.2,7.7,7.3,6.9,6.5,6.2,5.8,5.4,5.1,4.8,4.5,4.2,3.9,3.6,3.2,2.8,2.4,2.1,1.7,1.3,1,0.7,0.4,0.2,8.1,7.7,7.3,7,6.7,6.3,5.9,5.6,5.3,5,4.7,4.4,4.1,3.7,3.3,2.9,2.5,2.1,1.8,1.4,1.1,0.8,0.7,8.4,8,7.6,7.3,6.9,6.6,6.2,5.9,5.6,5.3,5,4.7,4.4,4,3.6,3.2,2.8,2.4,2,1.6,1.3,1.1,1]
  }
};

const design = {
  tone: { wall: 'a39d90', trim: 'bdb7a9', roof: '62666b', base: '8d877b', glass: '333d47', door: '3d3026' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: { style: 'tudor', bay: 4.2, w: 1.6, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d4ca' },
      courtFace: { style: 'tudor', bay: 4.2, w: 1.6, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d4ca' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: 'plan:1',
      h: 8,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 1.6, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d4ca' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [34.6,-30.6,17.6,12,0] },
      h: 15.4,
      floors: 4,
      face: { style: 'tudor', bay: 4.2, w: 1.6, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d4ca' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.9, h: 1 } },
      y: 0.02
    },
    {
      of: { rect: [2,34.8,10,6.4,0] },
      h: 15,
      floors: 4,
      face: { style: 'tudor', bay: 4.2, w: 1.6, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d4ca' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' },
      y: 0.02
    },
    { of: { rect: [-12.5,0,0.6,0.6,0] }, h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'tower',
      at: [67.4,-27],
      w: 12,
      h: 32,
      stages: [1.4,1.2,1,1],
      shrink: 1,
      belfry: { n: 2, w: 1, h: 0.55, head: 'flat' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [73.6,-32.8],
      r: 2.2,
      n: 8,
      h: 40,
      stages: [2,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-24.3,-28.6],
      w: 14,
      h: 19.5,
      stages: [1.3,1.2,1,1],
      shrink: 1,
      belfry: { n: 2, w: 1, h: 0.55, head: 'flat' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-3,-4],
      w: 6,
      h: 18,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'flat' },
      top: 'crenel',
      y: 0.02
    },
    { t: 'turret', at: [61,-32.6], w: 3, h: 19, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    { t: 'turret', at: [25.8,-37], w: 2.8, h: 18.4, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    { t: 'turret', at: [43.4,-37], w: 2.8, h: 18.4, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    {
      t: 'chimneys',
      at: [[16,-20.5,17.5,1.3,0.8],[20,-20.5,17.5,1.3,0.8],[50,-23,17,1.3,0.8],[56,-23,17,1.3,0.8],[-4,-29,16.5,1.3,0.8],[70,-10,16.5,0.8,1.3],[68,20,15.5,0.8,1.3],[30,28.5,15.5,1.3,0.8],[48,28.5,15.5,1.3,0.8],[-12,-18,16,0.8,1.3],[-38,26,15,1.3,0.8]],
      color: 'aaa396'
    },
    { t: 'door', mass: 0, edge: 37, w: 2.6, h: 3.8, head: 'pointed' }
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
