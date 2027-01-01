// Raudondvaris Castle: Raudondvaris Castle near Kaunas: a long two-storey palace of red brick under a red tile roof, a tall round brick tower with a conical tile cap at its north-east corner, a white cornice and pale pedimented gables with rows of arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raudondvaris_castle',
  title: 'Raudondvaris Castle',
  anchor: [23.7845219,54.9431813],
  heading: 91,
  description: 'Raudondvaris Castle near Kaunas: a long two-storey palace of red brick under a red tile roof, a tall round brick tower with a conical tile cap at its north-east corner, a white cornice and pale pedimented gables with rows of arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '94533f', trim: 'd8d4c8', base: '7a5a4a', roof: '9c5642', glass: '2a3036', door: '6a3c2c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-21.3,-6.4],[25.6,-6.4],[25.7,10.8],[-21.4,10.7]] },
      h: 10.2,
      floors: 2,
      face: { style: 'arched', bay: 3.3, w: 1.25, h: 0.6, surround: 'arch', lights: [2,3], trim: 'b98a72', frame: 'd8d4c6' },
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd8d4c8',
      roof: { type: 'hip', pitch: 36, over: 0.4 }
    },
    {
      of: { circle: [-21.6,-6.1,4.2,18] },
      y: 0.02,
      h: 19.5,
      floors: [4,4,4,4,3.5],
      face: { style: 'arched', bay: 6, w: 0.9, h: 0.45, surround: 'arch', lights: [2,3], trim: 'b98a72', frame: 'd8d4c6' },
      base: { h: 0.8, out: 0.2 },
      courses: [2,4],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.4, over: 0.5, finial: 'vane' }
    },
    {
      of: { rect: [2.2,7.6,11,6.8,0] },
      y: 10.3,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 1.15, h: 0.78, surround: 'arch', trim: 'd8d4c8', frame: 'd8d4c8', edge: 0.6 },
      color: 'bdb8aa',
      base: false,
      cornice: 'simple',
      corniceColor: 'd8d4c8',
      roof: { type: 'gable', pitch: 27, over: 0.3, verge: 'board', gableColor: 'c6c1b3' }
    },
    {
      of: { rect: [-18.2,2.2,11.4,6.8,90] },
      y: 10.3,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 1.15, h: 0.78, surround: 'arch', trim: 'd8d4c8', frame: 'd8d4c8', edge: 0.6 },
      color: 'bdb8aa',
      base: false,
      cornice: 'simple',
      corniceColor: 'd8d4c8',
      roof: { type: 'gable', pitch: 27, over: 0.3, verge: 'board', gableColor: 'c6c1b3' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, u: 0.55, w: 1.6, h: 2.8, head: 'round' },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 2, h: 3, head: 'round' },
    { t: 'chimneys', color: '94533f', at: [[-8,2.2,17.4,1.2,0.8],[13,2.2,17.4,1.2,0.8]] }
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
