// Holy Trinity Church, Long Melford: Long late Gothic church in flint and pale stone with a continuous row of clerestory windows, battlemented aisles, a tall pinnacled west tower and a lady chapel with three gables at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_church_long_melford',
  title: 'Holy Trinity Church, Long Melford',
  anchor: [0.72095117,52.08775059],
  heading: 94.48460601,
  description: 'Long late Gothic church in flint and pale stone with a continuous row of clerestory windows, battlemented aisles, a tall pinnacled west tower and a lady chapel with three gables at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a59f90', trim: 'd0c7b0', roof: '9fa4a5', base: '8d877a', glass: '39434d', door: '54402e', gold: 'b89a52' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-1.8,2.6,10.2,50.4,0] },
      h: 13,
      floors: [7.6,5.4],
      face: {
        rows: {
          "0": 'blank',
          "1": { style: 'tudor', bay: 2.75, w: 1.9, h: 0.66, sillAt: 0.14, lights: [3,1], head: 'pointed', edge: 0.3 }
        },
        style: 'tudor'
      },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 15, color: '9fa4a5', verge: 'coped', gableColor: 'a59f90' }
    },
    {
      of: { rect: [-9.6,3,5.4,50.8,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 3, h: 0.62, sillAt: 0.2, lights: [4,1] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.55, h: 0.55 }, color: '888d8e' }
    },
    {
      of: { rect: [6,3,5.4,50.8,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 3, h: 0.62, sillAt: 0.2, lights: [4,1] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.55, h: 0.55 }, color: '888d8e' }
    },
    {
      of: { rect: [-4.6,-30.6,4.55,15.8,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.66, sillAt: 0.18, lights: [3,1] },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.2, color: '96604a', verge: 'coped', gableColor: 'a59f90' }
    },
    {
      of: { rect: [0,-30.6,4.55,15.8,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.66, sillAt: 0.18, lights: [3,1] },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.2, color: '96604a', verge: 'coped', gableColor: 'a59f90' }
    },
    {
      of: { rect: [4.6,-30.6,4.55,15.8,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.66, sillAt: 0.18, lights: [3,1] },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.2, color: '96604a', verge: 'coped', gableColor: 'a59f90' }
    },
    {
      of: { rect: [-1.7,32.9,9.4,9.4,0] },
      y: 0.02,
      h: 34,
      floors: [9,10,7,8],
      face: {
        style: 'gothic',
        bay: 99,
        n: 1,
        w: 2,
        h: 0.5,
        lights: [2,1],
        rows: { "0": 'blank', "3": { bay: 3.4, w: 1.8, h: 0.74, sillAt: 0.12, n: 2, glass: '23282c' } }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.6, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-6.4,28.2],
      n: 8,
      slot: 'wall',
      color: 'd0c7b0',
      layers: [[0,1.15],[34,0.95],[34.3,1.25],[34.9,0.95],[37,0.85],[37.3,1.1],[37.7,0.7],[42,0.05]]
    },
    { t: 'finial', at: [-6.4,28.2], y: 41.8, kind: 'vane', h: 1.2 },
    {
      t: 'turned',
      at: [-6.4,37.6],
      n: 8,
      slot: 'wall',
      color: 'd0c7b0',
      layers: [[0,1.15],[34,0.95],[34.3,1.25],[34.9,0.95],[37,0.85],[37.3,1.1],[37.7,0.7],[42,0.05]]
    },
    { t: 'finial', at: [-6.4,37.6], y: 41.8, kind: 'vane', h: 1.2 },
    {
      t: 'turned',
      at: [3,28.2],
      n: 8,
      slot: 'wall',
      color: 'd0c7b0',
      layers: [[0,1.15],[34,0.95],[34.3,1.25],[34.9,0.95],[37,0.85],[37.3,1.1],[37.7,0.7],[42,0.05]]
    },
    { t: 'finial', at: [3,28.2], y: 41.8, kind: 'vane', h: 1.2 },
    {
      t: 'turned',
      at: [3,37.6],
      n: 8,
      slot: 'wall',
      color: 'd0c7b0',
      layers: [[0,1.15],[34,0.95],[34.3,1.25],[34.9,0.95],[37,0.85],[37.3,1.1],[37.7,0.7],[42,0.05]]
    },
    { t: 'finial', at: [3,37.6], y: 41.8, kind: 'vane', h: 1.2 },
    {
      t: 'turned',
      at: [-1.7,37.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[35,0.42],[36.89,0.42],[37.115,0.5670000000000001],[37.385,0.357],[39.5,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-1.7,28.299999999999997],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[35,0.42],[36.89,0.42],[37.115,0.5670000000000001],[37.385,0.357],[39.5,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3,32.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[35,0.42],[36.89,0.42],[37.115,0.5670000000000001],[37.385,0.357],[39.5,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.4,32.9],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[35,0.42],[36.89,0.42],[37.115,0.5670000000000001],[37.385,0.357],[39.5,0.05]],
      color: 'd0c7b0'
    },
    { t: 'bands', mass: 6, ys: [9,19,26], h: 0.45, out: 0.25, color: 'd0c7b0' },
    { t: 'window', at: [-1.7,37.75], deg: 0, y: 8, w: 3.6, h: 8, head: 'pointed', lights: [4,3] },
    { t: 'door', at: [-1.7,37.75], deg: 0, w: 2.6, h: 4.6, head: 'pointed', surround: 'arch' },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-21,0.16,1.2,0.5,0],[8.75,7.6,-21,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-18.25,0.16,1.2,0.5,0],[8.75,7.6,-18.25,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-15.5,0.16,1.2,0.5,0],[8.75,7.6,-15.5,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-12.75,0.16,1.2,0.5,0],[8.75,7.6,-12.75,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-10,0.16,1.2,0.5,0],[8.75,7.6,-10,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-7.25,0.16,1.2,0.5,0],[8.75,7.6,-7.25,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-4.5,0.16,1.2,0.5,0],[8.75,7.6,-4.5,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,-1.75,0.16,1.2,0.5,0],[8.75,7.6,-1.75,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,1,0.16,1.2,0.5,0],[8.75,7.6,1,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,3.75,0.16,1.2,0.5,0],[8.75,7.6,3.75,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,6.5,0.16,1.2,0.5,0],[8.75,7.6,6.5,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,9.25,0.16,1.2,0.5,0],[8.75,7.6,9.25,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,12,0.16,1.2,0.5,0],[8.75,7.6,12,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,14.75,0.16,1.2,0.5,0],[8.75,7.6,14.75,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,17.5,0.16,1.2,0.5,0],[8.75,7.6,17.5,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,20.25,0.16,1.2,0.5,0],[8.75,7.6,20.25,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,23,0.16,1.2,0.5,0],[8.75,7.6,23,0.16,1.2,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0c7b0',
      at: [[-12.45,7.6,25.75,0.16,1.2,0.5,0],[8.75,7.6,25.75,0.16,1.2,0.5,0]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,-21,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,-21],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,-21,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,-21],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,-15.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,-15.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,-15.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,-15.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,-10,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,-10],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,-10,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,-10],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,-4.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,-4.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,-4.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,-4.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,1,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,1],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,1,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,1],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,6.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,6.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,6.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,6.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,12,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,12],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,12,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,12],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,17.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,17.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,17.5,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,17.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[-12.6,0,23,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [-12.6,23],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'd0c7b0', at: [[8.95,0,23,0.8,7.8,0.7,0]] },
    {
      t: 'turned',
      at: [8.95,23],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9,0.3],[9.924,0.3],[10.034,0.405],[10.166,0.255],[11.2,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,-21],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,-21],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,-15.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,-15.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,-10],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,-10],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,-4.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,-4.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,1],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,1],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,6.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,6.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,12],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,12],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,17.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,17.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [-6.9,23],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    {
      t: 'turned',
      at: [3.3,23],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[13.2,0.24],[14.123999999999999,0.24],[14.234,0.324],[14.366,0.204],[15.399999999999999,0.05]],
      color: 'd0c7b0'
    },
    { t: 'window', at: [-4.6,-38.75], deg: 180, y: 1.4, w: 2.6, h: 4, head: 'pointed', lights: [3,2] },
    { t: 'window', at: [0,-38.75], deg: 180, y: 1.4, w: 2.6, h: 4, head: 'pointed', lights: [3,2] },
    { t: 'window', at: [4.6,-38.75], deg: 180, y: 1.4, w: 2.6, h: 4, head: 'pointed', lights: [3,2] },
    { t: 'window', at: [-1.8,-22.75], deg: 180, y: 9.4, w: 5, h: 3.2, head: 'pointed', lights: [5,1] },
    { t: 'finial', at: [-1.8,-22.4], y: 15.4, kind: 'cross', h: 1.4 }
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
