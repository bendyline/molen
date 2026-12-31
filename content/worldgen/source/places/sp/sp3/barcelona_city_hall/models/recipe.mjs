// Barcelona City Hall: Barcelona’s city hall on Plaça de Sant Jaume: a neoclassical stone front with arched ground floor, four giant Ionic columns in the middle, a clock, the city arms and three flags on top, while the side on Carrer de la Ciutat keeps its Gothic face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barcelona_city_hall',
  title: 'Barcelona City Hall',
  anchor: [2.17732935,41.38229303],
  heading: 48.652,
  description: 'Barcelona’s city hall on Plaça de Sant Jaume: a neoclassical stone front with arched ground floor, four giant Ionic columns in the middle, a clock, the city arms and three flags on top, while the side on Carrer de la Ciutat keeps its Gothic face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.43,-30.15],[-3.19,-29.59],[-2.65,-23.75],[-22.53,-21.85],[-23.79,-29.23],[-30.12,-28.82],[-27.69,-13.26],[-29.74,-12.97],[-27.51,2.12],[-25.46,1.84],[-23.04,17.39],[-15.76,16.93],[-15.52,18.34],[-14.17,19.53],[-7.85,19.12],[-6.7,29.68],[24.99,26.24]],
      holes: [
        [[-12.22,0.35],[-14.31,-14.91],[-20.76,-14.02],[-21.21,-13.52],[-19.22,0.16],[-18.21,1.05]],
        [[12.2,-19.94],[12.88,-14.27],[17.92,-14.91],[17.72,-20.45]],
        [[-9.19,-14.29],[-9.03,-11.75],[-4.3,-12.38],[-4.47,-14.91]],
        [[-3.2,-14.99],[-2.89,-12.63],[1.22,-12.89],[1.06,-15.41]],
        [[6.26,-15.91],[2.46,-15.67],[2.63,-13.13],[6.58,-13.54]],
        [[8.86,-0.2],[8.89,0.43],[11.68,1.68],[14.23,4.53],[14.53,4.2],[14.22,1.83],[13.11,1.76],[12.79,-0.61]],
        [[11.45,-16.72],[7.68,-16.16],[7.98,-13.79],[11.61,-14.18]],
        [[3.18,0.48],[3.3,2.38],[6.64,2.33],[7.56,1.94],[7.44,0.05]],
        [[-2.03,0.97],[-1.69,3.65],[1.98,1.5],[1.92,0.56]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'bdb4a2', trim: 'd0c8b6', roof: '8a7a6a', base: '99917f', glass: '39424a', door: '4a2e20' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [7,5.6,4.4],
      face: { style: 'palazzo', bay: 3.6, w: 1.3 },
      faces: {
        "0": { style: 'gothic', bay: 6, w: 2, rows: { "0": { head: 'segment', w: 2, h: 0.45 }, "2": 'blank' } },
        "5": {
          bay: 3.9,
          w: 1.45,
          h: 0.6,
          surround: 'hood',
          rows: {
            "0": { head: 'round', w: 2.5, h: 0.76, sillAt: 0.02, surround: 'arch' },
            "1": { h: 0.62, surround: 'pediment' },
            "2": { h: 0.46, surround: 'flat' }
          }
        },
        "6": 'blank',
        "7": {
          bay: 3.9,
          w: 1.45,
          h: 0.6,
          surround: 'hood',
          rows: {
            "0": { head: 'round', w: 2.5, h: 0.76, sillAt: 0.02, surround: 'arch' },
            "1": { h: 0.62, surround: 'pediment' },
            "2": { h: 0.46, surround: 'flat' }
          }
        },
        "8": 'blank',
        "9": {
          bay: 3.9,
          w: 1.45,
          h: 0.6,
          surround: 'hood',
          rows: {
            "0": { head: 'round', w: 2.5, h: 0.76, sillAt: 0.02, surround: 'arch' },
            "1": { h: 0.62, surround: 'pediment' },
            "2": { h: 0.46, surround: 'flat' }
          }
        }
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-27.21,-5.66,17,4.6,81.3] },
      y: 17,
      h: 2.2,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [5,7,9,0], kind: 'stone', y: 17.4, h: 1.1 },
    { t: 'boxes', color: 'd0c8b6', at: [[-29.69,6.3,-5.28,14.6,0.7,2,81.3]] },
    { t: 'column', at: [-31.03,-11.36], y: 7, h: 8.8, r: 0.52, order: 'ionic', color: 'd0c8b6' },
    { t: 'column', at: [-30.42,-7.4], y: 7, h: 8.8, r: 0.52, order: 'ionic', color: 'd0c8b6' },
    { t: 'column', at: [-29.75,-3.05], y: 7, h: 8.8, r: 0.52, order: 'ionic', color: 'd0c8b6' },
    { t: 'column', at: [-29.14,0.91], y: 7, h: 8.8, r: 0.52, order: 'ionic', color: 'd0c8b6' },
    { t: 'boxes', color: 'd0c8b6', at: [[-29.59,15.8,-5.3,15,1.5,2.4,81.3]] },
    { t: 'clock', at: [-28.85,-5.41], deg: 81.3, y: 13.2, r: 0.75 },
    {
      t: 'sculpt',
      at: [-28.7,-5.43],
      y: 19.2,
      deg: 81.3,
      h: 3.4,
      color: 'cbbd9c',
      shapes: [
        { ball: [0,1.9,0], r: [1.2,1.4,0.35] },
        { ball: [0,3,0], r: [0.7,0.5,0.3] },
        { limb: [[1,1.6,0,0.5],[2.6,0.7,0,0.45],[3.6,0.3,0,0.3]] },
        { limb: [[-1,1.6,0,0.5],[-2.6,0.7,0,0.45],[-3.6,0.3,0,0.3]] },
        { box: [0,0.3,0], size: [5.4,0.6,0.5] }
      ]
    },
    { t: 'rods', color: '6a655c', lines: [[[-28.7,19,-8.07],[-28.7,25.4,-8.07],0.09]] },
    { t: 'boxes', color: 'c6a23a', at: [[-28.54796573875803,23.799999999999997,-7.080706638115632,2,1.5,0.08,81.3]] },
    { t: 'boxes', color: 'a8382c', at: [[-28.54796573875803,24.299999999999997,-7.080706638115632,2,0.45,0.14,81.3]] },
    { t: 'rods', color: '6a655c', lines: [[[-28.3,19,-5.5],[-28.3,26.6,-5.5],0.09]] },
    { t: 'boxes', color: 'b03a34', at: [[-28.14796573875803,25,-4.510706638115631,2,1.5,0.08,81.3]] },
    { t: 'boxes', color: 'd2ac34', at: [[-28.14796573875803,25.5,-4.510706638115631,2,0.45,0.14,81.3]] },
    { t: 'rods', color: '6a655c', lines: [[[-27.91,19,-2.92],[-27.91,25.4,-2.92],0.09]] },
    { t: 'boxes', color: 'c6a23a', at: [[-27.75796573875803,23.799999999999997,-1.9307066381156317,2,1.5,0.08,81.3]] },
    { t: 'boxes', color: 'a8382c', at: [[-27.75796573875803,24.299999999999997,-1.9307066381156317,2,0.45,0.14,81.3]] }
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
