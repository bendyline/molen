// Linkoping Cathedral: Long Gothic hall church of grey-brown stone under one green copper roof, with polygonal east chapels and slender turrets and a tall west tower with a green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'link_ping_cathedral',
  title: 'Linkoping Cathedral',
  anchor: [15.6175138,58.4112459],
  heading: 73,
  description: 'Long Gothic hall church of grey-brown stone under one green copper roof, with polygonal east chapels and slender turrets and a tall west tower with a green spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.4,
    z: -61.4,
    step: 6,
    nx: 10,
    h: [-4,-3.7,-3.4,-3,-2.7,-2.4,-2.1,-1.8,-1.5,-1.3,-3.8,-3.4,-3.1,-2.7,-2.3,-1.9,-1.7,-1.4,-1.1,-0.9,-3.6,-3.2,-2.8,-2.4,-2,-1.6,-1.3,-1,-0.7,-0.5,-3.4,-2.9,-2.5,-2.1,-1.7,-1.3,-0.9,-0.6,-0.4,-0.1,-3.1,-2.7,-2.2,-1.7,-1.3,-0.9,-0.5,-0.3,0,0.3,-2.9,-2.5,-2,-1.5,-1,-0.6,-0.2,0.1,0.3,0.6,-2.7,-2.2,-1.7,-1.2,-0.7,-0.3,0,0.3,0.6,0.8,-2.5,-2,-1.5,-1.1,-0.6,-0.2,0.2,0.5,0.8,1,-2.3,-1.8,-1.3,-0.9,-0.5,0,0.4,0.7,0.9,1.1,-2.1,-1.7,-1.1,-0.6,-0.2,0.1,0.5,0.8,1.1,1.3,-2,-1.5,-1,-0.5,-0.1,0.3,0.6,0.9,1.2,1.4,-1.8,-1.3,-0.8,-0.4,0.1,0.4,0.7,1,1.3,1.5,-1.5,-1.1,-0.7,-0.2,0.2,0.5,0.8,1.1,1.3,1.6,-1.4,-1,-0.5,-0.1,0.3,0.6,0.9,1.1,1.4,1.6,-1.3,-0.8,-0.5,-0.1,0.3,0.6,0.9,1.2,1.4,1.6,-1.3,-0.8,-0.4,-0.1,0.3,0.6,0.9,1.2,1.4,1.6,-1.2,-0.8,-0.4,0,0.3,0.6,0.9,1.2,1.4,1.5,-1,-0.6,-0.3,0,0.3,0.6,0.9,1.2,1.4,1.5,-1,-0.6,-0.2,0,0.3,0.6,0.9,1.2,1.3,1.4,-1,-0.6,-0.3,0,0.3,0.6,0.9,1.1,1.2,1.4,-1,-0.6,-0.3,0,0.3,0.6,0.8,1,1.2,1.4,-1,-0.7,-0.4,-0.1,0.2,0.5,0.7,0.9,1.1,1.3]
  }
};

