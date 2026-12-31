// St Petroc's Church, Bodmin: Largest parish church in Cornwall, rebuilt in the late fifteenth century. Three equal gabled aisles stand side by side behind a west front with battlemented stair turrets, with a square Norman tower on the north side and a two-storey porch to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_petroc_s_church_bodmin',
  title: 'St Petroc\'s Church, Bodmin',
  anchor: [-4.7167718,50.4714539],
  heading: 90,
  description: 'Largest parish church in Cornwall, rebuilt in the late fifteenth century. Three equal gabled aisles stand side by side behind a west front with battlemented stair turrets, with a square Norman tower on the north side and a two-storey porch to the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.18,19.58],[16.6,20.91],[18.12,16.92],[16.22,16.35],[16.6,15.21],[16.41,14.64],[15.65,14.07],[26.67,-16.34],[20.59,-18.62],[21.16,-20.33],[13.94,-22.99],[13.37,-21.47],[6.72,-23.94],[2.35,-11.78],[-5.25,-14.44],[-7.91,-7.22],[-0.12,-4.37],[-8.29,18.25],[11.28,25.28]]
    }
  ],
  parts: [],
  ground: {
    x: -12.9,
    z: -27.8,
    step: 6,
    nx: 9,
    h: [3.7,3.1,2.6,2.1,1.6,1.2,0.7,0.4,0,3.1,2.6,2,1.6,1.1,0.6,0.2,-0.2,-0.5,2.6,2,1.5,1,0.6,0.1,-0.3,-0.7,-1,2.1,1.5,0.9,0.5,0,-0.4,-0.8,-1.2,-1.5,1.5,0.9,0.4,-0.1,-0.5,-1,-1.3,-1.6,-1.9,1,0.4,-0.1,-0.6,-1,-1.4,-1.8,-2.1,-2.3,0.4,-0.2,-0.7,-1.1,-1.5,-1.9,-2.2,-2.5,-2.7,-0.2,-0.7,-1.2,-1.6,-2,-2.3,-2.6,-2.8,-3.1,-0.7,-1.2,-1.7,-2.1,-2.4,-2.7,-3,-3.2,-3.4,-1.3,-1.8,-2.2,-2.5,-2.9,-3.2,-3.4,-3.6,-3.8,-1.8,-2.3,-2.7,-3,-3.3,-3.6,-3.8,-4,-4.1,-2.4,-2.8,-3.2,-3.5,-3.7,-4,-4.2,-4.3,-4.4]
  }
};

