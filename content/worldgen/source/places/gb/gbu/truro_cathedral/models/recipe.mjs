// Truro Cathedral: Truro Cathedral by J. L. Pearson: a Gothic Revival cathedral of pale stone with steep slate roofs, two spired towers at the west front, a taller central tower and spire over the crossing and a small green copper spire on the south side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'truro_cathedral',
  title: 'Truro Cathedral',
  anchor: [-5.0512656,50.2641221],
  heading: 93,
  description: 'Truro Cathedral by J. L. Pearson: a Gothic Revival cathedral of pale stone with steep slate roofs, two spired towers at the west front, a taller central tower and spire over the crossing and a small green copper spire on the south side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b3a281', roof: '5d6066', trim: 'cdbd99', base: '93897a', glass: '343b46', door: '4a3728' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.4,20,11.4,38,0] },
      y: 0.01,
      h: 21,
      floors: [1.3,1],
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.7, sillAt: 0.14, frame: 'cdbd99', rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'b3a281', verge: 'coped' }
    },
    {
      of: { rect: [-8.9,21,5.6,29,0] },
      y: 0.02,
      h: 12.5,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdbd99', surround: 'hood', trim: 'cdbd99' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [8.1,21,5.6,29,0] },
      y: 0.03,
      h: 12.5,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdbd99', surround: 'hood', trim: 'cdbd99' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'shed', down: 0, pitch: 24 }
    },
    {
      of: { rect: [-0.4,-3,36,10,0] },
      y: 0.04,
      h: 21,
      floors: [1.3,1],
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.7, sillAt: 0.14, frame: 'cdbd99', rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.4, gableColor: 'b3a281', verge: 'coped' }
    },
    {
      of: { rect: [-0.4,-26,11.4,37,0] },
      y: 0.05,
      h: 21,
      floors: [1.3,1],
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.7, sillAt: 0.14, frame: 'cdbd99', rows: { "0": 'blank' } },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'b3a281', verge: 'coped' }
    },
    {
      of: { rect: [-8.9,-26,5.4,36,0] },
      y: 0.06,
      h: 12.5,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdbd99', surround: 'hood', trim: 'cdbd99' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [8.3,-26,5.6,36,0] },
      y: 0.07,
      h: 12.5,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdbd99', surround: 'hood', trim: 'cdbd99' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'shed', down: 0, pitch: 24 }
    },
    {
      of: { rect: [16.4,-25.6,5.2,24,0] },
      y: 0.09,
      h: 7.5,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'cdbd99', surround: 'hood', trim: 'cdbd99' },
      cornice: 'corbel',
      corniceColor: 'cdbd99',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: 'b3a281' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [-7.9,40,8.6,8.6,0] },
      y: 0,
      h: 33,
      inset: 0.12,
      color: 'b3a281',
      top: 'cdbd99',
      rows: [
        { y: 22, h: 7.4, w: 1.1, bay: 2.8666666666666667, color: '2c2a28', frame: 'cdbd99', hood: 'cdbd99' },
        { y: 12, h: 5, w: 1.1, bay: 2.8666666666666667, frame: 'cdbd99' }
      ]
    },
    { t: 'box', at: [-7.9,20,40], size: [9.1,0.6,9.1], color: 'cdbd99', near: 1 },
    { t: 'box', at: [-7.9,32.7,40], size: [9.299999999999999,0.8,9.299999999999999], color: 'cdbd99' },
    {
      t: 'turned',
      at: [-12,35.9],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-12,44.1],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8000000000000007,35.9],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8000000000000007,44.1],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-7.9,40], layers: [[33,3.956],[61,0.08]], color: 'cdbd99', n: 8 },
    { t: 'turned', at: [-7.9,43.096], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [-4.804,40], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [-7.9,36.904], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [-10.996,40], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'finial', at: [-7.9,40], y: 60.8, kind: 'cross', h: 1.6 },
    {
      t: 'prism',
      of: { rect: [7.1,40,8.6,8.6,0] },
      y: 0,
      h: 33,
      inset: 0.12,
      color: 'b3a281',
      top: 'cdbd99',
      rows: [
        { y: 22, h: 7.4, w: 1.1, bay: 2.8666666666666667, color: '2c2a28', frame: 'cdbd99', hood: 'cdbd99' },
        { y: 12, h: 5, w: 1.1, bay: 2.8666666666666667, frame: 'cdbd99' }
      ]
    },
    { t: 'box', at: [7.1,20,40], size: [9.1,0.6,9.1], color: 'cdbd99', near: 1 },
    { t: 'box', at: [7.1,32.7,40], size: [9.299999999999999,0.8,9.299999999999999], color: 'cdbd99' },
    {
      t: 'turned',
      at: [3,35.9],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3,44.1],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,35.9],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,44.1],
      layers: [[30.5,0.75],[34.5,0.75],[34.9,0.95],[41,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [7.1,40], layers: [[33,3.956],[61,0.08]], color: 'cdbd99', n: 8 },
    { t: 'turned', at: [7.1,43.096], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [10.196,40], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [7.1,36.904], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [4.004,40], layers: [[33,1],[36,1],[39.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'finial', at: [7.1,40], y: 60.8, kind: 'cross', h: 1.6 },
    {
      t: 'prism',
      of: { rect: [-0.4,-3.4,11.4,11.4,0] },
      y: 0,
      h: 44,
      inset: 0.12,
      color: 'b3a281',
      top: 'cdbd99',
      rows: [
        { y: 33, h: 7.4, w: 1.1, bay: 3.8000000000000003, color: '2c2a28', frame: 'cdbd99', hood: 'cdbd99' },
        { y: 23, h: 5, w: 1.1, bay: 3.8000000000000003, frame: 'cdbd99' }
      ]
    },
    { t: 'box', at: [-0.4,31,-3.4], size: [11.9,0.6,11.9], color: 'cdbd99', near: 1 },
    { t: 'box', at: [-0.4,43.7,-3.4], size: [12.1,0.8,12.1], color: 'cdbd99' },
    {
      t: 'turned',
      at: [-5.9,-8.9],
      layers: [[41.5,0.75],[45.5,0.75],[45.9,0.95],[52,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,2.1],
      layers: [[41.5,0.75],[45.5,0.75],[45.9,0.95],[52,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.1,-8.9],
      layers: [[41.5,0.75],[45.5,0.75],[45.9,0.95],[52,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.1,2.1],
      layers: [[41.5,0.75],[45.5,0.75],[45.9,0.95],[52,0.05]],
      color: 'cdbd99',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-0.4,-3.4], layers: [[44,5.244000000000001],[76,0.08]], color: 'cdbd99', n: 8 },
    { t: 'turned', at: [-0.4,0.7040000000000002], layers: [[44,1],[47,1],[50.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [3.704,-3.4], layers: [[44,1],[47,1],[50.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [-0.4,-7.504], layers: [[44,1],[47,1],[50.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'turned', at: [-4.5040000000000004,-3.4], layers: [[44,1],[47,1],[50.4,0.04]], color: 'b3a281', n: 4, near: 1 },
    { t: 'finial', at: [-0.4,-3.4], y: 75.8, kind: 'cross', h: 1.6 },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 6.4, h: 3, y: 26, thick: 0.6, finial: 'cross' },
    { t: 'portal', mass: 0, edge: 0, w: 5.2, h: 8, d: 2.4, rise: 3.4, doorW: 3, doorH: 5.4, roofColor: '5d6066' },
    { t: 'rose', mass: 0, edge: 0, y: 17, r: 2.4, petals: 10 },
    { t: 'turned', at: [-6.38,40.6], layers: [[0,0.8],[23,0.8],[27,0.04]], color: 'cdbd99', n: 6, near: 1 },
    { t: 'turned', at: [5.579999999999999,40.6], layers: [[0,0.8],[23,0.8],[27,0.04]], color: 'cdbd99', n: 6, near: 1 },
    { t: 'rose', mass: 3, edge: 1, y: 16, r: 2.8, petals: 12 },
    { t: 'rose', mass: 3, edge: 3, y: 16, r: 2.8, petals: 12 },
    { t: 'door', mass: 3, edge: 1, w: 2.6, h: 4.6, head: 'pointed' },
    { t: 'turned', at: [18,1.4], layers: [[0,0.9],[27,0.9],[27.4,1.1],[32,0.05]], color: 'cdbd99', n: 8, near: 1 },
    { t: 'turned', at: [18,-7.4], layers: [[0,0.9],[27,0.9],[27.4,1.1],[32,0.05]], color: 'cdbd99', n: 8, near: 1 },
    { t: 'turned', at: [-18.8,1.4], layers: [[0,0.9],[27,0.9],[27.4,1.1],[32,0.05]], color: 'cdbd99', n: 8, near: 1 },
    { t: 'turned', at: [-18.8,-7.4], layers: [[0,0.9],[27,0.9],[27.4,1.1],[32,0.05]], color: 'cdbd99', n: 8, near: 1 },
    { t: 'turned', at: [-6,-44.3], layers: [[0,0.9],[25,0.9],[30,0.05]], color: 'cdbd99', n: 8, near: 1 },
    { t: 'turned', at: [5.2,-44.3], layers: [[0,0.9],[25,0.9],[30,0.05]], color: 'cdbd99', n: 8, near: 1 },
    {
      t: 'prism',
      of: { rect: [16.6,-10.8,4.6,4.6,0] },
      y: 0,
      h: 18,
      inset: 0.02,
      color: 'b3a281',
      top: 'cdbd99',
      rows: [{"y":13,"h":3.4,"w":0.8,"bay":1.5,"frame":"cdbd99"}]
    },
    { t: 'turned', at: [16.6,-10.8], layers: [[18,2.9],[20,1.8],[30,0.1]], color: '7ca08c', n: 8 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.2, w: 0.8, h: 10.4, d: 1 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.2, w: 0.8, h: 10.4, d: 1 }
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