const design = {
  front: 8,
  gutter: false,
  tone: { wall: 'a5957c', trim: 'b6a78e', roof: '6f9a87', base: '8c8070', glass: '38434c', door: '4a3124', gold: 'd0a33c' },
  mat: { wall: 'stone_limestone', roof: 'metal_copper', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.25,1.6,34.2,75.6,0] },
      h: 19,
      floors: 1,
      face: { style: 'gothic', bay: 9.2, w: 3.6, h: 0.72, sillAt: 0.2, lights: [3,3] },
      base: { h: 1.6, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { ring: [[16.6,-35.5],[16.4,-43.2],[13.3,-50.6],[4.5,-55.8],[-5.4,-56],[-13,-50.8],[-17.3,-43.4],[-17.3,-35.5]] },
      h: 21,
      floors: 1,
      face: { style: 'gothic', bay: 8.4, w: 2.8, h: 0.72, sillAt: 0.18, lights: [3,3] },
      base: { h: 1.6, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 },
      y: 0.02
    },
    {
      of: { circle: [-0.4,-46.5,8.4,8,22.5] },
      h: 25,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 11, finial: 'cross' },
      y: 0.03
    },
    {
      of: { circle: [-11,-43.5,6.2,8,22.5] },
      h: 23,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 9 },
      y: 0.04
    },
    {
      of: { circle: [10.6,-43.5,6.2,8,22.5] },
      h: 23,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 9 },
      y: 0.05
    },
    {
      of: { rect: [-0.3,46.2,16.4,15.4,0] },
      h: 22,
      face: 'blank',
      base: { h: 1.6, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'none' },
      y: 0.06
    },
    {
      of: { rect: [-12.6,45,9.2,13,0] },
      h: 19,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.6, h: 0.7, sillAt: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' },
      y: 0.07
    },
    {
      of: { rect: [12.1,45,9.2,13,0] },
      h: 19,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.6, h: 0.7, sillAt: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' },
      y: 0.08
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 9.2, w: 1.7, d: 1.9, h: 18.6, pinnacle: 2.4 },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 19, h: 1.1, kind: 'stone', near: 2 },
    { t: 'buttresses', mass: 1, edges: 'all', n: 1, w: 1.3, d: 1.4, h: 20.4, pinnacle: 2.6 },
    {
      t: 'tower',
      at: [-10.2,-38],
      w: 5.2,
      n: 8,
      h: 33,
      stages: [2.4,1],
      belfry: { n: 1, w: 1, h: 0.5 },
      buttress: false,
      top: 'spire',
      topH: 14,
      topColor: '6f9a87',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [9.8,-38],
      w: 5.2,
      n: 8,
      h: 33,
      stages: [2.4,1],
      belfry: { n: 1, w: 1, h: 0.5 },
      buttress: false,
      top: 'spire',
      topH: 14,
      topColor: '6f9a87',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-0.3,46.2],
      w: 14.6,
      h: 57,
      stages: [2.1,1.3,1],
      shrink: 0.95,
      belfry: { n: 2, w: 2.4, h: 0.72 },
      clock: { r: 1.9 },
      buttress: true,
      pinnacles: 11,
      top: 'spire',
      topH: 47,
      topColor: '6f9a87',
      finial: 'cross',
      finialH: 3
    },
    { t: 'turned', at: [-5.6,40.9], n: 8, layers: [[56,1.25],[63,1.15],[72,0.05]], slot: 'roof' },
    { t: 'turned', at: [5,40.9], n: 8, layers: [[56,1.25],[63,1.15],[72,0.05]], slot: 'roof' },
    { t: 'turned', at: [-5.6,51.5], n: 8, layers: [[56,1.25],[63,1.15],[72,0.05]], slot: 'roof' },
    { t: 'turned', at: [5,51.5], n: 8, layers: [[56,1.25],[63,1.15],[72,0.05]], slot: 'roof' },
    { t: 'sheet', faces: [[[-4.3,57,52.7],[3.7,57,52.7],[-0.3,66,52.7]]], slot: 'wall' },
    { t: 'sheet', faces: [[[6.2,57,42.2],[6.2,57,50.2],[6.2,66,46.2]]], slot: 'wall' },
    { t: 'sheet', faces: [[[-6.8,57,42.2],[-6.8,57,50.2],[-6.8,66,46.2]]], slot: 'wall' },
    { t: 'sheet', faces: [[[-4.3,57,39.7],[3.7,57,39.7],[-0.3,66,39.7]]], slot: 'wall' },
    { t: 'portal', at: [-0.3,54.1], deg: 0, w: 8.6, h: 8.2, d: 1.4, rise: 4.8, doorW: 4.2, doorH: 4.4 },
    {
      t: 'sheet',
      one: false,
      faces: [[[-2.1,5,55.62],[1.5,5,55.62],[1.5,6.2,55.62],[-0.3,8,55.62],[-2.1,6.2,55.62]]],
      color: 'd0a33c',
      slot: 'gold'
    },
    { t: 'window', mass: 5, edge: 0, w: 4.6, h: 7, y: 13.4, head: 'pointed', lights: [4,3], surround: 'arch' },
    { t: 'portal', at: [17.9,14], deg: -90, w: 6.4, h: 7.4, d: 1.8, rise: 4.4, doorW: 3, doorH: 4.6 },
    { t: 'portal', at: [-18.4,14], deg: 90, w: 6.4, h: 7.4, d: 1.8, rise: 4.4, doorW: 3, doorH: 4.6 }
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
