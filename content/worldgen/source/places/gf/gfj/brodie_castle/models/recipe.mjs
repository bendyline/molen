// Brodie Castle: Brodie Castle: a harled Z-plan tower house with a corbelled tower at one end, a slender conical turret beside it, ranges with crow-stepped gables and slate roofs with many chimney stacks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brodie_castle',
  title: 'Brodie Castle',
  anchor: [-3.70890307,57.59847944],
  heading: -36.86989765,
  description: 'Brodie Castle: a harled Z-plan tower house with a corbelled tower at one end, a slender conical turret beside it, ranges with crow-stepped gables and slate roofs with many chimney stacks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'cdbba4', trim: 'b5a58e', roof: '4a4e55', base: '9a8c78', glass: '333c46', door: '4a3424' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-20.9,15.2,10.6,11.2,0] },
      h: 15.8,
      floors: [3.8,4,4,4],
      face: { style: 'tudor', bay: 3.4, w: 1, h: 0.45, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da', n: 2 },
      color: 'c9a88c',
      base: { h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-21.4,22.6,5.4,5,0] },
      y: 0.01,
      h: 15.2,
      floors: [3.8,3.8,3.8,3.8],
      face: { style: 'tudor', bay: 3.4, w: 0.9, h: 0.4, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da', n: 1 },
      color: 'c9a88c',
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-5.6,16.4,20.6,9.8,0] },
      h: 11.2,
      floors: [3.8,3.8,3.6],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da' },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-2.6,19,6,6,0] },
      y: 0.02,
      h: 11.9,
      floors: [3.8,4,4.1],
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 3,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'b9a890',
        frame: 'e8e4da',
        n: 1,
        lights: [4,3]
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [3.4,19,5.8,5.8,0] },
      y: 0.03,
      h: 11.6,
      floors: [3.8,3.9,3.9],
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 2.8,
        h: 0.55,
        head: 'flat',
        surround: 'flat',
        trim: 'b9a890',
        frame: 'e8e4da',
        n: 1,
        lights: [4,3]
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-7.5,-5,8,34,0] },
      h: 10.4,
      floors: [3.6,3.6,3.2],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da' },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [1.2,-21.6,26,7.4,0] },
      y: 0.02,
      h: 10,
      floors: [3.4,3.4,3.2],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da' },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [14.8,-10.4,22,9,0] },
      y: 0.01,
      h: 8.2,
      floors: [4.1,4.1],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da' },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 48, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-0.8,-3,9,15,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'b9a890', frame: 'e8e4da' },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.15, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'box', at: [-21.6,16.8,14], size: [5,2.6,6], color: 'c9a88c', deg: 0, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-24.4,19.4,17.2],[-21.6,22,17],[-21.6,22,11],[-24.4,19.4,11]],
        [[-21.6,22,17],[-18.8,19.4,17.2],[-18.8,19.4,11],[-21.6,22,11]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'c9a88c',
      faces: [[[-24.1,19.4,17],[-19.1,19.4,17],[-21.6,22,17]],[[-19.1,19.4,11],[-24.1,19.4,11],[-21.6,22,11]]]
    },
    { t: 'box', at: [-23.700000000000003,19.749999999999996,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'box', at: [-19.5,19.749999999999996,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'box', at: [-23,20.4,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'box', at: [-20.200000000000003,20.4,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'box', at: [-22.3,21.049999999999997,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'box', at: [-20.900000000000002,21.049999999999997,17], size: [0.6,0.6,0.5], color: 'c9a88c', deg: 0 },
    { t: 'turned', at: [-16,20.4], slot: 'wall', color: 'cdbba4', layers: [[7.3,0.595],[9,1.7],[20.4,1.7]] },
    { t: 'turned', at: [-16,20.4], slot: 'roof', color: '4a4e55', layers: [[20.4,2.006],[27,0.08]] },
    { t: 'finial', at: [-16,20.4], y: 26.8, h: 1.4, kind: 'spire', color: '3c4046' },
    {
      t: 'turned',
      at: [-10.4,11.8],
      slot: 'wall',
      color: 'cdbba4',
      layers: [[9.6,0.48999999999999994],[11,1.4],[18,1.4]]
    },
    { t: 'turned', at: [-10.4,11.8], slot: 'roof', color: '4a4e55', layers: [[18,1.652],[22.2,0.08]] },
    { t: 'finial', at: [-10.4,11.8], y: 22, h: 1.4, kind: 'spire', color: '3c4046' },
    { t: 'turned', at: [-25.7,9.9], slot: 'wall', color: 'c9a88c', layers: [[11.9,0.385],[13,1.1],[17.4,1.1]] },
    { t: 'turned', at: [-25.7,9.9], slot: 'roof', color: '4a4e55', layers: [[17.4,1.298],[20,0.08]] },
    { t: 'finial', at: [-25.7,9.9], y: 19.8, h: 1.4, kind: 'spire', color: '3c4046' },
    { t: 'dormers', mass: 2, edge: 0, n: 2, x: 0, w: 1.6, h: 1.8, roof: 'gable' },
    { t: 'door', mass: 2, edge: 0, x: 2.4, w: 1.4, h: 2.4, head: 'round' },
    { t: 'bay', mass: 6, edge: 2, x: 6, w: 4.2, depth: 1.4, y: 0, h: 7.4, floors: 2, shape: 'cant', roof: 'flat' },
    {
      t: 'chimneys',
      at: [[-14,16.4,19.6,1.6,0.8],[0.4,17,19.4,0.9,1],[-7.5,2,18,0.8,1.6],[-7.5,-15,17.8,0.8,1.6],[6,-21.6,16,1.6,0.8],[18,-10.4,15.4,1.6,0.8],[-20,10,21.6,1.8,0.9]],
      color: 'b9a488'
    }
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
