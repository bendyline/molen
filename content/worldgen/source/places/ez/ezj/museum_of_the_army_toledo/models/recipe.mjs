// Museum of the Army (Toledo): The Alcazar of Toledo, home of the Museum of the Army: a great square stone fortress-palace round an arcaded court, four square corner towers with tall slate spires, a north front with pedimented windows, an arched top gallery and a carved central portal, and the pale stone museum extension below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_army_toledo',
  title: 'Museum of the Army (Toledo)',
  anchor: [-4.02051208,39.8580075],
  heading: -87.678,
  description: 'The Alcazar of Toledo, home of the Museum of the Army: a great square stone fortress-palace round an arcaded court, four square corner towers with tall slate spires, a north front with pedimented windows, an arched top gallery and a carved central portal, and the pale stone museum extension below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -54.3,
    z: -45.1,
    step: 7,
    nx: 24,
    h: [-5.8,-5,-4.4,-3.8,-3.2,-2.7,-2.3,-2,-1.9,-1.9,-2,-2,-2.3,-2.5,-2.8,-3.2,-3.6,-4.1,-4.6,-5.1,-5.5,-5.8,-6.1,-6.5,-4.8,-4,-3.4,-2.8,-2.2,-1.8,-1.5,-1.2,-1.2,-1.2,-1.4,-1.6,-1.8,-2.1,-2.5,-2.9,-3.4,-3.9,-4.4,-5,-5.4,-5.7,-6.1,-6.5,-4,-3.1,-2.5,-1.9,-1.4,-1,-0.8,-0.5,-0.6,-0.6,-0.9,-1.2,-1.5,-1.8,-2.3,-2.7,-3.2,-3.7,-4.3,-4.9,-5.3,-5.7,-6.1,-6.5,-3.2,-2.4,-1.8,-1.2,-0.7,-0.3,-0.2,0,-0.1,-0.2,-0.5,-0.9,-1.3,-1.6,-2.1,-2.6,-3.1,-3.6,-4.2,-4.8,-5.3,-5.8,-6.2,-6.8,-3,-2.1,-1.4,-0.8,-0.4,0,0.1,0.2,0.1,0,-0.4,-0.7,-1.1,-1.5,-2,-2.5,-3,-3.5,-4.1,-4.8,-5.3,-5.8,-6.4,-7,-2.8,-1.8,-1.2,-0.5,-0.2,0.2,0.2,0.3,0.2,0,-0.3,-0.7,-1.1,-1.5,-2,-2.5,-3.1,-3.6,-4.2,-4.8,-5.5,-6,-6.6,-7.4,-2.9,-2,-1.3,-0.6,-0.3,0.1,0.1,0.2,0,-0.1,-0.4,-0.7,-1.1,-1.6,-2.1,-2.7,-3.2,-3.7,-4.3,-4.9,-5.6,-6.2,-6.9,-7.7,-3.1,-2.1,-1.4,-0.7,-0.4,0,0,0,-0.2,-0.3,-0.6,-0.9,-1.3,-1.8,-2.3,-2.9,-3.5,-4,-4.6,-5.3,-5.9,-6.6,-7.2,-8.1,-3.6,-2.7,-2,-1.3,-1,-0.6,-0.5,-0.5,-0.6,-0.7,-0.9,-1.2,-1.6,-2.1,-2.7,-3.4,-4,-4.5,-5.1,-5.7,-6.3,-6.9,-7.6,-8.5,-4,-3.2,-2.6,-1.9,-1.6,-1.2,-1.1,-1,-1,-1.1,-1.3,-1.5,-2,-2.6,-3.2,-3.9,-4.6,-5.1,-5.7,-6.3,-6.9,-7.5,-8.1,-9,-4.7,-3.9,-3.3,-2.7,-2.3,-2,-1.8,-1.6,-1.6,-1.7,-1.9,-2.2,-2.6,-3.2,-3.9,-4.6,-5.3,-5.9,-6.5,-7,-7.6,-8.2,-8.8,-9.7,-5.4,-4.7,-4.1,-3.5,-3.1,-2.7,-2.5,-2.3,-2.3,-2.3,-2.5,-2.9,-3.3,-3.9,-4.6,-5.4,-6.1,-6.8,-7.4,-8,-8.6,-9.2,-9.9,-10.7,-6.5,-5.7,-5.1,-4.6,-4.2,-3.8,-3.6,-3.4,-3.4,-3.5,-3.7,-3.9,-4.4,-5,-5.6,-6.4,-7.1,-7.8,-8.5,-9.1,-9.8,-10.5,-11.1,-11.9,-7.6,-6.8,-6.2,-5.7,-5.3,-4.9,-4.7,-4.6,-4.6,-4.6,-4.8,-5.1,-5.5,-6,-6.6,-7.4,-8.2,-8.9,-9.6,-10.3,-11.1,-11.8,-12.5,-13.3,-8.9,-8.2,-7.6,-7.1,-6.7,-6.3,-6.1,-6,-5.9,-6,-6.2,-6.5,-6.9,-7.4,-8,-8.8,-9.6,-10.3,-11,-11.7,-12.5,-13.3,-14,-14.9,-10.3,-9.6,-9.1,-8.6,-8.1,-7.8,-7.5,-7.4,-7.3,-7.4,-7.6,-7.9,-8.3,-8.8,-9.4,-10.2,-11,-11.7,-12.4,-13.2,-14,-14.8,-15.6,-16.5,-11.8,-11.2,-10.7,-10.2,-9.8,-9.4,-9.2,-9,-9,-9.1,-9.3,-9.6,-10,-10.5,-11.1,-11.9,-12.7,-13.4,-14.1,-15,-15.8,-16.6,-17.4,-18.3,-13.4,-12.8,-12.3,-11.9,-11.6,-11.2,-10.9,-10.8,-10.7,-10.8,-11,-11.4,-11.7,-12.3,-12.8,-13.6,-14.4,-15.2,-15.9,-16.8,-17.7,-18.5,-19.4,-20.2]
  }
};

