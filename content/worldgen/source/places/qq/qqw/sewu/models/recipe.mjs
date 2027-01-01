// The House of Manjusri: Eighth-century Buddhist temple near Prambanan: a cross-shaped stone sanctuary with a high bell-shaped crown and four towered side chambers, inside four square rings of 240 small shrines that are mostly heaps of stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sewu',
  title: 'The House of Manjusri',
  anchor: [110.49287173,-7.74390305],
  heading: 0,
  description: 'Eighth-century Buddhist temple near Prambanan: a cross-shaped stone sanctuary with a high bell-shaped crown and four towered side chambers, inside four square rings of 240 small shrines that are mostly heaps of stone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.42,4.52],[-7.5,4.52],[-7.5,8.08],[-4.84,8.08],[-4.84,13.99],[4.93,13.99],[4.93,8.08],[7.59,8.08],[7.59,4.52],[13.51,4.52],[13.51,-5.24],[7.59,-5.24],[7.59,-8.49],[4.93,-8.49],[4.93,-14.41],[-4.84,-14.41],[-4.84,-8.49],[-7.5,-8.49],[-7.5,-5.24],[-13.42,-5.24]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: '7d746a', trim: '90867a', roof: '7d746a', base: '685f56', glass: '2c2723', door: '2c2723' },
  mat: { wall: 'stone_ashlar', trim: 'stone_ashlar', roof: 'stone_ashlar', base: 'stone_ashlar', door: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      grow: 1.3,
      h: 2.3,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: '685f56',
      base: { h: 0.7, out: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 2.3,
      h: 8,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 2.9, w: 0.55, d: 0.2, slot: 'wall', color: '90867a' },
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,14.8,14.8,0] },
      y: 10.3,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.62, lights: [1,1], glass: '40382f' },
      pilasters: { bay: 3.6, w: 0.5, d: 0.2, slot: 'wall', color: '90867a' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,11,11,0] },
      y: 13.7,
      h: 4.3,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.62, lights: [1,1], glass: '40382f' },
      pilasters: { bay: 3.4, w: 0.55, d: 0.24, slot: 'wall', color: '90867a' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,-0.2,4.7,8,22.5] },
      y: 18,
      h: 2.7,
      floors: 1,
      face: { style: 'arched', bay: 99, w: 1.2, h: 0.6, lights: [1,1], glass: '40382f' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.2,-0.35,7.4,7.4,0] },
      y: 10.3,
      h: 2.1,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1, h: 0.6, lights: [1,1], glass: '40382f' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.2,-0.35,5.3,5.3,0] },
      y: 12.4,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.2,-0.35,7.4,7.4,0] },
      y: 10.3,
      h: 2.1,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1, h: 0.6, lights: [1,1], glass: '40382f' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.2,-0.35,5.3,5.3,0] },
      y: 12.4,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,10.9,7.4,7.4,0] },
      y: 10.3,
      h: 2.1,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1, h: 0.6, lights: [1,1], glass: '40382f' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,10.9,5.3,5.3,0] },
      y: 12.4,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-11.3,7.4,7.4,0] },
      y: 10.3,
      h: 2.1,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1, h: 0.6, lights: [1,1], glass: '40382f' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-11.3,5.3,5.3,0] },
      y: 12.4,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,-0.2],
      color: '90867a',
      layers: [[20.6,4.3],[21.1,4.2],[21.2,3.4],[22.6,3.25],[24,2.7],[25.1,1.7],[25.5,1.15]]
    },
    { t: 'boxes', color: '90867a', at: [[0,25.4,-0.2,2.1,0.9,2.1,0]] },
    { t: 'turned', at: [0,-0.2], color: '7d746a', n: 8, layers: [[26.2,0.9],[27.4,0.62],[30,0.34]] },
    {
      t: 'turned',
      at: [10.2,-0.35],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[14.15,2.2],[16.602,1.628],[17.61,0.528],[19.85,0.176]]
    },
    {
      t: 'turned',
      at: [-10.2,-0.35],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[14.15,2.2],[16.602,1.628],[17.61,0.528],[19.85,0.176]]
    },
    {
      t: 'turned',
      at: [0,10.9],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[14.15,2.2],[16.602,1.628],[17.61,0.528],[19.85,0.176]]
    },
    {
      t: 'turned',
      at: [0,-11.3],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[14.15,2.2],[16.602,1.628],[17.61,0.528],[19.85,0.176]]
    },
    {
      near: 1,
      t: 'turned',
      at: [7.2,-3.35],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [13.2,-3.35],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [13.2,2.65],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [7.2,2.65],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-13.2,-3.35],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-7.2,-3.35],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-7.2,2.65],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-13.2,2.65],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,7.9],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3,7.9],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3,13.9],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,13.9],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-14.3],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3,-14.3],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3,-8.3],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-8.3],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[12.3,0.62],[13.324,0.459],[13.72,0.149],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-6.3,-6.5],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.3,-6.5],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.3,6.1],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-6.3,6.1],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,6.1],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.3,-0.2],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,-6.5],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-6.3,-0.2],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[13.6,0.75],[14.918,0.555],[15.44,0.18],[16.6,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.6,-4.8],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[17.9,0.75],[19.26,0.555],[19.8,0.18],[21,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.6,-4.8],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[17.9,0.75],[19.26,0.555],[19.8,0.18],[21,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.6,4.4],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[17.9,0.75],[19.26,0.555],[19.8,0.18],[21,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.6,4.4],
      color: '90867a',
      n: 5,
      capBottom: false,
      layers: [[17.9,0.75],[19.26,0.555],[19.8,0.18],[21,0.06]]
    },
    {
      t: 'portal',
      near: 1,
      mass: 1,
      edge: 4,
      w: 4,
      h: 4.8,
      d: 0.9,
      rise: 2,
      doorW: 1.7,
      doorH: 3.1,
      head: 'flat',
      doorColor: '2c2723'
    },
    { t: 'steps', near: 1, mass: 0, edge: 4, n: 8, w: 3, h: 2.3, out: 0.3 },
    {
      t: 'portal',
      near: 1,
      mass: 1,
      edge: 9,
      w: 4,
      h: 4.8,
      d: 0.9,
      rise: 2,
      doorW: 1.7,
      doorH: 3.1,
      head: 'flat',
      doorColor: '2c2723'
    },
    { t: 'steps', near: 1, mass: 0, edge: 9, n: 8, w: 3, h: 2.3, out: 0.3 },
    {
      t: 'portal',
      near: 1,
      mass: 1,
      edge: 14,
      w: 4,
      h: 4.8,
      d: 0.9,
      rise: 2,
      doorW: 1.7,
      doorH: 3.1,
      head: 'flat',
      doorColor: '2c2723'
    },
    { t: 'steps', near: 1, mass: 0, edge: 14, n: 8, w: 3, h: 2.3, out: 0.3 },
    {
      t: 'portal',
      near: 1,
      mass: 1,
      edge: 19,
      w: 4,
      h: 4.8,
      d: 0.9,
      rise: 2,
      doorW: 1.7,
      doorH: 3.1,
      head: 'flat',
      doorColor: '2c2723'
    },
    { t: 'steps', near: 1, mass: 0, edge: 19, n: 8, w: 3, h: 2.3, out: 0.3 },
    {
      t: 'wall',
      near: 1,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[-1.6,-26.2],[-25.4,-26.2],[-25.4,-1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      near: 0,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[-1.6,-40.2],[-38.7,-40.2],[-38.7,-1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      slot: 'base',
      color: '685f56',
      path: [[-2.4,-78.8],[-70.4,-78.8],[-70.4,-2.4]],
      thick: 13,
      h: 2.7,
      ragged: 0.62,
      step: 4.4
    },
    {
      t: 'wall',
      near: 1,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[1.6,-26.2],[25.4,-26.2],[25.4,-1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      near: 0,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[1.6,-40.2],[38.7,-40.2],[38.7,-1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      slot: 'base',
      color: '685f56',
      path: [[2.4,-78.8],[70.4,-78.8],[70.4,-2.4]],
      thick: 13,
      h: 2.7,
      ragged: 0.62,
      step: 4.4
    },
    {
      t: 'wall',
      near: 1,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[1.6,26.2],[25.4,26.2],[25.4,1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      near: 0,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[1.6,40.2],[38.7,40.2],[38.7,1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      slot: 'base',
      color: '685f56',
      path: [[2.4,78.8],[70.4,78.8],[70.4,2.4]],
      thick: 13,
      h: 2.7,
      ragged: 0.62,
      step: 4.4
    },
    {
      t: 'wall',
      near: 1,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[-1.6,26.2],[-25.4,26.2],[-25.4,1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      near: 0,
      slot: 'base',
      color: '685f56',
      top: '685f56',
      path: [[-1.6,40.2],[-38.7,40.2],[-38.7,1.6]],
      thick: 5,
      h: 1
    },
    {
      t: 'wall',
      slot: 'base',
      color: '685f56',
      path: [[-2.4,78.8],[-70.4,78.8],[-70.4,2.4]],
      thick: 13,
      h: 2.7,
      ragged: 0.62,
      step: 4.4
    },
    { t: 'turned', at: [53,-13], n: 4, deg: 45, capBottom: false, layers: [[-1,4.243],[8,2.121]], color: '7d746a' },
    { t: 'turned', at: [54,12], n: 4, deg: 45, capBottom: false, layers: [[-1,4.243],[8,2.121]], color: '7d746a' },
    { t: 'turned', at: [12,58], n: 4, deg: 45, capBottom: false, layers: [[-1,4.243],[8,2.121]], color: '7d746a' },
    {
      near: 1,
      t: 'turned',
      at: [-24,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.323,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.418,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [3,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.757,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [10,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.668,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [17,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.633,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-17,-25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.9,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-10,-25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.019,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.021,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-18],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.731,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-18],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.659,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.608,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.057,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.527,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.049,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-25,5],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.419,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,5],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.414,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-25,12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.151,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.668,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-25,20],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.259,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,20],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.308,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [10,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.351,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [17,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.881,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [4,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.959,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-10,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.276,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.041,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-17,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.11,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-25,27],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.585,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,27],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.03,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.863,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [32,-41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.809,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [18,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.552,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [24,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.628,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [4,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.397,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [10,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.665,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-10,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.51,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.634,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-17,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.012,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-31,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.703,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.272,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-39],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.342,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-33],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.615,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-32],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.424,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.941,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-24],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.529,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-19],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.982,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-17],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.366,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.821,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-11],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.566,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,-5],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.557,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,-3],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.013,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.866,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,6],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.535,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.932,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,13],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.81,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,19],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.233,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,20],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.058,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.849,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.56,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,33],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.296,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,34],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.348,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [32,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.991,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [4,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.949,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [11,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.17,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [18,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.633,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [25,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.404,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-2,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.714,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-16,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.381,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-9,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.662,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-23,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.567,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [39,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.285,2.1]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-30,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.115,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-38,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.663,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-76],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.813,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [31,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.073,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [46,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.596,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [53,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.113,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [60,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.019,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [25,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.451,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [38,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.005,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-10,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.046,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-3,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.025,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [3,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.117,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [10,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.974,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [18,-75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.853,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-59,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.542,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-52,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.417,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-45,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.757,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.689,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-31,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.788,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-24,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.946,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-17,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.535,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.818,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-69],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.471,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-67],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.948,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-61],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.175,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-59],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.573,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-54],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.03,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-52],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.477,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,-47],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.765,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-45],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.328,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.567,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-39],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.866,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,-33],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.084,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-31],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.676,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.807,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-24],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.122,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-19],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.257,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-17],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.22,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.079,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-11],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.195,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-5],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.661,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-3],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.734,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.773,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,6],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.285,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,11],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.848,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,13],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.862,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,18],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.944,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,20],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.165,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.68,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,27],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.552,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,32],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.391,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,34],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.998,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.754,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-65,42],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.992,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,46],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.669,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,48],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.046,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,54],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.318,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-65,56],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.464,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,61],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.745,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-65,63],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.523,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [68,68],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.727,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,70],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.309,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [60,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.661,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [18,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.981,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [25,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.533,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [32,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.914,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [39,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.753,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [46,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.075,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [53,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.52,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.639,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [11,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.68,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-45,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.33,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.751,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-31,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.183,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-24,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.908,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-17,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.854,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-10,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.385,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-3,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.017,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [4,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.797,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-58,75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.982,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-51,75],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.968,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-65,76],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.369,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [25,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.497,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [31,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.329,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [38,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.369,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [46,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.318,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [53,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.025,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [60,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.737,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [18,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.605,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-10,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.19,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-3,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.226,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [3,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.562,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [10,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.49,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-31,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.986,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-24,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.549,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-17,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.403,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-59,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.57,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-52,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.446,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-45,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.608,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.996,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.846,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.752,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-81],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.357,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,-81],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.546,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-76],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.594,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.738,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-69],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.601,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-67],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.969,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-61],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.345,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-59],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.483,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-54],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.079,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-52],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.365,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-47],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.273,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-45],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.926,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.674,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-39],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.031,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-33],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.621,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-31],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.444,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.961,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-24],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.969,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-19],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.948,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-17],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.347,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-12],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.088,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-11],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.027,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,-5],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.936,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,-3],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.003,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.614,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,6],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.31,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,11],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.886,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,13],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.121,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,18],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.395,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,20],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.765,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.973,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,27],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.488,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,32],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.98,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,34],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.616,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [76,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.946,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,42],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.123,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [76,46],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.979,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,48],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.53,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [76,54],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.336,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,56],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.111,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [76,61],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.922,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,63],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.115,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,68],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.047,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,70],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.699,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [76,74],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.87,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,76],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.744,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [75,81],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.933,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [67,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.733,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [18,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.112,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [25,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.252,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [32,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.686,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [39,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.409,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [46,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.253,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [53,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.301,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [60,82],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.729,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-31,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.511,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-24,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.445,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-17,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.372,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-10,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.527,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-3,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[3.131,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [4,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.988,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [11,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.896,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-45,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.189,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-58,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.956,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-51,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[1.587,2.1]],
      color: '90867a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.983,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-74,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.743,2.1]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-66,83],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,3.818],[2.577,2.1]],
      color: '90867a'
    },
    {
      near: 1,
      t: 'turned',
      at: [3,-26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [3,-26],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-25],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,-25],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-24,-4],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-4],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [26,-4],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [4,26],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,26],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.4,2.291]],
      color: '7d746a'
    },
    {
      near: 1,
      t: 'turned',
      at: [-3,26],
      color: '90867a',
      n: 4,
      capBottom: false,
      layers: [[4.2,1.5],[5.56,1.11],[6.1,0.36],[7.3,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [24,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [24,-40],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [4,-40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [4,-40],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-39],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-39],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [39,-33],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [39,-33],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-32],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-32],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-24],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-24],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-17],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-38,-17],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [18,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [18,40],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [25,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [25,40],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-9,40],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-9,40],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-23,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-23,41],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [39,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [39,41],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-30,41],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,2.546],[4.2,2.291]],
      color: '7d746a'
    },
    {
      near: 2,
      t: 'turned',
      at: [-30,41],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[3.9999999999999996,1.5],[5.36,1.11],[5.9,0.36],[7.1,0.12]]
    },
    { near: 1, t: 'prism', of: { rect: [53,-13,9.4,8.8,0] }, h: 1.5, color: '685f56', inset: 0.35 },
    { near: 1, t: 'prism', of: { rect: [53,-13,6.2,6.2,0] }, y: 1.45, h: 4.6, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [49.4,-13,2.4,3,0] }, y: 1.45, h: 3.8, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [53,-13,6.9,6.9,0] }, y: 6.02, h: 0.5, color: '90867a' },
    { near: 1, t: 'prism', of: { rect: [53,-13,5.2,5.2,0] }, y: 6.5, h: 1.5, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [53,-13,3.8,3.8,0] }, y: 7.97, h: 1.3, color: '90867a' },
    {
      near: 1,
      t: 'turned',
      at: [53,-13],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[9.15,1.6],[10.93,1.184],[11.65,0.384],[13.25,0.128]]
    },
    { near: 1, t: 'box', slot: 'door', color: '2c2723', at: [48.25,1.6,-13], size: [0.24,2.3,1.1] },
    {
      near: 2,
      t: 'turned',
      at: [50.25,-15.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [55.75,-15.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [55.75,-10.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [50.25,-10.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    { near: 1, t: 'prism', of: { rect: [54,12,9.4,8.8,0] }, h: 1.5, color: '685f56', inset: 0.35 },
    { near: 1, t: 'prism', of: { rect: [54,12,6.2,6.2,0] }, y: 1.45, h: 4.6, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [50.4,12,2.4,3,0] }, y: 1.45, h: 3.8, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [54,12,6.9,6.9,0] }, y: 6.02, h: 0.5, color: '90867a' },
    { near: 1, t: 'prism', of: { rect: [54,12,5.2,5.2,0] }, y: 6.5, h: 1.5, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [54,12,3.8,3.8,0] }, y: 7.97, h: 1.3, color: '90867a' },
    {
      near: 1,
      t: 'turned',
      at: [54,12],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[9.15,1.6],[10.93,1.184],[11.65,0.384],[13.25,0.128]]
    },
    { near: 1, t: 'box', slot: 'door', color: '2c2723', at: [49.25,1.6,12], size: [0.24,2.3,1.1] },
    {
      near: 2,
      t: 'turned',
      at: [51.25,9.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [56.75,9.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [56.75,14.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [51.25,14.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    { near: 1, t: 'prism', of: { rect: [12,58,9.4,8.8,0] }, h: 1.5, color: '685f56', inset: 0.35 },
    { near: 1, t: 'prism', of: { rect: [12,58,6.2,6.2,0] }, y: 1.45, h: 4.6, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [15.6,58,2.4,3,0] }, y: 1.45, h: 3.8, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [12,58,6.9,6.9,0] }, y: 6.02, h: 0.5, color: '90867a' },
    { near: 1, t: 'prism', of: { rect: [12,58,5.2,5.2,0] }, y: 6.5, h: 1.5, color: '7d746a' },
    { near: 1, t: 'prism', of: { rect: [12,58,3.8,3.8,0] }, y: 7.97, h: 1.3, color: '90867a' },
    {
      near: 1,
      t: 'turned',
      at: [12,58],
      color: '90867a',
      n: 6,
      capBottom: false,
      layers: [[9.15,1.6],[10.93,1.184],[11.65,0.384],[13.25,0.128]]
    },
    { near: 1, t: 'box', slot: 'door', color: '2c2723', at: [16.75,1.6,58], size: [0.24,2.3,1.1] },
    {
      near: 2,
      t: 'turned',
      at: [9.25,55.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [14.75,55.25],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [14.75,60.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 2,
      t: 'turned',
      at: [9.25,60.75],
      color: '90867a',
      n: 8,
      capBottom: false,
      layers: [[6.4,0.6],[6.766,0.57],[6.804,0.444],[7.336,0.396],[7.602,0.216],[7.716,0.12],[8.4,0.054]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-52,-13],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,6.222],[1.65,5.787],[2.2,3.733]],
      color: '685f56'
    },
    {
      near: 1,
      t: 'turned',
      at: [-52,13],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,6.222],[1.65,5.787],[2.2,3.733]],
      color: '685f56'
    },
    {
      near: 1,
      t: 'turned',
      at: [-11,-56],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,6.222],[1.65,5.787],[2.2,3.733]],
      color: '685f56'
    },
    {
      near: 1,
      t: 'turned',
      at: [11,-57],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,6.222],[1.65,5.787],[2.2,3.733]],
      color: '685f56'
    },
    {
      near: 1,
      t: 'turned',
      at: [-10,58],
      n: 4,
      deg: 45,
      capBottom: false,
      layers: [[-1,6.222],[1.65,5.787],[2.2,3.733]],
      color: '685f56'
    },
    {
      near: 2,
      t: 'statue',
      at: [-3.4,90],
      h: 2.7,
      pedestal: [1.9,1.3],
      color: '90867a',
      stone: '7d746a',
      base: '685f56',
      deg: 0
    },
    {
      near: 2,
      t: 'statue',
      at: [3.4,90],
      h: 2.7,
      pedestal: [1.9,1.3],
      color: '90867a',
      stone: '7d746a',
      base: '685f56',
      deg: 0
    },
    {
      near: 2,
      t: 'statue',
      at: [84,-3.6],
      h: 2.7,
      pedestal: [1.9,1.3],
      color: '90867a',
      stone: '7d746a',
      base: '685f56',
      deg: -90
    },
    {
      near: 2,
      t: 'statue',
      at: [84,3.6],
      h: 2.7,
      pedestal: [1.9,1.3],
      color: '90867a',
      stone: '7d746a',
      base: '685f56',
      deg: -90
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
