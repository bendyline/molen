// Jade Spring Hill: The Yufeng Pagoda on the crest of Jade Spring Hill west of Beijing, an eight-sided tower of brick and stone with seven storeys, each a little narrower and marked by its own row of eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jade_spring_hill',
  title: 'Jade Spring Hill',
  anchor: [116.2426753,39.9924638],
  heading: 0.269945,
  description: 'The Yufeng Pagoda on the crest of Jade Spring Hill west of Beijing, an eight-sided tower of brick and stone with seven storeys, each a little narrower and marked by its own row of eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.32,-6.05],[-2.86,-5.54],[-5.82,-2.56],[-6.19,1.37],[-4.06,4.8],[-0.43,6.28],[3.36,5.43],[5.88,2.33],[5.88,-1.94],[4.99,-3.85]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd9d3c5', trim: 'c9c3b4', roof: '9b978c', base: 'bcb5a5', glass: '3f3d38', gold: 'b58f3a', door: '6a4a34' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 1.3,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: { h: 0.4, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', color: 'bcb5a5' }
    },
    {
      of: { circle: [0,0.1,4.35,8,22.5] },
      y: 1.3,
      h: 3.3499999999999996,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1.3, h: 0.7, sillAt: 0, lights: [1,1] },
      base: { h: 0.4, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,4,8,22.5] },
      y: 5.3999999999999995,
      h: 2.85,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,3.7,8,22.5] },
      y: 9,
      h: 2.65,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,3.4,8,22.5] },
      y: 12.4,
      h: 2.45,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,3.1,8,22.5] },
      y: 15.600000000000001,
      h: 2.25,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,2.8,8,22.5] },
      y: 18.6,
      h: 2.05,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 1, top: 0.75, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    },
    {
      of: { circle: [0,0.1,2.5,8,22.5] },
      y: 21.400000000000002,
      h: 1.85,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1, h: 0.62, sillAt: 0.2, lights: [1,1] },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flared', rise: 2.1, over: 0.95, lift: 0.22, trim: 'c9c3b4' }
    }
  ],
  parts: [
    { t: 'steps', mass: 0, edge: 4, n: 7, w: 2.4, h: 1.3, out: 0.2 },
    {
      t: 'turned',
      at: [0,0.1],
      slot: 'trim',
      color: 'b58f3a',
      layers: [[25.2,0.7],[25.9,0.75],[26.1,0.35],[26.6,0.6],[26.8,0.3],[27.3,0.5],[27.5,0.25],[28,0.4],[28.2,0.2],[28.9,0.34],[30,0.03]]
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
