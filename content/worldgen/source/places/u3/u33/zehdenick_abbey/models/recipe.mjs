// Zehdenick Abbey: Zehdenick nunnery: two-storey wings of warm orange-washed brick with pointed ground-floor windows and steep orange tile roofs, beside the roofless fieldstone church with its tall east gable of three lancets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zehdenick_abbey',
  title: 'Zehdenick Abbey',
  anchor: [13.3381835,52.9777258],
  heading: 12,
  description: 'Zehdenick nunnery: two-storey wings of warm orange-washed brick with pointed ground-floor windows and steep orange tile roofs, beside the roofless fieldstone church with its tall east gable of three lancets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bd7f59', trim: 'd9c9ae', roof: 'ad5e3e', base: '8d7a68', glass: '37404a', door: '8fb0c0' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', wall2: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-14.2,44.6,12.6,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'mill',
        bay: 4,
        w: 1.1,
        h: 0.45,
        frame: 'e6e0d2',
        trim: 'e6e0d2',
        surround: 'flat',
        rows: { "0": { style: 'gothic', bay: 4, w: 1.4, h: 0.62, sillAt: 0.2, lights: [2,3], frame: 'e6e0d2' } }
      },
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 0, maxGable: 20 }
    },
    {
      of: { rect: [-18.8,5.7,6.9,27.4,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'mill',
        bay: 4,
        w: 1.1,
        h: 0.45,
        frame: 'e6e0d2',
        trim: 'e6e0d2',
        surround: 'flat',
        rows: { "0": { style: 'gothic', bay: 4, w: 1.4, h: 0.62, sillAt: 0.2, lights: [2,3], frame: 'e6e0d2' } }
      },
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, over: 0.35, dir: 90 }
    },
    { of: { rect: [5,14,30,11,0] }, h: 0.4, hidden: true }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 2.9, head: 'pointed' },
    { t: 'chimneys', at: [[-14,-15.5,16.4,0.8,0.7],[-1,-15.5,16.4,0.8,0.7],[13,-13,16.4,0.8,0.7]], color: '9a5b44' },
    {
      t: 'wall',
      path: [[20,8.6],[-10,8.6]],
      h: [5.4,4.6],
      thick: 0.9,
      color: '8c857a',
      ragged: 0.06,
      step: 1.1,
      holes: [
        { edge: 0, at: 4.5, sill: 2.6, w: 0.9, h: 1.5, head: 'round' },
        { edge: 0, at: 9, sill: 2.6, w: 0.9, h: 1.5, head: 'round' },
        { edge: 0, at: 13.5, sill: 2.6, w: 0.9, h: 1.5, head: 'round' },
        { edge: 0, at: 18, sill: 2.6, w: 0.9, h: 1.5, head: 'round' },
        { edge: 0, at: 22.5, sill: 2.6, w: 0.9, h: 1.5, head: 'round' },
        { edge: 0, at: 26.4, sill: 2.6, w: 0.9, h: 1.5, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-10,19.4],[20,19.4]],
      h: [4.2,5],
      thick: 0.9,
      color: '8c857a',
      ragged: 0.1,
      step: 1.1,
      holes: [
        { edge: 0, at: 7.5, sill: 0, w: 1.6, h: 2.8, head: 'round' },
        { edge: 0, at: 18, sill: 1.6, w: 1.2, h: 2, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-10,19.4],[-10,8.6]],
      h: [4,4.4],
      thick: 0.9,
      color: '8c857a',
      ragged: 0.12,
      step: 1.1,
      holes: [{"edge":0,"at":5.3999999999999995,"sill":0,"w":2.2,"h":3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[20,19.4],[20,8.6]],
      h: [5.2,5.2],
      thick: 0.9,
      color: '8c857a',
      ragged: 0.01,
      step: 1.1,
      holes: []
    },
    {
      t: 'sheet',
      color: '8c857a',
      faces: [
        [[20.44,5,8.6],[20.44,8.662962962962965,10.9],[20.44,5,10.9],[20.44,5,8.6]],
        [[19.56,5,8.6],[19.56,5,10.9],[19.56,8.662962962962965,10.9],[19.56,5,8.6]],
        [[20.44,8.662962962962965,10.9],[20.44,10.73333333333333,12.2],[20.44,7.6,12.2],[20.44,7.6,10.9]],
        [[19.56,7.6,10.9],[19.56,7.6,12.2],[19.56,10.73333333333333,12.2],[19.56,8.662962962962965,10.9]],
        [[20.44,5.8,10.9],[20.44,5.8,12.2],[20.44,5,12.2],[20.44,5,10.9]],
        [[19.56,5,10.9],[19.56,5,12.2],[19.56,5.8,12.2],[19.56,5.8,10.9]],
        [[20.44,10.73333333333333,12.2],[20.44,12.485185185185186,13.3],[20.44,5,13.3],[20.44,5,12.2]],
        [[19.56,5,12.2],[19.56,5,13.3],[19.56,12.485185185185186,13.3],[19.56,10.73333333333333,12.2]],
        [[20.44,12.485185185185186,13.3],[20.44,13.6,14],[20.44,10.4,14],[20.44,10.4,13.3]],
        [[19.56,10.4,13.3],[19.56,10.4,14],[19.56,13.6,14],[19.56,12.485185185185186,13.3]],
        [[20.44,5.8,13.3],[20.44,5.8,14],[20.44,5,14],[20.44,5,13.3]],
        [[19.56,5,13.3],[19.56,5,14],[19.56,5.8,14],[19.56,5.8,13.3]],
        [[20.44,13.6,14],[20.44,12.485185185185186,14.7],[20.44,10.4,14.7],[20.44,10.4,14]],
        [[19.56,10.4,14],[19.56,10.4,14.7],[19.56,12.485185185185186,14.7],[19.56,13.6,14]],
        [[20.44,5.8,14],[20.44,5.8,14.7],[20.44,5,14.7],[20.44,5,14]],
        [[19.56,5,14],[19.56,5,14.7],[19.56,5.8,14.7],[19.56,5.8,14]],
        [[20.44,12.485185185185186,14.7],[20.44,10.73333333333333,15.8],[20.44,5,15.8],[20.44,5,14.7]],
        [[19.56,5,14.7],[19.56,5,15.8],[19.56,10.73333333333333,15.8],[19.56,12.485185185185186,14.7]],
        [[20.44,10.73333333333333,15.8],[20.44,8.662962962962961,17.1],[20.44,7.6,17.1],[20.44,7.6,15.8]],
        [[19.56,7.6,15.8],[19.56,7.6,17.1],[19.56,8.662962962962961,17.1],[19.56,10.73333333333333,15.8]],
        [[20.44,5.8,15.8],[20.44,5.8,17.1],[20.44,5,17.1],[20.44,5,15.8]],
        [[19.56,5,15.8],[19.56,5,17.1],[19.56,5.8,17.1],[19.56,5.8,15.8]],
        [[20.44,8.662962962962961,17.1],[20.44,5.000000000000003,19.4],[20.44,5,19.4],[20.44,5,17.1]],
        [[19.56,5,17.1],[19.56,5,19.4],[19.56,5.000000000000003,19.4],[19.56,8.662962962962961,17.1]]
      ]
    },
    { t: 'ivy', path: [[-8,18.9],[14,18.9]], w: 14, h: 4.4, thick: 0.3, color: '56683c', seed: 4 }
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
