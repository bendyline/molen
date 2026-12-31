// Abraham Lincoln Presidential Library and Museum: The Abraham Lincoln Presidential Museum in Springfield: pale limestone blocks with tall glass bays, a round glass entrance drum ringed by piers under a flat stone crown on the corner, and a taller central rotunda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abraham_lincoln_presidential_library_and_museum',
  title: 'Abraham Lincoln Presidential Library and Museum',
  anchor: [-89.64713268,39.80336163],
  heading: -88.636,
  description: 'The Abraham Lincoln Presidential Museum in Springfield: pale limestone blocks with tall glass bays, a round glass entrance drum ringed by piers under a flat stone crown on the corner, and a taller central rotunda.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.13,-46.84],[-3.08,-45.01],[-22.87,-37.66],[-30.08,-41.62],[-39.59,-35.88],[-36.32,-24.48],[-43,-6.2],[-51.03,-6.24],[-50.53,43.78],[-18.42,43.47],[-18.32,47.59],[8.99,47.63],[8.84,41.67],[11.6,41.84],[11.69,45.73],[25.28,47.47],[49.48,23.27],[47.77,9.31],[44.33,9.39],[44.45,5.03],[51.11,5.09],[51.03,-36.89],[39.09,-36.83],[39.08,-46.93],[20.04,-46.93],[20.11,-34.32],[6.81,-34.23],[6.96,-47.08]]
    }
  ],
  parts: [
    { ring: [[-4.54,9.64],[-1.06,11.16],[9.44,8.85],[13.56,-1.12],[7.14,-10.6],[-4.32,-9.87],[-9.57,0.35]] },
    {
      ring: [[-5.86,11.96],[2.68,14.28],[13.76,7.59],[14.83,-5.73],[8.24,-12.7],[-1.43,-13.84],[-9.34,-8.6],[-12.33,0.64]]
    },
    {
      ring: [[17.98,40.07],[25.28,47.47],[49.48,23.27],[41.96,15.88],[42.02,8.76],[33.53,8.73],[33.42,23.65],[26.04,31.62],[12.04,31.5],[12.02,39.99]]
    },
    { ring: [[-18.5,20.76],[-50.61,21.06],[-50.53,43.78],[-18.42,43.47]] },
    {
      ring: [[22.87,-34.38],[22.74,-20.39],[50.95,-20.6],[51.03,-36.89],[39.09,-36.83],[39.08,-46.93],[20.04,-46.93],[20.11,-34.32]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'd8ccb0', trim: 'e6dcc4', roof: 'bdb6a6', base: 'b5a88e', glass: '41616e', door: '39444a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [6,5],
      face: { style: 'modern', bay: 6.4, w: 3.8, h: 0.72, lights: [2,3], frame: 'dcd6c8', edge: 1.2 },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [-31,-32,11,24,0] },
      h: 13.4,
      floors: 3,
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [-31,-32,13.2,24,0] },
      near: 1,
      y: 13.4,
      h: 1.5,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [-31,-32,9,24,0] },
      near: 1,
      y: 14.9,
      h: 2.4,
      floors: 1,
      face: { style: 'ribbon' },
      cornice: 'band',
      roof: { type: 'saucer', rise: 1 }
    },
    {
      of: 'part:0',
      h: 18.4,
      floors: [14,4.4],
      face: 'blank',
      faces: {  },
      cornice: 'modern',
      roof: { type: 'flat' },
      y: 0.02
    },
    { of: 'part:1', near: 1, y: 14.4, h: 1, floors: 1, face: 'blank', slot: 'trim', roof: { type: 'flat' } },
    {
      of: 'part:0',
      grow: -2.5,
      near: 1,
      y: 18.4,
      h: 2,
      floors: 1,
      face: { style: 'ribbon' },
      cornice: 'band',
      roof: { type: 'saucer', rise: 2.2 }
    },
    {
      of: 'part:2',
      grow: 0.2,
      h: 17,
      floors: [6,5,6],
      face: { style: 'modern', bay: 7, w: 2, h: 0.5 },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: 'part:3',
      grow: 0.3,
      h: 11.8,
      floors: 2,
      face: { style: 'curtain', bay: 3 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: 'part:4',
      grow: 0.2,
      h: 12.6,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 1.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'column',
      near: 1,
      at: [-22.23187591328681,-40.768124086713186],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-25.759533554415327,-43.23821655925446],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-29.91926878992903,-44.352814256337645],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-34.20935615927125,-43.97748024598445],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-38.112347810752965,-42.1574853491835],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-41.157485349183496,-39.11234781075298],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-42.977480245984445,-35.20935615927126],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-43.352814256337645,-30.919268789929042],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-42.238216559254454,-26.759533554415324],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-39.76812408671319,-23.231875913286814],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    {
      t: 'column',
      near: 1,
      at: [-36.24046644558468,-20.761783440745543],
      y: 0,
      h: 13.4,
      r: 0.45,
      color: 'e6dcc4',
      order: 'square'
    },
    { t: 'flag', near: 1, at: [-52,-30], y: 0, h: 13 },
    { t: 'flag', near: 1, at: [-48.6,-34.4], y: 0, h: 13 },
    { t: 'flag', near: 1, at: [-45.2,-38.8], y: 0, h: 13 }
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
