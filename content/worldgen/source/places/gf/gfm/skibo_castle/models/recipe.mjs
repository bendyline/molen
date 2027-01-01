// Skibo Castle: Scottish Baronial mansion in pale pinkish-brown stone: a broad battlemented block with projecting bays, gables, turrets, tall chimneys and a taller square tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'skibo_castle',
  title: 'Skibo Castle',
  anchor: [-4.1323407,57.8730269],
  heading: 358,
  description: 'Scottish Baronial mansion in pale pinkish-brown stone: a broad battlemented block with projecting bays, gables, turrets, tall chimneys and a taller square tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.4,
    z: -33.2,
    step: 6,
    nx: 12,
    h: [3.1,3.2,3.2,3.3,3.4,3.6,3.6,3.6,3.5,3.3,3.1,2.9,2.4,2.5,2.6,2.6,2.7,2.8,2.9,2.9,2.8,2.6,2.4,2.3,1.8,1.9,1.9,2,2.1,2.2,2.2,2.2,2.1,1.9,1.8,1.6,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.5,1.4,1.2,1.1,0.9,0.6,0.7,0.8,0.8,0.8,0.9,0.9,0.9,0.8,0.6,0.4,0.2,0.1,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.1,-0.1,-0.4,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.3,-0.4,-0.5,-0.7,-0.9,-1,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.2,-1.5,-1.6,-1.4,-1.3,-1.2,-1.3,-1.3,-1.3,-1.4,-1.5,-1.6,-1.8,-1.9,-2.1,-1.9,-1.8,-1.8,-1.8,-1.8,-1.8,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.4,-2.3,-2.3,-2.3,-2.3,-2.4,-2.4,-2.5,-2.6,-2.7,-2.8,-3,-2.9,-2.9,-2.8,-2.8,-2.8,-2.8,-2.9,-3,-3,-3,-3.1,-3.5,-3.4,-3.4,-3.3,-3.3,-3.3,-3.3,-3.3,-3.4,-3.4,-3.4,-3.5,-3.9,-3.8,-3.8,-3.8,-3.8,-3.8,-3.8,-3.8,-3.8,-3.7,-3.8,-3.8]
  }
};

const design = {
  tone: { wall: 'b3a294', roof: '767a80', trim: 'c9bcae', base: '96877a', glass: '313a42', door: '4a382a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.5,9,30,27,0] },
      h: 13,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-19,13,8.4,30.6,0] },
      h: 14.4,
      floors: 4,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [17.8,6,9.4,26,0] },
      h: 12,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [9.4,25,7.6,8.6,0] },
      h: 13.6,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped' },
      y: 0.04
    },
    {
      of: { rect: [5.2,-17.6,20,22.6,0] },
      h: 9,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      base: { h: 1.2, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.03
    },
    {
      of: { rect: [-0.5,9,18,16,0] },
      h: 3,
      floors: 1,
      face: 'cottage',
      base: false,
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 40 },
      y: 13
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 0, u: 0.32, w: 4.6, depth: 1.6, shape: 'cant', floors: 3, h: 11, roof: 'flat' },
    { t: 'bay', mass: 0, edge: 0, u: 0.64, w: 4.6, depth: 1.6, shape: 'cant', floors: 3, h: 11, roof: 'flat' },
    {
      t: 'tower',
      at: [15.2,-4],
      w: 7,
      h: 22,
      stages: [3,1,1],
      shrink: 1,
      belfry: { n: 2, w: 0.9, h: 0.55 },
      top: 'crenel',
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.62, head: 'flat', surround: 'hood', lights: [3,2], frame: 'e6e0d6' },
      y: 0.02
    },
    { t: 'turret', at: [18.4,-1], w: 2.4, y: 0, h: 25.5, top: 'crenel', topH: 1 },
    { t: 'turret', at: [-23,28.2], w: 3.2, h: 17.5, top: 'crenel', topH: 1 },
    { t: 'turret', at: [-15,28.2], w: 2.4, y: 8, corbel: true, h: 10, top: 'cone', topH: 3.4, topColor: '70747c' },
    { t: 'turret', at: [22.6,18.6], w: 3, h: 15.5, top: 'crenel', topH: 1 },
    { t: 'turret', at: [-13,22.4], w: 2.2, y: 0, h: 17, top: 'cone', topH: 3.4, topColor: '70747c' },
    { t: 'gable', mass: 0, edge: 0, u: 0.16, w: 5, h: 2.8, rise: 3, window: true },
    { t: 'gable', mass: 0, edge: 0, u: 0.84, w: 5, h: 2.8, rise: 3, window: true },
    {
      t: 'chimneys',
      at: [[-10,6,21,2.2,0.9],[8,6,21,2.2,0.9],[-19,4,23,1.8,0.9],[-19,20,23,1.8,0.9],[18,10,18,1.8,0.9],[2,-16,15,1.6,0.9],[2,16,20.5,1.8,0.9]]
    },
    { t: 'wall', path: [[-28,26],[-28,36],[24,36],[24,22]], thick: 0.8, h: 2.4 },
    { t: 'door', mass: 2, edge: 1, w: 2.4, h: 3.4, head: 'pointed' }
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
