// Cathedral of St Eunan and St Columba: The Cathedral of St Eunan and St Columba in Letterkenny: a tan-grey sandstone Gothic cathedral with a steep slate roof, a front gable with a great traceried window between pinnacled turrets, transepts with round windows, a polygonal apse and a tall tower with a slender stone spire beside the sanctuary.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_st_eunan_and_st_columba',
  title: 'Cathedral of St Eunan and St Columba',
  anchor: [-7.74002001,54.95053404],
  heading: 39.47245985,
  description: 'The Cathedral of St Eunan and St Columba in Letterkenny: a tan-grey sandstone Gothic cathedral with a steep slate roof, a front gable with a great traceried window between pinnacled turrets, transepts with round windows, a polygonal apse and a tall tower with a slender stone spire beside the sanctuary.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.8,
    z: -34.5,
    step: 6,
    nx: 10,
    h: [3,2.5,1.9,1.4,0.9,0.3,-0.3,-0.9,-1.5,-2.1,2.9,2.4,1.8,1.3,0.8,0.3,-0.3,-0.9,-1.5,-2.1,2.7,2.2,1.7,1.2,0.7,0.2,-0.4,-1,-1.6,-2.2,2.5,2.1,1.6,1.1,0.6,0,-0.5,-1,-1.6,-2.2,2.4,1.9,1.5,1,0.5,-0.1,-0.6,-1.1,-1.7,-2.3,2.1,1.8,1.3,0.8,0.3,-0.2,-0.7,-1.3,-1.9,-2.4,1.9,1.5,1.1,0.6,0.1,-0.4,-0.8,-1.4,-2,-2.5,1.7,1.3,0.9,0.4,-0.1,-0.6,-1,-1.5,-2.1,-2.6,1.6,1.1,0.7,0.2,-0.3,-0.7,-1.2,-1.7,-2.2,-2.8,1.3,0.9,0.4,0,-0.5,-0.9,-1.5,-1.9,-2.4,-2.9,1.1,0.6,0.2,-0.3,-0.7,-1.2,-1.7,-2.1,-2.6,-3.1,0.8,0.3,-0.1,-0.6,-1,-1.5,-1.9,-2.4,-2.8,-3.3,0.5,0,-0.4,-0.8,-1.3,-1.7,-2.2,-2.6,-3.1,-3.5]
  }
};

