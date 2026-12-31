// Palace of the Kings of Navarre of Olite: The Royal Palace of Olite in Navarre, about 1400, restored: a crowd of golden stone towers of different heights round a tall square keep with corner turrets, long battlemented walls on tall blind arches, and an eight-sided tower in three battlemented steps with a slate spire. The Parador wing toward the church is shown simply.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_kings_of_navarre_of_olite',
  title: 'Palace of the Kings of Navarre of Olite',
  anchor: [-1.6492904,42.4816229],
  heading: 30.964,
  description: 'The Royal Palace of Olite in Navarre, about 1400, restored: a crowd of golden stone towers of different heights round a tall square keep with corner turrets, long battlemented walls on tall blind arches, and an eight-sided tower in three battlemented steps with a slate spire. The Parador wing toward the church is shown simply.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-44.67,26.11],[-36.29,32.39],[-24.77,17.77],[-15.02,19.88],[-5.36,5.61],[7.11,8.4],[9.79,-8.1],[9.37,-9.65],[14.2,-9.72],[14.2,-11.01],[25.91,-9.04],[27.5,-5.12],[25.35,-3.57],[30.03,3.38],[34.97,-0.35],[38.04,2.17],[47.78,-25.24],[36,-28.19],[36.56,-29.81],[28.4,-31.85],[27.65,-31.4],[27.27,-29.89],[27.65,-28.83],[29.27,-28.27],[23.87,-11.16],[16.47,-12.37],[16.63,-14.26],[15.95,-15.39],[-0.11,-17.31],[0.01,-18.41],[-0.98,-18.33],[0.01,-24.83],[0.91,-24.6],[1.89,-31.09],[-5.58,-32.01],[-6.98,-23.2],[-18.43,-24.3],[-18.2,-26.49],[-19.52,-28.26],[-21.41,-28.41],[-23.07,-26.9],[-23.3,-24.72],[-28.92,-24.68],[-28.92,-28.53],[-31.6,-31.29],[-34.97,-31.32],[-37.65,-28.95],[-37.76,-25.29],[-35.38,-22.6],[-31.72,-22.49],[-32.21,-16.03],[-44.52,-10.44],[-41.49,-3.27],[-37.99,-2.55],[-37.72,-2.97],[-37.19,-2.51],[-37.46,-2.1],[-35.64,0.93],[-35.15,0.89],[-36.21,5.12],[-35.72,5.08],[-36.06,5.8],[-37.88,6.63],[-36.52,8.9],[-37.27,9.35],[-37.61,8.78],[-38.18,9.12],[-38.63,8.37],[-40.14,9.27],[-41.19,16.07],[-45.88,15.54],[-47.39,16.45]],
      holes: [
        [[-26.28,0.7],[-26.66,12.48],[-25,13.54],[-24.17,15.35],[-18.35,16.49],[-17.13,15.51],[-15.78,15.2],[-15.1,0.93]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -51.8,
    z: -36,
    step: 6,
    nx: 19,
    h: [-2.9,-2.8,-2.6,-2.5,-2.4,-2.4,-2.3,-2.4,-2.5,-2.5,-2.6,-2.8,-3.1,-3.3,-3.7,-4,-4.5,-5,-5.5,-2.5,-2.4,-2.2,-2.1,-2,-2,-2,-2,-2.1,-2.2,-2.3,-2.4,-2.7,-2.9,-3.3,-3.7,-4.1,-4.6,-5.1,-2.1,-2,-1.8,-1.7,-1.7,-1.6,-1.6,-1.7,-1.7,-1.8,-1.9,-2,-2.2,-2.5,-2.8,-3.2,-3.7,-4.2,-4.8,-1.6,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1.2,-1.3,-1.4,-1.5,-1.6,-1.8,-2.1,-2.4,-2.8,-3.3,-3.8,-4.4,-1.2,-1.1,-1,-0.9,-0.8,-0.8,-0.7,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.4,-2.9,-3.4,-4,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.4,-0.5,-0.7,-0.9,-1,-1.2,-1.5,-1.9,-2.4,-2.9,-3.5,-0.4,-0.3,-0.1,0,0.1,0.2,0.2,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-1,-1.4,-1.9,-2.4,-3,0.1,0.2,0.4,0.5,0.6,0.7,0.7,0.6,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.5,-0.9,-1.4,-1.8,-2.5,0.6,0.7,0.9,1,1.1,1.1,1.1,1.1,1,0.9,0.7,0.6,0.4,0.1,-0.1,-0.4,-0.9,-1.4,-2,1.1,1.2,1.3,1.4,1.5,1.5,1.5,1.4,1.4,1.3,1.2,0.9,0.8,0.6,0.3,-0.1,-0.6,-1.1,-1.6,1.5,1.6,1.8,1.9,1.9,1.9,1.9,1.8,1.7,1.6,1.5,1.3,1.1,0.9,0.5,0.1,-0.3,-0.8,-1.3,1.9,2,2.1,2.2,2.2,2.2,2.3,2.1,2,1.9,1.8,1.6,1.3,1,0.6,0.3,-0.1,-0.6,-1.1,2.1,2.3,2.4,2.5,2.5,2.5,2.5,2.4,2.3,2.2,1.9,1.7,1.4,1.1,0.7,0.3,-0.1,-0.4,-0.9,2.2,2.4,2.6,2.6,2.7,2.6,2.6,2.6,2.4,2.2,2,1.7,1.5,1.1,0.7,0.3,0,-0.4,-0.7]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'cfab7c',
    wall2: 'd8b88c',
    trim: 'd8b88c',
    roof: '6f7378',
    roof2: 'b98a62',
    base: 'b99467',
    glass: '3a342e',
    door: '5a4430'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'tile_ceramic',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: {
        ring: [[-35,0.8],[-15.1,0.9],[-5.4,5.6],[7.1,8.4],[9.8,-8.1],[15.6,-10],[15.9,-15.4],[-0.1,-17.3],[-1,-18.3],[0,-24.8],[-7,-23.2],[-18.4,-24.3],[-28.9,-24.7],[-31.7,-22.5],[-32.2,-16],[-44.5,-10.4],[-41.5,-3.3],[-38,-2.5]]
      },
      h: 15.6,
      floors: [5,5,5],
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.4, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.6,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: {
        ring: [[-44.7,26.1],[-36.3,32.4],[-26.4,19.8],[-26.4,0.7],[-35.1,0.9],[-36.2,5.1],[-36.6,9],[-40.1,9.3],[-41.2,16.1],[-47.4,16.4]]
      },
      h: 10.8,
      floors: 3,
      face: { style: 'gothic', bay: 4.6, w: 1.2, h: 0.42, head: 'flat', lights: [2,2], surround: 'flat' },
      base: { h: 1 },
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'hip', pitch: 19, slot: 'roof2', color: 'b98a62', over: 0.3 }
    },
    {
      of: { ring: [[-26.6,19.9],[-24.8,17.8],[-15,19.9],[-5.4,5.8],[-7.6,3.9],[-15.4,15.6],[-24.4,14.8],[-26.6,12.8]] },
      h: 9.4,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { ring: [[14.2,-9.8],[26.4,-8.6],[25,-12.6],[15.7,-14.2]] },
      y: 5,
      h: 5.6,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 0.9, gap: 0.675, h: 1, t: 0.45 } }
    },
    {
      of: { ring: [[25.4,-3.6],[30,3.4],[35,-0.3],[38,2.2],[47.8,-25.2],[36,-28.2],[29.3,-28.3],[25.6,-9]] },
      h: 9.8,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [-13,-8.4,28,14.6,1] },
      y: 14,
      h: 11,
      floors: [5,6],
      face: {
        style: 'gothic',
        bay: 6.5,
        w: 0.9,
        h: 0.24,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.5, color: 'b89b74' }
    },
    {
      of: { rect: [-16.6,-11.6,9.4,9.4,1] },
      y: 14,
      h: 18.4,
      floors: [4,4,4],
      face: {
        style: 'gothic',
        bay: 9,
        w: 0.8,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.7,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1.1, gap: 0.8250000000000001, h: 1.3, t: 0.45 } }
    },
    {
      of: { rect: [-9.6,-9.6,5.2,7,1] },
      y: 24,
      h: 4.8,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 0.8, gap: 0.6000000000000001, h: 0.8, t: 0.45 } }
    },
    {
      of: { ring: [[0.2,-17],[1.9,-31.1],[-5.6,-32],[-7.4,-17]] },
      y: 0.02,
      h: 17.4,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 2.4, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { circle: [-20.7,-25.4,3.1,8,22.5] },
      y: 0.02,
      h: 11.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [37.4,-5.6,11,10.4,20] },
      y: 0.02,
      h: 22.8,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 6,
        w: 1.2,
        h: 0.2,
        sillAt: 0.5,
        head: 'round',
        lights: [2,1],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [34.2,-23.6,9.2,8.4,12] },
      y: 0.02,
      h: 22.6,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 6,
        w: 1.2,
        h: 0.2,
        sillAt: 0.5,
        head: 'round',
        lights: [2,1],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [12,3.4,6.4,6.4,8] },
      y: 0.02,
      h: 18.2,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [-40.4,27,6.4,6.4,38] },
      y: 0.02,
      h: 15.4,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { rect: [-39.6,-8.4,6.2,6.2,-24] },
      y: 0.02,
      h: 18.6,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { circle: [-33.4,-26.8,5.1,8,22.5] },
      y: 0.02,
      h: 17.4,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 4,
        w: 0.9,
        h: 0.3,
        sillAt: 0.5,
        head: 'pointed',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 2, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.8,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 1, gap: 0.75, h: 1.1, t: 0.45 } }
    },
    {
      of: { circle: [-33.4,-26.8,4.05,8,22.5] },
      y: 17.4,
      h: 4.4,
      floors: 1,
      face: { style: 'gothic', bay: 3, n: 1, w: 0.9, h: 0.42, head: 'pointed', lights: [2,2], surround: 'none' },
      base: false,
      cornice: 'corbel',
      corniceScale: 1.3,
      corniceColor: 'b99467',
      roof: { type: 'flat', parapet: 0.9, color: 'b89b74', crenel: { w: 0.7, gap: 0.5249999999999999, h: 0.8, t: 0.45 } }
    },
    {
      of: { circle: [-33.4,-26.8,2.7,8,22.5] },
      y: 21.6,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 3, n: 1 },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b99467',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [8.3,-13.4,3.2,8,22.5] },
      y: 0.02,
      h: 19.6,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 8,
        w: 0.9,
        h: 0.2,
        sillAt: 0.5,
        head: 'flat',
        lights: [2,2],
        surround: 'none',
        glass: '3a332c'
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 1.1,
      corniceColor: 'b99467',
      roof: { type: 'flat' }
    },
    { of: 'plan', grow: 3, hidden: true, h: 0.5, y: 0.02 }
  ],
  parts: [
    {
      t: 'turned',
      at: [-33.4,-26.8],
      slot: 'roof',
      color: '6f7378',
      n: 8,
      deg: 22.5,
      capBottom: true,
      layers: [[24.9,3.136],[25.4,2.6879999999999997],[31.299999999999997,0.04]]
    },
    { near: 1, t: 'finial', at: [-33.4,31.199999999999996,-26.8], h: 1.6, kind: 'ball', color: '6a655c' },
    {
      t: 'turned',
      at: [8.3,-13.4],
      slot: 'roof',
      color: '6f7378',
      n: 8,
      deg: 22.5,
      capBottom: true,
      layers: [[19.6,3.5840000000000005],[20.1,3.072],[24.6,0.04]]
    },
    { near: 1, t: 'finial', at: [8.3,24.5,-13.4], h: 1.6, kind: 'ball', color: '6a655c' },
    {
      t: 'turned',
      at: [28.4,-30.2],
      slot: 'roof',
      color: '6f7378',
      n: 8,
      deg: 22.5,
      capBottom: true,
      layers: [[14.6,1.9040000000000001],[15.1,1.632],[18.6,0.04]]
    },
    { near: 1, t: 'finial', at: [28.4,18.5,-30.2], h: 1.6, kind: 'ball', color: '6a655c' },
    {
      t: 'turned',
      at: [-3.2,3.2],
      slot: 'roof',
      color: '6f7378',
      n: 8,
      deg: 22.5,
      capBottom: true,
      layers: [[21.6,2.24],[22.1,1.92],[26.200000000000003,0.04]]
    },
    { near: 1, t: 'finial', at: [-3.2,26.1,3.2], h: 1.6, kind: 'ball', color: '6a655c' },
    {
      t: 'turned',
      at: [28.4,-30.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1.5,1.6],[14.6,1.6]]
    },
    {
      t: 'turned',
      at: [28.4,-30.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[-1.5,1.75],[13.8,1.75],[14.1,1.95],[14.7,1.95]],
      near: 2
    },
    {
      t: 'turned',
      at: [-3.2,3.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,1.9],[21.6,1.9]]
    },
    {
      t: 'turned',
      at: [-3.2,3.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[-1,2],[20.8,2],[21.1,2.25],[21.7,2.25]],
      near: 2
    },
    {
      t: 'turned',
      at: [-21.22,-16.38],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[28.8,0.5],[30.4,1.25],[35,1.25]]
    },
    {
      t: 'turned',
      at: [-21.22,-16.38],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[28,0.25],[29,0.8],[30.3,1.45],[35.2,1.45]],
      near: 1
    },
    {
      t: 'turned',
      at: [-11.82,-16.22],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[28.8,0.5],[30.4,1.25],[35,1.25]]
    },
    {
      t: 'turned',
      at: [-11.82,-16.22],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[28,0.25],[29,0.8],[30.3,1.45],[35.2,1.45]],
      near: 1
    },
    {
      t: 'turned',
      at: [-11.98,-6.82],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[28.8,0.5],[30.4,1.25],[35,1.25]]
    },
    {
      t: 'turned',
      at: [-11.98,-6.82],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[28,0.25],[29,0.8],[30.3,1.45],[35.2,1.45]],
      near: 1
    },
    {
      t: 'turned',
      at: [-21.38,-6.98],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[28.8,0.5],[30.4,1.25],[35,1.25]]
    },
    {
      t: 'turned',
      at: [-21.38,-6.98],
      slot: 'wall',
      color: 'cfab7c',
      n: 14,
      deg: 0,
      layers: [[28,0.25],[29,0.8],[30.3,1.45],[35.2,1.45]],
      near: 1
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'cfab7c',
      at: [[-20.02,35.18,-16.38,0.6,0.7,0.6,0],[-20.62,35.18,-15.34,0.6,0.7,0.6,60],[-21.82,35.18,-15.34,0.6,0.7,0.6,120],[-22.42,35.18,-16.38,0.6,0.7,0.6,180],[-21.82,35.18,-17.42,0.6,0.7,0.6,240],[-20.62,35.18,-17.42,0.6,0.7,0.6,300]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'cfab7c',
      at: [[-10.62,35.18,-16.22,0.6,0.7,0.6,0],[-11.22,35.18,-15.18,0.6,0.7,0.6,60],[-12.42,35.18,-15.18,0.6,0.7,0.6,120],[-13.02,35.18,-16.22,0.6,0.7,0.6,180],[-12.42,35.18,-17.26,0.6,0.7,0.6,240],[-11.22,35.18,-17.26,0.6,0.7,0.6,300]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'cfab7c',
      at: [[-10.78,35.18,-6.82,0.6,0.7,0.6,0],[-11.38,35.18,-5.78,0.6,0.7,0.6,60],[-12.58,35.18,-5.78,0.6,0.7,0.6,120],[-13.18,35.18,-6.82,0.6,0.7,0.6,180],[-12.58,35.18,-7.86,0.6,0.7,0.6,240],[-11.38,35.18,-7.86,0.6,0.7,0.6,300]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'cfab7c',
      at: [[-20.18,35.18,-6.98,0.6,0.7,0.6,0],[-20.78,35.18,-5.94,0.6,0.7,0.6,60],[-21.98,35.18,-5.94,0.6,0.7,0.6,120],[-22.58,35.18,-6.98,0.6,0.7,0.6,180],[-21.98,35.18,-8.02,0.6,0.7,0.6,240],[-20.78,35.18,-8.02,0.6,0.7,0.6,300]]
    },
    {
      t: 'turned',
      at: [41.8,0.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[0,1.748],[29.200000000000003,1.748],[29.3,2.242],[30.6,2.242]]
    },
    {
      t: 'turned',
      at: [41.8,0.2],
      slot: 'wall',
      color: 'cfab7c',
      n: 16,
      deg: 0,
      layers: [[0,1.9],[27.200000000000003,1.9],[27.900000000000002,2.432],[30.6,2.432]],
      near: 1
    },
    {
      t: 'turned',
      at: [41.6,-23.4],
      slot: 'wall',
      color: 'cfab7c',
      n: 4,
      deg: 57,
      capBottom: false,
      layers: [[0,2.7600000000000002],[27,2.7600000000000002],[27.099999999999998,3.54],[28.4,3.54]]
    },
    {
      t: 'turned',
      at: [41.6,-23.4],
      slot: 'wall',
      color: 'cfab7c',
      n: 4,
      deg: 57,
      layers: [[0,3],[25,3],[25.7,3.84],[28.4,3.84]],
      near: 1
    },
    {
      near: 1,
      t: 'turned',
      at: [1,-3.4],
      slot: 'wall',
      color: 'cfab7c',
      n: 16,
      deg: 0,
      layers: [[24.5,1.1],[25.200000000000003,1.1],[25.900000000000002,1.4080000000000001],[28.6,1.4080000000000001]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.6,-13.6],
      slot: 'wall',
      color: 'cfab7c',
      n: 16,
      deg: 0,
      layers: [[24.5,1.3],[24.8,1.3],[25.5,1.6640000000000001],[28.2,1.6640000000000001]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-25.4,-13.6],
      slot: 'wall',
      color: 'cfab7c',
      n: 16,
      deg: 0,
      layers: [[24.5,1.3],[24.8,1.3],[25.5,1.6640000000000001],[28.2,1.6640000000000001]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-31.21,-24.61],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[21.6,0.5],[26,0.5]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-31.21,-24.61],
      slot: 'wall',
      color: 'cfab7c',
      n: 10,
      deg: 0,
      layers: [[21.6,0.62],[25.8,0.62],[26,0.75],[26.5,0.75]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-35.59,-24.61],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[21.6,0.5],[26,0.5]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-35.59,-24.61],
      slot: 'wall',
      color: 'cfab7c',
      n: 10,
      deg: 0,
      layers: [[21.6,0.62],[25.8,0.62],[26,0.75],[26.5,0.75]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-35.59,-28.99],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[21.6,0.5],[26,0.5]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-35.59,-28.99],
      slot: 'wall',
      color: 'cfab7c',
      n: 10,
      deg: 0,
      layers: [[21.6,0.62],[25.8,0.62],[26,0.75],[26.5,0.75]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-31.21,-28.99],
      slot: 'wall',
      color: 'cfab7c',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[21.6,0.5],[26,0.5]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-31.21,-28.99],
      slot: 'wall',
      color: 'cfab7c',
      n: 10,
      deg: 0,
      layers: [[21.6,0.62],[25.8,0.62],[26,0.75],[26.5,0.75]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'd8b88c',
      at: [[33.2,11.6,-28.7,3,0.5,1.8,-192],[33.2,16.8,-28.7,3,0.6,1.8,-192]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '4a4038', at: [[33.28,12.1,-28.31,2.2,4.7,0.5,-192]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8b88c',
      lines: [
        [[34.33,12,-29.65],[34.33,16.9,-29.65],0.12],
        [[33.49,12,-29.48],[33.49,16.9,-29.48],0.12],
        [[32.61,12,-29.29],[32.61,16.9,-29.29],0.12],
        [[31.78,12,-29.11],[31.78,16.9,-29.11],0.12]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '6f7378',
      faces: [
        [[34.63,17.4,-30.13],[31.31,17.4,-29.42],[33.32,19.8,-28.11]],
        [[31.31,17.4,-29.42],[31.7,17.4,-27.56],[33.32,19.8,-28.11]],
        [[35.03,17.4,-28.27],[34.63,17.4,-30.13],[33.32,19.8,-28.11]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'd8b88c',
      at: [[39.3,11.6,-26,3,0.5,1.8,-102],[39.3,16.8,-26,3,0.6,1.8,-102]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '4a4038', at: [[38.91,12.1,-25.92,2.2,4.7,0.5,-102]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8b88c',
      lines: [
        [[40.25,12,-24.87],[40.25,16.9,-24.87],0.12],
        [[40.08,12,-25.71],[40.08,16.9,-25.71],0.12],
        [[39.89,12,-26.59],[39.89,16.9,-26.59],0.12],
        [[39.71,12,-27.42],[39.71,16.9,-27.42],0.12]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '6f7378',
      faces: [
        [[40.73,17.4,-24.57],[40.02,17.4,-27.89],[38.71,19.8,-25.88]],
        [[40.02,17.4,-27.89],[38.16,17.4,-27.5],[38.71,19.8,-25.88]],
        [[38.87,17.4,-24.17],[40.73,17.4,-24.57],[38.71,19.8,-25.88]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'd8b88c',
      at: [[29,11.6,-22,3,0.5,1.8,-282],[29,16.8,-22,3,0.6,1.8,-282]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '4a4038', at: [[29.39,12.1,-22.08,2.2,4.7,0.5,-282]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8b88c',
      lines: [
        [[28.05,12,-23.13],[28.05,16.9,-23.13],0.12],
        [[28.22,12,-22.29],[28.22,16.9,-22.29],0.12],
        [[28.41,12,-21.41],[28.41,16.9,-21.41],0.12],
        [[28.59,12,-20.58],[28.59,16.9,-20.58],0.12]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '6f7378',
      faces: [
        [[27.57,17.4,-23.43],[28.28,17.4,-20.11],[29.59,19.8,-22.12]],
        [[28.28,17.4,-20.11],[30.14,17.4,-20.5],[29.59,19.8,-22.12]],
        [[29.43,17.4,-23.83],[27.57,17.4,-23.43],[29.59,19.8,-22.12]]
      ]
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 6,
      x: 3.2,
      y: 0.2,
      w: 4.4,
      h: 11.6,
      head: 'round',
      lights: [1,1],
      glass: '8f7250',
      trim: 'cfab7c'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 6,
      x: 9.2,
      y: 0.2,
      w: 4.4,
      h: 11.6,
      head: 'round',
      lights: [1,1],
      glass: '8f7250',
      trim: 'cfab7c'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 11,
      x: 4.4,
      y: 6.5,
      w: 3,
      h: 6,
      head: 'pointed',
      lights: [1,1],
      glass: '4a3c2c',
      trim: 'cfab7c'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 11,
      x: 9.6,
      y: 6.5,
      w: 3,
      h: 6,
      head: 'pointed',
      lights: [1,1],
      glass: '4a3c2c',
      trim: 'cfab7c'
    },
    {
      near: 1,
      t: 'window',
      mass: 5,
      edge: 0,
      x: 6,
      y: 3,
      w: 3.4,
      h: 5.4,
      head: 'pointed',
      lights: [3,3],
      trim: 'd8b88c'
    },
    {
      near: 1,
      t: 'window',
      mass: 5,
      edge: 0,
      x: 14,
      y: 3,
      w: 3.4,
      h: 5.4,
      head: 'pointed',
      lights: [3,3],
      trim: 'd8b88c'
    },
    {
      near: 1,
      t: 'window',
      mass: 5,
      edge: 0,
      x: 22,
      y: 3,
      w: 3.4,
      h: 5.4,
      head: 'pointed',
      lights: [3,3],
      trim: 'd8b88c'
    },
    {
      near: 1,
      t: 'arcade',
      mass: 0,
      edge: 2,
      depth: 0,
      y: 9.4,
      h: 6,
      n: 4,
      open: 4.4,
      head: 'pointed',
      thick: 0.6,
      color: 'cfab7c'
    },
    { near: 1, t: 'door', mass: 1, edge: 1, w: 2.8, h: 4, head: 'round', color: '5a4430' },
    {
      t: 'turned',
      at: [-39,-20],
      slot: 'base',
      color: 'b99467',
      n: 6,
      deg: 0,
      capBottom: false,
      layers: [[-1,2.5],[6.4,0.3]]
    },
    {
      t: 'turned',
      at: [-39,-20],
      slot: 'base',
      color: 'b99467',
      n: 14,
      deg: 0,
      layers: [[-1,2.8],[2.4,2.8],[4.4,2.3],[5.8,1.4],[6.8,0.2]],
      near: 1
    },
    { t: 'flag', at: [-16.6,33,-11.6], h: 7.5, color: 'c22f35' },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: 'c9c6bf',
      lines: [[[-20.4,35,-15],[-20.4,40.4,-15],0.06],[[-12.6,35,-8.4],[-12.6,40.6,-8.4],0.06]]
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
