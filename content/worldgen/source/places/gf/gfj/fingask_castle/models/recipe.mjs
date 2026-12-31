// Fingask Castle: Harled tower house with steep slate roofs and crow steps, a tall octagonal tower under a bell shaped dome and two round battlemented towers, with clipped yews before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fingask_castle',
  title: 'Fingask Castle',
  anchor: [-3.2536484,56.4330631],
  heading: 51,
  description: 'Harled tower house with steep slate roofs and crow steps, a tall octagonal tower under a bell shaped dome and two round battlemented towers, with clipped yews before it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.8,
    z: -21,
    step: 6,
    nx: 10,
    h: [-0.6,-1.2,-1.8,-2.4,-3.1,-3.7,-4.3,-5,-5.6,-6.3,0.1,-0.5,-1,-1.6,-2.2,-2.8,-3.4,-4,-4.6,-5.3,0.7,0.2,-0.2,-0.8,-1.3,-1.8,-2.4,-3,-3.6,-4.2,1.3,0.9,0.5,0.1,-0.4,-0.9,-1.3,-1.9,-2.5,-3.1,2,1.6,1.2,0.8,0.5,0,-0.4,-0.9,-1.5,-2,2.8,2.3,1.9,1.5,1.2,0.8,0.5,0,-0.4,-0.9,3.4,3,2.6,2.2,1.9,1.7,1.4,1.1,0.6,0.1,4.1,3.7,3.3,3,2.7,2.5,2.2,1.9,1.7,1.2,4.8,4.3,4,3.7,3.4,3.2,3,2.7,2.5,2.2]
  }
};

const design = {
  front: 2,
  tone: { wall: 'c9bda2', trim: 'ddd4bc', base: '978a72', roof: '565c66', glass: '333c46', door: '4a3424', metal: '6a727a' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { ring: [[8,-6],[-19,-6],[-19,2.6],[8,2.6]] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', gableColor: 'c9bda2' }
    },
    {
      of: { ring: [[15.5,-16.8],[6.2,-16.8],[6.2,1.8],[15.5,1.8]] },
      h: 9.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', gableColor: 'c9bda2', dir: 90 }
    },
    {
      of: { ring: [[8,2.6],[-8.8,2.6],[-8.8,12.8],[8,12.8]] },
      h: 8.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', gableColor: 'c9bda2' }
    },
    {
      of: { ring: [[7.8,12.8],[-0.2,12.8],[-0.2,17.4],[7.8,17.4]] },
      h: 7,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', gableColor: 'c9bda2', dir: 90 }
    },
    {
      of: { ring: [[-8.8,8.7],[-20.5,8.7],[-20.5,13.4],[-8.8,13.4]] },
      h: 6.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', gableColor: 'c9bda2' }
    },
    {
      of: { circle: [-13.4,13,4.4,8,22.5] },
      h: 14,
      floors: [4,3.5,3.5,3],
      y: 0.02,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, surround: 'flat' },
      cornice: 'classical',
      roof: { type: 'bell', rise: 5.6, color: '767e86', finial: 'spire', ribs: '8a929a' }
    },
    {
      of: { circle: [12.5,3.2,3.9,20] },
      h: 15,
      floors: 4,
      y: 0.02,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.45 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { circle: [18,-4.5,3.6,20] },
      h: 13.2,
      floors: 4,
      y: 0.02,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.45 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 1, w: 1.4, h: 2.6, head: 'pointed' },
    {
      t: 'chimneys',
      at: [[-18,-1.7,16,1.8,0.9],[-4,-1.7,16.4,1.8,0.9],[6.8,-1.7,16,1,1.6],[11,-15.8,16.6,1.8,0.9],[0,8,15.6,1,1.6]]
    },
    { t: 'turned', at: [-6,19], slot: 'trim', color: '2f4a30', near: 1, layers: [[0,1],[1.2,0.9],[3.6,0.05]] },
    {
      t: 'turned',
      at: [-1,21.5],
      slot: 'trim',
      color: '2f4a30',
      near: 1,
      layers: [[0,0.5],[0.6,1.2],[1.6,0.5],[2.2,0.9],[3.2,0.05]]
    },
    { t: 'turned', at: [9,13], slot: 'trim', color: '2f4a30', near: 1, layers: [[0,1],[1.2,0.9],[3.6,0.05]] },
    {
      t: 'turned',
      at: [17,6],
      slot: 'trim',
      color: '2f4a30',
      near: 1,
      layers: [[0,0.5],[0.6,1.2],[1.6,0.5],[2.2,0.9],[3.2,0.05]]
    },
    { t: 'turned', at: [-17,20], slot: 'trim', color: '2f4a30', near: 1, layers: [[0,1],[1.2,0.9],[3.6,0.05]] }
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
