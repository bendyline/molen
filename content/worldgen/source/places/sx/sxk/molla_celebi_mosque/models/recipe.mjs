// Molla Çelebi Mosque: Molla Çelebi Mosque at Fındıklı by Sinan: a pale limestone prayer hall under a lead dome on a windowed drum ringed by half domes, a domed five-bay portico with pointed arches, a projecting mihrab bay and one slim minaret with a single balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'molla_celebi_mosque',
  title: 'Molla Çelebi Mosque',
  anchor: [28.99058224,41.03210141],
  heading: 138.0127875,
  description: 'Molla Çelebi Mosque at Fındıklı by Sinan: a pale limestone prayer hall under a lead dome on a windowed drum ringed by half domes, a domed five-bay portico with pointed arches, a projecting mihrab bay and one slim minaret with a single balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c6beac', trim: 'd4cdbd', roof: '79808a', base: 'a69f8f', glass: '353c42', door: '4d3a2a' },
  mat: { wall: 'stone_limestone', roof: 'metal_painted', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.3,-0.9,19.3,16.8,0] },
      h: 9.8,
      floors: [4.4,5.4],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": { style: 'slits', w: 1.1, h: 0.45, head: 'flat', surround: 'flat' } }
      },
      base: { h: 0.6, out: 0.15 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0.5,-11.6,8.9,4.8,0] },
      h: 8.6,
      floors: [4,4.6],
      face: { style: 'arched', bay: 2.8, w: 1, h: 0.55, sillAt: 0.22, lights: [2,3], surround: 'arch' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 16, over: 0.2 }
    },
    {
      of: { rect: [0.4,10.8,26.8,6.7,0] },
      y: 7.1,
      h: 0.9,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    { of: { rect: [0.4,10.8,26.4,6.3,0] }, h: 7.1, hidden: true },
    {
      of: { circle: [0.3,-0.8,7.5,8,22.5] },
      y: 9.8,
      h: 2.5,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.66, n: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14, over: 0.15 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edges: [0],
      depth: 0,
      thick: 0.6,
      h: 7.1,
      bay: 5.25,
      w: 4.3,
      open: 6.3,
      head: 'pointed',
      color: 'c6beac',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 3,
      edges: [1,3],
      depth: 0,
      thick: 0.6,
      h: 7.1,
      bay: 6.2,
      w: 4.6,
      open: 6.5,
      head: 'pointed',
      color: 'c6beac',
      roof: 0
    },
    {
      t: 'cupola',
      near: 1,
      at: [-10.2,10.9],
      y: 8,
      r: 2.2,
      n: 8,
      drum: 0.7,
      rise: 1.6,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finialH: 0.7
    },
    {
      t: 'cupola',
      near: 1,
      at: [-4.9,10.9],
      y: 8,
      r: 2.2,
      n: 8,
      drum: 0.7,
      rise: 1.6,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finialH: 0.7
    },
    {
      t: 'cupola',
      near: 1,
      at: [0.4,10.9],
      y: 8,
      r: 2.2,
      n: 8,
      drum: 0.7,
      rise: 1.6,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finialH: 0.7
    },
    {
      t: 'cupola',
      near: 1,
      at: [5.7,10.9],
      y: 8,
      r: 2.2,
      n: 8,
      drum: 0.7,
      rise: 1.6,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finialH: 0.7
    },
    {
      t: 'cupola',
      near: 1,
      at: [11,10.9],
      y: 8,
      r: 2.2,
      n: 8,
      drum: 0.7,
      rise: 1.6,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finialH: 0.7
    },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 4, head: 'pointed' },
    {
      t: 'cupola',
      at: [0.3,-0.8],
      y: 12.6,
      r: 6.1,
      n: 16,
      drum: 2,
      wins: 16,
      rise: 4.3,
      shape: 'dome',
      ribs: 16,
      color: '8b8d8c',
      roofSlot: 'roof',
      finial: 'crescent',
      finialH: 1.8
    },
    {
      t: 'cupola',
      at: [6.593250352560274,4.998275605729689],
      y: 9.8,
      r: 2.9,
      n: 8,
      drum: 1.1,
      near: 1,
      wins: 4,
      rise: 2.2,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      at: [-5.993250352560273,4.99827560572969],
      y: 9.8,
      r: 2.9,
      n: 8,
      drum: 1.1,
      near: 1,
      wins: 4,
      rise: 2.2,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      at: [-5.993250352560275,-6.598275605729689],
      y: 9.8,
      r: 2.9,
      n: 8,
      drum: 1.1,
      near: 1,
      wins: 4,
      rise: 2.2,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      at: [6.593250352560272,-6.5982756057296905],
      y: 9.8,
      r: 2.9,
      n: 8,
      drum: 1.1,
      near: 1,
      wins: 4,
      rise: 2.2,
      shape: 'dome',
      color: 'c6beac',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'turned',
      at: [7.044320587332392,1.9935890562651555],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [7.044320587332392,1.9935890562651555],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0935890562651553,5.944320587332393],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0935890562651553,5.944320587332393],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4935890562651553,5.944320587332393],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4935890562651553,5.944320587332393],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.444320587332393,1.993589056265156],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.444320587332393,1.993589056265156],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.4443205873323945,-3.5935890562651513],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.4443205873323945,-3.5935890562651513],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4935890562651535,-7.544320587332393],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4935890562651535,-7.544320587332393],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0935890562651567,-7.544320587332392],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0935890562651567,-7.544320587332392],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    {
      t: 'turned',
      at: [7.044320587332393,-3.593589056265154],
      layers: [[9.8,0.75],[13,0.75]],
      n: 6,
      color: '9a9a94',
      near: 1
    },
    {
      t: 'turned',
      at: [7.044320587332393,-3.593589056265154],
      layers: [[13,0.85],[13.7,0.6],[14.3,0.06]],
      n: 6,
      color: '79808a',
      near: 1
    },
    { t: 'turned', at: [11.1,6.8], layers: [[0,1.5],[7.6,1.5],[9.8,1.02]], n: 12, color: 'c6beac' },
    { t: 'minaret', at: [11.1,6.8], r: 0.95, h: 34, balconies: 1, top: 'cone', topColor: '5f6670', color: 'd8d2c4' }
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