const design = {
  bury: 1.2,
  front: 0,
  tone: { wall: 'b4a78c', wall2: 'a89b80', roof: '70757a', trim: 'd2c8b0', base: '9b907a', glass: '3a444a', door: '3f3a33' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'slate', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-8.32,18.29],[-1.76,20.64],[13.69,-21.2],[7.13,-23.55]] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 3, h: 0.56, sillAt: 0.27, lights: [4,2] },
      faces: {
        "0": { style: 'gothic', n: 1, w: 2.7, h: 0.5, sillAt: 0.4302325581395349, lights: [5,2] },
        "2": { style: 'gothic', n: 1, w: 3.2, h: 0.52, sillAt: 0.34, lights: [4,2] }
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: -69.7, verge: 'coped', gables: [0,2] }
    },
    {
      of: { ring: [[-1.79,20.59],[5.37,23.15],[20.81,-18.68],[13.65,-21.24]] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 3, h: 0.56, sillAt: 0.27, lights: [4,2] },
      faces: {
        "0": { style: 'gothic', n: 1, w: 3.1, h: 0.5348837209302325, sillAt: 0.5058139534883721, lights: [4,2] },
        "2": { style: 'gothic', n: 1, w: 0.1, h: 0.52, sillAt: 0.34, lights: [4,2] }
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: -69.7, verge: 'coped', gables: [0,2] }
    },
    {
      of: { ring: [[5.31,23.16],[11.31,25.3],[26.76,-16.54],[20.76,-18.68]] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 3, h: 0.56, sillAt: 0.27, lights: [4,2] },
      faces: {
        "0": { style: 'gothic', n: 1, w: 3.7, h: 0.6395348837209303, sillAt: 0.4302325581395349, lights: [5,2] },
        "2": { style: 'gothic', n: 1, w: 3.2, h: 0.52, sillAt: 0.34, lights: [4,2] }
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: -69.7, verge: 'coped', gables: [0,2] }
    },
    {
      of: { ring: [[13.2,-20.9],[20.8,-18.1],[21.2,-20.3],[13.9,-23]] },
      h: 7.4,
      floors: 1,
      face: { style: 'gothic', n: 1, w: 4, h: 0.56, sillAt: 0.3, lights: [5,2] },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.7, out: 0.16 },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-7.67,-7.07],[0.9,-4.01],[3.6,-11.32],[-4.97,-14.38]] },
      h: 19.4,
      floors: [5.4,4.6,4.4,5],
      face: {
        style: 'lancet',
        bay: 6,
        w: 0.8,
        h: 0.4,
        rows: { "0": { none: true }, "3": { style: 'gothic', n: 2, w: 1.5, h: 0.62, sillAt: 0.18, lights: [2,2] } }
      },
      base: { h: 0.9, out: 0.22 },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.7, h: 0.8 }, color: '8b8f90' }
    },
    {
      of: { ring: [[13.2,19.6],[16.6,20.9],[18.1,16.9],[14.4,15.4]] },
      h: 8.2,
      floors: [4.4,3.8],
      face: { style: 'tudor', n: 1, w: 1.5, h: 0.42, lights: [2,2] },
      faces: { "1": { style: 'tudor', n: 1, w: 1.5, h: 0.42, lights: [2,2], rows: { "0": { none: true } } } },
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.5, h: 0.6 }, color: '8b8f90' }
    },
    {
      of: { circle: [-1.87,20.86,1,8,2.2] },
      h: 10.9,
      floors: 3,
      face: { style: 'slits', bay: 9, w: 0.18 },
      base: { h: 0.7, out: 0.14 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.42, gap: 0.3, h: 0.5 } }
    },
    {
      of: { circle: [5.25,23.41,1,8,2.2] },
      h: 10.9,
      floors: 3,
      face: { style: 'slits', bay: 9, w: 0.18 },
      base: { h: 0.7, out: 0.14 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.42, gap: 0.3, h: 0.5 } }
    },
    {
      of: { rect: [5.9,26.4,2.4,2.2,45] },
      h: 1.5,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 32, over: 0.15, slot: 'wall', color: 'a89b80' }
    },
    { of: 'plan', h: 1, hidden: true }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.75, h: 3, head: 'pointed', surround: 'arch', steps: 1 },
    { t: 'relief', mass: 1, edge: 0, w: 3.3, y: 3.75, h: 0.24, d: 0.18 },
    { t: 'door', mass: 5, edge: 1, w: 1.7, h: 2.9, head: 'pointed', surround: 'arch' },
    { t: 'finial', at: [-5.04,11.07,19.46], h: 1.1, kind: 'cross', color: 'cfc6b0' },
    { t: 'finial', at: [10.41,11.07,-22.38], h: 1.1, kind: 'cross', color: 'cfc6b0' },
    { t: 'finial', at: [1.78,11.28,21.9], h: 1.1, kind: 'cross', color: 'cfc6b0' },
    { t: 'finial', at: [8.32,10.87,24.24], h: 1.1, kind: 'cross', color: 'cfc6b0' },
    { t: 'finial', at: [23.77,10.87,-17.6], h: 1.1, kind: 'cross', color: 'cfc6b0' },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.4, w: 0.7, d: 0.7, h: 7.2 },
    { t: 'buttresses', mass: 0, edges: [3], bay: 5.4, w: 0.7, d: 0.7, h: 7.2 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
