// Balvaird Castle: Balvaird Castle in the Ochil Hills: a tall L-plan tower house of brown and reddish rubble with small windows, a corbelled parapet, a cap-house and square chimney stacks, beside broken courtyard walls with a round-holed gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balvaird_castle',
  title: 'Balvaird Castle',
  anchor: [-3.3427029,56.288909],
  heading: 7,
  description: 'Balvaird Castle in the Ochil Hills: a tall L-plan tower house of brown and reddish rubble with small windows, a corbelled parapet, a cap-house and square chimney stacks, beside broken courtyard walls with a round-holed gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.4,
    z: -16.5,
    step: 6,
    nx: 7,
    h: [0.1,0.2,0.4,0.5,0.7,0.8,1,-0.1,0,0.2,0.3,0.5,0.6,0.7,-0.3,-0.2,0,0.1,0.3,0.4,0.5,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.2,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0.1,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.3]
  }
};

const design = {
  tone: { wall: '8d6f5e', trim: 'a08674', roof: '5f5a58', base: '75604f', glass: '2b3238', door: '33261e' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-7.6,-6,10.6,10.6,2] },
      h: 15,
      floors: 4,
      face: { bay: 4.2, w: 0.75, h: 0.3, lights: [1,2], head: 'flat', surround: 'flat', trim: 'a08674', frame: '6a564a' },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-0.2,-7.6,4.4,7.6,2] },
      h: 16.2,
      floors: 4,
      face: { bay: 4.2, w: 0.75, h: 0.3, lights: [1,2], head: 'flat', surround: 'flat', trim: 'a08674', frame: '6a564a' },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.9 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.2, head: 'round' },
    { t: 'box', at: [-0.2,17,-8.4], size: [3.6,2,3.6], color: '8d6f5e', deg: 0 },
    { t: 'prism', of: { rect: [-0.2,-8.4,3.9,3.9,0] }, y: 19, h: 1.2, inset: 1.5, color: '5f5a58', slot: 'roof' },
    { t: 'chimneys', at: [[-11.6,-6,20.4,2,1.3],[-4.2,-10,19.4,1.5,1.2]], color: '866a58', pots: false },
    {
      t: 'tower',
      at: [-12.9,-11.3],
      r: 1,
      n: 8,
      y: 0.02,
      h: 17,
      stages: [1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      buttress: false
    },
    {
      t: 'tower',
      at: [-2.3,-11.2],
      r: 1,
      n: 8,
      y: 0.02,
      h: 17,
      stages: [1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      buttress: false
    },
    {
      t: 'tower',
      at: [-13.2,-0.7],
      r: 1,
      n: 8,
      y: 0.02,
      h: 17,
      stages: [1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      buttress: false
    },
    {
      t: 'tower',
      at: [2,-3.9],
      r: 1,
      n: 8,
      y: 0.02,
      h: 17,
      stages: [1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      buttress: false
    },
    { t: 'wall', path: [[-12.6,-0.6],[-12.4,9]], h: [6,4], thick: 1.3, ragged: 0.2, step: 0.9 },
    {
      t: 'wall',
      path: [[-12.4,9.4],[-8.6,9.6],[-4.6,9.2]],
      h: [5,10,4.4],
      thick: 1.3,
      ragged: 0.08,
      step: 0.7,
      holes: [{"edge":0,"at":2.8,"n":1,"sill":3.8,"w":2,"h":2.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-4.6,9.2],[1.4,3.8],[3.6,-1.4],[12.4,-7.6]],
      h: [4.6,3,4.2,2.4],
      thick: 1.2,
      ragged: 0.28,
      step: 1,
      holes: [{"edge":0,"n":1,"sill":0,"w":1.6,"h":2.4,"head":"round"}]
    },
    { t: 'wall', path: [[12.4,-7.6],[4.4,-8]], h: [2.6,3], thick: 1.2, ragged: 0.3 }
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
