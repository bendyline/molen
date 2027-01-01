// Drum Castle: Drum Castle: a square medieval keep of pale granite with a crenellated top and rounded corners, joined to a Jacobean mansion with steep slate roofs, crow-stepped gables, dormers, tall chimneys and conical turrets, and a low gabled gatehouse range round the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drum_castle',
  title: 'Drum Castle',
  anchor: [-2.3379835,57.095018],
  heading: 43,
  description: 'Drum Castle: a square medieval keep of pale granite with a crenellated top and rounded corners, joined to a Jacobean mansion with steep slate roofs, crow-stepped gables, dormers, tall chimneys and conical turrets, and a low gabled gatehouse range round the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.6,
    z: -31.4,
    step: 6,
    nx: 12,
    h: [-0.1,-0.5,-0.9,-1.1,-1.4,-1.6,-1.8,-1.9,-2.1,-2.3,-2.5,-2.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.4,-1.5,-1.7,-1.9,-2.1,-2.2,-2.4,0.7,0.2,-0.2,-0.6,-0.9,-1.1,-1.3,-1.4,-1.6,-1.8,-1.9,-2.1,1.1,0.7,0.2,-0.2,-0.5,-0.8,-1,-1.1,-1.3,-1.5,-1.7,-1.8,1.6,1.1,0.6,0.2,-0.1,-0.5,-0.8,-0.9,-1,-1.2,-1.3,-1.5,2.1,1.6,1.1,0.7,0.3,-0.1,-0.3,-0.5,-0.7,-0.8,-1,-1.1,2.5,2,1.6,1.1,0.7,0.4,0.1,-0.2,-0.4,-0.5,-0.7,-0.8,3,2.5,2,1.6,1.2,0.8,0.5,0.2,-0.1,-0.2,-0.4,-0.5,3.4,2.9,2.5,2.1,1.6,1.3,0.9,0.6,0.4,0.2,0,-0.1,3.7,3.4,3,2.6,2.1,1.8,1.4,1.1,0.8,0.6,0.4,0.2,4.1,3.8,3.5,3,2.6,2.2,1.9,1.6,1.3,1,0.8,0.6,4.4,4.1,3.8,3.4,3,2.6,2.3,2,1.7,1.4,1.2,1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd3bfad', wall2: '908a80', base: '8a8378', trim: 'b3ab9e', roof: '585d64', glass: '2d363d', door: '3c2c22' },
  mat: { wall: 'plaster_lime', wall2: 'stone_granite', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-0.1,-19.9],[6.6,-26.9],[14.6,-19.8],[7.9,-12.5]] },
      h: 18.5,
      floors: [5,4.6,4.6,4.3],
      slot: 'wall2',
      face: {
        style: 'mill',
        bay: 6,
        w: 0.7,
        h: 0.3,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        trim: 'b3ab9e',
        frame: 'ddd9ce'
      },
      base: { h: 1.4, out: 0.35 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.5, gap: 1.2000000000000002, h: 1 } }
    },
    {
      of: { rect: [8.7,9.7,27,9.4,-46] },
      h: 9.2,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 0.95,
        h: 0.45,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        trim: 'b3ab9e',
        frame: 'ddd9ce'
      },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 50, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [0.4,22,6.4,9,-46] },
      y: 0.02,
      h: 10.2,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 0.95,
        h: 0.45,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        trim: 'b3ab9e',
        frame: 'ddd9ce'
      },
      roof: { type: 'gable', pitch: 52, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [20.8,-0.4,7.4,9.6,-46] },
      y: 0.04,
      h: 10.2,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 0.95,
        h: 0.45,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        trim: 'b3ab9e',
        frame: 'ddd9ce'
      },
      roof: { type: 'gable', pitch: 52, over: 0.15, verge: 'stepped' }
    },
    {
      of: { ring: [[18.6,-1.4],[8.8,-11.6],[2.6,-5.6],[12.4,4.6]] },
      h: 8.6,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 0.95,
        h: 0.45,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        trim: 'b3ab9e',
        frame: 'ddd9ce'
      },
      roof: { type: 'gable', pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { ring: [[0.2,-19.8],[-5.3,-25.1],[-15.2,-15],[-9.7,-9.7]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.4, w: 0.8, h: 0.4, surround: 'lintel', lights: [2,2], trim: 'b3ab9e', frame: 'ddd9ce' },
      roof: { type: 'gable', pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { ring: [[-10.4,-10.4],[-15.4,-15.4],[-25.6,-1.6],[-20.4,3.3]] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.4, w: 0.8, h: 0.4, surround: 'lintel', lights: [2,2], trim: 'b3ab9e', frame: 'ddd9ce' },
      roof: { type: 'gable', pitch: 46, over: 0.15, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'gable', mass: 6, edge: 1, u: 0.5, w: 6, h: 4.6, rise: 3, out: 0.3, window: false },
    { t: 'door', mass: 6, edge: 1, u: 0.5, w: 3, h: 3.4, head: 'round', surround: true, color: '1e1a16' },
    { t: 'wall', path: [[-23,0.8],[-16.4,7.1],[-9.4,14],[-2.4,20.6]], h: 3.2, thick: 0.9, color: '908a80' },
    {
      t: 'tower',
      at: [-24.4,-0.6],
      r: 2,
      n: 'round',
      h: 5,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 4.2,
      topColor: '545a62'
    },
    {
      t: 'tower',
      at: [2.6,25.3],
      r: 1.5,
      n: 'round',
      h: 11.5,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 3.1500000000000004,
      topColor: '545a62'
    },
    {
      t: 'tower',
      at: [17.4,6.4],
      r: 1.4,
      n: 'round',
      h: 12,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 2.94,
      topColor: '545a62'
    },
    { t: 'dormers', mass: 1, edges: 'all', bay: 4.2, w: 1.2, h: 1.7, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[1.6,16.8,16.4,1.8,0.9,-46],[8.7,9.7,17,1.8,0.9,-46],[15.6,2.6,16.6,1.8,0.9,-46],[21,-0.6,17.2,1.6,0.9,44],[0.4,22,17,1.6,0.9,44],[10,-3.6,15.6,1.4,0.8,44]]
    },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 1.4, h: 2.5, head: 'round' }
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
