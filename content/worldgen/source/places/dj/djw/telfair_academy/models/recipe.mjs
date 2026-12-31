// Telfair Academy: The Telfair Academy in Savannah, William Jay’s Regency mansion turned art museum: cream stucco, a raised portico of four Corinthian columns with a half-round window above it, dark shutters, a flat parapet and a row of marble statues of great artists in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'telfair_academy',
  title: 'Telfair Academy',
  anchor: [-81.09528308,32.0789338],
  heading: 17.65,
  description: 'The Telfair Academy in Savannah, William Jay’s Regency mansion turned art museum: cream stucco, a raised portico of four Corinthian columns with a half-round window above it, dark shutters, a flat parapet and a row of marble statues of great artists in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-22.97,10.5],[23.12,10.17],[22.84,-10.72],[-23.01,-10.47]]}], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'e2cf9c', trim: 'eeeadc', roof: '6c6a64', base: 'cdbb8c', glass: '26303a', door: '3a332c' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [2,5.4,4.6],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.5,
        h: 0.55,
        lights: [3,4],
        frame: '4a3b2e',
        surround: 'lintel',
        rows: { "0": { style: 'georgian', w: 1.2, h: 0.5, surround: 'none' } }
      },
      faces: { "1": 'blank' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { rect: [21.9,0,2.8000000000000007,12,0] },
      y: 12,
      h: 1.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2, coping: true }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 10,
      depth: 3.2,
      h: 5.4,
      n: 4,
      r: 0.34,
      order: 'corinthian',
      y: 2,
      ped: 0,
      rail: 0
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.5,
      y: 8.1,
      w: 4.6,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '4a3b2e',
      lights: [6,2]
    },
    { t: 'door', mass: 0, edge: 1, u: 0.5, y: 2, w: 1.9, h: 3.8, color: '3a332c' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 7.4,
      y: 2.4,
      w: 1.3,
      h: 3.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 13.6,
      y: 2.4,
      w: 1.3,
      h: 3.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.7,
      y: 2.4,
      w: 1.3,
      h: 3.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 18.3,
      y: 2.4,
      w: 1.3,
      h: 3.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    { t: 'relief', mass: 0, edge: 1, x: 1.625, y: 2.38, w: 0.65, h: 3.24, d: 0.07, color: '3b332d', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 1,
      x: 3.7750000000000004,
      y: 2.38,
      w: 0.65,
      h: 3.24,
      d: 0.07,
      color: '3b332d',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 1, x: 17.225, y: 2.38, w: 0.65, h: 3.24, d: 0.07, color: '3b332d', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 19.375, y: 2.38, w: 0.65, h: 3.24, d: 0.07, color: '3b332d', near: 1 },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.7,
      y: 7.9,
      w: 1.3,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 18.3,
      y: 7.9,
      w: 1.3,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '4a3b2e'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 1,
      x: 1.625,
      y: 7.880000000000001,
      w: 0.65,
      h: 2.44,
      d: 0.07,
      color: '3b332d',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 1,
      x: 3.7750000000000004,
      y: 7.880000000000001,
      w: 0.65,
      h: 2.44,
      d: 0.07,
      color: '3b332d',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 1,
      x: 17.225,
      y: 7.880000000000001,
      w: 0.65,
      h: 2.44,
      d: 0.07,
      color: '3b332d',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 1,
      x: 19.375,
      y: 7.880000000000001,
      w: 0.65,
      h: 2.44,
      d: 0.07,
      color: '3b332d',
      near: 1
    },
    { t: 'steps', mass: 0, edge: 1, u: 0.5, w: 6, n: 11, h: 2, out: 0.33 },
    {
      t: 'statue',
      at: [27.6,-8.6],
      deg: 90,
      h: 2.2,
      pedestal: [1.1,2.1],
      stone: 'd8d4c8',
      color: 'dedbd0',
      pose: 'stand',
      wear: 'robe',
      beard: true,
      hat: 'cap',
      hold: ["staff"],
      detail: 0.7
    },
    {
      t: 'statue',
      at: [27.6,-5],
      deg: 90,
      h: 2.2,
      pedestal: [1.1,2.1],
      stone: 'd8d4c8',
      color: 'dedbd0',
      pose: 'stand',
      wear: 'robe',
      beard: true,
      hat: 'cap',
      hold: [null,"scroll"],
      detail: 0.7
    },
    {
      t: 'statue',
      at: [27.6,5],
      deg: 90,
      h: 2.2,
      pedestal: [1.1,2.1],
      stone: 'd8d4c8',
      color: 'dedbd0',
      pose: 'stand',
      wear: 'robe',
      beard: true,
      hat: 'cap',
      hold: ["book"],
      detail: 0.7
    },
    {
      t: 'statue',
      at: [27.6,8.6],
      deg: 90,
      h: 2.2,
      pedestal: [1.1,2.1],
      stone: 'd8d4c8',
      color: 'dedbd0',
      pose: 'stand',
      wear: 'robe',
      beard: true,
      hat: 'cap',
      hold: [null,"scroll"],
      detail: 0.7
    },
    {
      t: 'statue',
      at: [27.6,-3.6],
      deg: 90,
      h: 2.2,
      pedestal: [1.1,2.1],
      stone: 'd8d4c8',
      color: 'dedbd0',
      pose: 'stand',
      wear: 'robe',
      beard: true,
      hat: 'cap',
      hold: [],
      detail: 0.7
    },
    {
      t: 'rods',
      color: '222426',
      near: 1,
      lines: [
        [[30,1,-10.4],[30,1,-4],0.05],
        [[30,0,-10.4],[30,1.15,-10.4],0.035],
        [[30,0,-9.907692307692308],[30,1.15,-9.907692307692308],0.035],
        [[30,0,-9.415384615384616],[30,1.15,-9.415384615384616],0.035],
        [[30,0,-8.923076923076923],[30,1.15,-8.923076923076923],0.035],
        [[30,0,-8.430769230769231],[30,1.15,-8.430769230769231],0.035],
        [[30,0,-7.938461538461539],[30,1.15,-7.938461538461539],0.035],
        [[30,0,-7.446153846153846],[30,1.15,-7.446153846153846],0.035],
        [[30,0,-6.953846153846154],[30,1.15,-6.953846153846154],0.035],
        [[30,0,-6.461538461538462],[30,1.15,-6.461538461538462],0.035],
        [[30,0,-5.969230769230769],[30,1.15,-5.969230769230769],0.035],
        [[30,0,-5.476923076923077],[30,1.15,-5.476923076923077],0.035],
        [[30,0,-4.984615384615385],[30,1.15,-4.984615384615385],0.035],
        [[30,0,-4.4923076923076914],[30,1.15,-4.4923076923076914],0.035],
        [[30,0,-4],[30,1.15,-4],0.035],
        [[30,1,4],[30,1,10.4],0.05],
        [[30,0,4],[30,1.15,4],0.035],
        [[30,0,4.492307692307692],[30,1.15,4.492307692307692],0.035],
        [[30,0,4.984615384615385],[30,1.15,4.984615384615385],0.035],
        [[30,0,5.476923076923077],[30,1.15,5.476923076923077],0.035],
        [[30,0,5.969230769230769],[30,1.15,5.969230769230769],0.035],
        [[30,0,6.461538461538462],[30,1.15,6.461538461538462],0.035],
        [[30,0,6.953846153846154],[30,1.15,6.953846153846154],0.035],
        [[30,0,7.446153846153846],[30,1.15,7.446153846153846],0.035],
        [[30,0,7.938461538461539],[30,1.15,7.938461538461539],0.035],
        [[30,0,8.430769230769231],[30,1.15,8.430769230769231],0.035],
        [[30,0,8.923076923076923],[30,1.15,8.923076923076923],0.035],
        [[30,0,9.415384615384616],[30,1.15,9.415384615384616],0.035],
        [[30,0,9.907692307692308],[30,1.15,9.907692307692308],0.035],
        [[30,0,10.4],[30,1.15,10.4],0.035]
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
