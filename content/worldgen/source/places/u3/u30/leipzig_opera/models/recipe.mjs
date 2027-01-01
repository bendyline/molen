// Leipzig Opera: The Leipzig Opera on Augustusplatz, finished in 1960: a three-storey block of pale sandstone with narrow windows in threes, a flat porch of slender piers over two storeys, a low gabled hall rising behind it, and the square stage tower with a round lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leipzig_opera',
  title: 'Leipzig Opera',
  anchor: [12.38146031,51.34051364],
  heading: -77.276,
  description: 'The Leipzig Opera on Augustusplatz, finished in 1960: a three-storey block of pale sandstone with narrow windows in threes, a flat porch of slender piers over two storeys, a low gabled hall rising behind it, and the square stage tower with a round lantern.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -71.6,
    z: -47.2,
    step: 6,
    nx: 25,
    h: [3,2.9,2.8,2.7,2.5,2.4,2.2,2,1.9,1.7,1.5,1.2,0.9,0.6,0.4,0,-0.3,-0.6,-1,-1.4,-1.8,-2.2,-2.6,-2.9,-3.3,2.9,2.8,2.7,2.6,2.5,2.3,2.2,2,1.8,1.6,1.4,1.1,0.9,0.6,0.3,0,-0.4,-0.8,-1.2,-1.6,-1.9,-2.4,-2.8,-3.2,-3.5,2.8,2.7,2.7,2.5,2.4,2.3,2.1,2,1.8,1.5,1.3,1,0.8,0.5,0.2,-0.1,-0.5,-1,-1.4,-1.8,-2.1,-2.6,-3,-3.4,-3.7,2.8,2.7,2.6,2.4,2.3,2.2,2,1.9,1.7,1.4,1.2,0.9,0.7,0.4,0.1,-0.3,-0.7,-1.1,-1.5,-1.9,-2.3,-2.8,-3.2,-3.6,-4,2.7,2.6,2.5,2.3,2.2,2,1.9,1.8,1.6,1.3,1.1,0.8,0.6,0.3,0,-0.4,-0.8,-1.2,-1.7,-2.1,-2.6,-3,-3.5,-3.9,-4.3,2.6,2.5,2.4,2.2,2,1.9,1.8,1.6,1.4,1.2,1,0.7,0.5,0.2,-0.2,-0.6,-1,-1.4,-1.9,-2.4,-2.9,-3.3,-3.8,-4.2,-4.6,2.5,2.3,2.2,2.1,1.9,1.7,1.6,1.4,1.2,1,0.8,0.6,0.3,0,-0.4,-0.8,-1.2,-1.7,-2.2,-2.7,-3.1,-3.6,-4,-4.5,-4.8,2.2,2.1,2,1.9,1.7,1.6,1.4,1.2,1,0.9,0.7,0.4,0.1,-0.1,-0.5,-1,-1.4,-1.9,-2.4,-2.9,-3.3,-3.8,-4.2,-4.7,-5,2,1.9,1.8,1.6,1.5,1.3,1.2,1,0.9,0.8,0.5,0.2,0,-0.4,-0.8,-1.2,-1.6,-2.1,-2.6,-3.1,-3.5,-4,-4.4,-4.8,-5.2,1.8,1.6,1.5,1.3,1.2,1.1,0.9,0.8,0.7,0.5,0.3,0,-0.2,-0.6,-1,-1.4,-1.8,-2.2,-2.7,-3.2,-3.7,-4.1,-4.5,-4.9,-5.3,1.5,1.3,1.2,1.1,1,0.8,0.7,0.6,0.4,0.2,0,-0.2,-0.4,-0.8,-1.2,-1.6,-2,-2.4,-2.8,-3.3,-3.8,-4.2,-4.6,-5,-5.3,1.1,1,0.9,0.8,0.8,0.6,0.5,0.4,0.3,0.1,-0.1,-0.4,-0.7,-1,-1.4,-1.8,-2.1,-2.6,-3,-3.5,-3.9,-4.3,-4.7,-5,-5.3,0.8,0.7,0.6,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.3,-0.6,-0.9,-1.2,-1.6,-1.9,-2.4,-2.8,-3.2,-3.6,-3.9,-4.3,-4.7,-5,-5.3,0.5,0.4,0.3,0.3,0.2,0.1,0.1,0,-0.2,-0.3,-0.6,-0.8,-1.1,-1.4,-1.7,-2.1,-2.5,-2.9,-3.3,-3.7,-4,-4.4,-4.7,-5,-5.3,0.2,0.1,0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.5,-0.8,-1.1,-1.3,-1.6,-1.9,-2.2,-2.7,-3.1,-3.4,-3.8,-4.1,-4.4,-4.7,-5,-5.3,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.4,-0.6,-0.7,-1,-1.3,-1.5,-1.8,-2.1,-2.4,-2.8,-3.2,-3.5,-3.9,-4.2,-4.5,-4.8,-5,-5.3,-0.4,-0.3,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1.2,-1.4,-1.7,-2,-2.3,-2.5,-2.9,-3.3,-3.6,-3.9,-4.3,-4.6,-4.8,-5.1,-5.3]
  }
};

