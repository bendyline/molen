// Newington Green Unitarian Church: A plain nonconformist chapel of 1708 on the north side of Newington Green, with a stucco front of the 1860s: pilasters, a low pediment and a pair of round-headed windows. Mary Wollstonecraft worshipped here.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'newington_green_unitarian_church',
  title: 'Newington Green Unitarian Church',
  anchor: [-0.0848677,51.5522545],
  heading: -0.353894,
  description: 'A plain nonconformist chapel of 1708 on the north side of Newington Green, with a stucco front of the 1860s: pilasters, a low pediment and a pair of round-headed windows. Mary Wollstonecraft worshipped here.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'e8e0cc', wall2: 'b0946a', trim: 'f2ecdc', roof: '5c636b', base: 'a9a08c', glass: '38434b', door: '2f4a5c' },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'stucco', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-6.72,11.4],[5.7,11.4],[5.85,-1.5],[-6.88,-1.6]] },
      h: 7.2,
      floors: [3.7,3.5],
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3 }
    },
    {
      of: { ring: [[0.05,-1.4],[5.85,-1.4],[6,-14.3],[0.05,-14.4],[-3.1,-1.5]] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3 }
    },
    {
      of: { rect: [-0.5099999999999998,11.51,12.58,1.8200000000000003,0] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.12 },
      cornice: 'classical',
      corniceScale: 0.75,
      pilasters: { bay: 4.1, w: 0.7, d: 0.16, y: 0.7 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 2, edge: 0, shape: 'triangle', h: 2.5, thick: 1.4, out: 0.1 },
    { t: 'rose', mass: 2, edge: 0, y: 8.5, r: 0.5, petals: 4 },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 5.24,
      y: 2.4,
      w: 1.45,
      h: 3.5,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      trim: 'f2ecdc'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 7.34,
      y: 2.4,
      w: 1.45,
      h: 3.5,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      trim: 'f2ecdc'
    },
    { t: 'relief', mass: 2, edge: 0, x: 6.29, w: 3.8, y: 1.15, h: 0.75, d: 0.1, color: '5b3f78' },
    { t: 'door', mass: 2, edge: 0, x: 2.15, w: 1.35, h: 2.9, y: 0.32, head: 'round', steps: 2, surround: 'arch' },
    { t: 'window', mass: 2, edge: 0, x: 2.15, y: 4.3, w: 1, h: 1.7, head: 'round', lights: [2,2], trim: 'f2ecdc' },
    { t: 'door', mass: 2, edge: 0, x: 10.43, w: 1.35, h: 2.9, y: 0.32, head: 'round', steps: 2, surround: 'arch' },
    { t: 'window', mass: 2, edge: 0, x: 10.43, y: 4.3, w: 1, h: 1.7, head: 'round', lights: [2,2], trim: 'f2ecdc' },
    { t: 'chimneys', slot: 'wall2', at: [[-5.6,1,10.4,1,0.7],[4.8,-8,7.4,0.9,0.7]] }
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