const design = {
  front: 2,
  tone: { wall: 'a49a86', trim: 'c3baa4', roof: '474950', base: '847c6c', glass: '343a48', door: '6a4326' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.4,-7.8,11.4,41.6,0] },
      h: 15,
      floors: [8,6],
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 1.3,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3, gableColor: 'a49a86', verge: 'coped' }
    },
    {
      of: { rect: [-12.8,-8,5.9,41,0] },
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 180, over: 0.2 }
    },
    {
      of: { rect: [4,-8,5.8,41,0] },
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 0, over: 0.2 }
    },
    {
      of: { rect: [-4.6,5,33.8,15.6,0] },
      y: 0.02,
      h: 14.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.6,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.3, gableColor: 'a49a86', verge: 'coped' }
    },
    {
      of: { rect: [-4.4,17.6,13,10,0] },
      y: 0.03,
      h: 14,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.36,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3, gableColor: 'a49a86' }
    },
    {
      of: { apse: [-4.4,22.4,6.4,90,5,0.3] },
      y: 0.04,
      h: 13,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.55,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [7,14.5,10.5,13,0] },
      y: 0.05,
      h: 8.5,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 1,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c3baa4',
        frame: 'cfc8b6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.3, gableColor: 'a49a86' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [16.3,17],
      w: 9,
      h: 37,
      y: 0.02,
      stages: [1.3,1.1,1.4],
      belfry: { n: 2, w: 1.5, h: 5.4 },
      buttress: true,
      top: 'spire',
      topH: 34,
      topColor: 'a8a091',
      color: 'a49a86',
      quoins: 'c3baa4'
    },
    { t: 'turned', at: [12.4,13.1], layers: [[36.5,0.85],[42,0.8],[42.2,1],[48,0.06]], color: 'c3baa4', n: 8 },
    { t: 'turned', at: [12.4,20.9], layers: [[36.5,0.85],[42,0.8],[42.2,1],[48,0.06]], color: 'c3baa4', n: 8 },
    { t: 'turned', at: [20.2,13.1], layers: [[36.5,0.85],[42,0.8],[42.2,1],[48,0.06]], color: 'c3baa4', n: 8 },
    { t: 'turned', at: [20.2,20.9], layers: [[36.5,0.85],[42,0.8],[42.2,1],[48,0.06]], color: 'c3baa4', n: 8 },
    { t: 'box', at: [16.3,36.6,17], size: [9.7,0.45,9.7], color: 'c3baa4' },
    { t: 'box', at: [16.3,23,17], size: [9.7,0.45,9.7], color: 'c3baa4' },
    { t: 'finial', at: [16.3,17], y: 70.8, kind: 'cross', h: 2.2, color: '6c6658' },
    {
      t: 'tower',
      at: [-10.3,-28.6],
      n: 8,
      r: 1.7,
      h: 22,
      stages: [2,1],
      belfry: { n: 1, w: 1.02, h: 0.6 },
      top: 'spire',
      topH: 10,
      topColor: 'a49a86',
      color: 'a49a86',
      quoins: false
    },
    { t: 'finial', at: [-10.3,-28.6], y: 31.8, kind: 'cross', h: 1.2, color: 'c3baa4' },
    {
      t: 'tower',
      at: [1.5,-28.6],
      n: 8,
      r: 1.7,
      h: 22,
      stages: [2,1],
      belfry: { n: 1, w: 1.02, h: 0.6 },
      top: 'spire',
      topH: 10,
      topColor: 'a49a86',
      color: 'a49a86',
      quoins: false
    },
    { t: 'finial', at: [1.5,-28.6], y: 31.8, kind: 'cross', h: 1.2, color: 'c3baa4' },
    {
      t: 'tower',
      at: [-15.4,-28.4],
      n: 8,
      r: 1.2,
      h: 14,
      stages: [2,1],
      belfry: { n: 1, w: 0.72, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: 'a49a86',
      color: 'a49a86',
      quoins: false
    },
    { t: 'finial', at: [-15.4,-28.4], y: 20.8, kind: 'cross', h: 1.2, color: 'c3baa4' },
    {
      t: 'tower',
      at: [6.6,-28.4],
      n: 8,
      r: 1.2,
      h: 14,
      stages: [2,1],
      belfry: { n: 1, w: 0.72, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: 'a49a86',
      color: 'a49a86',
      quoins: false
    },
    { t: 'finial', at: [6.6,-28.4], y: 20.8, kind: 'cross', h: 1.2, color: 'c3baa4' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 8.4,
      w: 6.2,
      h: 8.6,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'c3baa4'
    },
    { t: 'rose', mass: 0, edge: 2, y: 14.4, r: 2.3, petals: 10 },
    { t: 'portal', mass: 0, edge: 2, w: 4.6, h: 6, d: 0.7, rise: 2.4, doorW: 2.8, doorH: 4.2 },
    { t: 'door', mass: 1, edge: 2, w: 2.2, h: 3.6, head: 'pointed' },
    { t: 'door', mass: 2, edge: 2, w: 2.2, h: 3.6, head: 'pointed' },
    { t: 'rose', mass: 3, edge: 1, y: 9.4, r: 2.9, petals: 12 },
    { t: 'rose', mass: 3, edge: 3, y: 9.4, r: 2.9, petals: 12 },
    { t: 'finial', at: [-4.4,-28.6], y: 21.6, kind: 'cross', h: 2, color: '6c6658' }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
