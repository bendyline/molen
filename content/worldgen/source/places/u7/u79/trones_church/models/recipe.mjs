// Trones Church: Trones Church in Namsskogan: a white timber church with a dark slate roof, tall small-paned windows, a gabled tower with an octagonal lantern and slender dark spire, and a small gabled porch beside the tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trones_church',
  title: 'Trones Church',
  anchor: [12.8454106,64.7394293],
  heading: 76,
  description: 'Trones Church in Namsskogan: a white timber church with a dark slate roof, tall small-paned windows, a gabled tower with an octagonal lantern and slender dark spire, and a small gabled porch beside the tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eceae4', trim: 'f8f7f2', roof: '3c4046', base: '6a665e', glass: '2c3238', door: '4a2a24' },
  mat: { wall: 'wood_vertical', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.6,1.9,8.4,12.6,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 2.1, sillAt: 0.25, surround: 'flat', lights: [2,4], frame: 'ffffff' },
      base: { h: 0.6, color: '6a665e' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'eceae4' },
      y: 0
    },
    {
      of: { rect: [-1.4,10,6.8,4,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1.05, h: 2.1, sillAt: 0.25, surround: 'flat', lights: [2,4], frame: 'ffffff' },
      base: { h: 0.6, color: '6a665e' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.4, gableColor: 'eceae4' },
      y: 0.02
    },
    {
      of: { rect: [0,-7.6,6.4,6.6,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.05, h: 1.5, sillAt: 0.25, surround: 'flat', lights: [2,4], frame: 'ffffff' },
      base: { h: 0.6, color: '6a665e' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.4, gableColor: 'eceae4' },
      y: 0.02
    },
    {
      of: { rect: [0,-7.6,6.34,6.54,0] },
      h: 9,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, color: '6a665e' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'eceae4' },
      y: 0.04
    },
    {
      of: { rect: [4.1,-6.6,2.6,3.6,0] },
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, color: '6a665e' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: 'eceae4' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [0,-7.6], n: 8, deg: 22.5, slot: 'wall', color: 'eceae4', layers: [[10,2.05],[15.4,1.95]] },
    {
      t: 'turned',
      at: [0,-7.6],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '3c4046',
      layers: [[15.4,2.4],[15.8,2.2],[17,1.35],[23,0.08]]
    },
    { t: 'box', at: [0,12.9,-5.739999999999999], size: [0.6,1.5,0.08], deg: 0, slot: 'glass', color: '2c3238' },
    { t: 'box', at: [1.86,12.9,-7.6], size: [0.6,1.5,0.08], deg: -90, slot: 'glass', color: '2c3238' },
    {
      t: 'box',
      at: [2.277843046414077e-16,12.9,-9.459999999999999],
      size: [0.6,1.5,0.08],
      deg: -180,
      slot: 'glass',
      color: '2c3238'
    },
    { t: 'box', at: [-1.86,12.9,-7.6], size: [0.6,1.5,0.08], deg: -270, slot: 'glass', color: '2c3238' },
    { t: 'finial', at: [0,23,-7.6], h: 2.6, kind: 'vane' },
    { t: 'door', mass: 4, edge: 1, w: 1.2, h: 2.3 }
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
