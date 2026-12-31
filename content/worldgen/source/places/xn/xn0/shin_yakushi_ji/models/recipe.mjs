// Shin-Yakushi-ji: The main hall of Shin-Yakushi-ji in Nara: a long low hall of seven bays with white plaster walls, dark timber posts and three central pairs of doors under a broad grey tiled roof, on a low stone platform with a lantern before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shin_yakushi_ji',
  title: 'Shin-Yakushi-ji',
  anchor: [135.84615908,34.67585754],
  heading: 0,
  description: 'The main hall of Shin-Yakushi-ji in Nara: a long low hall of seven bays with white plaster walls, dark timber posts and three central pairs of doors under a broad grey tiled roof, on a low stone platform with a lantern before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e4e0d4', trim: '54392c', roof: '747a80', base: 'aaa598', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.1,26.2,19,0] },
      h: 0.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'aaa598' }
    },
    {
      of: { rect: [0,0.1,22,15,0] },
      y: 0.9,
      h: 4.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', rise: 5.6, over: 2.4, lift: 0.7, gablet: 0.45, gableColor: 'e4e0d4' }
    }
  ],
  parts: [
    { t: 'box', at: [-11,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-11,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-7.857,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-7.857,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-4.714,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-4.714,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-1.571,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-1.571,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [1.571,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [1.571,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [4.714,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [4.714,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [7.857,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [7.857,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [11,0.9,7.65], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [11,0.9,-7.45], size: [0.42,4.1,0.2], color: '54392c', deg: 0 },
    { t: 'box', at: [-11.05,0.9,-7.4], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [-11.05,0.9,-3.65], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [-11.05,0.9,0.1], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [-11.05,0.9,3.85], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [-11.05,0.9,7.6], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [11.05,0.9,-7.4], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [11.05,0.9,-3.65], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [11.05,0.9,0.1], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [11.05,0.9,3.85], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [11.05,0.9,7.6], size: [0.2,4.1,0.42], color: '54392c', deg: 0 },
    { t: 'box', at: [0,4.55,7.66], size: [22.2,0.28,0.14], color: '54392c', deg: 0 },
    { t: 'box', at: [0,4.55,-7.46], size: [22.2,0.28,0.14], color: '54392c', deg: 0 },
    { t: 'box', at: [0,1.4,7.66], size: [22.2,0.28,0.14], color: '54392c', deg: 0 },
    { t: 'box', at: [0,1.4,-7.46], size: [22.2,0.28,0.14], color: '54392c', deg: 0 },
    { t: 'box', at: [-3.15,0.9,7.65], size: [2.7,3.4,0.1], color: '3a2820', deg: 0 },
    { t: 'box', at: [-3.15,0.9,7.72], size: [0.08,3.4,0.05], color: '150f0c', deg: 0, near: 1 },
    { t: 'box', at: [0,0.9,7.65], size: [2.7,3.4,0.1], color: '3a2820', deg: 0 },
    { t: 'box', at: [0,0.9,7.72], size: [0.08,3.4,0.05], color: '150f0c', deg: 0, near: 1 },
    { t: 'box', at: [3.15,0.9,7.65], size: [2.7,3.4,0.1], color: '3a2820', deg: 0 },
    { t: 'box', at: [3.15,0.9,7.72], size: [0.08,3.4,0.05], color: '150f0c', deg: 0, near: 1 },
    { t: 'box', at: [0,4.58,7.62], size: [22.4,0.62,0.22], color: '54392c', deg: 0 },
    { t: 'box', at: [0,4.4,7.64], size: [22.4,0.18,0.24], color: '6e5444', deg: 0 },
    { t: 'box', at: [-10.9,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-9.343,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-7.786,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-6.229,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-4.671,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-3.114,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [-1.557,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [0,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [1.557,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [3.114,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [4.671,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [6.229,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [7.786,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [9.343,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [10.9,4.7,7.84], size: [0.34,0.42,0.3], color: '6e5444', deg: 0, near: 2 },
    { t: 'box', at: [0,10.45,0.1], size: [12,0.6325,0.45], color: '565c62', deg: 0 },
    { t: 'box', at: [-6,10.5,0.1], size: [0.6325,1.2075,0.55], color: '565c62', deg: 0, near: 1 },
    { t: 'box', at: [-5.609,11.635,0.1], size: [0.391,0.5175,0.4], color: '565c62', deg: 0, near: 1 },
    { t: 'box', at: [6,10.5,0.1], size: [0.6325,1.2075,0.55], color: '565c62', deg: 0, near: 1 },
    { t: 'box', at: [5.609,11.635,0.1], size: [0.391,0.5175,0.4], color: '565c62', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 10, h: 0.9, n: 4, out: 0.35, color: 'aaa598' },
    { t: 'box', at: [0,0,15.1], size: [1.3,0.5,1.3], color: 'aaa598', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,15.1],
      layers: [[0.5,0.45],[0.8,0.22],[1.9,0.22],[2.1,0.55],[2.6,0.45],[2.8,0.75],[3.4,0.05]],
      color: '8a877c',
      n: 8
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
