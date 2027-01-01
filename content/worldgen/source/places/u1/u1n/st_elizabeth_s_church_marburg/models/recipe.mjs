// St. Elizabeth's Church, Marburg: St Elizabeth s Church in Marburg: an early Gothic hall church of sandstone with slate roofs, three polygonal apses and two west towers with slender spires.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_elizabeth_s_church_marburg',
  title: 'St. Elizabeth\'s Church, Marburg',
  anchor: [8.7699637,50.8148922],
  heading: 76,
  description: 'St Elizabeth s Church in Marburg: an early Gothic hall church of sandstone with slate roofs, three polygonal apses and two west towers with slender spires.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25,
    z: -40.3,
    step: 6,
    nx: 10,
    h: [-1.9,-1.8,-1.8,-1.7,-1.6,-1.4,-1.4,-1.3,-1.2,-1.2,-1.8,-1.7,-1.7,-1.6,-1.5,-1.3,-1.3,-1.2,-1.1,-1,-1.5,-1.5,-1.5,-1.4,-1.3,-1.3,-1.2,-1.1,-1,-0.9,-1.3,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,-1,-0.9,-0.8,-0.9,-0.9,-1,-1,-1,-0.9,-0.9,-0.8,-0.7,-0.6,-0.5,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,-0.6,-0.5,-0.5,0,-0.1,-0.2,-0.3,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,0.6,0.5,0.4,0.3,0.2,0.1,0.1,0.1,0.1,0.1,1.3,1.1,1,0.9,0.7,0.6,0.6,0.6,0.5,0.5,2,1.8,1.6,1.5,1.3,1.2,1.1,1,0.9,0.8,2.8,2.5,2.3,2.1,1.9,1.8,1.7,1.5,1.4,1.3,3.5,3.2,3,2.7,2.5,2.3,2.2,2.1,1.9,1.8,4.3,4,3.7,3.4,3.1,2.9,2.7,2.5,2.4,2.3,5,4.6,4.3,4,3.7,3.4,3.2,3,2.8,2.7]
  }
};

const design = {
  tone: { wall: 'b0917a', trim: 'c3a58c', roof: '50555e', base: '93786a', glass: '2f3540', door: '3f2d24' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-1,5.5,20,31,0] },
      h: 22,
      floors: 2,
      face: { style: 'lancet', bay: 5, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-1,-17,25,14,0] },
      y: 0.01,
      h: 21.9,
      floors: 2,
      face: { style: 'lancet', bay: 5, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-1,-26,14,8,0] },
      y: 0.01,
      h: 21.9,
      floors: 2,
      face: { style: 'lancet', bay: 5, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.3 }
    },
    {
      of: { apse: [-13.5,-17,7.2,180,6,1] },
      y: 0.02,
      h: 21.8,
      floors: 2,
      face: { style: 'lancet', bay: 3.6, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 13, finial: 'ball' }
    },
    {
      of: { apse: [11.5,-17,7.2,0,6,1] },
      y: 0.02,
      h: 21.8,
      floors: 2,
      face: { style: 'lancet', bay: 3.6, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 13, finial: 'ball' }
    },
    {
      of: { apse: [-1,-29,7,270,6,1] },
      y: 0.02,
      h: 21.8,
      floors: 2,
      face: { style: 'lancet', bay: 3.6, w: 1.9, h: 0.7, trim: 'c3a58c' },
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 13, finial: 'ball' }
    },
    {
      of: { rect: [-1,25.5,16,9,0] },
      h: 22,
      floors: 2,
      face: 'blank',
      base: { h: 1.6, out: 0.4 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5, w: 1.3, d: 2.4, h: 21, pinnacle: 2 },
    { t: 'portal', mass: 6, edge: 0, w: 6, h: 8, d: 1, doorW: 3.2, doorH: 5.4, rise: 2.6 },
    { t: 'window', mass: 6, edge: 0, y: 11, w: 5, h: 10, head: 'pointed', lights: [4,6] },
    {
      t: 'tower',
      at: [-13,27],
      w: 9.4,
      h: 46,
      stages: [1.3,1,1],
      shrink: 0.95,
      belfry: { n: 2, w: 1.5, h: 0.72, head: 'pointed' },
      buttress: 1.6,
      pinnacles: 5,
      cornice: 'corbel',
      top: 'spire',
      topH: 33,
      topColor: '50555e',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [11,27],
      w: 9.4,
      h: 46,
      stages: [1.3,1,1],
      shrink: 0.95,
      belfry: { n: 2, w: 1.5, h: 0.72, head: 'pointed' },
      buttress: 1.6,
      pinnacles: 5,
      cornice: 'corbel',
      top: 'spire',
      topH: 33,
      topColor: '50555e',
      finial: 'cross'
    },
    {
      t: 'turned',
      near: 1,
      at: [-16.9,23.1],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.1,23.1],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-16.9,30.9],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.1,30.9],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.1,23.1],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14.9,23.1],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.1,30.9],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14.9,30.9],
      n: 8,
      slot: 'wall',
      color: 'b0917a',
      layers: [[44,0.7],[49.5,0.65],[50,0.85],[55,0.08]]
    },
    {
      t: 'cupola',
      at: [-1,-17],
      y: 31.7,
      r: 1.5,
      n: 8,
      drum: 4,
      wins: 8,
      shape: 'cone',
      rise: 9,
      dome: '50555e',
      color: '50555e',
      finial: 'cross'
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
