// Archenhold Observatory: Cream two-storey observatory with a columned entrance and the long refractor standing above the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archenhold_observatory',
  title: 'Archenhold Observatory',
  anchor: [13.4763336,52.4858539],
  heading: -90,
  description: 'Cream two-storey observatory with a columned entrance and the long refractor standing above the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.95,20.67],[10.77,8.49],[23.68,8.3],[23.5,-7.88],[10.77,-7.7],[10.59,-21.7],[-21.96,-21.33],[-21.59,9.58],[-24.14,9.58],[-23.96,15.58],[-21.23,15.58],[-21.23,21.03]],
      holes: [[[-14.5,9.4],[-0.5,9.4],[-0.5,-9.88],[-14.5,-9.88],[-14.5,-5.33],[-7.77,-5.51],[-7.77,6.67],[-14.5,6.67]]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd5c9a6', trim: 'e8e0c8', base: '9a9384', roof: '6e7072', glass: '333d46', door: '4a3626' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.62, surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[24,-6],[17,-6],[17,6.4],[24,6.4]] },
      h: 10.6,
      floors: [4.3,4.3,2],
      y: 0.02,
      face: { style: 'georgian', bay: 2.4, w: 1, h: 0.6, surround: 'flat', rows: { "2": 'blank' } },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 3,
      w: 8,
      depth: 2.2,
      h: 4.4,
      cols: 4,
      r: 0.3,
      ped: 0,
      order: 'square',
      rows: 1,
      entab: 0.7,
      color: 'e8e0c8'
    },
    { t: 'door', mass: 1, edge: 3, w: 2.4, h: 3, steps: 3 },
    { t: 'steps', mass: 1, edge: 3, w: 9, out: 4, n: 3 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3a342a',
      near: 1,
      at: [[24.2,10.186,3.286,0.343,0.114,0.12,-90],[24.2,9.957,3.514,0.114,0.229,0.12,-90],[24.2,9.957,3.057,0.114,0.229,0.12,-90],[24.2,9.843,3.286,0.571,0.114,0.12,-90],[24.2,9.5,3.514,0.114,0.343,0.12,-90],[24.2,9.5,3.057,0.114,0.343,0.12,-90],[24.2,10.186,2.657,0.457,0.114,0.12,-90],[24.2,9.957,2.829,0.114,0.229,0.12,-90],[24.2,9.957,2.371,0.114,0.229,0.12,-90],[24.2,9.843,2.657,0.457,0.114,0.12,-90],[24.2,9.5,2.829,0.114,0.343,0.12,-90],[24.2,9.729,2.6,0.114,0.114,0.12,-90],[24.2,9.614,2.486,0.114,0.114,0.12,-90],[24.2,9.5,2.371,0.114,0.114,0.12,-90],[24.2,10.186,1.857,0.457,0.114,0.12,-90],[24.2,9.614,2.143,0.114,0.571,0.12,-90],[24.2,9.5,1.857,0.457,0.114,0.12,-90],[24.2,9.957,1.457,0.114,0.343,0.12,-90],[24.2,9.957,1,0.114,0.343,0.12,-90],[24.2,9.843,1.229,0.571,0.114,0.12,-90],[24.2,9.5,1.457,0.114,0.343,0.12,-90],[24.2,9.5,1,0.114,0.343,0.12,-90],[24.2,10.186,0.543,0.571,0.114,0.12,-90],[24.2,9.957,0.771,0.114,0.229,0.12,-90],[24.2,9.843,0.6,0.457,0.114,0.12,-90],[24.2,9.614,0.771,0.114,0.229,0.12,-90],[24.2,9.5,0.543,0.571,0.114,0.12,-90],[24.2,10.186,0.086,0.114,0.114,0.12,-90],[24.2,9.843,-0.371,0.114,0.457,0.12,-90],[24.2,9.957,0.029,0.229,0.229,0.12,-90],[24.2,9.5,0.086,0.114,0.457,0.12,-90],[24.2,9.843,-0.143,0.114,0.114,0.12,-90],[24.2,9.614,-0.314,0.229,0.229,0.12,-90],[24.2,9.5,-0.371,0.114,0.114,0.12,-90],[24.2,9.957,-0.6,0.114,0.343,0.12,-90],[24.2,9.957,-1.057,0.114,0.343,0.12,-90],[24.2,9.843,-0.829,0.571,0.114,0.12,-90],[24.2,9.5,-0.6,0.114,0.343,0.12,-90],[24.2,9.5,-1.057,0.114,0.343,0.12,-90],[24.2,10.186,-1.514,0.343,0.114,0.12,-90],[24.2,9.614,-1.286,0.114,0.571,0.12,-90],[24.2,9.614,-1.743,0.114,0.571,0.12,-90],[24.2,9.5,-1.514,0.343,0.114,0.12,-90],[24.2,9.614,-1.971,0.114,0.686,0.12,-90],[24.2,9.5,-2.2,0.571,0.114,0.12,-90],[24.2,10.186,-2.829,0.457,0.114,0.12,-90],[24.2,9.614,-2.657,0.114,0.571,0.12,-90],[24.2,9.614,-3.114,0.114,0.571,0.12,-90],[24.2,9.5,-2.829,0.457,0.114,0.12,-90]]
    },
    { t: 'turned', at: [9,-1], slot: 'trim', color: '8a8a86', layers: [[9,4.2],[9.8,4.2],[9.9,1.8],[12,1.4]] },
    { t: 'boxes', slot: 'trim', color: '6c6a66', at: [[9,11.8,-1,2.4,2.2,2.4]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '85898e',
      lines: [[[10.6,10.8,-5.5],[9,14,-1],0.35],[[9,14,-1],[7,17.5,1],0.95],[[7,17.5,1],[2,27,5.5],0.62]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'c8c8c4',
      lines: [[[5.9,19.6,2],[5.5,20.3,2.33],0.78],[[4.3,22.6,3.4],[3.9,23.3,3.75],0.78],[[2.6,25.8,5],[2,27,5.5],0.82]],
      near: 1
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '55544f',
      lines: [[[12,9,2],[9,14,-1],0.2],[[6,9,2],[9,14,-1],0.2],[[9,9,-5],[9,13,-1],0.25]],
      near: 1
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
