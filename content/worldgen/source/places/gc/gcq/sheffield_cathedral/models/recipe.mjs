// Sheffield Cathedral: Sheffield Cathedral: a dark gritstone church with battlemented aisles, a central tower with a tall stone spire behind a gabled transept, and at the west end a paler crenellated block with slit windows from the 1960s extension.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sheffield_cathedral',
  title: 'Sheffield Cathedral',
  anchor: [-1.46938339,53.38321725],
  heading: 177.79740184,
  description: 'Sheffield Cathedral: a dark gritstone church with battlemented aisles, a central tower with a tall stone spire behind a gabled transept, and at the west end a paler crenellated block with slit windows from the 1960s extension.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.3,
    z: -40.8,
    step: 6,
    nx: 13,
    h: [0,0.2,0.4,0.6,0.7,0.9,1.1,1.2,1.4,1.6,1.7,1.9,2,0,0.2,0.4,0.6,0.7,0.8,1,1.2,1.3,1.5,1.6,1.8,2,0,0.2,0.4,0.5,0.7,0.8,0.9,1,1.1,1.3,1.5,1.6,1.8,0,0.2,0.3,0.5,0.7,0.7,0.7,0.8,0.9,1.1,1.2,1.4,1.6,-0.1,0.1,0.3,0.4,0.5,0.6,0.6,0.6,0.7,0.8,1,1.1,1.3,-0.1,0,0.2,0.3,0.4,0.4,0.4,0.4,0.4,0.5,0.6,0.8,1,-0.2,0,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.5,0.7,-0.3,-0.2,0,0.1,0.1,0,-0.1,-0.1,-0.1,0,0,0.2,0.4,-0.6,-0.4,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.3,-0.2,0,-0.8,-0.6,-0.5,-0.4,-0.4,-0.5,-0.6,-0.6,-0.7,-0.7,-0.6,-0.5,-0.4,-1,-0.9,-0.8,-0.8,-0.8,-0.8,-0.9,-1,-1,-1.1,-1.1,-1,-0.9,-1.3,-1.2,-1.1,-1.1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.4,-1.5,-1.5,-1.4,-1.7,-1.6,-1.4,-1.4,-1.4,-1.5,-1.6,-1.7,-1.8,-1.8,-1.9,-1.9,-1.8,-2.1,-2,-1.9,-1.8,-1.8,-1.9,-1.9,-2.1,-2.2,-2.2,-2.3,-2.3,-2.2,-2.5,-2.5,-2.4,-2.3,-2.3,-2.3,-2.4,-2.5,-2.6,-2.6,-2.7,-2.7,-2.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '827563', trim: 'a89a7e', roof: '585c60', base: '6c6254', glass: '2e3642', door: '3c3026' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-8,-5,41.5,10.4,0] },
      h: 14.5,
      floors: [8,6],
      face: { style: 'gothic', bay: 5, w: 1.9, h: 0.6, sillAt: 0.2, frame: 'a89a7e', lights: [3,4], rows: { "0": 'blank' } },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, gableColor: '827563', verge: 'coped' }
    },
    {
      of: { rect: [-8,-16.2,41.5,12,0] },
      h: 9.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [-21.6,2.5,15,9,0] },
      h: 9.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [-21.6,23.4,14.6,22,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [6.7,26,10.4,20.5,0] },
      h: 8.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [-6.4,16.5,16,19,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [8,3.5,8,28,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 }, coping: 'a89a7e' }
    },
    {
      of: { rect: [-6.7,-18,9.6,18.2,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.6, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4], rows: {  } },
      faces: { "2": 'blank' },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, gableColor: '827563', verge: 'coped' }
    },
    {
      of: { rect: [21.5,-12.5,15.4,19,0] },
      h: 17,
      floors: 1,
      color: 'a08f72',
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.55 },
      cornice: 'band',
      corniceColor: 'a89a7e',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.2, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [20.4,-29.4,6.4,13.6,0] },
      h: 7,
      floors: 1,
      color: 'a08f72',
      face: { style: 'lancet', bay: 3, w: 1.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [21,-3,14,6,0] },
      h: 9,
      floors: 1,
      color: 'a08f72',
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.68, sillAt: 0.2, frame: 'a89a7e', lights: [3,4] },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'window', mass: 7, edge: 2, y: 4.2, w: 6, h: 8, head: 'pointed', lights: [5,4], frame: 'a89a7e' },
    { t: 'front', mass: 8, edge: 2, shape: 'raised', h: 1.6, thick: 0.5 },
    { t: 'buttresses', mass: 8, edges: [2,1], bay: 5, w: 1.4, d: 1, h: 17, pinnacle: 2.6 },
    { t: 'buttresses', mass: 1, edges: [2], bay: 5, w: 0.9, d: 1, h: 9, pinnacle: 1.8 },
    { t: 'dome', at: [21.5,-12.5], y: 17, r: 4.6, n: 8, drum: 2.6, rise: 2.2, shape: 'pyramid', wins: 8, dome: '585c60' },
    {
      t: 'tower',
      at: [-6.7,-5],
      w: 9.6,
      y: 0.02,
      h: 27,
      stages: [2.6,1],
      shrink: 0.96,
      buttress: true,
      pinnacles: 3.4,
      belfry: { n: 1, w: 2.4, h: 0.66, head: 'pointed' },
      clock: { r: 1.1 },
      top: 'none'
    },
    { t: 'tower', at: [-6.7,-5], r: 4.2, n: 8, y: 27, h: 1.4, belfry: false, top: 'spire', topH: 27, topColor: 'a09278' },
    { t: 'finial', at: [-6.7,-5], y: 55, kind: 'vane', h: 1.8, color: 'b09040' },
    { t: 'door', mass: 9, edge: 2, w: 3, h: 4.2, head: 'pointed' },
    { t: 'window', mass: 0, edge: 3, y: 4.5, w: 5, h: 7, head: 'pointed', lights: [5,4], frame: 'a89a7e' }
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
