// Roslin Castle: Red sandstone castle above the Esk: the tall inhabited east range with small windows and steep slate roof, and beside the bridge the ragged standing fragments of the ruined keep and gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'roslin_castle',
  title: 'Roslin Castle',
  anchor: [-3.16002,55.852591],
  heading: 45,
  description: 'Red sandstone castle above the Esk: the tall inhabited east range with small windows and steep slate roof, and beside the bridge the ragged standing fragments of the ruined keep and gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[4.87,10.36],[4.64,-10.97],[-5.92,-10.85],[-5.68,10.47]]}],
  parts: [],
  ground: {
    x: -18.8,
    z: -15.7,
    step: 6,
    nx: 7,
    h: [0.3,0.5,0.7,0.7,0.9,1.2,1.5,-0.2,0.1,0.3,0.5,0.8,1,1.4,-0.9,-0.4,-0.1,0.2,0.6,0.8,1.2,-1.5,-1.1,-0.6,-0.2,0.1,0.5,0.9,-2.3,-1.8,-1.3,-0.8,-0.4,0,0.5,-3.2,-2.7,-2.2,-1.6,-1.1,-0.6,-0.1,-4.1,-3.6,-3.1,-2.5,-2,-1.4,-0.9,-5.2,-4.6,-4.1,-3.5,-3,-2.5,-1.9,-6.3,-5.7,-5.2,-4.6,-4.1,-3.6,-3,-7.5,-6.9,-6.4,-5.8,-5.3,-4.7,-4.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8705c', trim: 'b8907a', roof: '55585e', base: '8a6252', glass: '2b2f34', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: 5,
      face: { style: 'cottage', bay: 4.2, w: 0.9, h: 0.45 },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped', over: 0.2 }
    }
  ],
  parts: [
    { t: 'dormers', edges: [0], n: 3, w: 1.1, h: 1.3, roof: 'gable' },
    { t: 'chimneys', at: [[0,-9.8,20,1.6,0.9],[0,9.4,20,1.6,0.9]], color: 'a8705c' },
    {
      t: 'wall',
      path: [[-7,17],[-3,17],[-3,21],[-7,21]],
      h: [13,16,11,14],
      thick: 1.2,
      ragged: 0.5,
      step: 1.4,
      closed: true
    },
    {
      t: 'wall',
      path: [[4.5,18],[7,18],[7,23],[4.5,23]],
      h: [9,12,7,11],
      thick: 1,
      ragged: 0.55,
      step: 1.4,
      closed: true
    },
    {
      t: 'wall',
      path: [[-7,14],[-14,9],[-14,-8],[-6,-11]],
      h: [8,10,6,4],
      thick: 1.5,
      ragged: 0.35,
      step: 1.4,
      holes: [{"edge":1,"n":4,"w":2.2,"h":2.6,"sill":0.1,"head":"round"}]
    },
    { t: 'wall', path: [[-2,19],[-1.6,34]], h: 1.2, thick: 0.6 },
    { t: 'wall', path: [[2.6,19],[3,34]], h: 1.2, thick: 0.6 }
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
