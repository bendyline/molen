// St Botolph's Church, Boston: St Botolph's at Boston, the Boston Stump: a very tall buff stone tower in stages with great traceried windows, corner pinnacles and an octagonal lantern at the top, standing at the west end of a long battlemented church with rows of large windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_botolph_s_church_boston',
  title: 'St Botolph\'s Church, Boston',
  anchor: [-0.0251411,52.978555],
  heading: 83,
  description: 'St Botolph\'s at Boston, the Boston Stump: a very tall buff stone tower in stages with great traceried windows, corner pinnacles and an octagonal lantern at the top, standing at the west end of a long battlemented church with rows of large windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.5,
    z: -48.9,
    step: 6,
    nx: 9,
    h: [0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.6,0.5,0.5,0.4,0.4,0.5,0.4,0.4,0.4,0.5,0.4,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,0,0,0,0,0,0,0,0,-0.1,-0.1,-0.1,0,-0.1,-0.1,0,-0.1,-0.1,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.6,-0.5,-0.5,-0.6,-0.6,-0.5,-0.6,-0.8,-0.9,-1,-0.7,-0.8,-0.8,-0.9,-0.9,-1.1,-1.2,-1.3,-1.4,-1,-1.1,-1.1,-1.2,-1.3,-1.5,-1.7,-1.9,-2,-1.3,-1.4,-1.5,-1.7,-1.8,-2,-2.2,-2.4,-2.5,-1.8,-1.9,-2,-2.1,-2.3,-2.5,-2.7,-2.9,-3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b3a68a', trim: 'c9bc9e', roof: '747a7e', base: '908468', glass: '39414c', door: '4a3828' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.6,7,13.6,50,0] },
      h: 19,
      floors: [11,8],
      face: {
        style: 'gothic',
        bay: 4.1,
        w: 2.2,
        h: 0.66,
        sillAt: 0.14,
        head: 'pointed',
        surround: 'hood',
        trim: 'c9bc9e',
        frame: 'd2c8ae',
        rows: { "0": 'blank' }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '747a7e' }
    },
    {
      of: { rect: [-15.6,7,8.6,49.6,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6.2,
        w: 4,
        h: 0.7,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'hood',
        trim: 'c9bc9e',
        frame: 'd2c8ae'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '747a7e' }
    },
    {
      of: { rect: [6.9,7,10.6,49.4,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6.2,
        w: 4,
        h: 0.7,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'hood',
        trim: 'c9bc9e',
        frame: 'd2c8ae'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '747a7e' }
    },
    {
      of: { rect: [-4,-31.2,11,27,0] },
      y: 0.02,
      h: 14,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.8,
        h: 0.68,
        sillAt: 0.18,
        head: 'pointed',
        surround: 'hood',
        trim: 'c9bc9e',
        frame: 'd2c8ae'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '747a7e' }
    },
    {
      of: { rect: [15,30,6,11.6,0] },
      y: 0.03,
      h: 8,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.6,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'hood',
        trim: 'c9bc9e',
        frame: 'd2c8ae'
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '747a7e' }
    },
    {
      of: { rect: [-5.4,38.7,12.6,12.6,0] },
      y: 0.04,
      h: 62,
      floors: [23,19,20],
      face: 'blank',
      courses: true,
      quoins: 'c9bc9e',
      cornice: 'corbel',
      corniceColor: 'c9bc9e',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-5.4,38.7,5,8,22.5] },
      y: 62,
      h: 13.4,
      floors: 1,
      face: { style: 'gothic', n: 1, w: 2, h: 0.72, sillAt: 0.12, head: 'pointed', glass: '211e1c', frame: 'c9bc9e', edge: 0.3 },
      base: false,
      cornice: 'band',
      corniceColor: 'c9bc9e',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.5, gap: 0.4, h: 0.5 }, color: '747a7e' }
    }
  ],
  parts: [
    { t: 'box', at: [-11.9,0,32.2], size: [2.2,25,2.2], color: 'b3a68a' },
    { t: 'box', at: [-11.8,25,32.300000000000004], size: [1.9,20,1.9], color: 'b3a68a' },
    { t: 'box', at: [-11.7,45,32.400000000000006], size: [1.6,19,1.6], color: 'b3a68a' },
    {
      t: 'turned',
      at: [-11.7,32.400000000000006],
      layers: [[64,1],[68.5,0.85],[69.2,1.25],[74,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 0
    },
    { t: 'rods', lines: [[[-11.4,66,32.7],[-9,71.5,35.1],0.32]], color: 'c9bc9e', near: 1 },
    { t: 'box', at: [-11.9,0,45.2], size: [2.2,25,2.2], color: 'b3a68a' },
    { t: 'box', at: [-11.8,25,45.1], size: [1.9,20,1.9], color: 'b3a68a' },
    { t: 'box', at: [-11.7,45,45], size: [1.6,19,1.6], color: 'b3a68a' },
    { t: 'turned', at: [-11.7,45], layers: [[64,1],[68.5,0.85],[69.2,1.25],[74,0.05]], color: 'c9bc9e', n: 4, near: 0 },
    { t: 'rods', lines: [[[-11.4,66,44.7],[-9,71.5,42.300000000000004],0.32]], color: 'c9bc9e', near: 1 },
    { t: 'box', at: [1.0999999999999996,0,32.2], size: [2.2,25,2.2], color: 'b3a68a' },
    { t: 'box', at: [1,25,32.300000000000004], size: [1.9,20,1.9], color: 'b3a68a' },
    { t: 'box', at: [0.8999999999999995,45,32.400000000000006], size: [1.6,19,1.6], color: 'b3a68a' },
    {
      t: 'turned',
      at: [0.8999999999999995,32.400000000000006],
      layers: [[64,1],[68.5,0.85],[69.2,1.25],[74,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 0
    },
    { t: 'rods', lines: [[[0.5999999999999996,66,32.7],[-1.8000000000000003,71.5,35.1],0.32]], color: 'c9bc9e', near: 1 },
    { t: 'box', at: [1.0999999999999996,0,45.2], size: [2.2,25,2.2], color: 'b3a68a' },
    { t: 'box', at: [1,25,45.1], size: [1.9,20,1.9], color: 'b3a68a' },
    { t: 'box', at: [0.8999999999999995,45,45], size: [1.6,19,1.6], color: 'b3a68a' },
    {
      t: 'turned',
      at: [0.8999999999999995,45],
      layers: [[64,1],[68.5,0.85],[69.2,1.25],[74,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 0
    },
    {
      t: 'rods',
      lines: [[[0.5999999999999996,66,44.7],[-1.8000000000000003,71.5,42.300000000000004],0.32]],
      color: 'c9bc9e',
      near: 1
    },
    { t: 'box', at: [-5.4,23.2,38.7], size: [13.3,0.6,13.3], color: 'c9bc9e' },
    { t: 'box', at: [-5.4,42.2,38.7], size: [13.3,0.6,13.3], color: 'c9bc9e' },
    { t: 'box', at: [-5.4,61.8,38.7], size: [13.3,0.6,13.3], color: 'c9bc9e' },
    {
      t: 'turned',
      at: [-0.8729902906946947,40.57514881858894],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.52485118141106,43.22700970930531],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.27514881858894,43.22700970930531],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.927009709305306,40.57514881858894],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.927009709305306,36.82485118141106],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.275148818588943,34.1729902906947],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.5248511814110595,34.1729902906947],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.8729902906946965,36.82485118141106],
      layers: [[75.4,0.42],[77.92,0.357],[78.31200000000001,0.525],[81,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      y: 9,
      w: 6,
      h: 13,
      head: 'pointed',
      lights: [5,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    { t: 'portal', mass: 5, edge: 0, w: 5, h: 7, d: 0.8, rise: 1.2, doorW: 2.8, doorH: 4.8 },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 3.9,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 8.7,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      y: 44.6,
      w: 6.4,
      h: 15.4,
      head: 'pointed',
      lights: [4,4],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      x: 3.9,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      x: 8.7,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      y: 44.6,
      w: 6.4,
      h: 15.4,
      head: 'pointed',
      lights: [4,4],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 2,
      x: 3.9,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 2,
      x: 8.7,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 2,
      y: 44.6,
      w: 6.4,
      h: 15.4,
      head: 'pointed',
      lights: [4,4],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 3,
      x: 3.9,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 3,
      x: 8.7,
      y: 26.5,
      w: 2.8,
      h: 13,
      head: 'pointed',
      lights: [2,5],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 5,
      edge: 3,
      y: 44.6,
      w: 6.4,
      h: 15.4,
      head: 'pointed',
      lights: [4,4],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      y: 3,
      w: 8,
      h: 9.6,
      head: 'pointed',
      lights: [7,4],
      surround: 'arch',
      trim: 'c9bc9e'
    },
    { t: 'door', mass: 4, edge: 1, w: 2.6, h: 4, head: 'pointed' },
    {
      t: 'turned',
      at: [-20,-17.6],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,-11.4],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,-5.2],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,1],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,7.2],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,13.4],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,19.6],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,25.8],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,-17.6],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,-11.4],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,-5.2],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,1],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,7.2],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,13.4],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,19.6],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,25.8],
      layers: [[11.6,0.4],[13.129999999999999,0.34],[13.368,0.5],[15,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.5,-44.4],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.5,-35],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.5,-26],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [1.5,-44.4],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [1.5,-35],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [1.5,-26],
      layers: [[14.6,0.4],[16.13,0.34],[16.368,0.5],[18,0.05]],
      color: 'c9bc9e',
      n: 4,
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
