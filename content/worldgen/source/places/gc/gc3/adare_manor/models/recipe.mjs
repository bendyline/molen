// Adare Manor: Adare Manor on the River Maigue, a grey limestone house in Tudor and Gothic style built from 1832 for the Earls of Dunraven: gables, battlements, bay windows and tall chimney stacks of every pattern, under a square tower with a steep crested roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adare_manor',
  title: 'Adare Manor',
  anchor: [-8.77794562,52.56424796],
  heading: 88.531,
  description: 'Adare Manor on the River Maigue, a grey limestone house in Tudor and Gothic style built from 1832 for the Earls of Dunraven: gables, battlements, bay windows and tall chimney stacks of every pattern, under a square tower with a steep crested roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.72,35.8],[-17.77,-4.88],[-13.41,-4.95],[-13.46,-9.85],[-2.57,-9.93],[-2.62,-15.01],[20.8,-14.96],[20.74,15.55],[41.63,15.53],[41.49,20.98],[46.01,21.1],[46.17,29.44],[47.8,29.49],[47.73,32.21],[53.36,32.18],[53.41,30.18],[55.22,30.23],[55.27,21.33],[56.91,21.19],[56.91,-6.95],[53.45,-6.86],[53.61,-13.03],[57.6,-12.93],[57.56,-25.27],[44.48,-25.25],[44.48,-32.33],[35.77,-32.18],[35.85,-28.37],[30.95,-28.32],[30.93,-34.67],[22.21,-34.53],[22.22,-27.99],[-16.45,-28.08],[-16.31,-33.34],[-23.75,-33.35],[-23.64,-30.63],[-45.43,-30.63],[-45.48,-35.72],[-56.37,-35.82],[-56.34,-30],[-57.98,-29.87],[-57.99,-1],[-45.65,-1.05],[-45.79,-2.68],[-39.43,-2.7],[-39.51,35.79]]
    }
  ],
  parts: [],
  ground: {
    x: -62.5,
    z: -40.7,
    step: 6,
    nx: 22,
    h: [-2.4,-2.3,-2.3,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.3,-2.4,-2.4,-2.5,-2.5,-2.5,-2.4,-2.4,-2.4,-2.4,-2.4,-2.1,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-2,-2,-2.1,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2,-1.8,-1.7,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.5,-1.4,-1.4,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.4,-1.3,-1.3,-1.2,-1.2,-1.3,-1.2,-1.1,-1.1,-1,-0.9,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-1,-1,-1,-1,-0.9,-0.9,-0.9,-1,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-0.6,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.3,-0.3,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,0,0,0,-0.2,-0.1,0,0.1,0.1,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.4,0.1,0.1,0.2,0.3,0.3,0.4,0.4,0.4,0.5,0.5,0.5,0.6,0.6,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.3,0.4,0.5,0.5,0.5,0.5,0.6,0.7,0.7,0.8,0.8,0.8,0.9,0.9,0.9,0.9,1,1,1,1,1,1,0.5,0.6,0.7,0.8,0.8,0.8,0.9,0.9,1,1,1.1,1.1,1.1,1.2,1.2,1.2,1.3,1.3,1.3,1.3,1.3,1.3,0.6,0.7,0.9,1,1.1,1.1,1.1,1.1,1.2,1.3,1.4,1.4,1.4,1.4,1.5,1.5,1.5,1.6,1.6,1.6,1.6,1.6,0.8,1,1.1,1.2,1.3,1.4,1.4,1.5,1.5,1.6,1.6,1.6,1.7,1.7,1.7,1.8,1.8,1.8,1.9,1.9,1.9,1.9,1.1,1.2,1.4,1.5,1.6,1.6,1.7,1.8,1.8,1.9,1.9,1.9,2,2,2,2,2.1,2.1,2.1,2.1,2.1,2.1]
  }
};

