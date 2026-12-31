// Lullingstone Castle: Red brick manor house with two tall three-storey pavilions under steep hipped tile roofs, a low two-storey range between them with a white pedimented doorway, white sash windows and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lullingstone_castle',
  title: 'Lullingstone Castle',
  anchor: [0.19629972,51.35784835],
  heading: -45,
  description: 'Red brick manor house with two tall three-storey pavilions under steep hipped tile roofs, a low two-storey range between them with a white pedimented doorway, white sash windows and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '93503c', trim: 'ece8de', base: '80503e', roof: '6e4a3e', glass: '38424c', door: 'eeeae0' },
  mat: { wall: 'brick', roof: 'tile_flat', base: 'brick' },
  masses: [
    {
      of: { ring: [[-9.2,6],[-24.4,6],[-25.3,19],[-10.1,20.7]] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'hip', pitch: 42, over: 0.35, dir: 0 }
    },
    {
      of: { ring: [[22,3],[9,3],[10,16.6],[22.2,18.6]] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'hip', pitch: 42, over: 0.35, dir: 90 }
    },
    {
      of: { ring: [[10,8],[-11,8],[-9,12.8],[10.5,16.2]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.3 },
      y: 0,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[22,-6],[12,-6],[12,4],[22,4]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'hip', pitch: 42, over: 0.35, dir: 90 },
      y: 0
    },
    {
      of: { ring: [[-9,-11],[-17,-11],[-17,8],[-9,8]] },
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'hip', pitch: 42, over: 0.35, dir: 90 },
      y: 0
    },
    {
      of: { ring: [[24,-17],[-12,-17],[-12,-6],[24,-6]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'hip', pitch: 42, over: 0.35, dir: 0 },
      y: 0
    },
    {
      of: { ring: [[26,3],[22,3],[22,12],[26,12]] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.6, frame: 'ece8de', trim: 'ece8de', surround: 'flat', lights: [3,4] },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'cfc8b8',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 2,
      edge: 2,
      w: 4,
      h: 4.6,
      d: 0.5,
      rise: 1.2,
      doorW: 1.9,
      doorH: 3.3,
      head: 'round',
      color: 'ece8de'
    },
    { t: 'window', mass: 2, edge: 2, u: 0.22, y: 1, w: 2.6, h: 2.4, head: 'flat', lights: [4,4], frame: 'ece8de' },
    { t: 'window', mass: 2, edge: 2, u: 0.78, y: 1, w: 2.6, h: 2.4, head: 'flat', lights: [4,4], frame: 'ece8de' },
    {
      t: 'chimneys',
      at: [[-22,9,16.6,1.3,0.9],[-12,9,16.6,1.3,0.9],[-22,17,15.4,1.3,0.9],[11,6,16.6,1.3,0.9],[20.5,6,16.4,1.3,0.9],[20.5,15,15.4,1.2,0.9],[1,11,13,1.1,0.8],[-14,-7,13,1,1.4],[8,-12,13,1.4,1]],
      pots: 2
    },
    { t: 'balustrade', mass: 6, edges: [0,1,2,3], y: 6.7, h: 0.9, color: 'ece8de' }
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
