// Monastery of Aguas Vivas: The monastery of Aguas Vivas: a tall pale ochre front with stone-framed windows in four rows and the name along the parapet, with lower tile-roofed ranges behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_aguas_vivas',
  title: 'Monastery of Aguas Vivas',
  anchor: [-0.354538,39.0891202],
  heading: 22,
  description: 'The monastery of Aguas Vivas: a tall pale ochre front with stone-framed windows in four rows and the name along the parapet, with lower tile-roofed ranges behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.7,
    z: -28.8,
    step: 6,
    nx: 12,
    h: [-3.7,-3.2,-2.8,-2.4,-2,-1.8,-1.6,-1.4,-1.4,-1.3,-1.4,-1.6,-3.3,-2.8,-2.4,-2.1,-1.7,-1.5,-1.3,-1.1,-1,-1,-0.9,-1.1,-2.9,-2.5,-2.1,-1.7,-1.4,-1.1,-0.9,-0.7,-0.6,-0.6,-0.5,-0.7,-2.5,-2.1,-1.7,-1.3,-1,-0.8,-0.5,-0.4,-0.3,-0.3,-0.3,-0.4,-2,-1.6,-1.2,-0.9,-0.6,-0.4,-0.2,-0.1,0,0,0,-0.1,-1.5,-1.1,-0.8,-0.5,-0.2,0,0.2,0.3,0.3,0.3,0.2,0.2,-1,-0.7,-0.4,-0.1,0.2,0.4,0.5,0.6,0.6,0.6,0.6,0.5,-0.7,-0.4,0,0.2,0.5,0.7,0.8,0.9,1,1,1,0.8,-0.4,0,0.3,0.6,0.8,1.1,1.2,1.3,1.3,1.3,1.2,1,-0.1,0.3,0.6,0.9,1.2,1.4,1.5,1.5,1.5,1.5,1.4,1.2,0.2,0.6,0.9,1.3,1.5,1.6,1.8,1.8,1.7,1.7,1.6,1.4]
  }
};

const design = {
  front: 10,
  tone: { wall: 'd4bf9b', trim: 'b0876a', roof: 'b0694a', base: 'a8947a', glass: '30404e', door: '4a2f22' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [5,9.2,43,9.8,0] },
      h: 15.4,
      floors: [4.4,4,4.2,2.8],
      face: {
        style: 'classical',
        bay: 4.3,
        w: 1.3,
        h: 0.6,
        surround: 'flat',
        lights: [2,3],
        rows: { "3": { w: 0.8, h: 0.45, surround: 'none' } }
      },
      base: { h: 1, out: 0.12 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0.3,-10,41,28.6,0] },
      h: 11.5,
      floors: 3,
      face: { style: 'arched', bay: 4.2, w: 1.1, h: 0.55, head: 'flat', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [-22.3,3.5,12,15.6,0] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-22,19.8,3.6,7.4,0] },
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 0.9 },
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'sign', mass: 0, edge: 0, text: 'MONASTERIO', h: 0.8, y: 15.55, color: '8a3a2c', w: 12 },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 0, edge: 0, w: 4.2, n: 7, h: 1.1, out: 1.8 },
    { t: 'chimneys', at: [[-13,9,18.4,0.9,0.9,0]] }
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
