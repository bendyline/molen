// Ōkunitama Shrine: Okunitama Shrine in Fuchu, the worship hall and sanctuary facing north: dark timber with gilt fittings under broad gray green copper roofs, a large front gable and a curved porch roof hung with white paper streamers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kunitama_shrine',
  title: 'Ōkunitama Shrine',
  anchor: [139.47896942,35.66749799],
  heading: 2.29061004,
  description: 'Okunitama Shrine in Fuchu, the worship hall and sanctuary facing north: dark timber with gilt fittings under broad gray green copper roofs, a large front gable and a curved porch roof hung with white paper streamers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.2,18.79],[12.33,-14.47],[6.26,-14.47],[6.35,-18.36],[-8.46,-18.26],[-8.52,-13.88],[-11.92,-13.74],[-12.08,18.79]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 3,
  eastern: 'jp',
  tone: { wall: '4e3a2e', roof: '7d8a84', trim: 'c5a24a', base: '9d998e', glass: '2a2420', door: '4e3a2e', gold: 'c5a24a' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    { of: 'plan', h: 0.9, floors: 1, face: 'blank', slot: 'base', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [0.1,-5.2,20,13,0] },
      y: 0.9,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.6, sillAt: 0.2, frame: '4e3a2e' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 37,
        over: 2.8,
        gablet: 0.55,
        dir: 0,
        lift: 0.9,
        gableColor: '4e3a2e',
        rafters: '4e3a2e',
        cap: '5b6a64'
      }
    },
    {
      of: { rect: [0.1,6,10,10,0] },
      y: 0.92,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.6, sillAt: 0.2, frame: '4e3a2e' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 32,
        over: 1.2,
        gablet: 0.55,
        dir: 90,
        lift: 0.9,
        gableColor: '4e3a2e',
        rafters: '4e3a2e',
        cap: '5b6a64'
      }
    },
    {
      of: { rect: [0.1,13.4,17,8,0] },
      y: 0.94,
      h: 5.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.6, sillAt: 0.2, frame: '4e3a2e' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 37,
        over: 2,
        gablet: 0.55,
        dir: 0,
        lift: 0.9,
        gableColor: '4e3a2e',
        rafters: '4e3a2e',
        cap: '5b6a64'
      }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 2, w: 9.4, h: 0.4, rise: 3.2, out: 2.2 },
    {
      t: 'karahafu',
      mass: 1,
      edge: 2,
      w: 8,
      depth: 5,
      y: 3.5,
      rise: 1.3,
      posts: true,
      post: 0.26,
      color: '7d8a84',
      trim: '4e3a2e',
      wood: '4e3a2e',
      crest: 'c5a24a'
    },
    { t: 'balustrade', mass: 0, edges: 'all', color: '4e3a2e' },
    { t: 'steps', at: [-1.1,-19.6], deg: 180, w: 8, h: 0.9, n: 4, out: 0.4, color: '9d998e' },
    { t: 'box', at: [-3,3,-13.9], size: [0.22,0.9,0.06], color: 'e6e1d4', near: 1 },
    { t: 'box', at: [-1.5,3,-13.9], size: [0.22,0.9,0.06], color: 'e6e1d4', near: 1 },
    { t: 'box', at: [1.7,3,-13.9], size: [0.22,0.9,0.06], color: 'e6e1d4', near: 1 },
    { t: 'box', at: [3.2,3,-13.9], size: [0.22,0.9,0.06], color: 'e6e1d4', near: 1 },
    { t: 'turned', at: [-6,-13.2], layers: [[2.6,0.2],[2.8,0.5],[3.4,0.5],[3.6,0.2]], color: 'e6e1d4', n: 8 },
    { t: 'turned', at: [6.2,-13.2], layers: [[2.6,0.2],[2.8,0.5],[3.4,0.5],[3.6,0.2]], color: 'e6e1d4', n: 8 },
    { t: 'turned', at: [-6,-5.2], layers: [[10.45,0.3],[11,0.3]], color: 'c5a24a', n: 8, near: 1 },
    { t: 'turned', at: [0,-5.2], layers: [[10.45,0.3],[11,0.3]], color: 'c5a24a', n: 8, near: 1 },
    { t: 'turned', at: [6,-5.2], layers: [[10.45,0.3],[11,0.3]], color: 'c5a24a', n: 8, near: 1 }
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
