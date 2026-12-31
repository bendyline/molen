// St Saviour's Church, Dartmouth: St Saviour's Church in Dartmouth: a low, broad town church of rough stone with slate roofs over nave, aisles and transepts, and a square battlemented west tower with pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_saviour_s_church_dartmouth',
  title: 'St Saviour\'s Church, Dartmouth',
  anchor: [-3.57896063,50.35112323],
  heading: 85.23635831,
  description: 'St Saviour\'s Church in Dartmouth: a low, broad town church of rough stone with slate roofs over nave, aisles and transepts, and a square battlemented west tower with pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.7,
    z: -23.7,
    step: 6,
    nx: 7,
    h: [-2.4,-2.3,-2.1,-2.1,-2.1,-2.1,-2.1,-2,-1.8,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.3,-1,-0.9,-0.8,-0.8,-0.8,-1.2,-0.9,-0.6,-0.4,-0.3,-0.2,-0.1,-0.9,-0.6,-0.2,0.1,0.3,0.5,0.6,-0.8,-0.3,0.1,0.5,0.9,1.2,1.4,-0.6,-0.1,0.5,0.9,1.4,1.9,2.3,-0.6,0.1,0.7,1.3,1.9,2.5,3.1,-0.6,0.2,1,1.7,2.4,3.2,3.9]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a8b7c', trim: 'b9ab97', roof: '555a60', base: '837666', glass: '343c44', door: '4a3422' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.3,-5,8.6,29,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 3, h: 0.66, sillAt: 0.22, frame: 'b9ab97', trim: 'b9ab97' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2, gableColor: '9a8b7c', verge: 'coped' }
    },
    {
      of: { rect: [-6.8,-1,4.6,21,0] },
      y: 0.02,
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.2, h: 0.62, sillAt: 0.22, frame: 'b9ab97', trim: 'b9ab97' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.2, gableColor: '9a8b7c' }
    },
    {
      of: { rect: [6.4,-1,5,21,0] },
      y: 0.02,
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.2, h: 0.62, sillAt: 0.22, frame: 'b9ab97', trim: 'b9ab97' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.2, gableColor: '9a8b7c' }
    },
    {
      of: { rect: [0,-5.2,25,6.4,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.6, h: 0.62, sillAt: 0.22, frame: 'b9ab97', trim: 'b9ab97' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2, gableColor: '9a8b7c', verge: 'coped' }
    },
    {
      of: { rect: [10.2,12.4,3,4.4,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: '9a8b7c' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.3,14.4],
      w: 8.6,
      h: 21,
      stages: [1.2,1,1],
      belfry: { n: 2, w: 1.1, h: 0.6, head: 'pointed' },
      buttress: true,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    { t: 'door', mass: 4, edge: 1, w: 1.7, h: 2.9, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, y: 2.4, w: 4.4, h: 6, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, y: 1.4, w: 2.4, h: 3.8, head: 'pointed' },
    { t: 'window', mass: 2, edge: 2, y: 1.4, w: 2.4, h: 3.8, head: 'pointed' }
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
