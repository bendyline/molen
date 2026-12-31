// Bergenhus Fortress: Haakon's Hall, the 13th-century stone feast hall with stepped gables, a green copper roof and pointed windows, together with the square Rosenkrantz Tower and its corbelled parapet and green turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bergenhus_fortress',
  title: 'Bergenhus Fortress',
  anchor: [5.31752929,60.39969928],
  heading: 49.63546343,
  description: 'Haakon\'s Hall, the 13th-century stone feast hall with stepped gables, a green copper roof and pointed windows, together with the square Rosenkrantz Tower and its corbelled parapet and green turret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.6,
    z: -17.7,
    step: 6,
    nx: 23,
    h: [0.7,0.5,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,-0.1,0.6,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,0.5,0.3,0.2,0.1,0.2,0.2,0.1,0.2,0.3,0.3,0.3,0.3,0.2,0.1,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,0.3,0,-0.1,-0.1,-0.1,0,0,0.1,0.2,0.3,0.3,0.2,0.2,0.2,0.1,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.4,-0.1,-0.3,-0.4,-0.4,-0.3,-0.2,-0.2,-0.1,0.1,0.1,0.1,0.2,0.2,0.1,0.1,0,0,0,-0.1,-0.1,-0.2,-0.3,-0.6,-0.5,-0.7,-0.8,-0.8,-0.6,-0.5,-0.3,-0.2,-0.1,0,0,0,0.1,0,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-0.6,-0.8,-1,-1.1,-1.2,-1.1,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.5,-0.5,-0.8,-1,-1.3,-1.5,-1.6,-1.6,-1.5,-1.4,-1.2,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-0.9,-1.1,-1.2,-1.6,-1.9,-2,-2.1,-2,-1.9,-1.8,-1.6,-1.4,-1.2,-1.1,-1,-1,-0.9,-1,-1.1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.6,-1.8,-2.1,-2.4,-2.5,-2.5,-2.4,-2.3,-2.2,-2.1,-1.9,-1.8,-1.7,-1.7,-1.6,-1.6,-1.7,-1.7,-1.8,-1.8,-1.9,-1.9,-2,-2.2,-2.4,-2.7,-2.9]
  }
};

const design = {
  front: 11,
  tone: {
    wall: 'a39d90',
    wall2: '8f877a',
    trim: 'c4bdac',
    roof: '72a392',
    roof2: '6c706f',
    base: '7f786c',
    glass: '313a42',
    door: '4a3428'
  },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'metal_copper', roof2: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3,5.3,36,16,0] },
      h: 13,
      floors: [5,8],
      face: { style: 'gothic', bay: 4.4, w: 1.5, h: 0.66, rows: { "0": { style: 'arched', bay: 4.4, w: 0.9, h: 0.42 } } },
      faces: { "1": { style: 'gothic', bay: 4, w: 1.7, h: 0.6 }, "3": { style: 'gothic', bay: 4, w: 1.7, h: 0.6 } },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 47, verge: 'stepped', over: 0.2 }
    },
    {
      of: { ring: [[6.6,-2.5],[7.4,-13.5],[12.6,-13.2],[11.8,-2.5]] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 0.9 },
      roof: { type: 'gable', pitch: 44, dir: 90, color: '6c706f', slot: 'roof2', verge: 'stepped' }
    },
    {
      of: { ring: [[14.5,5.8],[21.3,7],[21.2,11.5],[15.4,13]] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 0.9 },
      roof: { type: 'hip', pitch: 40, color: '6c706f', slot: 'roof2' },
      y: 0.02
    },
    {
      of: { rect: [85,17,17,15,0] },
      h: 25,
      floors: [5,5,5,5,5],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1.1,
        h: 0.42,
        surround: 'lintel',
        rows: { "0": 'slits', "1": 'slits', "3": { style: 'arched', bay: 4.2, w: 1.5, h: 0.55 } }
      },
      base: { h: 1.6 },
      cornice: 'corbel',
      corniceScale: 2.2,
      slot: 'wall2',
      roof: { type: 'flat', parapet: 1.6 }
    },
    {
      of: { rect: [85,17,13,11,0] },
      y: 25,
      h: 2.6,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.6 },
      slot: 'wall2',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', rise: 2.2, color: '6c706f', slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, head: 'pointed', steps: 3 },
    {
      t: 'tower',
      at: [85,21],
      w: 4.2,
      n: 8,
      y: 25,
      h: 6,
      stages: [1],
      belfry: { n: 1, w: 0.8, h: 0.55, head: 'round' },
      top: 'onion',
      topH: 3.6,
      topColor: '62937f',
      finial: 'spire'
    },
    { t: 'chimneys', at: [[79,12,30.5,1.1,1.1],[91,13,30,1,1]], color: '8a8274' },
    { t: 'wall', path: [[21,13.5],[45,19],[76.5,21]], thick: 1.6, h: 5, color: '8f877a' },
    { t: 'wall', near: 1, path: [[-21,13.5],[-25,13.5],[-25,-8],[-6,-13]], thick: 1.2, h: 3.2, color: '8f877a' },
    { t: 'wall', near: 1, path: [[76.5,26],[60,30],[30,30]], thick: 1.4, h: 3.4, color: '8f877a' }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
