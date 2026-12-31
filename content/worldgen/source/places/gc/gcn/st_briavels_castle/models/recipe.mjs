// St Briavels Castle: St Briavels Castle: a gatehouse with two tall round-fronted towers of dark red-grey sandstone and an arched gate between them, with steeply gabled stone ranges and a horn-topped chimney behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_briavels_castle',
  title: 'St Briavels Castle',
  anchor: [-2.64073362,51.73821234],
  heading: -85.60129465,
  description: 'St Briavels Castle: a gatehouse with two tall round-fronted towers of dark red-grey sandstone and an arched gate between them, with steeply gabled stone ranges and a horn-topped chimney behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.8,
    z: -14.8,
    step: 6,
    nx: 12,
    h: [1.2,1.2,1,0.8,0.5,0.1,-0.3,-0.7,-1.1,-1.5,-1.8,-2.2,1.5,1.4,1.3,1.1,0.8,0.4,0,-0.5,-0.9,-1.3,-1.7,-2.1,1.6,1.6,1.5,1.2,1,0.5,0.1,-0.4,-0.9,-1.2,-1.6,-2,1.6,1.6,1.6,1.3,1,0.6,0.2,-0.3,-0.8,-1.2,-1.6,-2,1.6,1.5,1.5,1.2,0.9,0.5,0,-0.5,-0.9,-1.3,-1.7,-2.1,1.3,1.3,1.2,0.9,0.6,0.2,-0.2,-0.7,-1.1,-1.5,-1.9,-2.3,1,0.9,0.8,0.6,0.2,-0.2,-0.6,-1,-1.3,-1.7,-2.2,-2.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '8f7364', trim: 'a89080', roof: '6c665e', base: '6f5d50', door: '3a2e24' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: {
        ring: [[8,2.2],[15.6,2.2],[17.25,2.53],[18.64,3.46],[19.57,4.85],[19.9,6.5],[19.57,8.15],[18.64,9.54],[17.25,10.47],[15.6,10.8],[8,10.8]]
      },
      h: 13.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 1.9,
        w: 0.75,
        h: 0.32,
        head: 'flat',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": 'blank' },
        edge: 0.2
      },
      faces: { "1": 'blank', "3": 'blank', "5": 'blank', "7": 'blank' },
      base: { h: 2.2, out: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, over: 0.25 }
    },
    {
      of: {
        ring: [[8,-8.4],[15.6,-8.4],[17.25,-8.07],[18.64,-7.14],[19.57,-5.75],[19.9,-4.1],[19.57,-2.45],[18.64,-1.06],[17.25,-0.13],[15.6,0.2],[8,0.2]]
      },
      y: 0.02,
      h: 13.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 1.9,
        w: 0.75,
        h: 0.32,
        head: 'flat',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": 'blank' },
        edge: 0.2
      },
      faces: { "1": 'blank', "3": 'blank', "5": 'blank', "7": 'blank' },
      base: { h: 2.2, out: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, over: 0.25 }
    },
    {
      of: { rect: [11.8,1.2,7.4,2.2,0] },
      y: 4.6,
      h: 7.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.1,
        h: 0.42,
        head: 'flat',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": { style: 'slits', w: 0.4, h: 0.4 } }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [5.4,0.8,5.4,16.4,0] },
      y: 0.02,
      h: 9.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.1,
        h: 0.42,
        head: 'flat',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": { style: 'slits', w: 0.4, h: 0.4 } }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, verge: 'coped' }
    },
    {
      of: { rect: [-2.8,-5.6,11,8.4,0] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.1,
        h: 0.42,
        head: 'flat',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": { style: 'slits', w: 0.4, h: 0.4 } }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, verge: 'coped' }
    },
    {
      of: { rect: [-13.6,-0.2,10.4,19.6,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.1,
        h: 0.42,
        head: 'pointed',
        surround: 'flat',
        trim: 'a89080',
        frame: 'c9c2b4',
        rows: { "0": { style: 'slits', w: 0.4, h: 0.4 } }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [17.2,1.2],
      deg: 90,
      w: 2.6,
      h: 4.8,
      thick: 1.2,
      color: '86695a',
      arches: [{"w":2,"h":3.6,"head":"pointed"}]
    },
    { t: 'chimneys', at: [[5.4,8.6,17,1.2,1.2,0],[8.6,-5.2,17.4,1.3,1.3,0],[-13.6,-4,14.6,1.6,1,0]] },
    { t: 'turned', at: [5.4,8.6], slot: 'trim', color: 'a89080', near: 1, layers: [[17,0.3],[18.2,0.45],[18.9,0.1]] },
    {
      t: 'wall',
      path: [[-18.6,-10],[-31,-8],[-33,10],[-19,12]],
      h: [6,7,6,5],
      thick: 1.6,
      color: '86695a',
      ragged: 0.08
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
