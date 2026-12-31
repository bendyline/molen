// Yeraltı Mosque: Yeraltı Mosque in Karaköy, Istanbul: a low pink hall with a flat roof over the vaults of an old harbour fort, with pointed windows in white frames, wide dark wooden eaves and a stone portal with a brown double door; it has no dome above the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yeralt_mosque',
  title: 'Yeraltı Mosque',
  anchor: [28.9766591,41.0223629],
  heading: -0.62671,
  description: 'Yeraltı Mosque in Karaköy, Istanbul: a low pink hall with a flat roof over the vaults of an old harbour fort, with pointed windows in white frames, wide dark wooden eaves and a stone portal with a brown double door; it has no dome above the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.38,15.36],[-8.68,17.41],[-8.24,20.71],[-5.8,20.61],[-4.61,22.26],[-3.92,23.98],[0.5,23.56],[8.32,20.13],[9.94,12],[10.13,-18.46],[-10.87,-18.27]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  tone: {
    wall: 'dd9a8c',
    wall2: 'cfc3ae',
    trim: 'f3efe8',
    roof: 'a39d94',
    roof2: '5b3a2c',
    base: 'c98577',
    glass: '39403f',
    door: '4d2c20'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_limestone',
    trim: 'stucco',
    roof: 'membrane',
    roof2: 'wood_vertical',
    base: 'stucco'
  },
  masses: [
    {
      of: 'plan',
      h: 5.3,
      floors: 1,
      face: {
        style: 'islamic',
        bay: 3.1,
        w: 1.35,
        h: 2.6,
        sillAt: 0.17,
        head: 'pointed',
        lights: [3,5],
        surround: 'arch',
        trim: 'f3efe8',
        frame: '2d2d2e'
      },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank', "4": 'blank', "8": 'blank', "9": 'blank', "10": 'blank' },
      base: { h: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: 'plan',
      grow: 1.25,
      y: 4.75,
      h: 0.28,
      floors: 1,
      face: 'blank',
      slot: 'roof2',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: 'plan',
      grow: 1.38,
      y: 4.98,
      h: 0.16,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'trim' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 1.9,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 4.9,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 7.9,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 17.3,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 20.5,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 23.7,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 26.9,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 29.1,
      y: 0.95,
      w: 1.35,
      h: 2.6,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'f3efe8',
      frame: '2d2d2e'
    },
    { t: 'relief', mass: 0, edge: 8, x: 5.2, w: 10.2, y: 2.45, h: 0.26, d: 0.07, color: 'f3efe8' },
    { t: 'relief', mass: 0, edge: 8, x: 23.4, w: 13.8, y: 2.45, h: 0.26, d: 0.07, color: 'f3efe8' },
    {
      t: 'portal',
      mass: 0,
      edge: 8,
      x: 13.4,
      w: 4.4,
      h: 4.7,
      d: 0.55,
      slot: 'wall2',
      color: 'cfc3ae',
      doorW: 2.2,
      doorH: 2.9,
      head: 'segment',
      lights: [2,3]
    },
    { t: 'relief', mass: 0, edge: 8, x: 13.4, w: 3, y: 3.55, h: 0.85, d: 0.64, color: '2f5a44' },
    { t: 'relief', mass: 0, edge: 8, x: 13.4, w: 0.9, y: 3.05, h: 0.32, d: 0.64, color: '2f5a44' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6f6a66',
      faces: [
        [[10.11,4.464,-5.34],[10.11,4.106,-5.61],[10.11,4.166,-5.69],[10.11,4.524,-5.42]],
        [[10.11,4.106,-5.65],[10.11,4.464,-5.92],[10.11,4.524,-5.84],[10.11,4.166,-5.57]],
        [[10.11,4.19,-5.58],[10.11,3.82,-5.58],[10.11,3.82,-5.68],[10.11,4.19,-5.68]],
        [[10.11,4.52,-6.51],[10.11,4.52,-5.99],[10.11,4.42,-5.99],[10.11,4.42,-6.51]],
        [[10.11,4.5,-5.97],[10.11,3.82,-5.97],[10.11,3.82,-6.07],[10.11,4.5,-6.07]],
        [[10.11,3.8,-5.99],[10.11,3.8,-6.51],[10.11,3.9,-6.51],[10.11,3.9,-5.99]],
        [[10.11,4.122,-5.99],[10.11,4.122,-6.42],[10.11,4.222,-6.42],[10.11,4.222,-5.99]],
        [[10.11,3.82,-6.69],[10.11,4.5,-6.69],[10.11,4.5,-6.59],[10.11,3.82,-6.59]],
        [[10.11,4.42,-6.61],[10.11,4.42,-7.01],[10.11,4.52,-7.01],[10.11,4.52,-6.61]],
        [[10.11,4.458,-6.93],[10.11,4.29,-7.08],[10.11,4.358,-7.16],[10.11,4.526,-7]],
        [[10.11,4.399,-7.07],[10.11,4.175,-6.93],[10.11,4.12,-7.01],[10.11,4.343,-7.16]],
        [[10.11,4.222,-7.01],[10.11,4.222,-6.61],[10.11,4.122,-6.61],[10.11,4.122,-7.01]],
        [[10.11,4.168,-6.81],[10.11,3.797,-7.08],[10.11,3.855,-7.16],[10.11,4.226,-6.89]],
        [[10.11,3.804,-7.3],[10.11,4.481,-7.55],[10.11,4.516,-7.45],[10.11,3.839,-7.2]],
        [[10.11,4.481,-7.43],[10.11,3.804,-7.68],[10.11,3.839,-7.78],[10.11,4.516,-7.53]],
        [[10.11,4.023,-7.33],[10.11,4.023,-7.65],[10.11,4.123,-7.65],[10.11,4.123,-7.33]],
        [[10.11,4.5,-7.83],[10.11,3.82,-7.83],[10.11,3.82,-7.93],[10.11,4.5,-7.93]],
        [[10.11,3.8,-7.85],[10.11,3.8,-8.37],[10.11,3.9,-8.37],[10.11,3.9,-7.85]],
        [[10.11,3.82,-8.78],[10.11,4.5,-8.78],[10.11,4.5,-8.68],[10.11,3.82,-8.68]],
        [[10.11,4.42,-8.47],[10.11,4.42,-8.99],[10.11,4.52,-8.99],[10.11,4.52,-8.47]],
        [[10.11,3.82,-9.24],[10.11,4.5,-9.24],[10.11,4.5,-9.14],[10.11,3.82,-9.14]],
        [[10.11,4.392,-10.37],[10.11,4.528,-10.19],[10.11,4.449,-10.13],[10.11,4.313,-10.31]],
        [[10.11,4.52,-10.22],[10.11,4.52,-9.95],[10.11,4.42,-9.95],[10.11,4.42,-10.22]],
        [[10.11,4.523,-9.96],[10.11,4.288,-9.8],[10.11,4.231,-9.88],[10.11,4.466,-10.04]],
        [[10.11,4.314,-9.8],[10.11,4.006,-9.8],[10.11,4.006,-9.9],[10.11,4.314,-9.9]],
        [[10.11,4.032,-9.8],[10.11,3.797,-9.96],[10.11,3.854,-10.04],[10.11,4.089,-9.88]],
        [[10.11,3.8,-9.95],[10.11,3.8,-10.22],[10.11,3.9,-10.22],[10.11,3.9,-9.95]],
        [[10.11,3.792,-10.19],[10.11,3.928,-10.37],[10.11,4.007,-10.31],[10.11,3.871,-10.13]],
        [[10.11,3.804,-10.51],[10.11,4.481,-10.76],[10.11,4.516,-10.67],[10.11,3.839,-10.42]],
        [[10.11,4.481,-10.65],[10.11,3.804,-10.9],[10.11,3.839,-10.99],[10.11,4.516,-10.74]],
        [[10.11,4.023,-10.55],[10.11,4.023,-10.86],[10.11,4.123,-10.86],[10.11,4.123,-10.55]],
        [[10.11,3.82,-11.14],[10.11,4.5,-11.14],[10.11,4.5,-11.04],[10.11,3.82,-11.04]],
        [[10.11,4.468,-11.04],[10.11,4.014,-11.33],[10.11,4.069,-11.42],[10.11,4.523,-11.12]],
        [[10.11,4.014,-11.38],[10.11,4.468,-11.68],[10.11,4.523,-11.6],[10.11,4.069,-11.3]],
        [[10.11,4.5,-11.57],[10.11,3.82,-11.57],[10.11,3.82,-11.67],[10.11,4.5,-11.67]],
        [[10.11,3.82,-11.9],[10.11,4.376,-11.9],[10.11,4.376,-11.8],[10.11,3.82,-11.8]],
        [[10.11,4.403,-11.9],[10.11,4.574,-11.9],[10.11,4.574,-11.8],[10.11,4.403,-11.8]],
        [[10.11,3.82,-12.2],[10.11,4.376,-12.2],[10.11,4.376,-12.1],[10.11,3.82,-12.1]],
        [[10.11,4.403,-12.2],[10.11,4.574,-12.2],[10.11,4.574,-12.1],[10.11,4.403,-12.1]]
      ],
      near: 2
    },
    { t: 'boxes', at: [[10.75,0.35,-3.75,0.85,1.35,0.35,90]], slot: 'trim', color: 'e9e9e6', near: 2 }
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
