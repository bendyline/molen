// Yoros Castle: Yoros Castle: two massive round-fronted towers of stone banded with brick flanking an arched gate on the crest of the hill, with long breached curtain walls and small bastions running down the slope above the Bosphorus.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yoros_castle',
  title: 'Yoros Castle',
  anchor: [29.09444444,41.17861111],
  heading: -29,
  description: 'Yoros Castle: two massive round-fronted towers of stone banded with brick flanking an arched gate on the crest of the hill, with long breached curtain walls and small bastions running down the slope above the Bosphorus.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.1,
    z: -26.2,
    step: 6,
    nx: 21,
    h: [-9.3,-8.4,-7.4,-6.7,-6,-5.4,-4.8,-4.2,-3.8,-3.6,-3.3,-3,-2.7,-2.5,-2.5,-2.5,-2.5,-2.7,-3.2,-4,-5,-7.6,-6.7,-5.8,-5,-4.2,-3.6,-3,-2.4,-1.8,-1.1,-0.7,-0.6,-0.4,-0.1,0.1,0.1,0,-0.2,-0.4,-0.8,-1.7,-6.3,-5.2,-4.3,-3.5,-2.7,-2,-1.3,-0.7,-0.1,0.6,1.2,1.8,2,2.1,2.3,2.5,2.5,2.3,2,1.6,1.1,-5.3,-4.2,-3.1,-2.1,-1.3,-0.6,0.1,0.9,1.6,2.3,2.8,3.3,3.9,4.4,4.5,4.6,4.6,4.6,4.4,3.9,3.5,-4.2,-3.2,-2.2,-1.1,-0.2,0.8,1.5,2.3,3,3.7,4.3,4.9,5.4,5.9,6.4,6.7,6.7,6.6,6.4,6.2,5.8,-3.5,-2.3,-1.2,-0.3,0.7,1.6,2.7,3.6,4.4,5,5.7,6.3,6.9,7.4,7.8,8.2,8.6,8.7,8.5,8.2,7.9,-2.8,-1.7,-0.5,0.5,1.5,2.5,3.6,4.6,5.6,6.3,7,7.6,8.2,8.8,9.2,9.6,9.9,10.1,10.4,10.2,9.9,-2.2,-1,0.1,1.2,2.2,3.4,4.5,5.5,6.4,7.3,8.2,8.8,9.4,9.9,10.4,10.9,11.2,11.4,11.6,11.7,11.9,-1.8,-0.5,0.7,1.8,2.9,4.1,5.3,6.3,7.2,8.1,8.9,9.8,10.5,11,11.4,11.9,12.2,12.6,12.7,12.9,13,-1.4,-0.1,1.1,2.3,3.7,4.9,6,6.9,7.9,8.9,9.7,10.5,11.1,11.8,12.4,12.7,13.1,13.4,13.8,14.1,14.1,-1.1,0.2,1.5,2.8,4.1,5.4,6.5,7.5,8.4,9.3,10.3,11.1,11.8,12.4,13,13.5,13.9,14.3,14.6,14.9,15,-0.9,0.4,1.8,3.1,4.4,5.6,6.8,7.9,8.8,9.7,10.6,11.5,12.3,12.9,13.5,14,14.5,15,15.4,15.6,15.7,-0.8,0.5,1.9,3.2,4.6,5.8,6.9,8,9,10,10.9,11.7,12.6,13.3,13.9,14.5,15,15.5,15.9,16.2,16.3,-0.9,0.5,1.9,3.2,4.5,5.8,7,8,9,10,11,12,12.8,13.5,14.2,14.8,15.4,15.9,16.2,16.5,16.7,-1.1,0.3,1.7,3.2,4.4,5.6,6.8,7.9,9.1,10,11,12,12.9,13.7,14.4,15,15.7,16.2,16.5,16.8,17,-1.4,0,1.4,2.8,4.2,5.5,6.6,7.8,8.9,9.9,11,11.9,12.8,13.7,14.5,15.3,15.9,16.3,16.7,17,17.2,-1.6,-0.2,1.1,2.5,3.8,5.1,6.4,7.6,8.6,9.7,10.8,11.8,12.7,13.6,14.4,15.3,16,16.5,16.9,17.1,17.3]
  }
};

