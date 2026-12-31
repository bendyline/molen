// Lom Stave Church: Tarred timber stave church with stacked shingle roofs, dragon heads on the gables and a tall needle spire over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lom_stave_church',
  title: 'Lom Stave Church',
  anchor: [8.566051,61.8398],
  heading: 66,
  description: 'Tarred timber stave church with stacked shingle roofs, dragon heads on the gables and a tall needle spire over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '6b4430', trim: '4a3224', roof: '6e665c', base: '8a867c', glass: '2c2a2c', door: '3a261a' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_log' },
  masses: [
    {
      of: { rect: [-0.4,3.6,8.4,16.4,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.3 },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [0.2,-1.6,20.6,6.4,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'chalet', bay: 4, w: 0.9, h: 0.3 },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [-0.4,-7.4,10.6,9,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.7 },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [-0.4,0.5,6.2,19,0] },
      y: 5.6,
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.5, h: 0.35 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, over: 0.45, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [-0.4,-1.6,15,5.6,0] },
      y: 5.6,
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, over: 0.45, verge: 'board' }
    },
    {
      of: { circle: [-0.4,-11.9,2.8,10,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'cone', rise: 3.6 }
    },
    {
      of: { rect: [0.2,12.8,4.2,2.8,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, over: 0.45, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [-10.6,-1.6,1.6,3,0] },
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, over: 0.45, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 6, edge: 0, w: 1.5, h: 2.5, head: 'round', color: '2a1a12' },
    { t: 'box', slot: 'wall', at: [-0.4,11.6,-1.6], size: [3.6,6.2,3.6] },
    { t: 'turned', at: [-0.4,-1.6], slot: 'roof', n: 4, deg: 45, layers: [[16.8,3.4],[18.4,2.2]] },
    { t: 'turned', at: [-0.4,-1.6], slot: 'wall', color: '8a6440', n: 8, deg: 22.5, layers: [[18.2,1.7],[20.4,1.7]] },
    {
      t: 'turned',
      at: [-0.4,-1.6],
      slot: 'roof',
      color: '7a6a54',
      n: 8,
      deg: 22.5,
      layers: [[20.2,2.05],[23,1.25],[34.5,0.07]]
    },
    { t: 'turned', at: [-2.2,-3.4], slot: 'roof', color: '574638', n: 4, layers: [[16.6,0.45],[19,0.45],[21.8,0.05]] },
    { t: 'turned', at: [1.4,-3.4], slot: 'roof', color: '574638', n: 4, layers: [[16.6,0.45],[19,0.45],[21.8,0.05]] },
    { t: 'turned', at: [-2.2,0.2], slot: 'roof', color: '574638', n: 4, layers: [[16.6,0.45],[19,0.45],[21.8,0.05]] },
    { t: 'turned', at: [1.4,0.2], slot: 'roof', color: '574638', n: 4, layers: [[16.6,0.45],[19,0.45],[21.8,0.05]] },
    { t: 'finial', at: [-0.4,34.3,-1.6], h: 2, kind: 'vane', color: '33302c' },
    { t: 'turned', at: [-0.4,-11.9], slot: 'wall', n: 8, layers: [[7.6,0.8],[9.6,0.8]] },
    { t: 'turned', at: [-0.4,-11.9], slot: 'roof', n: 8, layers: [[9.6,1.1],[12.4,0.06]] },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[-0.4,14.299999999999999,10],[-0.4,15.299999999999999,10.7],0.16],
        [[-0.4,15.299999999999999,10.7],[-0.4,15.4,11.4],0.11],
        [[-0.4,15.4,11.4],[-0.4,15.95,11.6],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[-0.4,14.299999999999999,-9],[-0.4,15.299999999999999,-9.7],0.16],
        [[-0.4,15.299999999999999,-9.7],[-0.4,15.4,-10.4],0.11],
        [[-0.4,15.4,-10.4],[-0.4,15.95,-10.6],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[-7.9,12.899999999999999,-1.6],[-8.6,13.899999999999999,-1.6],0.16],
        [[-8.6,13.899999999999999,-1.6],[-9.3,14,-1.6],0.11],
        [[-9.3,14,-1.6],[-9.5,14.549999999999999,-1.6],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[7.1,12.899999999999999,-1.6],[7.8,13.899999999999999,-1.6],0.16],
        [[7.8,13.899999999999999,-1.6],[8.5,14,-1.6],0.11],
        [[8.5,14,-1.6],[8.7,14.549999999999999,-1.6],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[-0.4,7.8999999999999995,11.9],[-0.4,8.899999999999999,12.6],0.16],
        [[-0.4,8.899999999999999,12.6],[-0.4,9,13.3],0.11],
        [[-0.4,9,13.3],[-0.4,9.549999999999999,13.5],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[-10.1,8.7,-1.6],[-10.8,9.7,-1.6],0.16],
        [[-10.8,9.7,-1.6],[-11.5,9.8,-1.6],0.11],
        [[-11.5,9.8,-1.6],[-11.7,10.35,-1.6],0.07]
      ]
    },
    {
      near: 1,
      t: 'rods',
      color: '2f241c',
      lines: [
        [[10.5,8.7,-1.6],[11.2,9.7,-1.6],0.16],
        [[11.2,9.7,-1.6],[11.9,9.8,-1.6],0.11],
        [[11.9,9.8,-1.6],[12.1,10.35,-1.6],0.07]
      ]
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
