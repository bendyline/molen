// Globe Works: Globe Works, a Georgian cutlery works in Sheffield: dark gritstone ranges round a yard, a long front with pedimented pavilions in the middle and at the end, chimneys, iron railings and the name painted on the wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'globe_works',
  title: 'Globe Works',
  anchor: [-1.477903,53.38998473],
  heading: 51.072,
  description: 'Globe Works, a Georgian cutlery works in Sheffield: dark gritstone ranges round a yard, a long front with pedimented pavilions in the middle and at the end, chimneys, iron railings and the name painted on the wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7c705c', trim: 'a99e88', base: '5e564a', roof: '4e5056', glass: '2e3638', door: '2c2a26' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-13.1,15.5],[20.8,15.5],[20.8,5.8],[-13.1,5.8]] },
      h: 10.2,
      floors: [1.4,3,3.2,2.6],
      face: {
        bay: 3,
        w: 1.15,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        trim: 'b4a992',
        rows: { "0": { w: 1, h: 0.5 }, "1": { head: 'round', surround: 'arch' } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, dir: 0 }
    },
    {
      of: { ring: [[-21.3,15.55],[-13.1,15.55],[-13.1,-9.6],[-21.3,-9.6]] },
      y: 0.02,
      h: 10.22,
      floors: [1.4,3,3.2,2.6],
      face: { bay: 3, w: 1.15, h: 0.66, surround: 'flat', trim: 'b4a992' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 90 }
    },
    {
      of: { ring: [[15.4,5.8],[20.85,5.8],[20.85,-9],[15.4,-9]] },
      y: 0.02,
      h: 9.2,
      floors: 3,
      face: { style: 'mill', bay: 2.6 },
      roof: { type: 'gable', pitch: 28, dir: 90 }
    },
    {
      of: { ring: [[3.8,-9],[20.9,-9],[20.9,-15.6],[3.8,-15.6]] },
      y: 0.02,
      h: 9,
      floors: 3,
      face: { style: 'mill', bay: 2.6 },
      roof: { type: 'gable', pitch: 28, dir: 0 }
    },
    {
      of: { ring: [[-16.8,-8.6],[-0.7,-8.6],[-0.7,-14.9],[-16.8,-14.9]] },
      y: 0.02,
      h: 8.6,
      floors: 3,
      face: { style: 'mill', bay: 2.6 },
      roof: { type: 'gable', pitch: 28, dir: 0 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, x: 16.5, shape: 'triangle', w: 9, h: 2.8, thick: 0.7 },
    { t: 'relief', mass: 0, edge: 0, x: 16.5, w: 9, y: 0, h: 10.2, d: 0.02, color: '7c705c' },
    { t: 'window', mass: 0, edge: 0, x: 13.7, y: 2.4, w: 1.2, h: 2, head: 'round', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 13.7, y: 5.5, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 13.7, y: 8.2, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 16.5, y: 2.4, w: 1.2, h: 2, head: 'round', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 16.5, y: 5.5, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 16.5, y: 8.2, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 19.3, y: 2.4, w: 1.2, h: 2, head: 'round', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 19.3, y: 5.5, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 19.3, y: 8.2, w: 1.2, h: 2, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 8.2, h: 2.8, thick: 0.7 },
    { t: 'boxes', slot: 'trim', color: 'b4a992', at: [[21,4.4,9,0.14,1.1,5.4,0]] },
    { t: 'wall', path: [[-21.3,17.4],[22.7,17.4],[22.7,-4]], thick: 0.5, h: 1, color: '6c604e' },
    {
      t: 'rods',
      color: '22201e',
      near: 1,
      lines: [
        [[-21,1,17.4],[-21,2.4,17.4],0.05],
        [[-19.9,1,17.4],[-19.9,2.4,17.4],0.05],
        [[-18.8,1,17.4],[-18.8,2.4,17.4],0.05],
        [[-17.7,1,17.4],[-17.7,2.4,17.4],0.05],
        [[-16.6,1,17.4],[-16.6,2.4,17.4],0.05],
        [[-15.5,1,17.4],[-15.5,2.4,17.4],0.05],
        [[-14.4,1,17.4],[-14.4,2.4,17.4],0.05],
        [[-13.3,1,17.4],[-13.3,2.4,17.4],0.05],
        [[-12.2,1,17.4],[-12.2,2.4,17.4],0.05],
        [[-11.1,1,17.4],[-11.1,2.4,17.4],0.05],
        [[-10,1,17.4],[-10,2.4,17.4],0.05],
        [[-8.9,1,17.4],[-8.9,2.4,17.4],0.05],
        [[-7.8,1,17.4],[-7.8,2.4,17.4],0.05],
        [[-6.7,1,17.4],[-6.7,2.4,17.4],0.05],
        [[-5.6,1,17.4],[-5.6,2.4,17.4],0.05],
        [[-4.5,1,17.4],[-4.5,2.4,17.4],0.05],
        [[-3.4,1,17.4],[-3.4,2.4,17.4],0.05],
        [[-2.3,1,17.4],[-2.3,2.4,17.4],0.05],
        [[-1.2,1,17.4],[-1.2,2.4,17.4],0.05],
        [[-0.1,1,17.4],[-0.1,2.4,17.4],0.05],
        [[1,1,17.4],[1,2.4,17.4],0.05],
        [[2.1,1,17.4],[2.1,2.4,17.4],0.05],
        [[3.2,1,17.4],[3.2,2.4,17.4],0.05],
        [[4.3,1,17.4],[4.3,2.4,17.4],0.05],
        [[5.4,1,17.4],[5.4,2.4,17.4],0.05],
        [[6.5,1,17.4],[6.5,2.4,17.4],0.05],
        [[7.6,1,17.4],[7.6,2.4,17.4],0.05],
        [[8.7,1,17.4],[8.7,2.4,17.4],0.05],
        [[9.8,1,17.4],[9.8,2.4,17.4],0.05],
        [[10.9,1,17.4],[10.9,2.4,17.4],0.05],
        [[12,1,17.4],[12,2.4,17.4],0.05],
        [[13.1,1,17.4],[13.1,2.4,17.4],0.05],
        [[14.2,1,17.4],[14.2,2.4,17.4],0.05],
        [[15.3,1,17.4],[15.3,2.4,17.4],0.05],
        [[16.4,1,17.4],[16.4,2.4,17.4],0.05],
        [[17.5,1,17.4],[17.5,2.4,17.4],0.05],
        [[18.6,1,17.4],[18.6,2.4,17.4],0.05],
        [[19.7,1,17.4],[19.7,2.4,17.4],0.05],
        [[20.8,1,17.4],[20.8,2.4,17.4],0.05],
        [[21.9,1,17.4],[21.9,2.4,17.4],0.05],
        [[-21.3,2.2,17.4],[22.7,2.2,17.4],0.05],
        [[22.7,1,-4],[22.7,2.4,-4],0.05],
        [[22.7,1,-2.9],[22.7,2.4,-2.9],0.05],
        [[22.7,1,-1.8],[22.7,2.4,-1.8],0.05],
        [[22.7,1,-0.7],[22.7,2.4,-0.7],0.05],
        [[22.7,1,0.4],[22.7,2.4,0.4],0.05],
        [[22.7,1,1.5],[22.7,2.4,1.5],0.05],
        [[22.7,1,2.6],[22.7,2.4,2.6],0.05],
        [[22.7,1,3.7],[22.7,2.4,3.7],0.05],
        [[22.7,1,4.8],[22.7,2.4,4.8],0.05],
        [[22.7,1,5.9],[22.7,2.4,5.9],0.05],
        [[22.7,1,7],[22.7,2.4,7],0.05],
        [[22.7,1,8.1],[22.7,2.4,8.1],0.05],
        [[22.7,1,9.2],[22.7,2.4,9.2],0.05],
        [[22.7,1,10.3],[22.7,2.4,10.3],0.05],
        [[22.7,1,11.4],[22.7,2.4,11.4],0.05],
        [[22.7,1,12.5],[22.7,2.4,12.5],0.05],
        [[22.7,1,13.6],[22.7,2.4,13.6],0.05],
        [[22.7,1,14.7],[22.7,2.4,14.7],0.05],
        [[22.7,1,15.8],[22.7,2.4,15.8],0.05],
        [[22.7,2.2,-4],[22.7,2.2,17.4],0.05]
      ]
    },
    {
      t: 'chimneys',
      at: [[-17,10,16.6,1.6,1],[-8,10,15,1.6,1],[12,10,15,1.6,1],[-17,-6,16,1.4,1],[18,-4,14.5,1.4,1]],
      color: '6c604e',
      pots: true
    },
    { t: 'sign', at: [21.12,9], deg: -90, y: 4.66, h: 0.58, text: 'GLOBE WORKS', color: '2b2a26', w: 5, weight: 0.18 }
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
