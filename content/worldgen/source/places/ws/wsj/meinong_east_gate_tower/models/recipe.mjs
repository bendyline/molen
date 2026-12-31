// Meinong East Gate Tower: Gate of two grey piers over a road, carrying an open red-columned pavilion with an orange tile roof and swallowtail ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meinong_east_gate_tower',
  title: 'Meinong East Gate Tower',
  anchor: [120.5488391,22.8956269],
  heading: -51.34,
  description: 'Gate of two grey piers over a road, carrying an open red-columned pavilion with an orange tile roof and swallowtail ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9b978c', trim: 'b7b1a2', base: '8d897e', roof: 'b8503a', glass: '30343a' },
  mat: { wall: 'concrete_plain', roof: 'tile_ceramic' },
  ground: false,
  masses: [
    {
      of: { ring: [[-1.75,-2.3],[-3.1,-2.3],[-3.1,2.3],[-1.75,2.3]] },
      h: 4.6,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[3.1,-2.3],[1.75,-2.3],[1.75,2.3],[3.1,2.3]] },
      h: 4.6,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[3.2,-2.5],[-3.2,-2.5],[-3.2,2.5],[3.2,2.5]] },
      y: 4.6,
      h: 0.8,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[2.9,-2.2],[-2.9,-2.2],[-2.9,2.2],[2.9,2.2]] },
      y: 8.05,
      h: 0.45,
      color: 'c9c4b4',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 0.7, lift: 0.6 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: [0,1,2,3], y: 0.8 },
    { t: 'column', at: [-2.55,-1.9], y: 5.4, h: 2.7, r: 0.15, color: 'bfb8a6' },
    { t: 'column', at: [-2.55,1.9], y: 5.4, h: 2.7, r: 0.15, color: 'bfb8a6' },
    { t: 'column', at: [-1,-1.9], y: 5.4, h: 2.7, r: 0.15, color: 'a52a20' },
    { t: 'column', at: [-1,1.9], y: 5.4, h: 2.7, r: 0.15, color: 'a52a20' },
    { t: 'column', at: [1,-1.9], y: 5.4, h: 2.7, r: 0.15, color: 'a52a20' },
    { t: 'column', at: [1,1.9], y: 5.4, h: 2.7, r: 0.15, color: 'a52a20' },
    { t: 'column', at: [2.55,-1.9], y: 5.4, h: 2.7, r: 0.15, color: 'bfb8a6' },
    { t: 'column', at: [2.55,1.9], y: 5.4, h: 2.7, r: 0.15, color: 'bfb8a6' },
    { t: 'boxes', slot: 'wall', color: '9b978c', at: [[-1.75,5.4,0,0.9,2.66,0.3],[1.75,5.4,0,0.9,2.66,0.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a52a20',
      at: [[-1.75,6,0.19,0.45,1.7,0.08],[1.75,6,0.19,0.45,1.7,0.08],[-1.75,6,-0.19,0.45,1.7,0.08],[1.75,6,-0.19,0.45,1.7,0.08],[0,7.6,2.27,1.6,0.55,0.1]]
    },
    { t: 'ridge', at: [0,0], deg: 0, w: 4.6, y: 9.75, h: 0.4, tail: 1, color: 'd8d2c4' },
    { t: 'ridge', at: [0,0], deg: 0, w: 4.2, y: 10.12, h: 0.18, tail: 1.1, color: '2f5f96' },
    { t: 'boxes', slot: 'trim', color: 'b8503a', at: [[0,10.3,0,0.5,0.45,0.25]] }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
