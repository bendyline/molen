// Royal Hospital Chelsea: Wren's long red brick ranges round three courts, with a giant white portico, low colonnades and a clock cupola over the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_hospital_chelsea',
  title: 'Royal Hospital Chelsea',
  anchor: [-0.15775835,51.48713115],
  heading: -45.971,
  description: 'Wren\'s long red brick ranges round three courts, with a giant white portico, low colonnades and a clock cupola over the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '964a37', trim: 'e4ddcb', roof: '585c63', base: 'b9b09c', glass: '2f3a44', door: '3c2e24' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-40.6,69,11,0] },
      h: 12.6,
      floors: 2,
      face: {
        style: 'arched',
        bay: 4,
        w: 1.3,
        h: 0.7,
        head: 'round',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-42,11,14.6,94,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [43.6,11.2,18.6,94.6,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-78,-40.5,70,9,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [82,-40.5,70,9,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-79,51,74,13.4,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [82,51,70,12.6,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-115.5,-40,14,9.6,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [118.5,-40,8,10,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-116.5,50,12,16.6,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [115.6,50.4,13,16,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-42,51,15.6,15.4,0] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [43.6,51.2,19.4,15.4,0] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        head: 'flat',
        lights: [3,4],
        surround: 'flat',
        frame: 'ece8dc',
        trim: 'c98a6a'
      },
      base: { h: 0.6 },
      quoins: 'e4ddcb',
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', slot: 'base', at: [0,-0.3,-33], size: [15.6,0.9,4] },
    { t: 'column', at: [-6.4,-31.9], y: 0.6, h: 10.4, r: 0.75, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-2.2,-31.9], y: 0.6, h: 10.4, r: 0.75, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [2.2,-31.9], y: 0.6, h: 10.4, r: 0.75, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [6.4,-31.9], y: 0.6, h: 10.4, r: 0.75, order: 'doric', color: 'ece7da' },
    { t: 'box', slot: 'trim', at: [0,11,-33.2], size: [15.2,1.8,3.8] },
    { t: 'sheet', slot: 'trim', color: 'e4ddcb', faces: [[[-7.8,12.8,-31.3],[7.8,12.8,-31.3],[0,16.6,-31.3]]] },
    { t: 'sheet', slot: 'trim', color: 'd2cab6', faces: [[[-6.2,13.25,-31.25],[6.2,13.25,-31.25],[0,15.95,-31.25]]] },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-8,12.75,-31.1],[0,16.8,-31.1],[0,16.8,-40],[-8,12.75,-40]],
        [[8,12.75,-31.1],[0,16.8,-31.1],[0,16.8,-40],[8,12.75,-40]]
      ]
    },
    { t: 'column', at: [-9.6,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-13,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-16.4,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-19.799999999999997,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-23.2,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-26.6,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-30,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [-33.4,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'box', slot: 'trim', at: [-21.5,4.9,-33.6], size: [25.4,0.9,3] },
    { t: 'column', at: [9.6,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [13,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [16.4,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [19.799999999999997,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [23.2,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [26.6,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [30,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'column', at: [33.4,-32.6], y: 0.3, h: 4.6, r: 0.32, order: 'doric', color: 'ece7da' },
    { t: 'box', slot: 'trim', at: [21.5,4.9,-33.6], size: [25.4,0.9,3] },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '3c2e24',
      faces: [
        [[-1.3,0.6,-34.62],[1.3,0.6,-34.62],[1.3,5.2,-34.62],[0.867,6.169,-34.62],[0.433,6.426,-34.62],[0,6.5,-34.62],[-0.433,6.426,-34.62],[-0.867,6.169,-34.62],[-1.3,5.2,-34.62]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f3a44',
      faces: [
        [[-5.1,6.6,-34.64],[-3.3,6.6,-34.64],[-3.3,9.4,-34.64],[-3.6,10.071,-34.64],[-3.9,10.249,-34.64],[-4.2,10.3,-34.64],[-4.5,10.249,-34.64],[-4.8,10.071,-34.64],[-5.1,9.4,-34.64]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f3a44',
      faces: [
        [[-0.9,6.6,-34.64],[0.9,6.6,-34.64],[0.9,9.4,-34.64],[0.6,10.071,-34.64],[0.3,10.249,-34.64],[0,10.3,-34.64],[-0.3,10.249,-34.64],[-0.6,10.071,-34.64],[-0.9,9.4,-34.64]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f3a44',
      faces: [
        [[3.3,6.6,-34.64],[5.1,6.6,-34.64],[5.1,9.4,-34.64],[4.8,10.071,-34.64],[4.5,10.249,-34.64],[4.2,10.3,-34.64],[3.9,10.249,-34.64],[3.6,10.071,-34.64],[3.3,9.4,-34.64]]
      ]
    },
    { t: 'box', slot: 'trim', at: [0,15.4,-40.6], size: [6,4.2,6] },
    {
      t: 'cupola',
      at: [0,-40.6],
      y: 19.4,
      r: 2.4,
      n: 8,
      drum: 4.4,
      wins: 8,
      columns: 8,
      rise: 2.8,
      shape: 'bell',
      dome: '8f969c',
      lantern: 2,
      lanternR: 0.75,
      finial: 'vane',
      finialH: 2.4
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2b3038',
      faces: [
        [[1.3,17.6,-37.5],[1.126,18.25,-37.5],[0.65,18.726,-37.5],[0,18.9,-37.5],[-0.65,18.726,-37.5],[-1.126,18.25,-37.5],[-1.3,17.6,-37.5],[-1.126,16.95,-37.5],[-0.65,16.474,-37.5],[0,16.3,-37.5],[0.65,16.474,-37.5],[1.126,16.95,-37.5]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '2b3038',
      faces: [
        [[-1.3,17.6,-43.7],[-1.126,18.25,-43.7],[-0.65,18.726,-43.7],[0,18.9,-43.7],[0.65,18.726,-43.7],[1.126,18.25,-43.7],[1.3,17.6,-43.7],[1.126,16.95,-43.7],[0.65,16.474,-43.7],[0,16.3,-43.7],[-0.65,16.474,-43.7],[-1.126,16.95,-43.7]]
      ]
    },
    {
      near: 1,
      t: 'chimneys',
      slot: 'wall',
      pots: 0,
      at: [[-45,-20,20.5,1.2,3],[46,-20,21.6,1.2,3.4],[-45,-8,20.5,1.2,3],[46,-8,21.6,1.2,3.4],[-45,12,20.5,1.2,3],[46,12,21.6,1.2,3.4],[-45,28,20.5,1.2,3],[46,28,21.6,1.2,3.4],[-45,40,20.5,1.2,3],[46,40,21.6,1.2,3.4],[-108,-40.5,18.2,2.8,1.1],[-92,-40.5,18.2,2.8,1.1],[-76,-40.5,18.2,2.8,1.1],[-60,-40.5,18.2,2.8,1.1],[62,-40.5,18.2,2.8,1.1],[78,-40.5,18.2,2.8,1.1],[94,-40.5,18.2,2.8,1.1],[108,-40.5,18.2,2.8,1.1],[-108,51,19.8,2.8,1.1],[-92,51,19.8,2.8,1.1],[-76,51,19.8,2.8,1.1],[-60,51,19.8,2.8,1.1],[62,51,19.8,2.8,1.1],[78,51,19.8,2.8,1.1],[94,51,19.8,2.8,1.1]]
    },
    { near: 2, t: 'dormers', mass: 1, edges: [1,3], bay: 7, w: 1.3, h: 1.5, in: 0.8, roof: 'gable' },
    { near: 2, t: 'dormers', mass: 2, edges: [1,3], bay: 7, w: 1.3, h: 1.5, in: 0.8, roof: 'gable' }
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
