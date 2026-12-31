// Convent of Santa Clara of Gandia: The Convent of Santa Clara in Gandia: its church with a raised white gable, a small round window and a stone arched door on the street, joined to plain two storey convent ranges with tile roofs around an enclosed yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'convent_of_santa_clara_of_gandia',
  title: 'Convent of Santa Clara of Gandia',
  anchor: [-0.1777028,38.9672295],
  heading: 128,
  description: 'The Convent of Santa Clara in Gandia: its church with a raised white gable, a small round window and a stone arched door on the street, joined to plain two storey convent ranges with tile roofs around an enclosed yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e1d4', roof: 'a0644e', trim: 'b7a887', base: '9d9076', glass: '39404a', door: '5a3d28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-2.2,24.5,13.4,33.4,0] },
      h: 11.4,
      floors: 1,
      color: 'e6e1d4',
      face: { style: 'arched', bay: 8, w: 1, h: 0.3, sillAt: 0.56, frame: 'd8d0bc' },
      faces: { "0": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'b7a887',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.3, gableColor: 'e6e1d4' }
    },
    {
      of: { rect: [-15,19.5,12.2,46,0] },
      h: 8.4,
      floors: 2,
      color: 'd3bd94',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [11.6,1,14.2,11,0] },
      h: 8.4,
      floors: 2,
      color: 'd3bd94',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.03
    },
    {
      of: { rect: [14.5,27.5,9,27,0] },
      h: 8,
      floors: 2,
      color: 'e6e1d4',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.04
    },
    {
      of: { rect: [-19,-19,7.4,30,0] },
      h: 7.4,
      floors: 2,
      color: 'd3bd94',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.05
    },
    {
      of: { rect: [-19.6,-38,5.6,8.6,0] },
      h: 6.4,
      floors: 2,
      color: 'd3bd94',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.06
    },
    {
      of: { rect: [-2,1,14,11,0] },
      h: 8.6,
      floors: 2,
      color: 'd3bd94',
      face: { style: 'georgian', bay: 4.6, w: 0.9, h: 0.4, sillAt: 0.34, frame: 'd8d0bc', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.07
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.16,0.98],[0.2,0.8],[0.6,0.55],[0.72,0.3],[1,0.22]],
      w: 13.4,
      h: 5,
      thick: 0.6,
      finial: 'cross',
      color: 'e6e1d4'
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'round', surround: 'arch' },
    { t: 'box', at: [-3.75,0,41.3], size: [0.45,3.2,0.3], color: 'b7a887' },
    { t: 'box', at: [-0.6500000000000001,0,41.3], size: [0.45,3.2,0.3], color: 'b7a887' },
    {
      t: 'rods',
      near: 1,
      color: 'b7a887',
      lines: [
        [[-3.75,3.2,41.35],[-3.674137600257488,3.6789763412811687,41.35],0.2],
        [[-3.674137600257488,3.6789763412811687,41.35],[-3.4539763412811686,4.111067141053334,41.35],0.2],
        [[-3.4539763412811686,4.111067141053334,41.35],[-3.1110671410533337,4.453976341281169,41.35],0.2],
        [[-3.1110671410533337,4.453976341281169,41.35],[-2.6789763412811687,4.674137600257488,41.35],0.2],
        [[-2.6789763412811687,4.674137600257488,41.35],[-2.2,4.75,41.35],0.2],
        [[-2.2,4.75,41.35],[-1.7210236587188317,4.674137600257488,41.35],0.2],
        [[-1.7210236587188317,4.674137600257488,41.35],[-1.288932858946667,4.453976341281169,41.35],0.2],
        [[-1.288932858946667,4.453976341281169,41.35],[-0.9460236587188318,4.111067141053334,41.35],0.2],
        [[-0.9460236587188318,4.111067141053334,41.35],[-0.7258623997425122,3.6789763412811687,41.35],0.2],
        [[-0.7258623997425122,3.6789763412811687,41.35],[-0.6500000000000001,3.2,41.35],0.2]
      ]
    },
    { t: 'rose', mass: 0, edge: 0, y: 11.2, r: 0.8, petals: 6 },
    { t: 'window', mass: 0, edge: 0, x: 3.1, y: 6.4, w: 0.7, h: 2.2, frame: 'b7a887' },
    { t: 'window', mass: 0, edge: 0, x: 10.3, y: 6.4, w: 0.7, h: 2.2, frame: 'b7a887' },
    { t: 'box', at: [-2.2,14.4,27], size: [2.6,2.6,0.6], color: 'e6e1d4', near: 1 },
    { t: 'box', at: [-2.2,17,27], size: [3,0.3,0.9], color: 'a0644e', near: 1 },
    { t: 'box', at: [-2.2,15,27.33], size: [0.9,1.4,0.1], color: '2a2420', near: 1 }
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
