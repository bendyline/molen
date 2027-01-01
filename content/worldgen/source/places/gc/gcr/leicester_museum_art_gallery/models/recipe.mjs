// Leicester Museum & Art Gallery: Leicester Museum & Art Gallery on New Walk: a tall pale-stucco hall with a Doric portico of four giant columns, a yellow frieze lettered MUSEUM under a pediment, a low buff brick wing to one side and a white wing to the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leicester_museum_art_gallery',
  title: 'Leicester Museum & Art Gallery',
  anchor: [-1.12791194,52.62895491],
  heading: 28.61,
  description: 'Leicester Museum & Art Gallery on New Walk: a tall pale-stucco hall with a Doric portico of four giant columns, a yellow frieze lettered MUSEUM under a pediment, a low buff brick wing to one side and a white wing to the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'ddd8c8', wall2: 'a48e6c', trim: 'eae6da', roof: '5f646c', base: 'b3ab98', glass: '2f3a42', door: '8d877a' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-4.1,2,15.8,35.6,0] },
      h: 13,
      floors: 2,
      face: 'blank',
      faces: {
        "0": { style: 'classical', bay: 5, w: 1.3 },
        "1": { style: 'georgian', bay: 4.4, w: 1.2, h: 0.3, sillAt: 0.5 },
        "3": { style: 'georgian', bay: 4.4, w: 1.2, h: 0.3, sillAt: 0.5 }
      },
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.35, gableColor: 'ddd8c8' }
    },
    {
      of: { rect: [16.2,1.6,25,35.4,0] },
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.2, w: 2.1, h: 0.42, sillAt: 0.26, lights: [4,3], surround: 'lintel', frame: 'eceae0' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { rect: [-20.4,1.2,16.8,36.6,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'classical', bay: 4.1, w: 1.4 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 15.4,
      depth: 4.8,
      h: 10.9,
      n: 4,
      r: 0.8,
      order: 'doric',
      ped: 2.9,
      color: 'eae6da'
    },
    { t: 'bands', mass: 0, edges: [1,2,3], ys: [11.7], h: 0.85, out: 0.07, color: 'e2c766' },
    { t: 'box', at: [-4.1,11.6,-20.62], size: [6,0.42,0.08], color: '7b7460' },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 3.8, hood: true },
    { t: 'relief', mass: 0, edge: 2, x: 2.5, w: 0.8, y: 0.4, h: 10.3, d: 0.25, color: 'eae6da' },
    { t: 'relief', mass: 0, edge: 2, x: 5.300000000000001, w: 0.8, y: 0.4, h: 10.3, d: 0.25, color: 'eae6da' },
    { t: 'relief', mass: 0, edge: 2, x: 10.5, w: 0.8, y: 0.4, h: 10.3, d: 0.25, color: 'eae6da' },
    { t: 'relief', mass: 0, edge: 2, x: 13.3, w: 0.8, y: 0.4, h: 10.3, d: 0.25, color: 'eae6da' }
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
