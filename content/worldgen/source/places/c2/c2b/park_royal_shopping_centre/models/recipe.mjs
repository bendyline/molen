// Park Royal Shopping Centre: Park Royal South in West Vancouver: a very large two-storey shopping centre in light panels with glazed shopfronts under dark canopies, long glass rooflights over the malls and the red PARK ROYAL name over the entrances.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'park_royal_shopping_centre',
  title: 'Park Royal Shopping Centre',
  anchor: [-123.1376338,49.32508838],
  heading: 0.3,
  description: 'Park Royal South in West Vancouver: a very large two-storey shopping centre in light panels with glazed shopfronts under dark canopies, long glass rooflights over the malls and the red PARK ROYAL name over the entrances.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-187.78,-45.77],[-191.08,-46.14],[-190.09,33.65],[-173.74,33.75],[-173.57,29.08],[-156.64,29.58],[-156.61,34.05],[-140.84,34.56],[-140.92,93.33],[-124.58,94.02],[2.5,93.55],[2.52,96.86],[8.16,96.64],[8.14,128.94],[28.76,128.83],[28.79,97.3],[78.22,97.63],[84.24,94.09],[84.24,92.93],[100.19,93.24],[106.09,105.08],[121.63,99.54],[132.87,90.34],[192.25,56.55],[192.24,18.99],[193.63,-124.83],[190.32,-124.62],[190.3,-128.9],[-0.22,-128.29],[-0.19,-122.65],[-21.98,-122.92],[-22.2,-125.65],[-37.57,-125.96],[-118.72,-125.92],[-118.31,-122.8],[-139.53,-122.89],[-139.86,-73.85],[-170.22,-74.08],[-174.26,-66.86],[-183.79,-63.89],[-193.11,-60.33]],
      holes: [
        [[-124.93,-85.99],[-124.87,-73.93],[-121.76,-73.94],[-121.55,-72.38],[-116.69,-72.41],[-116.72,-77.47],[-90.83,-76.83],[-90.24,-76.05],[-90.04,-73.33],[-56.75,-73.31],[-56.82,-85.57],[-90.68,-86.17]],
        [[-43.91,-73.18],[-15.69,-73.14],[-15.54,-81.31],[-19.26,-84.99],[-43.78,-85.25]],
        [[-23.67,-110.85],[-23.62,-100.92],[-3.38,-101.02],[-3.43,-110.95]],
        [[-10.96,87.59],[7.92,87.68],[8.15,57.71],[-2.36,57.57],[-2.34,60.29],[-10.71,60.34]],
        [[-8.56,-85.44],[-8.49,-72.79],[-5.96,-72.8],[-5.97,-75.13],[59.81,-75.28],[59.76,-83.26],[57.41,-85.78],[55.66,-85.96],[55.48,-84.4],[16.36,-84.4],[16.35,-85.57]],
        [[69.1,-84.47],[69.34,-75.33],[140.96,-74.73],[140.99,-70.06],[146.23,-70.29],[146.26,-65.81],[151.91,-65.84],[152.17,-89.97],[132.71,-90.26],[132.54,-84.23]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 27,
  tone: { wall: 'c9c4ba', trim: '8e9296', roof: '82827e', base: '8b5a4c', glass: '2f3c44', door: '2a2c2e' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [5.5,6.5],
      face: {
        style: 'modern',
        bay: 12,
        w: 4,
        h: 0.3,
        frame: '55585c',
        rows: { "0": { style: 'shop', bay: 9, w: 6.5, h: 0.72, frame: '3a3e42', glass: '2c3840' } }
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      corniceColor: '8e9296',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [74,-19,34,64,0] },
      y: 12,
      h: 3.2,
      floors: 1,
      color: 'b8b4ac',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-107,-20,9,70,0] },
      y: 11.9,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 30, over: 0, color: '8fa9b8', gableColor: '8fa9b8' }
    },
    {
      of: { rect: [20,-35,110,9,0] },
      y: 11.9,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 30, over: 0, color: '8fa9b8', gableColor: '8fa9b8' }
    },
    {
      of: { rect: [40,40,90,9,0] },
      y: 11.9,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 30, over: 0, color: '8fa9b8', gableColor: '8fa9b8' }
    },
    {
      of: { rect: [140,-20,9,80,0] },
      y: 11.9,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 30, over: 0, color: '8fa9b8', gableColor: '8fa9b8' }
    },
    {
      of: { rect: [-105,62,40,8,0] },
      y: 11.9,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 30, over: 0, color: '8fa9b8', gableColor: '8fa9b8' }
    },
    {
      of: { rect: [96,-129,22,4,0] },
      h: 15.5,
      floors: 1,
      color: 'aeb0b0',
      face: { style: 'curtain', bay: 3 },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [80,-128.5,5,8,22.5] },
      h: 16.5,
      floors: [6,5,5.5],
      color: '9ea2a4',
      face: { bay: 3, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 27, u: 0.2, y: 4.6, w: 60, depth: 2.4, color: '3c4044' },
    { t: 'canopy', mass: 0, edge: 9, u: 0.5, y: 4.6, w: 90, depth: 2.4, color: '3c4044' },
    { t: 'canopy', mass: 0, edge: 24, u: 0.5, y: 4.6, w: 90, depth: 2.4, color: '3c4044' },
    { t: 'sign', at: [96,-131.2], deg: 180, y: 9, h: 2.8, text: 'PARK ROYAL', color: 'c03028', board: 'e4e2dc', w: 20 },
    { t: 'sign', mass: 0, edge: 24, u: 0.5, y: 7.4, h: 2.6, text: 'PARK ROYAL', color: 'c03028' },
    { t: 'sign', mass: 0, edge: 9, u: 0.6, y: 7.4, h: 2.6, text: 'PARK ROYAL', color: 'c03028' }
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
