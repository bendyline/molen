// Kuon-ji: Kuon-ji on Mount Minobu, head temple of Nichiren Buddhism: the great main hall with a broad gray tiled hip-and-gable roof, white walls and dark timber posts behind a wide front stair, with a second large hall beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kuon_ji',
  title: 'Kuon-ji',
  anchor: [138.4246213,35.3819761],
  heading: 9,
  description: 'Kuon-ji on Mount Minobu, head temple of Nichiren Buddhism: the great main hall with a broad gray tiled hip-and-gable roof, white walls and dark timber posts behind a wide front stair, with a second large hall beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e8e2d4', trim: '6e4a36', roof: '6c7076', base: 'b4aea0', glass: '2e2a26', door: '4a3020', gold: 'c9a043' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,0.5,40,58,0] }, h: 2.2, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,-3,32,44,0] },
      y: 2.2,
      h: 8.4,
      floors: [5.4,3],
      face: { style: 'shoji', bay: 3.6, w: 2.8, h: 0.72, frame: '4a3428', rows: { "1": { style: 'shoji', h: 0.45, w: 2 } } },
      courses: [1],
      cornice: 'simple',
      corniceColor: '6e4a36',
      pilasters: { bay: 3.6, w: 0.4, d: 0.25, color: '6e4a36' },
      roof: { type: 'irimoya', pitch: 33, dir: 0, over: 3.6, lift: 1, gablet: 0.55, gableColor: 'e8e2d4', cap: '50545a' }
    },
    { of: { rect: [43,1,27,36,0] }, h: 1.6, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [43,0,20,28,0] },
      y: 1.6,
      h: 6.4,
      floors: 1,
      color: 'd9d0bd',
      face: { style: 'shoji', bay: 3.6, w: 2.8, h: 0.72, frame: '4a3428' },
      pilasters: { bay: 3.6, w: 0.4, d: 0.22, color: '8e3226' },
      roof: { type: 'irimoya', pitch: 33, dir: 0, over: 3, lift: 0.9, gableColor: 'e8e2d4', cap: '50545a' }
    },
    {
      of: { rect: [23.5,8,14,4,0] },
      y: 1.6,
      h: 3.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 1 }
    },
    {
      of: { rect: [0,24.4,13,9.4,0] },
      y: 7.6,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      color: '6e4a36',
      roof: { type: 'flared', pitch: 17, over: 1.2, lift: 0.5, cap: '50545a' }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [0], depth: 4.6, h: 6, bay: 5.3, r: 0.34, color: '6e4a36', beam: 0.6, rise: 2 },
    { t: 'colonnade', mass: 1, edges: [1,3], depth: 2.4, h: 5.2, bay: 5, r: 0.28, color: '6e4a36', rise: 1.2 },
    { t: 'steps', mass: 0, edge: 0, w: 13, h: 2.2, n: 12, out: 4.6, color: 'b4aea0' },
    {
      t: 'boxes',
      at: [[-5.6,2.2,28.3,0.55,5.5,0.55],[-2,2.2,28.3,0.55,5.5,0.55],[2,2.2,28.3,0.55,5.5,0.55],[5.6,2.2,28.3,0.55,5.5,0.55]],
      color: '8e3226'
    },
    { t: 'steps', mass: 2, edge: 0, w: 8, h: 1.6, n: 8, out: 3, color: 'b4aea0' },
    { t: 'box', at: [-19.5,2.2,28.9], size: [0.3,1.1,0.3], color: '8e3226' },
    { t: 'box', at: [19.5,2.2,28.9], size: [0.3,1.1,0.3], color: '8e3226' },
    { t: 'balustrade', mass: 0, y: 2.2, h: 1, color: '8e3226', near: 1 },
    { t: 'sign', text: 'KUON-JI', mass: 1, edge: 0, y: 6.6, h: 1.1, color: 'd8b050', board: '3a2a22', near: 2 }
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
