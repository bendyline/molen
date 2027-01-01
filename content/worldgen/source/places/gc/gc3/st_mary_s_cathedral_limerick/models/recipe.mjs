// St Mary's Cathedral, Limerick: St Mary's Cathedral, Limerick: a low spreading gray limestone church with battlements along every wall, a gabled transept with tall lancets and a square west tower with four stepped corner turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_cathedral_limerick',
  title: 'St Mary\'s Cathedral, Limerick',
  anchor: [-8.62347328,52.66830626],
  heading: 53.67317405,
  description: 'St Mary\'s Cathedral, Limerick: a low spreading gray limestone church with battlements along every wall, a gabled transept with tall lancets and a square west tower with four stepped corner turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.9,
    z: -28.4,
    step: 6,
    nx: 9,
    h: [0.2,0.2,0.3,0.3,0.2,0.2,0.1,-0.1,-0.3,0.2,0.2,0.3,0.4,0.3,0.2,0.1,0,-0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0,-0.2,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0,-0.2,0,0,0.1,0.1,0.1,0.1,0,0,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,-0.1,-0.2,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.6,-0.8,-0.8,-0.7,-0.6,-0.6,-0.6,-0.7,-0.8,-0.9,-1.1,-1.1,-1,-0.9,-0.9,-0.9,-1,-1,-1.1,-1.4,-1.4,-1.3,-1.2,-1.2,-1.2,-1.2,-1.2,-1.3]
  }
};

const design = {
  front: 1,
  tone: { wall: '908c82', trim: 'aca89c', roof: '555c64', base: '7e7a70', glass: '303844', door: '452c20' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-15.9,23.8],[16.8,23.6],[16.5,1],[-16.3,-1.6]] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 5.4, w: 1.6, h: 0.6, sillAt: 0.22, lights: [2,3], frame: 'aca89c' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [0.6,0,12,33,0] },
      h: 12.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.1, h: 0.22, sillAt: 0.7, lights: [2,3], frame: 'aca89c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.4, gableColor: '908c82', verge: 'coped' }
    },
    {
      of: { rect: [10.7,-7.8,11.6,16,0] },
      h: 10.5,
      floors: 1,
      faces: { "1": 'blank' },
      face: { style: 'lancet', bay: 5.4, w: 1.6, h: 0.6, sillAt: 0.22, lights: [2,3], frame: 'aca89c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: '908c82', verge: 'stepped' }
    },
    {
      of: { rect: [-9,-7.4,8,11.4,0] },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 5.4, w: 1.6, h: 0.6, sillAt: 0.22, lights: [2,3], frame: 'aca89c' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [1.5,-20.4,11.4,7.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 5.4, w: 2.6, h: 0.7, sillAt: 0.22, lights: [2,3], frame: 'aca89c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.4, gableColor: '908c82', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.5,19],
      w: 8.6,
      h: 30,
      stages: [1.8,1,0.9],
      shrink: 0.99,
      belfry: { n: 2, w: 1, h: 0.6, head: 'pointed' },
      top: 'crenel',
      crenel: true,
      quoins: false
    },
    { t: 'tower', at: [-3.85,15.65], w: 2.3, y: 29, h: 7.4, belfry: false, top: 'crenel', crenel: true, quoins: false },
    { t: 'tower', at: [2.85,15.65], w: 2.3, y: 29, h: 7.4, belfry: false, top: 'crenel', crenel: true, quoins: false },
    { t: 'tower', at: [-3.85,22.35], w: 2.3, y: 29, h: 7.4, belfry: false, top: 'crenel', crenel: true, quoins: false },
    { t: 'tower', at: [2.85,22.35], w: 2.3, y: 29, h: 7.4, belfry: false, top: 'crenel', crenel: true, quoins: false },
    { t: 'window', mass: 2, edge: 1, x: 5, y: 4, w: 0.95, h: 6, head: 'pointed', frame: 'aca89c', lights: [1,4] },
    { t: 'window', mass: 2, edge: 1, x: 6.5, y: 4, w: 0.95, h: 7.2, head: 'pointed', frame: 'aca89c', lights: [1,4] },
    { t: 'window', mass: 2, edge: 1, x: 8, y: 4, w: 0.95, h: 8.4, head: 'pointed', frame: 'aca89c', lights: [1,4] },
    { t: 'window', mass: 2, edge: 1, x: 9.5, y: 4, w: 0.95, h: 7.2, head: 'pointed', frame: 'aca89c', lights: [1,4] },
    { t: 'window', mass: 2, edge: 1, x: 11, y: 4, w: 0.95, h: 6, head: 'pointed', frame: 'aca89c', lights: [1,4] },
    { t: 'door', mass: 0, edge: 0, x: 16.4, w: 2.4, h: 4, head: 'round' },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 0.9, d: 0.8, h: 7.5 }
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
