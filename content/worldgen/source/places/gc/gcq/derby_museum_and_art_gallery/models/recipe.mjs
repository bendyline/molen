// Derby Museum and Art Gallery: Derby Museum and Art Gallery: a brick and concrete museum wing with gold lettering facing Museum Square, the Victorian red brick art gallery with stone-dressed gabled windows on The Strand, and the library range on Wardwick with its pyramid-roofed clock tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'derby_museum_and_art_gallery',
  title: 'Derby Museum and Art Gallery',
  anchor: [-1.47994432,52.92274708],
  heading: 45,
  description: 'Derby Museum and Art Gallery: a brick and concrete museum wing with gold lettering facing Museum Square, the Victorian red brick art gallery with stone-dressed gabled windows on The Strand, and the library range on Wardwick with its pyramid-roofed clock tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9a5642', wall2: 'a56a48', trim: 'cabd9f', roof: '5d6268', base: '8b7a68', glass: '33444e', door: '4a382c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-39.76,-4.18],[-6.3,0.8],[-6.3,-16.9],[-29.96,-18.82],[-30.09,-16.91],[-38.36,-18.05]] },
      h: 11.8,
      floors: [4.2,3.8,3.8],
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.46, frame: 'e2ded2' },
      faces: {
        "0": {
          style: 'ribbon',
          h: 0.46,
          frame: 'e2ded2',
          rows: { "0": { style: 'shop', bay: 5.2, w: 3.8, h: 0.7 }, "2": 'blank' }
        }
      },
      pilasters: { bay: 5.4, w: 0.5, d: 0.2, color: 'bab4a6' },
      courses: [1,2],
      cornice: 'band',
      corniceColor: 'bab4a6',
      roof: { type: 'flat', parapet: 0.5, color: '7d7a74' }
    },
    {
      of: { ring: [[-6.3,-4],[31.2,-4],[31.13,-17.29],[8.61,-11.56],[7.33,-15.89],[-6.3,-16.9]] },
      h: 11,
      floors: [4,7],
      face: 'blank',
      faces: {
        "2": {
          style: 'gothic',
          bay: 5,
          w: 2.5,
          h: 0.6,
          head: 'flat',
          surround: 'pediment',
          lights: [4,4],
          rows: { "0": { h: 0.3, lights: [4,1], surround: 'flat' } },
          skip: [0]
        }
      },
      base: { h: 1, out: 0.15, color: '8b7a68' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: {
        ring: [[-6.16,2.44],[-1.83,18.48],[14.08,13.77],[19.04,13.39],[24.77,10.97],[25.15,13.39],[31.01,11.6],[33.81,8.55],[39.92,6.77],[37.88,0.15],[35.72,0.53],[34,-4],[-6.3,-4]]
      },
      h: 11,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 2.1, h: 0.62, head: 'flat', surround: 'hood', lights: [3,4] },
      base: { h: 1, out: 0.15, color: '8b7a68' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 36, over: 0.2 }
    }
  ],
  parts: [
    { t: 'sign', mass: 0, edge: 0, text: 'MUSEUM & ART GALLERY', h: 1.1, y: 4.3, w: 24, color: 'd6ab45' },
    { t: 'door', mass: 0, edge: 0, u: 0.93, w: 3.2, h: 3, color: '33444e' },
    { t: 'door', mass: 1, edge: 2, u: 0.09, w: 1.9, h: 3.6, head: 'round', hood: true, steps: 3 },
    { t: 'bay', mass: 1, edge: 2, u: 0.09, y: 5.4, w: 3, depth: 0.9, h: 4.6, shape: 'cant', floors: 1, roof: 'hip' },
    {
      t: 'sign',
      mass: 1,
      edge: 2,
      u: 0.09,
      text: 'ART GALLERY',
      h: 0.45,
      y: 4.5,
      w: 3.4,
      color: '6a5a40',
      board: 'cabd9f'
    },
    {
      t: 'tower',
      at: [15.5,10.5],
      w: 6.4,
      h: 21,
      stages: [2.6,1],
      shrink: 1.04,
      belfry: false,
      clock: { r: 1.2 },
      quoins: 'cabd9f',
      top: 'pyramid',
      topH: 6.5,
      topColor: '474c54',
      finial: 'spire',
      finialH: 5
    },
    { t: 'gable', mass: 2, edge: 0, w: 6, h: 3.4, rise: 2.8, window: true },
    { t: 'chimneys', near: 1, at: [[-2,8,17,1.6,0.9],[28,4,17,1.6,0.9],[8,-9,17,1.6,0.9]], color: '8a4c3c' }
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
