// Central Police Station (Hong Kong) / Tai Kwun: The headquarters block of the Central Police Station (Tai Kwun): a cream rendered front to Hollywood Road with tall arched windows below, open colonnaded galleries above and projecting end bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'central_police_station_hong_kong',
  title: 'Central Police Station (Hong Kong) / Tai Kwun',
  anchor: [114.15412182,22.28178677],
  heading: 16.928,
  description: 'The headquarters block of the Central Police Station (Tai Kwun): a cream rendered front to Hollywood Road with tall arched windows below, open colonnaded galleries above and projecting end bays.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[20.62,6.36],[20.66,11.26],[30.45,11.17],[30.02,-12.09],[-29.95,-11.74],[-29.88,12.21],[-19.83,12.03],[-19.86,7.13]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd9d3c6', trim: 'e4dfd3', base: 'bcb6aa', roof: '7a756d', glass: '262b2e', door: '33281f', wall2: '8a7454' },
  mat: { wall: 'stucco', trim: 'plaster_lime', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [4.2,4.6],
      face: {
        style: 'arched',
        bay: 4.1,
        w: 2.7,
        h: 0.78,
        sillAt: 0.1,
        lights: [4,3],
        surround: 'arch',
        rows: { "0": { head: 'flat', surround: 'flat', h: 0.66 } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.2,
      y: 8.8,
      h: 7.6,
      floors: 2,
      face: { style: 'classical', bay: 4.1, w: 2.3, h: 0.76, sillAt: 0.1, surround: 'flat', glass: '4a3c2c' },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.9,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { ring: [[20.6,-10.6],[30.2,-10.6],[30.2,-12.9],[20.6,-12.9]] },
      y: 0.02,
      h: 17.2,
      floors: [4.2,4.6,3.8,3.8],
      face: {
        bay: 3.1,
        w: 1.2,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 2 } }
      },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.9,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { ring: [[-5.2,-10.6],[5.2,-10.6],[5.2,-12.9],[-5.2,-12.9]] },
      y: 0.02,
      h: 17.2,
      floors: [4.2,4.6,3.8,3.8],
      face: {
        bay: 3.1,
        w: 1.2,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 2 } }
      },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.9,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { ring: [[-30,-10.6],[-20.4,-10.6],[-20.4,-12.9],[-30,-12.9]] },
      y: 0.02,
      h: 17.2,
      floors: [4.2,4.6,3.8,3.8],
      face: {
        bay: 3.1,
        w: 1.2,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 2 } }
      },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.9,
      roof: { type: 'flat', parapet: 1.3 }
    }
  ],
  parts: [
    { t: 'column', at: [5.8,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [6.55,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [9.35,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [10.1,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [12.9,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [13.65,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [16.45,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [17.2,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [20,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [20.75,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[12.9,8.5,-12.2,15.400000000000002,0.4,1.4,0],[12.9,15.8,-12.2,15.400000000000002,0.7,1.4,0]]
    },
    { t: 'boxes', slot: 'trim', color: '2c2e30', near: 2, at: [[12.9,12.3,-12.7,15.400000000000002,0.12,0.1,0]] },
    { t: 'column', at: [-19.8,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-19.05,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-16.25,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-15.5,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-12.7,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-11.95,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-9.15,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    { t: 'column', at: [-8.4,-12.55], y: 8.9, h: 6.9, r: 0.24, order: 'doric' },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-12.799999999999999,8.5,-12.2,15.2,0.4,1.4,0],[-12.799999999999999,15.8,-12.2,15.2,0.7,1.4,0]]
    },
    { t: 'boxes', slot: 'trim', color: '2c2e30', near: 2, at: [[-12.799999999999999,12.3,-12.7,15.2,0.12,0.1,0]] },
    {
      t: 'turned',
      slot: 'trim',
      at: [25.4,-12.9],
      n: 12,
      color: 'eeeae0',
      near: 1,
      layers: [[17.3,0.2],[18,1.5],[18.8,0.2]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [-25.2,-12.9],
      n: 12,
      color: 'eeeae0',
      near: 1,
      layers: [[17.3,0.2],[18,1.5],[18.8,0.2]]
    },
    { t: 'door', mass: 3, edge: 2, w: 2.4, h: 3.4 }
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
