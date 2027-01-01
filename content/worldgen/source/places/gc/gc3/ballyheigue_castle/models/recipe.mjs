// Ballyheigue Castle: Ballyheigue Castle: the roofless Tudor Gothic front of a long castellated house, two rows of large empty windows between a slim turret and a tall round tower, with a lower occupied wing running west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballyheigue_castle',
  title: 'Ballyheigue Castle',
  anchor: [-9.83956,52.39214],
  heading: 0,
  description: 'Ballyheigue Castle: the roofless Tudor Gothic front of a long castellated house, two rows of large empty windows between a slim turret and a tall round tower, with a lower occupied wing running west.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b877a', base: '7b776b', trim: '9d998c', roof: '565b60', glass: '2a3033' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-9.5,-15,23,8,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.5, w: 1.1, h: 0.55, frame: 'e8e6de' },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[4.6,-10.6],[28.6,-10.8]],
      h: 9.6,
      thick: 0.9,
      ragged: 0.015,
      step: 1.6,
      color: '8b877a',
      holes: [
        { edge: 0, n: 6, bay: 3.9, sill: 1.1, w: 1.4, h: 2.5, head: 'flat' },
        { edge: 0, n: 6, bay: 3.9, sill: 5.3, w: 1.4, h: 2.3, head: 'flat' }
      ]
    },
    {
      t: 'boxes',
      at: [[5.05,9.45,-10.6,0.9,0.8,0.6,0.48],[6.65,9.45,-10.62,0.9,0.8,0.6,0.48],[8.25,9.45,-10.63,0.9,0.8,0.6,0.48],[9.85,9.45,-10.64,0.9,0.8,0.6,0.48],[11.45,9.45,-10.66,0.9,0.8,0.6,0.48],[13.05,9.45,-10.67,0.9,0.8,0.6,0.48],[14.65,9.45,-10.68,0.9,0.8,0.6,0.48],[16.25,9.45,-10.7,0.9,0.8,0.6,0.48],[17.85,9.45,-10.71,0.9,0.8,0.6,0.48],[19.45,9.45,-10.72,0.9,0.8,0.6,0.48],[21.05,9.45,-10.74,0.9,0.8,0.6,0.48],[22.65,9.45,-10.75,0.9,0.8,0.6,0.48],[24.25,9.45,-10.76,0.9,0.8,0.6,0.48],[25.85,9.45,-10.78,0.9,0.8,0.6,0.48],[27.45,9.45,-10.79,0.9,0.8,0.6,0.48]],
      color: '8b877a',
      near: 1
    },
    { t: 'box', at: [16.6,0,-10.3], size: [1.1,10.6,0.5], color: '7b776b', deg: 0 },
    { t: 'boxes', at: [[16.18,10.6,-10.3,0.35,0.7,0.55,0],[16.98,10.6,-10.3,0.35,0.7,0.55,0]], color: '7b776b', near: 1 },
    {
      t: 'wall',
      path: [[29.2,-13],[29,-20.7],[2.9,-20.2],[3.2,-12]],
      h: [9,8,8.4,9],
      thick: 0.9,
      ragged: 0.2,
      step: 1.6,
      color: '7b776b',
      holes: [{"edge":1,"n":6,"bay":3.9,"sill":1.1,"w":1.3,"h":2.3},{"edge":1,"n":6,"bay":3.9,"sill":5.2,"w":1.3,"h":2.1}]
    },
    {
      t: 'wall',
      path: [[34.4,-13.4],[49.6,-13.8],[49.4,-25.8],[34.4,-25.6]],
      h: [8,6.5,7,8],
      thick: 0.9,
      ragged: 0.18,
      step: 1.6,
      closed: true,
      color: '7b776b',
      holes: [
        { edge: 0, n: 4, bay: 3.6, sill: 1.1, w: 1.2, h: 2.2, head: 'flat' },
        { edge: 0, n: 4, bay: 3.6, sill: 4.6, w: 1.2, h: 1.9, head: 'flat' },
        { edge: 1, n: 3, bay: 3.8, sill: 1.1, w: 1.2, h: 2.2, head: 'flat' },
        { edge: 1, n: 3, bay: 3.8, sill: 4.6, w: 1.2, h: 1.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[34.74,-11.38],[33.54,-9.73],[31.6,-9.1],[29.66,-9.73],[28.46,-11.38],[28.46,-13.42],[29.66,-15.07],[31.6,-15.7],[33.54,-15.07],[34.74,-13.42]],
      h: 17.2,
      thick: 0.8,
      ragged: 0.004,
      step: 1.6,
      closed: true,
      color: '8b877a',
      holes: [
        { edge: 1, sill: 1.2, w: 1.1, h: 2.6, head: 'flat' },
        { edge: 1, sill: 6.6, w: 0.9, h: 2.2, head: 'round' },
        { edge: 1, sill: 12.8, w: 1, h: 1.3, head: 'flat' },
        { edge: 2, sill: 1.2, w: 1.1, h: 2.6, head: 'flat' },
        { edge: 2, sill: 6.6, w: 0.9, h: 2.2, head: 'round' },
        { edge: 2, sill: 12.8, w: 1, h: 1.3, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[35.17,-11.24],[33.8,-9.37],[31.6,-8.65],[29.4,-9.37],[28.03,-11.24],[28.03,-13.56],[29.4,-15.43],[31.6,-16.15],[33.8,-15.43],[35.17,-13.56]],
      h: 0.35,
      thick: 0.3,
      closed: true,
      y: 5.1,
      color: '9d998c',
      near: 2
    },
    {
      t: 'wall',
      path: [[35.17,-11.24],[33.8,-9.37],[31.6,-8.65],[29.4,-9.37],[28.03,-11.24],[28.03,-13.56],[29.4,-15.43],[31.6,-16.15],[33.8,-15.43],[35.17,-13.56]],
      h: 0.35,
      thick: 0.3,
      closed: true,
      y: 10.8,
      color: '9d998c',
      near: 2
    },
    {
      t: 'wall',
      path: [[35.02,-11.29],[33.72,-9.49],[31.6,-8.8],[29.48,-9.49],[28.18,-11.29],[28.18,-13.51],[29.48,-15.31],[31.6,-16],[33.72,-15.31],[35.02,-13.51]],
      h: 1.1,
      thick: 0.7,
      closed: true,
      y: 16.6,
      color: '8b877a'
    },
    {
      t: 'boxes',
      at: [[34.73,17.7,-10.88,1,0.9,0.55,-125.84],[33.24,17.7,-9.34,1,0.9,0.55,-161.97],[31.12,17.7,-8.95,1,0.9,0.55,161.97],[29.19,17.7,-9.9,1,0.9,0.55,125.84],[28.18,17.7,-11.79,1,0.9,0.55,90],[28.47,17.7,-13.92,1,0.9,0.55,54.16],[29.96,17.7,-15.46,1,0.9,0.55,18.03],[32.08,17.7,-15.85,1,0.9,0.55,-18.03],[34.01,17.7,-14.9,1,0.9,0.55,-54.16],[35.02,17.7,-13.01,1,0.9,0.55,-90]],
      color: '8b877a',
      near: 1
    },
    { t: 'turned', at: [31.6,-12.4], color: '34322e', layers: [[0,2.4],[15.8,2.4]], near: 1 },
    { t: 'turned', at: [3.4,-10.6], color: '8b877a', layers: [[-0.3,1.75],[12.6,1.6],[12.7,1.95],[13.4,1.95]] },
    {
      t: 'wall',
      path: [[5.25,-10.6],[4.9,-9.51],[3.97,-8.84],[2.83,-8.84],[1.9,-9.51],[1.55,-10.6],[1.9,-11.69],[2.83,-12.36],[3.97,-12.36],[4.9,-11.69]],
      h: 0.3,
      thick: 0.25,
      closed: true,
      y: 5.1,
      color: '9d998c',
      near: 2
    },
    {
      t: 'wall',
      path: [[5.25,-10.6],[4.9,-9.51],[3.97,-8.84],[2.83,-8.84],[1.9,-9.51],[1.55,-10.6],[1.9,-11.69],[2.83,-12.36],[3.97,-12.36],[4.9,-11.69]],
      h: 0.3,
      thick: 0.25,
      closed: true,
      y: 10,
      color: '9d998c',
      near: 2
    },
    {
      t: 'boxes',
      at: [[4.96,13.4,-10.34,0.55,0.7,0.4,-108.26],[4.51,13.4,-9.47,0.55,0.7,0.4,-143.81],[3.64,13.4,-9.03,0.55,0.7,0.4,-180],[2.67,13.4,-9.19,0.55,0.7,0.4,143.81],[1.98,13.4,-9.89,0.55,0.7,0.4,108.26],[1.84,13.4,-10.86,0.55,0.7,0.4,71.74],[2.29,13.4,-11.73,0.55,0.7,0.4,36.19],[3.17,13.4,-12.17,0.55,0.7,0.4,0],[4.13,13.4,-12.01,0.55,0.7,0.4,-36.19],[4.82,13.4,-11.31,0.55,0.7,0.4,-71.74]],
      color: '8b877a',
      near: 1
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
