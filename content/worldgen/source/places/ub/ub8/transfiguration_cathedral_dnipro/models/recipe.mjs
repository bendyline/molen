// Transfiguration Cathedral: The Transfiguration Cathedral in Dnipro: an ochre yellow neoclassical church with white Doric porticos, a gilded dome on a white drum over the crossing and a tiered white bell tower with a gold needle spire over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'transfiguration_cathedral_dnipro',
  title: 'Transfiguration Cathedral',
  anchor: [35.06651068,48.45818379],
  heading: 36.86989765,
  description: 'The Transfiguration Cathedral in Dnipro: an ochre yellow neoclassical church with white Doric porticos, a gilded dome on a white drum over the crossing and a tiered white bell tower with a gold needle spire over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9b25c', trim: 'eeeade', roof: '7a9488', base: 'a99a86', glass: '333a40', door: '6a4a2c' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,9.9,15.8,28,0] },
      h: 10.2,
      floors: [1.1,1],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.4,
        h: 0.5,
        surround: 'pediment',
        sillAt: 0.25,
        rows: { "1": { style: 'arched', w: 1.2, h: 0.4 } }
      },
      base: { h: 1.1, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'eeeade',
      roof: { type: 'gable', pitch: 20, over: 0.45, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [0,-12.8,28.6,16.2,0] },
      h: 10.2,
      floors: [1.1,1],
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.4,
        h: 0.5,
        surround: 'pediment',
        sillAt: 0.25,
        rows: { "1": { style: 'arched', w: 1.2, h: 0.4 } }
      },
      base: { h: 1.1, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'eeeade',
      roof: { type: 'gable', pitch: 20, over: 0.45, verge: 'board', dir: 0 }
    },
    {
      of: { rect: [0,-15.4,16.4,20,0] },
      h: 10.3,
      floors: [1.1,1],
      face: 'blank',
      base: { h: 1.1, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'eeeade',
      roof: { type: 'gable', pitch: 20, over: 0.45, verge: 'board', dir: 90 }
    },
    {
      of: { rect: [0,18,9,8.4,0] },
      y: 10,
      h: 9.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2.2, h: 0.62, n: 1, surround: 'arch' },
      color: 'eeeade',
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,-12.9,6.2,16,0] },
      y: 11,
      h: 7.6,
      floors: 1,
      color: 'eeeade',
      face: { style: 'arched', bay: 2.4, w: 1.1, h: 0.62 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 15.8, depth: 3.6, h: 8.4, n: 6, r: 0.5, order: 'doric', ped: 2.6, y: 1.1 },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 15, h: 1.1, out: 5.6 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.2, y: 1.1 },
    { t: 'portico', mass: 1, edge: 1, w: 13.6, depth: 2.6, h: 8.4, n: 6, r: 0.45, order: 'doric', ped: 2.3, y: 1.1 },
    { t: 'portico', mass: 1, edge: 3, w: 13.6, depth: 2.6, h: 8.4, n: 6, r: 0.45, order: 'doric', ped: 2.3, y: 1.1 },
    {
      t: 'turned',
      at: [0,-12.9],
      layers: [[18.6,6.1],[20.2,5.75],[22,4.7],[23.4,3.1],[24.2,1.2]],
      n: 16,
      color: 'd8a93c'
    },
    { t: 'turned', near: 1, at: [0,-12.9], layers: [[24,1.2],[26,1.2],[26.2,1.45]], n: 8, color: 'eeeade' },
    { t: 'turned', near: 1, at: [0,-12.9], layers: [[26.2,1.35],[27.2,1],[28,0.1]], n: 8, color: 'd8a93c' },
    { t: 'finial', at: [0,-12.9], y: 27.8, h: 2, kind: 'cross' },
    { t: 'box', at: [0,19.2,18], size: [6.4,0.5,6], color: 'eeeade', deg: 0 },
    { t: 'turned', at: [0,18], layers: [[19.6,3.2],[25.4,3.1],[25.6,3.5],[26.1,3.5]], n: 8, deg: 22.5, color: 'eeeade' },
    { t: 'box', at: [0,20.8,20.95], size: [1.3,3.2,0.14], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [2.95,20.8,18], size: [1.3,3.2,0.14], deg: 90, near: 1, slot: 'glass' },
    { t: 'box', at: [3.612708057484692e-16,20.8,15.05], size: [1.3,3.2,0.14], deg: 180, near: 1, slot: 'glass' },
    { t: 'box', at: [-2.95,20.8,18], size: [1.3,3.2,0.14], deg: 270, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-3.7,14.6], layers: [[19.2,0.35],[20.6,0.45],[21.4,0.08]], n: 8, color: 'eeeade' },
    { t: 'turned', near: 1, at: [3.7,14.6], layers: [[19.2,0.35],[20.6,0.45],[21.4,0.08]], n: 8, color: 'eeeade' },
    { t: 'turned', near: 1, at: [3.7,21.4], layers: [[19.2,0.35],[20.6,0.45],[21.4,0.08]], n: 8, color: 'eeeade' },
    { t: 'turned', near: 1, at: [-3.7,21.4], layers: [[19.2,0.35],[20.6,0.45],[21.4,0.08]], n: 8, color: 'eeeade' },
    { t: 'turned', at: [0,18], layers: [[26.1,2.1],[29.4,2.1],[29.8,2.4]], n: 8, deg: 22.5, color: 'eeeade' },
    { t: 'turned', at: [0,18], layers: [[29.8,2.3],[30.8,2.1],[32.2,0.85]], n: 8, deg: 22.5, color: '5f8a78' },
    { t: 'turned', at: [0,18], layers: [[32.2,0.85],[34,0.6],[34.4,0.75],[43,0.08]], n: 8, color: 'd8a93c' },
    { t: 'finial', at: [0,18], y: 42.8, h: 2.2, kind: 'cross' }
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
