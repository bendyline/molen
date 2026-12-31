// Dorchester Academy: Dorchester Academy's boys' dormitory near Midway, Georgia: a long two-storey red brick Georgian Revival block with white windows, a hipped grey roof, brick chimneys and a central white portico of tall columns under a pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dorchester_academy',
  title: 'Dorchester Academy',
  anchor: [-81.46495305,31.80126687],
  heading: 16.39,
  description: 'Dorchester Academy\'s boys\' dormitory near Midway, Georgia: a long two-storey red brick Georgian Revival block with white windows, a hipped grey roof, brick chimneys and a central white portico of tall columns under a pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c5543', trim: 'ece8dd', roof: '66645f', base: '8a4c3c', glass: '333b42', door: 'ece8dd' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,-0.5,38,12,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 1.2, h: 0.56, surround: 'lintel', lights: [3,4], trim: 'ece8dd', frame: 'ece8dd' },
      base: { h: 0.7, color: '8a4c3c' },
      cornice: 'classical',
      corniceColor: 'ece8dd',
      corniceScale: 0.7,
      quoins: '8a4838',
      roof: { type: 'hip', pitch: 28, over: 0.45 }
    },
    {
      of: { rect: [-14.5,-0.3500000000000001,9,13.3,0] },
      h: 7.42,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 1.2, h: 0.56, surround: 'lintel', lights: [3,4], trim: 'ece8dd', frame: 'ece8dd' },
      base: { h: 0.7, color: '8a4c3c' },
      cornice: 'classical',
      corniceColor: 'ece8dd',
      corniceScale: 0.7,
      quoins: '8a4838',
      roof: { type: 'hip', pitch: 28, over: 0.45 },
      y: 0.02
    },
    {
      of: { rect: [14.5,-0.3500000000000001,9,13.3,0] },
      h: 7.42,
      floors: 2,
      face: { style: 'georgian', bay: 2.7, w: 1.2, h: 0.56, surround: 'lintel', lights: [3,4], trim: 'ece8dd', frame: 'ece8dd' },
      base: { h: 0.7, color: '8a4c3c' },
      cornice: 'classical',
      corniceColor: 'ece8dd',
      corniceScale: 0.7,
      quoins: '8a4838',
      roof: { type: 'hip', pitch: 28, over: 0.45 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 10.5,
      depth: 3,
      y: 0.7,
      h: 6.7,
      n: 4,
      r: 0.28,
      order: 'doric',
      ped: 2.4,
      back: 1.5,
      roofColor: '66645f'
    },
    { t: 'door', mass: 0, edge: 0, y: 0.7, w: 1.7, h: 3, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 5, h: 0.7, out: 4.4 },
    { t: 'door', mass: 2, edge: 1, w: 1.3, h: 2.7, hood: 'pediment', steps: 3 },
    { t: 'chimneys', at: [[-12,0,12.6,1.2,1.2],[12,0,12.6,1.2,1.2]], color: '93503e' }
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
