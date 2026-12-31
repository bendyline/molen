// Ripley Castle: Ripley Castle: a three-storey battlemented block of dark gritstone with sash windows and clustered tall chimneys, the older tower and gatehouse ranges beside it, and lower slate-roofed wings round the courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ripley_castle',
  title: 'Ripley Castle',
  anchor: [-1.5700522,54.040348],
  heading: 322,
  description: 'Ripley Castle: a three-storey battlemented block of dark gritstone with sash windows and clustered tall chimneys, the older tower and gatehouse ranges beside it, and lower slate-roofed wings round the courtyard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -55.5,
    z: -31.8,
    step: 6,
    nx: 20,
    h: [-2.2,-1.9,-1.5,-1.3,-1.1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.5,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,-2,-1.6,-1.3,-1,-0.8,-0.7,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0.1,0.2,0.2,0.4,-1.9,-1.4,-1.1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.1,0.1,0.2,0.3,0.4,0.6,-1.7,-1.4,-1,-0.7,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0.2,0.3,0.4,0.6,0.7,-1.8,-1.3,-1,-0.7,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,0,0,0,0,0.1,0.3,0.4,0.5,0.7,0.7,-1.9,-1.4,-1,-0.7,-0.5,-0.3,-0.2,-0.2,-0.1,0,0,0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,-1.9,-1.5,-1.1,-0.8,-0.5,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.2,0.3,0.3,0.5,0.6,0.7,0.8,0.8,-2.1,-1.7,-1.2,-0.9,-0.6,-0.4,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.3,0.4,0.6,0.7,0.7,0.8,0.9,-2.3,-1.8,-1.4,-0.9,-0.7,-0.4,-0.3,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,-2.5,-2,-1.4,-1.1,-0.8,-0.5,-0.3,-0.2,0,0.1,0.2,0.3,0.4,0.4,0.5,0.7,0.8,0.9,1,1.1,-2.7,-2.1,-1.7,-1.3,-0.9,-0.6,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.1,1.2,-3,-2.4,-1.9,-1.5,-1,-0.7,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.9,1,1.1,1.2]
  }
};

const design = {
  tone: { wall: '7f6d56', trim: '9a886c', roof: '565a5e', base: '6c5d4a', glass: '303a44', door: '3a2a1e' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-22,-5.4],[-10.6,-2.6],[-14.3,10.8],[-25.4,7.8]] },
      h: 14.8,
      floors: [5.2,5,4.6],
      face: {
        bay: 3.4,
        w: 1.35,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        frame: 'e4ddcc',
        trim: '93836a',
        rows: { "2": { h: 0.55, head: 'round' } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: {
        ring: [[-37.1,-19.5],[-31.4,-20.6],[-24.1,-16.2],[-21.3,-27.2],[-14,-25.6],[-17,-17.8],[-22,-5.4],[-25.4,7.8],[-23.7,8.3],[-22.5,3.1],[-40.1,-1.4],[-44.3,-21.4]]
      },
      h: 10.2,
      floors: 3,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d0bc' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[-44.3,-21.4],[-40.1,-1.4],[-42.3,7.1],[-51.1,5],[-45,-20]] },
      h: 11.8,
      floors: 3,
      face: {
        bay: 3.4,
        w: 1.35,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        frame: 'e4ddcc',
        trim: '93836a',
        rows: { "2": { h: 0.55, head: 'round' } }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { ring: [[-17,-17.8],[-21.3,-27.2],[45.3,-8.7],[42.2,-1.4],[26.5,-5.8],[22.1,-3.5],[17.7,-4.7],[14,-9.2]] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d0bc' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3 }
    },
    {
      of: { ring: [[42.2,-1.4],[45.3,-8.7],[51.1,-5.1],[37.3,27.5],[31.2,25]] },
      h: 6,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6, h: 0.5, lights: [3,2], head: 'flat', surround: 'hood', frame: 'd8d0bc' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-23.4,-8.4],
      w: 7,
      h: 19,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 2, w: 0.9, h: 0.55, head: 'flat' },
      top: 'crenel',
      deg: 14,
      y: 0.02
    },
    { t: 'turret', at: [-20.4,-11.4], w: 2.4, h: 21.6, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    { t: 'turret', at: [-10.6,-2.6], w: 1.5, h: 14.2, n: 8, stages: 3, top: 'crenel', y: 0.02 },
    { t: 'turret', at: [-14.3,10.8], w: 1.5, h: 14.2, n: 8, stages: 3, top: 'crenel', y: 0.02 },
    { t: 'bay', mass: 2, edge: 2, w: 5, depth: 1.8, h: 11.4, shape: 'cant', floors: 3, roof: 'flat' },
    {
      t: 'chimneys',
      at: [[-20,-3,20,2.2,0.9,14],[-13.5,0,20,0.9,1.8,14],[-17.5,8,19.4,2,0.9,14],[-32,-10,14,1.8,0.9,14],[-45,-8,15,0.9,1.6,14],[-2,-17.5,12,1.4,0.8,16],[18,-12,12,1.4,0.8,16],[42,8,10.5,0.8,1.2,24]],
      color: '877459',
      pots: true
    },
    { t: 'box', at: [-34.86,0,0.08999999999999997], size: [2.6,2.6,0.2], color: '2c241c', deg: -14.3 },
    { t: 'box', at: [-34.88,2.6,0.14999999999999997], size: [2.9,0.4,0.3], color: 'a8977a', deg: -14.3 },
    { t: 'box', at: [-30.988,0,1.08], size: [2.6,2.6,0.2], color: '2c241c', deg: -14.3 },
    { t: 'box', at: [-31.008,2.6,1.14], size: [2.9,0.4,0.3], color: 'a8977a', deg: -14.3 },
    { t: 'box', at: [-27.116,0,2.0700000000000003], size: [2.6,2.6,0.2], color: '2c241c', deg: -14.3 },
    { t: 'box', at: [-27.136,2.6,2.1300000000000003], size: [2.9,0.4,0.3], color: 'a8977a', deg: -14.3 },
    { t: 'door', mass: 0, edge: 2, w: 1.8, h: 3, head: 'round' },
    { t: 'flag', at: [-23.4,-8.4], y: 19, h: 6 }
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
