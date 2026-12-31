// Northwest African American Museum: The former Colman School in Seattle: a long red brick school on a pale stone base with gabled end wings, a central red gable over an arched stone entrance and brown roofs with small vent cupolas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'northwest_african_american_museum',
  title: 'Northwest African American Museum',
  anchor: [-122.30185314,47.58914042],
  heading: -90,
  description: 'The former Colman School in Seattle: a long red brick school on a pale stone base with gabled end wings, a central red gable over an arched stone entrance and brown roofs with small vent cupolas.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '93503f', trim: 'd8cfbb', roof: '7a5f50', base: 'c6bda8', glass: '39434d', door: '4a3a30' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0.5,-1.5,35.4,25.4,0] },
      h: 13,
      floors: [3,3.6,3.6,3],
      face: { style: 'georgian', bay: 2.7, w: 1.35, h: 0.66, rows: { "0": { h: 0.45 } } },
      base: { h: 3, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { rect: [-24.3,9,14.8,30,0] },
      h: 13.3,
      floors: [3,3.6,3.6,3],
      face: { style: 'georgian', bay: 3, w: 1.5, h: 0.66, rows: { "0": { h: 0.45 } } },
      base: { h: 3, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 31, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [24.4,6.5,12.8,28.4,0] },
      h: 13.4,
      floors: [3,3.6,3.6,3],
      face: { style: 'georgian', bay: 3, w: 1.5, h: 0.66, rows: { "0": { h: 0.45 } } },
      base: { h: 3, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [-0.6,-18.6,19,9.6,0] },
      h: 9,
      floors: [3,3,3],
      face: { style: 'georgian', bay: 3.2, w: 1.4 },
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [23.9,-15,13.6,15.4,0] },
      h: 10,
      floors: [3,3.5,3.5],
      face: { style: 'georgian', bay: 3.2, w: 1.4 },
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [0.5,11.3,8.6,1.2,0] },
      h: 9.6,
      y: 0.02,
      color: 'd8cfbb',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-23.5,-10,11,8.4,0] },
      h: 5.4,
      y: 0.02,
      color: 'd5ccb4',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', x: 0, w: 3.2, h: 4.3, y: 0.7, head: 'round', steps: 4, color: '3c322c', mass: 5, edge: 0 },
    { t: 'box', at: [0.5,5.3,11.96], size: [4.3,0.45,0.12], color: 'b9ae98' },
    { t: 'box', at: [0.5,6.4,11.95], size: [2.2,2.4,0.1], slot: 'glass' },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 11,
      shape: 'triangle',
      h: 4.2,
      thick: 0.9,
      out: 0.15,
      holes: [{"x":0,"y":0.7,"w":1.6,"h":1.4,"head":"round"}]
    },
    {
      t: 'cupola',
      at: [-9,-1.5],
      y: 18.4,
      r: 1.2,
      n: 4,
      drum: 1.6,
      rise: 1.2,
      shape: 'pyramid',
      roofSlot: 'roof',
      wins: 4
    },
    {
      t: 'cupola',
      at: [10,-1.5],
      y: 18.4,
      r: 1.2,
      n: 4,
      drum: 1.6,
      rise: 1.2,
      shape: 'pyramid',
      roofSlot: 'roof',
      wins: 4
    },
    { t: 'relief', mass: 6, edge: 0, u: 0.3, w: 1.6, h: 4.4, y: 0.4, color: '93503f' },
    { t: 'relief', mass: 6, edge: 0, u: 0.72, w: 1.6, h: 4.4, y: 0.4, color: '93503f' }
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
