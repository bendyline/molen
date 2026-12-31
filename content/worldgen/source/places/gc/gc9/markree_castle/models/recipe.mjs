// Markree Castle: Markree Castle: grey limestone Gothic house with battlements everywhere, a tall square tower above the entrance front, three-storey blocks and a lower wing with an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'markree_castle',
  title: 'Markree Castle',
  anchor: [-8.4614291,54.1742467],
  heading: 61,
  description: 'Markree Castle: grey limestone Gothic house with battlements everywhere, a tall square tower above the entrance front, three-storey blocks and a lower wing with an arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.9,
    z: -44.4,
    step: 6,
    nx: 11,
    h: [-0.9,-0.7,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.2,-1,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,-0.2,-0.1,0,0,0,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.1,0.2,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.2,0.3,-1.2,-0.9,-0.7,-0.5,-0.3,-0.1,0,0.2,0.2,0.3,0.3,-1.3,-1,-0.7,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.4,0.4,-1.2,-1,-0.7,-0.4,-0.2,0,0.2,0.3,0.4,0.4,0.5,-1.2,-0.9,-0.6,-0.4,-0.1,0.1,0.2,0.4,0.5,0.5,0.6,-1.1,-0.9,-0.6,-0.3,-0.1,0.2,0.3,0.5,0.6,0.6,0.7,-1.1,-0.8,-0.6,-0.3,0,0.2,0.4,0.6,0.7,0.8,0.8,-1.1,-0.8,-0.5,-0.3,0,0.3,0.5,0.6,0.8,0.9,0.9,-1,-0.7,-0.5,-0.2,0.1,0.3,0.5,0.7,0.8,0.9,1,-1,-0.7,-0.4,-0.2,0.1,0.4,0.6,0.8,0.9,0.9,1,-1,-0.7,-0.4,-0.1,0.1,0.4,0.7,0.8,0.9,1,1.1,-1,-0.6,-0.3,-0.1,0.2,0.4,0.7,0.8,0.9,1.1,1.2]
  }
};

const design = {
  front: 3,
  tone: { wall: '9b978c', trim: 'c2beb0', roof: '5d6066', base: '807c72', glass: '303a44', door: '43352a' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-16.3,17.8,14.6,11.6,0] },
      h: 22.6,
      floors: [5.2,4.8,4.6,4.2,3.8],
      face: { style: 'tudor', bay: 3.4, w: 1.4, h: 0.56, head: 'flat', surround: 'hood', lights: [2,3], trim: 'c9c4b4' },
      base: { h: 0.9 },
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [3.8,26,25,27.6,0] },
      h: 14.2,
      floors: [5,4.8,4.4],
      face: { style: 'tudor', bay: 3.6, w: 1.4, h: 0.56, head: 'flat', surround: 'hood', lights: [2,3], trim: 'c9c4b4' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [3.6,0.4,25,23.6,0] },
      h: 13,
      floors: [4.8,4.4,3.8],
      face: { style: 'tudor', bay: 3.6, w: 1.4, h: 0.56, head: 'flat', surround: 'hood', lights: [2,3], trim: 'c9c4b4' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [9.9,-19.6,12.2,16.6,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.4, h: 0.56, head: 'pointed', surround: 'arch', lights: [2,3], trim: 'c9c4b4' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { ring: [[11.2,-26.6],[23.4,-35],[20.1,-39.7],[3.5,-28.3]] },
      h: 6,
      floors: 1,
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.56, head: 'flat', surround: 'hood', lights: [2,3], trim: 'c9c4b4' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { apse: [16.3,17,5.4,90,10,0.6] },
      h: 14.2,
      floors: [5,4.8,4.4],
      face: { style: 'tudor', bay: 3.6, w: 1.4, h: 0.56, head: 'flat', surround: 'hood', lights: [2,3], trim: 'c9c4b4' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-23.6,12],
      n: 8,
      color: '97938a',
      layers: [[0,1.05],[23.2,1.05],[23.45,1.35],[24.5,1.35],[24.5,0.05]]
    },
    {
      t: 'turned',
      at: [-9,12],
      n: 8,
      color: '97938a',
      layers: [[0,1.05],[23.2,1.05],[23.45,1.35],[24.5,1.35],[24.5,0.05]]
    },
    {
      t: 'turned',
      at: [-23.6,23.6],
      n: 8,
      color: '97938a',
      layers: [[0,1.05],[23.2,1.05],[23.45,1.35],[24.5,1.35],[24.5,0.05]]
    },
    {
      t: 'turned',
      at: [-9,23.6],
      n: 8,
      color: '97938a',
      layers: [[0,1.05],[23.2,1.05],[23.45,1.35],[24.5,1.35],[24.5,0.05]]
    },
    {
      t: 'turned',
      at: [-8.7,39.8],
      n: 8,
      color: '97938a',
      layers: [[0,0.9],[14.8,0.9],[15.05,1.2],[16.1,1.2],[16.1,0.05]]
    },
    {
      t: 'turned',
      at: [16.2,39.8],
      n: 8,
      color: '97938a',
      layers: [[0,0.9],[14.8,0.9],[15.05,1.2],[16.1,1.2],[16.1,0.05]]
    },
    {
      t: 'turned',
      at: [-8.7,12.4],
      n: 8,
      color: '97938a',
      layers: [[0,0.9],[14.8,0.9],[15.05,1.2],[16.1,1.2],[16.1,0.05]]
    },
    {
      t: 'turned',
      at: [-8.8,-11],
      n: 8,
      color: '97938a',
      layers: [[0,0.9],[14.8,0.9],[15.05,1.2],[16.1,1.2],[16.1,0.05]]
    },
    { t: 'turned', at: [16,-11], n: 8, color: '97938a', layers: [[0,0.9],[14.8,0.9],[15.05,1.2],[16.1,1.2],[16.1,0.05]] },
    { t: 'bay', mass: 1, edge: 3, u: 0.3, w: 5, depth: 1.6, floors: 2, h: 8.6, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 0, edge: 3, w: 4.4, depth: 0.9, y: 5.4, h: 9, floors: 2, shape: 'box', roof: 'flat' },
    { t: 'door', mass: 0, edge: 3, w: 3, h: 4.2, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 3, edge: 3, w: 4, h: 4.4, head: 'pointed' },
    { t: 'chimneys', at: [[4,0,16.4,2.2,1],[4,26,17.6,2.2,1],[10,34,17.4,1.8,1],[10,-20,11.4,1.6,0.9]], color: '8f8b82' }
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
