// Cloyne Cathedral: St Colman's Cathedral, Cloyne: a low medieval cathedral of rough grey limestone with steep slate roofs crossing each other, gabled transepts and choir with stepped lancet windows, lean-to aisles and a small cross on the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cloyne_cathedral',
  title: 'Cloyne Cathedral',
  anchor: [-8.11938538,51.86173567],
  heading: 92.86240523,
  description: 'St Colman\'s Cathedral, Cloyne: a low medieval cathedral of rough grey limestone with steep slate roofs crossing each other, gabled transepts and choir with stepped lancet windows, lean-to aisles and a small cross on the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b8880', roof: '555a60', trim: 'aba698', base: '77746c', glass: '333a42', door: '4a3a30' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.1,10,10.2,31.6,0] },
      y: 0,
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '8b8880', verge: 'coped' },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [-0.1,-1.3,31.4,9.6,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: '8b8880', verge: 'coped' },
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { rect: [0.3,-15,9.8,20.4,0] },
      y: 0.04,
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '8b8880', verge: 'coped' },
      faces: { "2": 'blank' }
    },
    {
      of: { rect: [-7.5,14.8,4.8,22,0] },
      y: 0.06,
      h: 4.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 30 }
    },
    {
      of: { rect: [7.4,14.8,4.8,22,0] },
      y: 0.08,
      h: 4.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, pitch: 30 }
    },
    {
      of: { rect: [-9,-19,9,8.4,0] },
      y: 0.1,
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1, h: 0.6, sillAt: 0.22, frame: 'aba698', surround: 'arch', trim: 'aba698' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: '8b8880', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, x: 3.5999999999999996, y: 3, w: 0.85, h: 4.6, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 0, edge: 0, x: 5.1, y: 3, w: 0.85, h: 5.6, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 0, edge: 0, x: 6.6, y: 3, w: 0.85, h: 4.6, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 1, x: 3.3, y: 2.6, w: 0.85, h: 4.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 1, x: 4.8, y: 2.6, w: 0.85, h: 5.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 1, x: 6.3, y: 2.6, w: 0.85, h: 4.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 3, x: 3.3, y: 2.6, w: 0.85, h: 4.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 3, x: 4.8, y: 2.6, w: 0.85, h: 5.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 1, edge: 3, x: 6.3, y: 2.6, w: 0.85, h: 4.4, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 2, edge: 2, x: 3.4000000000000004, y: 2.4, w: 0.85, h: 4.2, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 2, edge: 2, x: 4.9, y: 2.4, w: 0.85, h: 5.2, head: 'pointed', frame: 'aba698' },
    { t: 'window', mass: 2, edge: 2, x: 6.4, y: 2.4, w: 0.85, h: 4.2, head: 'pointed', frame: 'aba698' },
    { t: 'door', mass: 3, edge: 0, w: 1.6, h: 2.8, head: 'pointed' },
    { t: 'finial', at: [-15.6,-1.3], y: 13, kind: 'cross', h: 1.1 },
    { t: 'finial', at: [-0.1,25.7], y: 13.7, kind: 'cross', h: 1.1 },
    { t: 'box', at: [-5.2,0,25.9], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [5,0,25.9], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [-15.9,0,3.6], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [-15.9,0,-6.2], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [15.6,0,3.6], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [15.6,0,-6.2], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [-4.5,0,-25.3], size: [0.8,6,0.8], color: '8b8880' },
    { t: 'box', at: [5.2,0,-25.3], size: [0.8,6,0.8], color: '8b8880' }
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
