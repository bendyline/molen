// Hammer Theatre: Theatre on Paseo de San Antonio in San Jose: tall leaning boxes clad in dark blue ribbed metal over a grey concrete base, with a red arc, a yellow square and a glazed entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hammer_theatre',
  title: 'Hammer Theatre',
  anchor: [-121.8864404,37.3337354],
  heading: 151.39,
  description: 'Theatre on Paseo de San Antonio in San Jose: tall leaning boxes clad in dark blue ribbed metal over a grey concrete base, with a red arc, a yellow square and a glazed entrance.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[20.26,8.66],[18.12,21.02],[-7.96,16.26],[-7.39,12.25],[-13.92,10.85],[-12.39,3.56],[-15.76,2.81],[-11.76,-16.92],[-17.94,-16.5],[-17.69,-14.47],[-14.83,-14.26],[-14.82,-11.82],[-15.27,-10.99],[-16.65,-10.93],[-16.65,-7.96],[-17.26,-5.85],[-21.52,-5.47],[-22.09,-16.33],[-28.16,-16.12],[-27.24,3.04],[-27.99,2.9],[-26.72,29.83],[-10.65,29.13],[-10.63,28.59],[-7.86,28.48],[-7.88,29.01],[-1.82,28.81],[-1.65,29.98],[10.8,29.47],[10.74,28.08],[16.6,27.76],[16.66,29.15],[24.43,28.78],[23.74,12.19],[22.47,12.03],[22.19,8.1],[22.66,6.73],[23.84,6.56],[23.46,2.29],[25.69,-9.74],[27.17,-9.47],[28.23,-15.38],[25.06,-16.02],[25.59,-18.98],[22.55,-19.83],[19.92,-5.59],[22.66,-5.17],[20.05,8.54]],
      holes: [[[-22.78,2.77],[-26.39,2.96],[-26.15,7.96],[-22.52,7.77]]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: '2c3a66', wall2: 'b4b0a8', trim: 'd8d8d4', base: '8a8680', roof: '5a6072', glass: '34444e', door: '2a3034' },
  mat: { wall: 'metal_standing_seam', wall2: 'concrete_panel', roof: 'membrane' },
  masses: [{"of":"part:0","h":4.8,"slot":"wall2","face":"blank","cornice":"band","roof":{"type":"flat","parapet":0.4}}],
  parts: [
    {
      t: 'prism',
      of: { ring: [[21.82,-19.47],[0.16,-23.29],[-2.62,-7.53],[19.04,-3.71]] },
      y: 4.8,
      h: 19.2,
      inset: 3,
      color: '2c3a66',
      top: '3a4566'
    },
    {
      t: 'prism',
      of: { ring: [[20.57,7.4],[-3.06,3.23],[-5.77,18.6],[17.86,22.77]] },
      y: 4.8,
      h: 19.4,
      inset: 3,
      color: '2c3a66',
      top: '3a4566'
    },
    {
      t: 'prism',
      of: { ring: [[21.04,-4.83],[-3.58,-9.17],[-5.84,3.63],[18.78,7.97]] },
      y: 4.8,
      h: 9,
      inset: 0.6,
      color: '2c3a66',
      top: '3a4566'
    },
    {
      t: 'prism',
      of: { ring: [[-2.46,-22.99],[-11.33,-24.55],[-16.54,4.99],[-7.67,6.55]] },
      y: 4.8,
      h: 14,
      inset: 1.8,
      color: '34436f',
      top: '3a4566'
    },
    { t: 'boxes', slot: 'glass', color: '34444e', at: [[24.78,0,-3.69,10.5,4.1,0.3,-79.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d8d4',
      at: [[24.07,0,1.27,0.18,4.2,0.24,-79.5],[24.53,0,-1.19,0.18,4.2,0.24,-79.5],[24.98,0,-3.65,0.18,4.2,0.24,-79.5],[25.43,0,-6.11,0.18,4.2,0.24,-79.5],[25.89,0,-8.56,0.18,4.2,0.24,-79.5]]
    },
    { t: 'boxes', slot: 'glass', color: '34444e', at: [[22.2,9.4,1.4,1.4,4,8.4,10]] },
    { t: 'boxes', slot: 'wall', color: '2c3a66', at: [[22.6,6.6,1.4,1.6,2.6,10.4,10]] },
    {
      t: 'rods',
      color: 'd2483c',
      lines: [
        [[19.48,18.5,-19],[19.14,19.485247584249855,-17.9],0.2],
        [[19.14,19.485247584249855,-17.9],[18.81,20.385798706418925,-16.8],0.2],
        [[18.81,20.385798706418925,-16.8],[18.51,21.125247584249852,-15.7],0.2],
        [[18.51,21.125247584249852,-15.7],[18.23,21.64295824562643,-14.6],0.2],
        [[18.23,21.64295824562643,-14.6],[18,21.900000000000002,-13.5],0.2],
        [[18,21.900000000000002,-13.5],[17.81,21.88295824562643,-12.4],0.2],
        [[17.81,21.88295824562643,-12.4],[17.67,21.605247584249852,-11.3],0.2],
        [[17.67,21.605247584249852,-11.3],[17.55,21.105798706418927,-10.2],0.2],
        [[17.55,21.105798706418927,-10.2],[17.46,20.445247584249856,-9.1],0.2],
        [[17.46,20.445247584249856,-9.1],[17.38,19.7,-8],0.2]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e8c524', at: [[16.55,19.6,17.2,0.5,1.7,1.7,10]] },
    { t: 'sign', at: [23.57,1.2], deg: -80.2, y: 8.15, h: 0.55, text: 'SUSAN AND PHIL HAMMER', color: 'f2f2ee', w: 9.6 },
    { t: 'sign', at: [23.57,1.2], deg: -80.2, y: 6.95, h: 0.7, text: 'THEATRE CENTER', color: 'f2f2ee', w: 9.2 }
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
