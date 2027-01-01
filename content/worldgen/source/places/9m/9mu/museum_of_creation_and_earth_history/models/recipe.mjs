// Museum of Creation and Earth History: The Museum of Creation and Earth History in Santee, California: a long low white commercial building whose deep fascia, edged in gray, carries the name in dark letters over a shaded front walk with a white railing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_creation_and_earth_history',
  title: 'Museum of Creation and Earth History',
  anchor: [-116.9595723,32.8453],
  heading: 0.3141592653589793,
  description: 'The Museum of Creation and Earth History in Santee, California: a long low white commercial building whose deep fascia, edged in gray, carries the name in dark letters over a shaded front walk with a white railing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd3d6da', trim: '9a9ca0', roof: 'e3e4e2', base: '8f9094', glass: '39424a', door: '4a3528' },
  mat: { wall: 'concrete_panel', roof: 'membrane', trim: 'concrete_panel' },
  masses: [
    {
      of: { rect: [0.6,3.24,55.4,16.6,-25.6] },
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 5.5, w: 3, h: 0.62, sillAt: 0.1, rows: {  } },
      faces: { "1": 'blank', "2": { style: 'modern', bay: 9, w: 2.4, h: 0.6, sillAt: 0 }, "3": 'blank' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.2,4.5,55.4,19.4,-25.6] },
      y: 3.9,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: true, color: 'e6e7e5' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a9ca0',
      at: [[5.41,3.9,13.28,55.6,0.55,0.12,-25.6],[5.41,6.55,13.28,55.6,0.62,0.12,-25.6]]
    },
    { t: 'boxes', slot: 'door', color: '7a4a34', at: [[4.83,3.7,12.08,55,0.18,2.6,-25.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c6c9cc',
      at: [[-19.17,0,24.46,0.6,3.9,0.6,-25.6],[-11.06,0,20.57,0.6,3.9,0.6,-25.6],[-2.94,0,16.69,0.6,3.9,0.6,-25.6],[5.18,0,12.8,0.6,3.9,0.6,-25.6],[13.29,0,8.91,0.6,3.9,0.6,-25.6],[21.41,0,5.02,0.6,3.9,0.6,-25.6],[29.52,0,1.13,0.6,3.9,0.6,-25.6]]
    },
    {
      t: 'sign',
      at: [-7.18,19.41],
      deg: -25.6,
      y: 5.05,
      h: 0.72,
      w: 20,
      text: 'MUSEUM OF CREATION AND EARTH HISTORY',
      color: '23262b'
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '23262b',
      near: 1,
      at: [[-7.19,5.92,19.39,20.4,0.07,0.1,-25.6],[-7.19,4.82,19.39,20.4,0.07,0.1,-25.6]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e6e8ea',
      near: 1,
      lines: [
        [[-19,0.5,24.82],[23.38,0.5,4.52],0.035],
        [[-19,1,24.82],[23.38,1,4.52],0.035],
        [[-19,0,24.82],[-19,1,24.82],0.02],
        [[-18.1,0,24.39],[-18.1,1,24.39],0.02],
        [[-17.2,0,23.96],[-17.2,1,23.96],0.02],
        [[-16.3,0,23.53],[-16.3,1,23.53],0.02],
        [[-15.39,0,23.1],[-15.39,1,23.1],0.02],
        [[-14.49,0,22.66],[-14.49,1,22.66],0.02],
        [[-13.59,0,22.23],[-13.59,1,22.23],0.02],
        [[-12.69,0,21.8],[-12.69,1,21.8],0.02],
        [[-11.79,0,21.37],[-11.79,1,21.37],0.02],
        [[-10.88,0,20.94],[-10.88,1,20.94],0.02],
        [[-9.98,0,20.5],[-9.98,1,20.5],0.02],
        [[-9.08,0,20.07],[-9.08,1,20.07],0.02],
        [[-8.18,0,19.64],[-8.18,1,19.64],0.02],
        [[-7.28,0,19.21],[-7.28,1,19.21],0.02],
        [[-6.38,0,18.77],[-6.38,1,18.77],0.02],
        [[-5.47,0,18.34],[-5.47,1,18.34],0.02],
        [[-4.57,0,17.91],[-4.57,1,17.91],0.02],
        [[-3.67,0,17.48],[-3.67,1,17.48],0.02],
        [[-2.77,0,17.05],[-2.77,1,17.05],0.02],
        [[-1.87,0,16.61],[-1.87,1,16.61],0.02],
        [[-0.96,0,16.18],[-0.96,1,16.18],0.02],
        [[-0.06,0,15.75],[-0.06,1,15.75],0.02],
        [[0.84,0,15.32],[0.84,1,15.32],0.02],
        [[1.74,0,14.89],[1.74,1,14.89],0.02],
        [[2.64,0,14.45],[2.64,1,14.45],0.02],
        [[3.54,0,14.02],[3.54,1,14.02],0.02],
        [[4.45,0,13.59],[4.45,1,13.59],0.02],
        [[5.35,0,13.16],[5.35,1,13.16],0.02],
        [[6.25,0,12.73],[6.25,1,12.73],0.02],
        [[7.15,0,12.29],[7.15,1,12.29],0.02],
        [[8.05,0,11.86],[8.05,1,11.86],0.02],
        [[8.96,0,11.43],[8.96,1,11.43],0.02],
        [[9.86,0,11],[9.86,1,11],0.02],
        [[10.76,0,10.57],[10.76,1,10.57],0.02],
        [[11.66,0,10.13],[11.66,1,10.13],0.02],
        [[12.56,0,9.7],[12.56,1,9.7],0.02],
        [[13.46,0,9.27],[13.46,1,9.27],0.02],
        [[14.37,0,8.84],[14.37,1,8.84],0.02],
        [[15.27,0,8.4],[15.27,1,8.4],0.02],
        [[16.17,0,7.97],[16.17,1,7.97],0.02],
        [[17.07,0,7.54],[17.07,1,7.54],0.02],
        [[17.97,0,7.11],[17.97,1,7.11],0.02],
        [[18.88,0,6.68],[18.88,1,6.68],0.02],
        [[19.78,0,6.24],[19.78,1,6.24],0.02],
        [[20.68,0,5.81],[20.68,1,5.81],0.02],
        [[21.58,0,5.38],[21.58,1,5.38],0.02],
        [[22.48,0,4.95],[22.48,1,4.95],0.02],
        [[23.38,0,4.52],[23.38,1,4.52],0.02]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9bcc0',
      near: 1,
      at: [[-22.6,6.9,10.36,2.6,1.5,1.8,-25.6],[-15.54,6.9,15.85,1.8,1.1,1.8,-25.6],[-14.92,6.9,5.57,1.8,1.1,1.8,-25.6],[-9.19,6.9,10.59,2.6,1.5,1.8,-25.6],[-7.74,6.9,4.35,1.8,1.1,1.8,-25.6],[-1.58,6.9,10.27,1.8,1.1,1.8,-25.6],[-0.57,6.9,3.13,2.6,1.5,1.8,-25.6],[5.2,6.9,5.91,1.8,1.1,1.8,-25.6],[4.02,6.9,-3.5,1.8,1.1,1.8,-25.6],[10.65,6.9,1.08,2.6,1.5,1.8,-25.6],[12.1,6.9,-5.16,1.8,1.1,1.8,-25.6],[18.26,6.9,0.76,1.8,1.1,1.8,-25.6],[19.27,6.9,-6.38,2.6,1.5,1.8,-25.6],[24.14,6.9,-3.16,1.8,1.1,1.8,-25.6]]
    },
    { t: 'boxes', slot: 'trim', color: 'c9ccd0', near: 1, at: [[6.61,6.7,1.91,0.5,0.75,19,-25.6]] }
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
