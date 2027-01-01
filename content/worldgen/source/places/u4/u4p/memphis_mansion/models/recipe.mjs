// Memphis Mansion: Memphis Mansion in Randers, a copy of Elvis Presley's Graceland: a two-storey house of yellow stone with a white portico of four tall columns, dark green shutters, arched ground-floor windows, a dark slate gable roof with two chimneys and two white lions at the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'memphis_mansion',
  title: 'Memphis Mansion',
  anchor: [10.05434401,56.43335947],
  heading: 80.538,
  description: 'Memphis Mansion in Randers, a copy of Elvis Presley\'s Graceland: a two-storey house of yellow stone with a white portico of four tall columns, dark green shutters, arched ground-floor windows, a dark slate gable roof with two chimneys and two white lions at the steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'b59a68', trim: 'eeeae0', roof: '343740', base: '9a8562', glass: '3a4852', door: '2f4a3e' },
  mat: { wall: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-17.6,-2],[18.2,-2],[18.2,10],[-17.6,10]] },
      h: 10.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.4,
        h: 0.5,
        lights: [3,4],
        frame: 'f0ece2',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      faces: { "0": 'blank' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'eeeae0',
      roof: { type: 'gable', pitch: 42, over: 0.4, gables: [1,3], gableColor: 'b59a68' }
    },
    {
      of: { ring: [[-6.3,-13],[4.6,-13],[4.6,-2],[-6.3,-2]] },
      h: 8,
      floors: 2,
      color: 'e4e0d4',
      face: { style: 'georgian', bay: 3.4, w: 1.2, shutters: { color: '26402f', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [0.3,9.35,10.02], size: [35.8,1,0.12], color: 'eeeae0' },
    { t: 'window', mass: 0, edge: 0, x: 3.700000000000001, w: 1.5, y: 0.9, h: 2.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 3.700000000000001, w: 1.5, y: 6.5, h: 2.2 },
    {
      t: 'sheet',
      near: 1,
      color: 'eeeae0',
      faces: [
        [[-14.75,3.95,10.08],[-14.685297602634595,4.275280917510327,10.08],[-13.9,3.95,10.08]],
        [[-14.685297602634595,4.275280917510327,10.08],[-14.501040764008566,4.551040764008565,10.08],[-13.9,3.95,10.08]],
        [[-14.501040764008566,4.551040764008565,10.08],[-14.225280917510327,4.735297602634594,10.08],[-13.9,3.95,10.08]],
        [[-14.225280917510327,4.735297602634594,10.08],[-13.9,4.8,10.08],[-13.9,3.95,10.08]],
        [[-13.9,4.8,10.08],[-13.574719082489674,4.735297602634594,10.08],[-13.9,3.95,10.08]],
        [[-13.574719082489674,4.735297602634594,10.08],[-13.298959235991434,4.551040764008565,10.08],[-13.9,3.95,10.08]],
        [[-13.298959235991434,4.551040764008565,10.08],[-13.114702397365406,4.275280917510327,10.08],[-13.9,3.95,10.08]],
        [[-13.114702397365406,4.275280917510327,10.08],[-13.05,3.95,10.08],[-13.9,3.95,10.08]]
      ]
    },
    { t: 'box', near: 1, at: [-15.15,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-15.15,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-12.65,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-12.65,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'window', mass: 0, edge: 0, x: 9.000000000000002, w: 1.5, y: 0.9, h: 2.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 9.000000000000002, w: 1.5, y: 6.5, h: 2.2 },
    {
      t: 'sheet',
      near: 1,
      color: 'eeeae0',
      faces: [
        [[-9.45,3.95,10.08],[-9.385297602634594,4.275280917510327,10.08],[-8.6,3.95,10.08]],
        [[-9.385297602634594,4.275280917510327,10.08],[-9.201040764008566,4.551040764008565,10.08],[-8.6,3.95,10.08]],
        [[-9.201040764008566,4.551040764008565,10.08],[-8.925280917510326,4.735297602634594,10.08],[-8.6,3.95,10.08]],
        [[-8.925280917510326,4.735297602634594,10.08],[-8.6,4.8,10.08],[-8.6,3.95,10.08]],
        [[-8.6,4.8,10.08],[-8.274719082489673,4.735297602634594,10.08],[-8.6,3.95,10.08]],
        [[-8.274719082489673,4.735297602634594,10.08],[-7.9989592359914345,4.551040764008565,10.08],[-8.6,3.95,10.08]],
        [[-7.9989592359914345,4.551040764008565,10.08],[-7.814702397365406,4.275280917510327,10.08],[-8.6,3.95,10.08]],
        [[-7.814702397365406,4.275280917510327,10.08],[-7.75,3.95,10.08],[-8.6,3.95,10.08]]
      ]
    },
    { t: 'box', near: 1, at: [-9.85,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-9.85,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-7.35,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [-7.35,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'window', mass: 0, edge: 0, x: 26.8, w: 1.5, y: 0.9, h: 2.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 26.8, w: 1.5, y: 6.5, h: 2.2 },
    {
      t: 'sheet',
      near: 1,
      color: 'eeeae0',
      faces: [
        [[8.35,3.95,10.08],[8.414702397365406,4.275280917510327,10.08],[9.2,3.95,10.08]],
        [[8.414702397365406,4.275280917510327,10.08],[8.598959235991433,4.551040764008565,10.08],[9.2,3.95,10.08]],
        [[8.598959235991433,4.551040764008565,10.08],[8.874719082489673,4.735297602634594,10.08],[9.2,3.95,10.08]],
        [[8.874719082489673,4.735297602634594,10.08],[9.2,4.8,10.08],[9.2,3.95,10.08]],
        [[9.2,4.8,10.08],[9.525280917510326,4.735297602634594,10.08],[9.2,3.95,10.08]],
        [[9.525280917510326,4.735297602634594,10.08],[9.801040764008565,4.551040764008565,10.08],[9.2,3.95,10.08]],
        [[9.801040764008565,4.551040764008565,10.08],[9.985297602634592,4.275280917510327,10.08],[9.2,3.95,10.08]],
        [[9.985297602634592,4.275280917510327,10.08],[10.049999999999999,3.95,10.08],[9.2,3.95,10.08]]
      ]
    },
    { t: 'box', near: 1, at: [7.949999999999999,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [7.949999999999999,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [10.45,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [10.45,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'window', mass: 0, edge: 0, x: 32.1, w: 1.5, y: 0.9, h: 2.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 32.1, w: 1.5, y: 6.5, h: 2.2 },
    {
      t: 'sheet',
      near: 1,
      color: 'eeeae0',
      faces: [
        [[13.65,3.95,10.08],[13.714702397365407,4.275280917510327,10.08],[14.5,3.95,10.08]],
        [[13.714702397365407,4.275280917510327,10.08],[13.898959235991434,4.551040764008565,10.08],[14.5,3.95,10.08]],
        [[13.898959235991434,4.551040764008565,10.08],[14.174719082489673,4.735297602634594,10.08],[14.5,3.95,10.08]],
        [[14.174719082489673,4.735297602634594,10.08],[14.5,4.8,10.08],[14.5,3.95,10.08]],
        [[14.5,4.8,10.08],[14.825280917510327,4.735297602634594,10.08],[14.5,3.95,10.08]],
        [[14.825280917510327,4.735297602634594,10.08],[15.101040764008566,4.551040764008565,10.08],[14.5,3.95,10.08]],
        [[15.101040764008566,4.551040764008565,10.08],[15.285297602634593,4.275280917510327,10.08],[14.5,3.95,10.08]],
        [[15.285297602634593,4.275280917510327,10.08],[15.35,3.95,10.08],[14.5,3.95,10.08]]
      ]
    },
    { t: 'box', near: 1, at: [13.25,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [13.25,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [15.75,0.9,10.08], size: [0.8,2.95,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [15.75,6.45,10.08], size: [0.8,2.3,0.1], color: '2f4a3e' },
    { t: 'box', near: 1, at: [0.3,0.7,10.02], size: [8.6,9.6,0.2], color: 'eeeae0' },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 17.9,
      w: 10.4,
      depth: 3.4,
      h: 9.2,
      n: 4,
      r: 0.42,
      order: 'doric',
      ped: 2.6,
      color: 'f0ede4'
    },
    { t: 'door', at: [0.3,10.2], w: 2.2, h: 3.4, color: '2f4a3e' },
    { t: 'window', mass: 0, edge: 0, x: 17.9, w: 1.6, y: 5.6, h: 2.8 },
    { t: 'balcony', mass: 0, edge: 0, x: 17.9, w: 3.2, depth: 0.9, y: 5.3, color: 'eeeae0' },
    { t: 'chimneys', at: [[-8,4,18.2,1.5,1.5,0],[9,4,18.2,1.5,1.5,0]] },
    { t: 'window', mass: 0, edge: 1, y: 12.2, w: 1.5, h: 1.5, head: 'round' },
    { t: 'window', mass: 0, edge: 3, y: 12.2, w: 1.5, h: 1.5, head: 'round' },
    { t: 'steps', at: [0.3,14], w: 5, n: 5, h: 0.7, out: 0.8 },
    { t: 'box', near: 1, at: [-4.4,0,14.6], size: [3.6,1,1], color: 'a58d62' },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [-3.2,14.6], y: 1, h: 1.3, pedestal: [0,0], color: 'e8e4da' },
    { t: 'box', near: 1, at: [5,0,14.6], size: [3.6,1,1], color: 'a58d62' },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [3.8,14.6], y: 1, h: 1.3, pedestal: [0,0], color: 'e8e4da' }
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
