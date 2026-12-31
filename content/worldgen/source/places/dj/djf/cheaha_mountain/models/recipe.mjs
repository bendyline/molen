// Cheaha Mountain: Bunker Tower on the summit of Cheaha Mountain, the highest point of Alabama: a square lookout tower of rough local stone from the 1930s with an open deck behind a parapet, between two low stone wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cheaha_mountain',
  title: 'Cheaha Mountain',
  anchor: [-85.8086447,33.4855395],
  heading: 0.689377,
  description: 'Bunker Tower on the summit of Cheaha Mountain, the highest point of Alabama: a square lookout tower of rough local stone from the 1930s with an open deck behind a parapet, between two low stone wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  tone: { wall: 'a3937f', trim: 'b3a48f', roof: '5f5a52', base: '8d7e6b', glass: '34383a', door: '5a4030' },
  mat: {
    wall: 'stone_granite',
    roof: 'shingle_asphalt',
    trim: 'stone_granite',
    base: 'stone_granite',
    door: 'wood_vertical'
  },
  masses: [
    {
      of: { ring: [[-11.7,3.4],[-5.7,3.5],[-5.7,-3.7],[-11.7,-3.7]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.42, lights: [2,2], surround: 'lintel' },
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { ring: [[-0.2,3.5],[11.7,3.6],[11.5,-3.6],[-0.2,-3.7]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.9, w: 1.1, h: 0.42, lights: [2,2], surround: 'lintel' },
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { ring: [[-5.7,7.4],[-0.3,7.6],[-0.2,3.3],[-5.7,3.3]] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 9, n: 1, w: 1.1, h: 0.42, surround: 'lintel' },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-2.95,-0.1,5.7,7.2,0] },
      h: 12.2,
      floors: 4,
      face: { style: 'cottage', bay: 2.4, w: 0.8, h: 0.36, lights: [1,2], surround: 'lintel' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 1.5, h: 2.4, head: 'round', surround: 'arch', steps: 2 },
    { t: 'buttresses', mass: 3, edges: 'all', n: 2, bay: 4.6, w: 0.9, d: 0.5, h: 8.6 },
    { t: 'chimneys', at: [[8.4,0,6.2,1.1,0.8]], color: '9a8a76', pots: 0 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
