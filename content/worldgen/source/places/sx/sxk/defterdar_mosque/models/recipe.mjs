// Defterdar Mosque: The Defterdar Mosque in Eyup: a white stone hall under a low tiled roof behind a porch of three pointed arches on slender columns, with one minaret at the right-hand corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'defterdar_mosque',
  title: 'Defterdar Mosque',
  anchor: [28.93763768,41.04197128],
  heading: 140.19442891,
  description: 'The Defterdar Mosque in Eyup: a white stone hall under a low tiled roof behind a porch of three pointed arches on slender columns, with one minaret at the right-hand corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8d4c8', trim: 'e4e0d5', roof: '8a7266', base: 'b2aa99', glass: '343c44', door: '3f6b42' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { ring: [[-4.63,3.9],[5.14,3.7],[5.37,-7.05],[-5.04,-7.22]] },
      h: 7.2,
      floors: [3.6,3.6],
      face: { style: 'arched', bay: 3.3, w: 1, h: 0.6, rows: { "0": { head: 'flat', h: 0.55, surround: 'flat' } } },
      faces: { "0": 'blank' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 21, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 3.5,
      h: 5.6,
      bay: 3.25,
      w: 2.7,
      open: 5,
      head: 'pointed',
      color: 'e6e2d8',
      roofColor: '7d6a62'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3, head: 'round', color: '3f6b42' },
    { t: 'window', mass: 0, edge: 0, x: 1.9000000000000004, y: 0.8, w: 1.1, h: 1.8, surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 1.9000000000000004, y: 3.5, w: 0.85, h: 1.4, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, x: 7.9, y: 0.8, w: 1.1, h: 1.8, surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 7.9, y: 3.5, w: 0.85, h: 1.4, head: 'pointed' },
    { t: 'box', at: [5.6,0,2.2], size: [1.7999999999999998,4.2,1.7999999999999998], slot: 'wall', color: 'dcd8cc' },
    { t: 'turned', at: [5.6,2.2], n: 12, color: 'dcd8cc', layers: [[4.2,0.7488],[12,0.72]], capBottom: false },
    {
      t: 'turned',
      at: [5.6,2.2],
      n: 12,
      color: 'd9d2c2',
      layers: [[12,0.72],[12.25,0.8495999999999999],[12.5,1.0224],[12.75,1.2096],[13,1.404],[13.16,1.404]]
    },
    { t: 'turned', at: [5.6,2.2], n: 12, color: 'cfc8b8', layers: [[13.16,1.3392],[14.05,1.3392]], capBottom: false },
    { t: 'turned', at: [5.6,2.2], n: 12, color: 'dcd8cc', layers: [[13.16,0.5903999999999999],[16,0.576],[16.2,0.72]] },
    {
      t: 'turned',
      at: [5.6,2.2],
      n: 12,
      slot: 'roof',
      color: 'b9b4a6',
      layers: [[16.2,0.7056],[18.599999999999998,0.05]]
    },
    { t: 'finial', at: [5.6,2.2], y: 18.549999999999997, h: 1.1, kind: 'ball', color: 'c9a648' },
    { t: 'rods', color: '34302a', lines: [[[5.6,19.6,2.2],[5.75,20.2,2.2],0.04]] }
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
