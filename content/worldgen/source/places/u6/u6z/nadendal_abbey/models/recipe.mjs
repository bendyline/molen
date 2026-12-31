// Nådendal Abbey: Naantali convent church, what remains of Nådendal Abbey: a long grey granite hall church with a very high dark roof and buttresses, and a square granite west tower under a tall brown shingled bell roof with a small lantern and spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nadendal_abbey',
  title: 'Nådendal Abbey',
  anchor: [22.0152574,60.4711277],
  heading: 107,
  description: 'Naantali convent church, what remains of Nådendal Abbey: a long grey granite hall church with a very high dark roof and buttresses, and a square granite west tower under a tall brown shingled bell roof with a small lantern and spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.9,
    z: -34,
    step: 6,
    nx: 8,
    h: [3.1,3.7,4.2,4.5,4.7,4.3,3.7,2.7,2.8,3.1,3.6,4,4.1,3.8,3.3,2.4,2.4,2.6,2.9,3.2,3.3,3.2,2.8,1.8,1.9,2,2.2,2.4,2.4,2.2,1.8,1.1,1.5,1.4,1.3,1.4,1.3,1.2,0.8,0.2,1.5,1,0.7,0.6,0.4,0.2,-0.2,-0.8,1.7,0.9,0.3,-0.1,-0.5,-0.8,-1.3,-1.8,2,1,0.2,-0.6,-1.2,-1.7,-2.3,-2.8,2.5,1.4,0.3,-0.8,-1.6,-2.4,-3,-3.6,3,1.8,0.6,-0.7,-1.8,-2.8,-3.5,-4.3,3.5,2.3,1,-0.3,-1.6,-2.9,-3.9,-4.9,3.8,2.8,1.6,0.2,-1.3,-2.6,-3.9,-5,4,3.1,2,0.7,-0.7,-2.2,-3.6,-4.9]
  }
};

const design = {
  front: 1,
  tone: { wall: '8c8a82', roof: '3f4042', trim: 'b9b4a6', base: '75726c', glass: '39404a', door: '4a3326' },
  mat: { wall: 'stone_granite', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,-6.6,29.6,46.4,0] },
      h: 9.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 7.2,
        w: 2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        frame: 'd9d2c2',
        surround: 'arch',
        trim: '9c6a58'
      },
      base: { h: 0.9, out: 0.25 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.5, gableColor: '8c8a82', verge: 'coped' }
    },
    {
      of: { rect: [-0.6,23,12.4,12.6,0] },
      y: 0.02,
      h: 21,
      floors: [1.3,1,1],
      face: { style: 'arched', bay: 5, w: 1.2, h: 0.42, sillAt: 0.3, frame: 'b9b4a6', rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.3 },
      cornice: 'simple',
      corniceColor: '5a453a',
      roof: { type: 'bell', rise: 9.5, over: 0.5, color: '5a453a' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-0.6,23],
      layers: [[29.2,2.9],[29.6,3],[30,2.3],[33,2.2],[33.4,2.8],[34,2.6],[35.6,1.4],[36.2,0.7],[37.2,0.7],[37.6,1.1],[38.4,0.9],[39.4,0.25],[43,0.06]],
      color: '5a453a',
      n: 8
    },
    { t: 'clock', at: [-0.6,25.36], deg: 0, y: 30.6, r: 0.9 },
    { t: 'clock', at: [-2.96,23], deg: 90, y: 30.6, r: 0.9 },
    { t: 'clock', at: [-0.6,20.64], deg: 180, y: 30.6, r: 0.9 },
    { t: 'clock', at: [1.7599999999999998,23], deg: -90, y: 30.6, r: 0.9 },
    { t: 'finial', at: [-0.6,23], y: 42.8, kind: 'cross', h: 1.2 },
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 3.8, head: 'pointed', color: '4a3326' },
    { t: 'window', mass: 1, edge: 0, y: 6.4, w: 1.8, h: 3.4, head: 'pointed', frame: 'b9b4a6' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 7.2, w: 1.3, h: 8.2, d: 1.1 }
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
