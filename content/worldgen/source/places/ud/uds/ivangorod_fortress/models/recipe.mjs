// Ivangorod Fortress: Border fortress above the Narva river opposite the town of Narva, begun in 1492. Long high limestone curtain walls join round and square towers, most of them without roofs today. Inside stand the remains of the first small fort, a red-roofed powder barn and two white churches with gray domes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ivangorod_fortress',
  title: 'Ivangorod Fortress',
  anchor: [28.20778,59.37472],
  heading: 0,
  description: 'Border fortress above the Narva river opposite the town of Narva, begun in 1492. Long high limestone curtain walls join round and square towers, most of them without roofs today. Inside stand the remains of the first small fort, a red-roofed powder barn and two white churches with gray domes.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[11.01,6.41],[19.98,12.49],[26.07,3.52],[17.25,-2.56]] },
    {
      ring: [[-68.24,-8.34],[-68.54,-6.06],[-68.08,-5.15],[-67.32,-4.39],[-65.35,-3.63],[-57.59,-1.96],[-56.37,-2.41],[-55.31,-3.17],[-54.55,-4.24],[-54.09,-5.45],[-54.24,-6.82],[-54.7,-7.89],[-55.61,-8.95],[-56.83,-9.56],[-59.87,-10.47],[-58.05,-19.45],[-58.65,-21.12],[-59.42,-21.73],[-62.76,-22.64],[-62.31,-25.08],[-77.21,-28.73],[-78.73,-22.64],[-82.84,-23.71],[-84.97,-15.49],[-80.71,-14.58],[-81.32,-11.54]]
    },
    { ring: [[53.75,-48.96],[55.42,-47.89],[22.87,1.24],[25.46,3.06],[65.31,-56.71],[65.01,-58.54],[60.6,-59.91]] },
    { ring: [[20.59,11.43],[110.18,74.55],[111.09,72.58],[22.26,9.15]] },
    { ring: [[-72.34,-58.23],[-46.49,-37.7],[-44.36,-40.29],[-67.32,-59.15]] },
    { ring: [[-47.09,17.67],[-42.84,11.13],[-52.57,4.13],[-57.44,10.67]] }
  ],
  parts: [],
  ground: {
    x: -204.9,
    z: -144.7,
    step: 14,
    nx: 25,
    h: [-20.2,-19.1,-16.4,-13.5,-11.8,-10.8,-9.8,-8.8,-7.7,-6.7,-5.9,-5.7,-5.9,-6.5,-7.1,-7.7,-8.3,-8.9,-9.5,-9.9,-10.3,-10.7,-11.2,-11.6,-11.9,-20,-17.8,-14.6,-12.2,-10.9,-10,-8.9,-7.7,-6.6,-5.5,-4.7,-4.5,-4.8,-5.3,-5.9,-6.7,-7.3,-8,-8.6,-9.1,-9.6,-10.1,-10.8,-11.3,-11.7,-19.7,-16.5,-13.2,-11.5,-10.3,-9.2,-7.9,-6.7,-5.5,-4.4,-3.5,-3.2,-3.6,-4.1,-4.8,-5.6,-6.4,-7.1,-7.8,-8.4,-9,-9.5,-10.3,-10.9,-11.4,-19.5,-15.6,-12.3,-11,-9.8,-8.5,-7.2,-5.9,-4.5,-3.3,-2.3,-2.1,-2.5,-3.1,-3.8,-4.6,-5.4,-6.2,-6.9,-7.5,-8.2,-8.9,-9.7,-10.4,-11,-19.1,-15,-11.8,-10.6,-9.3,-8,-6.5,-5.1,-3.7,-2.2,-1.3,-1,-1.4,-2.1,-2.8,-3.7,-4.6,-5.3,-6,-6.8,-7.5,-8.2,-9.1,-9.8,-10.4,-18,-14.2,-11.5,-10.3,-9,-7.5,-6,-4.4,-2.8,-1.3,-0.3,0.1,-0.4,-1.1,-1.9,-2.7,-3.6,-4.4,-5.3,-5.9,-6.7,-7.5,-8.3,-9.1,-9.8,-16.5,-13.2,-11.3,-10.1,-8.8,-7.2,-5.5,-3.8,-2.2,-0.6,0.6,1,0.5,-0.2,-1,-1.9,-2.8,-3.5,-4.4,-5.1,-5.9,-6.8,-7.6,-8.5,-9,-15.4,-12.4,-11,-9.9,-8.6,-7,-5.2,-3.5,-1.6,0.1,1.3,1.6,1.3,0.5,-0.3,-1.1,-2,-2.8,-3.6,-4.4,-5.2,-6.1,-6.9,-7.7,-8.3,-15,-12.3,-11.1,-9.9,-8.5,-6.9,-5,-3.2,-1.4,0.4,1.7,2.1,1.7,1,0.2,-0.5,-1.3,-2.1,-2.9,-3.7,-4.6,-5.3,-6.2,-7,-7.7,-15.7,-13.3,-11.7,-10.1,-8.7,-7,-5.2,-3.4,-1.5,0.3,1.6,2,1.7,1.1,0.4,-0.3,-0.9,-1.5,-2.4,-3.1,-3.9,-4.7,-5.5,-6.3,-7,-17.1,-15.4,-12.9,-10.5,-9.1,-7.3,-5.6,-3.8,-1.9,-0.2,1.1,1.7,1.4,0.9,0.3,-0.1,-0.7,-1.2,-1.9,-2.6,-3.4,-4.1,-5,-5.7,-6.3,-18.4,-17.4,-14.7,-11.9,-10.1,-7.9,-6.2,-4.5,-2.7,-1.1,0.2,0.8,0.7,0.4,0,-0.3,-0.5,-0.9,-1.5,-2.1,-2.9,-3.6,-4.4,-5.1,-5.7,-19.2,-18.7,-16.6,-14.3,-12,-8.9,-7.1,-5.5,-3.7,-2.2,-0.9,-0.3,-0.2,-0.3,-0.5,-0.6,-0.6,-0.9,-1.3,-1.8,-2.5,-3.2,-3.8,-4.5,-5.2,-19.4,-19.2,-18.1,-17,-14.4,-10.6,-8.8,-7.3,-5.1,-3.5,-2.2,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.9,-1.1,-1.6,-2.1,-2.8,-3.4,-4.1,-4.6,-19.4,-19.4,-19.1,-18.6,-16.5,-13.5,-12.1,-10.4,-7.1,-4.8,-3.5,-2.8,-2.4,-2.2,-1.9,-1.5,-1.2,-1,-1.2,-1.6,-2,-2.5,-3.2,-3.8,-4.3,-19.4,-19.4,-19.4,-19.3,-18.2,-16.6,-16,-14.1,-9.5,-6.8,-5.2,-4.1,-3.6,-3.2,-2.7,-2.2,-1.7,-1.3,-1.4,-1.7,-2.2,-2.6,-3.2,-3.7,-4.2,-19.4,-19.4,-19.4,-19.4,-19.1,-18.6,-18.4,-16.8,-12.7,-9.9,-7.4,-5.4,-4.8,-4.3,-3.7,-3.1,-2.4,-2,-2,-2.2,-2.5,-2.9,-3.5,-3.9,-4.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-19.2,-18.4,-16,-14,-10.1,-7.1,-6.3,-5.4,-4.7,-4.1,-3.4,-3,-2.8,-3,-3.2,-3.6,-4,-4.4,-4.7,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.1,-18.3,-17.1,-13.1,-10.1,-8.4,-6.8,-5.9,-5.2,-4.5,-4,-3.8,-3.9,-4.1,-4.5,-4.8,-5.2,-5.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.3,-19.2,-18.7,-16.1,-14,-11.3,-8.3,-7.4,-6.7,-5.7,-5.3,-5.1,-5.2,-5.4,-5.5,-5.8,-6.1,-6.2,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.2,-18.2,-17.3,-14.2,-10.8,-10,-8.9,-7.3,-6.5,-6.4,-6.4,-6.5,-6.6,-6.8,-7,-7.1,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.3,-19.2,-18.9,-16.7,-14.2,-13.6,-12.1,-9.2,-8,-7.7,-7.6,-7.6,-7.7,-7.9,-7.9,-7.9,-19.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.3,-18.3,-17.4,-17.1,-15.3,-11.6,-10,-9.2,-8.8,-8.8,-8.8,-8.8,-8.8,-8.7,-19.3,-19.3,-19.3,-19.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.1,-19,-18.8,-17.5,-14.5,-12.9,-11,-10,-9.9,-9.8,-9.7,-9.7,-9.5,-19.3,-19.3,-19.2,-19.3,-19.3,-19.3,-19.3,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-19.4,-18.7,-17.3,-15.9,-12.9,-11.5,-11.4,-11.1,-10.8,-10.5,-10.3]
  }
};

