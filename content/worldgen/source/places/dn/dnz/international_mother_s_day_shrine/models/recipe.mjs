// International Mother's Day Shrine: Andrews Methodist Church in Grafton, the International Mother's Day Shrine: a red brick hall with a gabled slate roof, tall round-headed windows above a lower storey, and a brick tower at one front corner carrying a white eight-sided belfry and spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_mother_s_day_shrine',
  title: 'International Mother\'s Day Shrine',
  anchor: [-80.0183722,39.3409425],
  heading: 18,
  description: 'Andrews Methodist Church in Grafton, the International Mother\'s Day Shrine: a red brick hall with a gabled slate roof, tall round-headed windows above a lower storey, and a brick tower at one front corner carrying a white eight-sided belfry and spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c5344', trim: 'd8d2c4', roof: '63666a', roof2: '4f5357', base: '8d8880', glass: '39424c', door: '4a2e24' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.25,0.1,15.2,20.6,0] },
      h: 9.6,
      floors: [3.4,6.2],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.35,
        h: 0.78,
        sillAt: 0.08,
        trim: 'ecebe4',
        rows: { "0": { style: 'georgian', bay: 4, w: 1.1, h: 0.5, surround: 'lintel' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'ecebe4',
      roof: { type: 'gable', pitch: 29, over: 0.4, dir: 90 }
    },
    {
      of: { rect: [0.75,-11.9,8.2,3.6,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, over: 0.4, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [4.9,11],
      w: 6,
      d: 5.6,
      h: 13.2,
      stages: [3.4,6,3.8],
      shrink: 1,
      belfry: { n: 1, w: 1.1, h: 0.5, head: 'round' },
      top: 'flat',
      y: 0.02
    },
    { t: 'box', at: [4.9,13.2,11], size: [6.5,0.45,6.1], color: 'ecebe4', deg: 0 },
    {
      t: 'cupola',
      at: [4.9,11],
      y: 13.6,
      r: 2,
      n: 8,
      drum: 3.3,
      wins: 8,
      head: 'round',
      color: 'ecebe4',
      slot: 'trim',
      rise: 1.5,
      shape: 'bell',
      dome: '4f5357',
      finial: false
    },
    { t: 'turned', color: 'ecebe4', layers: [[18.1,0.55],[19.2,0.5],[22.6,0.05]], at: [4.9,11] },
    { t: 'finial', at: [4.9,11], y: 22.5, h: 1.2, kind: 'spire' },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 2.2, h: 3.6, head: 'round', surround: 'arch', steps: 4, color: '4a2e24' },
    { t: 'window', mass: 0, edge: 0, u: 0.18, y: 4.6, w: 1.3, h: 3.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, u: 0.44, y: 4.6, w: 1.3, h: 3.8, head: 'round' }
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
