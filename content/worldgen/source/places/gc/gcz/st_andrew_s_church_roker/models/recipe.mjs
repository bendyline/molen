// St Andrew's Church, Roker: Arts and Crafts church of rough pale stone: a massive square tower over the east end with octagonal corner turrets and arched belfry openings, and a wide low nave with broad traceried windows between buttresses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_andrew_s_church_roker',
  title: 'St Andrew\'s Church, Roker',
  anchor: [-1.37096835,54.92747588],
  heading: 92.6025622,
  description: 'Arts and Crafts church of rough pale stone: a massive square tower over the east end with octagonal corner turrets and arched belfry openings, and a wide low nave with broad traceried windows between buttresses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9c8c70', trim: 'b9aa8c', base: '857860', roof: '6a625a', glass: '2e3640', door: '3a2a1c' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[13,-17.2],[-9.9,-17.2],[-9.9,26.4],[13,26.4]] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 8.4, w: 4.6, h: 0.66, sillAt: 0.24, lights: [5,3], head: 'segment' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, dir: 90, over: 0.3, verge: 'coped', maxGable: 26 }
    },
    {
      of: { ring: [[13.3,-17],[-13,-17],[-13,-6],[13.3,-6]] },
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 3.4, h: 0.55 },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.3, verge: 'coped', maxGable: 20 },
      y: 0.02
    },
    {
      of: { ring: [[8.8,-26.4],[-3.8,-26.4],[-3.8,-16],[8.8,-16]] },
      h: 25,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.3 },
      cornice: 'band',
      quoins: 'b9aa8c',
      y: 0.02,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.8, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 2.2, w: 8, h: 8.5, head: 'pointed', lights: [7,4] },
    { t: 'window', mass: 2, edge: 0, y: 3, w: 4.6, h: 9, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 2, edge: 1, y: 9, w: 2.6, h: 5, head: 'pointed' },
    { t: 'window', mass: 2, edge: 3, y: 9, w: 2.6, h: 5, head: 'pointed' },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.3412698412698413,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.5,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.6587301587301587,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.3076923076923077,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.5,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.6923076923076923,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      u: 0.3412698412698413,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      u: 0.5,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      u: 0.6587301587301587,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.3076923076923077,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.5,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.6923076923076923,
      y: 19.6,
      w: 1.3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [1,4],
      glass: '2a2620'
    },
    {
      t: 'turned',
      at: [-3.8,-26.4],
      n: 8,
      slot: 'wall',
      layers: [[0,1.7],[14,1.45],[14.4,1.25],[26.6,1.25],[26.9,1.5],[28.4,1.5]]
    },
    { t: 'turned', at: [-3.8,-26.4], n: 8, slot: 'trim', layers: [[28.4,1.62],[28.9,1.62],[29.1,0.9]] },
    {
      t: 'turned',
      at: [8.8,-26.4],
      n: 8,
      slot: 'wall',
      layers: [[0,1.7],[14,1.45],[14.4,1.25],[26.6,1.25],[26.9,1.5],[28.4,1.5]]
    },
    { t: 'turned', at: [8.8,-26.4], n: 8, slot: 'trim', layers: [[28.4,1.62],[28.9,1.62],[29.1,0.9]] },
    {
      t: 'turned',
      at: [-3.8,-16],
      n: 8,
      slot: 'wall',
      layers: [[0,1.7],[14,1.45],[14.4,1.25],[26.6,1.25],[26.9,1.5],[28.4,1.5]]
    },
    { t: 'turned', at: [-3.8,-16], n: 8, slot: 'trim', layers: [[28.4,1.62],[28.9,1.62],[29.1,0.9]] },
    {
      t: 'turned',
      at: [8.8,-16],
      n: 8,
      slot: 'wall',
      layers: [[0,1.7],[14,1.45],[14.4,1.25],[26.6,1.25],[26.9,1.5],[28.4,1.5]]
    },
    { t: 'turned', at: [8.8,-16], n: 8, slot: 'trim', layers: [[28.4,1.62],[28.9,1.62],[29.1,0.9]] },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 8.4, w: 1.1, d: 1.2, h: 8 },
    { t: 'door', mass: 1, edge: 2, u: 0.12, w: 1.6, h: 2.8, head: 'pointed', surround: 'arch' }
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
