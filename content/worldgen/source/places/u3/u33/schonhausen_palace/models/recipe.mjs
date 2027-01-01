// Schönhausen Palace: Schönhausen Palace in Berlin-Pankow: a pale apricot baroque palace of three storeys under a red tiled hipped roof, with a slightly projecting three-bay centre of tall round-headed windows over arched doors and a cartouche at the eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schonhausen_palace',
  title: 'Schönhausen Palace',
  anchor: [13.4056886,52.5783423],
  heading: 71,
  description: 'Schönhausen Palace in Berlin-Pankow: a pale apricot baroque palace of three storeys under a red tiled hipped roof, with a slightly projecting three-bay centre of tall round-headed windows over arched doors and a cartouche at the eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dfc3a0', trim: 'ece4d2', base: 'c2a98c', roof: 'a2573f', glass: '2e3a40', door: 'e4e0d2' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-24.4,-9.1],[24,-9.2],[24.1,8.4],[-24.4,8.7]] },
      h: 12.4,
      floors: [4.1,4.6,3.3],
      face: {
        style: 'georgian',
        bay: 3.05,
        w: 1.25,
        h: 0.66,
        surround: 'flat',
        lights: [2,4],
        trim: 'ece4d2',
        frame: '7f8f86',
        rows: { "2": { h: 0.55 } }
      },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 38, over: 0.4 }
    },
    {
      of: { rect: [-0.3,7.6,14.4,3.2,0] },
      y: 0.02,
      h: 12.5,
      floors: [4.1,8],
      face: {
        style: 'arched',
        bay: 4.3,
        w: 2,
        edge: 0.5,
        surround: 'arch',
        trim: 'ece4d2',
        frame: 'e6e2d4',
        rows: { "0": { h: 0.72 }, "1": { h: 0.88, lights: [3,6] } }
      },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.3,-8.2,15.4,3.8,0] },
      y: 0.04,
      h: 12.55,
      floors: [4.1,8],
      face: {
        style: 'arched',
        bay: 4.3,
        w: 2,
        edge: 0.5,
        surround: 'arch',
        trim: 'ece4d2',
        frame: 'e6e2d4',
        rows: { "0": { h: 0.72 }, "1": { h: 0.88, lights: [3,6] } }
      },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'arch', w: 6.2, h: 2.1, thick: 0.45, color: 'ece4d2' },
    { t: 'front', mass: 2, edge: 2, shape: 'arch', w: 6.2, h: 2.1, thick: 0.45, color: 'ece4d2' },
    { t: 'dormers', mass: 0, edges: [0,2], n: 6, w: 1.15, h: 1.25, roof: 'round' },
    { t: 'chimneys', at: [[-16,0,20.4,1.2,0.9],[-7,0,20.4,1.2,0.9],[7,0,20.4,1.2,0.9],[16,0,20.4,1.2,0.9]] }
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
