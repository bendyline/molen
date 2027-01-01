// Wester Suikerraffinaderij: The Wester Suikerraffinaderij on Van Noordtkade in Amsterdam as it stood in 1907, tall brick buildings with a row of steep gables along the canal, covered wooden bridges to loading towers on the quay, and four round chimneys. The company was founded in 1882 and the factory closed in 1965; flats stand on its ground today.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wester_suikerraffinaderij',
  title: 'Wester Suikerraffinaderij',
  anchor: [4.88317,52.38912],
  heading: -0.2087,
  description: 'The Wester Suikerraffinaderij on Van Noordtkade in Amsterdam as it stood in 1907, tall brick buildings with a row of steep gables along the canal, covered wooden bridges to loading towers on the quay, and four round chimneys. The company was founded in 1882 and the factory closed in 1965; flats stand on its ground today.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '9c6a50',
    wall2: '6a5442',
    roof: '5a5654',
    trim: 'c9bca2',
    base: '7d5a48',
    glass: '47525a',
    door: '4b3a2f',
    metal: '5b5a58'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_vertical',
    roof: 'slate',
    base: 'brick',
    trim: 'stone_sandstone',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: { ring: [[31,37],[48,37],[48,-8],[31,-8]] },
      h: 20.4,
      floors: 6,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.2, verge: 'coped' },
      pilasters: { bay: 5.8, w: 0.6, d: 0.22 },
      color: 'b48c6c'
    },
    {
      of: { ring: [[17.74,37],[31,37],[31,-8],[17.74,-8]] },
      h: 18.6,
      floors: 5,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'flat', parapet: 0.8 },
      color: 'b48c6c'
    },
    {
      of: { ring: [[2.1,37],[17.74,37],[17.74,-8],[2.1,-8]] },
      h: 17,
      floors: 5,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 90, pitch: 49, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-25.1,37],[2.1,37],[2.1,23.68],[-25.1,23.68]] },
      h: 14.6,
      floors: 4,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 0, pitch: 47, over: 0.25 }
    },
    {
      of: { ring: [[-37,37],[-25.1,37],[-25.1,10],[-37,10]] },
      h: 15.4,
      floors: 4,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 90, pitch: 50, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-52.3,37],[-37,37],[-37,23.68],[-52.3,23.68]] },
      h: 14,
      floors: 4,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 0, pitch: 47, over: 0.25 }
    },
    {
      of: { ring: [[-62.5,37],[-52.3,37],[-52.3,-2.6],[-62.5,-2.6]] },
      h: 15.4,
      floors: 4,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 90, pitch: 50, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-88,37],[-62.5,37],[-62.5,18.28],[-88,18.28]] },
      h: 16.4,
      floors: 5,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'hip', pitch: 16, over: 0.3 },
      color: 'b48c6c'
    },
    {
      of: { ring: [[-9.8,23.68],[2.1,23.68],[2.1,-8],[-9.8,-8]] },
      h: 15.4,
      floors: 4,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 90, pitch: 42, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-52.3,7.12],[-9.8,7.12],[-9.8,-3.68],[-52.3,-3.68]] },
      h: 12.6,
      floors: 3,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.25 }
    },
    {
      of: { ring: [[-24.42,23.68],[-9.8,23.68],[-9.8,7.12],[-24.42,7.12]] },
      h: 10.4,
      floors: 3,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-50.6,18.28],[-25.78,18.28],[-25.78,8.92],[-50.6,8.92]] },
      h: 8.4,
      floors: 2,
      face: { style: 'mill', bay: 2.9, w: 1.45, h: 0.6, head: 'segment', lights: [2,3], frame: 'e6e1d3', surround: 'none' },
      base: { h: 0.9, out: 0.08 },
      cornice: 'corbel',
      courses: [1],
      roof: { type: 'gable', dir: 0, pitch: 30, over: 0.2 }
    },
    {
      of: { ring: [[50,36.4],[77,36.4],[77,30.5],[50,30.5]] },
      h: 4,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.4, w: 1.2, h: 0.32, head: 'flat', sillAt: 0.45, frame: 'e6e1d3', surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 16, over: 0.4, slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [26.92,23.32],
      n: 8,
      far: 0,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,2.3],[50,1.564],[50.02,0.9199999999999999]]
    },
    {
      t: 'turned',
      at: [26.92,23.32],
      n: 20,
      near: 1,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,2.3],[46.5,1.426],[46.75,1.7479999999999998],[48.25,1.8399999999999999],[50,1.656],[50.02,0.9199999999999999]]
    },
    {
      t: 'turned',
      at: [26.92,23.32],
      n: 20,
      near: 2,
      slot: 'trim',
      color: '6d4b3b',
      layers: [[45,1.472],[45,1.6099999999999999],[45.6,1.6099999999999999],[45.6,1.4489999999999998]]
    },
    {
      t: 'turned',
      at: [-42.78,21.88],
      n: 8,
      far: 0,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,2.1],[45,1.4280000000000002],[45.02,0.8400000000000001]]
    },
    {
      t: 'turned',
      at: [-42.78,21.88],
      n: 20,
      near: 1,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,2.1],[41.85,1.302],[42.075,1.596],[43.425,1.6800000000000002],[45,1.512],[45.02,0.8400000000000001]]
    },
    {
      t: 'turned',
      at: [-42.78,21.88],
      n: 20,
      near: 2,
      slot: 'trim',
      color: '6d4b3b',
      layers: [[40.5,1.344],[40.5,1.47],[41.04,1.47],[41.04,1.3230000000000002]]
    },
    {
      t: 'turned',
      at: [-76.1,-5.48],
      n: 8,
      far: 0,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,1.8],[38,1.2240000000000002],[38.02,0.7200000000000001]]
    },
    {
      t: 'turned',
      at: [-76.1,-5.48],
      n: 20,
      near: 1,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,1.8],[35.34,1.116],[35.53,1.368],[36.67,1.4400000000000002],[38,1.296],[38.02,0.7200000000000001]]
    },
    {
      t: 'turned',
      at: [-76.1,-5.48],
      n: 20,
      near: 2,
      slot: 'trim',
      color: '6d4b3b',
      layers: [[34.2,1.1520000000000001],[34.2,1.26],[34.656,1.26],[34.656,1.1340000000000001]]
    },
    {
      t: 'turned',
      at: [64,18],
      n: 8,
      far: 0,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,1.5],[34,1.02],[34.02,0.6000000000000001]]
    },
    {
      t: 'turned',
      at: [64,18],
      n: 20,
      near: 1,
      slot: 'base',
      color: '8f5f49',
      layers: [[-0.5,1.5],[31.62,0.9299999999999999],[31.790000000000003,1.1400000000000001],[32.81,1.2000000000000002],[34,1.08],[34.02,0.6000000000000001]]
    },
    {
      t: 'turned',
      at: [64,18],
      n: 20,
      near: 2,
      slot: 'trim',
      color: '6d4b3b',
      layers: [[30.6,0.96],[30.6,1.0499999999999998],[31.008000000000003,1.0499999999999998],[31.008000000000003,0.9450000000000001]]
    },
    { t: 'turned', at: [-101.6,-1.52], n: 8, far: 0, slot: 'metal', layers: [[-0.3,5.4],[6,5.4],[7.08,0]] },
    {
      t: 'turned',
      at: [-101.6,-1.52],
      n: 20,
      near: 1,
      slot: 'metal',
      layers: [[-0.3,5.4],[6,5.4],[6.9719999999999995,2.7],[7.296,0]]
    },
    { t: 'turned', at: [-96.5,7.12], n: 8, far: 0, slot: 'metal', layers: [[-0.3,3.4],[5,3.4],[5.68,0]] },
    { t: 'turned', at: [-96.5,7.12], n: 20, near: 1, slot: 'metal', layers: [[-0.3,3.4],[5,3.4],[5.612,1.7],[5.816,0]] },
    { t: 'turned', at: [-91.4,14.32], n: 8, far: 0, slot: 'metal', layers: [[-0.3,3.7],[5.4,3.7],[6.140000000000001,0]] },
    {
      t: 'turned',
      at: [-91.4,14.32],
      n: 20,
      near: 1,
      slot: 'metal',
      layers: [[-0.3,3.7],[5.4,3.7],[6.066000000000001,1.85],[6.288,0]]
    },
    { t: 'boxes', slot: 'wall2', color: '6a5442', at: [[39.5,7.4,42.5,2.7,2.6,11,0]] },
    { t: 'boxes', slot: 'roof', color: '4c4946', at: [[39.5,10,42.5,3.2,0.2,11,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      near: 2,
      at: [[38.13,8.5,38.6,0.1,0.9,1.2,0],[40.87,8.5,38.6,0.1,0.9,1.2,0],[38.13,8.5,41.1,0.1,0.9,1.2,0],[40.87,8.5,41.1,0.1,0.9,1.2,0],[38.13,8.5,43.6,0.1,0.9,1.2,0],[40.87,8.5,43.6,0.1,0.9,1.2,0],[38.13,8.5,46.1,0.1,0.9,1.2,0],[40.87,8.5,46.1,0.1,0.9,1.2,0]]
    },
    { t: 'boxes', slot: 'wall2', color: '6a5442', at: [[39.5,7.4,48,4,6.4,3.6,0]] },
    {
      t: 'rods',
      slot: 'wall2',
      color: '574536',
      near: 1,
      lines: [
        [[37.8,-0.3,46.5],[37.8,7.6,46.5],0.2],
        [[37.8,-0.3,49.5],[37.8,7.6,49.5],0.2],
        [[41.2,-0.3,46.5],[41.2,7.6,46.5],0.2],
        [[41.2,-0.3,49.5],[41.2,7.6,49.5],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: '574536',
      near: 2,
      lines: [
        [[37.8,0.4,46.5],[37.8,7.2,49.5],0.09],
        [[37.8,0.4,49.5],[37.8,7.2,46.5],0.09],
        [[41.2,0.4,46.5],[41.2,7.2,49.5],0.09],
        [[41.2,0.4,49.5],[41.2,7.2,46.5],0.09],
        [[37.8,0.4,49.5],[41.2,7.2,49.5],0.09],
        [[41.2,0.4,49.5],[37.8,7.2,49.5],0.09]
      ]
    },
    {
      t: 'prism',
      of: { rect: [39.5,48,4.6,4.2,0] },
      y: 13.8,
      h: 1.3,
      inset: 1.7,
      slot: 'roof',
      color: '4c4946',
      top: '4c4946'
    },
    {
      t: 'boxes',
      slot: 'glass',
      near: 1,
      at: [[39.5,11,49.82,2.6,1.4,0.1,0],[37.48,11,48,0.1,1.4,2,0],[41.52,11,48,0.1,1.4,2,0]]
    },
    { t: 'boxes', slot: 'wall2', color: '6a5442', at: [[8.9,7.4,42.5,2.7,2.6,11,0]] },
    { t: 'boxes', slot: 'roof', color: '4c4946', at: [[8.9,10,42.5,3.2,0.2,11,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      near: 2,
      at: [[7.53,8.5,38.6,0.1,0.9,1.2,0],[10.27,8.5,38.6,0.1,0.9,1.2,0],[7.53,8.5,41.1,0.1,0.9,1.2,0],[10.27,8.5,41.1,0.1,0.9,1.2,0],[7.53,8.5,43.6,0.1,0.9,1.2,0],[10.27,8.5,43.6,0.1,0.9,1.2,0],[7.53,8.5,46.1,0.1,0.9,1.2,0],[10.27,8.5,46.1,0.1,0.9,1.2,0]]
    },
    { t: 'boxes', slot: 'wall2', color: '6a5442', at: [[8.9,7.4,48,4,6.4,3.6,0]] },
    {
      t: 'rods',
      slot: 'wall2',
      color: '574536',
      near: 1,
      lines: [
        [[7.2,-0.3,46.5],[7.2,7.6,46.5],0.2],
        [[7.2,-0.3,49.5],[7.2,7.6,49.5],0.2],
        [[10.6,-0.3,46.5],[10.6,7.6,46.5],0.2],
        [[10.6,-0.3,49.5],[10.6,7.6,49.5],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: '574536',
      near: 2,
      lines: [
        [[7.2,0.4,46.5],[7.2,7.2,49.5],0.09],
        [[7.2,0.4,49.5],[7.2,7.2,46.5],0.09],
        [[10.6,0.4,46.5],[10.6,7.2,49.5],0.09],
        [[10.6,0.4,49.5],[10.6,7.2,46.5],0.09],
        [[7.2,0.4,49.5],[10.6,7.2,49.5],0.09],
        [[10.6,0.4,49.5],[7.2,7.2,49.5],0.09]
      ]
    },
    {
      t: 'prism',
      of: { rect: [8.9,48,4.6,4.2,0] },
      y: 13.8,
      h: 1.3,
      inset: 1.7,
      slot: 'roof',
      color: '4c4946',
      top: '4c4946'
    },
    {
      t: 'boxes',
      slot: 'glass',
      near: 1,
      at: [[8.9,11,49.82,2.6,1.4,0.1,0],[6.880000000000001,11,48,0.1,1.4,2,0],[10.92,11,48,0.1,1.4,2,0]]
    },
    {
      t: 'boxes',
      slot: 'door',
      near: 1,
      at: [[39.5,1,37.06,2.2,2.9,0.16,0],[39.5,13,37.06,1.5,2.2,0.16,0],[39.5,16.4,37.06,1.5,2.2,0.16,0],[39.5,20,37.06,1.5,2.2,0.16,0],[9.92,4.6,37.06,1.3,2,0.16,0],[9.92,8.4,37.06,1.3,2,0.16,0],[9.92,12.2,37.06,1.3,2,0.16,0],[9.92,16.4,37.06,1.3,2,0.16,0],[-31.05,4.6,37.06,1.3,2,0.16,0],[-31.05,8.4,37.06,1.3,2,0.16,0],[-31.05,12.2,37.06,1.3,2,0.16,0],[-31.05,16.4,37.06,1.3,2,0.16,0],[-57.4,4.6,37.06,1.3,2,0.16,0],[-57.4,8.4,37.06,1.3,2,0.16,0],[-57.4,12.2,37.06,1.3,2,0.16,0],[-57.4,16.4,37.06,1.3,2,0.16,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      near: 1,
      at: [[39.5,25.5,36.9,1,1.5,0.9,0],[9.92,25.799999999999997,36.9,1,1.5,0.9,0],[-31.05,22.299999999999997,36.9,1,1.5,0.9,0],[-57.4,21.2,36.9,1,1.5,0.9,0]]
    },
    { t: 'dormers', mass: 3, edges: [0], n: 5, w: 1.7, h: 1.7, in: 1, roof: 'shed', near: 1 },
    { t: 'dormers', mass: 5, edges: [0], n: 3, w: 1.7, h: 1.7, in: 1, roof: 'shed', near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [39.5,-4],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,2],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,8],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,14],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,20],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,26],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [39.5,32],
      n: 8,
      slot: 'metal',
      layers: [[25.5,0.28],[26.799999999999997,0.28],[26.849999999999998,0.62],[27.099999999999998,0.62],[27.4,0.1]]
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
