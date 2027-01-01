// Nottingham Council House: Nottingham Council House on Old Market Square: pale stone front with a round-arched ground floor, an eight-column portico with a sculpted pediment, and a tall colonnaded drum carrying a grey dome and lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nottingham_council_house',
  title: 'Nottingham Council House',
  anchor: [-1.148572,52.95342197],
  heading: -3.013,
  description: 'Nottingham Council House on Old Market Square: pale stone front with a round-arched ground floor, an eight-column portico with a sculpted pediment, and a tall colonnaded drum carrying a grey dome and lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.75,-20.43],[10.77,-20.79],[-8.68,-20.92],[-8.72,-20.2],[-42.24,-19.99],[-42.99,18.35],[-18.17,18.93],[-9.36,19.39],[-9.4,20.11],[10.02,20.78],[10.06,20.06],[42.42,21.04],[42.48,6.27],[37.46,6.01],[37.59,-20.46]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'ddd3bc', trim: 'ebe3d0', roof: '8d9093', base: 'bdb29c', glass: '333b44', door: '3b2f26', wall2: 'cfc4ac' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [7,8,4],
      face: {
        bay: 4.2,
        w: 1.7,
        h: 0.7,
        surround: 'flat',
        lights: [2,4],
        rows: { "0": { style: 'arched', bay: 4.2, w: 2.7, h: 0.82, surround: 'arch', lights: [2,3] }, "2": { h: 0.55, w: 1.4 } }
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 4.2, w: 0.85, d: 0.3, y: 7.2, under: 4.2 },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { ring: [[-43.6,-20.2],[-36,-20.2],[-36,-11.5],[-43.6,-11.5]] },
      h: 21,
      floors: [7,8,6],
      y: 0.02,
      face: {
        bay: 4.2,
        w: 1.7,
        h: 0.7,
        surround: 'flat',
        lights: [2,4],
        n: 1,
        rows: { "0": { style: 'arched', n: 1, w: 3, h: 0.82 } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-43.6,9.9],[-36,9.9],[-36,18.6],[-43.6,18.6]] },
      h: 21,
      floors: [7,8,6],
      y: 0.02,
      face: {
        bay: 4.2,
        w: 1.7,
        h: 0.7,
        surround: 'flat',
        lights: [2,4],
        n: 1,
        rows: { "0": { style: 'arched', n: 1, w: 3, h: 0.82 } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [1,0,19,19,0] },
      y: 19,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-43.9,6.7,-0.8], size: [3,0.7,22], slot: 'trim', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,-10.5], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,-7.728571428571429], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,-4.957142857142857], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,-2.185714285714287], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,0.5857142857142854], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,3.3571428571428577], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,6.128571428571426], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'column', at: [-44.6,8.899999999999999], y: 7.4, h: 10.6, r: 0.62, order: 'ionic', color: 'ebe3d0' },
    { t: 'box', at: [-43.9,18,-0.8], size: [3,1.6,22], slot: 'trim', color: 'e6ddc8' },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      x: 19.2,
      w: 22,
      y: 19.6,
      h: 4.8,
      shape: 'triangle',
      thick: 2.6,
      out: 2.4,
      color: 'ebe3d0'
    },
    { t: 'clock', mass: 3, edge: 0, y: 8, r: 1.4 },
    {
      t: 'dome',
      at: [1,0],
      y: 30.4,
      r: 8.2,
      n: 'round',
      drum: 12,
      columns: 16,
      wins: 12,
      rise: 10.5,
      ribs: 16,
      ribColor: '7c8084',
      dome: '969a9e',
      color: 'ddd3bc',
      lantern: 5.4,
      lanternR: 1.9,
      finial: 'spire',
      finialH: 2.6
    },
    { t: 'flag', at: [-42,-0.8], y: 19, h: 9 }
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
