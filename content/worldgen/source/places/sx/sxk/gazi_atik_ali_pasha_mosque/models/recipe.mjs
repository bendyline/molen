// Gazi Atik Ali Pasha Mosque: The Atik Ali Pasha Mosque on Divan Yolu in Istanbul: a grey stone mosque with a broad lead dome, a half dome over the mihrab bay, small domes over the side rooms, a porch of five pointed arches on slender columns and one minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gazi_atik_ali_pasha_mosque',
  title: 'Gazi Atik Ali Pasha Mosque',
  anchor: [28.9705738,41.00872],
  heading: 137,
  description: 'The Atik Ali Pasha Mosque on Divan Yolu in Istanbul: a grey stone mosque with a broad lead dome, a half dome over the mihrab bay, small domes over the side rooms, a porch of five pointed arches on slender columns and one minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b7ac98', trim: 'd6cebc', roof: '8f969a', base: '938a78', glass: '30343a', door: '2e5a44', gold: 'd0a840' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.1,0.4,17.4,20,0] },
      h: 13,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.2, h: 0.45, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-13,0.4,9,19,0] },
      h: 9,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.2, h: 0.45, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [13.2,0.4,9,19,0] },
      h: 9,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.2, h: 0.45, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-0.6,-13.5,17,8.2,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.2, h: 0.45, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    { of: { rect: [0.1,10.3,34.8,0.5,0] }, h: 8, floors: 1, face: 'blank', roof: { type: 'flat' }, y: 0.02 }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.1,0.4],
      y: 13.4,
      r: 7.6,
      drum: 3.2,
      rise: 6.4,
      n: 'round',
      wins: 16,
      dome: '8f969a',
      roofSlot: 'wall',
      ribs: 24,
      finial: 'spire',
      finialH: 2.4
    },
    {
      t: 'dome',
      at: [-0.6,-12.6],
      y: 10,
      r: 5.2,
      drum: 0.7,
      rise: 3.6,
      n: 12,
      wins: 5,
      dome: '8f969a',
      roofSlot: 'wall',
      finial: 'none'
    },
    {
      t: 'dome',
      at: [-13,-4.3],
      y: 9.4,
      r: 3.5,
      drum: 0.9,
      rise: 2.8000000000000003,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [-13,5.4],
      y: 9.4,
      r: 3.5,
      drum: 0.9,
      rise: 2.8000000000000003,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [13.2,-4.3],
      y: 9.4,
      r: 3.5,
      drum: 0.9,
      rise: 2.8000000000000003,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [13.2,5.4],
      y: 9.4,
      r: 3.5,
      drum: 0.9,
      rise: 2.8000000000000003,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [-14,12.6],
      y: 8.3,
      r: 2.4,
      drum: 0.9,
      rise: 1.92,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [-7,12.6],
      y: 8.3,
      r: 2.4,
      drum: 0.9,
      rise: 1.92,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [0.1,12.6],
      y: 8.3,
      r: 2.7,
      drum: 0.9,
      rise: 2.16,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [7.2,12.6],
      y: 8.3,
      r: 2.4,
      drum: 0.9,
      rise: 1.92,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [14.2,12.6],
      y: 8.3,
      r: 2.4,
      drum: 0.9,
      rise: 1.92,
      n: 8,
      wins: 4,
      dome: '8f969a',
      roofSlot: 'wall',
      finialH: 0.8,
      finial: 'spire'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 0,
      depth: 5.4,
      thick: 0.6,
      h: 8,
      bay: 7,
      w: 5.8,
      head: 'pointed',
      color: 'd6cebc',
      roof: 0
    },
    { t: 'box', at: [0.1,8.02,13.35], size: [35.4,0.6,6.2], slot: 'trim', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 5, head: 'segment', surround: 'arch' },
    { t: 'minaret', at: [18.6,7], r: 1.35, h: 33, balconies: 1, top: 'cone', topColor: '6e767c' },
    { t: 'steps', mass: 4, edge: 0, n: 3, w: 34, h: 0.5, out: 6.8 }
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
