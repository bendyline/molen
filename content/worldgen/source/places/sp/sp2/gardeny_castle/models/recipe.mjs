// Gardeny Castle: Gardeny Castle above Lleida: the Templar house, a tall plain block of brown sandstone with tower-like ends, and beside it the Romanesque church with a round-arched portal of several orders under a low tiled gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gardeny_castle',
  title: 'Gardeny Castle',
  anchor: [0.61486162,41.60853245],
  heading: 87.8789036,
  description: 'Gardeny Castle above Lleida: the Templar house, a tall plain block of brown sandstone with tower-like ends, and beside it the Romanesque church with a round-arched portal of several orders under a low tiled gable roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.72,1.3],[13.41,1.85],[13.73,-6.86],[-13.28,-7.19],[-13.99,5.75],[-12.91,6.68],[-5.98,6.71],[-6.03,2.02],[4.68,2.19]]
    }
  ],
  parts: [],
  ground: {
    x: -18.1,
    z: -11.3,
    step: 6,
    nx: 7,
    h: [-1.5,-1.3,-1.2,-1.1,-1,-1.1,-1.1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.5,-0.6,-0.4,-0.2,0,0.1,0.1,0,-0.1,0,0.4,0.5,0.6,0.6,0.5,0.3,0.5,0.9,1,1.1,1,0.9,0.6,0.9,1.3,1.4,1.5,1.5,1.3,1.1,1.4,1.8,1.9,2,1.9,1.8,1.5,1.8,2.2,2.3,2.4,2.3,2.2,1.9,2.2,2.6,2.7,2.9,2.8,2.6,2.3]
  }
};

const design = {
  front: 3,
  tone: { wall: 'a78a62', base: '8c7454', trim: 'b89e76', roof: 'a46a50', glass: '221c16', door: '3c2a1c' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.3, sillAt: 0.5 },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, color: '9a8666' }
    },
    {
      of: { rect: [-9.6,-0.2,7.6,13.6,0] },
      y: 0.02,
      h: 13.6,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.3, sillAt: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, color: '9a8666' }
    },
    {
      of: { rect: [6.3,20.9,9.9,22.8,0] },
      h: 9,
      face: { style: 'romanesque', bay: 7, w: 0.7, h: 0.32, sillAt: 0.5 },
      faces: { "3": 'blank' },
      base: { h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [6.3,30.6,10.4,4,0] },
      y: 0.03,
      h: 12.8,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.3, sillAt: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, color: '9a8666' }
    },
    {
      of: { rect: [5.2,8.1,6,3.4,0] },
      y: 0.05,
      h: 7.6,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.3, sillAt: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, color: '9a8666' }
    }
  ],
  parts: [
    { t: 'portal', mass: 2, edge: 3, x: 11.4, w: 6, h: 5.6, d: 0.8, doorW: 1.8, doorH: 3.2, rise: 0.8 },
    {
      t: 'arcade',
      mass: 2,
      edge: 3,
      u0: 8.6,
      u1: 14.2,
      n: 1,
      depth: 0.95,
      thick: 0.25,
      h: 5.2,
      w: 3.8,
      open: 4.7,
      head: 'round',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 2,
      edge: 3,
      u0: 9.2,
      u1: 13.6,
      n: 1,
      depth: 1.15,
      thick: 0.2,
      h: 4.6,
      w: 2.8,
      open: 4,
      head: 'round',
      roof: 0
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
