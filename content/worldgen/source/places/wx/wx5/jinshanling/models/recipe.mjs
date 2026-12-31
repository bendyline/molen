// Jinshanling: The Great Wall at Jinshanling, a stretch of the brick wall of the Ming dynasty with its watchtowers: a paved walk between two parapets that climbs along the mountain ridge, square towers of warm brown brick with four small arched windows on a side, and a tiled guardhouse on the largest tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jinshanling',
  title: 'Jinshanling',
  anchor: [117.25080446,40.67879295],
  heading: -78,
  description: 'The Great Wall at Jinshanling, a stretch of the brick wall of the Ming dynasty with its watchtowers: a paved walk between two parapets that climbs along the mountain ridge, square towers of warm brown brick with four small arched windows on a side, and a tiled guardhouse on the largest tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -129,
    z: -71.2,
    step: 11,
    nx: 24,
    h: [-22.1,-22.5,-25,-27.8,-30.8,-34.9,-37.3,-38.4,-38.2,-36.9,-35,-32.7,-29.9,-27.2,-25,-22.8,-21.1,-22,-24.9,-29.6,-35.5,-40.2,-42.5,-43,-22,-22.9,-24.8,-27.1,-29.3,-32.5,-34.4,-34.9,-33.8,-31.6,-29.3,-27.1,-24.4,-21.6,-18.9,-16.4,-15.1,-16.3,-19.9,-25.7,-31.9,-36.5,-39.4,-40.5,-22.8,-24.1,-25.8,-27.3,-29,-31,-32,-31.5,-29.6,-27,-24.1,-21.5,-18.6,-15.5,-12.4,-10.4,-10.2,-12,-16,-22.1,-28,-32.4,-35.1,-35.8,-24.2,-25.9,-27.5,-28.4,-29.2,-29.7,-29.5,-28.1,-25.8,-22.8,-19.6,-16.1,-12.6,-9.2,-6.2,-5.2,-6,-8.6,-13.1,-18.6,-23.6,-27.7,-30,-30,-27.3,-28.3,-29.7,-29.8,-29.7,-29.2,-28.1,-25.8,-22.6,-19.1,-15.7,-11.5,-7.7,-4.5,-2,-1.1,-2.1,-4.6,-8.7,-13.6,-18.4,-22.4,-24.4,-24.5,-31.3,-31.7,-32,-31.3,-30.2,-29,-27.1,-24.3,-20.8,-16.7,-12.2,-7.5,-3.3,-0.2,1.7,2,0.9,-0.6,-4.1,-8.4,-12.9,-17.2,-19.4,-19.6,-35.5,-35.1,-34.6,-33.2,-30.9,-28.7,-26.3,-23.1,-19.2,-14,-8.8,-3.8,0.2,3,4.7,5.5,5.1,3.7,0.7,-2.9,-7,-11.1,-13.6,-14.4,-39.4,-38.3,-37.1,-35.2,-32.1,-29.4,-26.1,-22.2,-18.1,-12.7,-7.3,-2.3,1.9,4.6,6.8,8.4,8.6,7.6,5.9,3.4,-0.6,-4.5,-7.2,-7.9,-41.8,-40.9,-39.4,-36.9,-33.3,-30.1,-26.5,-22.2,-17.6,-12.4,-7.1,-1.8,2.1,5.3,8.1,10.8,11.4,11.5,11.1,9.7,6.2,2.5,-0.6,-1.5,-43.2,-42.2,-40.5,-37.6,-34,-30.6,-27,-22.4,-17.8,-12.7,-7.4,-2.1,2.2,6,9.3,12.5,14.1,14.9,15.2,13.9,11.3,8.5,5.9,4.8,-43.6,-42.2,-40.3,-37.5,-34.5,-31.1,-27.4,-23,-18.5,-13.6,-7.8,-2.4,2.4,6.6,9.8,12.9,15.3,17.2,17.6,16.8,15.3,13.6,12.3,10.8,-42.8,-41.1,-39.5,-37.4,-34.8,-31.2,-28.1,-23.9,-19.4,-14.7,-8.4,-2.8,2.3,6.8,9.9,13,16,18.8,19.1,18.9,18.5,18.1,17.9,17,-41.8,-40.6,-39,-37.5,-35.4,-31.7,-28.2,-24.4,-20.4,-15.8,-9.2,-3.1,2.1,6.6,10,13.1,16,19,20.5,21.5,21.9,22.6,22.8,22.4,-41,-40.5,-39.3,-37.8,-36.3,-32.5,-28.7,-24.9,-20.6,-16,-9.9,-3.7,1.5,5.6,9.1,12.5,15.4,18.4,21,23.2,24.8,26,26.6,26.7,-40.6,-40.8,-40.2,-38.8,-37.4,-33.6,-29.7,-25.9,-21.3,-16.1,-10.4,-4.8,0.3,4.3,8.2,11.8,14.8,17.7,20.7,23.8,26.5,28.3,29.5,30.6,-41.2,-41.7,-41.4,-39.9,-38.1,-35.2,-31.9,-27.7,-22.4,-16.7,-11.2,-5.9,-1.2,3.1,7.1,10.5,13.5,16.7,20.2,23.9,27,29.6,31.5,33.4,-42.7,-43.2,-43.2,-41.1,-39,-36.4,-33,-28.6,-23.1,-17.4,-12.3,-7,-2.3,1.8,4.9,8.3,11.4,14.7,18.4,22.3,26.3,30.2,32.6,35.6]
  }
};

