// Beningbrough Hall: Beningbrough Hall near York: a square-cut red brick baroque house of three storeys and eleven bays, with stone pilaster strips at the centre and ends, a deep bracketed cornice, a pedimented stone doorcase, a low hipped roof and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beningbrough_hall',
  title: 'Beningbrough Hall',
  anchor: [-1.21357402,54.02048441],
  heading: 12.68,
  description: 'Beningbrough Hall near York: a square-cut red brick baroque house of three storeys and eleven bays, with stone pilaster strips at the centre and ends, a deep bracketed cornice, a pedimented stone doorcase, a low hipped roof and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[20.73,10.46],[20.64,-10.73],[-20.55,-10.81],[-20.64,10.42]]}], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a4624a', trim: 'd8cdb8', roof: '5d6268', base: 'b4a68e', glass: '35424d', door: 'e6e2d6' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.8,
      floors: [5,4.8,3],
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.35,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        frame: 'eeeade',
        rows: { "2": { style: 'georgian', bay: 3.7, w: 1.3, h: 0.56, lights: [3,2], frame: 'eeeade' } }
      },
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      corniceColor: 'd8cdb8',
      quoins: 'd8cdb8',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [9.9], h: 0.25, out: 0.1, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 1, u: 0.182, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 1, u: 0.364, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 1, u: 0.636, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 1, u: 0.818, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 3, u: 0.182, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 3, u: 0.364, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 3, u: 0.636, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'relief', mass: 0, edge: 3, u: 0.818, w: 0.6, y: 1.1, h: 10.9, d: 0.14, color: 'd8cdb8' },
    { t: 'door', mass: 0, edge: 1, w: 1.8, h: 3.6, y: 1.1, hood: 'pediment', steps: 6 },
    { t: 'relief', mass: 0, edge: 1, w: 3, y: 5.4, h: 0.4, d: 0.35, color: 'd8cdb8' },
    { t: 'door', mass: 0, edge: 3, w: 1.8, h: 3.4, y: 1.1, hood: 'pediment', head: 'round', steps: 6 },
    {
      t: 'chimneys',
      at: [[-15,-4,18.6,1.1,1.8,0],[-10,-4,18.6,1.1,1.8,0],[10,-4,18.6,1.1,1.8,0],[15,-4,18.6,1.1,1.8,0],[-15,5,18,1.1,1.8,0],[15,5,18,1.1,1.8,0],[0,4,19,1.1,1.8,0]],
      color: '96563f',
      pots: true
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
