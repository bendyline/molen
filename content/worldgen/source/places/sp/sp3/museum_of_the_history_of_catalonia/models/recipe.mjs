// Museum of the History of Catalonia: The Palau de Mar on Barcelona’s old harbour, home of the Museum of the History of Catalonia: two huge tan-brick port warehouses with rows of arched windows, stepped rows of gables on their ends, an open arcade along the quay and lettering above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_history_of_catalonia',
  title: 'Museum of the History of Catalonia',
  anchor: [2.18564574,41.38086311],
  heading: 32.764,
  description: 'The Palau de Mar on Barcelona’s old harbour, home of the Museum of the History of Catalonia: two huge tan-brick port warehouses with rows of arched windows, stepped rows of gables on their ends, an open arcade along the quay and lettering above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'ad8a67', trim: 'c9b595', roof: '8c6252', base: '9a8a74', glass: '33393c', door: '4a2f25' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-31.4,16.9,55,18.3,0] },
      y: 0,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [-31.4,-1.4,55,18.3,0] },
      y: 0.02,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [-31.4,-19.7,55,18.3,0] },
      y: 0.02,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [33.8,16.9,55.4,18.3,0] },
      y: 0,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [33.8,-1.4,55.4,18.3,0] },
      y: 0.02,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [33.8,-19.7,55.4,18.3,0] },
      y: 0.02,
      h: 17.6,
      floors: [6,4,4,3.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        frame: '7a4634',
        rows: { "0": { style: 'arched', w: 2.4, h: 0.7, sillAt: 0.05 } }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.15, maxGable: 20, verge: 'coped', gableColor: 'ad8a67' }
    },
    {
      of: { rect: [1.5,28.2,120.4,4.3,0] },
      y: 6.3,
      h: 12,
      floors: [4,4,4],
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', surround: 'arch', frame: '7a4634' },
      base: false,
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [1.45,22.5,10.2,7,0] },
      y: 0.02,
      h: 16,
      floors: 3,
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 4.6, w: 1.6, h: 0.55, sillAt: 0.22, head: 'segment', surround: 'arch', frame: '7a4634' }
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      w: 3.5,
      open: 4.7,
      depth: 4.2,
      h: 6.3,
      bay: 4.6,
      head: 'round',
      thick: 0.8,
      color: 'bfa785'
    },
    {
      t: 'arcade',
      mass: 3,
      edge: 0,
      w: 3.5,
      open: 4.7,
      depth: 4.2,
      h: 6.3,
      bay: 4.6,
      head: 'round',
      thick: 0.8,
      color: 'bfa785'
    },
    { t: 'box', at: [6,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [7.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [9,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [10.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [12,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [13.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [16,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [17.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [19,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [20.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [22,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [23.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [25,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [26.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [28,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [29.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [31,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [32.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [34,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [35.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [37,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [38.5,17.2,30.42], size: [0.8,1,0.1], color: '4b3a30' },
    { t: 'box', at: [-22,11,30.5], size: [1.6,10,0.2], color: 'a93a2c' }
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
