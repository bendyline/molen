// Old State Capitol (Milledgeville, Georgia): Georgia’s Gothic Revival statehouse at Milledgeville: a long cream stucco block with battlements, tall pointed windows over square ones, end pavilions with pinnacled turrets, a square tower over the middle and broad flights of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_state_capitol_milledgeville_georgia',
  title: 'Old State Capitol (Milledgeville, Georgia)',
  anchor: [-83.2245952,33.078715],
  heading: 0.240048,
  description: 'Georgia’s Gothic Revival statehouse at Milledgeville: a long cream stucco block with battlements, tall pointed windows over square ones, end pavilions with pinnacled turrets, a square tower over the middle and broad flights of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd2c6ac', trim: 'e2d8c2', roof: '7b766c', base: 'b4a88e', glass: '3a4650', door: 'e8e4da' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-0.7000000000000002,0.15000000000000036,16.4,49.099999999999994,0] },
      h: 13,
      floors: [2.4,4.6,6],
      face: {
        bay: 3.9,
        w: 1.5,
        h: 0.66,
        frame: 'ece8de',
        surround: 'hood',
        rows: { "0": 'blank', "1": { head: 'flat', h: 0.56, surround: 'flat' }, "2": { head: 'pointed', h: 0.74, sillAt: 0.1 } }
      },
      base: { h: 2.4, out: 0.2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-10.15,-25.65,5.8999999999999995,6.099999999999998,0] },
      y: 0.02,
      h: 13.4,
      floors: [2.4,4.8,6.2],
      face: {
        bay: 2.8,
        w: 1.5,
        h: 0.66,
        frame: 'ece8de',
        surround: 'hood',
        rows: { "0": 'blank', "1": { head: 'flat', h: 0.56, surround: 'flat' }, "2": { head: 'pointed', h: 0.74, sillAt: 0.1 } }
      },
      base: { h: 2.4, out: 0.2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [11.45,-24.95,6.700000000000001,7.100000000000001,0] },
      y: 0.02,
      h: 13.4,
      floors: [2.4,4.8,6.2],
      face: {
        bay: 2.8,
        w: 1.5,
        h: 0.66,
        frame: 'ece8de',
        surround: 'hood',
        rows: { "0": 'blank', "1": { head: 'flat', h: 0.56, surround: 'flat' }, "2": { head: 'pointed', h: 0.74, sillAt: 0.1 } }
      },
      base: { h: 2.4, out: 0.2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-11.15,25.1,6.300000000000001,7,0] },
      y: 0.02,
      h: 13.4,
      floors: [2.4,4.8,6.2],
      face: {
        bay: 2.8,
        w: 1.5,
        h: 0.66,
        frame: 'ece8de',
        surround: 'hood',
        rows: { "0": 'blank', "1": { head: 'flat', h: 0.56, surround: 'flat' }, "2": { head: 'pointed', h: 0.74, sillAt: 0.1 } }
      },
      base: { h: 2.4, out: 0.2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [10.25,25.3,5.8999999999999995,6.399999999999999,0] },
      y: 0.02,
      h: 13.4,
      floors: [2.4,4.8,6.2],
      face: {
        bay: 2.8,
        w: 1.5,
        h: 0.66,
        frame: 'ece8de',
        surround: 'hood',
        rows: { "0": 'blank', "1": { head: 'flat', h: 0.56, surround: 'flat' }, "2": { head: 'pointed', h: 0.74, sillAt: 0.1 } }
      },
      base: { h: 2.4, out: 0.2 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-0.7,0,8.6,8.6,0] },
      y: 13,
      h: 10.5,
      floors: [3.8,6.7],
      face: { style: 'gothic', n: 1, w: 3, h: 0.78, rows: { "0": 'blank' } },
      base: false,
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-13.1,-28.7],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [-13.1,-28.7], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [-13.1,-22.8],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [-13.1,-22.8], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [14.8,-28.4],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [14.8,-28.4], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [14.7,-21.5],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [14.7,-21.5], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [-14.2,28.5],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [-14.2,28.5], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [-14.3,21.8],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [-14.3,21.8], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [13.1,28.5],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [13.1,28.5], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [13.1,22.2],
      layers: [[0,0.95],[14.2,0.95],[14.299999999999999,1.17],[15.1,1.17],[15.2,0.475]],
      color: 'd2c6ac'
    },
    { t: 'turned', near: 1, at: [13.1,22.2], layers: [[15.1,0.5225],[17.2,0.08]], color: 'e2d8c2' },
    {
      t: 'turned',
      at: [-9,-6.2],
      layers: [[0,0.8],[14.8,0.8],[14.9,1.02],[15.700000000000001,1.02],[15.8,0.4]],
      color: 'd2c6ac',
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [-9,-6.2],
      layers: [[15.700000000000001,0.44000000000000006],[17.8,0.08]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      at: [-9,5.6],
      layers: [[0,0.8],[14.8,0.8],[14.9,1.02],[15.700000000000001,1.02],[15.8,0.4]],
      color: 'd2c6ac',
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [-9,5.6],
      layers: [[15.700000000000001,0.44000000000000006],[17.8,0.08]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      at: [7.6,-6.2],
      layers: [[0,0.8],[14.8,0.8],[14.9,1.02],[15.700000000000001,1.02],[15.8,0.4]],
      color: 'd2c6ac',
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,-6.2],
      layers: [[15.700000000000001,0.44000000000000006],[17.8,0.08]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      at: [7.6,5.6],
      layers: [[0,0.8],[14.8,0.8],[14.9,1.02],[15.700000000000001,1.02],[15.8,0.4]],
      color: 'd2c6ac',
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,5.6],
      layers: [[15.700000000000001,0.44000000000000006],[17.8,0.08]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      near: 1,
      at: [-5,-4.3],
      layers: [[23.6,0.45],[25,0.4],[25.1,0.6],[26.900000000000002,0.04]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      near: 1,
      at: [3.6,-4.3],
      layers: [[23.6,0.45],[25,0.4],[25.1,0.6],[26.900000000000002,0.04]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      near: 1,
      at: [-5,4.3],
      layers: [[23.6,0.45],[25,0.4],[25.1,0.6],[26.900000000000002,0.04]],
      color: 'e2d8c2'
    },
    {
      t: 'turned',
      near: 1,
      at: [3.6,4.3],
      layers: [[23.6,0.45],[25,0.4],[25.1,0.6],[26.900000000000002,0.04]],
      color: 'e2d8c2'
    },
    { t: 'door', at: [-9,-0.3], deg: 90, y: 2.4, w: 2.4, h: 3.6, lights: [2,3] },
    { t: 'steps', near: 1, at: [-9,-0.3], deg: 90, n: 7, w: 7, h: 2.4, out: 0.8 },
    { t: 'box', at: [-10.5,0,-4.6], size: [3,2.9,1.6], color: 'd2c6ac' },
    { t: 'box', at: [-10.5,0,4], size: [3,2.9,1.6], color: 'd2c6ac' },
    {
      t: 'rods',
      color: '2a2c2e',
      lines: [[[-10.5,2.9,-4.6],[-10.5,5.6,-4.6],0.1],[[-10.5,2.9,4],[-10.5,5.6,4],0.1]],
      near: 2
    },
    { t: 'door', at: [7.6,-0.3], deg: -90, y: 2.4, w: 2.4, h: 3.6, lights: [2,3] },
    { t: 'steps', near: 1, at: [7.6,-0.3], deg: -90, n: 7, w: 7, h: 2.4, out: 0.8 },
    { t: 'box', at: [9.1,0,-4.6], size: [3,2.9,1.6], color: 'd2c6ac' },
    { t: 'box', at: [9.1,0,4], size: [3,2.9,1.6], color: 'd2c6ac' },
    { t: 'rods', color: '2a2c2e', lines: [[[9.1,2.9,-4.6],[9.1,5.6,-4.6],0.1],[[9.1,2.9,4],[9.1,5.6,4],0.1]], near: 2 },
    {
      t: 'portal',
      near: 1,
      at: [-0.7,-24.4],
      deg: 180,
      w: 4.6,
      h: 5.6,
      d: 0.9,
      rise: 0.8,
      doorW: 2.2,
      doorH: 4,
      head: 'round',
      color: 'd2c6ac'
    },
    {
      t: 'portal',
      near: 1,
      at: [-0.7,24.8],
      deg: 0,
      w: 4.6,
      h: 5.6,
      d: 0.9,
      rise: 0.8,
      doorW: 2.2,
      doorH: 4,
      head: 'round',
      color: 'd2c6ac'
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