const design = {
  bury: 3,
  tone: { wall: 'b19c7e', trim: 'a39a8a', roof: '77756e', base: '9a9384', glass: '2a2420', wall2: 'd9d2c2' },
  mat: { wall: 'brick', wall2: 'plaster_lime', roof: 'tile_ceramic', trim: 'brick', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [8.6,2.4,11.4,10.8,2] },
      y: 0.02,
      h: 11,
      floors: [7,4],
      color: 'bb9869',
      face: {
        bay: 99,
        n: 4,
        w: 0.85,
        h: 1.35,
        head: 'round',
        surround: 'arch',
        trim: 'a78557',
        sill: false,
        lights: [1,1],
        glass: '2a2420',
        sillAt: 0.3,
        rows: { "0": 'blank' }
      },
      base: { h: 2.6, out: 0.22, color: '9a9384' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'a98a5e',
      roof: {
        type: 'flat',
        parapet: 0.95,
        thick: 0.5,
        crenel: { w: 1.3, gap: 0.55, h: 0.85, t: 0.5 },
        color: 'a39a8a',
        coping: 'a78f6c'
      }
    },
    {
      of: { rect: [111,84,10.4,9.6,20] },
      y: 0.02,
      h: 9.6,
      floors: [5.6,4],
      color: 'bb9869',
      face: {
        bay: 99,
        n: 4,
        w: 0.85,
        h: 1.35,
        head: 'round',
        surround: 'arch',
        trim: 'a78557',
        sill: false,
        lights: [1,1],
        glass: '2a2420',
        sillAt: 0.3,
        rows: { "0": 'blank' }
      },
      base: { h: 2.6, out: 0.22, color: '9a9384' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'a98a5e',
      roof: {
        type: 'flat',
        parapet: 0.95,
        thick: 0.5,
        crenel: { w: 1.3, gap: 0.55, h: 0.85, t: 0.5 },
        color: 'a39a8a',
        coping: 'a78f6c'
      }
    },
    {
      of: { rect: [-119.3,-61.3,10,9.6,80] },
      y: 0.02,
      h: 9.4,
      floors: [5.4,4],
      color: 'bb9869',
      face: {
        bay: 99,
        n: 4,
        w: 0.85,
        h: 1.35,
        head: 'round',
        surround: 'arch',
        trim: 'a78557',
        sill: false,
        lights: [1,1],
        glass: '2a2420',
        sillAt: 0.3,
        rows: { "0": 'blank' }
      },
      base: { h: 2.6, out: 0.22, color: '9a9384' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'a98a5e',
      roof: {
        type: 'flat',
        parapet: 0.95,
        thick: 0.5,
        crenel: { w: 1.3, gap: 0.55, h: 0.85, t: 0.5 },
        color: 'a39a8a',
        coping: 'a78f6c'
      }
    },
    {
      of: { rect: [8.6,2.4,7.2,5,2] },
      y: 11,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      color: 'd9d2c2',
      face: { bay: 99, n: 3, w: 1, h: 0.55, head: 'round', surround: 'none', lights: [1,1], glass: '3a322c' },
      faces: { "1": { bay: 99, n: 1, w: 0.9, h: 0.5, head: 'round', surround: 'none', lights: [1,1], glass: '3a322c' } },
      roof: { type: 'gable', pitch: 33, over: 0.7, trim: '6b5c4a', gableColor: 'c9c1b0', maxGable: 9 }
    },
    {
      near: 1,
      of: { rect: [111,84,5.6,4,20] },
      y: 9.6,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      color: 'b09a7c',
      face: { bay: 99, n: 2, w: 0.9, h: 0.55, head: 'round', surround: 'none', lights: [1,1], glass: '3a322c' },
      roof: { type: 'gable', pitch: 32, over: 0.6, trim: '6b5c4a', maxGable: 9 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-119.3,-61.3],[-116.6,-48],[-111,-31],[-97.3,-16.8],[-88.4,-8.6],[-73.4,-2.5],[-59.9,0.2],[-38.1,1.6],[-14.3,0.9],[8.6,2.3],[27.6,2.8],[36.4,10],[39.6,33],[62,57],[76,70],[89,76.5],[111,84]],
      thick: 5.3,
      h: 5.4,
      color: 'b19c7e',
      top: 'a39a8a'
    },
    {
      t: 'wall',
      path: [[-116.85,-61.8],[-114.18,-48.64],[-108.8,-32.32],[-95.55,-18.59],[-87.04,-10.75],[-72.68,-4.91],[-59.57,-2.28],[-38.06,-0.9],[-14.26,-1.6],[8.71,-0.2],[28.52,0.32],[38.74,8.69],[41.97,31.87],[63.77,55.23],[77.44,67.92],[89.97,74.19],[111.81,81.63]],
      thick: 0.42,
      h: 6.5,
      color: 'b19c7e',
      top: 'a39a8a',
      crenel: { w: 1.45, gap: 0.5, h: 0.85, t: 0.42 }
    },
    {
      t: 'wall',
      path: [[-121.75,-60.8],[-119.02,-47.36],[-113.2,-29.68],[-99.05,-15.01],[-89.76,-6.45],[-74.12,-0.09],[-60.23,2.68],[-38.14,4.1],[-14.34,3.4],[8.49,4.8],[26.68,5.28],[34.06,11.31],[37.23,34.13],[60.23,58.77],[74.56,72.08],[88.03,78.81],[110.19,86.37]],
      thick: 0.42,
      h: 6.4,
      color: 'b19c7e',
      top: 'a39a8a',
      crenel: { w: 1.45, gap: 0.5, h: 0.8, t: 0.42 }
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '241d19',
      faces: [
        [[2.846,5.6,1.549],[2.801,5.6,2.848],[2.801,7,2.848],[2.803,7.249,2.798],[2.807,7.46,2.658],[2.815,7.601,2.447],[2.824,7.65,2.198],[2.832,7.601,1.95],[2.84,7.46,1.739],[2.844,7.249,1.598],[2.846,7,1.549]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '241d19',
      faces: [
        [[14.354,5.6,3.251],[14.399,5.6,1.952],[14.399,7,1.952],[14.397,7.249,2.002],[14.393,7.46,2.142],[14.385,7.601,2.353],[14.376,7.65,2.602],[14.368,7.601,2.85],[14.36,7.46,3.061],[14.356,7.249,3.202],[14.354,7,3.251]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '241d19',
      faces: [
        [[106.261,5.6,81.583],[105.816,5.6,82.805],[105.816,7,82.805],[105.833,7.249,82.758],[105.881,7.46,82.626],[105.953,7.601,82.428],[106.038,7.65,82.194],[106.123,7.601,81.96],[106.196,7.46,81.762],[106.244,7.249,81.63],[106.261,7,81.583]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '241d19',
      faces: [
        [[-119.058,5.6,-56.184],[-117.778,5.6,-56.41],[-117.778,7,-56.41],[-117.826,7.249,-56.401],[-117.965,7.46,-56.377],[-118.173,7.601,-56.34],[-118.418,7.65,-56.297],[-118.663,7.601,-56.254],[-118.871,7.46,-56.217],[-119.009,7.249,-56.193],[-119.058,7,-56.184]]
      ]
    },
    { t: 'ridge', at: [8.6,2.4], deg: 2, w: 8.4, y: 15.85, h: 0.45, tail: 0.5, color: '66645d', near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
