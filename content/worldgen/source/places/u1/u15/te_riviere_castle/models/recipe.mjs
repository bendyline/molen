// Te Riviere Castle: The ruin of a square medieval brick tower house: thick roofless walls of weathered red brick, taller at the corners, with round-headed window openings and a small arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'te_riviere_castle',
  title: 'Te Riviere Castle',
  anchor: [4.402931,51.918178],
  heading: 0,
  description: 'The ruin of a square medieval brick tower house: thick roofless walls of weathered red brick, taller at the corners, with round-headed window openings and a small arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.2,-6.49],[-6.01,6.22],[5.96,6.03],[5.59,-6.49]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a5e4c', wall2: '7c5848', base: '75564a', trim: 'a89a88', glass: '1c1a18' },
  mat: { wall: 'brick', base: 'brick', trim: 'stone_limestone' },
  masses: [{"of":"plan","h":1.1,"floors":1,"face":"blank","slot":"base","cornice":"none","roof":{"type":"flat"}}],
  parts: [
    {
      t: 'wall',
      path: [[-5.4,-5.8],[-5.3,5.4],[5.2,5.3],[5,-5.7],[-4.6,-5.8]],
      thick: 1.4,
      h: [8.4,7.4,6.6,8.8,8.4],
      y: 1,
      ragged: 0.3,
      step: 0.9,
      holes: [
        { edge: 0, at: 4, w: 1, h: 1.6, sill: 3.6, head: 'round' },
        { edge: 0, at: 8, w: 0.5, h: 1, sill: 1.6, head: 'round' },
        { edge: 1, at: 2.6, w: 1.1, h: 2.1, sill: 0, head: 'round' },
        { edge: 1, at: 6.8, w: 1.4, h: 1.9, sill: 3.4, head: 'round' },
        { edge: 2, at: 5.5, w: 1, h: 1.5, sill: 3.6, head: 'round' },
        { edge: 3, at: 5.2, w: 0.7, h: 1.2, sill: 3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      closed: true,
      path: [[-6.300000000000001,-6.7],[-4.5,-6.7],[-4.5,-4.8999999999999995],[-6.300000000000001,-4.8999999999999995]],
      thick: 0.7,
      h: 10.2,
      y: 1,
      ragged: 0.25,
      step: 0.7
    },
    {
      t: 'wall',
      closed: true,
      path: [[4.3,4.3999999999999995],[6.1000000000000005,4.3999999999999995],[6.1000000000000005,6.2],[4.3,6.2]],
      thick: 0.7,
      h: 8.4,
      y: 1,
      ragged: 0.25,
      step: 0.7
    },
    {
      t: 'wall',
      closed: true,
      path: [[4.1,-6.6000000000000005],[5.9,-6.6000000000000005],[5.9,-4.8],[4.1,-4.8]],
      thick: 0.7,
      h: 9.6,
      y: 1,
      ragged: 0.25,
      step: 0.7
    },
    { t: 'ivy', path: [[-3,6.05],[2.5,6.05]], w: 3, h: 1.6, y: 6.2, thick: 0.2, seed: 3 }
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
