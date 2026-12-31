// Ivangorod Fortress: Border fortress above the Narva river opposite the town of Narva, begun in 1492. Long high limestone curtain walls join round and square towers with dark cone roofs; the ruins of the first small fort, a red-roofed gate range and two churches stand inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ivangorod_fortress',
  title: 'Ivangorod Fortress',
  anchor: [28.20778,59.37472],
  heading: 0,
  description: 'Border fortress above the Narva river opposite the town of Narva, begun in 1492. Long high limestone curtain walls join round and square towers with dark cone roofs; the ruins of the first small fort, a red-roofed gate range and two churches stand inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[11.01,6.41],[19.98,12.49],[26.07,3.52],[17.25,-2.56]] },
    {
      ring: [[-68.24,-8.34],[-68.54,-6.06],[-68.08,-5.15],[-67.32,-4.39],[-65.35,-3.63],[-57.59,-1.96],[-56.37,-2.41],[-55.31,-3.17],[-54.55,-4.24],[-54.09,-5.45],[-54.24,-6.82],[-54.7,-7.89],[-55.61,-8.95],[-56.83,-9.56],[-59.87,-10.47],[-58.05,-19.45],[-58.65,-21.12],[-59.42,-21.73],[-62.76,-22.64],[-62.31,-25.08],[-77.21,-28.73],[-78.73,-22.64],[-82.84,-23.71],[-84.97,-15.49],[-80.71,-14.58],[-81.32,-11.54]]
    },
    { ring: [[-47.09,17.67],[-42.84,11.13],[-52.57,4.13],[-57.44,10.67]] },
    { ring: [[53.75,-48.96],[55.42,-47.89],[22.87,1.24],[25.46,3.06],[65.31,-56.71],[65.01,-58.54],[60.6,-59.91]] },
    { ring: [[20.59,11.43],[110.18,74.55],[111.09,72.58],[22.26,9.15]] },
    { ring: [[-72.34,-58.23],[-46.49,-37.7],[-44.36,-40.29],[-67.32,-59.15]] }
  ],
  parts: [],
  ground: {
    x: -197.1,
    z: -144.7,
    step: 14,
    nx: 25,
    h: [-19.9,-17.7,-14.5,-12.5,-11.3,-10.3,-9.2,-8.2,-7.1,-6.2,-5.8,-5.8,-6.2,-6.8,-7.5,-8.1,-8.7,-9.2,-9.7,-10.1,-10.5,-10.9,-11.4,-11.8,-12,-19.2,-16.1,-13,-11.4,-10.4,-9.4,-8.2,-7,-5.9,-5,-4.5,-4.6,-5.1,-5.6,-6.4,-7,-7.7,-8.3,-8.9,-9.4,-9.9,-10.5,-11.1,-11.5,-11.9,-18.3,-14.5,-12.1,-10.8,-9.7,-8.5,-7.3,-6,-4.9,-3.8,-3.3,-3.4,-3.9,-4.5,-5.3,-6,-6.8,-7.5,-8.1,-8.7,-9.3,-9.9,-10.7,-11.2,-11.6,-17.7,-13.5,-11.5,-10.3,-9,-7.7,-6.4,-5.1,-3.8,-2.7,-2.1,-2.3,-2.9,-3.5,-4.2,-5.1,-5.9,-6.6,-7.2,-7.9,-8.6,-9.4,-10.1,-10.8,-11.1,-17.2,-12.9,-11.1,-9.9,-8.6,-7.2,-5.8,-4.3,-2.9,-1.6,-1.1,-1.2,-1.8,-2.5,-3.3,-4.2,-5,-5.7,-6.5,-7.2,-7.9,-8.7,-9.5,-10.1,-10.6,-16,-12.5,-10.9,-9.6,-8.2,-6.6,-5.1,-3.5,-2,-0.6,0,-0.2,-0.8,-1.6,-2.4,-3.2,-4,-4.9,-5.6,-6.3,-7.2,-7.9,-8.8,-9.5,-10,-14.4,-12,-10.6,-9.3,-7.9,-6.2,-4.6,-3,-1.3,0.1,0.9,0.7,0.1,-0.7,-1.5,-2.4,-3.2,-4,-4.8,-5.6,-6.4,-7.2,-8.1,-8.8,-9.3,-13.3,-11.6,-10.4,-9.2,-7.7,-6,-4.2,-2.5,-0.7,0.8,1.6,1.5,0.9,0.1,-0.7,-1.6,-2.4,-3.2,-4,-4.8,-5.7,-6.5,-7.3,-8.1,-8.6,-12.9,-11.6,-10.4,-9.2,-7.6,-5.9,-4,-2.2,-0.3,1.3,2,1.9,1.4,0.6,-0.2,-1,-1.7,-2.6,-3.3,-4.2,-4.9,-5.8,-6.7,-7.4,-8,-14,-12.4,-10.7,-9.3,-7.7,-6,-4.2,-2.3,-0.5,1.1,1.9,1.9,1.4,0.7,0.1,-0.6,-1.3,-2,-2.7,-3.6,-4.4,-5.2,-6,-6.7,-7.3,-16,-14.2,-11.4,-9.6,-8.1,-6.3,-4.6,-2.7,-0.9,0.7,1.5,1.6,1.2,0.6,0.1,-0.4,-1,-1.6,-2.3,-3,-3.8,-4.6,-5.4,-6.1,-6.6,-18,-16.1,-12.9,-10.9,-8.9,-6.9,-5.2,-3.5,-1.8,-0.2,0.6,0.8,0.5,0.2,-0.2,-0.4,-0.8,-1.2,-1.9,-2.5,-3.3,-4,-4.8,-5.4,-6,-19.1,-17.7,-15.1,-13.2,-10.1,-7.8,-6.2,-4.5,-2.8,-1.4,-0.5,-0.2,-0.2,-0.4,-0.6,-0.6,-0.8,-1.1,-1.5,-2.2,-2.9,-3.5,-4.2,-4.9,-5.4,-19.4,-18.7,-17.5,-15.8,-12,-9.4,-8,-6.1,-4.1,-2.7,-1.7,-1.3,-1.2,-1.2,-1,-0.9,-0.8,-1,-1.4,-1.9,-2.5,-3.1,-3.8,-4.4,-4.8,-19.4,-19.2,-18.9,-17.8,-14.6,-12.6,-11.4,-8.6,-5.6,-4,-3,-2.6,-2.3,-2,-1.7,-1.4,-1,-1.1,-1.4,-1.8,-2.3,-2.9,-3.6,-4.1,-4.5,-19.4,-19.4,-19.4,-18.8,-17.1,-16.1,-15.3,-11.5,-7.7,-5.9,-4.5,-3.8,-3.4,-2.9,-2.5,-1.9,-1.4,-1.3,-1.6,-2,-2.4,-2.9,-3.4,-4,-4.4,-19.4,-19.4,-19.4,-19.2,-18.8,-18.4,-17.9,-14.6,-11,-8.6,-6.1,-5,-4.5,-3.9,-3.3,-2.7,-2.2,-1.9,-2.1,-2.3,-2.7,-3.2,-3.7,-4.2,-4.5,-19.4,-19.4,-19.4,-19.4,-19.3,-19.2,-19,-17.1,-14.9,-12,-8.1,-6.7,-5.8,-5,-4.4,-3.7,-3.1,-2.8,-2.9,-3.1,-3.4,-3.8,-4.2,-4.6,-4.8,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.3,-18.7,-17.7,-15.1,-11.1,-9.2,-7.4,-6.2,-5.5,-4.8,-4.1,-3.9,-3.9,-4,-4.3,-4.6,-5,-5.3,-5.5,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-19,-17.4,-14.8,-12.8,-9.4,-7.8,-7,-6.1,-5.4,-5.2,-5.1,-5.3,-5.4,-5.7,-6,-6.2,-6.2,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.3,-18.7,-17.7,-15.9,-12,-10.3,-9.5,-8,-6.7,-6.4,-6.4,-6.4,-6.6,-6.7,-6.9,-7.1,-7.1,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-19,-17.9,-15.1,-13.8,-13.1,-10.4,-8.2,-7.8,-7.6,-7.6,-7.7,-7.8,-7.9,-7.9,-7.9,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-18.8,-17.8,-17.2,-16.5,-13.2,-10.4,-9.5,-8.9,-8.7,-8.8,-8.8,-8.8,-8.8,-8.6,-19.3,-19.3,-19.3,-19.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-19,-18.9,-18.5,-15.8,-13.5,-11.9,-10.2,-9.9,-9.8,-9.8,-9.7,-9.6,-9.4,-19.3,-19.3,-19.2,-19.3,-19.3,-19.2,-19.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-17.9,-16.7,-14.4,-11.8,-11.4,-11.2,-10.9,-10.6,-10.4,-10.1]
  }
};

