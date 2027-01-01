// Campo de Cahuenga: The 1950 memorial adobe at Campo de Cahuenga: a one-storey white Spanish Colonial house with a red clay tile gable roof, a deep tiled porch on square white posts facing a brick patio with a low quatrefoil fountain, and a white chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'campo_de_cahuenga',
  title: 'Campo de Cahuenga',
  anchor: [-118.36239148,34.13982505],
  heading: -64.537,
  description: 'The 1950 memorial adobe at Campo de Cahuenga: a one-storey white Spanish Colonial house with a red clay tile gable roof, a deep tiled porch on square white posts facing a brick patio with a low quatrefoil fountain, and a white chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6e1d4', roof: 'a4604a', trim: 'e8e3d6', base: 'b0684c', glass: '2b383a', door: '2f5550' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-12.3,8.7],[8.8,8.7],[8.8,-5],[-12.3,-5]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 1.3, lights: [3,3], frame: '2f5550', surround: 'none' },
      faces: { "1": 'blank' },
      base: false,
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, gables: [1,3] }
    },
    {
      of: { rect: [-9.25,-6.8,6.1,3.8,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'cottage', bay: 2, w: 1.2, h: 1.3, lights: [3,3], frame: '2f5550', surround: 'none' },
      base: false,
      roof: { type: 'shed', down: -90, pitch: 14 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'sheet', faces: [[[8.8,3.25,-6],[8.8,3.25,9.6],[12.3,2.55,9.6],[12.3,2.55,-6]]], color: 'a4604a', slot: 'roof' },
    {
      t: 'boxes',
      at: [[11.8,0,-5.2,0.42,2.6,0.42],[11.8,0,-1.4,0.42,2.6,0.42],[11.8,0,2.8,0.42,2.6,0.42],[11.8,0,6.6,0.42,2.6,0.42],[11.8,0,9,0.42,2.6,0.42]],
      color: 'ebe7dc'
    },
    { t: 'boxes', at: [[11.8,2.3,1.9,0.3,0.28,15]], color: '6e4a36' },
    { t: 'door', mass: 0, edge: 1, u: 0.3, w: 1.8, h: 2.5 },
    { t: 'door', mass: 0, edge: 1, u: 0.55, w: 1.8, h: 2.5 },
    { t: 'door', mass: 0, edge: 1, u: 0.8, w: 1.8, h: 2.5 },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.09, y: 0.9, w: 1.3, h: 1.5 },
    { t: 'chimneys', at: [[5,6,6.3,1,0.8,0]], pots: false },
    { t: 'turned', at: [17.5,1.9], layers: [[0,2.1],[0.5,2.1],[0.5,1.75],[0.3,1.75]], color: 'e8e4da' },
    { t: 'turned', at: [17.5,1.9], layers: [[0.3,0.75],[0.8,0.6],[1.25,0.3],[1.35,0.02]], color: '7a736a' }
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
