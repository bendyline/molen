// Ashford Castle: Long gray stone castle with battlements, square towers and slim round turrets, and one range under a steep slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ashford_castle',
  title: 'Ashford Castle',
  anchor: [-9.28485188,53.5344272],
  heading: 0,
  description: 'Long gray stone castle with battlements, square towers and slim round turrets, and one range under a steep slate roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[65.43,2.15],[59.39,2.15],[59.39,-0.87],[55.49,-0.87],[55.49,1.62],[30.47,1.62],[30.47,-12.93],[24.61,-12.93],[24.43,-26.24],[18.75,-26.06],[18.75,-23.23],[1.89,-23.05],[1.89,-26.42],[-11.24,-26.42],[-11.24,-23.05],[-19.22,-23.05],[-19.22,-19.85],[-44.07,-19.85],[-44.07,-25.53],[-60.93,-25.36],[-60.93,-11.34],[-65.36,-11.34],[-65.36,-3],[-61.46,-3],[-61.46,0.02],[-54,0.02],[-54,-4.06],[-39.1,-4.24],[-39.1,-1.75],[-27.92,-1.93],[-27.92,-4.06],[-11.06,-4.06],[-11.24,-6.54],[-0.23,-6.54],[-0.23,-3],[2.96,-3],[2.96,6.06],[19.29,6.06],[19.46,9.6],[16.45,9.6],[16.45,13.51],[13.78,13.51],[13.78,18.48],[17.69,18.48],[17.69,26.29],[27.8,26.11],[27.8,20.07],[65.6,20.07]]
    }
  ],
  parts: [],
  ground: {
    x: -69.7,
    z: -30.5,
    step: 6,
    nx: 25,
    h: [1.4,1.2,1,0.8,0.6,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.8,-1,-1.1,-1.3,-1.5,-1.6,-1.8,-1.9,-2.1,-2.3,-2.4,-2.6,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.9,-1.1,-1.2,-1.4,-1.6,-1.8,-1.9,-2.1,-2.3,-2.4,-2.6,1.9,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,0.1,0,-0.2,-0.3,-0.6,-0.8,-1,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,-2.3,-2.4,-2.6,2.1,1.9,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.2,-1.4,-1.6,-1.9,-2,-2.2,-2.4,-2.6,2.3,2.1,1.9,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,0.1,-0.2,-0.3,-0.5,-0.8,-1,-1.1,-1.3,-1.6,-1.8,-1.9,-2.1,-2.4,-2.6,2.4,2.2,2,1.8,1.5,1.3,1.1,1,0.8,0.6,0.4,0.1,-0.1,-0.3,-0.4,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,-2.4,-2.6,2.6,2.3,2.1,1.9,1.6,1.4,1.3,1.1,0.9,0.7,0.5,0.2,0,-0.2,-0.4,-0.6,-0.8,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,-2.4,-2.6,2.6,2.4,2.2,1.9,1.7,1.5,1.3,1.1,0.9,0.7,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.8,-1,-1.2,-1.4,-1.7,-1.9,-2.1,-2.4,-2.6,2.6,2.4,2.2,2,1.7,1.6,1.4,1.2,0.9,0.8,0.6,0.4,0.1,-0.1,-0.4,-0.6,-0.8,-1,-1.2,-1.4,-1.7,-1.9,-2.1,-2.4,-2.6,2.6,2.4,2.2,2,1.7,1.6,1.4,1.2,0.9,0.8,0.6,0.4,0.1,-0.1,-0.4,-0.6,-0.8,-1,-1.2,-1.4,-1.7,-1.9,-2.1,-2.4,-2.6,2.5,2.3,2.1,1.9,1.7,1.5,1.3,1.1,0.9,0.7,0.6,0.3,0.1,-0.2,-0.4,-0.6,-0.8,-1,-1.2,-1.5,-1.7,-1.9,-2.2,-2.4,-2.7,2.3,2.1,2,1.8,1.6,1.4,1.2,1,0.8,0.6,0.5,0.2,0,-0.2,-0.5,-0.7,-0.8,-1.1,-1.3,-1.5,-1.8,-2,-2.3,-2.5,-2.8]
  }
};

