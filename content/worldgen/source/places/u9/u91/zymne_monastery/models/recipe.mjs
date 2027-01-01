// Zymne Monastery: The Dormition Cathedral of the Zymne Monastery: a tall white church with round headed windows, half round gables on its faces and five gilt domes on white drums, the middle one highest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zymne_monastery',
  title: 'Zymne Monastery',
  anchor: [24.32717157,50.80152312],
  heading: -3.0128,
  description: 'The Dormition Cathedral of the Zymne Monastery: a tall white church with round headed windows, half round gables on its faces and five gilt domes on white drums, the middle one highest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eeebe3', trim: 'f8f6f0', roof: '7c8684', base: 'b9b4a8', glass: '303b44', door: '6a4a30', gold: 'd2a640' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: {
        ring: [[-9.4,10.5],[9.9,9.9],[15.4,5.6],[16.8,0.2],[15.3,-5.9],[9.1,-10.8],[-10,-10.1],[-11.2,-5.2],[-16.6,-3.1],[-16.7,4.5],[-10.3,5.8]]
      },
      h: 12.5,
      floors: [6,5],
      face: { style: 'arched', bay: 3.8, w: 1.1, h: 0.55, head: 'round', frame: 'd9d6cc', trim: 'f6f4ee' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { rect: [0,0,20,14,0] },
      y: 12.5,
      h: 3.2,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, over: 0.3 }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, u: 0.2, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 2, u: 0.2, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 0, u: 0.5, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 2, u: 0.5, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 0, u: 0.8, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 2, u: 0.8, shape: 'arch', w: 5.8, h: 2.9, thick: 0.45 },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 8, h: 3.6, thick: 0.45 },
    { t: 'front', mass: 1, edge: 3, shape: 'arch', w: 8, h: 3.6, thick: 0.45 },
    {
      t: 'dome',
      at: [0,0],
      y: 17,
      r: 3.6,
      drum: 7,
      rise: 5.22,
      shape: 'onion',
      wins: 8,
      n: 12,
      dome: 'd2a640',
      lantern: false
    },
    {
      t: 'dome',
      at: [-6.8,-4.6],
      y: 15,
      r: 2.1,
      drum: 5.6,
      rise: 3.045,
      shape: 'onion',
      wins: 8,
      n: 12,
      dome: 'd2a640',
      lantern: false
    },
    {
      t: 'dome',
      at: [6.8,-4.6],
      y: 15,
      r: 2.1,
      drum: 5.6,
      rise: 3.045,
      shape: 'onion',
      wins: 8,
      n: 12,
      dome: 'd2a640',
      lantern: false
    },
    {
      t: 'dome',
      at: [-6.8,4.6],
      y: 15,
      r: 2.1,
      drum: 5.6,
      rise: 3.045,
      shape: 'onion',
      wins: 8,
      n: 12,
      dome: 'd2a640',
      lantern: false
    },
    {
      t: 'dome',
      at: [6.8,4.6],
      y: 15,
      r: 2.1,
      drum: 5.6,
      rise: 3.045,
      shape: 'onion',
      wins: 8,
      n: 12,
      dome: 'd2a640',
      lantern: false
    },
    { t: 'door', mass: 0, edge: 8, w: 2.2, h: 3.6, head: 'round', steps: 3 },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.8, h: 3, head: 'round', steps: 2, hood: 'pediment' }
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
