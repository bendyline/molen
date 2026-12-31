// McCaig's Tower: McCaig's Tower above Oban: a roofless ring of dark granite pierced by two tiers of pointed arches, with a higher battlemented gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mccaig_s_tower',
  title: 'McCaig\'s Tower',
  anchor: [-5.4691188,56.41561915],
  heading: 0,
  description: 'McCaig\'s Tower above Oban: a roofless ring of dark granite pierced by two tiers of pointed arches, with a higher battlemented gateway.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.5,
    z: -33,
    step: 6,
    nx: 13,
    h: [-5.8,-4.6,-3.5,-2.2,-1,0.4,1.8,3.3,4.9,6.4,8,9.4,10.7,-5.8,-4.7,-3.5,-2.3,-1.1,0.3,1.7,3.2,4.7,6.3,7.8,9.3,10.5,-5.9,-4.8,-3.6,-2.4,-1.2,0.1,1.5,3,4.5,6.1,7.6,9,10.3,-5.9,-4.8,-3.7,-2.5,-1.4,-0.1,1.3,2.7,4.2,5.8,7.2,8.7,10,-5.9,-4.9,-3.8,-2.7,-1.5,-0.3,1,2.4,3.9,5.4,6.9,8.3,9.6,-6,-4.9,-3.9,-2.8,-1.7,-0.6,0.7,2.1,3.5,5,6.5,7.9,9.1,-6.1,-5.1,-4,-3,-1.9,-0.8,0.4,1.8,3.2,4.6,6,7.4,8.6,-6.3,-5.3,-4.3,-3.3,-2.2,-1.1,0.1,1.4,2.7,4.1,5.5,6.9,8.1,-6.5,-5.5,-4.5,-3.5,-2.5,-1.4,-0.3,0.9,2.3,3.6,5,6.3,7.5,-6.6,-5.6,-4.7,-3.8,-2.9,-1.8,-0.7,0.5,1.8,3.1,4.4,5.7,6.9,-7,-6,-5,-4.2,-3.2,-2.2,-1.1,0.1,1.3,2.6,3.8,5.1,6.3,-7.3,-6.3,-5.4,-4.5,-3.6,-2.5,-1.5,-0.3,0.9,2.1,3.3,4.5,5.6,-7.7,-6.8,-5.8,-4.9,-4,-3,-1.9,-0.8,0.3,1.5,2.7,3.9,5]
  }
};

const design = {
  bury: 3,
  tone: { wall: '6e6c69', trim: '8a8782', roof: '6e6c69', base: '5f5d5a' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[22.12,-17.58],[24.44,-14.22],[26.26,-10.57],[27.53,-6.69],[28.25,-2.67],[28.38,1.41],[27.93,5.46],[26.91,9.41],[25.34,13.18],[23.24,16.68],[20.67,19.85],[17.68,22.62],[14.32,24.94],[10.67,26.76],[6.79,28.03],[2.77,28.75],[-1.31,28.88],[-5.36,28.43],[-9.31,27.41],[-13.08,25.84],[-16.58,23.74],[-19.75,21.17],[-22.52,18.18],[-24.84,14.82],[-26.66,11.17],[-27.93,7.29],[-28.65,3.27],[-28.78,-0.81],[-28.33,-4.86],[-27.31,-8.81],[-25.74,-12.58],[-23.64,-16.08],[-21.07,-19.25],[-18.08,-22.02],[-14.72,-24.34],[-11.07,-26.16],[-7.19,-27.43],[-3.17,-28.15],[0.91,-28.28],[4.96,-27.83],[8.91,-26.81],[12.68,-25.24]],
      h: 9.8,
      thick: 1.3,
      ragged: 0.015,
      step: 6,
      holes: [
        { edge: 0, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 0, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 1, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 1, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 2, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 2, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 3, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 3, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 4, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 4, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 5, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 5, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 6, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 6, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 7, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 7, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 8, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 8, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 9, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 9, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 10, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 10, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 11, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 11, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 12, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 12, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 13, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 13, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 14, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 14, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 15, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 15, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 16, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 16, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 17, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 17, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 18, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 18, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 19, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 19, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 20, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 20, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 21, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 21, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 22, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 22, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 23, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 23, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 24, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 24, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 25, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 25, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 26, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 26, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 27, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 27, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 28, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 28, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 29, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 29, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 30, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 30, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 31, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 31, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 32, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 32, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 33, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 33, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 34, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 34, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 35, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 35, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 36, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 36, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 37, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 37, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 38, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 38, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 39, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 39, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' },
        { edge: 40, at: 2.04, w: 1.7, h: 3.5, sill: 1.3, head: 'pointed' },
        { edge: 40, at: 2.04, w: 1.45, h: 2.7, sill: 5.9, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[12.68,-25.24],[22.12,-17.58]],
      h: 11.9,
      thick: 1.7,
      ragged: 0.01,
      step: 6,
      holes: [
        { edge: 0, at: 6.08, w: 3.6, h: 5.4, sill: 0, head: 'round' },
        { edge: 0, at: 6.08, n: 3, bay: 3.2, w: 1.45, h: 3.2, sill: 6.6, head: 'pointed' },
        { edge: 0, at: 1.98, w: 1.6, h: 3.4, sill: 1.3, head: 'pointed' },
        { edge: 0, at: 10.18, w: 1.6, h: 3.4, sill: 1.3, head: 'pointed' }
      ]
    },
    {
      t: 'boxes',
      at: [[13.11,11.9,-24.89,0.9,0.85,1.55,39.06],[14.33,11.9,-23.9,0.9,0.85,1.55,39.06],[15.56,11.9,-22.9,0.9,0.85,1.55,39.06],[16.79,11.9,-21.91,0.9,0.85,1.55,39.06],[18.01,11.9,-20.91,0.9,0.85,1.55,39.06],[19.24,11.9,-19.92,0.9,0.85,1.55,39.06],[20.47,11.9,-18.92,0.9,0.85,1.55,39.06],[21.69,11.9,-17.93,0.9,0.85,1.55,39.06]],
      color: '6e6c69'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
