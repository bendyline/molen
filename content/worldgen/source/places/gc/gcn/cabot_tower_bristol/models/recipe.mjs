// Cabot Tower: Victorian memorial tower of pink-red sandstone with cream Bath stone dressings on Brandon Hill: stepped corner buttresses, two viewing balconies, tall pointed openings and a crown of pinnacles round a short spire with a winged figure.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cabot_tower_bristol',
  title: 'Cabot Tower',
  anchor: [-2.6068188,51.4540292],
  heading: -38.66,
  description: 'Victorian memorial tower of pink-red sandstone with cream Bath stone dressings on Brandon Hill: stepped corner buttresses, two viewing balconies, tall pointed openings and a crown of pinnacles round a short spire with a winged figure.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-2.97,2.95],[3,2.95],[3.03,-2.74],[-2.81,-2.89]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a5685a', trim: 'd8c8a4', roof: 'b7a888', base: '8a5a4e', glass: '2b2e35', door: '4a2f24' },
  mat: { wall: 'stone_sandstone', trim: 'stone_limestone', roof: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,8.4,8.4,0] },
      h: 1.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      h: 17.5,
      floors: [5,4,4,4.5],
      face: { style: 'gothic', bay: 9, n: 1, w: 0.75, h: 0.34, surround: 'hood', trim: 'd8c8a4' },
      base: { h: 2 },
      quoins: 'd8c8a4',
      courses: [1,3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [0,0,4.9,4.9,0] },
      y: 17.5,
      h: 6.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5,
        n: 1,
        w: 2.1,
        h: 0.82,
        head: 'pointed',
        surround: 'hood',
        glass: '24262c',
        trim: 'd8c8a4'
      },
      base: false,
      quoins: 'd8c8a4',
      cornice: 'corbel',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [0,0,2,8,22.5] },
      y: 23.7,
      h: 2.6,
      floors: 1,
      face: { style: 'gothic', bay: 1.5, n: 1, w: 0.7, h: 0.7 },
      base: false,
      color: 'd8c8a4',
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.6, color: 'b7a888', ribs: 'e0d4b4', finial: false }
    }
  ],
  parts: [
    { t: 'box', at: [-3.05,0,-3.05], size: [1.5,7,1.5], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,7,-3.05], size: [1.2,6,1.2], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,13,-3.05], size: [0.95,5.6,0.95], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,18.6,-3.05], size: [0.62,2.2,0.62], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [-3.05,20.8,-3.05], h: 1.4, kind: 'spire', color: 'd8c8a4' },
    { t: 'box', at: [-2.3,23.7,-2.3], size: [0.55,2.4,0.55], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [-2.3,26.1,-2.3], h: 1.5, kind: 'spire', color: 'd8c8a4' },
    { t: 'rods', color: 'd8c8a4', lines: [[[-2.3,25.6,-2.3],[-0.85,28.2,-0.85],0.14]] },
    { t: 'box', at: [3.05,0,-3.05], size: [1.5,7,1.5], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,7,-3.05], size: [1.2,6,1.2], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,13,-3.05], size: [0.95,5.6,0.95], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,18.6,-3.05], size: [0.62,2.2,0.62], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [3.05,20.8,-3.05], h: 1.4, kind: 'spire', color: 'd8c8a4' },
    { t: 'box', at: [2.3,23.7,-2.3], size: [0.55,2.4,0.55], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [2.3,26.1,-2.3], h: 1.5, kind: 'spire', color: 'd8c8a4' },
    { t: 'rods', color: 'd8c8a4', lines: [[[2.3,25.6,-2.3],[0.85,28.2,-0.85],0.14]] },
    { t: 'box', at: [3.05,0,3.05], size: [1.5,7,1.5], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,7,3.05], size: [1.2,6,1.2], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,13,3.05], size: [0.95,5.6,0.95], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [3.05,18.6,3.05], size: [0.62,2.2,0.62], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [3.05,20.8,3.05], h: 1.4, kind: 'spire', color: 'd8c8a4' },
    { t: 'box', at: [2.3,23.7,2.3], size: [0.55,2.4,0.55], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [2.3,26.1,2.3], h: 1.5, kind: 'spire', color: 'd8c8a4' },
    { t: 'rods', color: 'd8c8a4', lines: [[[2.3,25.6,2.3],[0.85,28.2,0.85],0.14]] },
    { t: 'box', at: [-3.05,0,3.05], size: [1.5,7,1.5], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,7,3.05], size: [1.2,6,1.2], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,13,3.05], size: [0.95,5.6,0.95], slot: 'wall', color: 'a5685a' },
    { t: 'box', at: [-3.05,18.6,3.05], size: [0.62,2.2,0.62], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [-3.05,20.8,3.05], h: 1.4, kind: 'spire', color: 'd8c8a4' },
    { t: 'box', at: [-2.3,23.7,2.3], size: [0.55,2.4,0.55], slot: 'trim', color: 'd8c8a4' },
    { t: 'finial', at: [-2.3,26.1,2.3], h: 1.5, kind: 'spire', color: 'd8c8a4' },
    { t: 'rods', color: 'd8c8a4', lines: [[[-2.3,25.6,2.3],[-0.85,28.2,0.85],0.14]] },
    { t: 'balcony', mass: 1, edges: 'all', w: 3.6, depth: 1.1, y: 14.2 },
    { t: 'balcony', mass: 2, edges: 'all', w: 3.4, depth: 0.9, y: 0.1 },
    { t: 'door', mass: 1, edge: 0, w: 1.5, h: 3.2, head: 'pointed', y: 1.4 },
    { t: 'finial', at: [0,30.6,0], h: 1.6, kind: 'ball' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9a441',
      near: 2,
      faces: [
        [[0,31.6,0],[-0.9,32.6,0],[-0.15,31.9,0]],
        [[0,31.6,0],[0.15,31.9,0],[0.9,32.6,0]],
        [[0,31.4,0],[-0.15,31.9,0],[0,32.4,0]],
        [[0,31.4,0],[0,32.4,0],[0.15,31.9,0]]
      ]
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
