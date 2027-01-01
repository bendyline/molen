// Lacock Abbey: Lacock Abbey in Wiltshire, a nunnery that became a country house after 1539: a long honey gray south front with three oriel windows and a stone balustrade, the eight-sided tower of William Sharington at its corner, and older ranges around a cloister and a stable court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lacock_abbey',
  title: 'Lacock Abbey',
  anchor: [-2.11713431,51.41480481],
  heading: 3.17983012,
  description: 'Lacock Abbey in Wiltshire, a nunnery that became a country house after 1539: a long honey gray south front with three oriel windows and a stone balustrade, the eight-sided tower of William Sharington at its corner, and older ranges around a cloister and a stable court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.8,
    z: -48.3,
    step: 6,
    nx: 12,
    h: [0.8,0.8,0.6,0.5,0.3,0.2,-0.1,-0.4,-0.6,-0.9,-1.1,-1.3,0.9,0.8,0.6,0.5,0.3,0.2,-0.1,-0.4,-0.6,-0.9,-1.1,-1.3,0.9,0.8,0.7,0.5,0.3,0.2,-0.1,-0.4,-0.6,-0.8,-1.1,-1.3,0.9,0.8,0.7,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.8,-1.1,-1.3,0.9,0.8,0.6,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.8,-1.1,-1.3,0.8,0.7,0.6,0.4,0.3,0.1,-0.1,-0.3,-0.6,-0.8,-1,-1.3,0.8,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-1,-1.3,0.9,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-1,-1.2,0.8,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.5,-0.8,-1,-1.2,0.8,0.6,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.8,-1,-1.1,0.7,0.6,0.4,0.3,0.1,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,0.7,0.6,0.4,0.3,0.1,0,-0.1,-0.3,-0.5,-0.7,-0.8,-1,0.7,0.6,0.4,0.3,0.1,0.1,0,-0.2,-0.4,-0.6,-0.8,-1,0.7,0.5,0.4,0.3,0.1,0.1,0,-0.2,-0.3,-0.6,-0.8,-1,0.6,0.5,0.4,0.3,0.1,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.9,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.8,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.6,-0.8,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.6,-0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b7a88c', trim: 'cdbf9f', roof: '75695a', base: 'a3957b', glass: '46494a', door: '4a3a2a' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.6,39.9,40.6,7.2,0.4] },
      h: 9.9,
      floors: [4.6,5.3],
      face: 'blank',
      faces: {
        "2": {
          style: 'tudor',
          w: 1.35,
          lights: [2,2],
          glass: '46494a',
          trim: 'cdbf9f',
          frame: 'cdbf9f',
          surround: 'flat',
          bay: 4.5
        }
      },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-21.9,38.2,10.6,10.2,0.4] },
      y: 0.02,
      h: 10.9,
      floors: [4.6,6.3],
      face: {
        style: 'tudor',
        w: 1.6,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4.6,
        h: 0.5,
        rows: { "0": { w: 0.8, h: 0.35, sillAt: 0.2 } }
      },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-20.7,22.3,10.6,21.8,0] },
      y: 0.02,
      h: 9.2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [-20.7,22.3,7.4,20,0] },
      y: 9.3,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 33, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 90 }
    },
    {
      of: { rect: [-20.8,-1,11,24.8,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: {
        style: 'tudor',
        w: 1.35,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4.4
      },
      roof: { type: 'gable', pitch: 38, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 90 }
    },
    {
      of: { rect: [0.4,13.4,36,13,0.4] },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: {
        style: 'tudor',
        w: 1.35,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 0 }
    },
    {
      of: { rect: [14.4,30.8,19,20.6,0] },
      y: 0.02,
      h: 9.6,
      floors: [4.9,4.7],
      face: {
        style: 'tudor',
        w: 1.6,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 3.9,
        h: 0.52,
        rows: {
          "0": {
            bay: 5.6,
            w: 2,
            h: 0.56,
            head: 'pointed',
            surround: 'arch',
            trim: 'd8b67f',
            lights: [2,1],
            sillAt: 0.24,
            glass: '33383b'
          }
        }
      },
      faces: { "0": 'blank' },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [14.4,8.8,9.8,24.4,0] },
      y: 0.02,
      h: 9.2,
      floors: [4.9,4.3],
      face: {
        style: 'tudor',
        w: 1.7,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 3.9,
        h: 0.46,
        rows: {
          "0": {
            bay: 5.6,
            w: 2,
            h: 0.56,
            head: 'pointed',
            surround: 'arch',
            trim: 'd8b67f',
            lights: [2,1],
            sillAt: 0.24,
            glass: '33383b'
          }
        }
      },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.6, h: 0.5 } }
    },
    {
      of: { rect: [14.6,21,7,36,0] },
      near: 1,
      y: 9.4,
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 30, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 90 }
    },
    {
      of: { rect: [1.5,39.7,34,5.2,0.4] },
      near: 1,
      y: 9.8,
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 24, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 0 }
    },
    {
      of: { rect: [19.4,-0.5,13.4,12.2,1] },
      y: 0.02,
      h: 7,
      floors: [3.6,3.4],
      face: {
        style: 'tudor',
        w: 1,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 5.4,
        h: 0.45,
        rows: { "0": 'blank' }
      },
      roof: { type: 'gable', pitch: 42, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 0 }
    },
    {
      of: { rect: [14,-21.4,8.2,30,0] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'tudor',
        w: 1.35,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4.2
      },
      roof: { type: 'gable', pitch: 44, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 90 }
    },
    {
      of: { rect: [-0.8,-40,46.6,7.4,0.8] },
      y: 0.02,
      h: 4.8,
      floors: 1,
      face: {
        style: 'tudor',
        w: 1.35,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4.2
      },
      roof: { type: 'gable', pitch: 46, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 0 }
    },
    {
      of: { rect: [-24.2,-28,5.6,21,1.5] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: {
        style: 'tudor',
        w: 1.35,
        lights: [2,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 4.2
      },
      roof: { type: 'gable', pitch: 44, over: 0.25, verge: 'coped', trim: 'b7a88c', dir: 90 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [24.6,44.2],
      deg: 0,
      r: 3.3,
      n: 8,
      h: 15.6,
      stages: [4.6,5,5.6],
      shrink: 0.985,
      color: 'cdbf9f',
      belfry: { n: 1, w: 1.7, h: 2.7, head: 'flat' },
      top: 'flat',
      quoins: false
    },
    {
      near: 1,
      t: 'turned',
      at: [24.6,44.2],
      slot: 'trim',
      color: 'cdbf9f',
      n: 8,
      deg: 22.5,
      layers: [[10.1,3.35],[10.15,3.6],[10.45,3.6],[10.5,3.3]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[27.65,16.55,45.46],[25.86,16.55,47.25],0.13],
        [[27.65,15.5,45.46],[27.65,17.1,45.46],0.2],
        [[26.76,15.6,46.36],[26.76,16.5,46.36],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[25.86,16.55,47.25],[23.34,16.55,47.25],0.13],
        [[25.86,15.5,47.25],[25.86,17.1,47.25],0.2],
        [[24.6,15.6,47.25],[24.6,16.5,47.25],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[23.34,16.55,47.25],[21.55,16.55,45.46],0.13],
        [[23.34,15.5,47.25],[23.34,17.1,47.25],0.2],
        [[22.44,15.6,46.36],[22.44,16.5,46.36],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[21.55,16.55,45.46],[21.55,16.55,42.94],0.13],
        [[21.55,15.5,45.46],[21.55,17.1,45.46],0.2],
        [[21.55,15.6,44.2],[21.55,16.5,44.2],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[21.55,16.55,42.94],[23.34,16.55,41.15],0.13],
        [[21.55,15.5,42.94],[21.55,17.1,42.94],0.2],
        [[22.44,15.6,42.04],[22.44,16.5,42.04],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[23.34,16.55,41.15],[25.86,16.55,41.15],0.13],
        [[23.34,15.5,41.15],[23.34,17.1,41.15],0.2],
        [[24.6,15.6,41.15],[24.6,16.5,41.15],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[25.86,16.55,41.15],[27.65,16.55,42.94],0.13],
        [[25.86,15.5,41.15],[25.86,17.1,41.15],0.2],
        [[26.76,15.6,42.04],[26.76,16.5,42.04],0.1]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'cdbf9f',
      lines: [
        [[27.65,16.55,42.94],[27.65,16.55,45.46],0.13],
        [[27.65,15.5,42.94],[27.65,17.1,42.94],0.2],
        [[27.65,15.6,44.2],[27.65,16.5,44.2],0.1]
      ]
    },
    {
      t: 'turned',
      at: [22.4,41.9],
      slot: 'wall',
      color: 'cdbf9f',
      n: 8,
      layers: [[9,1.25],[17,1.25],[17.05,1.4],[17.3,1.4],[17.9,1.05],[18.4,0.45],[18.6,0.05]]
    },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      x: 8.7,
      y: 2.6,
      w: 3,
      depth: 1.2,
      h: 4.9,
      floors: 1,
      shape: 'cant',
      face: {
        style: 'tudor',
        w: 3.2,
        lights: [4,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 99,
        n: 1,
        h: 0.6,
        edge: 0.1,
        sillAt: 0.22
      },
      roof: { type: 'flat', parapet: 0.8 },
      color: 'cdbf9f'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      x: 24.2,
      y: 2.4,
      w: 6.8,
      depth: 1.8,
      h: 5.1,
      floors: 1,
      shape: 'cant',
      face: {
        style: 'tudor',
        w: 3.2,
        lights: [4,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 99,
        n: 1,
        h: 0.6,
        edge: 0.1,
        sillAt: 0.22
      },
      roof: { type: 'flat', parapet: 0.8 },
      color: 'cdbf9f'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      x: 14.4,
      y: 4.6,
      w: 2,
      depth: 0.5,
      h: 3.2,
      floors: 1,
      shape: 'box',
      face: {
        style: 'tudor',
        w: 1.5,
        lights: [4,2],
        glass: '46494a',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        surround: 'flat',
        bay: 99,
        n: 1,
        h: 0.6,
        edge: 0.1,
        sillAt: 0.22
      },
      roof: { type: 'flat' },
      color: 'cdbf9f',
      near: 1
    },
    { t: 'window', mass: 0, edge: 0, x: 32, y: 4.8, w: 1.5, h: 2.6, lights: [2,2], head: 'flat', near: 1 },
    { t: 'window', mass: 1, edge: 0, x: 6.4, y: 3.2, w: 1.7, h: 3.4, lights: [2,3], head: 'flat' },
    { t: 'door', mass: 0, edge: 0, x: 14.4, w: 1.4, h: 2.7, head: 'ogee', surround: 'hood', near: 1 },
    { t: 'balustrade', mass: 0, edges: [0], y: 9.95, d: -0.2, kind: 'stone', color: 'cdbf9f', near: 1 },
    { t: 'buttresses', mass: 1, edges: [0,3], n: 2, w: 1, d: 0.75, h: 8.6 },
    { t: 'boxes', slot: 'wall', color: 'b7a88c', at: [[-14.6,-0.6,43.9,2,9.4,1.6,0.4],[-0.7,-0.6,43.9,1.4,8.6,1.4,0.4]] },
    {
      t: 'sheet',
      slot: 'glass',
      color: '46494a',
      faces: [
        [[-26.28,4,13.45],[-26.28,4,15.35],[-26.28,6.4,15.35],[-26.28,6.874,15.16],[-26.28,7.271,14.97],[-26.28,7.584,14.78],[-26.28,7.803,14.59],[-26.28,7.9,14.4],[-26.28,7.803,14.21],[-26.28,7.584,14.02],[-26.28,7.271,13.83],[-26.28,6.874,13.64],[-26.28,6.4,13.45]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '46494a',
      faces: [
        [[-26.28,4,26.65],[-26.28,4,28.55],[-26.28,6.4,28.55],[-26.28,6.874,28.36],[-26.28,7.271,28.17],[-26.28,7.584,27.98],[-26.28,7.803,27.79],[-26.28,7.9,27.6],[-26.28,7.803,27.41],[-26.28,7.584,27.22],[-26.28,7.271,27.03],[-26.28,6.874,26.84],[-26.28,6.4,26.65]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4a3a2a',
      faces: [
        [[-26.29,1.4,20],[-26.29,1.4,22],[-26.29,4,22],[-26.29,4.41,21.8],[-26.29,4.754,21.6],[-26.29,5.026,21.4],[-26.29,5.216,21.2],[-26.29,5.3,21],[-26.29,5.216,20.8],[-26.29,5.026,20.6],[-26.29,4.754,20.4],[-26.29,4.41,20.2],[-26.29,4,20]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'cdbf9f',
      faces: [
        [[-26.32,6.4,13.45],[-26.32,6.4,13.15],[-26.32,6.88,13.358],[-26.32,6.8,13.608]],
        [[-26.32,6.8,13.608],[-26.32,6.88,13.358],[-26.32,7.297,13.567],[-26.32,7.147,13.767]],
        [[-26.32,7.147,13.767],[-26.32,7.297,13.567],[-26.32,7.646,13.775],[-26.32,7.438,13.925]],
        [[-26.32,7.438,13.925],[-26.32,7.646,13.775],[-26.32,7.922,13.983],[-26.32,7.668,14.083]],
        [[-26.32,7.668,14.083],[-26.32,7.922,13.983],[-26.32,8.114,14.192],[-26.32,7.829,14.242]],
        [[-26.32,7.829,14.242],[-26.32,8.114,14.192],[-26.32,8.2,14.4],[-26.32,7.9,14.4]],
        [[-26.32,7.9,14.4],[-26.32,8.2,14.4],[-26.32,8.114,14.608],[-26.32,7.829,14.558]],
        [[-26.32,7.829,14.558],[-26.32,8.114,14.608],[-26.32,7.922,14.817],[-26.32,7.668,14.717]],
        [[-26.32,7.668,14.717],[-26.32,7.922,14.817],[-26.32,7.646,15.025],[-26.32,7.438,14.875]],
        [[-26.32,7.438,14.875],[-26.32,7.646,15.025],[-26.32,7.297,15.233],[-26.32,7.147,15.033]],
        [[-26.32,7.147,15.033],[-26.32,7.297,15.233],[-26.32,6.88,15.442],[-26.32,6.8,15.192]],
        [[-26.32,6.8,15.192],[-26.32,6.88,15.442],[-26.32,6.4,15.65],[-26.32,6.4,15.35]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'cdbf9f',
      faces: [
        [[-26.32,6.4,26.65],[-26.32,6.4,26.35],[-26.32,6.88,26.558],[-26.32,6.8,26.808]],
        [[-26.32,6.8,26.808],[-26.32,6.88,26.558],[-26.32,7.297,26.767],[-26.32,7.147,26.967]],
        [[-26.32,7.147,26.967],[-26.32,7.297,26.767],[-26.32,7.646,26.975],[-26.32,7.438,27.125]],
        [[-26.32,7.438,27.125],[-26.32,7.646,26.975],[-26.32,7.922,27.183],[-26.32,7.668,27.283]],
        [[-26.32,7.668,27.283],[-26.32,7.922,27.183],[-26.32,8.114,27.392],[-26.32,7.829,27.442]],
        [[-26.32,7.829,27.442],[-26.32,8.114,27.392],[-26.32,8.2,27.6],[-26.32,7.9,27.6]],
        [[-26.32,7.9,27.6],[-26.32,8.2,27.6],[-26.32,8.114,27.808],[-26.32,7.829,27.758]],
        [[-26.32,7.829,27.758],[-26.32,8.114,27.808],[-26.32,7.922,28.017],[-26.32,7.668,27.917]],
        [[-26.32,7.668,27.917],[-26.32,7.922,28.017],[-26.32,7.646,28.225],[-26.32,7.438,28.075]],
        [[-26.32,7.438,28.075],[-26.32,7.646,28.225],[-26.32,7.297,28.433],[-26.32,7.147,28.233]],
        [[-26.32,7.147,28.233],[-26.32,7.297,28.433],[-26.32,6.88,28.642],[-26.32,6.8,28.392]],
        [[-26.32,6.8,28.392],[-26.32,6.88,28.642],[-26.32,6.4,28.85],[-26.32,6.4,28.55]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'cdbf9f',
      faces: [
        [[-26.34,4,20],[-26.34,4,19.65],[-26.34,4.44,19.875],[-26.34,4.346,20.167]],
        [[-26.34,4.346,20.167],[-26.34,4.44,19.875],[-26.34,4.822,20.1],[-26.34,4.647,20.333]],
        [[-26.34,4.647,20.333],[-26.34,4.822,20.1],[-26.34,5.142,20.325],[-26.34,4.9,20.5]],
        [[-26.34,4.9,20.5],[-26.34,5.142,20.325],[-26.34,5.395,20.55],[-26.34,5.099,20.667]],
        [[-26.34,5.099,20.667],[-26.34,5.395,20.55],[-26.34,5.572,20.775],[-26.34,5.238,20.833]],
        [[-26.34,5.238,20.833],[-26.34,5.572,20.775],[-26.34,5.65,21],[-26.34,5.3,21]],
        [[-26.34,5.3,21],[-26.34,5.65,21],[-26.34,5.572,21.225],[-26.34,5.238,21.167]],
        [[-26.34,5.238,21.167],[-26.34,5.572,21.225],[-26.34,5.395,21.45],[-26.34,5.099,21.333]],
        [[-26.34,5.099,21.333],[-26.34,5.395,21.45],[-26.34,5.142,21.675],[-26.34,4.9,21.5]],
        [[-26.34,4.9,21.5],[-26.34,5.142,21.675],[-26.34,4.822,21.9],[-26.34,4.647,21.667]],
        [[-26.34,4.647,21.667],[-26.34,4.822,21.9],[-26.34,4.44,22.125],[-26.34,4.346,21.833]],
        [[-26.34,4.346,21.833],[-26.34,4.44,22.125],[-26.34,4,22.35],[-26.34,4,22]]
      ]
    },
    { near: 1, t: 'rose', mass: 2, edge: 3, y: 7.3, r: 0.8, petals: 4 },
    {
      near: 1,
      t: 'boxes',
      slot: 'base',
      color: 'cdbf9f',
      at: [[-27,-0.4,21,1.6,1.8,3.4,0],[-27,-0.4,18.4,1.6,1.1,2,0],[-27,-0.4,23.6,1.6,1.1,2,0]]
    },
    {
      t: 'turned',
      at: [-25.2,12.6],
      slot: 'trim',
      color: 'cdbf9f',
      n: 6,
      layers: [[9.9,0.75],[10.4,0.75],[10.450000000000001,0.45],[11.8,0.45],[11.9,0.72],[12.4,0.5],[13,0.12],[13.5,0.02]],
      near: 1
    },
    {
      t: 'turned',
      at: [-25.2,31.8],
      slot: 'trim',
      color: 'cdbf9f',
      n: 6,
      layers: [[9.9,0.75],[10.4,0.75],[10.450000000000001,0.45],[11.8,0.45],[11.9,0.72],[12.4,0.5],[13,0.12],[13.5,0.02]],
      near: 1
    },
    { t: 'buttresses', mass: 6, edges: [1], bay: 5.6, w: 1.1, d: 1.1, h: 5.4 },
    { t: 'boxes', slot: 'wall', color: 'b7a88c', at: [[20.6,-1.2,14.6,3.2,6.6,1.9,0]], near: 1 },
    {
      t: 'turned',
      at: [-12.6,41.4],
      slot: 'trim',
      color: 'c0b08f',
      n: 6,
      layers: [[10,0.62],[11.2,0.62],[11.3,0.36],[13.4,0.36],[13.5,0.55],[13.9,0.55]]
    },
    {
      t: 'turned',
      at: [-8.8,41.4],
      slot: 'trim',
      color: 'c0b08f',
      n: 6,
      layers: [[10,0.62],[11.2,0.62],[11.3,0.36],[14.1,0.36],[14.2,0.55],[14.6,0.55]]
    },
    {
      t: 'turned',
      at: [-7.4,41.4],
      slot: 'trim',
      color: 'c0b08f',
      n: 6,
      layers: [[10,0.62],[11.2,0.62],[11.3,0.36],[14.1,0.36],[14.2,0.55],[14.6,0.55]]
    },
    {
      t: 'turned',
      at: [-1.8,41.4],
      slot: 'trim',
      color: 'c0b08f',
      n: 6,
      layers: [[10,0.62],[11.2,0.62],[11.3,0.36],[13.9,0.36],[14,0.55],[14.4,0.55]]
    },
    {
      t: 'turned',
      at: [21.2,3],
      slot: 'trim',
      color: 'c0b08f',
      n: 6,
      layers: [[9,0.62],[10.2,0.62],[10.3,0.36],[15.1,0.36],[15.2,0.55],[15.6,0.55]]
    },
    {
      t: 'chimneys',
      at: [[18.6,34,13,1,1.5,0],[18.6,21,13.2,1,1.5,0],[11,38.6,13,1,1,0],[-21,6,14,1,1.6,0],[-20.6,-7,13.6,1,1.6,0],[6,13.4,14.4,1.6,1,0],[-10,-40,9.8,1.4,1,0]],
      pots: 0
    },
    {
      t: 'cupola',
      at: [2.4,-40],
      y: 8.2,
      r: 1.1,
      n: 8,
      drum: 1.8,
      rise: 1.2,
      shape: 'bell',
      wins: 4,
      color: 'cdbf9f',
      dome: '75695a'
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
