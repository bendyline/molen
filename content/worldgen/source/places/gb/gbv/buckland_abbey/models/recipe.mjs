// Buckland Abbey: Buckland Abbey, the house of Sir Francis Drake: grey stone ranges made from a monastery church, with a tall square battlemented tower, a great blocked arch below it, a gabled bay with a pointed window, steep slate roofs and many chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'buckland_abbey',
  title: 'Buckland Abbey',
  anchor: [-4.13361015,50.48116039],
  heading: 65.556,
  description: 'Buckland Abbey, the house of Sir Francis Drake: grey stone ranges made from a monastery church, with a tall square battlemented tower, a great blocked arch below it, a gabled bay with a pointed window, steep slate roofs and many chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '928a7c', trim: 'bcb19a', roof: '56585c', base: '7a7468', glass: '2e363e', door: '3a2a20' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.1,-13.4,39,10.6,0] },
      h: 8.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'bcb19a',
        frame: 'e8e4da',
        lights: [3,3]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, gableColor: '928a7c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-9.5,5.5,10.8,27,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'bcb19a',
        frame: 'e8e4da',
        lights: [3,3]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, gableColor: '928a7c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-0.9,3.4,6.4,5.6,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'bcb19a',
        frame: 'e8e4da',
        lights: [3,3]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, gableColor: '928a7c', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-2,-13.6,9.6,11.6,0] },
      h: 19,
      floors: [4,4,4,4,3],
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.1,
        h: 0.5,
        head: 'flat',
        surround: 'hood',
        trim: 'bcb19a',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-18,7.6,6.4,0] },
      h: 9,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'bcb19a',
        frame: 'e8e4da',
        lights: [3,3]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, gableColor: '928a7c', verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'bcb19a',
      lines: [
        [[-5.6,0,-19.55],[-5.6,7,-19.55],0.3],
        [[-5.6,7,-19.55],[-4.4,9.8,-19.55],0.3],
        [[-4.4,9.8,-19.55],[-2,12,-19.55],0.3],
        [[-2,12,-19.55],[0.4,9.8,-19.55],0.3],
        [[0.4,9.8,-19.55],[1.6,7,-19.55],0.3],
        [[1.6,7,-19.55],[1.6,0,-19.55],0.3]
      ]
    },
    { t: 'window', mass: 3, edge: 2, y: 4, w: 2.4, h: 4.4, head: 'pointed' },
    { t: 'window', mass: 4, edge: 2, y: 3.6, w: 2.6, h: 3.8, head: 'pointed' },
    { t: 'door', mass: 4, edge: 2, w: 1.4, h: 2.5, head: 'pointed' },
    {
      t: 'chimneys',
      at: [[6,-13.4,15.6,1,0.8,0],[12,-13.4,15.6,1,0.8,0],[17,-13.4,14.8,1.6,0.8,0],[-9.5,2,13.6,0.8,1,0],[-9.5,13,13.6,0.8,1,0],[-17,-13.4,15,0.8,1,0]]
    },
    { t: 'dormers', mass: 0, edge: 2, n: 8, w: 1.1, h: 1.2, in: 0.6, roof: 'gable' }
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
