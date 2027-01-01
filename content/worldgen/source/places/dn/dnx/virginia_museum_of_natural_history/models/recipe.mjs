// Virginia Museum of Natural History: The Virginia Museum of Natural History in Martinsville: broad tan stone blocks with flat copings, a large banner beside the framed entrance, a round glazed corner tower and an open colonnade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'virginia_museum_of_natural_history',
  title: 'Virginia Museum of Natural History',
  anchor: [-79.86335676,36.68656374],
  heading: 26.114,
  description: 'The Virginia Museum of Natural History in Martinsville: broad tan stone blocks with flat copings, a large banner beside the framed entrance, a round glazed corner tower and an open colonnade.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41,
    z: -36.3,
    step: 6,
    nx: 16,
    h: [1.3,1.1,1,0.8,0.6,0.5,0.3,0.1,-0.2,-0.6,-1.1,-1.8,-2.4,-3.2,-3.9,-4.6,1.4,1.3,1.1,0.9,0.7,0.5,0.3,0,-0.3,-0.6,-1.1,-1.8,-2.6,-3.3,-4,-4.7,1.5,1.4,1.2,1,0.8,0.5,0.3,0.1,-0.3,-0.7,-1.2,-2,-2.7,-3.5,-4.2,-5,1.7,1.5,1.3,1.1,0.8,0.6,0.3,0,-0.4,-0.9,-1.5,-2.1,-2.9,-3.8,-4.6,-5.5,1.8,1.6,1.4,1.2,0.9,0.6,0.3,-0.1,-0.5,-1.1,-1.7,-2.4,-3.3,-4.2,-5.1,-5.9,1.9,1.7,1.5,1.3,1,0.7,0.3,-0.1,-0.6,-1.1,-1.9,-2.7,-3.6,-4.5,-5.6,-6.6,2,1.9,1.6,1.4,1.1,0.8,0.3,-0.1,-0.6,-1.1,-1.9,-2.9,-3.9,-4.9,-6,-7.2,2.1,2,1.8,1.5,1.3,0.9,0.5,0,-0.5,-1.1,-1.9,-2.9,-4,-5.2,-6.4,-7.8,2.1,2,1.8,1.6,1.4,1,0.6,0.2,-0.3,-1,-1.7,-2.8,-4,-5.3,-6.6,-7.9,2.2,2.1,1.9,1.7,1.4,1.1,0.7,0.3,-0.2,-0.9,-1.7,-2.7,-3.9,-5.1,-6.5,-7.9,2.2,2.1,1.9,1.7,1.5,1.2,0.9,0.5,0.1,-0.7,-1.5,-2.4,-3.7,-4.9,-6.2,-7.8,2.3,2.1,2,1.8,1.5,1.3,1,0.6,0.2,-0.5,-1.4,-2.3,-3.4,-4.7,-5.9,-7.4,2.3,2.2,2,1.8,1.6,1.3,1.1,0.7,0.2,-0.3,-1.2,-2.1,-3.1,-4.3,-5.6,-7,2.3,2.2,2,1.8,1.6,1.4,1.1,0.8,0.3,-0.2,-1,-1.9,-2.9,-4,-5.3,-6.6]
  }
};

const design = {
  front: 2,
  tone: { wall: 'cdb892', trim: 'e4ded0', roof: '8b8884', base: '8d8272', glass: '2e4250', door: '2a3238', metal: 'aab2ba' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { rect: [25.4,21.6,21,21,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.4, h: 0.45 },
      faces: { "1": 'blank' },
      base: { h: 0.7 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: 'e4ded0' }
    },
    {
      of: { ring: [[-20.1,4.6],[8.7,5.6],[15,6.9],[15,32.5],[-20.4,32.6]] },
      h: 9,
      floors: 2,
      y: 0.02,
      face: { style: 'modern', bay: 6, w: 1.4, h: 0.45 },
      base: { h: 0.7 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: 'e4ded0' }
    },
    {
      of: {
        ring: [[-36.7,-0.7],[-36.9,-6.5],[-33,-6],[-33.1,-31.8],[-19.7,-32.2],[-19.7,-29],[22.9,-29.1],[20.8,-4.1],[9.2,-4.3],[8.7,5.5],[-20.1,4.45]]
      },
      h: 7.4,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.4, h: 0.45 },
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, coping: 'e4ded0' }
    },
    {
      of: { circle: [34,12,4.4,16] },
      h: 12,
      floors: 3,
      y: 0.02,
      face: { style: 'curtain', bay: 1.4, w: 1.25, h: 0.85, frame: 'aab2ba' },
      color: 'aab2ba',
      base: false,
      cornice: 'band',
      corniceColor: 'aab2ba',
      roof: { type: 'flat', parapet: 0.6, coping: 'c4cad0' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 1, u: 0.5, w: 8.4, y: 2.2, h: 5, d: 0.14, color: '1e2630' },
    { t: 'relief', mass: 0, edge: 1, u: 0.43, w: 2.6, y: 3.2, h: 2.6, d: 0.18, color: '7c93a8' },
    { t: 'relief', mass: 0, edge: 1, u: 0.58, w: 2.2, y: 3, h: 3.2, d: 0.18, color: 'e8e8e4' },
    { t: 'relief', mass: 0, edge: 1, u: 0.14, w: 5.2, y: 0, h: 5.6, d: 0.18, color: 'c4cad0' },
    { t: 'door', mass: 0, edge: 1, u: 0.14, w: 3.6, h: 4.4, color: '2a3238' },
    { t: 'column', at: [30,5], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [30,1], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [30,-3], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [30,-7], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [26,5], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [26,1], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [26,-3], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    { t: 'column', at: [26,-7], h: 4.6, r: 0.42, order: 'square', color: 'cdb892' },
    {
      t: 'boxes',
      at: [[30,4.6,-1,0.5,0.45,14.6],[26,4.6,-1,0.5,0.45,14.6],[28,5.06,-7,6,0.2,0.3],[28,5.06,-4,6,0.2,0.3],[28,5.06,-1,6,0.2,0.3],[28,5.06,2,6,0.2,0.3],[28,5.06,5,6,0.2,0.3]],
      color: 'aab2ba',
      slot: 'trim'
    },
    { t: 'flag', at: [40,19], h: 9, color: '27408a' },
    { t: 'flag', at: [40,22], h: 9, color: '27408a' },
    { t: 'flag', at: [40,25], h: 9, color: '27408a' }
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
