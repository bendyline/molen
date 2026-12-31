// Woodspring Priory: Woodspring Priory near Kewstoke: the church with its tall square tower, pierced parapet and traceried windows, its nave long ago made into a farmhouse under a grey slate roof, and a lower stone range with orange tiles and an outside stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodspring_priory',
  title: 'Woodspring Priory',
  anchor: [-2.9448174,51.3907584],
  heading: 0.164404,
  description: 'Woodspring Priory near Kewstoke: the church with its tall square tower, pierced parapet and traceried windows, its nave long ago made into a farmhouse under a grey slate roof, and a lower stone range with orange tiles and an outside stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.11,-1.3],[-6.92,-10.12],[-31.72,-4.03],[-30.64,2]]}], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'a79e8a', trim: 'bfb6a0', roof: '5b6069', roof2: 'b0603f', base: '7f776a', glass: '2e383f', door: '5a6a56' },
  mat: { wall: 'stone_limestone', roof: 'slate', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-3.6,-3.2,13,9,0] },
      h: 7.6,
      floors: [3.8,3.8],
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.48 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-2.2,4.8,15.6,7,0] },
      y: 0.02,
      h: 7.4,
      floors: [3.6,3.8],
      face: { style: 'gothic', bay: 4.6, w: 1.3, h: 0.5 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [5.4,-5.2,6,6.4,0] },
      y: 0.04,
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped' }
    },
    {
      of: 'plan',
      y: 0.06,
      h: 4.8,
      floors: [2.4,2.4],
      face: { style: 'slits', bay: 3.4, w: 0.8, h: 0.42 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, color: 'b0603f', cap: 'b0603f', slot: 'roof2', over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [5.6,1.4],
      w: 5.8,
      h: 21,
      y: 0.02,
      stages: [1.8,0.9,1.1],
      shrink: 0.96,
      belfry: { n: 1, w: 1.5, h: 0.66, head: 'pointed' },
      buttress: 0.7,
      quoins: true,
      top: 'crenel',
      crenel: { w: 0.4, gap: 0.3, h: 0.9 },
      pinnacles: false
    },
    { t: 'window', mass: 1, edge: 0, u: 0.72, y: 1.6, w: 2.6, h: 4.4, lights: [4,5] },
    { t: 'door', mass: 1, edge: 0, u: 0.2, w: 1.4, h: 2.4, head: 'pointed' },
    { t: 'window', mass: 2, edge: 1, y: 2.4, w: 2, h: 3.2 },
    { t: 'chimneys', at: [[-9.2,-3.2,14,0.9,1.4,0]], pots: 2 },
    {
      t: 'boxes',
      at: [[-22,0,2.6,0.46,0.34,1.5,0],[-21.55,0,2.6,0.46,0.68,1.5,0],[-21.1,0,2.6,0.46,1.02,1.5,0],[-20.65,0,2.6,0.46,1.36,1.5,0],[-20.2,0,2.6,0.46,1.7000000000000002,1.5,0],[-19.75,0,2.6,0.46,2.04,1.5,0],[-19.3,0,2.6,0.46,2.3800000000000003,1.5,0],[-18.85,0,2.6,0.46,2.72,1.5,0]],
      color: 'b3ac9b'
    },
    { t: 'boxes', at: [[-17.9,0,2.2,1.5,2.7,1.7,0]], color: 'b3ac9b' },
    { t: 'boxes', at: [[-17.9,2.7,1.55,1,1.9,0.12,0]], color: '7a6448' }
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
