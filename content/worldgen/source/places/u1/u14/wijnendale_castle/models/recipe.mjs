// Wijnendale Castle: The moated castle of Wijnendale in West Flanders: an open ring of red-brick wings under steep slate roofs on a round island, a square battlemented gatehouse with a pale stone middle and corner turrets facing the bridge, a tall round tower, a second lower one, and slim round turrets with pointed slate caps. Built on the mapped outline.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wijnendale_castle',
  title: 'Wijnendale Castle',
  anchor: [3.059451,51.078954],
  heading: 337,
  description: 'The moated castle of Wijnendale in West Flanders: an open ring of red-brick wings under steep slate roofs on a round island, a square battlemented gatehouse with a pale stone middle and corner turrets facing the bridge, a tall round tower, a second lower one, and slim round turrets with pointed slate caps. Built on the mapped outline.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '82503f', wall2: 'cfc8b8', trim: 'cfc8b8', roof: '6b727b', base: 'a09a8b', glass: '38424a', door: '40302a' },
  mat: { wall: 'brick', wall2: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-26.2,-36.3],[-23.6,-24.6],[-16.1,-22.6],[-10.8,-16.7],[-8.2,-6.2],[-1.2,6.8],[2.9,-1.9],[3.6,-10.8],[1.1,-21.2],[-7.7,-32.3],[-11,-34.1],[-22.8,-37.5]]
      },
      h: 8.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.5, w: 1.15, h: 0.54, lights: [2,2], surround: 'flat', trim: 'cfc8b8' },
      base: { h: 1.8, out: 0.12 },
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 46, over: 0.25 }
    },
    {
      of: {
        ring: [[-8.2,-6.2],[-18.3,4.6],[-23.9,6.5],[-31.5,7.5],[-33.2,13.8],[-30.4,16.4],[-12.4,15.2],[-6.4,10.8],[-1.2,6.8]]
      },
      h: 8.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.5, w: 1.15, h: 0.54, lights: [2,2], surround: 'flat', trim: 'cfc8b8' },
      base: { h: 1.8, out: 0.12 },
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 46, over: 0.25 }
    },
    {
      of: { ring: [[2.9,-1.9],[-6.4,10.8],[-1.5,14.6],[9.9,4.9]] },
      h: 17.6,
      floors: [5,4.2,4.2,3.6],
      face: { style: 'georgian', bay: 4.4, w: 1.6, h: 0.6, lights: [2,2], surround: 'flat', trim: 'cfc8b8', edge: 1.2 },
      base: { h: 1.6, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: '8a4a3c',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1.4, gap: 0.9, h: 1.1, t: 0.5 } }
    },
    {
      of: { rect: [4.45,10.05,4.6,1.1,-40.4] },
      h: 15.6,
      floors: [6.2,5,4],
      slot: 'wall2',
      face: {
        bay: 9,
        n: 1,
        w: 2.1,
        h: 0.62,
        lights: [3,3],
        surround: 'flat',
        head: 'segment',
        rows: { "0": { style: 'blank' } }
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat' }
    },
    {
      near: 0,
      of: { circle: [9.3,4.9,1.75,8,22.5] },
      y: 13.6,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 1.4, w: 0.3, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.8, t: 0.35 } }
    },
    {
      near: 0,
      of: { circle: [-1.4,14,1.75,8,22.5] },
      y: 13.6,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 1.4, w: 0.3, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.8, t: 0.35 } }
    },
    {
      near: 1,
      of: { circle: [2.7,-1.3,1.75,8,22.5] },
      y: 13.6,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 1.4, w: 0.3, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.8, t: 0.35 } }
    },
    {
      near: 1,
      of: { circle: [-5.8,10.7,1.75,8,22.5] },
      y: 13.6,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 1.4, w: 0.3, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.8, t: 0.35 } }
    },
    {
      of: { circle: [-26.2,-36.3,3.4,12,15] },
      y: 0.02,
      h: 19,
      floors: 5,
      face: { style: 'slits', bay: 5, w: 0.7, h: 0.36, sillAt: 0.35 },
      base: { h: 2.2, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-26.2,-36.3,4.05,12,15] },
      y: 18.6,
      h: 4.2,
      floors: 1,
      color: 'a78a78',
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 1, t: 0.5 } }
    },
    {
      of: { circle: [-32.8,16.2,2.6,10,18] },
      y: 0.02,
      h: 14,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.6, h: 0.36, sillAt: 0.35 },
      base: { h: 1.8, out: 0.25 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-32.8,16.2,3.05,10,18] },
      y: 13.7,
      h: 3.2,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.3 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.9, t: 0.45 } }
    },
    {
      of: { circle: [-9.2,-33.3,1.7,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [0.9,-23,1.7,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [3.4,-9,1.6,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [-10.8,15.3,1.7,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [-24.4,17.6,1.7,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [-25,-25.8,1.6,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: { circle: [-28.2,6,1.6,8,22.5] },
      y: 0.02,
      h: 12.2,
      floors: 4,
      face: { style: 'slits', bay: 3.4, w: 0.45, h: 0.34, sillAt: 0.35 },
      base: { h: 1.8, out: 0.14 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 6.2, over: 0.3, finial: 'spire', finialH: 1.1 }
    },
    {
      of: {
        ring: [[-27,-33.4],[-34.6,-25],[-38.6,-13],[-38,0],[-33.4,9.2],[-31,7.6],[-23.9,6.5],[-18.3,4.6],[-8.2,-6.2],[-10.8,-16.7],[-16.1,-22.6],[-23.6,-24.6]]
      },
      y: -2.4,
      h: 3.2,
      floors: 1,
      slot: 'base',
      color: '96503f',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: '8a9462' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-28.4,-33],[-34.6,-25],[-38.6,-13],[-38,0],[-34.2,11]],
      y: 0.6,
      h: 1.1,
      thick: 0.4,
      color: '96503f'
    },
    {
      t: 'portal',
      mass: 3,
      edge: 0,
      w: 4.2,
      h: 6.2,
      d: 0.7,
      slot: 'wall2',
      doorW: 2.9,
      doorH: 4.6,
      head: 'round',
      doorColor: '3a2c26'
    },
    {
      t: 'wall',
      path: [[7.466000000000001,8.949],[20.856,24.604999999999997]],
      y: -2.2,
      h: 3.2,
      thick: 0.55,
      color: '86483a'
    },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[7.726000000000001,1.02,9.253,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[12.145999999999999,1.02,14.421,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[16.566000000000003,1.02,19.589,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[20.986,1.02,24.756999999999998,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[12.145999999999999,-2.4,14.421,0.9,3.4,0.9]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[16.566000000000003,-2.4,19.589,0.9,3.4,0.9]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[20.986,-2.4,24.756999999999998,0.9,3.4,0.9]] },
    {
      t: 'wall',
      path: [[2.754,12.979000000000001],[16.144,28.634999999999998]],
      y: -2.2,
      h: 3.2,
      thick: 0.55,
      color: '86483a'
    },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[3.014,1.02,13.283000000000001,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[7.433999999999999,1.02,18.451,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[11.854000000000001,1.02,23.619,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, slot: 'trim', color: 'b3ab9b', at: [[16.273999999999997,1.02,28.787,1.1,0.3,1.1]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[7.433999999999999,-2.4,18.451,0.9,3.4,0.9]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[11.854000000000001,-2.4,23.619,0.9,3.4,0.9]] },
    { near: 1, t: 'boxes', deg: 49.5, color: '86483a', at: [[16.273999999999997,-2.4,28.787,0.9,3.4,0.9]] },
    {
      t: 'chimneys',
      at: [[-1,-14,15.6,1.4,0.8,75],[-13.6,-28,15.4,1.4,0.8,40],[-13,6,15.4,1.4,0.8,-40],[-20.4,11.4,15,1.3,0.8,0]],
      color: '86483a'
    },
    { near: 1, t: 'dormers', mass: 0, edge: 2, bay: 4, w: 1.3, h: 1.5, roof: 'gable' },
    { near: 1, t: 'dormers', mass: 0, edge: 3, bay: 4, w: 1.3, h: 1.5, roof: 'gable' },
    { near: 1, t: 'dormers', mass: 1, edge: 0, bay: 4, w: 1.3, h: 1.5, roof: 'gable' },
    { t: 'flag', at: [-26.2,-36.3], y: 22.8, h: 5, color: 'e0b830' },
    { t: 'flag', at: [-32.8,16.2], y: 16.9, h: 4.6, color: 'e0b830' }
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
