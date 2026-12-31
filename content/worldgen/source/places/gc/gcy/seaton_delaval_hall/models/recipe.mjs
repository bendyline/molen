// Seaton Delaval Hall: Country house of about 1720 by Vanbrugh: a tall dark main hall with a raised pediment, four eight-sided corner turrets and two square stair towers, and two long arcaded wings with pediments and end pavilions round an open forecourt. Heights are estimated from the photographs; the garden portico is drawn from general knowledge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seaton_delaval_hall',
  title: 'Seaton Delaval Hall',
  anchor: [-1.4967971,55.08248204],
  heading: -75.964,
  description: 'Country house of about 1720 by Vanbrugh: a tall dark main hall with a raised pediment, four eight-sided corner turrets and two square stair towers, and two long arcaded wings with pediments and end pavilions round an open forecourt. Heights are estimated from the photographs; the garden portico is drawn from general knowledge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: '918670',
    wall2: 'b5a57f',
    trim: 'a4977c',
    roof: '868a8b',
    roof2: '868a8b',
    base: '8a7e67',
    glass: '59646b',
    door: 'ece9df'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    base: 'stone_limestone',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: { rect: [-28.889,28.576,23.6,19.6,229.75] },
      h: 12.8,
      floors: [2.4,5.2,5.2],
      face: {
        style: 'georgian',
        w: 1.15,
        h: 0.52,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        n: 5,
        rows: { "0": { n: 5, w: 1.1, h: 0.42, lights: [3,2], surround: 'none' } }
      },
      faces: {
        "0": {
          style: 'georgian',
          w: 1.15,
          h: 0.52,
          sillAt: 0.22,
          lights: [3,5],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a4977c',
          n: 13,
          skip: [0,3,4,5,6,7,8,9,12],
          rows: { "0": { n: 13, skip: [0,3,4,5,6,7,8,9,12], w: 1.1, h: 0.42, lights: [3,2], surround: 'none' } }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-25.302,25.539,10.4,11,229.75] },
      y: 0.01,
      h: 13.4,
      floors: [2.4,11],
      face: 'blank',
      faces: {
        "0": {
          style: 'georgian',
          n: 3,
          skip: [1],
          w: 1.2,
          h: 0.25,
          sillAt: 0.05,
          lights: [3,5],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a4977c',
          rows: { "0": null }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-28.889,28.576,11,20.4,229.75] },
      y: 13.4,
      h: 4.2,
      floors: 1,
      face: {
        style: 'georgian',
        n: 3,
        w: 1.2,
        h: 0.62,
        sillAt: 0.12,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', rise: 3, over: 0.3, gables: [0,2] }
    },
    {
      of: { circle: [-12.587,30.498,2.5,8,252.25] },
      y: 0.01,
      h: 13.4,
      floors: [2.4,5.2,5.8],
      face: {
        style: 'georgian',
        w: 1,
        h: 0.52,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        n: 1,
        rows: { "0": null }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-28.699,11.776,2.5,8,252.25] },
      y: 0.01,
      h: 13.4,
      floors: [2.4,5.2,5.8],
      face: {
        style: 'georgian',
        w: 1,
        h: 0.52,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        n: 1,
        rows: { "0": null }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-29.161,44.66,2.5,8,252.25] },
      y: 0.01,
      h: 13.4,
      floors: [2.4,5.2,5.8],
      face: {
        style: 'georgian',
        w: 1,
        h: 0.52,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        n: 1,
        rows: { "0": null }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-45.079,26.166,2.5,8,252.25] },
      y: 0.01,
      h: 13.4,
      floors: [2.4,5.2,5.8],
      face: {
        style: 'georgian',
        w: 1,
        h: 0.52,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        n: 1,
        rows: { "0": null }
      },
      courses: [1],
      base: { h: 0.5, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-19.972,39.109,5.4,7.8,229.75] },
      y: 0.01,
      h: 19.4,
      floors: [4.6,5,4,5.8],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          n: 1,
          w: 1.5,
          h: 0.56,
          lights: [3,5],
          frame: 'efece2',
          surround: 'arch',
          trim: 'a4977c',
          rows: { "0": null, "1": null, "2": null }
        },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.5,
          h: 0.62,
          sillAt: 0.14,
          lights: [3,5],
          frame: 'efece2',
          surround: 'arch',
          trim: 'a4977c',
          rows: { "3": { n: 3, w: 1.1, h: 0.6, sillAt: 0.16, lights: [3,5], surround: 'flat' } }
        }
      },
      courses: [3],
      base: { h: 0.8, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-37.676,18.196,5.4,7.8,229.75] },
      y: 0.01,
      h: 19.4,
      floors: [4.6,5,4,5.8],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          n: 1,
          w: 1.5,
          h: 0.56,
          lights: [3,5],
          frame: 'efece2',
          surround: 'arch',
          trim: 'a4977c',
          rows: { "0": null, "1": null, "2": null }
        },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.5,
          h: 0.62,
          sillAt: 0.14,
          lights: [3,5],
          frame: 'efece2',
          surround: 'arch',
          trim: 'a4977c',
          rows: { "3": { n: 3, w: 1.1, h: 0.6, sillAt: 0.16, lights: [3,5], surround: 'flat' } }
        }
      },
      courses: [3],
      base: { h: 0.8, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.659,38.038,11,4.4,229.75] },
      y: 0.01,
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        head: 'round',
        bay: 2.45,
        w: 1.65,
        h: 0.74,
        sillAt: 0,
        lights: [1,1],
        surround: 'arch',
        trim: 'a2946f',
        glass: '2a2823'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-36.373,14.473],[-31.489,10.338],[-37.186,3.762],[-33.37,0.531],[-36.848,-3.731],[-45.625,3.7]] },
      y: 0.01,
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        head: 'round',
        bay: 2.45,
        w: 1.65,
        h: 0.74,
        sillAt: 0,
        lights: [1,1],
        surround: 'arch',
        trim: 'a2946f',
        glass: '2a2823'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: {
        ring: [[-4.905,37.097],[25.471,7.975],[30.276,13.341],[25.344,18.04],[29.949,24.099],[24.519,28.828],[25.236,32.151],[23.229,35.816],[19.805,36.88],[16.358,36.522],[13.816,38.936],[15.496,40.921],[9.455,46.166],[-0.877,36.438]]
      },
      y: 0.01,
      h: 9.6,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.45,
        w: 1.15,
        h: 0.5,
        sillAt: 0.24,
        lights: [3,4],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a2946f',
        rows: { "0": { bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.24, lights: [3,5], surround: 'flat' } }
      },
      faces: {
        "12": {
          style: 'georgian',
          bay: 2.45,
          w: 1.15,
          h: 0.5,
          sillAt: 0.24,
          lights: [3,4],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a2946f',
          rows: {
            "0": {
              style: 'arched',
              head: 'round',
              bay: 2.45,
              w: 1.65,
              h: 0.74,
              sillAt: 0,
              lights: [1,1],
              surround: 'arch',
              trim: 'a2946f',
              glass: '2a2823'
            }
          }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.15 },
      cornice: 'classical',
      cornerColor: 'a4977c',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-33.317,0.749],[-2.7,-25.302],[-6.964,-30.339],[-8.491,-29.047],[-16.139,-37.771],[-23.389,-31.633],[-20.828,-28.298],[-23.576,-25.972],[-26.87,-26.459],[-29.283,-25.595],[-31.338,-23.069],[-31.978,-21.349],[-31.073,-18.577],[-34.061,-15.916],[-35.87,-18.053],[-38.336,-15.704],[-42.424,-19.449],[-47.027,-15.291],[-36.924,-3.666]]
      },
      y: 0.01,
      h: 9.6,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.45,
        w: 1.15,
        h: 0.5,
        sillAt: 0.24,
        lights: [3,4],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a2946f',
        rows: { "0": { bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.24, lights: [3,5], surround: 'flat' } }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 2.45,
          w: 1.15,
          h: 0.5,
          sillAt: 0.24,
          lights: [3,4],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a2946f',
          rows: {
            "0": {
              style: 'arched',
              head: 'round',
              bay: 2.45,
              w: 1.65,
              h: 0.74,
              sillAt: 0,
              lights: [1,1],
              surround: 'arch',
              trim: 'a2946f',
              glass: '2a2823'
            }
          }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.15 },
      cornice: 'classical',
      cornerColor: 'a4977c',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [13.002,24.82,8.8,9.4,229.75] },
      y: 0.01,
      h: 10,
      floors: [5,5],
      slot: 'wall2',
      face: 'blank',
      faces: {
        "1": {
          style: 'georgian',
          bay: 2.45,
          w: 1.15,
          h: 0.5,
          sillAt: 0.24,
          lights: [3,4],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a2946f',
          rows: {
            "0": {
              style: 'arched',
              n: 3,
              skip: [0,2],
              head: 'round',
              w: 2.1,
              h: 0.74,
              sillAt: 0,
              lights: [1,1],
              surround: 'arch',
              glass: '2a2823'
            }
          }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'gable', rise: 2.7, over: 0.3, gables: [1,3] }
    },
    {
      of: { rect: [-20.596,-14.868,8.8,9.4,229.75] },
      y: 0.01,
      h: 10,
      floors: [5,5],
      slot: 'wall2',
      face: 'blank',
      faces: {
        "3": {
          style: 'georgian',
          bay: 2.45,
          w: 1.15,
          h: 0.5,
          sillAt: 0.24,
          lights: [3,4],
          frame: 'efece2',
          surround: 'flat',
          trim: 'a2946f',
          rows: {
            "0": {
              style: 'arched',
              n: 3,
              skip: [0,2],
              head: 'round',
              w: 2.1,
              h: 0.74,
              sillAt: 0,
              lights: [1,1],
              surround: 'arch',
              glass: '2a2823'
            }
          }
        }
      },
      courses: [1],
      base: { h: 0.5, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'gable', rise: 2.7, over: 0.3, gables: [1,3] }
    },
    {
      of: { ring: [[29.689,13.576],[38.284,5.776],[33.403,0.474],[25.078,8.439]] },
      y: 0.01,
      h: 10.2,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'arched',
        n: 1,
        w: 2,
        h: 0.62,
        sillAt: 0.14,
        lights: [4,8],
        frame: 'efece2',
        surround: 'arch',
        trim: 'a2946f'
      },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      quoins: 'a4977c',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-1.016,-31.051,6.9,10.6,229.75] },
      y: 0.01,
      h: 10.2,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'arched',
        n: 1,
        w: 2,
        h: 0.62,
        sillAt: 0.14,
        lights: [4,8],
        frame: 'efece2',
        surround: 'arch',
        trim: 'a2946f'
      },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      quoins: 'a4977c',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[42.631,37.996],[46.94,33.955],[29.97,13.6],[25.162,17.67]] },
      y: 0.01,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        w: 1.2,
        h: 0.5,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        bay: 3.3
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-23.389,-31.633],[-16.139,-37.771],[-24.197,-46.671],[-29.646,-42.583],[-29.022,-38.132]] },
      y: 0.01,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        w: 1.2,
        h: 0.5,
        sillAt: 0.22,
        lights: [3,5],
        frame: 'efece2',
        surround: 'flat',
        trim: 'a4977c',
        bay: 3.3
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'boxes', near: 1, slot: 'door', color: 'ece9df', at: [[-21.089,2.4,21.973,1.7,3,0.1,229.75]] },
    { t: 'boxes', near: 1, slot: 'glass', color: '3c4448', at: [[-21.028,2.5,21.921,0.8,2.8,0.1,229.75]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '59646b',
      faces: [
        [[-19.785,8.9,23.358],[-19.878,9.627,23.248],[-20.144,10.244,22.933],[-20.543,10.655,22.463],[-21.012,10.8,21.908],[-21.482,10.655,21.353],[-21.88,10.244,20.883],[-22.147,9.627,20.568],[-22.24,8.9,20.458]],
        [[-20.463,5.4,22.557],[-20.505,5.725,22.507],[-20.624,6.001,22.367],[-20.802,6.185,22.156],[-21.012,6.25,21.908],[-21.223,6.185,21.66],[-21.401,6.001,21.449],[-21.52,5.725,21.309],[-21.562,5.4,21.259]]
      ]
    },
    {
      t: 'sheet',
      near: 2,
      slot: 'door',
      color: 'efece2',
      faces: [
        [[-20.659,9.115,22.202],[-19.875,9.815,23.128],[-19.901,9.885,23.097],[-20.684,9.185,22.172]],
        [[-20.767,9.313,22.074],[-20.315,10.525,22.608],[-20.36,10.565,22.555],[-20.812,9.353,22.021]],
        [[-20.925,9.4,21.887],[-20.925,10.8,21.887],[-20.977,10.8,21.826],[-20.977,9.4,21.826]],
        [[-21.09,9.353,21.692],[-21.543,10.565,21.158],[-21.587,10.525,21.105],[-21.135,9.313,21.639]],
        [[-21.218,9.185,21.541],[-22.002,9.885,20.616],[-22.027,9.815,20.585],[-21.244,9.115,21.511]]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8a7e67',
      at: [[-16.94,0,25.666,3.4,3.2,2.4,229.75],[-16.94,12.3,25.666,3.5,1.7,2.4,229.75],[-24.047,0,17.271,3.4,3.2,2.4,229.75],[-24.047,12.3,17.271,3.5,1.7,2.4,229.75]]
    },
    { t: 'column', near: 1, at: [-16.194,26.083], y: 3.2, h: 9.1, r: 0.62, order: 'doric', color: '918670' },
    { t: 'column', near: 1, at: [-17.228,24.862], y: 3.2, h: 9.1, r: 0.62, order: 'doric', color: '918670' },
    { t: 'column', near: 1, at: [-23.301,17.688], y: 3.2, h: 9.1, r: 0.62, order: 'doric', color: '918670' },
    { t: 'column', near: 1, at: [-24.335,16.467], y: 3.2, h: 9.1, r: 0.62, order: 'doric', color: '918670' },
    {
      t: 'boxes',
      near: 3,
      slot: 'wall',
      color: '8d8169',
      at: [[-16.194,4,26.083,1.32,0.5,1.32,229.75],[-16.194,5.3,26.083,1.32,0.5,1.32,229.75],[-16.194,6.6,26.083,1.32,0.5,1.32,229.75],[-16.194,7.9,26.083,1.32,0.5,1.32,229.75],[-16.194,9.2,26.083,1.32,0.5,1.32,229.75],[-16.194,10.5,26.083,1.32,0.5,1.32,229.75],[-17.228,4,24.862,1.32,0.5,1.32,229.75],[-17.228,5.3,24.862,1.32,0.5,1.32,229.75],[-17.228,6.6,24.862,1.32,0.5,1.32,229.75],[-17.228,7.9,24.862,1.32,0.5,1.32,229.75],[-17.228,9.2,24.862,1.32,0.5,1.32,229.75],[-17.228,10.5,24.862,1.32,0.5,1.32,229.75],[-23.301,4,17.688,1.32,0.5,1.32,229.75],[-23.301,5.3,17.688,1.32,0.5,1.32,229.75],[-23.301,6.6,17.688,1.32,0.5,1.32,229.75],[-23.301,7.9,17.688,1.32,0.5,1.32,229.75],[-23.301,9.2,17.688,1.32,0.5,1.32,229.75],[-23.301,10.5,17.688,1.32,0.5,1.32,229.75],[-24.335,4,16.467,1.32,0.5,1.32,229.75],[-24.335,5.3,16.467,1.32,0.5,1.32,229.75],[-24.335,6.6,16.467,1.32,0.5,1.32,229.75],[-24.335,7.9,16.467,1.32,0.5,1.32,229.75],[-24.335,9.2,16.467,1.32,0.5,1.32,229.75],[-24.335,10.5,16.467,1.32,0.5,1.32,229.75]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'a39a86',
      at: [[-18.814,0,20.047,6.96,0.3,6,229.75],[-19.1,0,20.29,6.68,0.6,5.25,229.75],[-19.387,0,20.532,6.4,0.9,4.5,229.75],[-19.673,0,20.774,6.12,1.2,3.75,229.75],[-19.959,0,21.016,5.84,1.5,3,229.75],[-20.245,0,21.259,5.56,1.8,2.25,229.75],[-20.532,0,21.501,5.28,2.1,1.5,229.75],[-20.818,0,21.743,5,2.4,0.75,229.75]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '8a7e67',
      at: [[-17.815,0,23.394,0.6,3.3,2.2,229.75],[-16.171,0,22.395,0.6,2.2,1.8,229.75],[-14.615,0,21.602,0.8,1.5,1.4,229.75],[-21.95,0,18.509,0.6,3.3,2.2,229.75],[-20.694,0,17.053,0.6,2.2,1.8,229.75],[-19.655,0,15.649,0.8,1.5,1.4,229.75]]
    },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 2,
      w: 10.6,
      depth: 5.6,
      h: 11.6,
      n: 4,
      r: 0.58,
      order: 'ionic',
      ped: 0,
      steps: 5,
      color: 'a4977c'
    },
    { t: 'balustrade', near: 2, mass: 0, edges: [0,1,2,3], y: 13, d: -0.35, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 3, edges: 'all', y: 13.6, d: -0.25, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 4, edges: 'all', y: 13.6, d: -0.25, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 5, edges: 'all', y: 13.6, d: -0.25, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 6, edges: 'all', y: 13.6, d: -0.25, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 7, edges: 'all', y: 19.7, d: -0.3, color: 'a4977c' },
    { t: 'balustrade', near: 2, mass: 8, edges: 'all', y: 19.7, d: -0.3, color: 'a4977c' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'a4977c',
      at: [[-21.081,19.4,43.061,0.9,2.2,0.9,229.75],[-24.053,19.4,39.55,0.9,2.2,0.9,229.75],[-15.891,19.4,38.667,0.9,2.2,0.9,229.75],[-18.863,19.4,35.156,0.9,2.2,0.9,229.75],[-38.785,19.4,22.148,0.9,2.2,0.9,229.75],[-41.757,19.4,18.637,0.9,2.2,0.9,229.75],[-33.595,19.4,17.755,0.9,2.2,0.9,229.75],[-36.567,19.4,14.244,0.9,2.2,0.9,229.75]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8a7e67',
      at: [[-26.35,12,35.599,1.5,9,3.4,229.75],[-35.396,12,24.913,1.5,9,3.4,229.75],[9.047,9,36.553,1.4,3.6,2.4,229.75],[24.312,9,23.631,1.4,3.6,2.4,229.75],[-32.951,9,-13.057,1.4,3.6,2.4,229.75],[-16.16,9,-27.272,1.4,3.6,2.4,229.75],[35.353,4.8,27.386,2,3.6,1.2,229.75]]
    },
    {
      t: 'turned',
      near: 1,
      at: [33.385,1.537],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [37.285,5.835],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.293,8.327],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.935,12.32],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.445,-31.874],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.697,-36.301],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.653,-25.865],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.401,-30.292],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10.5,0.42],[11.2,0.42],[11.3,0.16],[11.8,0.44],[12.2,0.2],[12.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [10.418,21.767],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[12.8,0.42],[13.5,0.42],[13.6,0.16],[14.1,0.44],[14.5,0.2],[15,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-18.011,-11.816],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[12.8,0.42],[13.5,0.42],[13.6,0.16],[14.1,0.44],[14.5,0.2],[15,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-1.671,34.726],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-31.961,-1.054],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [1.948,31.263],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-28.145,-4.285],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [5.568,27.8],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-24.329,-7.516],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [16.426,17.411],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-12.88,-17.207],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [20.045,13.948],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-9.064,-20.438],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [23.665,10.485],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-5.248,-23.669],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-11.199,-31.471],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-13.783,-34.524],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-16.109,-37.272],
      n: 6,
      slot: 'trim',
      color: 'a4977c',
      layers: [[10,0.42],[10.7,0.42],[10.8,0.16],[11.3,0.44],[11.7,0.2],[12.2,0.04]]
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
