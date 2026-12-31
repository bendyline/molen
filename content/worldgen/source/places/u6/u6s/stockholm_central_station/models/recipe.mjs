// Stockholm Central Station: Stockholm Central Station on Centralplan: a long white plastered front whose raised middle has two pavilions with paired pilasters and small pediments, five tall arched windows over a dark canopy on columns with the name in white letters, an attic row of small windows and a dark mansard roof with round dormers. The vaulted main hall lies behind it, and the part above the tracks stands on columns. The statue of Nils Ericson and the column clock stand on the square. Heights and the rear are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stockholm_central_station',
  title: 'Stockholm Central Station',
  anchor: [18.057598,59.330144],
  heading: 0.527937,
  description: 'Stockholm Central Station on Centralplan: a long white plastered front whose raised middle has two pavilions with paired pilasters and small pediments, five tall arched windows over a dark canopy on columns with the name in white letters, an attic row of small windows and a dark mansard roof with round dormers. The vaulted main hall lies behind it, and the part above the tracks stands on columns. The statue of Nils Ericson and the column clock stand on the square. Heights and the rear are estimates.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[15.16,-48.82],[15.66,77],[46.3,77.07],[45.91,-47.45]] },
    { ring: [[45.91,-47.45],[46.04,-5.94],[64.43,-6.33],[64.22,-46.48]] },
    { ring: [[46.2,27.65],[46.36,67.59],[64.5,67.93],[64.13,28.05]] }
  ],
  ground: {
    x: -78.5,
    z: -78,
    step: 8,
    nx: 22,
    h: [0.7,0.8,1,1.3,1.4,1.7,2.1,2.4,2.7,2.9,3.2,3.4,3.5,3.7,3.8,3.9,4,4.1,4.2,4.3,4.4,4.5,0.9,0.9,1.1,1.3,1.5,1.7,2,2.2,2.4,2.6,2.7,2.9,2.9,3.1,3.1,3.2,3.3,3.4,3.5,3.6,3.7,3.9,1,1,1.1,1.3,1.4,1.6,1.8,2,2.1,2.2,2.3,2.4,2.4,2.5,2.5,2.6,2.7,2.8,2.9,3,3.1,3.4,1,1,1.1,1.3,1.4,1.5,1.6,1.7,1.9,1.9,1.9,2,1.9,2,2.1,2.2,2.2,2.3,2.3,2.5,2.7,3,1,1.1,1.2,1.2,1.3,1.4,1.4,1.5,1.6,1.6,1.5,1.5,1.5,1.6,1.6,1.7,1.7,1.8,1.9,2,2.3,2.6,1,1,1.1,1.1,1.2,1.3,1.3,1.3,1.3,1.3,1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.3,1.5,1.7,2,2.4,0.8,0.9,1,1,1.1,1.1,1.1,1,1,1,1,0.9,0.9,0.9,0.9,0.8,0.9,1,1.2,1.4,1.8,2.2,0.7,0.7,0.8,0.8,0.9,0.8,0.9,0.9,0.8,0.8,0.7,0.7,0.6,0.5,0.5,0.6,0.6,0.6,0.9,1.2,1.6,2.1,0.5,0.5,0.6,0.6,0.7,0.6,0.6,0.6,0.5,0.5,0.5,0.4,0.3,0.3,0.3,0.3,0.3,0.5,0.7,1.1,1.5,2,0.2,0.3,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0,0,0.1,0.2,0.3,0.6,1,1.5,2.1,-0.1,0,0.1,0.1,0.1,0.1,0.1,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.1,0,0.2,0.6,1,1.5,2.1,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.3,-0.2,-0.3,-0.4,-0.3,-0.4,-0.5,-0.4,-0.4,-0.3,-0.1,0.2,0.6,1,1.6,2,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-0.7,-0.7,-0.6,-0.4,-0.2,0.2,0.5,1,1.6,2,-1.1,-1,-0.9,-0.9,-0.9,-0.8,-0.8,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.7,-0.6,-0.2,0.2,0.6,1.1,1.5,2,-1.4,-1.3,-1.3,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.1,-1.1,-0.8,-0.6,-0.3,0.2,0.6,1.1,1.5,2.1,-1.7,-1.6,-1.6,-1.6,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.4,-1.3,-1,-0.8,-0.3,0.1,0.6,1,1.5,2.1,-2.1,-2,-2,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.8,-1.7,-1.5,-1.2,-0.9,-0.5,0,0.5,1,1.5,2.1,-2.5,-2.4,-2.4,-2.4,-2.3,-2.3,-2.3,-2.2,-2.2,-2.2,-2.2,-2.1,-1.9,-1.7,-1.3,-0.9,-0.6,-0.1,0.4,1,1.4,2,-2.9,-2.9,-2.9,-2.8,-2.7,-2.7,-2.7,-2.6,-2.6,-2.6,-2.5,-2.4,-2.2,-1.9,-1.5,-1.1,-0.7,-0.2,0.3,0.8,1.3,1.9,-3.3,-3.3,-3.3,-3.2,-3.1,-3.1,-3.1,-3,-2.9,-2.9,-2.8,-2.6,-2.4,-2.1,-1.7,-1.3,-0.9,-0.3,0.2,0.7,1.2,1.9,-3.8,-3.7,-3.7,-3.6,-3.5,-3.4,-3.4,-3.4,-3.3,-3.2,-3.1,-2.9,-2.7,-2.3,-1.9,-1.5,-1,-0.6,-0.1,0.5,1.1,1.7,-4.3,-4.2,-4,-4,-3.9,-3.9,-3.9,-3.8,-3.7,-3.6,-3.4,-3.2,-3,-2.6,-2.2,-1.8,-1.3,-0.8,-0.3,0.3,0.8,1.5,-4.7,-4.7,-4.5,-4.4,-4.3,-4.3,-4.3,-4.2,-4.1,-3.9,-3.7,-3.5,-3.2,-2.9,-2.5,-2.1,-1.6,-1,-0.5,0,0.7,1.3,-5.2,-5,-5,-4.9,-4.8,-4.7,-4.6,-4.6,-4.4,-4.2,-4.1,-3.8,-3.5,-3.2,-2.7,-2.3,-1.9,-1.4,-0.8,-0.3,0.4,1,-5.7,-5.5,-5.4,-5.3,-5.2,-5.1,-5,-4.9,-4.8,-4.6,-4.4,-4.1,-3.8,-3.4,-3,-2.7,-2.3,-1.8,-1.2,-0.6,0,0.6]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'e9e5dc',
    wall2: 'c3c7c6',
    trim: 'e2dcd0',
    roof: '3d3a39',
    roof2: '8a8d8a',
    base: 'd3ccc1',
    glass: '3b4145',
    door: '4e3b30',
    metal: '5a5f60',
    gold: 'c9a24e'
  },
  mat: {
    wall: 'stucco',
    wall2: 'metal_painted',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    roof2: 'membrane',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'part:0',
      h: 9.6,
      floors: [6,3.6],
      face: { style: 'arched', bay: 6, w: 3.4, h: 1.9, sillAt: 0.3, lights: [3,2], surround: 'none', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 6.6 }
    },
    {
      of: 'part:1',
      h: 10.8,
      floors: [4.6,3.3,2.9],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 2,
        sillAt: 0.27,
        lights: [2,3],
        surround: 'none',
        frame: '6d655e',
        trim: 'dcd6cb',
        glass: '3b4145',
        rows: { "0": { head: 'round', h: 2.7, w: 1.5, sillAt: 0.14, bay: 3.6 } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 1.5, lowerRise: 2.5, upper: 9, over: 0.15 }
    },
    {
      of: 'part:2',
      h: 10.8,
      floors: [4.6,3.3,2.9],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 2,
        sillAt: 0.27,
        lights: [2,3],
        surround: 'none',
        frame: '6d655e',
        trim: 'dcd6cb',
        glass: '3b4145',
        rows: { "0": { head: 'round', h: 2.7, w: 1.5, sillAt: 0.14, bay: 3.6 } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 1.5, lowerRise: 2.5, upper: 9, over: 0.15 }
    },
    {
      of: { ring: [[46.2,28.3],[68.6,28.3],[68.6,-6.4],[46.2,-6.4]] },
      h: 11.9,
      floors: [4.95,6.95],
      face: 'blank',
      faces: {
        "0": {
          style: 'georgian',
          bay: 3.6,
          w: 1.25,
          h: 2,
          sillAt: 0.27,
          lights: [2,3],
          surround: 'none',
          frame: '6d655e',
          trim: 'dcd6cb',
          glass: '3b4145',
          rows: { "0": 'blank' }
        },
        "2": {
          style: 'georgian',
          bay: 3.6,
          w: 1.25,
          h: 2,
          sillAt: 0.27,
          lights: [2,3],
          surround: 'none',
          frame: '6d655e',
          trim: 'dcd6cb',
          glass: '3b4145',
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.8, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { ring: [[46.6,27.9],[68.35,27.9],[68.35,-6],[46.6,-6]] },
      y: 11.95,
      h: 2.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 1.21,
        w: 0.68,
        h: 1.1,
        sillAt: 0.42,
        lights: [1,1],
        surround: 'none',
        trim: 'dcd6cb',
        edge: 0.6
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'mansard', lower: 2, lowerRise: 3, upper: 13, over: 0.2, crest: '4a4746' }
    },
    {
      of: { rect: [65.6,-2.35,7.9,8.3,0] },
      h: 11.9,
      floors: [4.95,6.95],
      face: 'blank',
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [65.6,24.15,7.9,8.3,0] },
      h: 11.9,
      floors: [4.95,6.95],
      face: 'blank',
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [65.3,-2.35,7.6,7.8,0] },
      y: 11.95,
      h: 2.5,
      floors: 1,
      face: {
        style: 'georgian',
        n: 5,
        w: 0.72,
        h: 1.15,
        sillAt: 0.42,
        lights: [1,1],
        surround: 'none',
        trim: 'dcd6cb',
        edge: 0.8
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 17, over: 0.35, gables: [1], maxGable: 12 }
    },
    {
      of: { rect: [65.3,24.15,7.6,7.8,0] },
      y: 11.95,
      h: 2.5,
      floors: 1,
      face: {
        style: 'georgian',
        n: 5,
        w: 0.72,
        h: 1.15,
        sillAt: 0.42,
        lights: [1,1],
        surround: 'none',
        trim: 'dcd6cb',
        edge: 0.8
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 17, over: 0.35, gables: [1], maxGable: 12 }
    },
    {
      of: { rect: [57.8,-54.7,22.3,16.9,0] },
      h: 11.3,
      floors: [4.6,3.3,2.9],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 2,
        sillAt: 0.27,
        lights: [2,3],
        surround: 'none',
        frame: '6d655e',
        trim: 'dcd6cb',
        glass: '3b4145',
        rows: { "0": { head: 'round', h: 2.7, w: 1.5, sillAt: 0.14, bay: 3.6 } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 1.9, lowerRise: 3.1, upper: 12, over: 0.15 }
    },
    {
      of: { rect: [59.2,75.5,20.4,15,0] },
      h: 11.3,
      floors: [4.6,3.3,2.9],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 2,
        sillAt: 0.27,
        lights: [2,3],
        surround: 'none',
        frame: '6d655e',
        trim: 'dcd6cb',
        glass: '3b4145',
        rows: { "0": { head: 'round', h: 2.7, w: 1.5, sillAt: 0.14, bay: 3.6 } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 1.9, lowerRise: 3.1, upper: 12, over: 0.15 }
    },
    {
      of: { ring: [[15.3,105],[48.8,105.8],[48.8,77],[15.7,77]] },
      h: 8.6,
      floors: [4.6,4],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.25,
        h: 2,
        sillAt: 0.27,
        lights: [2,3],
        surround: 'none',
        frame: '6d655e',
        trim: 'dcd6cb',
        glass: '3b4145',
        rows: { "0": { head: 'round', h: 2.7, w: 1.5, sillAt: 0.14, bay: 3.6 } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { ring: [[-6.3,-25.9],[0.7,32.2],[2.3,104.7],[15.3,104.9],[15.2,-49],[-6.3,-50]] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 6, w: 4.6, h: 0.66 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2' }
    },
    {
      of: {
        ring: [[-73.3,-48],[-53.6,-30.4],[-48.4,-30.2],[-48,-27.5],[-24.8,-27.8],[-24.3,-24.7],[-6.4,-25.9],[-6.4,-50],[-22.4,-51.2],[-35.5,-70.8],[-74.5,-74]]
      },
      y: 6.6,
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.6, glass: '4f6268', frame: 'aeb4b2' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: '8f918e',
      faces: [
        [[-73.3,6.55,-48],[-53.6,6.55,-30.4],[-35.5,6.55,-70.8],[-74.5,6.55,-74]],
        [[-53.6,6.55,-30.4],[-24.8,6.55,-27.8],[-22.4,6.55,-51.2],[-35.5,6.55,-70.8]],
        [[-24.8,6.55,-27.8],[-6.4,6.55,-25.9],[-6.4,6.55,-50],[-22.4,6.55,-51.2]]
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      at: [[-72,0,-50,1.2,6.5,1.2,0],[-54,0,-32.4,1.2,6.5,1.2,0],[-37,0,-29.4,1.2,6.5,1.2,0],[-20,0,-27,1.2,6.5,1.2,0],[-73,0,-72.6,1.2,6.5,1.2,0],[-37,0,-69,1.2,6.5,1.2,0],[-24,0,-49.6,1.2,6.5,1.2,0]]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 24.64,
      y: 0.9,
      w: 2.5,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 24.64,
      y: 6.7,
      w: 1.35,
      h: 2.75,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      frame: '6d655e',
      trim: 'c3bbad'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 1,
      at: [[68.72,6.4,3.66,0.42,0.24,2.5,0],[68.64999999999999,6.64,2.64,0.24,2.9,0.42,0],[68.64999999999999,6.64,4.68,0.24,2.9,0.42,0],[68.72,9.62,3.66,0.36,0.2,2.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 2,
      at: [[68.69999999999999,5.75,3.66,0.3,0.55,1.5,0],[68.75999999999999,5.95,2.66,0.3,0.45,0.24,0],[68.75999999999999,5.95,4.66,0.3,0.45,0.24,0]]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 21.02,
      y: 0.9,
      w: 2.5,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 21.02,
      y: 6.7,
      w: 1.35,
      h: 2.75,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      frame: '6d655e',
      trim: 'c3bbad'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 1,
      at: [[68.72,6.4,7.28,0.42,0.24,2.5,0],[68.64999999999999,6.64,6.26,0.24,2.9,0.42,0],[68.64999999999999,6.64,8.3,0.24,2.9,0.42,0],[68.72,9.62,7.28,0.36,0.2,2.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 2,
      at: [[68.69999999999999,5.75,7.28,0.3,0.55,1.5,0],[68.75999999999999,5.95,6.28,0.3,0.45,0.24,0],[68.75999999999999,5.95,8.28,0.3,0.45,0.24,0]]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 17.4,
      y: 0.9,
      w: 2.5,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 17.4,
      y: 6.7,
      w: 1.35,
      h: 2.75,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      frame: '6d655e',
      trim: 'c3bbad'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 1,
      at: [[68.72,6.4,10.9,0.42,0.24,2.5,0],[68.64999999999999,6.64,9.88,0.24,2.9,0.42,0],[68.64999999999999,6.64,11.92,0.24,2.9,0.42,0],[68.72,9.62,10.9,0.36,0.2,2.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 2,
      at: [[68.69999999999999,5.75,10.9,0.3,0.55,1.5,0],[68.75999999999999,5.95,9.9,0.3,0.45,0.24,0],[68.75999999999999,5.95,11.9,0.3,0.45,0.24,0]]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 13.78,
      y: 0.9,
      w: 2.5,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 13.78,
      y: 6.7,
      w: 1.35,
      h: 2.75,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      frame: '6d655e',
      trim: 'c3bbad'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 1,
      at: [[68.72,6.4,14.52,0.42,0.24,2.5,0],[68.64999999999999,6.64,13.5,0.24,2.9,0.42,0],[68.64999999999999,6.64,15.54,0.24,2.9,0.42,0],[68.72,9.62,14.52,0.36,0.2,2.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 2,
      at: [[68.69999999999999,5.75,14.52,0.3,0.55,1.5,0],[68.75999999999999,5.95,13.52,0.3,0.45,0.24,0],[68.75999999999999,5.95,15.52,0.3,0.45,0.24,0]]
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 10.16,
      y: 0.9,
      w: 2.5,
      h: 4.3,
      head: 'round',
      lights: [3,4],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 10.16,
      y: 6.7,
      w: 1.35,
      h: 2.75,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      frame: '6d655e',
      trim: 'c3bbad'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 1,
      at: [[68.72,6.4,18.14,0.42,0.24,2.5,0],[68.64999999999999,6.64,17.12,0.24,2.9,0.42,0],[68.64999999999999,6.64,19.16,0.24,2.9,0.42,0],[68.72,9.62,18.14,0.36,0.2,2.5,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c8c0b2',
      near: 2,
      at: [[68.69999999999999,5.75,18.14,0.3,0.55,1.5,0],[68.75999999999999,5.95,17.14,0.3,0.45,0.24,0],[68.75999999999999,5.95,19.14,0.3,0.45,0.24,0]]
    },
    {
      t: 'dormers',
      mass: 4,
      edge: 1,
      n: 5,
      us: [0.29,0.39,0.5,0.61,0.72],
      w: 2.2,
      h: 1.05,
      roof: 'round',
      slot: 'roof',
      near: 1
    },
    { t: 'dormers', mass: 1, edge: 1, bay: 5.4, w: 1.4, h: 1.2, roof: 'flat', near: 1 },
    { t: 'dormers', mass: 2, edge: 1, bay: 5.4, w: 1.4, h: 1.2, roof: 'flat', near: 1 },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      y: 1,
      w: 1.5,
      h: 2.9,
      head: 'round',
      lights: [2,3],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      y: 5.7,
      w: 1.4,
      h: 2.1,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      frame: '6d655e',
      trim: 'c8c0b2'
    },
    {
      t: 'window',
      mass: 5,
      edge: 1,
      y: 8.9,
      w: 1.4,
      h: 1.9,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      frame: '6d655e',
      trim: 'dcd6cb'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd0c8bb',
      near: 1,
      at: [[69.67,4.95,-5.7,0.32,6.5,0.62,0],[69.67,4.95,-4.7,0.32,6.5,0.62,0],[69.67,4.95,0,0.32,6.5,0.62,0],[69.67,4.95,1,0.32,6.5,0.62,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c3baab',
      near: 1,
      at: [[69.71,11.1,-5.2,0.44,0.5,1.75,0],[69.71,4.95,-5.2,0.44,0.45,1.75,0],[69.71,11.1,0.5,0.44,0.5,1.75,0],[69.71,4.95,0.5,0.44,0.45,1.75,0],[69.69,5.4,-2.35,0.36,0.22,2.3,0],[69.69,7.95,-2.35,0.4,0.2,2.3,0]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfc7b9',
      near: 2,
      faces: [[[69.85,8.15,-1.2000000000000002],[69.85,8.15,-3.5],[69.85,8.5,-2.95],[69.85,8.62,-2.35],[69.85,8.5,-1.75]]]
    },
    { t: 'bands', mass: 5, ys: [1.15,1.77,2.39,3.01,3.63,4.25], h: 0.1, out: 0.07, color: 'b7afa2', near: 1 },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      y: 1,
      w: 1.5,
      h: 2.9,
      head: 'round',
      lights: [2,3],
      surround: 'none',
      frame: '4a4643',
      trim: 'cfc8bc'
    },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      y: 5.7,
      w: 1.4,
      h: 2.1,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      frame: '6d655e',
      trim: 'c8c0b2'
    },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      y: 8.9,
      w: 1.4,
      h: 1.9,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      frame: '6d655e',
      trim: 'dcd6cb'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd0c8bb',
      near: 1,
      at: [[69.67,4.95,20.8,0.32,6.5,0.62,0],[69.67,4.95,21.8,0.32,6.5,0.62,0],[69.67,4.95,26.5,0.32,6.5,0.62,0],[69.67,4.95,27.5,0.32,6.5,0.62,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c3baab',
      near: 1,
      at: [[69.71,11.1,21.3,0.44,0.5,1.75,0],[69.71,4.95,21.3,0.44,0.45,1.75,0],[69.71,11.1,27,0.44,0.5,1.75,0],[69.71,4.95,27,0.44,0.45,1.75,0],[69.69,5.4,24.15,0.36,0.22,2.3,0],[69.69,7.95,24.15,0.4,0.2,2.3,0]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfc7b9',
      near: 2,
      faces: [
        [[69.85,8.15,25.299999999999997],[69.85,8.15,23],[69.85,8.5,23.549999999999997],[69.85,8.62,24.15],[69.85,8.5,24.75]]
      ]
    },
    { t: 'bands', mass: 6, ys: [1.15,1.77,2.39,3.01,3.63,4.25], h: 0.1, out: 0.07, color: 'b7afa2', near: 1 },
    { t: 'front', mass: 9, edge: 1, shape: 'baroque', w: 6.4, h: 3, thick: 0.6, near: 1 },
    { t: 'front', mass: 10, edge: 1, shape: 'baroque', w: 6.4, h: 3, thick: 0.6, near: 1 },
    {
      t: 'boxes',
      slot: 'paint',
      color: '4b4748',
      at: [[71.5,4.25,10.9,5.8,0.3,18.8,0],[74.39999999999999,3.92,10.9,0.12,0.62,18.8,0]]
    },
    {
      t: 'boxes',
      slot: 'paint',
      color: '5d595a',
      near: 2,
      at: [[74.41999999999999,3.78,1.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,2.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,2.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,2.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,3.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,3.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,4.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,4.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,4.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,5.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,5.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,6.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,6.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,6.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,7.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,7.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,8.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,8.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,8.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,9.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,9.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,10.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,10.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,10.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,11.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,11.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,12.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,12.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,12.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,13.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,13.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,14.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,14.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,14.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,15.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,15.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,16.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,16.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,16.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,17.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,17.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,18.1,0.1,0.16,0.24,0],[74.41999999999999,3.78,18.5,0.1,0.16,0.24,0],[74.41999999999999,3.78,18.9,0.1,0.16,0.24,0],[74.41999999999999,3.78,19.3,0.1,0.16,0.24,0],[74.41999999999999,3.78,19.7,0.1,0.16,0.24,0],[74.41999999999999,3.78,20.1,0.1,0.16,0.24,0]]
    },
    { t: 'column', at: [73.19999999999999,2.71], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,4.61], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,6.33], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,8.23], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,9.95], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,11.85], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,13.57], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,15.47], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,17.19], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'column', at: [73.19999999999999,19.09], h: 3.95, r: 0.27, order: 'doric', color: 'd9d3c7', near: 1 },
    { t: 'boxes', slot: 'glass', color: '26282a', at: [[68.66,0.4,10.9,0.1,2.7,17.6,0]] },
    { t: 'sign', at: [74.3,10.9], deg: -90, y: 4.72, h: 0.72, w: 10.6, text: 'CENTRALSTATION', color: 'f4f4f2', d: 0.12 },
    {
      t: 'rods',
      slot: 'paint',
      color: '6b6768',
      near: 2,
      lines: [
        [[74.19999999999999,4.6,5.6],[74.19999999999999,4.6,16.2],0.03],
        [[74.19999999999999,4.95,5.6],[74.19999999999999,4.95,16.2],0.03],
        [[74.19999999999999,5.5,5.6],[74.19999999999999,5.5,16.2],0.03]
      ]
    },
    { t: 'door', mass: 3, edge: 1, x: 17.4, w: 2.6, h: 3, surround: 'none', color: '3b3533', near: 2 },
    { t: 'rods', slot: 'paint', color: 'b7c6cf', lines: [[[58,17.5,10.9],[58,27.5,10.9],0.12]] },
    {
      t: 'boxes',
      slot: 'roof',
      color: '2f2c2c',
      near: 1,
      at: [[56,17.2,2,1.2,1.5,0.8,0],[56,17.2,19.5,1.2,1.5,0.8,0],[52,13,-20,1,1.5,0.8,0],[52,13,-34,1,1.5,0.8,0],[52,13,42,1,1.5,0.8,0],[52,13,56,1,1.5,0.8,0]]
    },
    {
      t: 'statue',
      at: [84,9],
      deg: -90,
      h: 2.7,
      pedestal: [1.9,3],
      stone: 'c9c3b6',
      base: 'b5afa3',
      color: '6f9a8d',
      pose: 'stand',
      arms: ["hip","down"],
      wear: 'coat',
      hair: 'short',
      near: 1
    },
    { t: 'boxes', slot: 'paint', color: '5f8578', near: 2, at: [[84.98,2.1,9,0.08,0.5,1.7,0]] },
    { t: 'rods', slot: 'paint', color: 'cbbd9c', near: 1, lines: [[[83,0,-4],[83,4.4,-4],0.24]] },
    { t: 'rods', slot: 'paint', color: '4a4a48', near: 1, lines: [[[82.6,5,-4],[83.4,5,-4],0.62]] },
    { t: 'rods', slot: 'paint', color: 'ece9df', near: 1, lines: [[[82.56,5,-4],[83.44,5,-4],0.52]] },
    {
      t: 'rods',
      slot: 'paint',
      color: 'c9a24e',
      near: 1,
      lines: [[[83,5.6,-4],[83,6.7,-4],0.13],[[83,6.25,-4.35],[83,6.25,-3.65],0.09]]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '2c2b2c',
      near: 2,
      lines: [
        [[72.4,0,30.2],[72.4,4.3,30.2],0.07],
        [[72.4,3.9,29.599999999999998],[72.4,4.25,30.8],0.04],
        [[72.4,3.7,29.599999999999998],[72.4,4.1,29.599999999999998],0.16],
        [[72.4,3.7,30.8],[72.4,4.1,30.8],0.16]
      ]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '2c2b2c',
      near: 2,
      lines: [
        [[72.4,0,19.4],[72.4,4.3,19.4],0.07],
        [[72.4,3.9,18.799999999999997],[72.4,4.25,20],0.04],
        [[72.4,3.7,18.799999999999997],[72.4,4.1,18.799999999999997],0.16],
        [[72.4,3.7,20],[72.4,4.1,20],0.16]
      ]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '2c2b2c',
      near: 2,
      lines: [
        [[72.4,0,2.2],[72.4,4.3,2.2],0.07],
        [[72.4,3.9,1.6],[72.4,4.25,2.8000000000000003],0.04],
        [[72.4,3.7,1.6],[72.4,4.1,1.6],0.16],
        [[72.4,3.7,2.8000000000000003],[72.4,4.1,2.8000000000000003],0.16]
      ]
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '2c2b2c',
      near: 2,
      lines: [
        [[72.4,0,-8.4],[72.4,4.3,-8.4],0.07],
        [[72.4,3.9,-9],[72.4,4.25,-7.800000000000001],0.04],
        [[72.4,3.7,-9],[72.4,4.1,-9],0.16],
        [[72.4,3.7,-7.800000000000001],[72.4,4.1,-7.800000000000001],0.16]
      ]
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
