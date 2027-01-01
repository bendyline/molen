// The Repulse Bay: The Repulse Bay on the south side of Hong Kong Island: three joined apartment blocks along a wavy line, stepping down from a concave tower of more than thirty floors to a lower block with a great square opening through its middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_repulse_bay',
  title: 'The Repulse Bay',
  anchor: [114.19578317,22.2393365],
  heading: 31.345,
  description: 'The Repulse Bay on the south side of Hong Kong Island: three joined apartment blocks along a wavy line, stepping down from a concave tower of more than thirty floors to a lower block with a great square opening through its middle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.52,-27.86],[-45.12,-27.97],[-45.84,-29.15],[-51.97,-25.41],[-56.2,-32.87],[-59.17,-31.39],[-64.55,-27.46],[-68.54,-21.8],[-65.81,-17.31],[-72.1,-13.81],[-68.44,-7.29],[-69.9,-5.44],[-68.99,-3.4],[-66.85,-3.08],[-64.17,-5.05],[-60.54,-9.2],[-51.39,-15.42],[-46.09,-17.35],[-40.6,-18.43]]
    },
    {
      ring: [[-36.29,-18.79],[-27.66,-17.9],[-19.49,-15.1],[-12.16,-10.51],[-12.14,-28],[-17.73,-28.16],[-17.84,-38.44],[-32.73,-38.43],[-32.85,-28.01],[-40.52,-27.86],[-40.6,-18.43]]
    },
    {
      ring: [[13.99,-27.09],[0.48,-26.94],[0.6,-16.66],[-12.3,-16.57],[-12.16,-10.51],[-9.16,-8.77],[-2.8,-6.83],[15.69,-6.76],[18.35,-6.12],[27.92,0.03],[28.02,-12.01],[22.26,-15.62],[17.71,-16.73],[14.01,-16.43]]
    },
    {
      ring: [[33.05,2.08],[36.7,2.76],[70.69,2.77],[70.57,-7.51],[56.68,-7.46],[56.57,-17.74],[42.44,-17.56],[42.27,-7.75],[33.89,-7.16],[33.93,-8.16],[30.95,-8.29],[31.07,-9.66],[28.09,-9.79],[27.92,0.03]]
    },
    {
      ring: [[64.42,15.33],[64.45,5.29],[40.27,5.45],[32.49,4.36],[24.79,1.28],[19.74,-2.76],[17.56,-3.69],[-3.2,-4.31],[-10.33,-6.45],[-17.14,-10.72],[-24.51,-14.32],[-32.34,-16.01],[-40.26,-15.72],[-45.51,-14.8],[-50.33,-13.15],[-54.82,-10.41],[-60.93,-3.46],[-64.52,5.53],[-64.87,10.26],[-64.31,15.43]]
    },
    {
      ring: [[40.3,51.7],[39.79,24.84],[31.73,24.89],[31.76,22.28],[20.86,22.44],[21.11,37.19],[4.75,37.43],[4.36,22.46],[-7.77,22.73],[-7.65,25.57],[-14.95,25.82],[-14.44,52.68]]
    }
  ],
  parts: [
    {
      ring: [[28.02,-12.01],[24.22,-14.55],[19.98,-16.18],[14.01,-16.43],[13.99,-27.09],[0.48,-26.94],[0.6,-16.66],[-12.3,-16.57],[-12.16,-10.51],[-9.16,-8.77],[-2.8,-6.83],[15.69,-6.76],[20.67,-4.95],[27.92,0.03]]
    },
    {
      ring: [[16.89,-11.7],[17.07,-12.46],[15.88,-13.35],[15.86,-16.58],[14.01,-16.43],[13.99,-27.09],[0.48,-26.94],[0.6,-16.66],[-12.3,-16.57],[-12.16,-10.51],[-9.16,-8.77],[-2.8,-6.83],[15.69,-6.76],[15.8,-11.36]]
    },
    {
      ring: [[-9.16,-8.77],[-2.8,-6.83],[15.69,-6.76],[18.35,-6.12],[27.92,0.03],[28.02,-12.01],[22.26,-15.62],[17.71,-16.73],[14.01,-16.43],[13.99,-27.09],[0.48,-26.94],[0.6,-16.66],[-12.3,-16.57],[-12.16,-10.51]]
    },
    {
      ring: [[69.07,2.79],[69.03,3.78],[71.93,4.29],[71.86,0.44],[70.72,0.17],[70.57,-7.51],[56.68,-7.46],[56.57,-17.74],[42.44,-17.56],[42.27,-7.75],[33.89,-7.16],[33.93,-8.16],[30.95,-8.29],[31.07,-9.66],[28.09,-9.79],[27.92,0.03],[33.05,2.08],[40.31,2.84]]
    },
    {
      ring: [[38.06,-0.32],[38.21,1.53],[40.44,1.46],[40.31,2.84],[69.07,2.79],[69.03,3.78],[71.93,4.29],[71.86,0.44],[70.72,0.17],[70.57,-7.51],[56.68,-7.46],[56.57,-17.74],[42.44,-17.56],[42.27,-7.75],[37.67,-7.85],[37.68,-6.24],[32.47,-6.3],[32.48,-4.69],[31.68,-3.89],[31.93,-2.41],[31.27,-1.37],[31.14,0],[32.71,0.99],[33.89,0.27],[34.07,-0.48]]
    },
    {
      ring: [[33.05,2.08],[36.7,2.76],[69.07,2.79],[69.03,3.78],[71.93,4.29],[71.86,0.44],[70.72,0.17],[70.57,-7.51],[56.68,-7.46],[56.57,-17.74],[42.44,-17.56],[42.27,-7.75],[33.89,-7.16],[33.93,-8.16],[30.95,-8.29],[31.07,-9.66],[28.09,-9.79],[27.92,0.03]]
    }
  ],
  ground: {
    x: -76.2,
    z: -42.5,
    step: 7,
    nx: 23,
    h: [6.9,4.8,3.7,6.1,9.8,13.7,15.4,16.8,18.5,19,19.1,19.2,18.4,17.5,16.7,15.7,14.3,12.8,13,13.3,13.4,13.3,13.2,7.7,6,5.4,6.2,9.3,11.4,13.4,14.9,16.8,17.9,17.6,18.1,18.7,17.8,16.9,15.9,14.5,12.9,11.8,12.1,12.1,11.9,11.7,6.7,6.1,6,5.6,6.6,8.7,10.8,12.4,13.3,14.6,15.4,16.2,17.5,17.4,16.5,15.9,14.8,13.2,11.7,11.2,11.1,10.7,10.1,5.1,4.6,4,3.8,4.1,6,6.9,7.9,9,10.5,12.3,13.3,14.7,16.7,16,15.5,15.3,13.7,12.1,10.7,10.3,9.4,8.2,2.8,2.2,1.6,1.7,1.5,1.2,2,3,4.2,5.8,7.7,9.7,11.4,13.7,15.4,15.2,15,14.2,12.6,10.7,9.2,8.2,6.8,0.7,0.1,-0.8,-1.5,-2.1,-3.2,-3,-2,-1,0.5,2.7,5.3,7.8,10.8,14.2,14.9,14.7,14.5,13,10.9,8.6,7.2,5.5,-1.2,-1.9,-3,-4.5,-5.4,-6.7,-8,-7,-6.1,-5.2,-2.7,0.7,4.4,7.6,11.3,14.5,14.1,13.9,13.5,11.3,8.6,5.7,4,-3.4,-3.5,-4.8,-6.5,-8.3,-9.7,-11.3,-11.8,-11,-9.8,-7.4,-3.7,0.1,3.9,7.8,11.6,13,13,13.3,10.6,7.3,4.3,2.3,-4.8,-4.9,-6.2,-8.3,-10.9,-12.7,-14.3,-15.9,-14.9,-13.4,-12,-8.5,-4.2,0.5,4.4,8.1,11.6,11,9.8,8.6,5.5,2.8,-0.3,-5.5,-6,-7.2,-9.5,-12.4,-15.4,-16.9,-18.1,-18.5,-17.1,-15.5,-12.8,-8.2,-3.4,1.1,4.4,6.6,7.6,6.4,5.2,2.9,-0.7,-3.8,-5.7,-6.5,-7.9,-10.2,-13.6,-17.3,-19.6,-20.6,-21.4,-20.6,-18.7,-16.3,-12.3,-7.5,-3.4,-0.6,1.5,3.4,2.8,0.3,-2,-5.1,-7.8,-5.5,-6.5,-8.4,-11.5,-15.1,-18.7,-22.4,-23.4,-24,-24.4,-22.3,-19.7,-16.7,-12.5,-8.6,-5.3,-3.3,-2.7,-3,-5.4,-7.7,-9.9,-11.6,-5,-6.9,-9.7,-12.9,-16.5,-20.2,-24,-26.5,-27,-27.2,-26.2,-23.2,-20.3,-17.1,-13.4,-10.8,-10.1,-10,-10,-11.3,-13,-14.1,-15.1,-5.9,-7.8,-10.5,-14,-18.4,-22.5,-26.1,-29.2,-30.2,-29.8,-28.9,-26.4,-23.7,-21,-19.2,-17.8,-17.2,-17.1,-17.1,-16.6,-17.6,-18.5,-19.1,-6.5,-8.6,-11.5,-16.3,-20.9,-25.1,-28.5,-31.2,-32.8,-32.1,-31.1,-29.6,-27.4,-26.1,-25.1,-24.1,-23.8,-23.5,-22.8,-22.3,-22.4,-23.1,-22.8,-7,-11.1,-15.1,-19.3,-23.7,-27.8,-30.9,-33,-34.6,-34.7,-33.6,-32.8,-31.7,-30.6,-30.1,-29.6,-29,-28.8,-28.4,-28,-27.3,-26.7,-26.2]
  }
};

