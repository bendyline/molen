// Cathedral of the Most Holy Trinity, Waterford: Waterford's Catholic cathedral: a grey limestone classical front of tall engaged columns under a deep cornice and a triangular pediment with carving and statues, three doors, pedimented niches above them and a plain broad nave behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_the_most_holy_trinity_waterford',
  title: 'Cathedral of the Most Holy Trinity, Waterford',
  anchor: [-7.11113414,52.26150724],
  heading: 97.12501635,
  description: 'Waterford\'s Catholic cathedral: a grey limestone classical front of tall engaged columns under a deep cornice and a triangular pediment with carving and statues, three doors, pedimented niches above them and a plain broad nave behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8a296', trim: 'c4beb0', roof: '5a5c60', base: '858076', glass: '2b323a', door: '472c20' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.1,3,23.6,41.2,0] },
      h: 13.4,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.8, h: 0.56, sillAt: 0.3, lights: [2,5] },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.18 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 90, maxGable: 26 }
    },
    {
      of: { rect: [-0.2,0.8,32.6,23,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.56, sillAt: 0.3, lights: [2,5] },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [-0.6,-19,16,9,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.8, h: 0.56, sillAt: 0.3, lights: [2,5] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  parts: [
    { t: 'box', at: [-0.1,12.1,24.150000000000002], size: [24.6,1.5,1.1], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-0.1,13.6,24.25], size: [25.2,0.45,1.5], color: 'c4beb0', deg: 0 },
    { t: 'box', at: [-11.299999999999999,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [-11.299999999999999,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'box', at: [-7.1,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [-7.1,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'box', at: [-3.1,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [-3.1,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'box', at: [2.9,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [2.9,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'box', at: [6.9,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [6.9,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'box', at: [11.1,0,24.150000000000002], size: [1.5,2.4,1.1], color: '969084', deg: 0 },
    { t: 'column', at: [11.1,24.200000000000003], y: 2.4, h: 9.7, r: 0.55, order: 'ionic' },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 5.4, head: 'round', hood: 'pediment' },
    { t: 'door', mass: 0, edge: 0, x: 2.9000000000000004, w: 1.9, h: 3.8, hood: 'pediment' },
    { t: 'door', mass: 0, edge: 0, x: 20.700000000000003, w: 1.9, h: 3.8, hood: 'pediment' },
    { t: 'window', mass: 0, edge: 0, x: 6.800000000000001, y: 2.6, w: 1.5, h: 3.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 16.8, y: 2.6, w: 1.5, h: 3.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 2.9000000000000004, y: 7.8, w: 1.4, h: 2.8 },
    { t: 'sheet', color: 'c4beb0', faces: [[[-10.1,10.8,23.76],[-7.9,10.8,23.76],[-9,11.5,23.76]]] },
    { t: 'window', mass: 0, edge: 0, x: 6.800000000000001, y: 7.8, w: 1.4, h: 2.8 },
    {
      t: 'sheet',
      color: 'c4beb0',
      faces: [[[-6.199999999999999,10.8,23.76],[-3.9999999999999996,10.8,23.76],[-5.1,11.5,23.76]]]
    },
    { t: 'window', mass: 0, edge: 0, x: 11.8, y: 7.8, w: 1.4, h: 2.8 },
    { t: 'sheet', color: 'c4beb0', faces: [[[-1.2000000000000002,10.8,23.76],[1,10.8,23.76],[-0.1,11.5,23.76]]] },
    { t: 'window', mass: 0, edge: 0, x: 16.8, y: 7.8, w: 1.4, h: 2.8 },
    { t: 'sheet', color: 'c4beb0', faces: [[[3.8000000000000003,10.8,23.76],[6,10.8,23.76],[4.9,11.5,23.76]]] },
    { t: 'window', mass: 0, edge: 0, x: 20.700000000000003, y: 7.8, w: 1.4, h: 2.8 },
    { t: 'sheet', color: 'c4beb0', faces: [[[7.700000000000001,10.8,23.76],[9.9,10.8,23.76],[8.8,11.5,23.76]]] },
    { t: 'sheet', color: 'b9b3a4', faces: [[[-6.1,14.7,23.8],[5.9,14.7,23.8],[-0.1,17.4,23.8]]] },
    { t: 'statue', at: [-11.5,23.700000000000003], y: 14.2, h: 2, pedestal: [0.8,0.5], color: 'c4beb0' },
    { t: 'statue', at: [-0.1,23.700000000000003], y: 19.2, h: 2, pedestal: [0.8,0.5], color: 'c4beb0' },
    { t: 'statue', at: [11.3,23.700000000000003], y: 14.2, h: 2, pedestal: [0.8,0.5], color: 'c4beb0' }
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
