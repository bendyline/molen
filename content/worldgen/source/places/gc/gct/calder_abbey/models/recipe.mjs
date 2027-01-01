// Calder Abbey: Calder Abbey in Cumbria: roofless red sandstone ruins of a Cistercian church, with a tall crossing arch, a run of low pointed arches on clustered piers along the nave and lower walls of the monastic range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calder_abbey',
  title: 'Calder Abbey',
  anchor: [-3.4647063,54.4440371],
  heading: 173,
  description: 'Calder Abbey in Cumbria: roofless red sandstone ruins of a Cistercian church, with a tall crossing arch, a run of low pointed arches on clustered piers along the nave and lower walls of the monastic range.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a48876', trim: 'b9a292', base: '8d7466' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[7,8],[28,8]],
      h: [8.4,7.8],
      thick: 1.2,
      ragged: 0.1,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":5,"bay":4,"w":3,"h":5.6,"sill":0,"head":"pointed"}]
    },
    { t: 'wall', path: [[7,18],[28,18]], h: [2.2,0.8], thick: 1.1, ragged: 0.4, step: 1.2, color: 'a48876' },
    {
      t: 'wall',
      path: [[7,8],[7,18]],
      h: [16.5,15],
      thick: 1.6,
      ragged: 0.1,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":1,"bay":6,"w":6,"h":12.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.6,8],[-1.6,18]],
      h: [12,10],
      thick: 1.4,
      ragged: 0.2,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":1,"bay":6,"w":5.6,"h":9.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.6,8],[7,8]],
      h: [14,16],
      thick: 1.2,
      ragged: 0.12,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":1,"bay":5,"w":4.4,"h":9,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.6,18],[-1.6,21],[7,21],[7,18]],
      h: [9,4,5,8],
      thick: 1.1,
      ragged: 0.4,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":1,"n":2,"bay":3,"w":1.1,"h":3,"sill":2.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-1.6,8],[-1.6,-10],[-6.4,-10],[-6.4,8],[-1.6,8]],
      h: [6,4.5,4,5,6],
      thick: 0.9,
      ragged: 0.35,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":2,"n":3,"bay":4.6,"w":1.4,"h":2.6,"sill":1,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6.4,4],[-1.6,4]],
      h: [4,4],
      thick: 0.8,
      ragged: 0.2,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":1,"bay":3,"w":2.4,"h":3.2,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[7,8],[7,-21],[-1.6,-21],[-1.6,-10]],
      h: [6.5,3,3.5,4],
      thick: 0.9,
      ragged: 0.3,
      step: 1.2,
      color: 'a48876',
      holes: [{"edge":0,"n":6,"bay":4.2,"w":1,"h":2.2,"sill":1.6,"head":"round"}]
    },
    {
      t: 'turned',
      at: [11.5,8],
      n: 8,
      slot: 'trim',
      color: 'b9a292',
      layers: [[0,1],[0.6,0.85],[0.8,0.66],[3.6,0.66],[3.9,0.9]]
    },
    {
      t: 'turned',
      at: [15.5,8],
      n: 8,
      slot: 'trim',
      color: 'b9a292',
      layers: [[0,1],[0.6,0.85],[0.8,0.66],[3.6,0.66],[3.9,0.9]]
    },
    {
      t: 'turned',
      at: [19.5,8],
      n: 8,
      slot: 'trim',
      color: 'b9a292',
      layers: [[0,1],[0.6,0.85],[0.8,0.66],[3.6,0.66],[3.9,0.9]]
    },
    {
      t: 'turned',
      at: [23.5,8],
      n: 8,
      slot: 'trim',
      color: 'b9a292',
      layers: [[0,1],[0.6,0.85],[0.8,0.66],[3.6,0.66],[3.9,0.9]]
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
