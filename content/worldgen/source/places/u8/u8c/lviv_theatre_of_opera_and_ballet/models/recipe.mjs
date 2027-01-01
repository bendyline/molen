// Lviv Theatre of Opera and Ballet: The Lviv opera house by Zygmunt Gorgolewski, opened in 1900: a cream stone front with three tall arches between paired columns, a carved pediment, and three winged bronze figures, the one in the middle holding up a gold palm branch; a ribbed dome stands over the auditorium.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lviv_theatre_of_opera_and_ballet',
  title: 'Lviv Theatre of Opera and Ballet',
  anchor: [24.02624455,49.84404503],
  heading: 70.017,
  description: 'The Lviv opera house by Zygmunt Gorgolewski, opened in 1900: a cream stone front with three tall arches between paired columns, a carved pediment, and three winged bronze figures, the one in the middle holding up a gold palm branch; a ribbed dome stands over the auditorium.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.53,17.99],[-29.46,20.06],[-8.32,19.97],[-8.35,21.18],[12.35,21.13],[12.34,21.74],[28.79,21.58],[28.89,20.18],[35.54,19.93],[35.68,18.95],[36.72,18.93],[36.54,14.35],[42.62,14.52],[42.58,9.59],[41.54,9.61],[41.38,-9.09],[42.41,-9.13],[42.43,-14.24],[36.39,-13.98],[36.39,-18.48],[35.35,-18.45],[35.32,-19.48],[28.56,-19.48],[28.49,-21.56],[12.05,-21.39],[12.01,-20.18],[-8.7,-20.12],[-8.62,-18.66],[-29.76,-18.57],[-29.87,-16.55],[-42,-16.45],[-41.86,-5.55],[-42.72,-5.45],[-42.63,7.28],[-41.78,7.18],[-41.65,18.09]]
    }
  ],
  parts: [],
  ground: {
    x: -46.8,
    z: -25.6,
    step: 6,
    nx: 17,
    h: [-3.3,-2.3,-1.2,-0.5,0.1,0.7,0.9,1,1,1,0.9,0.5,-0.1,-0.7,-1.3,-1.8,-2.2,-3.6,-2.7,-1.8,-0.9,-0.2,0.5,0.9,1,1,1,1,0.8,0.2,-0.4,-1.1,-1.7,-2.3,-3.9,-3.3,-2.3,-1.3,-0.4,0.2,0.8,1,1,1,1,0.7,0.2,-0.2,-0.8,-1.4,-2,-4.2,-3.6,-2.6,-1.5,-0.7,-0.1,0.3,0.5,0.7,0.8,1,0.5,0,-0.4,-0.8,-1.3,-1.8,-4.4,-3.8,-2.7,-1.6,-1,-0.4,-0.1,0,0.2,0.3,0.4,0.2,-0.1,-0.5,-1,-1.5,-1.9,-4.3,-3.6,-2.8,-1.9,-1.3,-0.7,-0.3,0,0,0,0,0,-0.3,-0.7,-1.1,-1.6,-2.1,-4.1,-3.5,-2.8,-2,-1.2,-0.8,-0.3,0,0,-0.1,-0.2,-0.2,-0.5,-0.9,-1.3,-1.8,-2.3,-3.9,-3.4,-2.8,-1.9,-1,-0.8,-0.6,-0.4,-0.2,-0.3,-0.6,-0.8,-1.1,-1.4,-1.7,-2,-2.4,-3.7,-3.2,-2.7,-1.9,-1.3,-1.1,-0.9,-0.8,-0.6,-0.9,-1.2,-1.4,-1.8,-2,-2.3,-2.5,-2.7,-3.5,-3,-2.6,-2.1,-1.8,-1.6,-1.4,-1.2,-1.2,-1.5,-1.8,-2.1,-2.4,-2.5,-2.8,-2.9,-2.9]
  }
};

