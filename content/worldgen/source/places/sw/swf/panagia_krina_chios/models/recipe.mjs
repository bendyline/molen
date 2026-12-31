// Panagia Krina, Chios: Panagia Krina on Chios: a small Byzantine church of banded brick and stone with tiers of blind arches, three rounded apses, crossing low tile roofs and a very tall drum with narrow arched windows under a shallow tiled dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_krina_chios',
  title: 'Panagia Krina, Chios',
  anchor: [26.08150864,38.31612707],
  heading: 114.77514057,
  description: 'Panagia Krina on Chios: a small Byzantine church of banded brick and stone with tiers of blind arches, three rounded apses, crossing low tile roofs and a very tall drum with narrow arched windows under a shallow tiled dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ad7458', trim: 'c2a283', roof: 'a96249', base: '94826c', glass: '2c2724', door: '5a3c2a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [0.2,-0.9,8.6,9.2,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.45, h: 0.4, sillAt: 0.3, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [0.2,-0.8,11.8,4.8,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.45, h: 0.42, sillAt: 0.3, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [0.2,5.2,10.6,3.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 0.45, h: 0.45, sillAt: 0.24, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 21, over: 0.25 }
    },
    {
      of: { apse: [0.2,-5.4,2.1,270,8,0.3] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.4, h: 0.45, sillAt: 0.3, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { apse: [-2.9,-5.4,1.15,270,6,0.3] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 1.4, w: 0.3, h: 0.4, sillAt: 0.3, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.18 }
    },
    {
      of: { apse: [3.3,-5.4,1.15,270,6,0.3] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 1.4, w: 0.3, h: 0.4, sillAt: 0.3, lights: [1,4], surround: 'arch', trim: 'c2a283' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.18 }
    },
    {
      of: { circle: [0.2,-0.8,2.65,12,15] },
      y: 6.6,
      h: 4.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.4,
        n: 1,
        w: 0.55,
        h: 0.66,
        sillAt: 0.18,
        edge: 0.1,
        lights: [1,4],
        surround: 'arch',
        trim: 'c2a283'
      },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [1,2,3.9], h: 0.14, out: 0.04, color: 'c2a283' },
    { t: 'bands', mass: 1, edges: 'all', ys: [1,2,3.9], h: 0.14, out: 0.04, color: 'c2a283' },
    { t: 'bands', mass: 2, edges: 'all', ys: [1,2], h: 0.14, out: 0.04, color: 'c2a283' },
    {
      t: 'arcade',
      mass: 0,
      edges: [1,3],
      depth: 0,
      thick: 0.22,
      h: 5.6,
      bay: 3,
      w: 2.4,
      open: 5,
      head: 'round',
      color: 'ad7458',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 1,
      edges: [1,3],
      depth: 0,
      thick: 0.22,
      h: 6,
      bay: 4.6,
      w: 3.6,
      open: 5.5,
      head: 'round',
      color: 'ad7458',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 2,
      edges: [0],
      depth: 0,
      thick: 0.22,
      h: 4.4,
      bay: 2.6,
      w: 2,
      open: 3.8,
      head: 'round',
      color: 'ad7458',
      roof: 0
    },
    { t: 'turned', at: [0.2,-0.8], layers: [[10,2.72],[10.2,2.72]], n: 12, color: 'c2a283', deg: 15 },
    {
      t: 'turned',
      at: [0.2,-0.8],
      layers: [[11,2.95],[11.25,2.9],[11.9,2.1],[12.4,1],[12.55,0.12]],
      n: 12,
      color: 'a96249',
      deg: 15
    },
    {
      t: 'rods',
      color: 'd8d2c4',
      lines: [
        [[0.2,12.5,-0.8],[0.2,13.2,-0.8],0.12],
        [[0.0040000000000000036,12.975999999999999,-0.8],[0.396,12.975999999999999,-0.8],0.11]
      ]
    },
    { t: 'door', mass: 2, edge: 0, w: 1.3, h: 2.4, head: 'round' }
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
