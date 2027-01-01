// Kentwell Hall: Red brick Tudor manor inside a moat: two gabled wings round an open forecourt, octagonal stair turrets with lead onion caps, tall brick chimneys and broad stone-mullioned windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kentwell_hall',
  title: 'Kentwell Hall',
  anchor: [0.71895918,52.0983922],
  heading: -14.036,
  description: 'Red brick Tudor manor inside a moat: two gabled wings round an open forecourt, octagonal stair turrets with lead onion caps, tall brick chimneys and broad stone-mullioned windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: '9a5440', trim: 'd9d0bc', base: '86604c', roof: '7a5248', roof2: '8a929a', glass: '39424c', door: '4a3222' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[-5.5,-6.4],[-18.9,-6.4],[-18.9,21],[-5.5,21]] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2.3,
        h: 0.55,
        sillAt: 0.24,
        lights: [4,3],
        head: 'flat',
        frame: 'd9d0bc',
        trim: 'd9d0bc',
        surround: 'hood'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd9d0bc',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.2, verge: 'coped', maxGable: 18 }
    },
    {
      of: { ring: [[-18.9,-21.4],[-26.7,-21.4],[-26.7,1.8],[-18.9,1.8]] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2.3,
        h: 0.55,
        sillAt: 0.24,
        lights: [4,3],
        head: 'flat',
        frame: 'd9d0bc',
        trim: 'd9d0bc',
        surround: 'hood'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd9d0bc',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.2, verge: 'coped', maxGable: 18 },
      y: 0
    },
    {
      of: { ring: [[27.4,-11.7],[-4.4,-11.7],[-4.4,-2.7],[27.4,-2.7]] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2.3,
        h: 0.55,
        sillAt: 0.24,
        lights: [4,3],
        head: 'flat',
        frame: 'd9d0bc',
        trim: 'd9d0bc',
        surround: 'hood'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd9d0bc',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.2, verge: 'coped', maxGable: 18 },
      y: 0
    },
    {
      of: { ring: [[27.5,-3],[19.5,-3],[19.5,20.8],[27.5,20.8]] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2.3,
        h: 0.55,
        sillAt: 0.24,
        lights: [4,3],
        head: 'flat',
        frame: 'd9d0bc',
        trim: 'd9d0bc',
        surround: 'hood'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd9d0bc',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.2, verge: 'coped', maxGable: 18 },
      y: 0
    },
    {
      of: { ring: [[8.4,-3.4],[3.9,-3.4],[3.9,0.9],[8.4,0.9]] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2.3,
        h: 0.55,
        sillAt: 0.24,
        lights: [4,3],
        head: 'flat',
        frame: 'd9d0bc',
        trim: 'd9d0bc',
        surround: 'hood'
      },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd9d0bc',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.2, verge: 'coped', maxGable: 18 },
      y: 0
    }
  ],
  parts: [
    { t: 'turned', at: [-6.2,8], n: 8, slot: 'wall', layers: [[0,2],[13.4,1.9]] },
    { t: 'turned', at: [-6.2,8], n: 8, slot: 'trim', layers: [[13.4,2.1],[13.8,2.1]] },
    {
      t: 'turned',
      at: [-6.2,8],
      n: 8,
      slot: 'roof2',
      color: '8a929a',
      layers: [[13.8,1.9],[14.6,2.05],[15.5,1.6],[16.2,0.7],[16.9,0.3],[18,0.06]]
    },
    { t: 'finial', at: [-6.2,8], y: 17.9, h: 1.3, kind: 'vane' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2a2a2e',
      near: 1,
      at: [[-6.2,5.4,9.93,0.6,1.1,0.12],[-6.2,9,9.93,0.6,1.1,0.12],[-6.2,11.6,9.93,0.6,1.1,0.12]]
    },
    { t: 'turned', at: [19.6,8], n: 8, slot: 'wall', layers: [[0,2],[13.4,1.9]] },
    { t: 'turned', at: [19.6,8], n: 8, slot: 'trim', layers: [[13.4,2.1],[13.8,2.1]] },
    {
      t: 'turned',
      at: [19.6,8],
      n: 8,
      slot: 'roof2',
      color: '8a929a',
      layers: [[13.8,1.9],[14.6,2.05],[15.5,1.6],[16.2,0.7],[16.9,0.3],[18,0.06]]
    },
    { t: 'finial', at: [19.6,8], y: 17.9, h: 1.3, kind: 'vane' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2a2a2e',
      near: 1,
      at: [[19.6,5.4,9.93,0.6,1.1,0.12],[19.6,9,9.93,0.6,1.1,0.12],[19.6,11.6,9.93,0.6,1.1,0.12]]
    },
    { t: 'door', mass: 4, edge: 2, w: 1.8, h: 3, head: 'tudor', surround: 'arch' },
    {
      t: 'chimneys',
      at: [[-12,4,17.5,1.6,0.9],[-12,-4,16.5,0.9,1.6],[-23,-12,15.5,1.4,0.9],[-23,-2,15,0.9,1.4],[2,-7.2,16.5,2,0.9],[12,-7.2,16.5,2,0.9],[23.5,3,17,0.9,1.8],[23.5,13,16,1.4,0.9],[27,19,18,1,1.4]],
      pots: 2
    },
    { t: 'dormers', mass: 2, edge: 2, n: 3, w: 2.4, h: 1.7, in: 0.4, roof: 'gable' }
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
