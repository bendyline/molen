// Nobel Peace Center: Former railway station of 1872 on the Oslo waterfront, cream plaster in a round-arched Italian style: two square corner towers with low roofs and paired belfry windows flank a front with three arched doors, three double windows under large arches and a row of small arched windows; two-storey wings run back on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nobel_peace_center',
  title: 'Nobel Peace Center',
  anchor: [10.73022104,59.91160551],
  heading: -38.66,
  description: 'Former railway station of 1872 on the Oslo waterfront, cream plaster in a round-arched Italian style: two square corner towers with low roofs and paired belfry windows flank a front with three arched doors, three double windows under large arches and a row of small arched windows; two-storey wings run back on both sides.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[13.1,16.84],[12.61,15.3],[9.5,13.2],[8.04,13.36],[5.83,16.59],[6.14,18.36],[9.04,20.49],[10.72,20.3]] },
    { ring: [[20.17,6.58],[22.76,3.1],[22.41,1.86],[19.16,-0.55],[17.71,-0.17],[15.4,2.96],[15.56,4.43],[18.79,6.63]] },
    { ring: [[7.4,-1.9],[13.2,-0.53],[17.71,-0.17],[18.74,-0.5],[17.25,-20.68],[6.2,-20.3]] },
    { ring: [[-15.76,19.62],[5.97,17.84],[5.83,16.59],[0.99,7.53],[-16.42,8.94]] },
    { ring: [[-22.9,-3.33],[-6.39,8.14],[0.99,7.53],[7.4,-1.9],[6.96,-7.82],[-10.97,-20.64]] },
    { ring: [[6.96,-7.82],[6.28,-18.72],[-6.81,-17.69]] },
    { ring: [[-15.04,8.89],[-6.39,8.14],[-15.39,1.9]] }
  ]
};

const design = {
  front: 0,
  tone: {
    wall: 'ecdcb4',
    wall2: 'e6d4aa',
    trim: 'f0e4c6',
    roof: '5d6064',
    base: 'b9ab92',
    glass: '4b5f78',
    door: '4a3225',
    metal: '33363a'
  },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[9.5,13.2],[12.6,15.3],[18.8,6.6],[15.6,4.4],[13.2,-0.5],[7.4,-1.9],[1,7.5],[3.9,12.8],[8,13.4]] },
      h: 14.6,
      floors: [5.3,5.6,3.7],
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 3,
          bay: 3.5,
          w: 1.9,
          h: 0.8,
          sillAt: 0.02,
          lights: [2,4],
          frame: '4a3225',
          glass: '3b332f',
          edge: 0.3,
          rows: { "1": 'blank', "2": { n: 10, bay: 1.04, w: 0.56, h: 0.5, sillAt: 0.22, lights: [1,2], frame: '3a3f55' } }
        }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 12, over: 0.2 }
    },
    {
      of: 'part:0',
      h: 17.6,
      floors: [5.3,5.6,2.6,4.1],
      face: {
        style: 'arched',
        n: 2,
        bay: 1.35,
        w: 0.85,
        h: 0.62,
        edge: 0.3,
        lights: [1,3],
        frame: '3a3f55',
        rows: { "0": 'blank', "1": null, "2": null }
      },
      base: { h: 0.9 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.8, finial: 'spire' }
    },
    {
      of: 'part:1',
      h: 17.6,
      floors: [5.3,5.6,2.6,4.1],
      face: {
        style: 'arched',
        n: 2,
        bay: 1.35,
        w: 0.85,
        h: 0.62,
        edge: 0.3,
        lights: [1,3],
        frame: '3a3f55',
        rows: { "0": 'blank', "1": null, "2": null }
      },
      base: { h: 0.9 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.8, finial: 'spire' }
    },
    {
      of: 'part:2',
      h: 9.8,
      floors: [5.3,4.5],
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.15, h: 0.54, lights: [2,3], frame: '3a3f55' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: 'part:3',
      h: 9.8,
      floors: [5.3,4.5],
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.15, h: 0.54, lights: [2,3], frame: '3a3f55' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: 'part:4',
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:5',
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.54 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:6',
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.54 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 1,
      y: 5.55,
      h: 4.7,
      depth: 0.3,
      thick: 0.32,
      n: 3,
      bay: 3.3,
      w: 2.8,
      open: 4.3,
      u0: 0.25,
      u1: 10.44,
      roof: 0,
      color: 'ecdcb4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 1.425,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.665,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.725,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.965,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 8.025,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 9.265,
      y: 5.95,
      w: 0.92,
      h: 2.9,
      head: 'round',
      surround: 'none',
      lights: [2,4],
      frame: '3a3f55',
      glass: '4b5f78',
      trim: 'e2d2a8'
    },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 2.045, w: 0.2, y: 6, h: 2.3, d: 0.2, color: '8f8f8c' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 5.345, w: 0.2, y: 6, h: 2.3, d: 0.2, color: '8f8f8c' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.645, w: 0.2, y: 6, h: 2.3, d: 0.2, color: '8f8f8c' },
    { t: 'relief', near: 1, mass: 0, edge: 1, w: 9.9, y: 10.2, h: 0.5, d: 0.07, color: 'c8b78e' },
    { t: 'relief', near: 1, mass: 0, edge: 1, w: 10.2, y: 13.1, h: 0.5, d: 0.28, color: 'dccba0' },
    { t: 'balustrade', near: 2, mass: 0, edges: [1], y: 14.7, d: -0.3, kind: 'metal', color: '3a3d42' },
    { t: 'steps', mass: 0, edge: 1, n: 3, w: 9.6, h: 0.45, out: 1.4 },
    { t: 'relief', near: 1, mass: 1, edge: 7, w: 1.5, y: 3.6, h: 8, d: 0.16, color: 'c9d8e2' },
    { t: 'relief', near: 1, mass: 2, edge: 0, w: 1.5, y: 3.6, h: 8, d: 0.16, color: '5f8fb8' },
    { t: 'finial', at: [9.6,18.55,16.7], h: 1.8, kind: 'spire', color: '3a3d42' },
    { t: 'finial', at: [19.1,18.55,3.2], h: 1.8, kind: 'spire', color: '3a3d42' }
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
