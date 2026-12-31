// Şemsi Pasha Mosque: Semsi Pasha Mosque at Uskudar: a small pale stone mosque with a lead dome on an octagonal drum, one slender minaret with a single balcony, and an L-shaped portico of pointed arches on marble columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'semsi_pasha_mosque',
  title: 'Şemsi Pasha Mosque',
  anchor: [29.01137198,41.02595523],
  heading: 45,
  description: 'Semsi Pasha Mosque at Uskudar: a small pale stone mosque with a lead dome on an octagonal drum, one slender minaret with a single balcony, and an L-shaped portico of pointed arches on marble columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c6bca8', trim: 'ddd5c4', roof: '8d949b', base: 'a89f8e', glass: '33404c', door: '5a3a26' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.9,-2.2,10.8,10.8,0] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.1,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        frame: 'ddd5c4',
        lights: [3,4],
        rows: { "0": { head: 'flat', h: 0.5, surround: 'lintel' } }
      },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [0.9,-2.2,5.1,8,22.5] },
      y: 8.6,
      h: 2.4,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.8, h: 0.6, frame: 'ddd5c4' },
      cornice: 'simple',
      corniceColor: 'ddd5c4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.9,-8.5,5.2,2.2,0] },
      h: 6.4,
      floors: [3.3,3.1],
      face: { style: 'arched', bay: 2.9, w: 1.1, h: 0.62, sillAt: 0.2, head: 'pointed', frame: 'ddd5c4', lights: [3,4] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.9,-2.2],
      y: 11,
      r: 4.55,
      n: 'round',
      drum: 0.4,
      rise: 3.7,
      wins: 0,
      dome: '8d949b',
      roofSlot: 'wall',
      finial: 'crescent',
      finialH: 1.4,
      ribs: 16
    },
    {
      t: 'arcade',
      near: 1,
      mass: 0,
      edge: 0,
      depth: 3.9,
      h: 5,
      bay: 2.9,
      w: 2.3,
      open: 4.3,
      head: 'pointed',
      thick: 0.3,
      color: 'ddd5c4',
      roofColor: '8d949b'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 0,
      edge: 3,
      depth: 2.4,
      h: 5,
      bay: 2.9,
      w: 2.3,
      open: 4.3,
      head: 'pointed',
      thick: 0.3,
      color: 'ddd5c4',
      roofColor: '8d949b'
    },
    {
      t: 'dome',
      at: [-2.7,5],
      y: 5.2,
      r: 1.35,
      n: 'round',
      drum: 0.2,
      rise: 1.1,
      wins: 0,
      dome: '8d949b',
      roofSlot: 'wall',
      finial: 'crescent',
      finialH: 0.6
    },
    {
      t: 'dome',
      at: [0.9,5],
      y: 5.2,
      r: 1.35,
      n: 'round',
      drum: 0.2,
      rise: 1.1,
      wins: 0,
      dome: '8d949b',
      roofSlot: 'wall',
      finial: 'crescent',
      finialH: 0.6
    },
    {
      t: 'dome',
      at: [4.5,5],
      y: 5.2,
      r: 1.35,
      n: 'round',
      drum: 0.2,
      rise: 1.1,
      wins: 0,
      dome: '8d949b',
      roofSlot: 'wall',
      finial: 'crescent',
      finialH: 0.6
    },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.2, head: 'pointed', surround: 'ddd5c4' },
    { t: 'minaret', at: [7.1,2.6], r: 0.85, h: 20, balconies: 1, top: 'cone', topColor: '6c737c' }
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
