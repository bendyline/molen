// Old Tai O Police Station: The 1902 police station on the headland at Tai O, now the Tai O Heritage Hotel: a long white two-storey block ringed by arched verandas, under a dark tiled hip roof, with a glazed roof room at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_tai_o_police_station',
  title: 'Old Tai O Police Station',
  anchor: [113.85376365,22.25324246],
  heading: -1.909,
  description: 'The 1902 police station on the headland at Tai O, now the Tai O Heritage Hotel: a long white two-storey block ringed by arched verandas, under a dark tiled hip roof, with a glazed roof room at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'f2efe6', roof: '4f5154', base: 'aaa69c', glass: '3b474c', door: '2f4438' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    { of: { rect: [-0.1,0,30,7.7,-0.8] }, h: 8, hidden: true },
    {
      of: { rect: [-0.1,0,26.6,4.4,-0.8] },
      h: 8,
      floors: [4,4],
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.66, sillAt: 0.1, frame: '2f4438', surround: 'flat' },
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.1,0,30.2,7.9,-0.8] },
      y: 8,
      h: 0.45,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'hip', rise: 2.4, over: 0.5 }
    },
    {
      of: { rect: [18,0,5.6,6.4,-0.8] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 2, w: 1 },
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [18,0,5.2,6,-0.8] },
      y: 4,
      h: 3,
      floors: 1,
      face: { style: 'curtain', bay: 1.1, glass: '5a707a', frame: '4a3428' },
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 0, color: '8fa0a4' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edges: 'all',
      depth: 0,
      thick: 0.45,
      h: 4,
      bay: 3,
      w: 2.4,
      open: 3.3,
      head: 'round',
      color: 'e6e3da',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 0,
      edges: 'all',
      depth: 0,
      thick: 0.45,
      y: 4,
      h: 4,
      bay: 3,
      w: 2.3,
      open: 3.2,
      head: 'round',
      color: 'e6e3da',
      roof: 0
    },
    { t: 'bands', mass: 0, ys: [3.85], h: 0.3, out: 0.35, color: 'f2efe6' },
    {
      t: 'boxes',
      color: 'd8d5cc',
      at: [[-0.1,3.78,0,30,0.2,7.7,-0.8],[-0.1,7.75,0,30,0.2,7.7,-0.8],[-0.1,0,0,30.1,0.12,7.8,-0.8]]
    },
    { t: 'balustrade', mass: 0, edges: 'all', y: 4.15, h: 0.95, kind: 'iron' }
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
