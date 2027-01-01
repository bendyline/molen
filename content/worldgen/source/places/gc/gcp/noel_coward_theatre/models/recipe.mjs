// Noël Coward Theatre: The Noel Coward Theatre in St Martin's Lane: a white Edwardian front with a pediment over three tall arched openings and balcony in the middle, balustrade and ball finials, a vertical Noel Coward sign and a dark canopy lit along its edge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'noel_coward_theatre',
  title: 'Noël Coward Theatre',
  anchor: [-0.1274555,51.511114],
  heading: 90,
  description: 'The Noel Coward Theatre in St Martin\'s Lane: a white Edwardian front with a pediment over three tall arched openings and balcony in the middle, balustrade and ball finials, a vertical Noel Coward sign and a dark canopy lit along its edge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'dcd6c8', trim: 'ebe6da', roof: '5b5d60', base: '8a857c', glass: '2a3138', door: '6b241c' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1,-13.3,24,12.600000000000001,0] },
      h: 17.2,
      floors: [4.6,4.6,4.2,3.8],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.3,
        h: 0.6,
        lights: [2,2],
        surround: 'lintel',
        frame: 'eeeae0',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.7 } }
      },
      faces: { "0": 'blank' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.8999999999999995,6.25,23.6,26.5,0] },
      y: 0.02,
      h: 15.5,
      floors: 4,
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.5 },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-1,-18.025,13.6,4.050000000000001,0] },
      y: 4.6,
      h: 12.6,
      floors: [8.8,3.8],
      face: 'blank',
      faces: {
        "2": {
          style: 'arched',
          bay: 3.2,
          w: 1.9,
          h: 0.74,
          n: 4,
          sillAt: 0.1,
          rows: { "1": { style: 'georgian', bay: 3.2, w: 1.2, h: 0.55, n: 4 } }
        }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'front', mass: 2, edge: 2, shape: 'triangle', w: 14, h: 3.4, thick: 0.7, out: 0.2 },
    { t: 'balustrade', mass: 0, edges: [2,1,3], kind: 'stone', y: 17.5, d: -0.2 },
    { t: 'balcony', mass: 2, edge: 2, w: 13.4, depth: 0.9, y: 0.2 },
    {
      t: 'turned',
      near: 1,
      at: [-6.55,-20.400000000000002],
      color: 'ebe6da',
      layers: [[5.3,0.35000000000000003],[5.552,0.30800000000000005],[5.58,0.28],[12.54,0.23800000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.55,-20.400000000000002],
      color: 'ebe6da',
      layers: [[12.54,0.23800000000000002],[12.932,0.37800000000000006],[13.1,0.406]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3499999999999996,-20.400000000000002],
      color: 'ebe6da',
      layers: [[5.3,0.35000000000000003],[5.552,0.30800000000000005],[5.58,0.28],[12.54,0.23800000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3499999999999996,-20.400000000000002],
      color: 'ebe6da',
      layers: [[12.54,0.23800000000000002],[12.932,0.37800000000000006],[13.1,0.406]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.050000000000000044,-20.400000000000002],
      color: 'ebe6da',
      layers: [[5.3,0.35000000000000003],[5.552,0.30800000000000005],[5.58,0.28],[12.54,0.23800000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.050000000000000044,-20.400000000000002],
      color: 'ebe6da',
      layers: [[12.54,0.23800000000000002],[12.932,0.37800000000000006],[13.1,0.406]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.1500000000000004,-20.400000000000002],
      color: 'ebe6da',
      layers: [[5.3,0.35000000000000003],[5.552,0.30800000000000005],[5.58,0.28],[12.54,0.23800000000000002]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.1500000000000004,-20.400000000000002],
      color: 'ebe6da',
      layers: [[12.54,0.23800000000000002],[12.932,0.37800000000000006],[13.1,0.406]]
    },
    { t: 'finial', at: [-13,-19.6], y: 18.1, h: 1.6, kind: 'ball', color: 'cfc9bb' },
    { t: 'finial', at: [11,-19.6], y: 18.1, h: 1.6, kind: 'ball', color: 'cfc9bb' },
    { t: 'finial', at: [-7.8,-20.05], y: 18.1, h: 1.6, kind: 'ball', color: 'cfc9bb' },
    { t: 'finial', at: [5.8,-20.05], y: 18.1, h: 1.6, kind: 'ball', color: 'cfc9bb' },
    { t: 'box', at: [6.4,7.43,-20.3], size: [0.35,9.215,1.4], color: '2b2b30' },
    { t: 'sign', at: [6.2,-20.3], deg: 90, y: 8, h: 0.95, text: 'C\nO\nW\nA\nR\nD', color: 'f6f2e4' },
    { t: 'sign', at: [6.6000000000000005,-20.3], deg: -90, y: 8, h: 0.95, text: 'C\nO\nW\nA\nR\nD', color: 'f6f2e4' },
    { t: 'sign', at: [6.62,-20.3], deg: -90, y: 17.1, h: 0.7, text: 'NOEL', color: '2b2b30', board: 'ebe6da' },
    { t: 'box', at: [-1,3.6,-20.700000000000003], size: [24,0.75,2.2], color: '26262a' },
    { t: 'box', at: [-1,3.5,-21.75], size: [24.1,0.12,0.2], color: 'f4d98c' },
    { t: 'sign', at: [-1,-21.82], deg: 180, y: 3.75, h: 0.45, text: 'NOEL COWARD THEATRE', color: 'f4e6b8', w: 16 },
    { t: 'box', at: [-2.5,7.2,-21.700000000000003], size: [3,3,0.2], color: 'f1efe8' },
    { t: 'sign', at: [-2.5,-21.82], deg: 180, y: 8.3, h: 0.7, text: 'IGUANA', color: '3a4a3a', w: 2.6 },
    { t: 'door', mass: 0, edge: 2, x: 9, w: 2, h: 3, head: 'round' }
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
