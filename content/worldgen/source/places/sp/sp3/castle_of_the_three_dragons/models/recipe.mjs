// Castle of the Three Dragons: Red-brick Modernisme castle of 1888 by Domenech i Montaner in Ciutadella park: merloned parapets above a band of white and blue ceramic shields, square corner towers, an arcaded octagonal tower and a tall tower with an iron lantern spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_the_three_dragons',
  title: 'Castle of the Three Dragons',
  anchor: [2.1832993,41.38814355],
  heading: 45,
  description: 'Red-brick Modernisme castle of 1888 by Domenech i Montaner in Ciutadella park: merloned parapets above a band of white and blue ceramic shields, square corner towers, an arcaded octagonal tower and a tall tower with an iron lantern spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.33,15.57],[-5.49,16.68],[-19.27,16.2],[-22.44,14.3],[-24.98,14.93],[-26.71,17.31],[-26.25,20.63],[-23.08,22.85],[-19.28,21.58],[2.74,22.7],[2.9,21.27],[18.43,21.58],[19.86,23.01],[22.39,23.96],[24.76,23.16],[26.18,20.16],[26.18,18.58],[25.39,16.84],[23.81,15.56],[21.75,15.73],[21.6,-15.16],[26.34,-15.48],[25.87,-22.92],[18.58,-22.92],[18.43,-21.5],[2.9,-21.5],[2.27,-22.76],[-0.26,-24.03],[-2.01,-23.87],[-3.75,-23.08],[-5.18,-21.34],[-5.65,-19.59],[-4.86,-16.91],[-2.96,-15.32],[-1.05,-15.32],[0.68,-15.8],[0.69,15.56]]
    }
  ],
  parts: [],
  ground: {
    x: -31.3,
    z: -28,
    step: 6,
    nx: 12,
    h: [-0.9,-1.1,-1.3,-1.4,-1.5,-1.7,-1.6,-1.6,-1.6,-1.5,-1.4,-1.4,-0.4,-0.6,-0.8,-1.1,-1.2,-1.4,-1.5,-1.5,-1.4,-1.4,-1.4,-1.4,0.1,-0.1,-0.4,-0.7,-0.9,-1,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,0.7,0.4,0.1,-0.2,-0.5,-0.7,-0.9,-1,-1.1,-1.1,-1.1,-1.2,1.2,0.9,0.5,0.3,0,-0.3,-0.5,-0.7,-0.8,-0.9,-1,-1.1,1.7,1.4,1.1,0.8,0.5,0.2,-0.1,-0.4,-0.5,-0.6,-0.8,-0.9,2.2,2,1.7,1.3,1,0.7,0.4,0.1,-0.2,-0.3,-0.5,-0.7,2.7,2.5,2.2,1.9,1.5,1.2,0.9,0.6,0.3,0,-0.2,-0.4,3.2,3,2.7,2.4,2,1.7,1.4,1,0.7,0.4,0.2,0,3.7,3.5,3.2,2.9,2.5,2.2,1.8,1.5,1.1,0.8,0.6,0.4,4.1,3.9,3.7,3.3,3,2.6,2.3,1.9,1.6,1.2,1,0.7]
  }
};

