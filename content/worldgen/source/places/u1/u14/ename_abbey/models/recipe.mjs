// Ename Abbey: Excavated abbey site: low grey stone wall stubs that trace the church with its aisles and rounded end, the square cloister and the ranges around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ename_abbey',
  title: 'Ename Abbey',
  anchor: [3.6290862,50.8579275],
  heading: 88,
  description: 'Excavated abbey site: low grey stone wall stubs that trace the church with its aisles and rounded end, the square cloister and the ranges around it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8d877b', trim: 'a29c8e', roof: '77726a', base: '7d776b' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', roof: 'gravel', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-26,-28],[22,-28],[22,-31],[30,-31],[30,-28],[34,-28],[37,-24],[38,-20],[37,-16],[34,-12],[30,-12],[30,-9],[22,-9],[22,-12],[-26,-12],[-26,-28]],
      thick: 1.4,
      h: 1.5,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 0
    },
    { t: 'wall', path: [[-24,-23],[20,-23]], thick: 0.9, h: 0.6, ragged: 0.35, step: 1.3, color: 'a29c8e', near: 1 },
    { t: 'wall', path: [[-24,-17],[20,-17]], thick: 0.9, h: 0.6, ragged: 0.35, step: 1.3, color: 'a29c8e', near: 1 },
    { t: 'wall', path: [[22,-28],[22,-12]], thick: 1.1, h: 0.9, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[30,-28],[30,-12]], thick: 1.1, h: 0.9, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a29c8e',
      at: [[-20,0,-23,1.4,0.8,1.4,0],[-20,0,-17,1.4,0.8,1.4,0],[-14.6,0,-23,1.4,0.8,1.4,0],[-14.6,0,-17,1.4,0.8,1.4,0],[-9.2,0,-23,1.4,0.8,1.4,0],[-9.2,0,-17,1.4,0.8,1.4,0],[-3.799999999999997,0,-23,1.4,0.8,1.4,0],[-3.799999999999997,0,-17,1.4,0.8,1.4,0],[1.6000000000000014,0,-23,1.4,0.8,1.4,0],[1.6000000000000014,0,-17,1.4,0.8,1.4,0],[7,0,-23,1.4,0.8,1.4,0],[7,0,-17,1.4,0.8,1.4,0],[12.400000000000006,0,-23,1.4,0.8,1.4,0],[12.400000000000006,0,-17,1.4,0.8,1.4,0],[17.800000000000004,0,-23,1.4,0.8,1.4,0],[17.800000000000004,0,-17,1.4,0.8,1.4,0]]
    },
    {
      t: 'wall',
      path: [[-12,-8],[14,-8],[14,18],[-12,18],[-12,-8]],
      thick: 0.9,
      h: 0.9,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 0
    },
    {
      t: 'wall',
      path: [[-9,-5],[11,-5],[11,15],[-9,15],[-9,-5]],
      thick: 0.8,
      h: 0.5,
      ragged: 0.35,
      step: 1.3,
      color: 'a29c8e',
      near: 0
    },
    {
      t: 'wall',
      path: [[14,-9],[24,-9],[24,28],[14,28],[14,18]],
      thick: 1,
      h: 1.3,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 0
    },
    { t: 'wall', path: [[14,0],[24,0]], thick: 1, h: 1, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[14,9],[24,9]], thick: 1, h: 1.1, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[19,9],[19,18]], thick: 0.8, h: 0.8, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[14,18],[24,18]], thick: 1, h: 1, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[-12,18],[-12,28],[14,28]], thick: 1, h: 1.2, ragged: 0.35, step: 1.3, color: '8d877b', near: 0 },
    { t: 'wall', path: [[-4,18],[-4,28]], thick: 1, h: 0.9, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[5,18],[5,28]], thick: 1, h: 1, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'wall',
      path: [[-12,-9],[-22,-9],[-22,28],[-12,28]],
      thick: 1,
      h: 1.1,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 0
    },
    { t: 'wall', path: [[-22,2],[-12,2]], thick: 1, h: 0.9, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[-22,13],[-12,13]], thick: 1, h: 1, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[-22,20],[-12,20]], thick: 1, h: 0.8, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'wall',
      path: [[26,4],[36,4],[36,22],[26,22],[26,4]],
      thick: 0.9,
      h: 0.8,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 1
    },
    { t: 'wall', path: [[26,13],[36,13]], thick: 0.8, h: 0.6, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[31,13],[31,22]], thick: 0.7, h: 0.7, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'wall',
      path: [[-34,6],[-26,6],[-26,26],[-34,26],[-34,6]],
      thick: 0.8,
      h: 0.7,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 1
    },
    { t: 'wall', path: [[-34,16],[-26,16]], thick: 0.7, h: 0.5, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'wall',
      path: [[-8,32],[16,32],[16,40],[-8,40],[-8,32]],
      thick: 0.8,
      h: 0.6,
      ragged: 0.35,
      step: 1.3,
      color: '8d877b',
      near: 1
    },
    { t: 'wall', path: [[2,32],[2,40]], thick: 0.7, h: 0.5, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    { t: 'wall', path: [[18,-4],[18,0]], thick: 0.6, h: 0.7, ragged: 0.35, step: 1.3, color: '8d877b', near: 1 },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: 'a29c8e',
      at: [[1,0,5,2.2,0.7,2.2,0],[-30,0,-4,3,0.6,2,0],[30,0,-2,1.6,0.5,1.6,0]]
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