const design = {
  front: 3,
  bury: 1.5,
  tone: { wall: 'd6cfbe', trim: 'ddd6c6', roof: 'b9b6aa', base: 'a9a59a', glass: '4a4f50', door: '5a4632', gold: 'c9a24a' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-17.6,0.2,88.6,64,0] },
      h: 21,
      floors: [5.2,8.3,7.5],
      face: {
        bay: 4.9,
        w: 2.7,
        h: 0.74,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'none',
        glass: '4a4f50',
        frame: '8c7a5c',
        rows: { "0": { bay: 4.9, w: 2.6, h: 0.4, sillAt: 0.42, lights: [3,1], surround: 'none' } }
      },
      faces: {
        "3": {
          bay: 4.9,
          w: 2.7,
          h: 0.74,
          sillAt: 0.12,
          lights: [3,2],
          surround: 'none',
          glass: '4a4f50',
          frame: '8c7a5c',
          rows: { "0": { bay: 4.9, w: 2.6, h: 0.4, sillAt: 0.42, lights: [3,1], surround: 'none' } },
          n: 13
        }
      },
      base: { h: 0.8 },
      cornice: 'modern',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, color: 'bdbab0' }
    },
    {
      of: { rect: [0.5,0.1,31.7,86.4,0] },
      h: 20.4,
      floors: [5.2,8.1,7.1],
      face: {
        bay: 4.9,
        w: 2.7,
        h: 0.74,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'none',
        glass: '4a4f50',
        frame: '8c7a5c',
        rows: { "0": { bay: 4.9, w: 2.6, h: 0.4, sillAt: 0.42, lights: [3,1], surround: 'none' } }
      },
      base: { h: 0.8 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, color: 'bdbab0' }
    },
    {
      of: { rect: [36.8,-31.6,20.6,22.8,0] },
      h: 20.4,
      floors: [5.2,5.2,5,5],
      face: {
        bay: 4.9,
        w: 1.9,
        h: 0.56,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'none',
        glass: '4a4f50',
        frame: '8c7a5c',
        rows: {  }
      },
      base: { h: 0.8 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, color: 'bdbab0' }
    },
    {
      of: { rect: [36.8,31.4,20.6,22.8,0] },
      h: 20.4,
      floors: [5.2,5.2,5,5],
      face: {
        bay: 4.9,
        w: 1.9,
        h: 0.56,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'none',
        glass: '4a4f50',
        frame: '8c7a5c',
        rows: {  }
      },
      base: { h: 0.8 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, color: 'bdbab0' }
    },
    {
      of: { rect: [32,0,12,42,0] },
      h: 20.4,
      floors: [5.2,8.1,7.1],
      face: {
        bay: 4.9,
        w: 2.7,
        h: 0.74,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'none',
        glass: '4a4f50',
        frame: '8c7a5c',
        rows: { "0": { bay: 4.9, w: 2.6, h: 0.4, sillAt: 0.42, lights: [3,1], surround: 'none' } }
      },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, color: 'bdbab0' }
    },
    {
      of: { rect: [44.4,-0.2,13,40.4,0] },
      h: 4.6,
      floors: 1,
      face: { bay: 5, w: 3.4, h: 0.7, sillAt: 0.06, lights: [2,2], surround: 'none' },
      cornice: 'modern',
      roof: { type: 'flat', color: 'cfc9bb' }
    },
    {
      of: { rect: [-13,1,92,41.6,0] },
      y: 20.9,
      h: 6.6,
      floors: [1.2,3.6,1.8],
      face: {
        rows: {
          "0": 'blank',
          "1": { bay: 4.2, w: 2, h: 0.62, sillAt: 0.2, lights: [2,2], surround: 'none', edge: 3 },
          "2": 'blank'
        }
      },
      cornice: 'classical',
      corniceScale: 1,
      roof: { type: 'gable', dir: 0, rise: 4.3, over: 0.5, maxGable: 50, verge: 'coped' }
    },
    {
      of: { rect: [-1,1,33,33,0] },
      y: 27,
      h: 14.6,
      floors: [5,5,4.6],
      face: {
        rows: { "0": 'blank', "1": 'blank', "2": { bay: 3, w: 1.5, h: 0.55, sillAt: 0.2, lights: [1,2], surround: 'none' } }
      },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, color: 'bdbab0' }
    },
    {
      of: { rect: [-64,0.45,4.1,32.5,0] },
      y: 13.1,
      h: 1.3,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', color: 'cfc9bb' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-65.2,0.8,-15.350000000000001,0.85,12.4,0.85,0],[-65.2,0.8,-10.836000000000002,0.85,12.4,0.85,0],[-65.2,0.8,-6.322000000000001,0.85,12.4,0.85,0],[-65.2,0.8,-1.8079999999999998,0.85,12.4,0.85,0],[-65.2,0.8,2.7059999999999995,0.85,12.4,0.85,0],[-65.2,0.8,7.219999999999999,0.85,12.4,0.85,0],[-65.2,0.8,11.734000000000002,0.85,12.4,0.85,0],[-65.2,0.8,16.248,0.85,12.4,0.85,0]]
    },
    { t: 'box', slot: 'base', at: [-64.4,-1.5,0.45], size: [6.4,2.3,35] },
    { t: 'balustrade', mass: 8, edges: [0,2,3], near: 1, y: 1.3, d: -0.12, kind: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 18.708, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 23.222, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 27.736, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 32.25, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 36.764, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 41.278, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    { t: 'relief', mass: 0, edge: 3, x: 45.792, y: 0.9, w: 3.5, h: 11.6, d: 0.06, slot: 'glass', color: '5a5648' },
    {
      t: 'relief',
      near: 1,
      mass: 0,
      edge: 3,
      x: 23.222,
      y: 0.95,
      w: 2.1,
      h: 3.2,
      d: 0.12,
      slot: 'door',
      color: '5a4632'
    },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 32.25, y: 0.95, w: 2.1, h: 3.2, d: 0.12, slot: 'door', color: '5a4632' },
    {
      t: 'relief',
      near: 1,
      mass: 0,
      edge: 3,
      x: 41.278,
      y: 0.95,
      w: 2.1,
      h: 3.2,
      d: 0.12,
      slot: 'door',
      color: '5a4632'
    },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: '8c8471',
      lines: [
        [[-62.05,0.9,-13.692000000000002],[-62.05,12.4,-13.692000000000002],0.06],
        [[-62.05,0.9,-12.492000000000003],[-62.05,12.4,-12.492000000000003],0.06],
        [[-62.05,4.6,-14.842000000000002],[-62.05,4.6,-11.342000000000002],0.07],
        [[-62.05,8.4,-14.842000000000002],[-62.05,8.4,-11.342000000000002],0.07],
        [[-62.05,0.9,-9.178],[-62.05,12.4,-9.178],0.06],
        [[-62.05,0.9,-7.9780000000000015],[-62.05,12.4,-7.9780000000000015],0.06],
        [[-62.05,4.6,-10.328000000000001],[-62.05,4.6,-6.828000000000001],0.07],
        [[-62.05,8.4,-10.328000000000001],[-62.05,8.4,-6.828000000000001],0.07],
        [[-62.05,0.9,-4.664],[-62.05,12.4,-4.664],0.06],
        [[-62.05,0.9,-3.464],[-62.05,12.4,-3.464],0.06],
        [[-62.05,4.6,-5.814],[-62.05,4.6,-2.314],0.07],
        [[-62.05,8.4,-5.814],[-62.05,8.4,-2.314],0.07],
        [[-62.05,0.9,-0.14999999999999997],[-62.05,12.4,-0.14999999999999997],0.06],
        [[-62.05,0.9,1.05],[-62.05,12.4,1.05],0.06],
        [[-62.05,4.6,-1.3],[-62.05,4.6,2.2],0.07],
        [[-62.05,8.4,-1.3],[-62.05,8.4,2.2],0.07],
        [[-62.05,0.9,4.364000000000001],[-62.05,12.4,4.364000000000001],0.06],
        [[-62.05,0.9,5.564],[-62.05,12.4,5.564],0.06],
        [[-62.05,4.6,3.2140000000000004],[-62.05,4.6,6.714],0.07],
        [[-62.05,8.4,3.2140000000000004],[-62.05,8.4,6.714],0.07],
        [[-62.05,0.9,8.878],[-62.05,12.4,8.878],0.06],
        [[-62.05,0.9,10.078],[-62.05,12.4,10.078],0.06],
        [[-62.05,4.6,7.728],[-62.05,4.6,11.228],0.07],
        [[-62.05,8.4,7.728],[-62.05,8.4,11.228],0.07],
        [[-62.05,0.9,13.392000000000001],[-62.05,12.4,13.392000000000001],0.06],
        [[-62.05,0.9,14.592],[-62.05,12.4,14.592],0.06],
        [[-62.05,4.6,12.242],[-62.05,4.6,15.742],0.07],
        [[-62.05,8.4,12.242],[-62.05,8.4,15.742],0.07]
      ]
    },
    { t: 'relief', near: 1, mass: 6, edge: 3, y: 5.2, w: 38, h: 0.75, d: 0.12, color: 'c4bba6' },
    { t: 'turned', at: [-1,2], slot: 'trim', color: 'cfd2cc', n: 14, layers: [[41.6,3],[43.2,3],[43.3,3.9],[43.7,3.9]] },
    { t: 'turned', at: [-1,2], slot: 'glass', color: '7f8c8e', n: 14, layers: [[43.7,2.8],[45.9,2.8]] },
    {
      t: 'turned',
      near: 1,
      at: [-1,2],
      slot: 'trim',
      color: 'cfd2cc',
      n: 14,
      layers: [[45.9,3.3],[46.3,3.3],[46.9,0.3]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-59,1],
      slot: 'trim',
      color: 'b99a55',
      n: 6,
      layers: [[31.8,0.5],[32.9,0.25],[33.5,0.4],[34.1,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-59,-19],
      slot: 'trim',
      color: 'b99a55',
      n: 6,
      layers: [[27.9,0.5],[29,0.25],[29.599999999999998,0.4],[30.2,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-59,21],
      slot: 'trim',
      color: 'b99a55',
      n: 6,
      layers: [[27.9,0.5],[29,0.25],[29.599999999999998,0.4],[30.2,0.05]]
    },
    {
      t: 'wall',
      path: [[51,-17.6],[55.209517756015984,-18.208963739909706],[58.77817459305202,-19.94314575050762],[61.162674857624154,-22.538532541079284],[62,-25.6]],
      h: 3.6,
      thick: 3,
      slot: 'base',
      color: 'bcb6a8'
    },
    {
      t: 'wall',
      path: [[51,17.6],[55.209517756015984,18.208963739909706],[58.77817459305202,19.94314575050762],[61.162674857624154,22.538532541079284],[62,25.6]],
      h: 3.6,
      thick: 3,
      slot: 'base',
      color: 'bcb6a8'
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
