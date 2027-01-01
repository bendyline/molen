// Chiba Shrine: Chiba Shrine in Chiba city: a vermilion two-storey gate with a red gallery and a broad grey roof, a humped porch roof in the middle, a small square turret pavilion at each side and low red corridors, with the hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chiba_shrine',
  title: 'Chiba Shrine',
  anchor: [140.1237228,35.6118325],
  heading: 351,
  description: 'Chiba Shrine in Chiba city: a vermilion two-storey gate with a red gallery and a broad grey roof, a humped porch roof in the middle, a small square turret pavilion at each side and low red corridors, with the hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e9e4d8', roof: '63666a', trim: 'c14328', base: 'a5a095', glass: '33261e', door: '8a2a1c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.6,6.2,11.6,6.6,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'shoji', bay: 2, w: 1.5, h: 0.45, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
        "3": { style: 'shoji', bay: 2, w: 1.5, h: 0.45, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' }
      },
      base: { h: 0.4, color: 'a5a095' },
      roof: { type: 'flared', rise: 2, top: 1.2, over: 1.7, lift: 0.5, brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [-0.6,6.2,9.8,5,0] },
      y: 5.2,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.55, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      base: false,
      cornice: 'band',
      corniceColor: 'c14328',
      corniceScale: 2,
      roof: { type: 'irimoya', rise: 4.3, over: 2.2, lift: 0.9, gableColor: 'e9e4d8', brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [-1.1,-4.2,13.6,10,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.5, h: 0.45, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      base: { h: 0.8, color: 'a5a095' },
      roof: { type: 'irimoya', rise: 3.8, over: 1.4, lift: 0.7, gableColor: 'e9e4d8', brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [-9.5,7,4.6,5.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.5, h: 0.45, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      base: { h: 0.4, color: 'a5a095' },
      roof: { type: 'flared', rise: 1.6, top: 1, over: 1.1, lift: 0.4, brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [-9.5,7,3,3,0] },
      y: 4.5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 1, h: 0.55, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      color: 'e9e4d8',
      base: false,
      cornice: 'band',
      corniceColor: 'c14328',
      corniceScale: 2,
      roof: { type: 'flared', rise: 2, over: 1.4, lift: 0.6, brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [8.3,7,4.6,5.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.5, h: 0.45, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      base: { h: 0.4, color: 'a5a095' },
      roof: { type: 'flared', rise: 1.6, top: 1, over: 1.1, lift: 0.4, brackets: 'c14328', rafters: 'c14328' }
    },
    {
      of: { rect: [8.3,7,3,3,0] },
      y: 4.5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 1, h: 0.55, sillAt: 0.3, frame: '33241c', trim: '33241c', glass: '33261e' },
      color: 'e9e4d8',
      base: false,
      cornice: 'band',
      corniceColor: 'c14328',
      corniceScale: 2,
      roof: { type: 'flared', rise: 2, over: 1.4, lift: 0.6, brackets: 'c14328', rafters: 'c14328' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,2],
      y: 0,
      h: 3.35,
      depth: 0.7,
      bay: 3.8,
      r: 0.3,
      beam: 0.4,
      color: 'c14328',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 2.85,
      depth: 0.15,
      bay: 2.4,
      r: 0.15,
      beam: 0.3,
      color: 'c14328',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: 'all',
      y: 0,
      h: 2.95,
      depth: 0.15,
      bay: 2.3,
      r: 0.18,
      beam: 0.3,
      color: 'c14328',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 5,
      edges: 'all',
      y: 0,
      h: 2.95,
      depth: 0.15,
      bay: 2.3,
      r: 0.18,
      beam: 0.3,
      color: 'c14328',
      roof: 0
    },
    { t: 'balustrade', mass: 1, edges: 'all', y: 0.35, h: 0.95, out: 0.85, color: 'c14328' },
    { t: 'bands', mass: 1, ys: [0.15], h: 0.3, out: 0.95, color: 'c14328' },
    { t: 'door', mass: 0, edge: 0, w: 4.4, h: 3.3, color: '2a221e', surround: 'flat' },
    {
      t: 'karahafu',
      mass: 0,
      edge: 0,
      w: 6.4,
      depth: 2.4,
      y: 3.5,
      rise: 1.3,
      posts: 2,
      post: 0.24,
      color: '63666a',
      trim: 'c14328',
      wood: 'c14328',
      fieldColor: 'e9e4d8',
      crest: 'd1a640'
    },
    { t: 'box', at: [-2.2,6.3,8.95], size: [0.45,1.6,0.08], color: '2f6d52' },
    { t: 'box', at: [-1.4000000000000001,6.3,8.95], size: [0.45,1.6,0.08], color: 'b3352c' },
    { t: 'box', at: [-0.6000000000000001,6.3,8.95], size: [0.45,1.6,0.08], color: 'd8b03c' },
    { t: 'box', at: [0.20000000000000018,6.3,8.95], size: [0.45,1.6,0.08], color: 'ece8de' },
    { t: 'box', at: [1,6.3,8.95], size: [0.45,1.6,0.08], color: '5a3f86' },
    { t: 'finial', at: [-9.5,7], y: 9, h: 1.3, kind: 'ball', color: 'c9a548' },
    { t: 'finial', at: [8.3,7], y: 9, h: 1.3, kind: 'ball', color: 'c9a548' }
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
