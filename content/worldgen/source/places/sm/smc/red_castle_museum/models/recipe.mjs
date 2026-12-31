// Red Castle Museum: The Red Castle of Tripoli, Assaraya al-Hamra: an irregular block of high sloping walls in tan masonry and plaster with bastions at the corners, halls and courts on top, and the museum gate with its broad round arch and salmon-colored wall in a low forebuilding on the square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'red_castle_museum',
  title: 'Red Castle Museum',
  anchor: [13.18037577,32.89610138],
  heading: -51.843,
  description: 'The Red Castle of Tripoli, Assaraya al-Hamra: an irregular block of high sloping walls in tan masonry and plaster with bastions at the corners, halls and courts on top, and the museum gate with its broad round arch and salmon-colored wall in a low forebuilding on the square.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[35.23,-21.7],[27.41,-21.93],[27.15,-10.89],[13.85,-11.59],[12.5,39.84],[19.11,39.75],[18.73,47.38],[31.38,47.64],[32.33,32.23],[48.66,33.12],[51.62,-19.92],[53.58,-19.86],[51.89,-45.95],[36.63,-46.71]]
    },
    {
      ring: [[-48.3,28.62],[-49.66,28.1],[-53.79,43.14],[-3.49,53.99],[-0.07,34.4],[-40.99,25.75],[-38.07,14.84],[-32.72,16.39],[-28.73,2.4],[1.88,9.28],[4.18,-4],[-36.65,-13.37]]
    },
    {
      ring: [[-35.15,-69.08],[-37.44,-44],[-18.79,-40.15],[-21.37,-23.14],[15.59,-23.17],[14.25,-58.15],[-11.21,-57.27],[-11.49,-65.35]]
    },
    {
      ring: [[-21.37,-23.14],[-18.79,-40.15],[-29.08,-42.28],[-36.65,-13.37],[4.18,-4],[2.24,7.73],[7.68,8.56],[12.34,-22.85]]
    },
    { ring: [[15.59,-23.17],[35.23,-21.7],[37.05,-59.16],[14.26,-59.75]] },
    {
      ring: [[-74.81,74.01],[-71.44,74.23],[-72.05,76.3],[-35.96,73.13],[-37.13,63.52],[-55.59,65.6],[-53.8,62.6],[-56.62,62.27],[-53.75,56.18],[-66.43,51.8]]
    },
    {
      ring: [[-3.89,24.67],[-4.65,29.39],[8.56,32.41],[11.47,14.19],[-2.73,11.95],[-2.12,9.88],[-4.39,9.43],[-4.92,12.4],[-16.02,9.64],[-18.87,21.44]]
    }
  ]
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'b9986c', wall2: 'cdb48c', trim: 'c8ad82', base: 'ab8d64', roof: 'b8a684', glass: '3a352e', door: '8a5a34' },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', trim: 'stone_sandstone', base: 'stone_drywall', roof: 'gravel' },
  masses: [
    {
      of: {
        ring: [[-50.6,-62.4],[-52.3,-49.2],[-44.1,-46.8],[-62.6,46.9],[-60,60],[-36,64.6],[16,58.5],[28.8,63.8],[42.2,66.4],[54.6,57.4],[63.4,62],[68.7,56.6],[80.7,51.6],[76.6,29.7],[80.1,24],[73.2,18.9],[63.5,1.3],[61.7,-21.7],[65.6,-22],[65,-40.3],[59.3,-41],[57.9,-65],[50.3,-65.4],[50.2,-71.7],[30.2,-72.3],[30.2,-66.2],[-9.1,-64.3],[-9.5,-73],[-46.1,-78.6]]
      },
      grow: -1.2,
      y: 2.6,
      h: 9.4,
      floors: 1,
      color: 'bd9f74',
      face: { bay: 13, w: 0.8, h: 0.14, sillAt: 0.55, lights: [1,1], surround: 'none', sill: false },
      faces: { "7": 'blank', "8": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 2.2, gap: 4.6, h: 1.2, t: 0.9 }, coping: 'bd9f74', thick: 0.9 }
    },
    {
      of: { ring: [[-40,52],[-58,47],[-68.7,45.6],[-80.9,78.8],[-34,74.8],[-34.6,63]] },
      grow: -1.2,
      y: 3.2,
      h: 10.6,
      floors: 1,
      color: 'bd9f74',
      face: { bay: 13, w: 0.8, h: 0.14, sillAt: 0.55, lights: [1,1], surround: 'none', sill: false },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 2.2, gap: 4.6, h: 1.2, t: 0.9 }, coping: 'bd9f74', thick: 0.9 }
    },
    {
      of: { ring: [[60,57],[68.7,56.6],[80.7,51.6],[76.6,29.7],[80.1,24],[73.2,18.9],[63,14]] },
      grow: -1.4,
      y: 3.2,
      h: 12,
      floors: 1,
      color: 'bd9f74',
      face: { bay: 13, w: 0.8, h: 0.14, sillAt: 0.55, lights: [1,1], surround: 'none', sill: false },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 2.2, gap: 4.6, h: 1.2, t: 0.9 }, coping: 'bd9f74', thick: 0.9 }
    },
    {
      of: { ring: [[29.2,62],[29.7,69.4],[45.3,69.8],[53,62.2],[46,60]] },
      y: -6,
      h: 7.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:0',
      y: 11,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:1',
      y: 11,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:2',
      y: 11,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:3',
      y: 11,
      h: 4.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:4',
      y: 11,
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:5',
      y: 12.8,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:6',
      y: 11,
      h: 8.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.62, sillAt: 0.14, lights: [2,3], surround: 'flat', trim: 'e4d8c0' },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: {
        ring: [[-50.6,-62.4],[-52.3,-49.2],[-44.1,-46.8],[-62.6,46.9],[-60,60],[-36,64.6],[16,58.5],[28.8,63.8],[42.2,66.4],[54.6,57.4],[63.4,62],[68.7,56.6],[80.7,51.6],[76.6,29.7],[80.1,24],[73.2,18.9],[63.5,1.3],[61.7,-21.7],[65.6,-22],[65,-40.3],[59.3,-41],[57.9,-65],[50.3,-65.4],[50.2,-71.7],[30.2,-72.3],[30.2,-66.2],[-9.1,-64.3],[-9.5,-73],[-46.1,-78.6]]
      },
      y: -8,
      h: 10.7,
      inset: 1.35,
      slot: 'wall',
      top: 'bd9f74'
    },
    {
      t: 'prism',
      of: { ring: [[-40,52],[-58,47],[-68.7,45.6],[-80.9,78.8],[-34,74.8],[-34.6,63]] },
      y: -8,
      h: 11.3,
      inset: 1.35,
      slot: 'wall',
      top: 'bd9f74'
    },
    {
      t: 'prism',
      of: { ring: [[60,57],[68.7,56.6],[80.7,51.6],[76.6,29.7],[80.1,24],[73.2,18.9],[63,14]] },
      y: -8,
      h: 11.3,
      inset: 1.25,
      slot: 'wall',
      top: 'bd9f74'
    },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      x: 7,
      y: 1.2,
      w: 3.4,
      h: 5.2,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      glass: '6f7f8c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 4.4,
      y: 1.5,
      w: 3,
      h: 4.8,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      glass: '6f7f8c'
    },
    { t: 'window', mass: 0, edge: 8, x: 11, y: 2.4, w: 1.5, h: 2.6, head: 'flat', lights: [1,1], surround: 'none' },
    {
      t: 'door',
      mass: 3,
      edge: 1,
      y: 1.4,
      w: 4.8,
      h: 5.2,
      head: 'round',
      surround: 'arch',
      trim: 'c98f7a',
      lights: false
    },
    { t: 'relief', mass: 3, edge: 1, x: 2.7, y: 0, w: 5, h: 4.7, d: 0.1, color: 'c98f7a', slot: 'wall2' },
    { t: 'relief', mass: 3, edge: 1, x: 12.9, y: 0, w: 5, h: 4.7, d: 0.1, color: 'c98f7a', slot: 'wall2' },
    { near: 1, t: 'column', at: [31.2,72.2], y: -4.8, h: 4.9, r: 0.24, order: 'corinthian', color: 'b9b2a4' },
    { near: 1, t: 'column', at: [34,72.4], y: -4.8, h: 4.9, r: 0.24, order: 'corinthian', color: 'b9b2a4' },
    { near: 1, t: 'column', at: [42.6,72.6], y: -4.8, h: 4.9, r: 0.24, order: 'corinthian', color: 'b9b2a4' },
    { near: 1, t: 'column', at: [45.4,72.6], y: -4.8, h: 4.9, r: 0.24, order: 'corinthian', color: 'b9b2a4' },
    { t: 'rods', color: '6a5a48', lines: [[[-52,10,62],[-52,24,62],0.12],[[-54.6,20.6,62],[-49.4,20.6,62],0.06]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall2',
      at: [[33,17.3,-38,9,1.3,9,3],[33.8,17.3,-23.5,9,1.3,9,3],[34.6,17.3,-9,9,1.3,9,3],[35.4,17.3,5.5,9,1.3,9,3],[36.2,17.3,20,9,1.3,9,3]]
    }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
