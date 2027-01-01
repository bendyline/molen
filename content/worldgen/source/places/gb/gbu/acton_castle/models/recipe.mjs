// Acton Castle: A Cornish seaside house of squared grey stone: a tall battlemented central block between lower two-storey wings, with plain sash windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'acton_castle',
  title: 'Acton Castle',
  anchor: [-5.4255513,50.10545007],
  heading: 79.28687698,
  description: 'A Cornish seaside house of squared grey stone: a tall battlemented central block between lower two-storey wings, with plain sash windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8f8b80', trim: 'b7b2a4', roof: '565c63', base: '77736a', glass: '333c44', door: '3a2e26' },
  mat: { wall: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.3,3.1,18,13.8,0] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.15, surround: 'lintel' },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-14.1,6,9.8,8.2,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [13.9,6,10.4,7.8,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [1.9,-7,5,6.6,0] },
      h: 9,
      floors: 3,
      face: 'cottage',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.7, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 1.7, h: 2.9, head: 'pointed', steps: 2 },
    { t: 'turned', at: [-9.3,10], layers: [[0,0.85],[13.4,0.85],[13.5,1],[14,1]], n: 8, color: '8f8b80' },
    { t: 'turned', at: [8.7,10], layers: [[0,0.85],[13.4,0.85],[13.5,1],[14,1]], n: 8, color: '8f8b80' },
    { t: 'turned', at: [-9.3,-3.8], layers: [[0,0.85],[13.4,0.85],[13.5,1],[14,1]], n: 8, color: '8f8b80' },
    { t: 'turned', at: [8.7,-3.8], layers: [[0,0.85],[13.4,0.85],[13.5,1],[14,1]], n: 8, color: '8f8b80' }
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
