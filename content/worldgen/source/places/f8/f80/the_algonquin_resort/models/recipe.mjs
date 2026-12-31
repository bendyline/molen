// The Algonquin Resort: The Algonquin Resort: a long white hotel of several wings under steep dark red roofs, with eight-sided stair towers, rows of dormers and half-timbered gables. A covered bridge over the street joins it to the newer wing, built in the same manner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_algonquin_resort',
  title: 'The Algonquin Resort',
  anchor: [-67.05517821,45.08074045],
  heading: -36.87,
  description: 'The Algonquin Resort: a long white hotel of several wings under steep dark red roofs, with eight-sided stair towers, rows of dormers and half-timbered gables. A covered bridge over the street joins it to the newer wing, built in the same manner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -93.2,
    z: -66.3,
    step: 8,
    nx: 24,
    h: [-1.7,-1.3,-0.9,-0.7,-0.4,-0.2,-0.1,0.1,0.2,0.2,0.3,0.3,0.3,0.2,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1.2,-1.8,-1.4,-1,-0.7,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1,-1.9,-1.5,-1.1,-0.8,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.8,-0.9,-2,-1.6,-1.2,-0.9,-0.5,-0.3,-0.1,0.1,0.2,0.3,0.3,0.4,0.4,0.3,0.2,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-2.2,-1.7,-1.3,-1,-0.6,-0.4,-0.2,0,0.1,0.2,0.4,0.3,0.3,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-2.3,-1.9,-1.5,-1.1,-0.8,-0.5,-0.2,0,0.1,0.2,0.3,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-2.4,-2,-1.7,-1.3,-0.9,-0.6,-0.3,-0.1,0,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-2.5,-2.1,-1.8,-1.4,-1.1,-0.8,-0.5,-0.3,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.2,0.1,0.1,0,-0.1,-0.1,-0.3,-0.4,-0.5,-2.8,-2.3,-1.9,-1.5,-1.2,-1,-0.7,-0.5,-0.4,-0.2,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.4,-3.1,-2.6,-2.1,-1.8,-1.5,-1.2,-0.9,-0.7,-0.6,-0.4,-0.3,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.2,-0.2,-0.3,-3.3,-2.9,-2.5,-2.1,-1.7,-1.5,-1.2,-1,-0.8,-0.6,-0.5,-0.3,-0.2,-0.1,-0.1,0.1,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.2,-3.5,-3.1,-2.7,-2.4,-2.1,-1.8,-1.5,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,0,0,0.1,0.1,0.1,0,0,-0.1,-0.2,-3.9,-3.3,-2.9,-2.7,-2.5,-2.2,-1.8,-1.5,-1.3,-1.1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.1,0,0,0.1,0.1,0.1,0,-0.1,-0.2,-4.3,-3.6,-3.2,-2.9,-2.7,-2.6,-2.2,-1.9,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.5,-0.3,-0.1,-0.1,0,0.1,0.1,0,-0.1,-0.2,-4.8,-3.9,-3.5,-3.2,-3,-2.9,-2.6,-2.3,-2,-1.7,-1.5,-1.2,-1,-0.9,-0.6,-0.4,-0.3,-0.2,-0.1,0,0,0,0,-0.1,-5.5,-4.6,-3.8,-3.5,-3.4,-3.2,-3,-2.8,-2.5,-2.1,-1.8,-1.5,-1.3,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0,-6.2,-5.1,-4.5,-3.9,-3.8,-3.7,-3.4,-3.2,-2.9,-2.6,-2.2,-1.9,-1.6,-1.3,-1,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.1,0,-7.1,-5.9,-4.9,-4.5,-4.4,-4.2,-3.9,-3.6,-3.2,-2.9,-2.5,-2.2,-1.8,-1.5,-1.2,-0.9,-0.6,-0.5,-0.3,-0.2,-0.1,0,0,0]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'f0efe8',
    wall2: 'f0efe8',
    trim: 'e6e2da',
    base: 'cfcbc0',
    roof: '7f3033',
    roof2: '8d8a84',
    glass: '46605a',
    door: '4d5a52',
    gold: '5a4a44'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stucco',
    trim: 'wood_painted_lap',
    base: 'stucco',
    roof: 'shingle_asphalt',
    roof2: 'membrane'
  },
  masses: [
    {
      of: {
        ring: [[-89.22,-0.01],[-87.58,3.07],[-80.32,6.4],[-82.14,10.57],[-71.43,39.15],[-68.22,40.51],[-71.35,47.13],[-65.94,53.28],[-58.56,56.44],[-57.21,60.62],[-50.18,60.37],[-49.96,53.41],[-36.89,24.73],[-31.33,19.42],[-6.7,10.49],[-3.54,11.53],[-0.21,20.09],[7.21,17.23],[3.92,8.97],[5.74,5.84],[15.31,2.22],[7,-20.09],[3.12,-18.78],[-4,-34],[-15,-35],[-14,-10],[-45,1],[-77.54,-11.02],[-75.56,-15.07],[-81.2,-17.73]]
      },
      h: 4.7,
      floors: 1,
      face: { bay: 4, w: 1.9, h: 0.6, lights: [2,2], surround: 'none', sill: false, glass: '46605a' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, slot: 'roof2' }
    },
    {
      of: { ring: [[-50.5,19.6],[-45.2,3.49],[-83.1,-13.6],[-88.7,2.6]] },
      h: 12.4,
      floors: [4.6,3.9,3.9],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "1": { head: 'round', w: 1.5, bay: 3.6, h: 0.6 } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[-39.9,18],[9.54,-0.27],[4.02,-14.69],[-45.2,3.49]] },
      h: 12.4,
      floors: [4.6,3.9,3.9],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "1": { head: 'round', w: 1.5, bay: 3.6, h: 0.6 } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[-71.35,47.13],[-55.44,54.04],[-39.4,19.2],[-55.2,12.3]] },
      h: 12.4,
      floors: [4.6,3.9,3.9],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "1": { head: 'round', w: 1.5, bay: 3.6, h: 0.6 } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[-15.2,-30.3],[-9,-44.2],[-47.39,-61.41],[-53.54,-47.58]] },
      h: 12.4,
      floors: [4.6,3.9,3.9],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "1": { head: 'round', w: 1.5, bay: 3.6, h: 0.6 } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[-22.9,-36.3],[-11.6,-4.9],[2.9,-10.2],[-8.3,-40.6]] },
      h: 12.4,
      floors: [4.6,3.9,3.9],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "1": { head: 'round', w: 1.5, bay: 3.6, h: 0.6 } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[49.6,35.5],[64.2,30.1],[45.2,-21.3],[30.5,-16.5]] },
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "0": { head: 'round' } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[48,35],[75.27,47.72],[81.8,33.38],[54.4,21.2]] },
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: {
        bay: 3.3,
        w: 1.15,
        h: 0.52,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '46605a',
        rows: { "0": { head: 'round' } }
      },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 43, over: 0.7, trim: 'e6e2da', maxGable: 24, gableColor: 'f0efe8' }
    },
    {
      of: { ring: [[40.6,-23.2],[57.6,-29.57],[55.24,-35.56],[60.26,-37.33],[54.82,-51.16],[34.54,-43.45]] },
      h: 8.4,
      floors: 2,
      face: { bay: 3.3, w: 1.15, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.5, trim: 'e6e2da' }
    },
    {
      of: { ring: [[29.78,-31.47],[37.79,-34.42],[34.03,-44.88],[25.98,-42.23]] },
      h: 9.4,
      floors: 2,
      face: { bay: 3.3, w: 1.15, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: 70, pitch: 40, over: 0.5, trim: 'e6e2da' }
    },
    {
      of: { ring: [[30.62,-31.9],[34.79,-20.59],[43.6,-23.8],[39.6,-35]] },
      h: 7.4,
      floors: 2,
      face: { bay: 3.3, w: 1.15, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: 70, pitch: 34, over: 0.4, trim: 'e6e2da' }
    },
    {
      of: { rect: [22,-10.6,23,4.5,-20.6] },
      y: 4.4,
      h: 3.4,
      floors: 1,
      face: { bay: 3, w: 1.15, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 40, over: 0.4, trim: 'e6e2da' }
    },
    {
      of: { circle: [-41.1,15,6.6,8,22.5] },
      y: 0.02,
      h: 15,
      floors: [4.6,3.9,3.9,2.6],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 9, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 }
    },
    {
      of: { circle: [-3.5,1.2,6.2,8,22.5] },
      y: 0.02,
      h: 15,
      floors: [4.6,3.9,3.9,2.6],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 9, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 }
    },
    {
      of: { circle: [-11.2,-43.8,6.2,8,22.5] },
      y: 0.02,
      h: 15,
      floors: [4.6,3.9,3.9,2.6],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 8.6, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 }
    },
    {
      of: { circle: [-57,16.6,4.4,8,22.5] },
      y: 0.02,
      h: 14.6,
      floors: [4.6,3.9,3.9,2.6],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 7.4, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 }
    },
    {
      of: { circle: [-50.4,-54.6,4,8,22.5] },
      y: 0.02,
      h: 14.6,
      floors: [4.6,3.9,3.9,2.6],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 6.6, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 },
      near: 1
    },
    {
      of: { circle: [52.3,33.7,5.4,8,22.5] },
      y: 0.02,
      h: 13.4,
      floors: [3.6,3.4,3.4,3],
      face: { bay: 99, w: 1, h: 0.56, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.7, w: 0.2, d: 0.08, y: 4.6, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2,3],
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 8, over: 0.8, trim: 'e6e2da', finial: 'ball', finialH: 1.4 }
    },
    {
      of: { circle: [-74.1,23.4,5.4,8,22.5] },
      near: 1,
      y: 4.7,
      h: 3.6,
      floors: 1,
      face: { bay: 99, w: 1.5, h: 0.66, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 4.8, over: 0.7, trim: 'e6e2da', finial: 'ball' }
    },
    {
      of: { rect: [-63.24,50.22,15.4,3,23.48] },
      y: 4.7,
      h: 7.7,
      floors: 2,
      face: { bay: 99, w: 1.9, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 4 },
      pilasters: { bay: 1.35, w: 0.22, d: 0.09, color: '4a332f', caps: false, under: 0.2 },
      courses: [1],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 113.48, rise: 7, over: 0.7, trim: '4a332f', gableColor: 'f0efe8' }
    },
    {
      of: { rect: [34.88,-6.31,6.4,3,69.83] },
      y: 0.02,
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: { bay: 99, w: 1.5, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.5, w: 0.2, d: 0.08, y: 4, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 159.82999999999998, rise: 3.8, over: 0.5, trim: '4a332f', gableColor: 'f0efe8' }
    },
    {
      of: { rect: [40.04,7.73,6.4,3,69.83] },
      y: 0.02,
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: { bay: 99, w: 1.5, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.5, w: 0.2, d: 0.08, y: 4, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 159.82999999999998, rise: 3.8, over: 0.5, trim: '4a332f', gableColor: 'f0efe8' }
    },
    {
      of: { rect: [45.2,21.77,6.4,3,69.83] },
      y: 0.02,
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: { bay: 99, w: 1.5, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.5, w: 0.2, d: 0.08, y: 4, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 159.82999999999998, rise: 3.8, over: 0.5, trim: '4a332f', gableColor: 'f0efe8' }
    },
    {
      of: { rect: [65.16,42.34,7,3,25.01] },
      y: 0.02,
      h: 11,
      floors: [3.6,3.4,3.4],
      face: { bay: 99, w: 1.5, h: 0.52, lights: [2,2], surround: 'none', sill: false, glass: '46605a', n: 2 },
      pilasters: { bay: 1.5, w: 0.2, d: 0.08, y: 4, color: '4a332f', caps: false, under: 0.2 },
      courses: [1,2],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 115.01, rise: 5.2, over: 0.5, trim: '4a332f', gableColor: 'f0efe8' }
    },
    {
      of: { rect: [-8.35,9.11,24,6.4,-20.28] },
      y: 4.75,
      h: 0.4,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 16, over: 0.4 }
    }
  ],
  parts: [
    { t: 'dormers', near: 1, mass: 1, edges: [3], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 1, edges: [1], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 2, edges: [0], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 2, edges: [2], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 3, edges: [3], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 3, edges: [1], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 4, edges: [3], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 4, edges: [1], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 5, edges: [0], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 5, edges: [2], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 6, edges: [1], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 6, edges: [3], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 1, mass: 7, edges: [0], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    { t: 'dormers', near: 2, mass: 7, edges: [2], bay: 6.6, w: 2.1, h: 1.9, in: 0.8, roof: 'gable', color: 'f0efe8' },
    {
      t: 'gate',
      at: [22,-10.6],
      deg: -20.6,
      w: 21.6,
      thick: 3.9,
      h: 4.35,
      cornice: 'none',
      arches: [
        { u: 0.2, w: 4.4, h: 3.3, head: 'round' },
        { u: 0.5, w: 4.8, h: 3.6, head: 'round' },
        { u: 0.8, w: 4.4, h: 3.3, head: 'round' }
      ]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '4a332f',
      at: [[-69.04,12.4,49.36,0.2,1.49,0.14,23.48],[-67.31,12.4,50.11,0.2,3.21,0.14,23.48],[-65.57,12.4,50.86,0.2,4.93,0.14,23.48],[-63.84,12.4,51.62,0.2,6.65,0.14,23.48],[-62.1,12.4,52.37,0.2,4.93,0.14,23.48],[-60.37,12.4,53.13,0.2,3.21,0.14,23.48],[-58.63,12.4,53.88,0.2,1.49,0.14,23.48],[-63.83800000000001,14.92,51.6184,8.93,0.2,0.16,23.48],[-63.83800000000001,12.4,51.6184,14.78,0.24,0.18,23.48]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '4a332f',
      at: [[32.58,10.4,-7.97,0.2,0.65,0.14,69.83],[32.85,10.4,-7.24,0.2,1.58,0.14,69.83],[33.12,10.4,-6.5,0.2,2.52,0.14,69.83],[33.39,10.4,-5.76,0.2,3.45,0.14,69.83],[33.66,10.4,-5.02,0.2,2.52,0.14,69.83],[33.93,10.4,-4.28,0.2,1.58,0.14,69.83],[34.2,10.4,-3.55,0.2,0.65,0.14,69.83],[33.39,11.77,-5.76,3.71,0.2,0.16,69.83],[33.39,10.4,-5.76,6.14,0.24,0.18,69.83]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '4a332f',
      at: [[37.74,10.4,6.07,0.2,0.65,0.14,69.83],[38.01,10.4,6.8,0.2,1.58,0.14,69.83],[38.28,10.4,7.54,0.2,2.52,0.14,69.83],[38.55,10.4,8.28,0.2,3.45,0.14,69.83],[38.82,10.4,9.02,0.2,2.52,0.14,69.83],[39.09,10.4,9.76,0.2,1.58,0.14,69.83],[39.36,10.4,10.49,0.2,0.65,0.14,69.83],[38.55,11.77,8.28,3.71,0.2,0.16,69.83],[38.55,10.4,8.28,6.14,0.24,0.18,69.83]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '4a332f',
      at: [[42.89,10.4,20.11,0.2,0.65,0.14,69.83],[43.16,10.4,20.84,0.2,1.58,0.14,69.83],[43.43,10.4,21.58,0.2,2.52,0.14,69.83],[43.7,10.4,22.32,0.2,3.45,0.14,69.83],[43.97,10.4,23.06,0.2,2.52,0.14,69.83],[44.24,10.4,23.8,0.2,1.58,0.14,69.83],[44.51,10.4,24.53,0.2,0.65,0.14,69.83],[43.7,11.77,22.32,3.71,0.2,0.16,69.83],[43.7,10.4,22.32,6.14,0.24,0.18,69.83]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '4a332f',
      at: [[62.15,11,42.69,0.2,1.02,0.14,25.01],[62.93,11,43.05,0.2,2.29,0.14,25.01],[63.71,11,43.42,0.2,3.57,0.14,25.01],[64.49,11,43.78,0.2,4.85,0.14,25.01],[65.27,11,44.14,0.2,3.57,0.14,25.01],[66.05,11,44.51,0.2,2.29,0.14,25.01],[66.83,11,44.87,0.2,1.02,0.14,25.01],[64.49,12.87,43.78,4.06,0.2,0.16,25.01],[64.49,11,43.78,6.72,0.24,0.18,25.01]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      at: [[-17.79,0,15.59,0.4,4.8,0.4,-20.28],[-14.32,0,14.3,0.4,4.8,0.4,-20.28],[-10.85,0,13.02,0.4,4.8,0.4,-20.28],[-7.38,0,11.74,0.4,4.8,0.4,-20.28],[-3.9,0,10.46,0.4,4.8,0.4,-20.28],[-0.43,0,9.17,0.4,4.8,0.4,-20.28],[3.04,0,7.89,0.4,4.8,0.4,-20.28]]
    },
    { t: 'chimneys', at: [[-22,2.5,21.6,1.6,1,-20],[-62,2,21.6,1.6,1,24],[60,13,18.6,1.4,1,70]], color: '6a4a42' },
    { t: 'flag', at: [-3.5,25.2,1.2], h: 5.5, color: 'c8372f' }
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
