// Dunyvaig Castle: Dunyvaig Castle at the mouth of Lagavulin Bay: one tall narrow broken wall and low curtain stumps on top of a dark turf-capped crag, with a lower rubble wall around its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunyvaig_castle',
  title: 'Dunyvaig Castle',
  anchor: [-6.1232032,55.6336629],
  heading: 172,
  description: 'Dunyvaig Castle at the mouth of Lagavulin Bay: one tall narrow broken wall and low curtain stumps on top of a dark turf-capped crag, with a lower rubble wall around its foot.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.1,
    z: -18.2,
    step: 6,
    nx: 6,
    h: [1.3,2.4,3.5,4.7,5.8,7,0.7,0.6,0.5,0.9,1.2,1.2,0.4,0,-0.4,0.6,1.5,1.4,0.4,-0.1,-0.4,0.8,1.7,1.7,0.3,-0.1,-0.2,1.1,1.8,1.8,0.3,0.2,0.2,0.8,1.2,1.3,0.4,0.4,0.4,0.4,0.4,0.5]
  }
};

const design = {
  tone: { wall: '6e6a5e', base: '46483e', roof2: '5d6a38' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rock',
      at: [1,-1],
      w: 15,
      d: 23,
      h: 6.6,
      shape: [[0,1],[0.3,0.93],[0.62,0.8],[0.85,0.68],[1,0.55]],
      seed: 5,
      rough: 0.1,
      color: '646558',
      top: '68783c'
    },
    { t: 'rock', at: [-5.5,8], w: 9, d: 10, h: 3.6, shape: 'boulder', seed: 8, rough: 0.1, color: '4c4e43' },
    { t: 'rock', at: [6,-10], w: 7, d: 8, h: 3, shape: 'boulder', seed: 3, rough: 0.1, color: '4c4e43' },
    {
      t: 'wall',
      path: [[2.6,-7.4],[3.2,-5],[3.6,-3.2]],
      h: [13.8,13.4,11.4],
      thick: 1.6,
      ragged: 0.07,
      step: 0.6,
      holes: [{"edge":0,"n":1,"sill":10.6,"w":0.6,"h":0.9,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[3.6,-3.2],[3.2,1],[1.4,4.6],[-2,7.6]],
      h: [8.4,7.4,8,7.6],
      thick: 1.2,
      y: 0,
      ragged: 0.12,
      step: 0.9
    },
    {
      t: 'wall',
      path: [[8.6,-7],[9.6,0],[7,8],[1,11.4],[-6,11.4]],
      h: [2.2,2.8,2.4,3,1.6],
      thick: 1.4,
      ragged: 0.25,
      step: 1.2,
      color: '69665a'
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