const design = {
  bury: 8,
  tone: {
    wall: 'c0ad8e',
    wall2: 'cdc6b6',
    roof: '4c4a48',
    roof2: 'a03e35',
    trim: 'cbbb9e',
    base: 'a89778',
    glass: '3b3a36',
    door: '9c3a34'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_drywall',
    roof: 'shingle_cedar',
    roof2: 'tile_flat',
    trim: 'stone_limestone',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [-134.55,-14.35,29,11.9,31.1] },
      h: 7.4,
      floors: [4,3.4],
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 6.5,
        w: 0.85,
        h: 0.36,
        surround: 'none',
        lights: [1,1],
        glass: '9c3a34',
        rows: { "0": { bay: 9 } }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, over: 0.35, dir: 31.1, slot: 'roof2' }
    },
    {
      of: { rect: [-86.65,64.15,110.75,4.2,36.26] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [13.6,135.95,109.66,3.8,34.94] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [77.75,145.7,48.13,3.1,-60.77] },
      h: 13,
      floors: [9.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [100.85,102.7,49.51,3.1,-62.71] },
      h: 13,
      floors: [9.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [66,41.95,109.38,3.2,-144.64] },
      h: 13,
      floors: [9.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [44.1,-27.72,71.79,3.7,-56.33] },
      h: 13,
      floors: [9.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [19.05,-76.7,98.33,4.5,-160.51] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-52.2,-77.65,45.58,4.4,139] },
      h: 15,
      floors: [11.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-113.55,-69.65,61.82,4.4,-166.44] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-171.25,-49,64.67,3.7,127.65] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-165.65,2.85,67.88,3.6,45.12] },
      h: 14,
      floors: [10.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-98.05,-27.3,70.2,3.7,121.9] },
      h: 16,
      floors: [12.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-125.85,14.95,21.1,3.6,127.68] },
      h: 15,
      floors: [11.8,3.2],
      face: { style: 'slits', bay: 7, w: 0.7, h: 0.32, sillAt: 0.42, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { rect: [-38.75,-84.25,16.58,4.4,138.91] },
      h: 12,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    {
      of: { circle: [-76.8,-62.7,6.8,9] },
      h: 24.3,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [-136,28,6.8,9] },
      h: 20,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [62.6,172.4,6.8,9] },
      h: 20,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [116.5,76,6.8,9] },
      h: 19,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [71.1,-58.8,6.8,9] },
      h: 20,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [-31.8,-99.2,6.8,9] },
      h: 20,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: { circle: [-149.3,-81,6.8,9] },
      h: 19,
      floors: 4,
      face: {
        bay: 9,
        w: 0.75,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "3": { bay: 4.4, h: 0.36 } }
      },
      base: { h: 2.4, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'hip', rise: 7.4, over: 0.5 }
    },
    {
      of: 'plan',
      h: 18,
      floors: 4,
      face: { bay: 5, w: 0.8, h: 0.34, lights: [1,1], surround: 'none', sill: false, rows: { "0": { none: true } } },
      base: { h: 2.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 48, over: 0.5 }
    },
    {
      of: { ring: [[-46.3,102.4],[-39,92.4],[-28.1,100.6],[-35.4,110.6]] },
      h: 18,
      floors: 4,
      face: { bay: 5, w: 0.8, h: 0.34, lights: [1,1], surround: 'none', sill: false, rows: { "0": { none: true } } },
      base: { h: 2.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { ring: [[-69,-82.4],[-54.7,-77.5],[-66.9,-67.2],[-73.9,-69.7]] },
      h: 9,
      floors: 2,
      face: { bay: 6, w: 0.7, h: 0.3, lights: [1,1], surround: 'none', sill: false, rows: { "0": { none: true } } },
      base: { h: 1.4, out: 0.25 },
      roof: { type: 'flat', slot: 'wall', color: 'b3a284' }
    },
    { of: 'plan:1', h: 1, hidden: true },
    {
      of: { apse: [-63.6,-6.2,6.4,28,5,3] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      color: 'ddd5c4',
      face: { style: 'romanesque', bay: 5, w: 0.8, h: 0.34, sillAt: 0.42 },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '6a6d6e' }
    },
    {
      of: { ring: [[-81.3,-11.5],[-77.2,-28.7],[-62.3,-25.1],[-58,-20.6],[-60.6,-4.4],[-68.2,-8.3]] },
      h: 7.8,
      floors: 1,
      slot: 'wall2',
      color: 'ddd5c4',
      face: { style: 'romanesque', bay: 5, w: 0.8, h: 0.34, sillAt: 0.42 },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.35, color: '6a6d6e' }
    },
    {
      of: 'plan:2',
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      color: 'ddd5c4',
      face: { style: 'romanesque', bay: 4, w: 0.7, h: 0.36, sillAt: 0.42 },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '6a6d6e' }
    },
    {
      of: { rect: [-114.3,-43.5,35.5,4.2,30.47] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-144.35,-36.25,34.2,4.4,124.76] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-137.25,-5.9,38.19,3.3,34.44] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-57.7,-48.85,31.64,3.7,38.97] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    { of: 'plan:3', h: 1, hidden: true },
    { of: 'plan:4', h: 1, hidden: true },
    { of: 'plan:5', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-132.25,32.69],[-42.95,98.19]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-32.15,105.7],[57.75,168.5]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[65.98,-61.95],[-26.72,-94.75]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-36.12,-93.88],[-70.52,-63.98]],
      y: 14.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-83.1,-64.05],[-143.2,-78.55]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-152.57,-75.42],[-192.07,-24.22]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-190.52,-20.28],[-142.62,27.82]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[77,-54.6],[90.1,-57],[106,-84.5],[109.2,-103.1],[103.6,-113.5],[86.5,-117.4],[81,-108.8],[-29.3,-139.5],[-39.9,-109.2],[-36,-104.5]],
      thick: 2.1,
      h: 5.2,
      slot: 'wall2',
      color: 'bba98c',
      top: 'b0a285'
    },
    {
      t: 'wall',
      path: [[88.1,135.6],[86.2,127.2],[90.5,119.9],[98.8,117.6],[106.4,122],[108.7,130.4],[104.1,138],[95.6,140.1]],
      closed: true,
      thick: 4,
      h: 9.4,
      color: 'c0ad8e',
      top: 'b3a284'
    },
    {
      t: 'wall',
      path: [[-136.5,-62.9],[-125.9,-56.8],[-131.6,-47.3],[-141.9,-53.6]],
      closed: true,
      thick: 2.6,
      h: 4.6,
      slot: 'wall2',
      color: 'bba98c',
      top: '9a9a68'
    },
    {
      t: 'wall',
      path: [[-159.4,-26.7],[-149.7,-20.6],[-155.4,-11.6],[-165.1,-17.7]],
      closed: true,
      thick: 2.6,
      h: 4.9,
      slot: 'wall2',
      color: 'bba98c',
      top: '9a9a68'
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'bba98c',
      at: [[-134.02,4.5,-60.27,5.32,1.6,1.8,29.22],[-129.47,4.5,-57.62,5.27,2.8,1.86,31.42],[-156.7,4.8,-24.17,4.57,1.1,1.8,31.81],[-152.9,4.8,-21.72,4.52,2.4,1.86,34.01],[-138.4,3.8,-44.88,4.97,1.3,1.6,123.72],[-149.6,3.8,-28.72,4.97,1.6,1.66,123.72]]
    },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 12.4,
      w: 2.6,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      doorColor: '3b3a36',
      color: '3b3a36'
    },
    { t: 'door', mass: 0, edge: 2, x: 16.4, w: 2.6, h: 3.2, head: 'round', surround: 'arch', color: '9c3a34' },
    { t: 'door', mass: 0, edge: 2, x: 7.6, y: 4, w: 1.1, h: 2, head: 'round', surround: 'none', steps: 0 },
    { t: 'dormers', mass: 0, edge: 2, n: 1, w: 2.2, h: 1.4, roof: 'gable', color: 'a03e35' },
    { t: 'door', mass: 0, edge: 3, w: 1.2, h: 2.2, surround: 'none' },
    {
      t: 'dome',
      at: [-71,-15],
      y: 9.8,
      r: 2.6,
      drum: 3,
      rise: 3,
      shape: 'pointed',
      wins: 8,
      color: 'ddd5c4',
      dome: '55585a',
      finial: 'cross',
      finialH: 1.6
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
