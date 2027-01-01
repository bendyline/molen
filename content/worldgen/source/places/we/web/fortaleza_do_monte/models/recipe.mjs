// Fortaleza do Monte: A seventeenth-century Portuguese fort on a hill in Macau. Thick stone walls with a corner bastion at each angle carry a garden terrace lined with cannon, and the long white former weather station on top is now the entrance of the Macau Museum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fortaleza_do_monte',
  title: 'Fortaleza do Monte',
  anchor: [113.5422416,22.1970702],
  heading: 343,
  description: 'A seventeenth-century Portuguese fort on a hill in Macau. Thick stone walls with a corner bastion at each angle carry a garden terrace lined with cannon, and the long white former weather station on top is now the entrance of the Macau Museum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.44,-32.76],[-39.83,-32.2],[-36.91,32.01],[-43.64,32.26],[-46.17,46.23],[-32.22,51.65],[-31.41,42.36],[38.47,49.27],[36.7,58.84],[70.03,63.26],[57.31,36.81],[52.53,38.25],[54.74,42.39],[47.09,44.68],[31.46,-17.63],[36.78,-18.03],[41.46,-16.31],[48.45,-37.29],[24.59,-36.79],[23.62,-33.61],[-25.11,-41.58],[-27.15,-46.25],[-46.23,-50.05]]
    },
    {
      ring: [[24.48,-20.34],[0.35,-23.67],[0.22,-25.15],[-11.71,-26.78],[-12.4,-22.65],[-22.9,-23.26],[-23.16,-5.42],[-18.79,-5.52],[-18.94,2.52],[11.31,1.94],[11.12,-2.16],[24.84,-2.6]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  bury: 9,
  tone: {
    wall: 'b3a489',
    trim: 'c6b99f',
    roof: 'c9c3b4',
    roof2: '84975c',
    base: '94866e',
    glass: '39424a',
    door: '4a3a2c',
    wall2: 'efe7d6',
    metal: '2d3032'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'membrane',
    roof2: 'gravel',
    base: 'stone_granite'
  },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: {
        type: 'flat',
        slot: 'roof2',
        parapet: 1.35,
        thick: 1.5,
        coping: 'b9ab90',
        crenel: { w: 3.4, gap: 1.1, h: 0.75, t: 1.4 }
      }
    },
    {
      of: 'plan:1',
      y: 3.4,
      h: 8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 1.5, h: 0.62, sillAt: 0.12, lights: [2,5] },
      pilasters: { bay: 6.6, w: 0.5, d: 0.12, color: 'e6dcc8' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 1.2, color: 'd6d0c2' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-34,30.5],[36,30.5],[41,37],[-34,35.5]] },
      y: 3.5,
      h: 0.18,
      slot: 'trim',
      color: 'c9bfa8'
    },
    {
      t: 'prism',
      of: { ring: [[-34,-30],[-28,-30],[-28,30.5],[-34,30.5]] },
      y: 3.5,
      h: 0.18,
      slot: 'trim',
      color: 'c9bfa8'
    },
    { t: 'prism', of: { ring: [[30,-28],[35,-14],[42,30.5],[36,30.5]] }, y: 3.5, h: 0.18, slot: 'trim', color: 'c9bfa8' },
    {
      t: 'prism',
      of: { ring: [[13,4],[13,11],[-14,12.4],[-18.5,11.4],[-21,8.6],[-20,5.4],[-17,4]] },
      y: 3.5,
      h: 1,
      slot: 'base',
      color: '34363a'
    },
    {
      t: 'prism',
      of: { ring: [[12.2,4.6],[12.2,10.2],[-13.8,11.6],[-17.8,10.7],[-20,8.4],[-19.2,5.9],[-16.8,4.6]] },
      y: 4.4,
      h: 0.16,
      slot: 'glass',
      color: '3d5054'
    },
    { t: 'door', mass: 1, edge: 8, x: 15, w: 2.2, h: 4.2, head: 'round', hood: 'pediment' },
    { t: 'relief', mass: 1, edge: 8, x: 15, y: 8.35, w: 14, h: 0.55, d: 0.12, color: '8c8474' },
    { t: 'rods', color: '2d3032', lines: [[[-20,4.5,42],[-20,5.2,45.3],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[-6,4.5,43.4],[-6,5.2,46.699999999999996],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[8,4.5,44.7],[8,5.2,48],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[22,4.5,46.1],[22,5.2,49.4],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[42.6,4.5,40.24],[45.9,5.2,39.91],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[39.6,4.5,22.48],[42.9,5.2,21.82],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[35.2,4.5,5.48],[38.5,5.2,4.82],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[-36.2,4.5,-14],[-39.5,5.2,-14],0.24]] },
    { t: 'rods', color: '2d3032', lines: [[[-35.6,4.5,4],[-38.9,5.2,4],0.24]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
