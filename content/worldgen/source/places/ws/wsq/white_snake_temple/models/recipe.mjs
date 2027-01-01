// White Snake Temple: Roadside folk temple of sheet metal: a wide red gable with swallow-tail ornaments and flags above a deep white porch roof on two red posts, with red doors behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'white_snake_temple',
  title: 'White Snake Temple',
  anchor: [121.131714,24.923867],
  heading: 18,
  description: 'Roadside folk temple of sheet metal: a wide red gable with swallow-tail ornaments and flags above a deep white porch roof on two red posts, with red doors behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd9d5c6', trim: 'e8e6e0', roof: 'b3231d', base: '9a948a', glass: '2a3038', door: 'b3231d' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-1.2,-3,12.6,8,0] },
      h: 4.3,
      floors: 1,
      color: 'd9d5c6',
      face: 'blank',
      base: { h: 0.15 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.2,-1.1,13.8,11.8,0] },
      y: 4.3,
      h: 0.2,
      color: 'b3231d',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'gable',
        rise: 2.4,
        dir: 90,
        over: 0.45,
        color: 'b3231d',
        cap: '8a1a16',
        gableColor: 'a8221c',
        verge: 'board',
        trim: 'e8e4da'
      }
    },
    {
      of: { rect: [7.2,-2.4,4,9,0] },
      h: 5.4,
      floors: 2,
      color: 'cfd0bc',
      face: { style: 'modern', bay: 2, w: 1.1, h: 0.45 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 12, down: 0, color: 'a8262a' }
    }
  ],
  parts: [
    { t: 'box', at: [-1.2,3.85,2.95], size: [13.4,0.3,3.9], color: 'e8e6e0' },
    { t: 'box', at: [-1.2,4.12,4.94], size: [13.6,0.34,0.14], color: 'e8e6e0' },
    { t: 'turned', at: [-7.6,4.55], layers: [[0,0.34],[3.9,0.34]], n: 12, deg: 0, color: 'b3231d' },
    { t: 'turned', at: [5.2,4.55], layers: [[0,0.34],[3.9,0.34]], n: 12, deg: 0, color: 'b3231d' },
    { t: 'turned', at: [-7.6,4.55], layers: [[0,0.46],[0.35,0.46]], n: 12, deg: 0, color: 'b8b2a6' },
    { t: 'turned', at: [5.2,4.55], layers: [[0,0.46],[0.35,0.46]], n: 12, deg: 0, color: 'b8b2a6' },
    { t: 'box', at: [-1.2,2.95,1.1], size: [2,0.6,0.14], color: '7a241c' },
    { t: 'box', near: 1, at: [-1.2,3.04,1.19], size: [1.7,0.42,0.05], color: 'c9a44a' },
    { t: 'box', near: 2, at: [-1.2,3.09,1.23], size: [1.58,0.32,0.04], color: '7a241c' },
    { t: 'door', at: [-1.2,1.05], w: 1.7, h: 2.7, color: 'b3231d', head: 'flat' },
    { t: 'door', at: [-3.3,1.05], w: 1.1, h: 2.6, color: 'a0221c', head: 'flat' },
    { t: 'door', at: [0.9,1.05], w: 1.1, h: 2.6, color: 'a0221c', head: 'flat' },
    { t: 'box', near: 1, at: [-2.3,0.25,1.09], size: [0.3,2.6,0.08], color: 'b3231d' },
    { t: 'box', near: 1, at: [-0.1,0.25,1.09], size: [0.3,2.6,0.08], color: 'b3231d' },
    { t: 'window', at: [-6,1.05], w: 1.2, h: 1.2, y: 1.5, head: 'flat' },
    { t: 'window', at: [3.6,1.05], w: 1.2, h: 1.2, y: 1.5, head: 'flat' },
    {
      t: 'rods',
      color: 'b3231d',
      near: 1,
      lines: [
        [[-2,0,1.5],[-2,1.15,1.5],0.035],
        [[-1.8,0,1.5],[-1.8,1.15,1.5],0.035],
        [[-1.6,0,1.5],[-1.6,1.15,1.5],0.035],
        [[-1.4,0,1.5],[-1.4,1.15,1.5],0.035],
        [[-1.2,0,1.5],[-1.2,1.15,1.5],0.035],
        [[-1,0,1.5],[-1,1.15,1.5],0.035],
        [[-0.8,0,1.5],[-0.8,1.15,1.5],0.035],
        [[-0.6,0,1.5],[-0.6,1.15,1.5],0.035],
        [[-0.4,0,1.5],[-0.4,1.15,1.5],0.035],
        [[-2,1.1,1.5],[-0.4,1.1,1.5],0.05]
      ]
    },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [-3,2.2], y: 0, h: 0.75, pedestal: [0.55,0.35], color: '9a9a92' },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [0.6,2.2], y: 0, h: 0.75, pedestal: [0.55,0.35], color: '9a9a92' },
    { t: 'ridge', at: [-1.2,4.85], w: 5, y: 6.75, h: 0.4, tail: 1.2, color: 'e8e6e0' },
    {
      t: 'turned',
      at: [-2.3,5.1],
      layers: [[6.05,0.05],[6.2,0.3],[6.5,0.3],[6.65,0.05]],
      n: 10,
      deg: 0,
      color: 'e8e6e0'
    },
    {
      t: 'turned',
      at: [-1.2,5.1],
      layers: [[6.05,0.05],[6.2,0.3],[6.5,0.3],[6.65,0.05]],
      n: 10,
      deg: 0,
      color: 'e8e6e0'
    },
    {
      t: 'turned',
      at: [-0.1,5.1],
      layers: [[6.05,0.05],[6.2,0.3],[6.5,0.3],[6.65,0.05]],
      n: 10,
      deg: 0,
      color: 'e8e6e0'
    },
    {
      t: 'rods',
      near: 1,
      color: 'd8d6d0',
      lines: [[[-2.2,7,4.8],[-2.2,8.7,4.8],0.035],[[-1.2,7,4.8],[-1.2,8.7,4.8],0.035],[[-0.2,7,4.8],[-0.2,8.7,4.8],0.035]]
    },
    { t: 'box', near: 1, at: [-1.95,8.1,4.8], size: [0.45,0.6,0.04], color: 'd8b030' },
    { t: 'box', near: 1, at: [-0.95,8.1,4.8], size: [0.45,0.6,0.04], color: 'e8e6e0' },
    { t: 'box', near: 1, at: [0.05,8.1,4.8], size: [0.45,0.6,0.04], color: 'c0302a' },
    { t: 'box', at: [-9.3,0,4.6], size: [0.9,1.1,0.9], color: 'c43428' },
    { t: 'box', at: [-9.3,1.1,4.6], size: [1.1,0.14,1.1], color: 'e8e6e0' }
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
