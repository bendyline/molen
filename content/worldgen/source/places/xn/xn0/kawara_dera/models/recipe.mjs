// Kawara-dera: Kawara-dera in Asuka as it stands today: the small temple hall with dark woodwork, white plaster and a swept tiled roof on the old central hall site, and south of it the excavated and restored stone platforms of the gates, the pagoda and the west hall on open grass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kawara_dera',
  title: 'Kawara-dera',
  anchor: [135.8173529,34.47223181],
  heading: 0,
  description: 'Kawara-dera in Asuka as it stands today: the small temple hall with dark woodwork, white plaster and a swept tiled roof on the old central hall site, and south of it the excavated and restored stone platforms of the gates, the pagoda and the west hall on open grass.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e4ded0', roof: '55585c', trim: '6a4a34', base: '9c968a', door: '5a3c28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [3.6,-4.4,11.4,6.2,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.2, w: 1.9, h: 0.68, sillAt: 0.06, frame: '4a3426', trim: '4a3426', glass: '3a2e26', n: 4 },
        "1": 'blank'
      },
      base: { h: 0.7, out: 0.5, color: '9c968a' },
      cornice: 'band',
      corniceColor: '6a4a34',
      corniceScale: 1.5,
      roof: { type: 'irimoya', rise: 3.4, over: 1.5, lift: 0.8, gableColor: 'e4ded0', rafters: '5a3f2c' }
    },
    {
      of: { rect: [-4.8,2.6,8.4,9.6,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.6, h: 0.45, sillAt: 0.3, frame: '4a3426', trim: '4a3426', glass: '3a2e26' },
      base: { h: 0.4, color: '9c968a' },
      roof: { type: 'irimoya', rise: 2.4, over: 0.9, lift: 0.3, gableColor: 'e4ded0' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0],
      y: 0.7,
      h: 3,
      depth: 0.2,
      bay: 2.8,
      r: 0.12,
      beam: 0.25,
      color: '6a4a34',
      roof: 0
    },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 3, h: 0.7, out: 0.3 },
    { t: 'box', at: [15,0,29], size: [11.6,1.3,11.6], color: '9c968a' },
    { t: 'box', at: [15,1.25,29], size: [10.5,0.12,10.5], color: 'a69c84' },
    {
      t: 'boxes',
      color: '9c968a',
      at: [[15,0,36.2,2.4,0.33,0.6,0],[15,0.33,35.6,2.4,0.33,0.6,0],[15,0.66,35.1,2.4,0.33,0.6,0]]
    },
    {
      t: 'boxes',
      color: '7f7a70',
      at: [[11.4,1.36,25.4,0.95,0.22,0.85,0],[15,1.36,25.4,0.95,0.22,0.85,17],[18.6,1.36,25.4,0.95,0.22,0.85,4],[11.4,1.36,29,0.95,0.22,0.85,21],[15,1.36,29,0.95,0.22,0.85,8],[18.6,1.36,29,0.95,0.22,0.85,25],[11.4,1.36,32.6,0.95,0.22,0.85,12],[15,1.36,32.6,0.95,0.22,0.85,29],[18.6,1.36,32.6,0.95,0.22,0.85,16]]
    },
    { t: 'box', at: [-16,0,30], size: [13,0.45,16], color: '9c968a' },
    { t: 'box', at: [-16,0.4,30], size: [11.9,0.12,14.9], color: 'a69c84' },
    { t: 'box', at: [-16,0.45,30], size: [12.6,0.12,15.6], color: '7c8a4e' },
    { t: 'box', at: [2,0,48], size: [19,0.55,10], color: '9c968a' },
    { t: 'box', at: [2,0.5,48], size: [17.9,0.12,8.9], color: 'a69c84' },
    { t: 'box', at: [2,0,68], size: [17,0.35,9], color: '9c968a' },
    { t: 'box', at: [2,0.3,68], size: [15.9,0.12,7.9], color: 'a69c84' },
    {
      t: 'boxes',
      color: '7f7a70',
      at: [[-3.6999999999999993,0.41,65,0.95,0.22,0.85,0],[0.10000000000000009,0.41,65,0.95,0.22,0.85,17],[3.9,0.41,65,0.95,0.22,0.85,4],[7.699999999999999,0.41,65,0.95,0.22,0.85,21],[-3.6999999999999993,0.41,68,0.95,0.22,0.85,8],[0.10000000000000009,0.41,68,0.95,0.22,0.85,25],[3.9,0.41,68,0.95,0.22,0.85,12],[7.699999999999999,0.41,68,0.95,0.22,0.85,29],[-3.6999999999999993,0.41,71,0.95,0.22,0.85,16],[0.10000000000000009,0.41,71,0.95,0.22,0.85,3],[3.9,0.41,71,0.95,0.22,0.85,20],[7.699999999999999,0.41,71,0.95,0.22,0.85,7],[-4,0.61,46,0.95,0.22,0.85,0],[0,0.61,46,0.95,0.22,0.85,17],[4,0.61,46,0.95,0.22,0.85,4],[8,0.61,46,0.95,0.22,0.85,21],[-4,0.61,50,0.95,0.22,0.85,8],[0,0.61,50,0.95,0.22,0.85,25],[4,0.61,50,0.95,0.22,0.85,12],[8,0.61,50,0.95,0.22,0.85,29]]
    }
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
