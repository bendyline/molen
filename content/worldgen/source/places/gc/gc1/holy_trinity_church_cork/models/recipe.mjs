// Holy Trinity Church, Cork: Holy Trinity Church on the quay in Cork: a pale limestone front with three tall pointed porch arches, octagonal pinnacle turrets and an open lantern tower ending in a slender stone spire, before a long slate-roofed nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_church_cork',
  title: 'Holy Trinity Church, Cork',
  anchor: [-8.47081891,51.89588987],
  heading: 0,
  description: 'Holy Trinity Church on the quay in Cork: a pale limestone front with three tall pointed porch arches, octagonal pinnacle turrets and an open lantern tower ending in a slender stone spire, before a long slate-roofed nave.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b7b4aa', trim: 'cbc8bd', roof: '4c535c', base: '85837b', door: '54352a', glass: '2c333b' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,-3.6,11,45.6,0] },
      h: 14,
      floors: 2,
      face: { style: 'lancet', bay: 3.8, w: 1.2, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [-7.4,-0.2,4,36,0] },
      y: 0.02,
      h: 7.5,
      floors: 1,
      face: { style: 'lancet', bay: 3.8, w: 1.5, h: 0.66, sillAt: 0.18 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 180 }
    },
    {
      of: { rect: [7.4,-0.2,4,36,0] },
      y: 0.02,
      h: 7.5,
      floors: 1,
      face: { style: 'lancet', bay: 3.8, w: 1.5, h: 0.66, sillAt: 0.18 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 0 }
    },
    {
      of: { rect: [0.6,20.4,17,3,0] },
      y: 0.02,
      h: 12.5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0.6,24,7.6,7,0] },
      y: 13.4,
      h: 9.6,
      floors: 1,
      base: false,
      face: { style: 'lancet', bay: 3, w: 1.6, h: 0.75, sillAt: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0.6,25.3],
      deg: 0,
      w: 7.4,
      h: 14,
      thick: 4.4,
      arches: [{"w":4.6,"h":12,"head":"pointed"}],
      trim: 'cbc8bd'
    },
    {
      t: 'gate',
      at: [-5.6,23.8],
      deg: 0,
      w: 4.8,
      h: 10,
      thick: 3.4,
      arches: [{"w":2.8,"h":7.8,"head":"pointed"}],
      trim: 'cbc8bd'
    },
    {
      t: 'gate',
      at: [6.8,23.8],
      deg: 0,
      w: 4.8,
      h: 10,
      thick: 3.4,
      arches: [{"w":2.8,"h":7.8,"head":"pointed"}],
      trim: 'cbc8bd'
    },
    { t: 'window', at: [0.6,21.92], deg: 0, y: 4.2, w: 3.6, h: 6.4, head: 'pointed', lights: [3,4] },
    { t: 'door', at: [0.6,21.94], deg: 0, w: 2.4, h: 3.6, head: 'pointed' },
    { t: 'door', at: [-5.6,21.94], deg: 0, w: 1.7, h: 3.4, head: 'pointed' },
    { t: 'door', at: [6.8,21.94], deg: 0, w: 1.7, h: 3.4, head: 'pointed' },
    {
      t: 'turned',
      at: [-3.4,27.6],
      layers: [[0,0.75],[22.5,0.7124999999999999],[22.85,0.9750000000000001],[23.3,0.9750000000000001]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [-3.4,27.6], layers: [[23.3,0.6375],[26.7,0.05]], color: 'cbc8bd', n: 6 },
    {
      t: 'turned',
      at: [4.6,27.6],
      layers: [[0,0.75],[22.5,0.7124999999999999],[22.85,0.9750000000000001],[23.3,0.9750000000000001]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [4.6,27.6], layers: [[23.3,0.6375],[26.7,0.05]], color: 'cbc8bd', n: 6 },
    {
      t: 'turned',
      at: [-3.2,20.9],
      layers: [[13,0.65],[22.5,0.6174999999999999],[22.85,0.8450000000000001],[23.3,0.8450000000000001]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [-3.2,20.9], layers: [[23.3,0.5525],[26.7,0.05]], color: 'cbc8bd', n: 6 },
    {
      t: 'turned',
      at: [4.4,20.9],
      layers: [[13,0.65],[22.5,0.6174999999999999],[22.85,0.8450000000000001],[23.3,0.8450000000000001]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [4.4,20.9], layers: [[23.3,0.5525],[26.7,0.05]], color: 'cbc8bd', n: 6 },
    {
      t: 'turned',
      at: [-8.2,25.3],
      layers: [[0,0.7],[12.4,0.6649999999999999],[12.75,0.9099999999999999],[13.200000000000001,0.9099999999999999]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [-8.2,25.3], layers: [[13.200000000000001,0.595],[16.6,0.05]], color: 'cbc8bd', n: 6 },
    {
      t: 'turned',
      at: [9.4,25.3],
      layers: [[0,0.7],[12.4,0.6649999999999999],[12.75,0.9099999999999999],[13.200000000000001,0.9099999999999999]],
      color: 'b7b4aa',
      n: 8
    },
    { t: 'turned', at: [9.4,25.3], layers: [[13.200000000000001,0.595],[16.6,0.05]], color: 'cbc8bd', n: 6 },
    { t: 'turned', at: [3.0500000000000003,24], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [2.3324116139070417,25.73241161390704], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [0.6000000000000001,26.45], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [-1.1324116139070415,25.73241161390704], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [-1.85,24], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [-1.132411613907042,22.26758838609296], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [0.5999999999999995,21.55], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [2.332411613907041,22.267588386092957], layers: [[23,0.34],[30.4,0.3]], color: 'cbc8bd', n: 4 },
    { t: 'turned', at: [3.9,24], layers: [[23,0.3],[27.5,0.28],[30.5,0.03]], color: 'b7b4aa', n: 4 },
    { t: 'turned', at: [0.6000000000000002,27.3], layers: [[23,0.3],[27.5,0.28],[30.5,0.03]], color: 'b7b4aa', n: 4 },
    { t: 'turned', at: [-2.6999999999999997,24], layers: [[23,0.3],[27.5,0.28],[30.5,0.03]], color: 'b7b4aa', n: 4 },
    { t: 'turned', at: [0.5999999999999994,20.7], layers: [[23,0.3],[27.5,0.28],[30.5,0.03]], color: 'b7b4aa', n: 4 },
    { t: 'turned', at: [0.6,24], layers: [[30,2.7],[30.4,3],[31.2,3]], color: 'b7b4aa', n: 8 },
    {
      t: 'turned',
      at: [3.0020867845293457,24.994976924149235],
      layers: [[31,0.35],[34.6,0.03]],
      color: 'cbc8bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.39497692414923335,26.402086784529345],
      layers: [[31,0.35],[34.6,0.03]],
      color: 'cbc8bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.802086784529346,23.00502307585077],
      layers: [[31,0.35],[34.6,0.03]],
      color: 'cbc8bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [1.594976924149234,21.597913215470655],
      layers: [[31,0.35],[34.6,0.03]],
      color: 'cbc8bd',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [0.6,24], layers: [[31.2,2.2],[44,0.2],[45,0.12]], color: 'cbc8bd', n: 8 },
    { t: 'box', at: [0.6,45,24], size: [0.168,1.7999999999999998,0.168], color: '3a3a38', near: 1 },
    { t: 'box', at: [0.6,46.08,24], size: [0.96,0.168,0.20800000000000002], color: '3a3a38', near: 1 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 3.8, w: 0.5, d: 0.7, h: 6.5 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 3.8, w: 0.5, d: 0.7, h: 6.5 }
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
