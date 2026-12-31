// Ballintubber Abbey: Abbey church founded in 1216 and still in use: a grey limestone church with a cross plan and steep slate roofs, with the ruined walls of its cloister to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballintubber_abbey',
  title: 'Ballintubber Abbey',
  anchor: [-9.282935,53.7565595],
  heading: -0.249689,
  description: 'Abbey church founded in 1216 and still in use: a grey limestone church with a cross plan and steep slate roofs, with the ruined walls of its cloister to the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.4,
    z: -34.4,
    step: 6,
    nx: 10,
    h: [0.7,1,1.2,1.5,1.7,2,2.2,2.3,2.5,2.8,0.4,0.7,0.9,1.2,1.4,1.7,1.9,2,2.3,2.5,0.1,0.4,0.6,0.9,1.1,1.4,1.6,1.8,2,2.2,-0.2,0,0.3,0.6,0.8,1.1,1.3,1.5,1.8,1.9,-0.5,-0.3,0,0.2,0.5,0.7,1,1.3,1.5,1.7,-0.8,-0.6,-0.3,-0.1,0.2,0.4,0.7,0.9,1.2,1.4,-1.1,-0.9,-0.7,-0.4,-0.1,0.1,0.4,0.6,0.9,1.1,-1.5,-1.2,-1,-0.7,-0.5,-0.2,0.1,0.3,0.6,0.8,-1.8,-1.5,-1.3,-1,-0.8,-0.5,-0.3,0,0.2,0.5,-2.1,-1.9,-1.6,-1.3,-1.1,-0.9,-0.7,-0.4,-0.1,0.2,-2.4,-2.2,-1.9,-1.7,-1.4,-1.3,-1,-0.8,-0.5,-0.2,-2.7,-2.5,-2.2,-2,-1.8,-1.6,-1.4,-1.1,-0.9,-0.6]
  }
};

const design = {
  front: 11,
  tone: { wall: 'a9a294', wall2: '9c9688', roof: '5a6066', trim: 'b9b2a3', base: '8f8a7d', glass: '39434a', door: '5a4433' },
  mat: { wall: 'stone_limestone', wall2: 'stone_drywall', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-20.3,-12.5],[2.4,-12.5],[2.4,-5.1],[14.2,-5.1],[14.3,-12.6],[21,-12.6],[20.9,-23],[14.4,-23],[14.3,-30.3],[2.5,-30.3],[2.4,-23.4],[-20.4,-23.4]]
      },
      h: 7,
      floors: 1,
      face: { style: 'lancet', bay: 6.4, w: 1, h: 0.44, sillAt: 0.42 },
      faces: { "2": 'blank', "5": 'blank', "8": 'blank', "11": 'blank' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 49, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [17.6,-8.9,6.7,7.4,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 0.7, h: 0.4 },
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [7.4,1.4,9.4,13,0] },
      h: 4.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'lancet', bay: 4, w: 0.7, h: 0.36, sillAt: 0.45 },
      base: false,
      roof: { type: 'gable', dir: 90, pitch: 42, over: 0.1, verge: 'coped' }
    },
    { of: { rect: [-8.6,4.2,15.6,23,0] }, h: 3, hidden: true }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 11, y: 5, w: 3.4, h: 5.2, head: 'pointed', lights: [3,4], trim: 'b9b2a3' },
    { t: 'door', mass: 0, edge: 11, w: 1.7, h: 3, head: 'pointed', surround: 'arch' },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      x: 2.9000000000000004,
      y: 3,
      w: 0.95,
      h: 3.7,
      head: 'round',
      lights: [1,5],
      trim: 'b9b2a3'
    },
    { t: 'window', mass: 0, edge: 5, x: 5.2, y: 3, w: 0.95, h: 3.7, head: 'round', lights: [1,5], trim: 'b9b2a3' },
    { t: 'window', mass: 0, edge: 5, x: 7.5, y: 3, w: 0.95, h: 3.7, head: 'round', lights: [1,5], trim: 'b9b2a3' },
    { t: 'window', mass: 0, edge: 5, y: 8, w: 0.85, h: 2.3, head: 'round', lights: [1,3], trim: 'b9b2a3' },
    { t: 'window', mass: 0, edge: 8, y: 4, w: 1.9, h: 4.6, head: 'pointed', lights: [2,4], trim: 'b9b2a3' },
    { t: 'window', mass: 0, edge: 2, y: 6.2, w: 1.4, h: 3.4, head: 'pointed', lights: [2,3], trim: 'b9b2a3' },
    { t: 'finial', at: [-20.2,13.4,-17.95], h: 1.3, kind: 'cross', color: 'b9b2a3' },
    { t: 'finial', at: [20.8,13,-17.8], h: 1.3, kind: 'cross', color: 'b9b2a3' },
    { t: 'wall', path: [[-20.6,-12.2],[-20.9,20.4],[2.8,20.4]], thick: 0.9, h: [3.6,2.6,3], ragged: 0.4, slot: 'wall2' },
    {
      t: 'wall',
      path: [[2.9,7.9],[3.1,26.1],[12.2,26.1],[12.2,20.2],[16.9,20],[16.6,8.1],[12,8.1]],
      thick: 0.85,
      h: [4,4.6,5.2,4.4,5,4.2,4],
      ragged: 0.4,
      slot: 'wall2'
    },
    { t: 'wall', path: [[2.9,-5],[2.8,7.9]], thick: 0.8, h: [4,3.4], ragged: 0.25, slot: 'wall2' },
    {
      t: 'arcade',
      near: 1,
      mass: 3,
      edges: [1,2],
      depth: 0,
      thick: 0.45,
      h: 2.5,
      bay: 1.7,
      w: 1.15,
      open: 2,
      head: 'pointed',
      roof: 0,
      slot: 'wall2',
      color: '9c9688'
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
