// Aldendriel Castle: Aldendriel: a moated brick house with a tall steep dark hipped roof, and low service wings with dormers and a stepped gable round a cobbled court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aldendriel_castle',
  title: 'Aldendriel Castle',
  anchor: [5.78826228,51.68738782],
  heading: 62.35402464,
  description: 'Aldendriel: a moated brick house with a tall steep dark hipped roof, and low service wings with dormers and a stepped gable round a cobbled court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9c6248', trim: 'e6e2d6', roof: '54565c', base: '7a5a48', glass: '2e353c', door: '33302c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-9.3,4,12,18,0] },
      h: 8.2,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.15, h: 0.62, trim: 'e6e2d6', frame: 'ece8de', surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e2d6',
      roof: { type: 'hip', pitch: 47, over: 0.4 }
    },
    {
      of: { rect: [6,9.5,19.6,6.6,0] },
      h: 3.4,
      y: 0.02,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.55, trim: 'e6e2d6', frame: 'ece8de' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.35, verge: 'coped', color: '54565c' }
    },
    {
      of: { rect: [12.2,-0.2,6.8,22,0] },
      h: 3.5,
      y: 0.03,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.55, trim: 'e6e2d6', frame: 'ece8de' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.35, verge: 'coped', color: '54565c' }
    },
    {
      of: { rect: [0,-10.2,18,4.4,0] },
      h: 3.3,
      y: 0.04,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.55, trim: 'e6e2d6', frame: 'ece8de' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.35, verge: 'coped', color: '54565c' }
    },
    {
      of: { rect: [-10.2,-6.4,8,7.4,0] },
      h: 3.2,
      y: 0.05,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.55, trim: 'e6e2d6', frame: 'ece8de' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.35, verge: 'coped', color: '54565c' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 1, n: 3, w: 1.1, h: 1.2, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 2, n: 2, w: 1.1, h: 1.2, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 2, n: 2, w: 1.4, h: 1.2, roof: 'gable' },
    { t: 'dormers', mass: 2, edge: 3, n: 3, w: 1.4, h: 1.2, roof: 'gable' },
    {
      t: 'front',
      mass: 4,
      edge: 0,
      shape: 'stepped',
      w: 8.4,
      h: 3.8,
      thick: 0.45,
      holes: [{"x":0,"y":0.4,"w":0.9,"h":1.3}]
    },
    { t: 'door', mass: 0, edge: 3, w: 1.6, h: 2.9, steps: 2, hood: 'pediment', color: '33302c' },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 2.8, steps: 0, head: 'round', color: '2a2420' },
    { t: 'chimneys', at: [[-9.3,-2,16,1.1,0.8],[-9.3,10,16,1.1,0.8],[12.2,6,8.4,0.8,0.7]] }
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
