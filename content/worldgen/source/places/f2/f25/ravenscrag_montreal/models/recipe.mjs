// Ravenscrag, Montreal: Ravenscrag, the stone villa Hugh Allan built in the 1860s on the flank of Mount Royal, later the Allan Memorial Institute: a tall belvedere tower with a deep cornice between a gabled pavilion and a block with round dormers, green copper roofs, and plain hospital wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ravenscrag_montreal',
  title: 'Ravenscrag, Montreal',
  anchor: [-73.58248726,45.5060342],
  heading: 17.879,
  description: 'Ravenscrag, the stone villa Hugh Allan built in the 1860s on the flank of Mount Royal, later the Allan Memorial Institute: a tall belvedere tower with a deep cornice between a gabled pavilion and a block with round dormers, green copper roofs, and plain hospital wings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[37.19,64.44],[36.84,46.97],[-18.31,48.48],[-17.81,65.69]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  bury: 1,
  tone: { wall: '8d8175', trim: 'bdb1a2', roof: '93b8a4', base: '7a7066', door: '4a3c2e', glass: '2e3338' },
  mat: { wall: 'stone_drywall', roof: 'metal_copper', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [33.8,-2.7,18.4,28.6,0] },
      y: -8.6,
      h: 2.5999999999999996,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [33.8,-2.7,18.4,28.6,0] },
      y: -6,
      h: 10.6,
      floors: [5.8,4.8],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.25,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2'
      },
      cornice: 'classical',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: [1],
      faces: {
        "1": {
          style: 'arched',
          bay: 3.9,
          w: 1.25,
          h: 0.6,
          sillAt: 0.22,
          lights: [2,2],
          frame: '6f6258',
          glass: '2e3338',
          trim: 'bdb1a2',
          rows: {
            "1": {
              style: 'arched',
              bay: 3.9,
              w: 1.5,
              h: 0.56,
              sillAt: 0.22,
              lights: [2,2],
              frame: '6f6258',
              glass: '2e3338',
              trim: 'bdb1a2',
              surround: 'pediment',
              head: 'flat'
            }
          }
        }
      },
      roof: { type: 'hip', pitch: 24, over: 0.7, color: '93b8a4', trim: 'bdb1a2', deck: false }
    },
    {
      of: { rect: [34.85,19.225,21.1,15.55,0] },
      y: -8.6,
      h: 2.5999999999999996,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [34.85,19.225,21.1,15.55,0] },
      y: -6,
      h: 12.4,
      floors: [5.6,4.4,2.4],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.25,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2'
      },
      cornice: 'none',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: [1],
      faces: { "1": 'blank' },
      roof: {
        type: 'gable',
        pitch: 28,
        dir: 0,
        over: 0.95,
        color: '93b8a4',
        trim: 'bdb1a2',
        verge: 'board',
        vergeOut: 0.95,
        gables: [1]
      }
    },
    {
      of: { rect: [30.275,31.05,18.95,8.3,0] },
      y: -8,
      h: 2.2,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [30.275,31.05,18.95,8.3,0] },
      y: -5.8,
      h: 6.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.1,
        w: 1.35,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2'
      },
      cornice: 'classical',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: false,
      roof: { type: 'flat', parapet: 0.5, coping: 'bdb1a2' }
    },
    {
      of: { rect: [29.35,37,12.7,4,0] },
      y: -8,
      h: 2.2,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [29.35,37,12.7,4,0] },
      y: -5.8,
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.25,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2'
      },
      cornice: 'classical',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: false,
      roof: { type: 'flat', parapet: 0.4, coping: 'bdb1a2' }
    },
    {
      of: { rect: [42.65,-0.9,8.5,8.6,0] },
      y: -8.6,
      h: 2.5999999999999996,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [42.65,-0.9,8.5,8.6,0] },
      y: -6,
      h: 18.099999999999998,
      floors: [6,5.6,6.5],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2',
        n: 1
      },
      faces: { "1": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [42.65,-0.9,8.5,8.6,0] },
      y: 12.159999999999998,
      h: 5.4,
      floors: 1,
      color: 'a99f93',
      face: {
        style: 'arched',
        bay: 2.15,
        w: 1.3,
        h: 0.72,
        sillAt: 0.14,
        lights: [2,3],
        frame: '6f6258',
        glass: '8b979a',
        trim: 'bdb1a2',
        n: 3,
        edge: 1
      },
      cornice: 'none',
      base: { h: 0.35, out: 0.2, color: 'bdb1a2' },
      quoins: 'bdb1a2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [44.25,7.4,3.3,8.2,0] },
      y: -6,
      h: 5.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'bdb1a2',
      skip: [1],
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17,-11.7,15.6,10.6,0] },
      y: -5.5,
      h: 2.9,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [17,-11.7,15.6,10.6,0] },
      y: -2.6,
      h: 10,
      floors: 3,
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.15,
        h: 0.56,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2',
        head: 'segment'
      },
      cornice: 'classical',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: false,
      roof: { type: 'hip', pitch: 20, over: 0.9, color: '93b8a4', trim: 'bdb1a2' }
    },
    {
      of: { ring: [[13.3,-16.8],[27.3,-16.8],[26.4,-24.2],[23.5,-24.2],[23.5,-28.3],[13.3,-27.9]] },
      y: -6,
      h: 3.3,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[13.3,-16.8],[27.3,-16.8],[26.4,-24.2],[23.5,-24.2],[23.5,-28.3],[13.3,-27.9]] },
      y: -2.7,
      h: 7.4,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.55,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2',
        head: 'flat'
      },
      cornice: 'classical',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: 'bdb1a2',
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: [1],
      roof: { type: 'flat', parapet: 0.6, color: '5f7f6c', coping: 'bdb1a2' }
    },
    {
      of: { rect: [7.8,9.15,34,13.5,0] },
      y: -4.5,
      h: 2.1,
      color: 'a39a8e',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.8,9.15,34,13.5,0] },
      y: -2.4,
      h: 10,
      floors: 3,
      color: 'a39a8e',
      face: { style: 'georgian', bay: 3.1, w: 1.3, h: 0.5, lights: [2,2], frame: 'cfcbc2', trim: 'bdb1a2', sill: false },
      cornice: 'band',
      corniceColor: 'd8d5cc',
      base: false,
      roof: { type: 'flat', parapet: 0.4, color: '7d6f64', coping: 'e2e0da' }
    },
    {
      of: { ring: [[-23.9,-13.4],[-9.1,-13.4],[-8.9,2],[-8.9,38.6],[-21.8,39.2],[-22.6,23.4]] },
      y: -2.6,
      h: 1.2000000000000002,
      color: 'a39a8e',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-23.9,-13.4],[-9.1,-13.4],[-8.9,2],[-8.9,38.6],[-21.8,39.2],[-22.6,23.4]] },
      h: 10,
      floors: 3,
      color: 'a39a8e',
      face: { style: 'georgian', bay: 3.1, w: 1.3, h: 0.5, lights: [2,2], frame: 'cfcbc2', trim: 'bdb1a2', sill: false },
      cornice: 'band',
      corniceColor: 'd8d5cc',
      base: false,
      roof: { type: 'flat', parapet: 0.4, color: '7d6f64', coping: 'e2e0da' }
    },
    {
      of: { rect: [-5.8,8.3,7.2,7.4,0] },
      y: 7.8,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'dcdad4',
      roof: { type: 'flat', parapet: 0.2, color: 'dfe0de' }
    },
    {
      of: { ring: [[-50.6,-39.1],[-18.1,-39.5],[-17.8,-32.4],[-11.8,-31.3],[-11.2,-20.4],[-21,-16],[-49.9,-15.3]] },
      y: -2,
      h: 2.6,
      color: 'a39a8e',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-50.6,-39.1],[-18.1,-39.5],[-17.8,-32.4],[-11.8,-31.3],[-11.2,-20.4],[-21,-16],[-49.9,-15.3]] },
      y: 0.6,
      h: 8.6,
      floors: 2,
      color: 'a39a8e',
      face: { style: 'georgian', bay: 3.1, w: 1.3, h: 0.5, lights: [2,2], frame: 'cfcbc2', trim: 'bdb1a2', sill: false },
      cornice: 'band',
      corniceColor: 'd8d5cc',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 3, over: 0.3, color: 'c3cbd1', gableColor: 'a39a8e', maxGable: 30 }
    },
    {
      of: 'plan',
      y: -8,
      h: 4.4,
      color: 'a39a8e',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: -3.6,
      h: 13.2,
      floors: 4,
      color: 'a39a8e',
      face: { style: 'georgian', bay: 3.1, w: 1.3, h: 0.5, lights: [2,2], frame: 'cfcbc2', trim: 'bdb1a2', sill: false },
      cornice: 'band',
      corniceColor: 'd8d5cc',
      base: false,
      roof: { type: 'flat', parapet: 0.5, color: '5b5a5c', coping: 'd8d5cc' }
    },
    {
      of: { ring: [[-14.3,-57],[-3.5,-56.4],[-4.8,-31.9],[-15.8,-33.2]] },
      y: -6,
      h: 3.2,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-14.3,-57],[-3.5,-56.4],[-4.8,-31.9],[-15.8,-33.2]] },
      y: -2.8,
      h: 6.4,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.25,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2',
        head: 'segment'
      },
      cornice: 'eaves',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: false,
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: false,
      roof: { type: 'hip', pitch: 30, over: 0.5, color: '5f7f6c', trim: 'bdb1a2' }
    },
    {
      of: { ring: [[-3.6,-56.4],[8.75,-55.6],[6.8,-31.1],[-4.8,-31.9]] },
      y: -7,
      h: 3.6,
      color: '7a7066',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-3.6,-56.4],[8.75,-55.6],[6.8,-31.1],[-4.8,-31.9]] },
      y: -3.4,
      h: 5.8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.25,
        h: 0.6,
        sillAt: 0.22,
        lights: [2,2],
        frame: '6f6258',
        glass: '2e3338',
        trim: 'bdb1a2',
        head: 'segment'
      },
      cornice: 'eaves',
      dentils: true,
      corniceColor: 'bdb1a2',
      quoins: false,
      base: { h: 1, out: 0.12, color: '7a7066' },
      courses: false,
      roof: { type: 'hip', pitch: 30, over: 0.5, color: '5f7f6c', trim: 'bdb1a2' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 6.7250000000000005,
      y: 1.5,
      w: 1.5,
      h: 3.2,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 8.825000000000001,
      y: 1.5,
      w: 1.5,
      h: 3.2,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 6.275,
      y: 6.6,
      w: 1.15,
      h: 2.5,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 7.775,
      y: 6.6,
      w: 1.15,
      h: 2.5,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 9.275,
      y: 6.6,
      w: 1.15,
      h: 2.5,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 6.625,
      y: 10.9,
      w: 0.8,
      h: 1.35,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 7.775,
      y: 10.9,
      w: 0.8,
      h: 1.75,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 8.925,
      y: 10.9,
      w: 0.8,
      h: 1.35,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    { t: 'bands', mass: 3, edges: [0,2], ys: [11.7], h: 0.65, out: 0.4, color: 'bdb1a2' },
    {
      t: 'boxes',
      color: 'bdb1a2',
      at: [[45.5,5.699999999999999,26.15,1.9,0.6,0.5,-90],[45.5,5.699999999999999,12.35,1.9,0.6,0.5,-90]],
      near: 1
    },
    {
      t: 'boxes',
      color: 'bdb1a2',
      at: [[45.58,-0.09999999999999964,21.75,0.42,3.4,0.36,-90],[45.58,-0.09999999999999964,16.75,0.42,3.4,0.36,-90],[45.75,-0.2999999999999998,19.25,5.8,0.3,0.7,-90],[45.65,3.3000000000000007,19.25,5.7,0.35,0.5,-90],[45.6,3.6500000000000004,19.25,3.6,0.3,0.4,-90],[45.56,3.9499999999999993,19.25,1.7,0.3,0.32,-90],[45.52,-1.0999999999999996,19.25,4.4,0.25,0.24,-90],[45.5,-5,21.6,0.35,3.9,0.2,-90],[45.5,-5,16.9,0.35,3.9,0.2,-90]],
      near: 1
    },
    { t: 'front', mass: 5, edge: 1, x: 5.2, w: 5.6, h: 2, shape: 'triangle', thick: 0.7, color: 'bdb1a2' },
    {
      t: 'boxes',
      color: 'b3a898',
      at: [[42.65,17.56,-0.9,9.1,0.5,9.1],[42.65,18.06,-0.9,10.6,0.45,10.6],[42.65,18.509999999999998,-0.9,11.1,0.35,11.1]]
    },
    {
      t: 'window',
      mass: 9,
      edge: 1,
      x: 3.3499999999999996,
      y: 7.1,
      w: 1.2,
      h: 3,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 9,
      edge: 1,
      x: 5.25,
      y: 7.1,
      w: 1.2,
      h: 3,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 9,
      edge: 1,
      x: 2.9499999999999997,
      y: 13.3,
      w: 1.05,
      h: 2.6,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 9,
      edge: 1,
      x: 4.3,
      y: 13.3,
      w: 1.05,
      h: 3.1,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 9,
      edge: 1,
      x: 5.65,
      y: 13.3,
      w: 1.05,
      h: 2.6,
      head: 'round',
      surround: 'none',
      frame: '6f6258',
      glass: '2e3338',
      lights: [1,2]
    },
    {
      t: 'boxes',
      color: 'bdb1a2',
      at: [[47.45,6.5,-0.9,5.4,0.3,1.1,-90],[47.1,6.800000000000001,1.3,0.42,3.4,0.4,-90],[47.1,6.800000000000001,-3.1,0.42,3.4,0.4,-90],[47.2,10.399999999999999,-0.9,5.2,0.35,0.6,-90],[47.12,10.75,-0.9,3,0.35,0.44,-90],[47.08,4.4,-0.9,3.8,0.3,0.36,-90]],
      near: 1
    },
    {
      t: 'boxes',
      color: 'bdb1a2',
      at: [[47.9,-1.5,-0.9,6,0.6,2,-90],[47.9,-8,-0.9,6,2.1,2.2,-90],[49.5,-8,-0.9,5,1.4,1.2,-90],[48.75,-0.04999999999999982,-0.9,5.8,0.16,0.2,-90]],
      near: 1
    },
    {
      t: 'boxes',
      color: 'bdb1a2',
      at: [[48.75,-0.9000000000000004,1.8,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,1.35,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,0.9,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,0.45,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,0,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-0.45,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-0.9,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-1.35,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-1.8,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-2.25,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-2.7,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-3.15,0.16,0.85,0.16,-90],[48.75,-0.9000000000000004,-3.6,0.16,0.85,0.16,-90]],
      near: 2
    },
    {
      t: 'turned',
      at: [48.5,1.7],
      layers: [[-5.9,0.4],[-5.65,0.3],[-1.7999999999999998,0.25],[-1.5,0.4]],
      color: 'bdb1a2',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [48.5,0.8],
      layers: [[-5.9,0.4],[-5.65,0.3],[-1.7999999999999998,0.25],[-1.5,0.4]],
      color: 'bdb1a2',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [48.5,-2.6],
      layers: [[-5.9,0.4],[-5.65,0.3],[-1.7999999999999998,0.25],[-1.5,0.4]],
      color: 'bdb1a2',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [48.5,-3.5],
      layers: [[-5.9,0.4],[-5.65,0.3],[-1.7999999999999998,0.25],[-1.5,0.4]],
      color: 'bdb1a2',
      n: 8,
      near: 1
    },
    { t: 'door', mass: 9, edge: 1, w: 2, h: 3.6, head: 'round', color: '4a3c2e' },
    {
      t: 'arcade',
      mass: 11,
      edge: 1,
      depth: 0,
      h: 5.9,
      bay: 2.7,
      w: 1.9,
      open: 4.6,
      thick: 0.6,
      head: 'round',
      color: 'bdb1a2'
    },
    { t: 'balustrade', mass: 11, edges: [1], y: 5.95, h: 1, color: 'bdb1a2' },
    { t: 'box', at: [48.2,-8.6,4.55], size: [4.4,2.5,5.5], color: 'bdb1a2', deg: 0, slot: 'base' },
    {
      t: 'boxes',
      color: '8f867b',
      at: [[50.7,-8.6,4.55,0.4,2.1,4.4],[51.1,-8.6,4.55,0.4,1.7000000000000002,4.4],[51.5,-8.6,4.55,0.4,1.3,4.4],[51.900000000000006,-8.6,4.55,0.4,0.8999999999999999,4.4]],
      near: 1
    },
    { t: 'dormers', mass: 1, edge: 1, n: 5, w: 1.4, h: 1.5, in: 1, roof: 'round', color: 'bdb1a2', skip: [2] },
    { t: 'chimneys', at: [[31,-13,11.4,1.6,1.1],[31.5,4.5,11.6,1.6,1.1],[29,19.2,13,1.7,1.1]], pots: 0 },
    { t: 'door', mass: 13, edge: 3, x: 3.2, w: 1.7, h: 3, head: 'round', color: '6f746c' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