const design = {
  bury: 8,
  tone: {
    wall: 'b9a88c',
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
    wall2: 'plaster_lime',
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
      of: 'plan',
      h: 18.4,
      floors: 4,
      face: {
        bay: 3,
        w: 0.7,
        h: 0.3,
        lights: [1,1],
        surround: 'none',
        sill: false,
        rows: { "0": { none: true }, "1": { bay: 5 }, "2": { bay: 5 } }
      },
      base: { h: 2.2, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, slot: 'wall', color: 'a8987c' }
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
      of: { rect: [-114.3,-43.5,35.5,4.2,30.47] },
      h: 3.6,
      floors: 1,
      slot: 'wall',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-144.35,-36.25,34.2,4.4,124.76] },
      h: 3.9,
      floors: 1,
      slot: 'wall',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-137.25,-5.9,38.19,3.3,34.44] },
      h: 4.4,
      floors: 1,
      slot: 'wall',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    {
      of: { rect: [-57.7,-48.85,31.64,3.7,38.97] },
      h: 3.4,
      floors: 1,
      slot: 'wall',
      color: 'bba98c',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: '9a9a68' }
    },
    { of: 'plan:2', h: 1, hidden: true },
    { of: 'plan:3', h: 1, hidden: true },
    { of: 'plan:4', h: 1, hidden: true },
    {
      of: { ring: [[-68.2,-8.3],[-60.4,-9.2],[-58.1,-18.4],[-59.2,-21.5],[-62.3,-25.1],[-77.2,-28.7],[-81.3,-11.5]] },
      h: 7.4,
      floors: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 9, over: 0.45, slot: 'trim', color: '8f9a9f' }
    },
    {
      of: { rect: [-69.42,-17.86,11.4,11.4,13.7] },
      y: 7.6,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 7, over: 0.3, slot: 'trim', color: '8f9a9f' }
    },
    {
      of: { rect: [-64.07,-6.88,8.6,8.4,13.7] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 8, over: 0.35, slot: 'trim', color: '8f9a9f' }
    },
    {
      of: {
        ring: [[-60.6,-10.2],[-56.8,-9.56],[-55.6,-8.9],[-54.5,-7.5],[-54.1,-5.5],[-54.6,-4.1],[-56.4,-2.4],[-57.6,-2],[-62.2,-2.9]]
      },
      h: 6,
      floors: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16, over: 0.35, slot: 'trim', color: '8f9a9f' }
    },
    {
      of: 'plan:5',
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      face: 'blank',
      base: { h: 0.6, color: 'cfc9bc' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 11, over: 0.4, slot: 'trim', color: '8f9a9f' }
    }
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
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[-32.15,105.7],[57.75,168.5]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[65.98,-61.95],[-26.72,-94.75]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[-36.12,-93.88],[-70.52,-63.98]],
      y: 14.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[-83.1,-64.05],[-143.2,-78.55]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[-152.57,-75.42],[-192.07,-24.22]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[-190.52,-20.28],[-142.62,27.82]],
      y: 13.9,
      h: 0.9,
      thick: 0.8,
      crenel: { w: 2, gap: 1, h: 1.1, t: 0.6 },
      color: 'c0ad8e',
      top: 'b3a284',
      near: 1
    },
    {
      t: 'wall',
      path: [[77,-54.6],[90.1,-57],[106,-84.5],[109.2,-103.1],[103.6,-113.5],[86.5,-117.4],[81,-108.8],[-29.3,-139.5],[-39.9,-109.2],[-36,-104.5]],
      thick: 2.1,
      h: 5.2,
      slot: 'wall',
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
      slot: 'wall',
      color: 'bba98c',
      top: '9a9a68'
    },
    {
      t: 'wall',
      path: [[-159.4,-26.7],[-149.7,-20.6],[-155.4,-11.6],[-165.1,-17.7]],
      closed: true,
      thick: 2.6,
      h: 4.9,
      slot: 'wall',
      color: 'bba98c',
      top: '9a9a68'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'bba98c',
      at: [[-134.02,4.5,-60.27,5.32,1.6,1.8,29.22],[-129.47,4.5,-57.62,5.27,2.8,1.86,31.42],[-156.7,4.8,-24.17,4.57,1.1,1.8,31.81],[-152.9,4.8,-21.72,4.52,2.4,1.86,34.01],[-138.4,3.8,-44.88,4.97,1.3,1.6,123.72],[-149.6,3.8,-28.72,4.97,1.6,1.66,123.72]],
      near: 1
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
    { t: 'dormers', mass: 0, edge: 2, n: 1, w: 2.2, h: 1.4, roof: 'gable', color: 'a03e35', near: 2 },
    { t: 'door', mass: 0, edge: 3, w: 1.2, h: 2.2, surround: 'none' },
    {
      t: 'turned',
      at: [71.1,-58.6],
      n: 18,
      slot: 'wall',
      color: 'b9a88c',
      near: 2,
      layers: [[-19,7.2],[0,6.75],[23.4,5.95],[24,5.8999999999999995],[24.02,4.4],[23.2,4.35],[23.21,0.05]]
    },
    {
      t: 'turned',
      at: [71.1,-58.6],
      n: 10,
      slot: 'wall',
      color: 'b9a88c',
      near: 1,
      far: 1,
      layers: [[-19,7.2],[24,5.95],[24.02,0.05]]
    },
    {
      t: 'turned',
      at: [71.1,-58.6],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-19,7.4],[24,6.2],[24.02,0.05]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3b3a36',
      near: 2,
      at: [[73.7,2,-52.44,0.5,1.2,0.3,-22.92],[73.28,7.5,-64.72,0.5,1.2,0.3,-160.43],[65.49,12,-55.62,0.5,1.2,0.3,-297.94],[76.96,21,-57.08,0.7,0.7,0.3,-75.45],[67.46,2,-64.21,0.5,1.2,0.3,-212.96],[70.02,7.5,-52.19,0.5,1.2,0.3,-350.47],[76.11,12,-62.51,0.5,1.2,0.3,-127.98],[65.07,21,-59.08,0.7,0.7,0.3,-265.49],[75.66,2,-53.71,0.5,1.2,0.3,-43],[71.04,7.5,-65.1,0.5,1.2,0.3,-180.51],[66.85,12,-53.88,0.5,1.2,0.3,-318.02]]
    },
    {
      t: 'turned',
      at: [-31.8,-98.8],
      n: 18,
      slot: 'wall',
      color: 'b9a88c',
      near: 2,
      layers: [[-12,7.6000000000000005],[0,7.15],[17.4,6.3500000000000005],[18,6.3],[18.02,4.800000000000001],[17.2,4.75],[17.21,0.05]]
    },
    {
      t: 'turned',
      at: [-31.8,-98.8],
      n: 10,
      slot: 'wall',
      color: 'b9a88c',
      near: 1,
      far: 1,
      layers: [[-12,7.6000000000000005],[18,6.3500000000000005],[18.02,0.05]]
    },
    {
      t: 'turned',
      at: [-31.8,-98.8],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-12,7.800000000000001],[18,6.6000000000000005],[18.02,0.05]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3b3a36',
      near: 2,
      at: [[-25.51,2,-95.6,0.5,1.2,0.3,-63.03],[-34.19,7.5,-105.18,0.5,1.2,0.3,-200.54],[-34.27,12,-92.66,0.5,1.2,0.3,-338.05],[-25.95,15,-101.6,0.7,0.7,0.3,-115.55],[-38.55,2,-100.86,0.5,1.2,0.3,-253.06],[-28.33,7.5,-92.93,0.5,1.2,0.3,-30.57],[-30.43,12,-105.27,0.5,1.2,0.3,-168.08],[-37.07,15,-95.03,0.7,0.7,0.3,-305.59],[-24.79,2,-97.95,0.5,1.2,0.3,-83.1],[-36.24,7.5,-103.97,0.5,1.2,0.3,-220.61],[-32.02,12,-92.19,0.5,1.2,0.3,-358.12]]
    },
    {
      t: 'turned',
      at: [-149.3,-80.6],
      n: 18,
      slot: 'wall',
      color: 'b9a88c',
      near: 2,
      layers: [[-19,7.5],[0,7.05],[16.9,6.25],[17.5,6.199999999999999],[17.52,4.699999999999999],[16.7,4.6499999999999995],[16.71,0.05]]
    },
    {
      t: 'turned',
      at: [-149.3,-80.6],
      n: 10,
      slot: 'wall',
      color: 'b9a88c',
      near: 1,
      far: 1,
      layers: [[-19,7.5],[17.5,6.25],[17.52,0.05]]
    },
    {
      t: 'turned',
      at: [-149.3,-80.6],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-19,7.699999999999999],[17.5,6.5],[17.52,0.05]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3b3a36',
      near: 2,
      at: [[-143.67,2,-84.7,0.5,1.2,0.3,-126.05],[-155.96,7.5,-81.35,0.5,1.2,0.3,-263.56],[-145.03,12,-75.7,0.5,1.2,0.3,-41.07],[-149.14,14.5,-86.99,0.7,0.7,0.3,-178.58],[-154.13,2,-75.59,0.5,1.2,0.3,-316.09],[-142.61,7.5,-81.02,0.5,1.2,0.3,-93.6],[-154.36,12,-84.68,0.5,1.2,0.3,-231.11],[-148.34,14.5,-74.29,0.7,0.7,0.3,-8.62],[-145.42,2,-86.38,0.5,1.2,0.3,-146.13],[-155.82,7.5,-79.02,0.5,1.2,0.3,-283.64],[-143.61,12,-77.46,0.5,1.2,0.3,-61.15]]
    },
    {
      t: 'turned',
      at: [-194,-21],
      n: 18,
      slot: 'wall',
      color: 'b9a88c',
      near: 2,
      layers: [[-21,6.9],[0,6.45],[15.4,5.65],[16,5.6],[16.02,4.1],[15.2,4.05],[15.21,0.05]]
    },
    {
      t: 'turned',
      at: [-194,-21],
      n: 10,
      slot: 'wall',
      color: 'b9a88c',
      near: 1,
      far: 1,
      layers: [[-21,6.9],[16,5.65],[16.02,0.05]]
    },
    {
      t: 'turned',
      at: [-194,-21],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-21,7.1],[16,5.9],[16.02,0.05]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3b3a36',
      near: 2,
      at: [[-189.03,2,-17.05,0.5,1.2,0.3,-51.57],[-194.96,7.5,-27,0.5,1.2,0.3,-189.08],[-197.22,12,-16.12,0.5,1.2,0.3,-326.59],[-188.37,13,-22.41,0.7,0.7,0.3,-104.1],[-199.59,2,-24.02,0.5,1.2,0.3,-241.61],[-192.01,7.5,-15.26,0.5,1.2,0.3,-19.12],[-191.68,12,-26.37,0.5,1.2,0.3,-156.63],[-199.29,13,-18.63,0.7,0.7,0.3,-294.14],[-187.97,2,-19,0.5,1.2,0.3,-71.65],[-196.96,7.5,-26.31,0.5,1.2,0.3,-209.16],[-195.35,12,-15.31,0.5,1.2,0.3,-346.66]]
    },
    {
      t: 'wall',
      near: 1,
      path: [[62.6,177.2],[65.3,176.48],[67.28,174.5],[68,171.8],[67.28,169.1],[65.3,167.12],[62.6,166.4],[59.9,167.12],[57.92,169.1],[57.2,171.8],[57.92,174.5],[59.9,176.48]],
      closed: true,
      y: -8,
      h: [17.56,16.4,12.54,14.69,18,14.99,12.46,16.12,17.71,13.64,13.1,17.3],
      thick: 2.6,
      ragged: 0.16,
      step: 2.2,
      color: 'b9a88c',
      top: 'a59678'
    },
    {
      t: 'wall',
      near: 1,
      path: [[116.5,81.2],[119.2,80.48],[121.18,78.5],[121.9,75.8],[121.18,73.1],[119.2,71.12],[116.5,70.4],[113.8,71.12],[111.82,73.1],[111.1,75.8],[111.82,78.5],[113.8,80.48]],
      closed: true,
      y: -8,
      h: [17.87,13.72,17.78,20.89,16.03,14.17,19.52,19.99,14.53,15.46,20.68,18.4],
      thick: 2.6,
      ragged: 0.16,
      step: 2.2,
      color: 'b9a88c',
      top: 'a59678'
    },
    {
      t: 'turned',
      at: [62.6,171.8],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-9,7],[8,6.800000000000001],[8.02,0.05]]
    },
    {
      t: 'turned',
      at: [116.5,75.8],
      n: 6,
      slot: 'wall',
      color: 'b9a88c',
      far: 0,
      layers: [[-9,7],[10.4,6.800000000000001],[10.42,0.05]]
    },
    { t: 'turned', at: [-69.42,-17.86], n: 20, near: 2, slot: 'wall2', color: 'd9d4c8', layers: [[10,4.1],[15.6,4.1]] },
    {
      t: 'turned',
      at: [-69.42,-17.86],
      n: 10,
      near: 1,
      far: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[10,4.199999999999999],[15.6,4.199999999999999]]
    },
    {
      t: 'turned',
      at: [-69.42,-17.86],
      n: 10,
      near: 1,
      far: 1,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[15.6,4.6],[17.6,3.6079999999999997],[19,2.255],[20.1,0.1]]
    },
    {
      t: 'turned',
      at: [-69.42,-17.86],
      n: 6,
      far: 0,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[10,4.199999999999999],[15.6,4.199999999999999]]
    },
    {
      t: 'turned',
      at: [-69.42,-17.86],
      n: 6,
      far: 0,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[15.6,4.6],[19,2.255],[20.1,0.1]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-69.42,-17.86],
      n: 20,
      slot: 'wall2',
      color: 'c8c2b4',
      layers: [[14.549999999999999,4.119999999999999],[14.65,4.239999999999999],[14.9,4.239999999999999],[15,4.119999999999999]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-69.42,-17.86],
      n: 20,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[15.48,4.199999999999999],[15.6,4.6],[15.7,4.22],[16.74,4.08],[17.7,3.65],[18.53,2.98],[19.16,2.11],[19.56,1.09],[19.700000000000003,0.35],[20.3,0.05]]
    },
    { t: 'finial', at: [-69.42,-17.86], y: 20.1, h: 2.4, kind: 'cross', color: '4a4a48', near: 1 },
    {
      t: 'boxes',
      slot: 'glass',
      color: '33322f',
      near: 2,
      at: [[-67.86,11.6,-14.09,0.42,2.5,0.12,-22.5],[-65.65,11.6,-16.3,0.42,2.5,0.12,-67.5],[-65.65,11.6,-19.42,0.42,2.5,0.12,-112.5],[-67.86,11.6,-21.63,0.42,2.5,0.12,-157.5],[-70.98,11.6,-21.63,0.42,2.5,0.12,-202.5],[-73.19,11.6,-19.42,0.42,2.5,0.12,-247.5],[-73.19,11.6,-16.3,0.42,2.5,0.12,-292.5],[-70.98,11.6,-14.09,0.42,2.5,0.12,-337.5]]
    },
    { t: 'turned', at: [-64.07,-6.88], n: 20, near: 2, slot: 'wall2', color: 'd9d4c8', layers: [[9,3.1],[14.3,3.1]] },
    {
      t: 'turned',
      at: [-64.07,-6.88],
      n: 10,
      near: 1,
      far: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[9,3.2],[14.3,3.2]]
    },
    {
      t: 'turned',
      at: [-64.07,-6.88],
      n: 10,
      near: 1,
      far: 1,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[14.3,3.6],[15.75,2.728],[16.765,1.7050000000000003],[17.7,0.1]]
    },
    { t: 'turned', at: [-64.07,-6.88], n: 6, far: 0, slot: 'wall2', color: 'd9d4c8', layers: [[9,3.2],[14.3,3.2]] },
    {
      t: 'turned',
      at: [-64.07,-6.88],
      n: 6,
      far: 0,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[14.3,3.6],[16.765,1.7050000000000003],[17.7,0.1]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-64.07,-6.88],
      n: 20,
      slot: 'wall2',
      color: 'c8c2b4',
      layers: [[13.25,3.12],[13.350000000000001,3.24],[13.600000000000001,3.24],[13.700000000000001,3.12]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-64.07,-6.88],
      n: 20,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[14.180000000000001,3.2],[14.3,3.6],[14.4,3.22],[15.15,3.11],[15.85,2.79],[16.45,2.28],[16.91,1.61],[17.2,0.83],[17.3,0.35],[17.9,0.05]]
    },
    { t: 'finial', at: [-64.07,-6.88], y: 17.7, h: 2.4, kind: 'cross', color: '4a4a48', near: 1 },
    {
      t: 'boxes',
      slot: 'glass',
      color: '33322f',
      near: 2,
      at: [[-62.89,10.54,-4.03,0.42,2.35,0.12,-22.5],[-61.22,10.54,-5.7,0.42,2.35,0.12,-67.5],[-61.22,10.54,-8.06,0.42,2.35,0.12,-112.5],[-62.89,10.54,-9.73,0.42,2.35,0.12,-157.5],[-65.25,10.54,-9.73,0.42,2.35,0.12,-202.5],[-66.92,10.54,-8.06,0.42,2.35,0.12,-247.5],[-66.92,10.54,-5.7,0.42,2.35,0.12,-292.5],[-65.25,10.54,-4.03,0.42,2.35,0.12,-337.5]]
    },
    {
      t: 'turned',
      at: [-50,10.9],
      n: 20,
      near: 2,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[6,3.1],[9.899999999999999,3.1]]
    },
    {
      t: 'turned',
      at: [-50,10.9],
      n: 10,
      near: 1,
      far: 1,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[6,3.2],[9.899999999999999,3.2]]
    },
    {
      t: 'turned',
      at: [-50,10.9],
      n: 10,
      near: 1,
      far: 1,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[9.899999999999999,3.6],[11.149999999999999,2.728],[12.024999999999999,1.7050000000000003],[12.899999999999999,0.1]]
    },
    {
      t: 'turned',
      at: [-50,10.9],
      n: 6,
      far: 0,
      slot: 'wall2',
      color: 'd9d4c8',
      layers: [[6,3.2],[9.899999999999999,3.2]]
    },
    {
      t: 'turned',
      at: [-50,10.9],
      n: 6,
      far: 0,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[9.899999999999999,3.6],[12.024999999999999,1.7050000000000003],[12.899999999999999,0.1]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-50,10.9],
      n: 20,
      slot: 'wall2',
      color: 'c8c2b4',
      layers: [[8.849999999999998,3.12],[8.95,3.24],[9.2,3.24],[9.299999999999999,3.12]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-50,10.9],
      n: 20,
      slot: 'trim',
      color: '8f9a9f',
      layers: [[9.78,3.2],[9.899999999999999,3.6],[10,3.22],[10.65,3.11],[11.25,2.79],[11.77,2.28],[12.17,1.61],[12.41,0.83],[12.499999999999998,0.35],[13.099999999999998,0.05]]
    },
    { t: 'finial', at: [-50,10.9], y: 12.899999999999999, h: 2.4, kind: 'cross', color: '4a4a48', near: 1 },
    {
      t: 'boxes',
      slot: 'glass',
      color: '33322f',
      near: 2,
      at: [[-48.46,7.26,13.57,0.42,1.65,0.12,-30],[-46.92,7.26,10.9,0.42,1.65,0.12,-90],[-48.46,7.26,8.23,0.42,1.65,0.12,-150],[-51.54,7.26,8.23,0.42,1.65,0.12,-210],[-53.08,7.26,10.9,0.42,1.65,0.12,-270],[-51.54,7.26,13.57,0.42,1.65,0.12,-330]]
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 5,
      x: 3,
      y: 4,
      w: 2.1,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 5,
      x: 5.9,
      y: 4,
      w: 2.1,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 5,
      x: 8.8,
      y: 4,
      w: 2.1,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 5,
      x: 11.7,
      y: 4,
      w: 2.1,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 5,
      x: 14.6,
      y: 4,
      w: 2.1,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 6,
      x: 1.9,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 4,
      x: 13.4,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 6,
      x: 4.8,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 4,
      x: 10.5,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 6,
      x: 7.7,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 4,
      x: 7.6,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 6,
      x: 10.6,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'arch',
      mass: 28,
      edge: 4,
      x: 4.7,
      y: 4,
      w: 2,
      h: 2.45,
      trim: 'c2baa8'
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 6,
      x: 3.2,
      y: 1.2,
      w: 0.6,
      h: 1.1,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 4,
      x: 12.1,
      y: 1.2,
      w: 0.6,
      h: 1.1,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 6,
      x: 8.4,
      y: 1.2,
      w: 0.6,
      h: 1.1,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 4,
      x: 6.9,
      y: 1.2,
      w: 0.6,
      h: 1.1,
      near: 2
    },
    { t: 'door', mass: 28, edge: 6, x: 11.6, w: 1.5, h: 2.6, head: 'round', color: '3b3a36', surround: 'arch', steps: 0 },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 30,
      edge: 1,
      u: 0.5,
      y: 4.5,
      w: 0.65,
      h: 2,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 30,
      edge: 0,
      u: 0.35,
      y: 4.5,
      w: 0.65,
      h: 2,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 30,
      edge: 0,
      u: 0.7,
      y: 4.5,
      w: 0.65,
      h: 2,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 1,
      u: 0.5,
      y: 4.5,
      w: 0.65,
      h: 2,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 28,
      edge: 2,
      u: 0.5,
      y: 4.5,
      w: 0.65,
      h: 2,
      near: 2
    },
    { t: 'door', mass: 32, edge: 3, w: 1.5, h: 2.4, color: '4a4038', surround: 'flat', steps: 0 },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 32,
      edge: 2,
      u: 0.25,
      y: 2.2,
      w: 0.7,
      h: 1.4,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 32,
      edge: 2,
      u: 0.5,
      y: 2.2,
      w: 0.7,
      h: 1.4,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 32,
      edge: 2,
      u: 0.75,
      y: 2.2,
      w: 0.7,
      h: 1.4,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 32,
      edge: 0,
      u: 0.3,
      y: 2.2,
      w: 0.7,
      h: 1.4,
      near: 2
    },
    {
      t: 'window',
      head: 'round',
      lights: [1,1],
      frame: '3b3a36',
      surround: 'none',
      mass: 32,
      edge: 0,
      u: 0.7,
      y: 2.2,
      w: 0.7,
      h: 1.4,
      near: 2
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'b9b1a2',
      near: 2,
      at: [[-81.13,-0.6,-21.74,4.2,4.6,3.2,13.7],[-81.57,-0.6,-19.95,4.2,4.4,0.52,13.7],[-81.69,-0.6,-19.46,4.2,4.07,0.52,13.7],[-81.81,-0.6,-18.97,4.2,3.74,0.52,13.7],[-81.92,-0.6,-18.49,4.2,3.41,0.52,13.7],[-82.04,-0.6,-18,4.2,3.08,0.52,13.7],[-82.16,-0.6,-17.52,4.2,2.75,0.52,13.7],[-82.28,-0.6,-17.03,4.2,2.42,0.52,13.7],[-82.4,-0.6,-16.54,4.2,2.09,0.52,13.7],[-82.52,-0.6,-16.06,4.2,1.76,0.52,13.7],[-82.63,-0.6,-15.57,4.2,1.43,0.52,13.7],[-82.75,-0.6,-15.09,4.2,1.1,0.52,13.7],[-82.87,-0.6,-14.6,4.2,0.77,0.52,13.7]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'd9d4c8',
      near: 2,
      at: [[-83.71,-0.6,-20.47,0.3,5.3,0.54,13.7],[-83.82,-0.6,-19.98,0.3,4.97,0.54,13.7],[-83.94,-0.6,-19.49,0.3,4.64,0.54,13.7],[-84.06,-0.6,-19.01,0.3,4.31,0.54,13.7],[-84.18,-0.6,-18.52,0.3,3.98,0.54,13.7],[-84.3,-0.6,-18.04,0.3,3.65,0.54,13.7],[-84.42,-0.6,-17.55,0.3,3.32,0.54,13.7],[-84.53,-0.6,-17.07,0.3,2.99,0.54,13.7],[-84.65,-0.6,-16.58,0.3,2.66,0.54,13.7],[-84.77,-0.6,-16.09,0.3,2.33,0.54,13.7],[-84.89,-0.6,-15.61,0.3,2,0.54,13.7],[-85.01,-0.6,-15.12,0.3,1.67,0.54,13.7],[-83.27,-0.6,-22.26,0.3,5.5,3.2,13.7]]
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