const design = {
  tone: { wall: '8c7b67', trim: 'a2937e', base: '7d6e5c' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [81,27.5], slot: 'wall', color: '8c7b67', layers: [[-1,7.1000000000000005],[5,6.5],[16.8,6.4]] },
    {
      t: 'wall',
      path: [[86.6,27.5],[86.17,29.64],[84.96,31.46],[83.14,32.67],[81,33.1],[78.86,32.67],[77.04,31.46],[75.83,29.64],[75.4,27.5],[75.83,25.36],[77.04,23.54],[78.86,22.33],[81,21.9],[83.14,22.33],[84.96,23.54],[86.17,25.36]],
      h: 19.36,
      color: '8c7b67',
      thick: 1.6,
      ragged: 0.11199999999999999,
      step: 1.2,
      closed: true
    },
    {
      t: 'turned',
      at: [81,27.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[4.4,6.5600000000000005],[4.95,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [81,27.5],
      slot: 'wall',
      color: 'a2937e',
      layers: [[7.2,6.5600000000000005],[7.75,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [81,27.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[10,6.5600000000000005],[10.55,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [81,27.5],
      slot: 'wall',
      color: 'a2937e',
      layers: [[12.4,6.5600000000000005],[12.950000000000001,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [81,27.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[14.6,6.5600000000000005],[15.15,6.5600000000000005]],
      near: 1
    },
    { t: 'box', at: [86.55,13.2,31.11], size: [0.6,1,0.3], color: '1f1d1a', deg: -57, slot: 'trim' },
    { t: 'box', at: [86.55,8.4,31.11], size: [0.5,0.9,0.3], color: '1f1d1a', deg: -57, slot: 'trim' },
    { t: 'turned', at: [70,44.5], slot: 'wall', color: '8c7b67', layers: [[-1,7.1000000000000005],[5,6.5],[16.8,6.4]] },
    {
      t: 'wall',
      path: [[75.6,44.5],[75.17,46.64],[73.96,48.46],[72.14,49.67],[70,50.1],[67.86,49.67],[66.04,48.46],[64.83,46.64],[64.4,44.5],[64.83,42.36],[66.04,40.54],[67.86,39.33],[70,38.9],[72.14,39.33],[73.96,40.54],[75.17,42.36]],
      h: 19.36,
      color: '8c7b67',
      thick: 1.6,
      ragged: 0.11199999999999999,
      step: 1.2,
      closed: true
    },
    {
      t: 'turned',
      at: [70,44.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[4.4,6.5600000000000005],[4.95,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [70,44.5],
      slot: 'wall',
      color: 'a2937e',
      layers: [[7.2,6.5600000000000005],[7.75,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [70,44.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[10,6.5600000000000005],[10.55,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [70,44.5],
      slot: 'wall',
      color: 'a2937e',
      layers: [[12.4,6.5600000000000005],[12.950000000000001,6.5600000000000005]],
      near: 1
    },
    {
      t: 'turned',
      at: [70,44.5],
      slot: 'wall',
      color: '8d5f4c',
      layers: [[14.6,6.5600000000000005],[15.15,6.5600000000000005]],
      near: 1
    },
    { t: 'box', at: [75.55,13.2,48.11], size: [0.6,1,0.3], color: '1f1d1a', deg: -57, slot: 'trim' },
    { t: 'box', at: [75.55,8.4,48.11], size: [0.5,0.9,0.3], color: '1f1d1a', deg: -57, slot: 'trim' },
    { t: 'gate', at: [74.6,35.4], deg: 57, w: 8.6, h: 10.5, thick: 3, arches: [{"w":3.6,"h":5.8,"head":"pointed"}] },
    { t: 'wall', path: [[-16,-21],[66,-16]], h: [7,7.5], color: '8c7b67', thick: 2.4, ragged: 0.3, step: 4.2 },
    {
      t: 'wall',
      path: [[66,-16],[78,-10],[84,-1],[85,8],[80,21]],
      h: [8,7,8,9,10],
      color: '8c7b67',
      thick: 2.4,
      ragged: 0.3,
      step: 4.2
    },
    {
      t: 'wall',
      path: [[65,49],[56,55],[25,47],[-3,55]],
      h: [9,8,6.5,7],
      color: '8c7b67',
      thick: 2.4,
      ragged: 0.3,
      step: 4.2
    },
    {
      t: 'wall',
      path: [[-3,55],[-11,54],[-7,35],[-10,12]],
      h: [7,6,7,5.5],
      color: '7d6e5c',
      thick: 2.4,
      ragged: 0.4,
      step: 4.2
    },
    {
      t: 'wall',
      path: [[-10,12],[-13,-5],[-16,-21]],
      h: [5.5,4.5,7],
      color: '7d6e5c',
      thick: 2.4,
      ragged: 0.45,
      step: 4.2
    },
    { t: 'turned', at: [-14,5], slot: 'wall', color: '7d6e5c', layers: [[-1,5.1],[2,4.6],[6,4.5]] },
    {
      t: 'wall',
      path: [[-10.1,5],[-11.24,7.76],[-14,8.9],[-16.76,7.76],[-17.9,5],[-16.76,2.24],[-14,1.1],[-11.24,2.24]],
      h: 7.6,
      color: '7d6e5c',
      thick: 1.2,
      ragged: 0.175,
      step: 1.2,
      closed: true
    },
    { t: 'turned', at: [-11,30], slot: 'wall', color: '7d6e5c', layers: [[-1,5.1],[2.125,4.6],[6.5,4.5]] },
    {
      t: 'wall',
      path: [[-7.1,30],[-8.24,32.76],[-11,33.9],[-13.76,32.76],[-14.9,30],[-13.76,27.24],[-11,26.1],[-8.24,27.24]],
      h: 8.1,
      color: '7d6e5c',
      thick: 1.2,
      ragged: 0.16470588235294117,
      step: 1.2,
      closed: true
    },
    {
      t: 'turned',
      at: [15,55],
      slot: 'wall',
      color: '7d6e5c',
      layers: [[-1,5.3999999999999995],[2.25,4.8999999999999995],[7,4.8]]
    },
    {
      t: 'wall',
      path: [[19.2,55],[17.97,57.97],[15,59.2],[12.03,57.97],[10.8,55],[12.03,52.03],[15,50.8],[17.97,52.03]],
      h: 8.6,
      color: '7d6e5c',
      thick: 1.2,
      ragged: 0.15555555555555556,
      step: 1.2,
      closed: true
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
