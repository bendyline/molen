// The Warehouse Studio: The Warehouse Studio at Powell and Columbia Streets in Vancouver: old dark red brick warehouses, a three storey corner block and a two storey range with a stepped parapet, piers and a dark carriage door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_warehouse_studio',
  title: 'The Warehouse Studio',
  anchor: [-123.1019726,49.2829796],
  heading: -88.452,
  description: 'The Warehouse Studio at Powell and Columbia Streets in Vancouver: old dark red brick warehouses, a three storey corner block and a two storey range with a stepped parapet, piers and a dark carriage door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-18.29,6.51],[18.34,6.3],[18.18,-6.36],[-18.26,-6.74]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7a463a', trim: '8a7263', roof: '5a5a58', base: '6e6258', glass: '3a3a38', door: '1f2220' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 3,
      face: { style: 'victorian', bay: 3.6, w: 1.1, head: 'segment' },
      faces: { "1": 'blank' },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,14.8,36.6,16.6] },
      h: 8.4,
      floors: 2,
      face: 'blank',
      cornice: 'corbel',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [18.35,-3.6],
      deg: -90,
      y: 5,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,-3.6],
      deg: -90,
      y: 8.7,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    { t: 'box', at: [18.38,0.2,-3.6], size: [0.1,3.1,1.3], slot: 'door' },
    {
      t: 'window',
      at: [18.35,0],
      deg: -90,
      y: 5,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,0],
      deg: -90,
      y: 8.7,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    { t: 'box', at: [18.38,0.2,0], size: [0.1,3.1,1.3], slot: 'door' },
    {
      t: 'window',
      at: [18.35,3.7],
      deg: -90,
      y: 5,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,3.7],
      deg: -90,
      y: 8.7,
      w: 1.1,
      h: 2.2,
      lights: [2,3],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    { t: 'box', at: [18.38,0.2,3.7], size: [0.1,3.1,1.3], slot: 'door' },
    { t: 'box', at: [18.400000000000002,0,20.1], size: [0.14,3.5,4.6], slot: 'door' },
    {
      t: 'window',
      at: [18.35,15.9],
      deg: -90,
      y: 0.8,
      w: 1.9,
      h: 2.8,
      lights: [2,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,13.6],
      deg: -90,
      y: 0.8,
      w: 1.9,
      h: 2.8,
      lights: [2,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,11.3],
      deg: -90,
      y: 0.8,
      w: 1.9,
      h: 2.8,
      lights: [2,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    { t: 'box', at: [18.400000000000002,0,8.4], size: [0.14,3.6,2], slot: 'door' },
    { t: 'box', at: [18.5,0,17.05], size: [0.35,4.1,0.45], color: '82503f' },
    { t: 'box', at: [18.5,0,14.75], size: [0.35,4.1,0.45], color: '82503f' },
    { t: 'box', at: [18.5,0,12.45], size: [0.35,4.1,0.45], color: '82503f' },
    { t: 'box', at: [18.5,0,10.15], size: [0.35,4.1,0.45], color: '82503f' },
    {
      t: 'window',
      at: [18.35,20.6],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,17.6],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,15.3],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,13],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,10.7],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    {
      t: 'window',
      at: [18.35,8.4],
      deg: -90,
      y: 5.4,
      w: 1.5,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      frame: '2c2420',
      surround: 'lintel'
    },
    { t: 'box', at: [18.45,4.1,14.7], size: [0.4,0.35,16.6], slot: 'trim' },
    { t: 'box', at: [18.42,5.1,14.7], size: [0.3,0.2,16.6], slot: 'trim' },
    { t: 'box', at: [18.1,8.9,14.7], size: [0.45,0.8,9], slot: 'wall' },
    { t: 'box', at: [18.1,9.7,14.7], size: [0.45,0.6,4.6], slot: 'wall' },
    { t: 'box', at: [18.150000000000002,10.3,14.7], size: [0.55,0.16,4.9], slot: 'trim' },
    { t: 'box', at: [19,4.2,22.2], size: [1,3.2,0.16], color: '1d1d1d' }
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
