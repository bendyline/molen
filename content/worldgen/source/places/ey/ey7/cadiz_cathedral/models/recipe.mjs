// Cádiz Cathedral: Cádiz Cathedral, the Santa Cruz sobre las Aguas: a curving baroque front of brown and white stone between two octagonal white bell towers with small domes, and a great dome of golden glazed tiles over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cadiz_cathedral',
  title: 'Cádiz Cathedral',
  anchor: [-6.295323,36.5289371],
  heading: 199,
  description: 'Cádiz Cathedral, the Santa Cruz sobre las Aguas: a curving baroque front of brown and white stone between two octagonal white bell towers with small domes, and a great dome of golden glazed tiles over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.4,-25.89],[6.97,-43.5],[-1.42,-47.97],[-8.38,-45.32],[-14.64,-46.55],[-15.01,-40.25],[-28.22,-26.31],[-26.34,-4.63],[-31.15,-0.18],[-31.25,12.8],[-25.5,19.2],[-24.83,33.68],[-32.28,38.53],[-27.41,48.27],[-10.54,43.48],[-7.61,48.31],[5.73,46.5],[11.38,43.03],[21.96,46.49],[32.09,41.99],[23.57,31.99],[22.79,15],[27.38,10.62],[25.63,1.85],[30.87,-4.27],[29.97,-26.81]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'ab9573',
    wall2: 'd8d0bd',
    roof: 'b4aa96',
    trim: 'd8d0bd',
    base: '8f8270',
    glass: '3b4350',
    door: '4a3424',
    gold: 'c29a45'
  },
  mat: { wall: 'stone_limestone', wall2: 'stone_limestone', roof: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: 2,
      face: { style: 'classical', bay: 7, w: 1.6, h: 0.34, sillAt: 0.36, frame: 'd8d0bd', head: 'round' },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd8d0bd',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [0,7,19,64,0] },
      y: 17,
      h: 8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 8, w: 2.6, h: 0.6, sillAt: 0.2, frame: 'b9b2a2' },
      cornice: 'classical',
      corniceColor: 'd8d0bd',
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.4, gableColor: 'd8d0bd' }
    },
    {
      of: { rect: [0,-13,55,18,0] },
      y: 17.02,
      h: 7.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 8, w: 2.6, h: 0.6, sillAt: 0.2, frame: 'b9b2a2' },
      cornice: 'classical',
      corniceColor: 'd8d0bd',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.4, gableColor: 'd8d0bd' }
    },
    {
      of: { rect: [0,45.6,22,5,0] },
      y: 0.05,
      h: 25,
      floors: [1.3,1],
      slot: 'wall2',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'd8d0bd',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,48.2,11,2,0] },
      y: 0.06,
      h: 19,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'd8d0bd',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [-24.6,41,12.4,12.4,0] },
      y: 0,
      h: 22,
      inset: 0.02,
      color: 'ab9573',
      top: 'd8d0bd',
      rows: [
        { y: 8, h: 2.6, w: 1.4, bay: 5.6, color: '3a3832', frame: 'd8d0bd' },
        { y: 15.5, h: 2.2, w: 1.4, bay: 5.6, color: '3a3832', frame: 'd8d0bd' }
      ]
    },
    { t: 'box', at: [-24.6,21.4,41], size: [13.6,1,13.6], color: 'd8d0bd' },
    { t: 'box', at: [-24.6,12.6,41], size: [12.9,0.45,12.9], color: 'd8d0bd', near: 1 },
    {
      t: 'prism',
      of: { circle: [-24.6,41,5.9,8,22.5] },
      y: 22.4,
      h: 8,
      inset: 0.02,
      color: 'd8d0bd',
      top: 'd8d0bd',
      rows: [{"y":2,"h":3.4,"w":1.5,"bay":4.4,"color":"3a3832","frame":"b9b2a2"}]
    },
    { t: 'prism', of: { circle: [-24.6,41,6.5,8,22.5] }, y: 30.4, h: 0.9, inset: 0, color: 'b9b2a2', top: 'b9b2a2' },
    {
      t: 'turned',
      at: [-20.44254210369921,42.7220754456429],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-22.877924554357097,45.15745789630079],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-26.322075445642906,45.15745789630079],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-28.757457896300792,42.72207544564291],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-28.757457896300792,39.2779245543571],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-26.32207544564291,36.84254210369921],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-22.877924554357097,36.84254210369921],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20.44254210369921,39.27792455435709],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-24.6,41], layers: [[31.3,3.2],[38.6,3.2]], color: 'b9b2a2', n: 4 },
    { t: 'prism', of: { circle: [-24.6,41,5.5,8,22.5] }, y: 38.6, h: 1.4, inset: 0, color: 'd8d0bd', top: 'b9b2a2' },
    { t: 'prism', of: { circle: [-24.6,41,6,8,22.5] }, y: 40, h: 0.6, inset: 0, color: 'b9b2a2', top: 'b9b2a2' },
    {
      t: 'dome',
      at: [-24.6,41],
      y: 40.6,
      r: 4.3,
      n: 8,
      drum: 2,
      rise: 4.4,
      shape: 'dome',
      ribs: 8,
      wins: 8,
      lantern: 2.4,
      finial: 'cross',
      color: 'd8d0bd',
      dome: 'd8d0bd',
      roofSlot: 'wall',
      near: 1
    },
    { t: 'prism', of: { circle: [-24.6,41,4.3,8,22.5] }, y: 40.6, h: 2, inset: 0, color: 'd8d0bd', top: 'd8d0bd' },
    { t: 'turned', at: [-24.6,41], layers: [[42.6,4.3],[45,3.4],[46.6,1.6],[47,0.4]], color: 'd8d0bd', n: 8 },
    {
      t: 'turned',
      at: [-30,46.4],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-19.200000000000003,46.4],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-30,35.6],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-19.200000000000003,35.6],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'prism',
      of: { rect: [24.4,40,12.4,12.4,0] },
      y: 0,
      h: 22,
      inset: 0.02,
      color: 'ab9573',
      top: 'd8d0bd',
      rows: [
        { y: 8, h: 2.6, w: 1.4, bay: 5.6, color: '3a3832', frame: 'd8d0bd' },
        { y: 15.5, h: 2.2, w: 1.4, bay: 5.6, color: '3a3832', frame: 'd8d0bd' }
      ]
    },
    { t: 'box', at: [24.4,21.4,40], size: [13.6,1,13.6], color: 'd8d0bd' },
    { t: 'box', at: [24.4,12.6,40], size: [12.9,0.45,12.9], color: 'd8d0bd', near: 1 },
    {
      t: 'prism',
      of: { circle: [24.4,40,5.9,8,22.5] },
      y: 22.4,
      h: 8,
      inset: 0.02,
      color: 'd8d0bd',
      top: 'd8d0bd',
      rows: [{"y":2,"h":3.4,"w":1.5,"bay":4.4,"color":"3a3832","frame":"b9b2a2"}]
    },
    { t: 'prism', of: { circle: [24.4,40,6.5,8,22.5] }, y: 30.4, h: 0.9, inset: 0, color: 'b9b2a2', top: 'b9b2a2' },
    {
      t: 'turned',
      at: [28.55745789630079,41.7220754456429],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [26.122075445642903,44.15745789630079],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [22.677924554357094,44.15745789630079],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [20.242542103699208,41.72207544564291],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [20.242542103699208,38.2779245543571],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [22.67792455435709,35.84254210369921],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [26.122075445642903,35.84254210369921],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [28.55745789630079,38.27792455435709],
      layers: [[31.3,0.8],[38.6,0.72]],
      color: 'd8d0bd',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [24.4,40], layers: [[31.3,3.2],[38.6,3.2]], color: 'b9b2a2', n: 4 },
    { t: 'prism', of: { circle: [24.4,40,5.5,8,22.5] }, y: 38.6, h: 1.4, inset: 0, color: 'd8d0bd', top: 'b9b2a2' },
    { t: 'prism', of: { circle: [24.4,40,6,8,22.5] }, y: 40, h: 0.6, inset: 0, color: 'b9b2a2', top: 'b9b2a2' },
    {
      t: 'dome',
      at: [24.4,40],
      y: 40.6,
      r: 4.3,
      n: 8,
      drum: 2,
      rise: 4.4,
      shape: 'dome',
      ribs: 8,
      wins: 8,
      lantern: 2.4,
      finial: 'cross',
      color: 'd8d0bd',
      dome: 'd8d0bd',
      roofSlot: 'wall',
      near: 1
    },
    { t: 'prism', of: { circle: [24.4,40,4.3,8,22.5] }, y: 40.6, h: 2, inset: 0, color: 'd8d0bd', top: 'd8d0bd' },
    { t: 'turned', at: [24.4,40], layers: [[42.6,4.3],[45,3.4],[46.6,1.6],[47,0.4]], color: 'd8d0bd', n: 8 },
    {
      t: 'turned',
      at: [19,45.4],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [29.799999999999997,45.4],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [19,34.6],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [29.799999999999997,34.6],
      layers: [[22.4,0.7],[23.6,0.3],[24.2,0.65],[25.6,0.05]],
      color: 'd8d0bd',
      n: 6,
      near: 1
    },
    { t: 'door', mass: 4, edge: 0, w: 4.4, h: 7.6, head: 'round', hood: 'pediment', steps: 0 },
    { t: 'door', at: [-13.5,48], deg: 0, w: 2.8, h: 5.6, hood: 'pediment', near: 1 },
    { t: 'door', at: [13.5,48], deg: 0, w: 2.8, h: 5.6, hood: 'pediment', near: 1 },
    { t: 'box', at: [-13.5,0,46.3], size: [9,17,3], color: 'ab9573' },
    { t: 'window', at: [-13.5,47.9], deg: 0, y: 9, w: 2.4, h: 2.4, head: 'round', frame: 'd8d0bd', near: 1 },
    { t: 'box', at: [-13.5,16.6,46.4], size: [9.6,1,3.6], color: 'd8d0bd' },
    { t: 'box', at: [-13.5,12,46.4], size: [9.3,0.5,3.3], color: 'd8d0bd', near: 1 },
    { t: 'box', at: [13.5,0,46.3], size: [9,17,3], color: 'ab9573' },
    { t: 'window', at: [13.5,47.9], deg: 0, y: 9, w: 2.4, h: 2.4, head: 'round', frame: 'd8d0bd', near: 1 },
    { t: 'box', at: [13.5,16.6,46.4], size: [9.6,1,3.6], color: 'd8d0bd' },
    { t: 'box', at: [13.5,12,46.4], size: [9.3,0.5,3.3], color: 'd8d0bd', near: 1 },
    { t: 'window', mass: 4, edge: 0, y: 11, w: 3.4, h: 5, head: 'round', frame: 'b9b2a2' },
    { t: 'column', at: [-4.6,49.6], y: 0, h: 9.4, r: 0.45, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'column', at: [-3.2,49.6], y: 0, h: 9.4, r: 0.45, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'column', at: [3.2,49.6], y: 0, h: 9.4, r: 0.45, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'column', at: [4.6,49.6], y: 0, h: 9.4, r: 0.45, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'column', at: [-4.6,49.6], y: 10.4, h: 7.2, r: 0.35, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'column', at: [4.6,49.6], y: 10.4, h: 7.2, r: 0.35, order: 'corinthian', color: 'd8d0bd', near: 1 },
    { t: 'box', at: [0,9.4,49.3], size: [11.4,1,1.4], color: 'd8d0bd', near: 1 },
    { t: 'window', mass: 3, edge: 0, y: 19.4, w: 4, h: 3.6, head: 'round', frame: 'b9b2a2', near: 1 },
    { t: 'front', mass: 3, edge: 0, shape: 'arch', w: 15, h: 5.4, thick: 1.2, color: 'd8d0bd' },
    {
      t: 'front',
      mass: 3,
      edge: 0,
      shape: 'triangle',
      w: 14,
      h: 4.4,
      y: 30.4,
      thick: 1,
      finial: 'cross',
      color: 'd8d0bd',
      near: 1
    },
    { t: 'box', at: [0,30.2,47.5], size: [14.6,0.6,1.6], color: 'd8d0bd', near: 1 },
    { t: 'turned', at: [-9.8,47.6], layers: [[25,0.6],[26.4,0.25],[27,0.6],[28.6,0.05]], color: 'd8d0bd', n: 6, near: 1 },
    { t: 'turned', at: [-6.6,47.6], layers: [[25,0.6],[26.4,0.25],[27,0.6],[28.6,0.05]], color: 'd8d0bd', n: 6, near: 1 },
    { t: 'turned', at: [6.6,47.6], layers: [[25,0.6],[26.4,0.25],[27,0.6],[28.6,0.05]], color: 'd8d0bd', n: 6, near: 1 },
    { t: 'turned', at: [9.8,47.6], layers: [[25,0.6],[26.4,0.25],[27,0.6],[28.6,0.05]], color: 'd8d0bd', n: 6, near: 1 },
    { t: 'prism', of: { circle: [0,-13,13,8,22.5] }, y: 17, h: 12, inset: 0, color: 'd8d0bd', top: 'd8d0bd' },
    {
      t: 'dome',
      at: [0,-13],
      y: 29,
      r: 11,
      n: 16,
      drum: 9,
      rise: 11.5,
      shape: 'dome',
      wins: 8,
      ribs: 16,
      ribColor: 'a9853c',
      dome: 'c29a45',
      color: 'd8d0bd',
      lantern: 4.4,
      finial: 'cross',
      roofSlot: 'wall2'
    }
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
