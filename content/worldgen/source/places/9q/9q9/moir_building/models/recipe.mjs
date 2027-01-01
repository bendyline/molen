// Moir Building: The 1893 Moir Building in San Jose: red painted brick over dark shopfronts and rough tan stone piers, ivory wooden bay windows on the long front and a round ivory corner turret with a bracketed cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moir_building',
  title: 'Moir Building',
  anchor: [-121.89339485,37.33952433],
  heading: 237.995,
  description: 'The 1893 Moir Building in San Jose: red painted brick over dark shopfronts and rough tan stone piers, ivory wooden bay windows on the long front and a round ivory corner turret with a bracketed cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '95493c', trim: 'ded8c6', roof: '5c5a56', base: 'ab9a78', glass: '303941', door: '232528' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-16.9,-14.3],[-16.8,-8.7],[-15.1,-8.7],[-15.3,0.1],[-17,0.1],[-17.3,12.3],[13,13],[14.1,14],[15.4,14.2],[16.5,13.8],[17.3,12.1],[17.2,10.9],[15.8,9.5],[16.3,-13.7]]
      },
      h: 13.2,
      floors: [4.4,4.4,4.4],
      face: {
        style: 'arched',
        bay: 1.9,
        w: 0.95,
        h: 0.66,
        head: 'segment',
        surround: 'hood',
        trim: 'ded8c6',
        frame: '34332f',
        lights: [1,2],
        rows: { "0": { style: 'shop', bay: 3, w: 2.5, h: 0.76, frame: '2a2d30', glass: '2a3036' } }
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": 'blank',
        "4": {
          style: 'arched',
          bay: 3,
          w: 0.95,
          h: 0.66,
          head: 'segment',
          surround: 'hood',
          trim: 'ded8c6',
          frame: '34332f',
          lights: [1,2]
        },
        "13": {
          style: 'arched',
          bay: 3,
          w: 0.95,
          h: 0.66,
          head: 'segment',
          surround: 'none',
          trim: 'ded8c6',
          frame: '34332f',
          lights: [1,2]
        }
      },
      base: false,
      courses: [],
      cornice: 'corbel',
      corniceColor: 'ded8c6',
      dentils: true,
      roof: { type: 'flat', parapet: 1, coping: '7d3c32' }
    },
    {
      of: { circle: [14.9,12.1,3.05,8,22.5] },
      y: 4.4,
      h: 9.6,
      floors: 2,
      slot: 'trim',
      face: { bay: 2.3, w: 1.15, h: 0.68, edge: 0.1, n: 1, surround: 'flat', trim: 'cfc8b5', frame: '34332f', lights: [1,2] },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.9,12.1,2.55,16,0] },
      y: 14,
      h: 1.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'saucer', rise: 0.45 }
    },
    {
      of: { circle: [14.9,12.1,3.25,16,0] },
      y: 4.15,
      h: 0.45,
      slot: 'trim',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 5,
      u: 0.17,
      w: 3.6,
      depth: 0.9,
      y: 4.5,
      h: 7.7,
      floors: 2,
      shape: 'cant',
      color: 'ded8c6',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 5,
      u: 0.39,
      w: 3.6,
      depth: 0.9,
      y: 4.5,
      h: 7.7,
      floors: 2,
      shape: 'cant',
      color: 'ded8c6',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 5,
      u: 0.61,
      w: 3.6,
      depth: 0.9,
      y: 4.5,
      h: 7.7,
      floors: 2,
      shape: 'cant',
      color: 'ded8c6',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 5,
      u: 0.83,
      w: 3.6,
      depth: 0.9,
      y: 4.5,
      h: 7.7,
      floors: 2,
      shape: 'cant',
      color: 'ded8c6',
      roof: 'flat'
    },
    { t: 'box', at: [-16.7,0,12.43], size: [0.9,4.4,0.55], color: 'ab9a78' },
    { t: 'box', at: [-8.82,0,12.62], size: [0.9,4.4,0.55], color: 'ab9a78' },
    { t: 'box', at: [-2.15,0,12.77], size: [0.9,4.4,0.55], color: 'ab9a78' },
    { t: 'box', at: [4.51,0,12.92], size: [0.9,4.4,0.55], color: 'ab9a78' },
    { t: 'box', at: [10.88,0,13.07], size: [0.9,4.4,0.55], color: 'ab9a78' },
    { t: 'box', at: [15.6,0,12.7], size: [1,4.3,1], color: 'ab9a78' },
    {
      t: 'bay',
      mass: 0,
      edge: 12,
      u: 0.32,
      w: 3,
      depth: 0.7,
      y: 4.5,
      h: 7.7,
      floors: 2,
      shape: 'box',
      color: 'ded8c6',
      roof: 'flat'
    },
    { t: 'door', mass: 0, edge: 5, u: 0.72, w: 1.7, h: 3.4, head: 'round', surround: 'arch' }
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