const design = {
  front: 8,
  tone: {
    wall: 'ab5a3c',
    wall2: 'ab5a3c',
    trim: 'd7b497',
    roof: '8e6b58',
    base: '8c6150',
    glass: '333c44',
    door: '3f2c22',
    metal: '52606e'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: [6,5,4.5,4.5],
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.6, rows: { "3": { style: 'arched', bay: 2.3, w: 0.9, h: 0.45 } } },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'corbel',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1, gap: 0.8, h: 1.2, style: 'swallow' } }
    },
    {
      of: { rect: [22.2,-18.6,7.6,7.6,0] },
      h: 26,
      floors: [6,5,4.5,4.5,6],
      face: { style: 'arched', bay: 2.6, w: 1, h: 0.55 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 1.1 } },
      y: 0.02
    },
    {
      of: { rect: [22.6,19.6,7,7,0] },
      h: 24.5,
      floors: [6,5,4.5,4.5,4.5],
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.55 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 1.1 } },
      y: 0.02
    },
    {
      of: { circle: [-23,19,4.6,8,22.5] },
      h: 26,
      floors: [6,5,4.5,4.5,6],
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.5, h: 1 } },
      y: 0.02
    },
    {
      of: { circle: [-23,19,3.2,8,22.5] },
      y: 26,
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1.5, h: 0.75, glass: '2e2420' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.45, h: 0.9 } }
    },
    {
      of: { circle: [-2.2,-19.4,4.4,8,22.5] },
      h: 28,
      floors: [6,5,4.5,4.5,8],
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.6 },
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.5, h: 1 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 8, x: 13.5, y: 6.4, w: 9, h: 9, head: 'round' },
    { t: 'door', mass: 0, edge: 8, x: 13.5, w: 5, h: 4.6, head: 'segment' },
    { t: 'canopy', mass: 0, edge: 8, x: 13.5, w: 12, depth: 2.6, y: 5, color: '6f665c' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 1.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 3.8, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 6.1, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 8.399999999999999, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 10.7, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 13, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 15.299999999999999, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 17.599999999999998, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 8, x: 19.9, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 1.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 3.8, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 6.1, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 8.399999999999999, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 10.7, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 10, x: 13, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 1.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 3.8, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 6.1, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 8.399999999999999, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 10.7, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 13, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 19,
      x: 15.299999999999999,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 19,
      x: 17.599999999999998,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 19.9, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 22.2, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 19, x: 24.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 19,
      x: 26.799999999999997,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 19,
      x: 29.099999999999998,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 1.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 3.8, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 6.1, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 8.399999999999999, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 10.7, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 13, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 35,
      x: 15.299999999999999,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 35,
      x: 17.599999999999998,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 19.9, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 22.2, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    { t: 'relief', near: 2, mass: 0, edge: 35, x: 24.5, w: 1.15, y: 17.3, h: 1.7, d: 0.16, color: 'ece8dc' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 35,
      x: 26.799999999999997,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 35,
      x: 29.099999999999998,
      w: 1.15,
      y: 17.3,
      h: 1.7,
      d: 0.16,
      color: 'ece8dc'
    },
    {
      t: 'turned',
      at: [-2.2,-19.4],
      n: 8,
      slot: 'trim',
      color: '52606e',
      layers: [[29,2.6],[29.4,2.6],[30,1.7],[32.6,1.6],[33,2.2],[33.3,1.3],[35.2,1],[35.6,1.5],[36,0.6],[38.5,0.35],[39,0.08]]
    },
    { t: 'finial', at: [-2.2,39,-19.4], h: 3, kind: 'vane', color: '52606e' },
    {
      t: 'rods',
      near: 1,
      color: '52606e',
      lines: [
        [[1.4,29,-19.4],[-0.5000000000000002,33,-19.4],0.16],
        [[0.3455844122715712,29,-16.85441558772843],[-0.9979184719828693,33,-18.197918471982867],0.16],
        [[-2.2,29,-15.799999999999999],[-2.2,33,-17.7],0.16],
        [[-4.745584412271571,29,-16.854415587728425],[-3.402081528017131,33,-18.197918471982867],0.16],
        [[-5.800000000000001,29,-19.4],[-3.9000000000000004,33,-19.4],0.16],
        [[-4.7455844122715725,29,-21.945584412271568],[-3.4020815280171313,33,-20.60208152801713],0.16],
        [[-2.2000000000000006,29,-23],[-2.2000000000000006,33,-21.099999999999998],0.16],
        [[0.34558441227157033,29,-21.94558441227157],[-0.9979184719828698,33,-20.60208152801713],0.16]
      ]
    }
  ],
  bury: 0.96
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
