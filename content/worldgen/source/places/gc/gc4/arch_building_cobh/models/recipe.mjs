// Arch Building, Cobh: The old town hall of Cobh, now the library, across the head of Casement Square: a wide pedimented middle in gray limestone and white render, with three arches through which the street climbs, between two lower wings. The joined block behind belongs to the same mapped building and is kept plain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arch_building_cobh',
  title: 'Arch Building, Cobh',
  anchor: [-8.29532735,51.85082778],
  heading: -14.676,
  description: 'The old town hall of Cobh, now the library, across the head of Casement Square: a wide pedimented middle in gray limestone and white render, with three arches through which the street climbs, between two lower wings. The joined block behind belongs to the same mapped building and is kept plain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'eae7de', wall2: 'a2a29b', trim: 'b9b7ae', roof: '555a60', base: '9b978c', glass: '37424b', door: '3b4a4c' },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-21.8,15.6],[-6.4,15.7],[-6.4,3.1],[-21.7,3]] },
      y: -3.4,
      h: 10.4,
      floors: [5.8,4.6],
      face: { style: 'georgian', bay: 2.95, w: 1.15, h: 0.5, lights: [2,2], surround: 'flat' },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.7,
      corniceColor: 'd9d5ca',
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { ring: [[7.8,15.8],[22.1,16],[22.2,3.6],[7.8,3.3]] },
      y: -3.4,
      h: 10.4,
      floors: [5.8,4.6],
      face: { style: 'georgian', bay: 2.95, w: 1.15, h: 0.5, lights: [2,2], surround: 'flat' },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.7,
      corniceColor: 'd9d5ca',
      roof: { type: 'hip', pitch: 27, over: 0.35 }
    },
    {
      of: { rect: [0.75,9.55,14.2,13.7,0] },
      y: 4.2,
      h: 5,
      floors: 1,
      face: { bay: 4.2, n: 3, w: 1.5, h: 0.56, sillAt: 0.2, lights: [2,2], surround: 'pediment', trim: 'b9b5aa' },
      quoins: 'aaa69b',
      cornice: 'classical',
      corniceColor: 'aaa69b',
      roof: { type: 'gable', dir: 90, rise: 3.1, over: 0.5, verge: 'board', trim: 'aaa69b', gableColor: 'c4c0b5' }
    },
    {
      of: { ring: [[-13.4,-15.7],[-18.3,3.1],[-4,3.2],[0,-12.2]] },
      h: 8.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.45 },
      color: 'd9d3c4',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0.75,9.55],
      w: 14.2,
      h: 7.6,
      thick: 13.7,
      y: -3.4,
      slot: 'wall2',
      color: 'a6a69f',
      arches: [{"u":0.5,"w":4.7,"h":6.2},{"u":0.155,"w":1.9,"h":5.2},{"u":0.845,"w":1.9,"h":5.2}],
      cornice: 'band',
      trim: 'bcb8ad'
    },
    { near: 1, t: 'box', at: [-6,-3.4,16.5], size: [0.75,7,0.3], slot: 'wall2', color: 'b4b0a5' },
    { near: 1, t: 'box', at: [-2.7,-3.4,16.5], size: [0.75,7,0.3], slot: 'wall2', color: 'b4b0a5' },
    { near: 1, t: 'box', at: [4.2,-3.4,16.5], size: [0.75,7,0.3], slot: 'wall2', color: 'b4b0a5' },
    { near: 1, t: 'box', at: [7.5,-3.4,16.5], size: [0.75,7,0.3], slot: 'wall2', color: 'b4b0a5' },
    {
      near: 2,
      t: 'turned',
      at: [0.75,16.78],
      slot: 'trim',
      color: '7d8a86',
      n: 12,
      layers: [[10.1,0.1],[10.2,0.5],[10.9,0.5],[11,0.1]]
    },
    { t: 'chimneys', at: [[-14,9,11.4,1.6,0.8],[15,9.4,11.4,1.6,0.8],[-9,-6,12.6,1.4,0.8]], color: 'b8b2a4' }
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