const design = {
  front: 23,
  deg: 0,
  tone: {
    wall: 'e6e8e6',
    wall2: 'd9ab8c',
    trim: 'f0f1ef',
    roof: 'b9bab6',
    roof2: 'b9bab6',
    base: 'b3aa9a',
    glass: '51666a',
    door: '4a5458',
    metal: '9aa0a0'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'gravel',
    roof2: 'gravel',
    base: 'stone_ashlar'
  },
  masses: [
    { of: { rect: [0,-8,138,20,0] }, y: 0.01, h: 0.5, hidden: true },
    { of: 'plan', h: 5, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'none' } },
    { of: 'plan:1', h: 5, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'none' } },
    { of: 'plan:2', h: 5, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: 'plan:3',
      h: 7.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: 'plan',
      y: 5,
      h: 102,
      floors: 33,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan:1',
      y: 5,
      h: 105.4,
      floors: 34,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      y: 5,
      h: 21,
      floors: 7,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:1',
      y: 26,
      h: 27,
      floors: 9,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      y: 53,
      h: 31,
      floors: 10,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:3',
      y: 11.6,
      h: 14.4,
      floors: 5,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:4',
      y: 26,
      h: 27,
      floors: 9,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:5',
      y: 53,
      h: 23,
      floors: 7,
      face: {
        style: 'modern',
        bay: 3.3,
        w: 2.5,
        h: 0.56,
        sillAt: 0.3,
        surround: 'none',
        lights: [2,1],
        glass: '51666a',
        frame: 'dfe3e3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:3',
      grow: -2.4,
      y: 7.6,
      h: 4.2,
      floors: 1,
      face: { style: 'curtain', bay: 3 },
      color: 'c9cbc8',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[15.6,-6.6],[18.3,-6],[28,0.2],[32.9,1.8],[38.4,-0.4],[37.6,-8],[31,-9.9],[28.2,-11.8],[15.7,-16.3]] },
      y: 26,
      h: 0.5,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall2', color: 'd9ab8c' }
    },
    {
      of: { ring: [[15.6,-6.6],[18.3,-6],[28,0.2],[32.9,1.8],[38.4,-0.4],[37.6,-8],[31,-9.9],[28.2,-11.8],[15.7,-16.3]] },
      y: 51.6,
      h: 1.5,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan:4',
      h: 7,
      floors: 2,
      slot: 'base',
      face: { style: 'ribbon', h: 0.4, glass: '3c4446' },
      color: 'cfc8ba',
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9, color: 'b7ad9c' }
    },
    {
      of: 'plan:5',
      h: 7.5,
      floors: 2,
      slot: 'trim',
      face: { style: 'arched', bay: 4.6, w: 2.4, h: 0.64 },
      color: 'ece6d6',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: 'b7ad9c' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 5,
      edges: [12,13,14,15,16,17],
      near: 2,
      out: 0.16,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003,21.8,24.900000000000002,28.000000000000004,31.1,34.2,37.300000000000004,40.400000000000006,43.5,46.6,49.7,52.800000000000004,55.900000000000006,59,62.1,65.2,68.3,71.39999999999999,74.5,77.6,80.7,83.8,86.89999999999999,90,93.1,96.2],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 6,
      edges: [0,1,2],
      near: 2,
      out: 0.12,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003,21.8,24.900000000000002,28.000000000000004,31.1,34.2,37.300000000000004,40.400000000000006,43.5,46.6,49.7,52.800000000000004,55.900000000000006,59,62.1,65.2,68.3,71.39999999999999,74.5,77.6,80.7,83.8,86.89999999999999,90,93.1,96.2,99.3],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 7,
      edges: [8,9,10,11,12],
      near: 2,
      out: 0.13999999999999999,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 8,
      edges: [10,11,12],
      near: 2,
      out: 0.16,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003,21.8],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 9,
      edges: [0,1,2,3],
      near: 2,
      out: 0.12,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003,21.8,24.900000000000002,28.000000000000004],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 10,
      edges: [16,17],
      near: 2,
      out: 0.13999999999999999,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 11,
      edges: [3,4],
      near: 2,
      out: 0.16,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003,21.8,24.900000000000002],
      color: 'f0f1ef'
    },
    {
      t: 'bands',
      mass: 12,
      edges: [0,1],
      near: 2,
      out: 0.12,
      h: 0.85,
      ys: [0.1,3.2,6.3,9.4,12.5,15.6,18.700000000000003],
      color: 'f0f1ef'
    },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 16, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 17, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 18, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 19, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 20, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 21, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 1.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 4.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 7.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 10.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 13.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 16.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 19.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'relief', mass: 11, edge: 22, near: 2, w: 1.7, y: 22.1, h: 1, d: 0.75, color: 'dcb765' },
    { t: 'fins', mass: 5, edges: [13,14,15,16,17], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 6, edges: [0,1,2], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 9, edges: [1,3], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 12, edges: [1], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 8, edges: [11,12], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 11, edges: [4], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 7, edges: [10], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    { t: 'fins', mass: 10, edges: [17], near: 2, bay: 6.6, w: 0.45, d: 0.8, color: 'eef0ee' },
    {
      t: 'boxes',
      slot: 'base',
      color: 'cfc9bd',
      near: 1,
      deg: 0,
      at: [[36,7.6,2,1,4.1,1],[36,7.6,-6,1,4.1,1],[44,7.6,2,1,4.1,1],[44,7.6,-6,1,4.1,1],[52,7.6,2,1,4.1,1],[52,7.6,-6,1,4.1,1],[60,7.6,2,1,4.1,1],[60,7.6,-6,1,4.1,1],[68,7.6,2,1,4.1,1],[68,7.6,-6,1,4.1,1]]
    },
    {
      t: 'boxes',
      deg: 0,
      near: 1,
      slot: 'trim',
      at: [[-25,110.4,-33,13,4.4,9],[7,84,-22,12,3.6,8],[49.5,76,-12.6,12,3.6,9]]
    },
    { t: 'boxes', deg: 28, near: 1, slot: 'trim', at: [[-58,107,-20,10,3.6,8]] }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
