// Mesih Mehmed Pasha Mosque: Mesih Mehmed Pasha Mosque: a tall grey stone prayer hall with rows of arched windows, a broad lead dome on a windowed drum among small corner domes, a double porch with five domes toward the court, and one slender minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mesih_mehmed_pasha_mosque',
  title: 'Mesih Mehmed Pasha Mosque',
  anchor: [28.94348877,41.02198239],
  heading: 136.46880071,
  description: 'Mesih Mehmed Pasha Mosque: a tall grey stone prayer hall with rows of arched windows, a broad lead dome on a windowed drum among small corner domes, a double porch with five domes toward the court, and one slender minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b2a996', trim: 'c6bdaa', roof: '7a828a', base: '938a7a', glass: '2e3640', door: '4a3426', gold: 'c4a04c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.2,-8.8,28.2,27.4,0] },
      h: 11.6,
      floors: [1,1],
      face: { style: 'arched', bay: 3.8, w: 1.3, h: 0.62, sillAt: 0.18, frame: 'c6bdaa', surround: 'arch', trim: 'c6bdaa' },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.8,
          w: 1.3,
          h: 0.62,
          sillAt: 0.18,
          frame: 'c6bdaa',
          surround: 'arch',
          trim: 'c6bdaa',
          rows: { "0": 'blank' }
        }
      },
      cornice: 'classical',
      corniceColor: 'c6bdaa',
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [3.2,-8.8,17.6,17.6,0] },
      y: 11.6,
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.1, h: 0.66, sillAt: 0.12, frame: 'c6bdaa' },
      base: false,
      cornice: 'simple',
      corniceColor: 'c6bdaa',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.3,-23.3,8.6,2.6,0] },
      y: 0.02,
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.3, h: 0.62, sillAt: 0.18, frame: 'c6bdaa', surround: 'arch', trim: 'c6bdaa' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    },
    {
      of: { rect: [-14.4,1,6.6,12,0] },
      y: 0.04,
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.62, sillAt: 0.18, frame: 'c6bdaa', surround: 'arch', trim: 'c6bdaa' },
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [3.2,-8.8],
      y: 15.6,
      r: 7.6,
      drum: 3,
      rise: 6,
      n: 16,
      wins: 16,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 2,
      ribs: 16
    },
    {
      t: 'tower',
      at: [-4.3999999999999995,-16.4],
      r: 1.4,
      n: 8,
      h: 19.2,
      belfry: false,
      top: 'dome',
      topH: 1.3,
      topColor: '7a828a',
      color: 'b2a996',
      near: 1
    },
    {
      t: 'tower',
      at: [10.8,-16.4],
      r: 1.4,
      n: 8,
      h: 19.2,
      belfry: false,
      top: 'dome',
      topH: 1.3,
      topColor: '7a828a',
      color: 'b2a996',
      near: 1
    },
    {
      t: 'tower',
      at: [10.8,-1.200000000000001],
      r: 1.4,
      n: 8,
      h: 19.2,
      belfry: false,
      top: 'dome',
      topH: 1.3,
      topColor: '7a828a',
      color: 'b2a996',
      near: 1
    },
    {
      t: 'tower',
      at: [-4.3999999999999995,-1.200000000000001],
      r: 1.4,
      n: 8,
      h: 19.2,
      belfry: false,
      top: 'dome',
      topH: 1.3,
      topColor: '7a828a',
      color: 'b2a996',
      near: 1
    },
    {
      t: 'dome',
      at: [-8.2,-19.8],
      y: 11.8,
      r: 2.6,
      drum: 0.8,
      rise: 1.8719999999999999,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [14.600000000000001,-19.8],
      y: 11.8,
      r: 2.6,
      drum: 0.8,
      rise: 1.8719999999999999,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [14.600000000000001,2.1999999999999993],
      y: 11.8,
      r: 2.6,
      drum: 0.8,
      rise: 1.8719999999999999,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [-8.2,2.1999999999999993],
      y: 11.8,
      r: 2.6,
      drum: 0.8,
      rise: 1.8719999999999999,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [3.2,-20.1],
      y: 11.8,
      r: 2.4,
      drum: 0.5,
      rise: 1.728,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [14.5,-8.8],
      y: 11.8,
      r: 2.4,
      drum: 0.5,
      rise: 1.728,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [-8.100000000000001,-8.8],
      y: 11.8,
      r: 2.4,
      drum: 0.5,
      rise: 1.728,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'arcade',
      at: [3.2,9.5],
      mass: 0,
      edge: 0,
      depth: 5.6,
      h: 6.2,
      bay: 5.6,
      w: 4.4,
      open: 5.2,
      thick: 0.55,
      color: 'c6bdaa',
      head: 'pointed',
      near: 1
    },
    { t: 'box', at: [3.2,6.2,7.75], size: [28.2,0.6,5.7], color: 'b2a996' },
    {
      t: 'dome',
      at: [-8.100000000000001,7.6],
      y: 6.8,
      r: 2.3,
      drum: 0.4,
      rise: 1.656,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [-2.45,7.6],
      y: 6.8,
      r: 2.3,
      drum: 0.4,
      rise: 1.656,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [3.2,7.6],
      y: 6.8,
      r: 2.3,
      drum: 0.4,
      rise: 1.656,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [8.850000000000001,7.6],
      y: 6.8,
      r: 2.3,
      drum: 0.4,
      rise: 1.656,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    {
      t: 'dome',
      at: [14.5,7.6],
      y: 6.8,
      r: 2.3,
      drum: 0.4,
      rise: 1.656,
      n: 12,
      wins: 0,
      shape: 'dome',
      dome: '7a828a',
      finial: 'crescent',
      finialH: 0.9,
      near: 1
    },
    { t: 'box', at: [-10.8,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [-5.2,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [0.40000000000000036,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [6,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [11.600000000000001,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [17.2,0,16.4], size: [0.3,4.3,0.3], color: 'c6bdaa', near: 1 },
    { t: 'box', at: [3.2,4.3,16.4], size: [28.4,0.3,0.35], color: 'c6bdaa' },
    {
      t: 'sheet',
      color: '7a828a',
      faces: [
        [[-11.399999999999999,4.6,16.9],[17.8,4.6,16.9],[17.8,6.1,10.7],[-11.399999999999999,6.1,10.7]],
        [[-11.399999999999999,4.45,16.9],[-11.399999999999999,5.95,10.7],[17.8,5.95,10.7],[17.8,4.45,16.9]]
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.2, head: 'pointed', surround: 'arch' },
    { t: 'minaret', at: [-15.6,6.4], r: 1.35, h: 34, balconies: 1, top: 'cone', topColor: '7a828a', color: 'c6bdaa' }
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