const design = {
  front: 14,
  bury: 1.2,
  tone: {
    wall: 'ddcfae',
    trim: 'e6dcc2',
    roof: '75807d',
    base: 'b8a986',
    glass: '43484a',
    door: '5a3f2c',
    metal: '4f8272',
    gold: 'd2a742'
  },
  mat: {
    wall: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    base: 'stone_sandstone',
    roof2: 'metal_copper'
  },
  masses: [
    {
      of: 'plan',
      h: 20.4,
      floors: [5.8,9,5.6],
      face: {
        style: 'palazzo',
        bay: 4.1,
        w: 1.8,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 1.7, h: 0.66, sillAt: 0.12, lights: [2,2] },
          "1": { style: 'arched', bay: 4.1, w: 2.1, h: 0.74, sillAt: 0.1, lights: [2,4], surround: 'arch' },
          "2": { bay: 4.1, w: 1.3, h: 0.42, sillAt: 0.22, lights: [2,2], surround: 'flat' }
        }
      },
      faces: { "12": 'blank', "14": 'blank', "16": 'blank' },
      base: { h: 0.9 },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      pilasters: { bay: 4.1, w: 0.7, d: 0.3, y: 6, caps: true, edges: [1,3,5,23,25,27] },
      roof: { type: 'flat', parapet: 1.3, color: 'a9a799' }
    },
    {
      of: { rect: [34,0.1,15.6,24.4,0] },
      y: 20.4,
      h: 2.8,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'gable', dir: 0, rise: 5, over: 0.3, maxGable: 40, verge: 'coped', color: '8d958f' }
    },
    {
      of: { rect: [20.6,0.1,17,41.4,0] },
      y: 20.4,
      h: 3.2,
      floors: 1,
      face: { bay: 4.1, w: 1.6, h: 0.5, head: 'round', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, rise: 4.2, over: 0.3, maxGable: 40, verge: 'coped', color: '8d958f' }
    },
    {
      of: { rect: [-14,0,48,28,0] },
      y: 20.4,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', rise: 6.6, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 14,
      x: 3.3499999999999996,
      y: 6.6,
      w: 2.9,
      h: 8,
      head: 'round',
      lights: [3,5],
      surround: 'arch',
      trim: 'e6dcc2'
    },
    {
      t: 'relief',
      near: 1,
      mass: 0,
      edge: 14,
      x: 3.3499999999999996,
      y: 0.6,
      w: 2.4,
      h: 4.2,
      d: 0.1,
      slot: 'door',
      color: '5a3f2c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 14,
      x: 9.35,
      y: 6.6,
      w: 2.9,
      h: 8,
      head: 'round',
      lights: [3,5],
      surround: 'arch',
      trim: 'e6dcc2'
    },
    { t: 'relief', near: 1, mass: 0, edge: 14, x: 9.35, y: 0.6, w: 2.4, h: 4.2, d: 0.1, slot: 'door', color: '5a3f2c' },
    {
      t: 'window',
      mass: 0,
      edge: 14,
      x: 15.35,
      y: 6.6,
      w: 2.9,
      h: 8,
      head: 'round',
      lights: [3,5],
      surround: 'arch',
      trim: 'e6dcc2'
    },
    { t: 'relief', near: 1, mass: 0, edge: 14, x: 15.35, y: 0.6, w: 2.4, h: 4.2, d: 0.1, slot: 'door', color: '5a3f2c' },
    { t: 'relief', mass: 0, edge: 14, y: 16.2, w: 18.6, h: 4.15, d: 1.25, color: 'e0d3b4' },
    { t: 'relief', near: 1, mass: 0, edge: 14, y: 5.3, w: 18.6, h: 0.5, d: 1.5, color: 'e0d3b4' },
    { t: 'relief', near: 1, mass: 0, edge: 14, y: 19.3, w: 18.7, h: 1.15, d: 1.95, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 14, y: 16, w: 18.7, h: 0.6, d: 1.45, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 14, x: 3.3499999999999996, y: 17.1, w: 3.6, h: 1.6, d: 1.36, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 0, edge: 14, x: 9.35, y: 17.1, w: 3.6, h: 1.6, d: 1.36, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 0, edge: 14, x: 15.35, y: 17.1, w: 3.6, h: 1.6, d: 1.36, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 1, edge: 1, x: 3.3999999999999986, y: 0.6, w: 2.8, h: 1.7, d: 0.1, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 1, edge: 1, x: 7.799999999999999, y: 0.6, w: 2.8, h: 1.7, d: 0.1, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 1, edge: 1, x: 12.2, y: 0.6, w: 2.8, h: 1.7, d: 0.1, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 1, edge: 1, x: 16.6, y: 0.6, w: 2.8, h: 1.7, d: 0.1, color: 'cbb98f' },
    { t: 'relief', near: 1, mass: 1, edge: 1, x: 21, y: 0.6, w: 2.8, h: 1.7, d: 0.1, color: 'cbb98f' },
    { t: 'balustrade', near: 1, mass: 0, edge: 14, y: 5.8, d: 1.4, color: 'e6dcc2' },
    { t: 'column', at: [42.25,-3.35], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'column', at: [42.25,-2.15], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'column', at: [42.25,2.65], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'column', at: [42.25,3.85], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'column', at: [42.25,-8.35], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'column', at: [42.25,8.85], y: 5.8, h: 10.4, r: 0.46, order: 'corinthian' },
    { t: 'box', near: 1, slot: 'base', color: 'cbbd98', at: [42.2,0,-2.75], size: [1.5,5.35,2.6] },
    { t: 'box', near: 1, slot: 'base', color: 'cbbd98', at: [42.2,0,3.25], size: [1.5,5.35,2.6] },
    { t: 'box', near: 1, slot: 'base', color: 'cbbd98', at: [42.2,0,-8.15], size: [1.5,5.35,1.6] },
    { t: 'box', near: 1, slot: 'base', color: 'cbbd98', at: [42.2,0,8.65], size: [1.5,5.35,1.6] },
    { t: 'relief', mass: 0, edge: 12, y: 7.6, w: 1.9, h: 5.2, d: 0.1, color: 'a8997a' },
    { t: 'relief', near: 1, mass: 0, edge: 12, x: 0.55, y: 5.9, w: 0.75, h: 10.4, d: 0.3, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 12, x: 4.4, y: 5.9, w: 0.75, h: 10.4, d: 0.3, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 12, y: 1.8, w: 1.5, h: 2.6, d: 0.06, slot: 'glass', color: '43484a' },
    { t: 'relief', mass: 0, edge: 16, y: 7.6, w: 1.9, h: 5.2, d: 0.1, color: 'a8997a' },
    { t: 'relief', near: 1, mass: 0, edge: 16, x: 0.55, y: 5.9, w: 0.75, h: 10.4, d: 0.3, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 16, x: 4.4, y: 5.9, w: 0.75, h: 10.4, d: 0.3, color: 'e6dcc2' },
    { t: 'relief', near: 1, mass: 0, edge: 16, y: 1.8, w: 1.5, h: 2.6, d: 0.06, slot: 'glass', color: '43484a' },
    { t: 'statue', near: 1, at: [43.05,12], y: 7.7, h: 3.2, pedestal: [1,0], color: 'd9caa6', deg: -90 },
    { t: 'statue', near: 1, at: [43.05,-11.7], y: 7.7, h: 3.2, pedestal: [1,0], color: 'd9caa6', deg: -90 },
    {
      t: 'turned',
      near: 1,
      at: [42.05,-8.65],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[23.898793103448277,0.34],[24.138068965517242,0.4],[24.208965517241378,0.16],[24.386206896551723,0.14],[24.436206896551724,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [42.05,-6.9],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.11603448275862,0.34],[24.485655172413793,0.4],[24.595172413793104,0.16],[24.868965517241378,0.14],[24.91896551724138,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [42.05,-5.15],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.333275862068966,0.34],[24.833241379310344,0.4],[24.981379310344828,0.16],[25.351724137931036,0.14],[25.401724137931037,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [42.05,-3.4],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.55051724137931,0.34],[25.180827586206895,0.4],[25.36758620689655,0.16],[25.83448275862069,0.14],[25.884482758620692,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [42.05,-1.65],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.767758620689655,0.34],[25.528413793103446,0.4],[25.753793103448277,0.16],[26.317241379310346,0.14],[26.367241379310347,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [42.05,0.1],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.985,0.34],[25.876,0.4],[26.14,0.16],[26.8,0.14],[26.85,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [42.05,1.85],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.767758620689655,0.34],[25.528413793103446,0.4],[25.753793103448277,0.16],[26.317241379310346,0.14],[26.367241379310347,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [42.05,3.6],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.55051724137931,0.34],[25.180827586206895,0.4],[25.36758620689655,0.16],[25.83448275862069,0.14],[25.884482758620692,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [42.05,5.35],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.333275862068966,0.34],[24.833241379310344,0.4],[24.981379310344828,0.16],[25.351724137931036,0.14],[25.401724137931037,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [42.05,7.1],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[24.11603448275862,0.34],[24.485655172413793,0.4],[24.595172413793104,0.16],[24.868965517241378,0.14],[24.91896551724138,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [42.05,8.85],
      slot: 'trim',
      color: 'd3c49f',
      n: 6,
      layers: [[23.5,0.42],[23.898793103448277,0.34],[24.138068965517242,0.4],[24.208965517241378,0.16],[24.386206896551723,0.14],[24.436206896551724,0.02]]
    },
    { t: 'box', slot: 'trim', at: [40.2,20.6,-13.6], size: [2.8,5,2.8] },
    { t: 'box', slot: 'trim', at: [40.2,20.6,13.8], size: [2.8,5,2.8] },
    { t: 'box', slot: 'trim', at: [40.8,27.2,0.1], size: [1.8,1.8,2] },
    {
      t: 'turned',
      at: [40.2,-13.6],
      slot: 'roof2',
      color: '4f8272',
      n: 7,
      layers: [[25.6,1.04],[26.224,0.8840000000000001],[27.68,0.52],[28.46,0.624],[28.928,0.26],[29.136000000000003,0.36400000000000005],[29.5,0.312],[29.656000000000002,0.01]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      faces: [
        [[39.78,28.51,-13.29],[39.26,30.07,-11.83],[39.16,28.72,-11.52],[39.58,27.06,-12.56]],
        [[39.78,28.51,-13.91],[39.26,30.07,-15.37],[39.16,28.72,-15.68],[39.58,27.06,-14.64]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      lines: [
        [[40.2,28.62,-13.18],[40.82,28.2,-12.46],0.18200000000000002],
        [[40.2,28.62,-14.02],[40.82,28.2,-14.74],0.18200000000000002]
      ]
    },
    {
      t: 'turned',
      at: [40.2,13.8],
      slot: 'roof2',
      color: '4f8272',
      n: 7,
      layers: [[25.6,1.04],[26.224,0.8840000000000001],[27.68,0.52],[28.46,0.624],[28.928,0.26],[29.136000000000003,0.36400000000000005],[29.5,0.312],[29.656000000000002,0.01]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      faces: [
        [[39.78,28.51,14.11],[39.26,30.07,15.57],[39.16,28.72,15.88],[39.58,27.06,14.84]],
        [[39.78,28.51,13.49],[39.26,30.07,12.03],[39.16,28.72,11.72],[39.58,27.06,12.76]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      lines: [
        [[40.2,28.62,14.22],[40.82,28.2,14.94],0.18200000000000002],
        [[40.2,28.62,13.38],[40.82,28.2,12.66],0.18200000000000002]
      ]
    },
    {
      t: 'turned',
      at: [40.8,0.1],
      slot: 'roof2',
      color: '4f8272',
      n: 7,
      layers: [[29,1.2000000000000002],[29.72,1.02],[31.4,0.6000000000000001],[32.3,0.72],[32.84,0.30000000000000004],[33.08,0.42000000000000004],[33.5,0.36],[33.68,0.01]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      faces: [
        [[40.32,32.36,0.46],[39.72,34.16,2.14],[39.6,32.6,2.5],[40.08,30.68,1.3]],
        [[40.32,32.36,-0.26],[39.72,34.16,-1.94],[39.6,32.6,-2.3],[40.08,30.68,-1.1]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'roof2',
      color: '4f8272',
      lines: [
        [[40.8,32.48,0.58],[41.52,34.7,1.9],0.21000000000000002],
        [[40.8,32.48,-0.38],[41.52,34.7,-1.7],0.21000000000000002]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'd2a742',
      lines: [
        [[41.4,34.64,2.7],[41.4,35.15,2.03],0.21000000000000002],
        [[41.4,35.15,2.03],[41.4,35.48,1.13],0.21000000000000002],
        [[41.4,35.48,1.13],[41.4,35.6,0.1],0.21000000000000002],
        [[41.4,35.6,0.1],[41.4,35.48,-0.93],0.21000000000000002],
        [[41.4,35.48,-0.93],[41.4,35.15,-1.83],0.21000000000000002],
        [[41.4,35.15,-1.83],[41.4,34.64,-2.5],0.21000000000000002]
      ]
    },
    {
      t: 'turned',
      near: 1,
      at: [34.6,20],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [34.6,-19.4],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [27,20.4],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [27,-20.4],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14,20.4],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14,-20.2],
      slot: 'trim',
      color: 'e0d3b4',
      n: 6,
      layers: [[20.6,0.75],[22.6,0.7],[22.7,0.95],[23,0.5],[26.4,0.06]]
    },
    {
      t: 'dome',
      at: [20.6,0.1],
      y: 24,
      r: 9.4,
      n: 16,
      drum: 2.6,
      wins: 8,
      rise: 9.6,
      ribs: 16,
      shape: 'dome',
      color: 'ddcfae',
      dome: '75807d',
      finial: false
    },
    {
      t: 'cupola',
      at: [20.6,0.1],
      y: 35.9,
      r: 1.7,
      n: 8,
      columns: 8,
      drum: 2.5,
      wins: 0,
      rise: 2,
      shape: 'dome',
      color: '4d5856',
      trim: 'a9a896',
      dome: '5e6b66',
      finial: 'ball'
    },
    {
      t: 'cupola',
      near: 1,
      at: [-4,0],
      y: 28.6,
      r: 1.6,
      n: 8,
      columns: 8,
      drum: 2.4,
      wins: 0,
      rise: 1.8,
      shape: 'dome',
      color: '5e6663',
      trim: 'b9b7a4',
      dome: '75807d',
      finial: 'ball'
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