const design = {
  front: 18,
  deg: 0,
  tone: {
    wall: '9fa09a',
    wall2: '93948e',
    trim: 'b8b8b0',
    roof: '5d636a',
    base: '8c8d86',
    glass: '323a40',
    door: '4a3a2c',
    metal: '43484a'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'slate',
    base: 'stone_limestone'
  },
  masses: [
    { of: 'plan', y: 0.01, h: 1, hidden: true },
    {
      of: { ring: [[41.6,-13],[55.8,-13],[55.9,21],[41.6,21]] },
      h: 14.6,
      floors: [5.4,5,4.2],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      base: { h: 1.1, out: 0.2 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, maxGable: 22, over: 0.1, verge: 'coped', dir: 90 }
    },
    {
      of: { ring: [[46.2,16],[55.2,16],[55.2,30.2],[53.4,32.2],[47.7,32.2],[46.2,29.4]] },
      h: 14.2,
      floors: [5.4,5,3.8],
      face: { style: 'tudor', bay: 3.4, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      base: { h: 1.1, out: 0.2 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 44, over: 0.1 }
    },
    {
      of: { rect: [51.5,1.4,11.2,10.4,0] },
      h: 15,
      floors: [5.4,5,4.6],
      face: { style: 'tudor', bay: 4.2, w: 2.6, h: 0.62, lights: [3,3], trim: 'b8b8b0', n: 1 },
      faces: {
        "0": { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
        "2": { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' }
      },
      base: { h: 1.1, out: 0.2 },
      courses: [1,2],
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, maxGable: 22, over: 0.1, verge: 'coped', dir: 0 }
    },
    {
      of: { ring: [[44.5,-25.3],[57.6,-25.3],[57.6,-12.9],[44.5,-12.9]] },
      h: 15.6,
      floors: [5.6,5.2,4.8],
      face: { style: 'tudor', bay: 3.8, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      base: { h: 1.1, out: 0.2 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1.9, gap: 1.3, h: 0.8 } }
    },
    {
      of: { ring: [[20.8,-15],[41.8,-15],[41.8,15.5],[20.8,15.5]] },
      h: 13.4,
      floors: [5,4.6,3.8],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38, over: 0.1 }
    },
    {
      of: { ring: [[22.2,-34.5],[30.9,-34.5],[30.9,-14],[22.2,-14]] },
      h: 13.6,
      floors: [5,4.6,4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, maxGable: 22, over: 0.1, verge: 'coped', dir: 90 }
    },
    {
      of: { ring: [[30.9,-32.2],[44.5,-32.2],[44.5,-14],[30.9,-14]] },
      h: 14,
      floors: [5.2,4.8,4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, maxGable: 22, over: 0.1, verge: 'coped', dir: 0 }
    },
    {
      of: { ring: [[-16.4,-28.1],[22.2,-28.1],[22.2,-15],[-2.6,-15],[-2.6,-9.9],[-13.5,-9.8],[-17.8,-9.8]] },
      h: 10.6,
      floors: [5.6,5],
      face: { style: 'tudor', bay: 4.6, w: 2.4, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 2.6, gap: 1.7, h: 0.8 }, color: '6c7076' }
    },
    {
      of: { rect: [2.5,-21.6,36,8.6,0] },
      y: 10.6,
      h: 0.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 38, maxGable: 22, over: 0.1, verge: 'coped', dir: 0 }
    },
    {
      of: { ring: [[-58,-30],[-45.5,-30.6],[-16.4,-30.6],[-16.4,-1],[-58,-1]] },
      h: 9.4,
      floors: [5,4.4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38, top: 4.4, over: 0.1 }
    },
    {
      of: { ring: [[-39.4,-2.7],[-17.8,-2.7],[-17.7,35.8],[-39.5,35.8]] },
      h: 9.4,
      floors: [5,4.4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 30, maxGable: 40, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-51,-33,10.9,5.8,0] },
      h: 11,
      floors: [5,4.4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, maxGable: 22, over: 0.1, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [-20,-31.2,7.4,5,0] },
      h: 11,
      floors: [5,4.4],
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.62, lights: [3,3], trim: 'b8b8b0' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, maxGable: 22, over: 0.1, verge: 'coped', dir: 90 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [37.6,11.6],
      w: 7,
      h: 25.4,
      stages: [3,1.2,1.2],
      shrink: 1,
      belfry: { n: 2, w: 1.1, h: 0.6, head: 'pointed' },
      top: 'none',
      self: 'keep'
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '555b62',
      faces: [
        [[34.1,25.4,8.1],[41.1,25.4,8.1],[40.6,27,8.6],[34.6,27,8.6]],
        [[41.1,25.4,8.1],[41.1,25.4,15.1],[40.6,27,14.6],[40.6,27,8.6]],
        [[41.1,25.4,15.1],[34.1,25.4,15.1],[34.6,27,14.6],[40.6,27,14.6]],
        [[34.1,25.4,15.1],[34.1,25.4,8.1],[34.6,27,8.6],[34.6,27,14.6]],
        [[34.6,27,8.6],[40.6,27,8.6],[39.2,33.8,10],[36,33.8,10]],
        [[40.6,27,8.6],[40.6,27,14.6],[39.2,33.8,13.2],[39.2,33.8,10]],
        [[40.6,27,14.6],[34.6,27,14.6],[36,33.8,13.2],[39.2,33.8,13.2]],
        [[34.6,27,14.6],[34.6,27,8.6],[36,33.8,10],[36,33.8,13.2]],
        [[36,33.8,10],[39.2,33.8,10],[39.2,33.8,13.2],[36,33.8,13.2]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '43484a',
      near: 1,
      lines: [
        [[36.2,34.2,10.4],[36.2,35.6,10.4],0.06],
        [[36.2,34.2,12.8],[36.2,35.6,12.8],0.06],
        [[37.1,34.2,10.4],[37.1,35.6,10.4],0.06],
        [[37.1,34.2,12.8],[37.1,35.6,12.8],0.06],
        [[38.1,34.2,10.4],[38.1,35.6,10.4],0.06],
        [[38.1,34.2,12.8],[38.1,35.6,12.8],0.06],
        [[39,34.2,10.4],[39,35.6,10.4],0.06],
        [[39,34.2,12.8],[39,35.6,12.8],0.06],
        [[36,35,10.4],[39.2,35,10.4],0.06],
        [[36,35,12.8],[39.2,35,12.8],0.06],
        [[36.2,35,10.4],[36.2,35,12.8],0.06],
        [[39,35,10.4],[39,35,12.8],0.06]
      ]
    },
    {
      t: 'turned',
      at: [34.1,8.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[16,0.75],[27.2,0.75],[27.3,0.95],[28,0.95],[28.1,0.7],[30.2,0.05]]
    },
    {
      t: 'turned',
      at: [41.1,8.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[16,0.75],[27.2,0.75],[27.3,0.95],[28,0.95],[28.1,0.7],[30.2,0.05]]
    },
    {
      t: 'turned',
      at: [34.1,15.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[16,0.75],[27.2,0.75],[27.3,0.95],[28,0.95],[28.1,0.7],[30.2,0.05]]
    },
    {
      t: 'turned',
      at: [41.1,15.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[16,0.75],[27.2,0.75],[27.3,0.95],[28,0.95],[28.1,0.7],[30.2,0.05]]
    },
    {
      t: 'tower',
      at: [55.4,16.6],
      n: 8,
      w: 7.4,
      h: 16.6,
      stages: [5.4,5,5.2],
      shrink: 1,
      belfry: false,
      face: { style: 'tudor', n: 1, w: 1.9, h: 0.62, lights: [2,3] },
      top: 'crenel',
      topH: 1
    },
    { t: 'bay', mass: 3, edge: 1, w: 4.6, depth: 1.6, h: 9.6, y: 0.4, shape: 'cant', floors: 2 },
    { t: 'arcade', mass: 1, edge: 1, u: 0.82, w: 7.6, depth: 0.4, h: 4.2, bay: 2.4, open: 1.7, head: 'pointed', near: 1 },
    { t: 'bay', mass: 6, edge: 2, w: 5, depth: 1.9, h: 9, shape: 'bow', floors: 2 },
    { t: 'bay', mass: 8, edge: 0, u: 0.3, w: 5, depth: 1.8, h: 10, shape: 'cant', floors: 2 },
    {
      t: 'tower',
      at: [9,-13.6],
      w: 6,
      h: 15.4,
      stages: [5,5,4],
      shrink: 1,
      belfry: false,
      face: { style: 'tudor', n: 1, w: 2.8, h: 0.64, lights: [3,3] },
      top: 'crenel'
    },
    {
      t: 'turned',
      at: [5.9,-10.5],
      n: 8,
      slot: 'wall',
      layers: [[-2,1.25],[16.4,1.25],[16.5,1.45],[17.6,1.45],[17.7,1.1]]
    },
    {
      t: 'turned',
      at: [12.1,-10.5],
      n: 8,
      slot: 'wall',
      layers: [[-2,1.25],[16.4,1.25],[16.5,1.45],[17.6,1.45],[17.7,1.1]]
    },
    { t: 'boxes', deg: 0, slot: 'door', near: 1, at: [[9,0,-10.6,2.4,3.6,0.3]] },
    { t: 'turned', at: [-13,-28.4], n: 8, slot: 'wall', layers: [[-2,1.7],[17.6,1.7],[17.7,2.05],[19,2.05],[19.1,1.7]] },
    {
      t: 'turned',
      at: [44.7,-25.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[-2,0.8],[18.2,0.8],[18.3,1],[19.2,1],[19.3,0.6],[20.4,0.5]]
    },
    {
      t: 'turned',
      at: [57.4,-25.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[-2,0.8],[18.2,0.8],[18.3,1],[19.2,1],[19.3,0.6],[20.4,0.5]]
    },
    {
      t: 'turned',
      at: [57.4,-13.1],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[-2,0.8],[18.2,0.8],[18.3,1],[19.2,1],[19.3,0.6],[20.4,0.5]]
    },
    {
      t: 'turned',
      at: [22.5,-34.2],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[-2,0.8],[18.2,0.8],[18.3,1],[19.2,1],[19.3,0.6],[20.4,0.5]]
    },
    {
      t: 'turned',
      at: [30.6,-34.2],
      n: 8,
      slot: 'wall',
      near: 1,
      layers: [[-2,0.8],[18.2,0.8],[18.3,1],[19.2,1],[19.3,0.6],[20.4,0.5]]
    },
    {
      t: 'chimneys',
      from: 14,
      pots: 4,
      at: [[48.6,25.6,24.6,1.1,3],[48.8,10.4,25,1.1,3.2],[48.8,-8,25,1.1,3.2],[36,-4,23.4,1.1,3],[26,4,23.4,1.1,3],[26.5,-22,24.6,1,2.6],[37.6,-23,24,2.6,1],[51,-19,22.4,1,3]]
    },
    {
      t: 'chimneys',
      from: 9,
      pots: 3,
      at: [[-8,-21.6,18.4,2.4,1],[14,-21.6,18.4,2.4,1],[-28.6,6,18.6,1,2.6],[-28.6,24,18.6,1,2.6],[-48,-16,18,2.6,1],[-30,-16,18,2.6,1]]
    },
    { t: 'finial', at: [56.8,1.4], y: 21, h: 1.8, near: 2 },
    { t: 'steps', mass: 3, edge: 1, w: 5, near: 2 }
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
