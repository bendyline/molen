// Halle Cathedral: Halle Cathedral: a long pale hall church without a tower, its eaves crowned all round by rows of rounded gables, tall pointed windows between buttresses, and a polygonal choir at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'halle_cathedral',
  title: 'Halle Cathedral',
  anchor: [11.9645154,51.4842988],
  heading: 82,
  description: 'Halle Cathedral: a long pale hall church without a tower, its eaves crowned all round by rows of rounded gables, tall pointed windows between buttresses, and a polygonal choir at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e2dccd', trim: 'c4bcab', roof: '4f4c50', base: 'a89e8c', glass: '39424c', door: '6a5a34' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [2,8.2,21.6,56,0] },
      h: 20,
      floors: [15.5,4.5],
      face: {
        style: 'gothic',
        bay: 6.4,
        w: 2.8,
        h: 0.84,
        surround: 'hood',
        lights: [3,5],
        trim: 'b8b0a0',
        rows: { "1": { style: 'classical', bay: 3.2, w: 0.9, h: 0.42, head: 'round', lights: [1,1] } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 38, over: 0.1 }
    },
    {
      of: { apse: [2,-27,6.2,270,5,7.4] },
      h: 20,
      floors: [15.5,4.5],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2,
        h: 0.84,
        surround: 'hood',
        lights: [3,5],
        trim: 'b8b0a0',
        rows: { "1": { style: 'classical', bay: 3.2, w: 0.9, h: 0.42, head: 'round', lights: [1,1] } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40, over: 0.1 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.0625,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.1875,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.3125,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.4375,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.5625,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.6875,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.8125,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.9375,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.0625,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.1875,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.3125,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.4375,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.5625,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.6875,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.8125,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.9375,
      w: 6,
      h: 4,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.16666666666666666,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.8333333333333334,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.16666666666666666,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.5,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.8333333333333334,
      w: 6.6,
      h: 4.2,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'e2dccd'
    },
    { t: 'buttresses', mass: 0, edges: [0,1,3], bay: 6.4, w: 0.8, d: 1, h: 15 },
    { t: 'buttresses', mass: 1, edges: 'all', bay: 5, w: 0.7, d: 1, h: 16 },
    { t: 'front', near: 1, mass: 1, edge: 0, u: 0.5, w: 4, h: 3, shape: 'arch', thick: 0.6, out: 0.08, color: 'e2dccd' },
    { t: 'front', near: 1, mass: 1, edge: 1, u: 0.5, w: 4, h: 3, shape: 'arch', thick: 0.6, out: 0.08, color: 'e2dccd' },
    { t: 'front', near: 1, mass: 1, edge: 2, u: 0.5, w: 4, h: 3, shape: 'arch', thick: 0.6, out: 0.08, color: 'e2dccd' },
    { t: 'front', near: 1, mass: 1, edge: 3, u: 0.5, w: 4, h: 3, shape: 'arch', thick: 0.6, out: 0.08, color: 'e2dccd' },
    { t: 'front', near: 1, mass: 1, edge: 4, u: 0.5, w: 4, h: 3, shape: 'arch', thick: 0.6, out: 0.08, color: 'e2dccd' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4, head: 'round', surround: 'arch' }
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
