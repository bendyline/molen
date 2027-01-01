// Andrew J. Landrum House: Small Gothic Revival cottage in pale grey boards: a steep central gable with a pointed window and white bargeboards over a porch of slender posts, with side gables and brown shingle roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'andrew_j_landrum_house',
  title: 'Andrew J. Landrum House',
  anchor: [-121.94574975,37.34624095],
  heading: 65.225,
  description: 'Small Gothic Revival cottage in pale grey boards: a steep central gable with a pointed window and white bargeboards over a porch of slender posts, with side gables and brown shingle roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'c4c4b6', trim: 'f4f2ea', roof: '4c3a32', base: 'a8a89c', glass: '2a2e34', door: 'd8d8ce' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [3.7,0,7,9.8,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'victorian', bay: 3, w: 1, h: 0.62, sillAt: 0.2, frame: 'f4f2ea', trim: 'f4f2ea' },
      faces: { "1": { style: 'victorian', bay: 6, w: 1, h: 0.62, sillAt: 0.2, frame: 'f4f2ea', trim: 'f4f2ea', n: 2, edge: 0.6 } },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.4, dir: 90, gableColor: 'c4c4b6' }
    },
    {
      of: { rect: [-4.3,-0.9,9,7.8,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: { style: 'victorian', bay: 3, w: 1, h: 0.62, sillAt: 0.2, frame: 'f4f2ea', trim: 'f4f2ea' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.35, dir: 0, gableColor: 'c4c4b6' }
    },
    {
      of: { rect: [-7.1,3.8,3.6,1.8,0] },
      y: 0.04,
      h: 3.8,
      floors: 1,
      face: { style: 'victorian', bay: 3, w: 1, h: 0.62, sillAt: 0.2, frame: 'f4f2ea', trim: 'f4f2ea' },
      base: { h: 0.9, out: 0.1 },
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [5.2,0,4.2,4.6,0] },
      y: 4.6,
      h: 0.9,
      face: 'blank',
      roof: { type: 'gable', pitch: 58, over: 0.35, dir: 0, gableColor: 'c4c4b6' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 1, y: -0.35, w: 1.05, h: 2.3, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 4.9, w: 0.9, h: 1.9, head: 'pointed' },
    { t: 'window', mass: 0, edge: 2, y: 4.9, w: 0.9, h: 1.9, head: 'pointed' },
    { t: 'door', mass: 0, edge: 1, w: 1.2, h: 2.8, y: 0.9, head: 'round' },
    { t: 'box', at: [8,0,0], size: [1.7,0.9,4.2], color: 'b8b8ac', deg: 0 },
    { t: 'turned', at: [8.65,-1.95], layers: [[0.9,0.09],[3.8,0.09]], n: 8, color: 'f4f2ea' },
    { t: 'turned', at: [8.65,-0.85], layers: [[0.9,0.09],[3.8,0.09]], n: 8, color: 'f4f2ea' },
    { t: 'turned', at: [8.65,0.85], layers: [[0.9,0.09],[3.8,0.09]], n: 8, color: 'f4f2ea' },
    { t: 'turned', at: [8.65,1.95], layers: [[0.9,0.09],[3.8,0.09]], n: 8, color: 'f4f2ea' },
    { t: 'box', at: [8.15,3.8,0], size: [1.6,0.45,4.4], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [8.15,4.25,0], size: [1.75,0.14,4.55], color: '4c3a32', deg: 0 },
    { t: 'box', at: [8.65,1.7,-1.4], size: [0.08,0.1,1.1], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [8.65,1.7,1.4], size: [0.08,0.1,1.1], color: 'f4f2ea', deg: 0 },
    { t: 'steps', mass: 0, edge: 1, w: 1.6, h: 0.9, n: 5 },
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[7.55,5.3500000000000005,-2.8],[7.55,9.55,0],0.11],
        [[7.55,9.55,0],[7.55,5.3500000000000005,2.8],0.11],
        [[7.55,8.25,-0.9],[7.55,8.25,0.9],0.07],
        [[7.55,8.25,0],[7.55,10.450000000000001,0],0.08]
      ]
    },
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      x: 6,
      w: 5.3,
      depth: 1.6,
      y: 0.9,
      h: 2.7,
      bay: 1.75,
      beam: 0.3,
      rise: 0.35,
      rail: true,
      color: 'f4f2ea'
    },
    { t: 'door', mass: 1, edge: 0, u: 0.7, w: 1, h: 2.3, y: 0.9 },
    { t: 'chimneys', at: [[-3.5,-0.9,9,0.6,0.6]], color: '8a4a38' }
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
