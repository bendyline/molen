// Welsh Football Museum: Wrexham's sandstone county buildings with steep gables, a spired turret and a glazed museum entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'welsh_football_museum',
  title: 'Welsh Football Museum',
  anchor: [-2.99816944,53.04702255],
  heading: -58.392,
  description: 'Wrexham\'s sandstone county buildings with steep gables, a spired turret and a glazed museum entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  ground: false,
  tone: { wall: 'a88a62', trim: 'd2c09a', base: '7e6a4e', roof: '4d5058', glass: '2f3a44', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[8,-11],[-18.6,-11],[-18.6,9],[8,9]] },
      h: 6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c09a',
        frame: 'e8e4d8'
      },
      roof: { type: 'gable', pitch: 29, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[17.6,-15],[8,-15],[8,16.6],[17.6,16.6]] },
      h: 6.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c09a',
        frame: 'e8e4d8'
      },
      faces: { "3": 'blank' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'simple',
      corniceColor: 'd2c09a',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[19.3,7],[10,7],[10,13.4],[19.3,13.4]] },
      h: 6.9,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c09a',
        frame: 'e8e4d8'
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd2c09a',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.25, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[19.3,-14.85],[10,-14.85],[10,-9],[19.3,-9]] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c09a',
        frame: 'e8e4d8'
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd2c09a',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.25, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[19.3,-6],[10,-6],[10,-1.6],[19.3,-1.6]] },
      h: 6.5,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3,
        w: 1.4,
        h: 0.52,
        sillAt: 0.24,
        lights: [2,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c09a',
        frame: 'e8e4d8'
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd2c09a',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.25, verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [16.6,14.6],
      w: 4.4,
      n: 4,
      h: 11.4,
      stages: [1.6,1],
      shrink: 0.97,
      belfry: { n: 2, w: 0.6, h: 0.55 },
      top: 'pyramid',
      topH: 5.2,
      topColor: '4d5058',
      finial: 'spire',
      y: 0.02
    },
    { t: 'turned', at: [16.6,14.6], n: 8, slot: 'trim', color: 'd2c09a', layers: [[15.2,1],[16.5,1]] },
    { t: 'turned', at: [16.6,14.6], n: 8, slot: 'roof', color: '4d5058', layers: [[16.5,1.25],[19,0.06]] },
    { t: 'boxes', slot: 'glass', color: '2c3840', at: [[18.9,0,3,3,3.6,8.6]] },
    { t: 'boxes', slot: 'trim', color: '6a6c6e', at: [[19.1,3.6,3,3.5,0.3,9]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8bcbe',
      at: [[20.42,0,-1,0.14,3.6,0.14],[20.42,0,0.33,0.14,3.6,0.14],[20.42,0,1.66,0.14,3.6,0.14],[20.42,0,2.99,0.14,3.6,0.14],[20.42,0,4.32,0.14,3.6,0.14],[20.42,0,5.65,0.14,3.6,0.14],[20.42,0,6.98,0.14,3.6,0.14]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '8a8e90', at: [[22,0,1,0.2,12.5,0.2]] },
    { t: 'boxes', slot: 'trim', color: 'c23b33', at: [[22,7,2,0.1,5,1.5]] },
    { t: 'wall', path: [[22.6,-13],[22.6,15]], thick: 0.4, h: 1.1, color: '8f7a58' },
    { t: 'chimneys', at: [[-12,-1,12.4,1.4,0.7],[0,-1,12.4,1.4,0.7],[13,-4,13,1,1.2],[13,9,13,1,1.2]], pots: true }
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
