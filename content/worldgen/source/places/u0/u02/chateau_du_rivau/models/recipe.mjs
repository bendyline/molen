// Château du Rivau: The Château du Rivau in Touraine, a castle of pale tufa: a tall square keep with machicolations, a steep slate pavilion roof and a corner turret, gabled ranges with stone dormers round a court, and round towers with slate cones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_du_rivau',
  title: 'Château du Rivau',
  anchor: [0.32316639,47.10382026],
  heading: 70.34617594,
  description: 'The Château du Rivau in Touraine, a castle of pale tufa: a tall square keep with machicolations, a steep slate pavilion roof and a corner turret, gabled ranges with stone dormers round a court, and round towers with slate cones.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e3ddce', trim: 'eee8da', roof: '525c68', base: 'cfc8b6', glass: '39434c', door: '5a4632' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-11.4,33,9.4,0] },
      h: 9.6,
      floors: [4.6,4.8],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.15,
        h: 0.52,
        sillAt: 0.24,
        surround: 'lintel',
        lights: [2,2],
        head: 'flat',
        trim: 'eee8da'
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [15,4.6,8.6,17,0] },
      h: 10.4,
      floors: [4.8,5],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.15,
        h: 0.52,
        sillAt: 0.24,
        surround: 'lintel',
        lights: [2,2],
        head: 'flat',
        trim: 'eee8da'
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 55, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-15,-1,10,10,0] },
      h: 20.6,
      floors: [5.4,5,5,3.2,2],
      y: 0.02,
      face: 'blank',
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 2.3,
      dentils: true,
      roof: { type: 'hip', pitch: 63, over: 0.55 }
    },
    {
      of: { circle: [-16.4,-16,3.15,14,0] },
      h: 12.4,
      floors: [4.4,4.2,3],
      y: 0.03,
      face: { style: 'slits', bay: 3.2, w: 0.55, h: 0.42 },
      base: { h: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.4, over: 0.35, color: '525c68', finial: 'spire', finialH: 1.6 }
    },
    {
      of: { circle: [17.4,-16.2,2.8,14,0] },
      h: 12.2,
      floors: [4.4,4.2,3],
      y: 0.03,
      face: { style: 'slits', bay: 3.2, w: 0.55, h: 0.42 },
      base: { h: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.8, over: 0.35, color: '525c68', finial: 'spire', finialH: 1.6 }
    },
    {
      of: { circle: [16.6,16.4,3.05,14,0] },
      h: 12.8,
      floors: [4.4,4.2,3],
      y: 0.03,
      face: { style: 'slits', bay: 3.2, w: 0.55, h: 0.42 },
      base: { h: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.4, over: 0.35, color: '525c68', finial: 'spire', finialH: 1.6 }
    },
    {
      of: { circle: [9.3,-6.2,2.1,8,22.5] },
      h: 14,
      floors: [4.6,4.6,4.6],
      y: 0.03,
      face: { style: 'slits', bay: 3, w: 0.5, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5, over: 0.3, color: '525c68', finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-19.9,-5.9],
      n: 14,
      slot: 'wall',
      layers: [[13.6,0.25],[15.4,1.45],[23.4,1.45],[23.6,1.7],[23.9,1.7]]
    },
    { t: 'turned', at: [-19.9,-5.9], n: 14, slot: 'roof', color: '525c68', layers: [[23.9,1.85],[28.8,0.06]] },
    { t: 'rods', near: 1, color: '4c5054', lines: [[[-19.9,28.7,-5.9],[-19.9,30,-5.9],0.05]] },
    {
      near: 1,
      t: 'window',
      at: [-21.36,-5.9],
      deg: 90,
      y: 20.4,
      w: 0.4,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-19.9,-7.36],
      deg: 180,
      y: 20.4,
      w: 0.4,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    { t: 'rods', near: 1, color: 'b59a4a', lines: [[[-15,30.4,-1],[-15,32.2,-1],0.07]] },
    {
      near: 1,
      t: 'window',
      at: [-20.02,-1.6],
      deg: 90,
      y: 7.6,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,-0.2],
      deg: 90,
      y: 13,
      w: 0.6,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,1.9],
      deg: 90,
      y: 3.6,
      w: 0.45,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-16.6,4.02],
      deg: 0,
      y: 8.4,
      w: 0.9,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-13.2,4.02],
      deg: 0,
      y: 13.2,
      w: 0.7,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-15.4,4.02],
      deg: 0,
      y: 3.4,
      w: 0.45,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-12.4,4.02],
      deg: 0,
      y: 6,
      w: 0.45,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,-3.6],
      deg: 90,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,-1.5],
      deg: 90,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,0.6],
      deg: 90,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-20.02,2.6],
      deg: 90,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-18.2,4.02],
      deg: 0,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-16,4.02],
      deg: 0,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-13.8,4.02],
      deg: 0,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    {
      near: 1,
      t: 'window',
      at: [-11.8,4.02],
      deg: 0,
      y: 17.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,2],
      trim: 'eee8da'
    },
    { t: 'door', at: [-20.04,0], deg: 90, w: 2.4, h: 3.7, head: 'pointed', surround: 'arch', color: '4a3a28' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '2f2b26',
      at: [[-20.04,4.1,-0.75,0.06,3,0.24],[-20.04,4.1,0.75,0.06,3,0.24]]
    },
    { t: 'wall', path: [[-18.4,-13.2],[-19,-6.2]], h: 5.6, thick: 0.8, crenel: false },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-18.7,5.6,-9.7,1.05,0.2,7.2,-5]] },
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 8.6, h: 6.4, thick: 0.4, finial: 'spire', holes: [] },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 11.2,
      w: 1.2,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      trim: 'eee8da'
    },
    { t: 'front', mass: 1, edge: 3, x: 5.6, shape: 'triangle', w: 5.4, h: 6.6, thick: 0.45, finial: 'spire' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5.6,
      y: 11.4,
      w: 1.5,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      trim: 'eee8da'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5.6,
      y: 13.9,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'front', mass: 0, edge: 2, x: 24.1, shape: 'triangle', w: 2.6, h: 3.6, thick: 0.35, finial: 'ball' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 24.1,
      y: 8.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'front', mass: 0, edge: 2, x: 17.1, shape: 'triangle', w: 2.6, h: 3.6, thick: 0.35, finial: 'ball' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 17.1,
      y: 8.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'front', mass: 0, edge: 2, x: 10.1, shape: 'triangle', w: 2.6, h: 3.6, thick: 0.35, finial: 'ball' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 10.1,
      y: 8.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'front', mass: 0, edge: 0, x: 11.1, shape: 'triangle', w: 2.6, h: 3.6, thick: 0.35, finial: 'ball' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11.1,
      y: 8.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'front', mass: 0, edge: 0, x: 19.1, shape: 'triangle', w: 2.6, h: 3.6, thick: 0.35, finial: 'ball' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 19.1,
      y: 8.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      trim: 'eee8da'
    },
    { near: 1, t: 'dormers', mass: 1, edges: [1], n: 2, w: 1.5, h: 2.1, roof: 'gable' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-7.6,-11.4,18.6,1.5,1],[4.2,-11.4,18.8,1.5,1],[15,-0.6,19.4,1,1.5],[15,9,19.2,1,1.4],[-12.4,-3.6,28.2,1.1,0.9]],
      color: 'ddd6c4'
    },
    { t: 'door', at: [8,-4.55], deg: 32, w: 1.3, h: 2.7, head: 'round', surround: 'arch', color: '3d2f20' },
    {
      t: 'rods',
      near: 2,
      slot: 'trim',
      color: 'eee8da',
      lines: [
        [[6.91,2.6,-5.07],[7.5,3.7,-4.7],0.1],
        [[7.5,3.7,-4.7],[7.93,4.9,-4.43],0.09],
        [[8.94,2.6,-3.8],[8.35,3.7,-4.17],0.1],
        [[8.35,3.7,-4.17],[7.93,4.9,-4.43],0.09],
        [[7.93,4.9,-4.43],[7.93,5.6,-4.43],0.07],
        [[6.87,0,-5.09],[6.87,3.4,-5.09],0.1],
        [[8.99,0,-3.77],[8.99,3.4,-3.77],0.1],
        [[7.69,5.3,-4.58],[8.16,5.3,-4.28],0.07]
      ]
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
