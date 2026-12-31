// Chillingham Castle: Chillingham Castle in Northumberland: a grey stone quadrangle round a courtyard with four tall square battlemented corner towers, a lower three-storey front between them with a carved central frontispiece over the door, turrets, a weathervane and a crenellated garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chillingham_castle',
  title: 'Chillingham Castle',
  anchor: [-1.90410794,55.5259078],
  heading: -29.745,
  description: 'Chillingham Castle in Northumberland: a grey stone quadrangle round a courtyard with four tall square battlemented corner towers, a lower three-storey front between them with a carved central frontispiece over the door, turrets, a weathervane and a crenellated garden wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -51.5,
    z: -44,
    step: 6,
    nx: 16,
    h: [-3.2,-3.2,-3.2,-3.2,-3.3,-3.3,-3.3,-3.4,-3.6,-3.8,-4.2,-4.7,-5.5,-6.4,-7.4,-8.5,-2.6,-2.6,-2.6,-2.7,-2.7,-2.7,-2.7,-2.8,-3,-3.3,-3.7,-4.3,-5.2,-6.1,-7.1,-8.1,-2.1,-2.1,-2.1,-2.1,-2.1,-2.1,-2.2,-2.3,-2.5,-2.8,-3.2,-3.9,-4.7,-5.7,-6.7,-7.8,-1.6,-1.5,-1.5,-1.5,-1.5,-1.6,-1.6,-1.7,-2,-2.3,-2.8,-3.5,-4.3,-5.3,-6.4,-7.5,-1,-0.9,-0.9,-0.9,-0.9,-1,-1,-1.1,-1.4,-1.8,-2.4,-3.1,-4,-5,-6.1,-7.2,-0.4,-0.4,-0.4,-0.3,-0.3,-0.4,-0.5,-0.7,-0.9,-1.4,-2,-2.8,-3.7,-4.7,-5.8,-6.9,0.2,0.2,0.2,0.3,0.3,0.2,0.1,-0.2,-0.4,-0.9,-1.5,-2.4,-3.3,-4.5,-5.6,-6.8,0.7,0.8,0.9,0.9,0.9,0.8,0.6,0.4,0,-0.4,-1.1,-1.9,-3,-4.2,-5.4,-6.7,1.3,1.4,1.4,1.5,1.4,1.4,1.3,1,0.6,0.1,-0.7,-1.6,-2.8,-4,-5.3,-6.6,1.8,1.9,2,2,2,1.9,1.8,1.5,1.1,0.5,-0.3,-1.3,-2.5,-3.8,-5.2,-6.5,2.3,2.4,2.4,2.5,2.4,2.4,2.2,2,1.5,0.9,0.1,-1,-2.3,-3.7,-5.1,-6.4,2.7,2.8,2.8,2.9,2.9,2.8,2.6,2.4,1.9,1.4,0.4,-0.7,-2.1,-3.6,-5,-6.3,3.1,3.1,3.1,3.2,3.2,3.1,3,2.7,2.3,1.6,0.7,-0.5,-1.9,-3.4,-4.9,-6.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '8a857a', roof: '57595c', base: '757066', trim: 'a29a88', glass: '2c363c', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,-12.75,44,8.299999999999999,0] },
      h: 11.2,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 1.4,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.7, out: 0.1 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.85, gap: 0.65, h: 0.5 }, color: '57595c', coping: 'a29a88' },
      y: 0
    },
    {
      of: { rect: [-6.5,11.299999999999999,31,10.2,0] },
      h: 11.12,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 1.4,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.7, out: 0.1 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.85, gap: 0.65, h: 0.5 }, color: '57595c', coping: 'a29a88' },
      y: 0.02
    },
    {
      of: { rect: [-22.3,-1,14.600000000000001,18,0] },
      h: 11.04,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 1.4,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.7, out: 0.1 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.85, gap: 0.65, h: 0.5 }, color: '57595c', coping: 'a29a88' },
      y: 0.04
    },
    {
      of: { rect: [10.1,-1,16.2,18,0] },
      h: 10.959999999999999,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 1.4,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.7, out: 0.1 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.85, gap: 0.65, h: 0.5 }, color: '57595c', coping: 'a29a88' },
      y: 0.06
    },
    {
      of: { rect: [-25.4,-13.5,10,11.799999999999999,0] },
      h: 17.4,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.3,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.9, out: 0.15 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      quoins: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.08
    },
    {
      of: { rect: [25.9,-12.5,11,11.799999999999999,0] },
      h: 17.4,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.3,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.9, out: 0.15 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      quoins: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.1
    },
    {
      of: { rect: [-26.1,12.8,10.599999999999998,10.4,0] },
      h: 16.6,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.3,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.9, out: 0.15 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      quoins: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.12
    },
    {
      of: { rect: [12.6,13.200000000000001,9.2,10.8,0] },
      h: 16.6,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.3,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 1.2
      },
      base: { h: 0.9, out: 0.15 },
      courses: [2],
      cornice: 'simple',
      corniceColor: 'a29a88',
      quoins: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.14
    },
    {
      of: { rect: [0,-17.25,5.2,2.5,0] },
      h: 12.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 3,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [5,4],
        edge: 0.6,
        rows: { "0": 'blank' }
      },
      base: { h: 0.7, out: 0.1 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.16
    },
    {
      of: { rect: [-2.5,17.5,5,3,0] },
      h: 11.6,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'hood',
        trim: 'a29a88',
        frame: 'd8d6cc',
        lights: [3,4],
        edge: 0.6,
        rows: { "0": 'blank' }
      },
      base: false,
      courses: true,
      cornice: 'simple',
      corniceColor: 'a29a88',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.65, h: 0.65 }, color: '57595c', coping: 'a29a88' },
      y: 0.18
    }
  ],
  parts: [
    { t: 'tower', at: [-29.8,-18.8], w: 2.4, d: 2.4, n: 8, h: 19.2, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [-21,-18.8], w: 2.4, d: 2.4, n: 8, h: 19.2, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [21,-17.8], w: 2.4, d: 2.4, n: 8, h: 19.2, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [30.8,-17.8], w: 2.4, d: 2.4, n: 8, h: 19.2, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [-30.8,17.4], w: 2.4, d: 2.4, n: 8, h: 18.4, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [8.6,18], w: 2.4, d: 2.4, n: 8, h: 18.4, belfry: false, top: 'crenel', near: 0 },
    { t: 'tower', at: [16.6,18], w: 2.4, d: 2.4, n: 8, h: 18.4, belfry: false, top: 'crenel', near: 0 },
    { t: 'door', mass: 8, edge: 2, w: 1.8, h: 3, head: 'round', surround: 'arch', steps: 6, color: '3a2c22' },
    { t: 'door', mass: 9, edge: 0, w: 1.8, h: 3, head: 'pointed', surround: 'arch', steps: 3, color: '3a2c22' },
    { t: 'clock', mass: 4, edge: 2, y: 15.4, r: 0.7 },
    { t: 'finial', at: [-21,-18.8], y: 19.3, kind: 'vane', h: 3 },
    { t: 'flag', at: [25,-12], y: 17.4, h: 4.5, color: 'b02a22' },
    {
      t: 'chimneys',
      at: [[-12,-12.8,14.4,1.6,0.8],[12,-12.8,14.4,1.6,0.8],[-22,0,14.2,0.8,1.6],[10,0,14.2,0.8,1.6]],
      pots: 3,
      color: '8a857a'
    },
    { t: 'wall', path: [[31.6,-17],[34,-40]], h: 4.2, thick: 0.9, color: '807a6e', crenel: true },
    { t: 'wall', path: [[-30.6,-15],[-46,-17],[-47,-34]], h: 3.4, thick: 0.9, color: '807a6e', crenel: true }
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