const design = {
  front: 46,
  tone: { wall: '87837a', trim: 'aaa598', roof: '5c5c62', base: '6f6b64', glass: '30363c', door: '4a3526' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.64, lights: [2,3], surround: 'hood' },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    },
    {
      of: { rect: [46,11,33,15,0] },
      y: 10.4,
      h: 2.4,
      floors: 1,
      face: { style: 'classical', bay: 3.3, w: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 55, over: 0.3 }
    },
    {
      of: { rect: [22.5,19,10.5,12,0] },
      h: 22,
      floors: 5,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.64, lights: [2,3], surround: 'hood' },
      courses: [4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    },
    {
      of: { rect: [-5,-19,9.5,13,0] },
      h: 18.5,
      floors: 4,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.64, lights: [2,3], surround: 'hood' },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    },
    {
      of: { rect: [-52.5,-16,12.5,12,0] },
      h: 19,
      floors: 4,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.64, lights: [2,3], surround: 'hood' },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    },
    {
      of: { rect: [28,-7,8,9,0] },
      h: 17,
      floors: 4,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.64, lights: [2,3], surround: 'hood' },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    },
    {
      of: { rect: [61.5,14.5,7.5,9.5,0] },
      h: 16,
      floors: 4,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.64, lights: [2,3], surround: 'hood' },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 1.4, h: 0.9 }, color: '6e6b66' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [17.6,25],
      n: 8,
      w: 3.8,
      h: 27,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      t: 'tower',
      at: [27.4,25],
      n: 8,
      w: 3.8,
      h: 26,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      t: 'tower',
      at: [27.6,13],
      n: 8,
      w: 3.4,
      h: 30,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      t: 'tower',
      at: [-59,-23],
      n: 8,
      w: 4.8,
      h: 29,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 1,
      t: 'turned',
      at: [17.6,13],
      slot: 'wall',
      n: 6,
      layers: [[-0.5,1.2800000000000002],[25.1,1.2800000000000002]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-10,-13], slot: 'wall', n: 6, layers: [[-0.5,1.52],[23.6,1.52]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [0,-25],
      slot: 'wall',
      n: 6,
      layers: [[-0.5,1.2800000000000002],[22.6,1.2800000000000002]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [-46,-10], slot: 'wall', n: 6, layers: [[-0.5,1.52],[23.6,1.52]], capBottom: false },
    { near: 1, t: 'turned', at: [-63,-6], slot: 'wall', n: 6, layers: [[-0.5,2.72],[16.6,2.72]], capBottom: false },
    { near: 1, t: 'turned', at: [-63,-20], slot: 'wall', n: 6, layers: [[-0.5,2.08],[15.6,2.08]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [64,3],
      slot: 'wall',
      n: 6,
      layers: [[-0.5,1.7600000000000002],[18.6,1.7600000000000002]],
      capBottom: false
    },
    { near: 1, t: 'turned', at: [64,19], slot: 'wall', n: 6, layers: [[-0.5,1.6],[17.6,1.6]], capBottom: false },
    {
      near: 1,
      t: 'turned',
      at: [31.5,-1],
      slot: 'wall',
      n: 6,
      layers: [[-0.5,1.2800000000000002],[20.6,1.2800000000000002]],
      capBottom: false
    },
    {
      near: 2,
      t: 'tower',
      at: [17.6,13],
      n: 8,
      w: 3.2,
      h: 24.5,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-10,-13],
      n: 8,
      w: 3.8,
      h: 23,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [0,-25],
      n: 8,
      w: 3.2,
      h: 22,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-46,-10],
      n: 8,
      w: 3.8,
      h: 23,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-63,-6],
      n: 8,
      w: 6.8,
      h: 16,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-63,-20],
      n: 8,
      w: 5.2,
      h: 15,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [64,3],
      n: 8,
      w: 4.4,
      h: 18,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [64,19],
      n: 8,
      w: 4,
      h: 17,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [31.5,-1],
      n: 8,
      w: 3.2,
      h: 20,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-28,-2.5],
      n: 8,
      w: 4,
      h: 16,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    {
      near: 2,
      t: 'tower',
      at: [-40,-3],
      n: 8,
      w: 3.2,
      h: 15,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      color: '87837a',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.9 },
      parapet: 1.4,
      cornice: 'corbel'
    },
    { t: 'dormers', mass: 1, edges: [0,2], near: 2, bay: 5.5, w: 1.6, h: 1.9, in: 0.6, roof: 'gable' },
    {
      t: 'chimneys',
      near: 2,
      at: [[-33,-12,16.5,2.4,1],[-22,-12,16.5,2.4,1],[10,-12,16.5,2.4,1],[38,11,23,2.2,1],[54,11,23,2.2,1]]
    },
    { t: 'flag', at: [-59,29,-23], h: 6, color: '3f8a52' },
    { t: 'door', edge: 46, u: 0.5, w: 2.4, h: 3.4, head: 'pointed', steps: 2 }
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