const design = {
  front: 1,
  tone: { wall: 'bdb09a', trim: 'cfc4ac', roof: '535a63', base: '93846c', door: '4a3424', glass: '2d343a' },
  mat: { wall: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [31.7,-0.4,19,68,0] },
      h: 25,
      floors: [7,7,6,5],
      face: {
        style: 'classical',
        bay: 5,
        w: 1.5,
        h: 0.58,
        sillAt: 0.2,
        surround: 'pediment',
        head: 'flat',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: {
          "0": { w: 1.3, h: 0.4, sillAt: 0.3, surround: 'hood' },
          "2": { surround: 'pediment', w: 1.6 },
          "3": { head: 'round', surround: 'arch', bay: 3.3, w: 1.5, h: 0.6 }
        }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'cfc4ac',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      faces: {
        "0": 'blank',
        "2": 'blank',
        "3": {
          style: 'classical',
          bay: 5,
          w: 1.5,
          h: 0.58,
          sillAt: 0.2,
          surround: 'flat',
          head: 'round',
          frame: '4a4844',
          trim: 'cfc4ac'
        }
      }
    },
    {
      of: { rect: [-32.9,-0.4,31.6,68,0] },
      h: 25,
      floors: [7,7,6,5],
      face: {
        style: 'classical',
        bay: 5,
        w: 1.5,
        h: 0.58,
        sillAt: 0.2,
        surround: 'flat',
        head: 'flat',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "0": { w: 1.1, h: 0.36, sillAt: 0.4 }, "3": { head: 'round', w: 1.6, h: 0.56 } }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'cfc4ac',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [2.5,-24.9,39.2,18.8,0] },
      h: 25,
      floors: [7,7,6,5],
      face: {
        style: 'classical',
        bay: 5,
        w: 1.5,
        h: 0.58,
        sillAt: 0.2,
        surround: 'flat',
        head: 'flat',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "0": { w: 1.1, h: 0.36, sillAt: 0.4 }, "3": { head: 'round', w: 1.6, h: 0.56 } }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'cfc4ac',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [2.5,24.1,39.2,19,0] },
      h: 25,
      floors: [7,7,6,5],
      face: {
        style: 'classical',
        bay: 5,
        w: 1.5,
        h: 0.58,
        sillAt: 0.2,
        surround: 'flat',
        head: 'flat',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "0": { w: 1.1, h: 0.36, sillAt: 0.4 }, "3": { head: 'round', w: 1.6, h: 0.56 } }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'cfc4ac',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-43.1,-31.6,12.6,12.6,0] },
      y: 0.02,
      h: 36,
      floors: [7,7,6,8,8],
      color: 'a8937a',
      face: {
        style: 'classical',
        bay: 5.6,
        w: 1.4,
        h: 0.4,
        sillAt: 0.3,
        surround: 'pediment',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "4": { head: 'round', surround: 'arch', h: 0.6 } }
      },
      quoins: 'cfc4ac',
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'cfc4ac',
      roof: { type: 'pyramid', rise: 9, over: 0.5 }
    },
    {
      of: { rect: [-43.6,33.8,12.6,12.6,0] },
      y: 0.02,
      h: 36,
      floors: [7,7,6,8,8],
      color: 'a8937a',
      face: {
        style: 'classical',
        bay: 5.6,
        w: 1.4,
        h: 0.4,
        sillAt: 0.3,
        surround: 'pediment',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "4": { head: 'round', surround: 'arch', h: 0.6 } }
      },
      quoins: 'cfc4ac',
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'cfc4ac',
      roof: { type: 'pyramid', rise: 9, over: 0.5 }
    },
    {
      of: { rect: [44,33.7,12.6,12.6,0] },
      y: 0.02,
      h: 36,
      floors: [7,7,6,8,8],
      color: 'a8937a',
      face: {
        style: 'classical',
        bay: 5.6,
        w: 1.4,
        h: 0.4,
        sillAt: 0.3,
        surround: 'pediment',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "4": { head: 'round', surround: 'arch', h: 0.6 } }
      },
      quoins: 'cfc4ac',
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'cfc4ac',
      roof: { type: 'pyramid', rise: 9, over: 0.5 }
    },
    {
      of: { rect: [43.3,-34.4,12.6,12.6,0] },
      y: 0.02,
      h: 36,
      floors: [7,7,6,8,8],
      color: 'a8937a',
      face: {
        style: 'classical',
        bay: 5.6,
        w: 1.4,
        h: 0.4,
        sillAt: 0.3,
        surround: 'pediment',
        frame: '4a4844',
        trim: 'cfc4ac',
        rows: { "4": { head: 'round', surround: 'arch', h: 0.6 } }
      },
      quoins: 'cfc4ac',
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'cfc4ac',
      roof: { type: 'pyramid', rise: 9, over: 0.5 }
    },
    {
      of: { rect: [65,53.5,52,26,0] },
      y: 0.02,
      h: 9,
      floors: 3,
      color: 'd2bd98',
      face: { style: 'ribbon', h: 0.16, sillAt: 0.6 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [96.8,27,11.6,27,0] },
      y: 0.02,
      h: 9,
      floors: 3,
      color: 'd2bd98',
      face: { style: 'ribbon', h: 0.16, sillAt: 0.6 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-43.1,-31.6],
      layers: [[42.5,3],[45,1.8],[46,2],[46.3,1.6],[49.5,1.5],[50,2.1],[51.6,1.2],[53,0.6],[58,0.12]],
      color: '535a63',
      n: 8
    },
    { t: 'finial', at: [-43.1,58,-31.6], h: 2.4, kind: 'vane', color: '3a3a3a', near: 1 },
    {
      t: 'turned',
      at: [-43.6,33.8],
      layers: [[42.5,3],[45,1.8],[46,2],[46.3,1.6],[49.5,1.5],[50,2.1],[51.6,1.2],[53,0.6],[58,0.12]],
      color: '535a63',
      n: 8
    },
    { t: 'finial', at: [-43.6,58,33.8], h: 2.4, kind: 'vane', color: '3a3a3a', near: 1 },
    {
      t: 'turned',
      at: [44,33.7],
      layers: [[42.5,3],[45,1.8],[46,2],[46.3,1.6],[49.5,1.5],[50,2.1],[51.6,1.2],[53,0.6],[58,0.12]],
      color: '535a63',
      n: 8
    },
    { t: 'finial', at: [44,58,33.7], h: 2.4, kind: 'vane', color: '3a3a3a', near: 1 },
    {
      t: 'turned',
      at: [43.3,-34.4],
      layers: [[42.5,3],[45,1.8],[46,2],[46.3,1.6],[49.5,1.5],[50,2.1],[51.6,1.2],[53,0.6],[58,0.12]],
      color: '535a63',
      n: 8
    },
    { t: 'finial', at: [43.3,58,-34.4], h: 2.4, kind: 'vane', color: '3a3a3a', near: 1 },
    { t: 'box', at: [41.45,0,-0.4], size: [0.5,11.5,9], color: 'cfc4ac' },
    { t: 'door', at: [41.75,-0.4], deg: -90, w: 3.6, h: 6, head: 'round', surround: 'arch', color: '4a3424' },
    {
      t: 'turned',
      at: [42,-3.6],
      layers: [[0,0.45],[1,0.45],[1.05,0.3],[7,0.27],[7.2,0.45],[7.6,0.45]],
      color: 'd8cfba',
      n: 8
    },
    {
      t: 'turned',
      at: [42,2.8],
      layers: [[0,0.45],[1,0.45],[1.05,0.3],[7,0.27],[7.2,0.45],[7.6,0.45]],
      color: 'd8cfba',
      n: 8
    },
    { t: 'box', at: [41.8,7.6,-0.4], size: [0.5,0.7,8.4], color: 'd8cfba' },
    { t: 'box', at: [41.8,8.8,-0.4], size: [0.3,2.4,3.2], color: 'e0d8c4', near: 1 },
    { t: 'front', mass: 0, edge: 1, shape: 'triangle', w: 8, h: 2.6, thick: 0.6, near: 1 },
    {
      t: 'boxes',
      at: [[40.9,25.6,-26,0.45,1.6,0.45],[40.9,25.6,-22.55,0.45,1.6,0.45],[40.9,25.6,-19.1,0.45,1.6,0.45],[40.9,25.6,-15.649999999999999,0.45,1.6,0.45],[40.9,25.6,-12.2,0.45,1.6,0.45],[40.9,25.6,-8.75,0.45,1.6,0.45],[40.9,25.6,-5.299999999999997,0.45,1.6,0.45],[40.9,25.6,-1.8499999999999979,0.45,1.6,0.45],[40.9,25.6,1.6000000000000014,0.45,1.6,0.45],[40.9,25.6,5.050000000000001,0.45,1.6,0.45],[40.9,25.6,8.5,0.45,1.6,0.45],[40.9,25.6,11.950000000000003,0.45,1.6,0.45],[40.9,25.6,15.400000000000006,0.45,1.6,0.45],[40.9,25.6,18.85,0.45,1.6,0.45],[40.9,25.6,22.300000000000004,0.45,1.6,0.45],[40.9,25.6,25.75,0.45,1.6,0.45]],
      color: 'cfc4ac',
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
