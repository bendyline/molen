// Imakumano Kannon-ji: Imakumano Kannon-ji main hall in Kyoto: a dark timber hall on a stone base with a two-tier dark grey tile roof, upturned eaves, an upper hip-and-gable roof and a porch roof on posts over the front steps, with a small roofed incense stand before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'imakumano_kannon_ji',
  title: 'Imakumano Kannon-ji',
  anchor: [135.78058411,34.97979145],
  heading: -82.87498365,
  description: 'Imakumano Kannon-ji main hall in Kyoto: a dark timber hall on a stone base with a two-tier dark grey tile roof, upturned eaves, an upper hip-and-gable roof and a porch roof on posts over the front steps, with a small roofed incense stand before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '4e3a2e', trim: '6e4c36', roof: '474c51', base: 'a09a8e', glass: '2e2824', door: '3a2a20', gold: 'c9a14a' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,-2.4,24,18.4,0] },
      h: 1.1,
      floors: 1,
      slot: 'base',
      color: 'a09a8e',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-2.8,18,13.4,0] },
      y: 1.1,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.9, h: 0.66, sillAt: 0.12, glass: '3a2e26', frame: '6a4a34' },
      pilasters: { bay: 3, w: 0.4, d: 0.2, color: '4e3a2e' },
      base: false,
      roof: { type: 'flared', rise: 2.6, top: 1.9, over: 3.4, lift: 0.8, trim: '33302e' }
    },
    {
      of: { rect: [0,-2.8,13.6,9.6,0] },
      y: 7.2,
      h: 2.6,
      floors: 1,
      color: 'e4ded0',
      face: { style: 'slits', bay: 2.2, w: 1.3, h: 0.4, sillAt: 0.3 },
      pilasters: { bay: 2.2, w: 0.36, d: 0.2, color: '4e3a2e' },
      roof: { type: 'irimoya', rise: 5.4, over: 3, lift: 1.1, gablet: 0.55, trim: '33302e', gableColor: '5a4334' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.7,1.1,8.2], size: [0.36,3.2,0.36], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [-3.7,0,10.6], size: [0.36,4,0.36], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [3.7,1.1,8.2], size: [0.36,3.2,0.36], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [3.7,0,10.6], size: [0.36,4,0.36], color: '4e3a2e', deg: 0 },
    {
      t: 'sheet',
      color: '474c51',
      faces: [
        [[-4.9,5.9,5.5],[-5.2,4.1,11.8],[5.2,4.1,11.8],[4.9,5.9,5.5]],
        [[-4.9,5.7,5.5],[4.9,5.7,5.5],[5.2,3.9,11.8],[-5.2,3.9,11.8]]
      ]
    },
    { t: 'box', at: [0,3.8,11.7], size: [10.4,0.34,0.24], color: '33302e', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 6.4, h: 1.1, out: 3 },
    { t: 'door', mass: 1, edge: 0, w: 3.4, h: 3.2 },
    { t: 'relief', mass: 1, edge: 0, x: 3, y: 3.3, w: 3.4, h: 0.8, d: 0.24, color: 'e4ded0' },
    { t: 'relief', mass: 1, edge: 0, x: 15, y: 3.3, w: 3.4, h: 0.8, d: 0.24, color: 'e4ded0' },
    { t: 'finial', at: [-4.4,-2.8], y: 15, h: 1.3, kind: 'spire' },
    { t: 'finial', at: [4.4,-2.8], y: 15, h: 1.3, kind: 'spire' },
    { t: 'box', at: [7.1,0,8.9], size: [0.18,2.6,0.18], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [9.299999999999999,0,8.9], size: [0.18,2.6,0.18], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [9.299999999999999,0,11.1], size: [0.18,2.6,0.18], color: '4e3a2e', deg: 0 },
    { t: 'box', at: [7.1,0,11.1], size: [0.18,2.6,0.18], color: '4e3a2e', deg: 0 },
    { t: 'turned', at: [8.2,10], layers: [[2.6,2.3],[2.9,1.9],[3.7,0.15]], n: 4, color: '474c51', deg: 45 },
    {
      t: 'turned',
      at: [-6.5,10.4],
      layers: [[0,0.55],[0.5,0.3],[1.4,0.25],[1.6,0.55],[2.1,0.55],[2.5,0.1]],
      n: 6,
      color: '8c8a84'
    },
    { t: 'box', at: [2.6,1.1,7.4], size: [0.9,0.9,0.6], color: '9a3a2c', deg: 0 }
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
