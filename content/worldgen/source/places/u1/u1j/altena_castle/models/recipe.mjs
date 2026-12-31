// Altena Castle: Hill castle above the Lenne: grey-brown rubble-stone ranges with steep slate roofs and stepped gables round narrow courts, a tall turreted main tower with a dark spire and a massive round tower with a pointed slate roof at the southern end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'altena_castle',
  title: 'Altena Castle',
  anchor: [7.67513,51.29994],
  heading: 350,
  description: 'Hill castle above the Lenne: grey-brown rubble-stone ranges with steep slate roofs and stepped gables round narrow courts, a tall turreted main tower with a dark spire and a massive round tower with a pointed slate roof at the southern end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[20.49,8.67],[21.58,10],[22.33,8.99],[21.35,8.06],[21.06,-16.07],[21.81,-17.07],[20.8,-17.82],[20.02,-16.63],[14.36,-15.73],[7.45,-15.24],[7.6,5.44],[5.51,5.46],[5.54,8.5],[7.45,8.45],[7.54,9.04]]
    }
  ],
  parts: [],
  ground: {
    x: -31.8,
    z: -55.9,
    step: 6,
    nx: 12,
    h: [-3.1,-2.4,-2.1,-1.9,-2,-2.1,-2.6,-3.2,-4,-5,-6.1,-7.3,-3,-2.2,-1.9,-1.7,-1.8,-2,-2.7,-3.3,-4.2,-5.2,-6.4,-7.6,-2.9,-2.2,-1.8,-1.5,-1.7,-2,-2.7,-3.4,-4.4,-5.5,-6.7,-8,-2.8,-2,-1.6,-1.4,-1.6,-2,-2.7,-3.6,-4.6,-5.8,-7.1,-8.4,-2.6,-1.8,-1.3,-1.2,-1.4,-1.9,-2.7,-3.7,-4.9,-6.1,-7.5,-8.9,-2.4,-1.6,-1,-1,-1.1,-1.7,-2.6,-3.7,-5,-6.4,-7.8,-9.3,-2.1,-1.3,-0.5,-0.6,-0.7,-1.5,-2.4,-3.7,-5.1,-6.6,-8.1,-9.6,-1.8,-0.9,-0.1,-0.1,-0.2,-1.1,-2,-3.5,-4.9,-6.5,-8.1,-9.8,-1.4,-0.4,0.4,0.5,0.3,-0.6,-1.7,-3.2,-4.7,-6.4,-8.2,-10,-0.9,0.2,0.9,1.1,0.9,0,-1.1,-2.6,-4.3,-6.1,-8,-9.9,-0.3,1,1.7,2,1.6,0.9,-0.4,-2.1,-3.9,-5.8,-7.7,-9.7,0.4,1.8,2.5,2.9,2.5,1.8,0.4,-1.2,-3.1,-5.1,-7.2,-9.3,1.1,2.7,3.3,3.9,3.5,2.9,1.4,-0.3,-2.3,-4.3,-6.5,-8.7,1.9,3.5,4.2,4.9,4.4,3.9,2.4,0.8,-1.3,-3.3,-5.6,-7.9,2.7,4.2,5.1,5.7,5.4,4.8,3.4,1.8,-0.2,-2.3,-4.6,-6.8,3.4,5,6.1,6.5,6.3,5.7,4.4,2.8,0.8,-1.3,-3.5,-5.7,4,5.5,6.7,7.2,7.2,6.5,5.4,3.8,1.9,-0.2,-2.4,-4.5,4.6,6.1,7.4,7.8,7.9,7.2,6.3,4.7,2.9,0.9,-1.3,-3.2,5,6.4,7.8,8.2,8.5,7.8,7.1,5.6,3.9,1.9,-0.1,-2,5.1,6.7,8.1,8.5,8.8,8.3,7.6,6.2,4.7,2.8,1,-0.9,5,6.6,7.9,8.5,8.8,8.5,8,6.8,5.4,3.7,1.9,0.1,4.8,6.5,7.6,8.3,8.6,8.5,7.9,7,5.7,4.2,2.6,0.9]
  }
};

const design = {
  front: 3,
  tone: { wall: '9a8a74', wall2: 'e8e2d4', trim: 'c2b49a', roof: '464b55', base: '877866', glass: '2e353c', door: '4a3022' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.5 },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, maxGable: 20, over: 0.3, verge: 'stepped' }
    },
    {
      of: { rect: [-15.6,3.6,6.8,20,0] },
      h: 11.5,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.52 },
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.3, verge: 'stepped' }
    },
    {
      of: { rect: [-16.4,-30,11.4,17,0] },
      h: 13,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.52 },
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3, verge: 'stepped' }
    },
    {
      of: { rect: [-5,-44,9.8,15,0] },
      h: 12,
      floors: 3,
      face: { style: 'lancet', bay: 3.6, w: 1, h: 0.62 },
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-11,-16,15,11,0] },
      near: 1,
      h: 12,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.1 },
      roof: { type: 'hip', pitch: 52, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [4.6,24,8.6,28,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.1, h: 0.5 },
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [9.6,12,9,6,0] },
      near: 1,
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1 },
      roof: { type: 'gable', pitch: 48, over: 0.3 }
    },
    {
      of: { rect: [0,56,13,9.4,0] },
      near: 1,
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1 },
      roof: { type: 'hip', pitch: 45 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-13,-14],
      w: 8,
      h: 28,
      stages: [4,1.3],
      shrink: 0.98,
      belfry: { n: 2, w: 0.8, h: 0.55, head: 'round' },
      pinnacles: 5.5,
      top: 'spire',
      topH: 11,
      topColor: '3f434d',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [-4.8,39],
      r: 6,
      n: 16,
      h: 27,
      stages: [2.5,1.4,1],
      faces: {  },
      belfry: { n: 1, w: 0.9, h: 0.5, head: 'round' },
      cornice: 'corbel',
      top: 'cone',
      topH: 11,
      topColor: '464b55',
      finial: 'spire'
    },
    {
      t: 'tower',
      near: 1,
      at: [14,-28],
      r: 2.4,
      n: 8,
      h: 17,
      stages: [2,1],
      belfry: { n: 1, w: 0.6, h: 0.5 },
      top: 'cone',
      topH: 5,
      topColor: '464b55',
      finial: 'ball'
    },
    { t: 'turret', near: 1, mass: 2, corner: 0, w: 3.2, h: 16, y: 0, top: 'cone', topH: 5 },
    { t: 'dormers', mass: 0, edges: [3,9], bay: 4, w: 1.2, h: 1.3, roof: 'gable' },
    { t: 'dormers', mass: 2, edges: [1,3], bay: 4, w: 1.2, h: 1.3, roof: 'gable' },
    { t: 'wall', near: 1, path: [[14,8],[24,18],[18,40],[9,52]], thick: 1.6, h: 6, crenel: { w: 1.2, gap: 0.8, h: 0.8 } },
    { t: 'wall', near: 1, path: [[-19,14],[-14,34],[-10,38]], thick: 1.6, h: 7 },
    { t: 'wall', near: 1, path: [[-23,-42],[-27,-24],[-19,-7]], thick: 1.4, h: 5 },
    { t: 'gate', near: 1, at: [-1,49], w: 7, h: 6.5, thick: 2, arches: [{"w":3,"h":4}], deg: 20 }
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
