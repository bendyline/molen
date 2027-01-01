// Cawood Castle: Cawood Castle: a long two storey range of red brick under a steep pantiled roof, with stone-framed windows, buttresses and an arched door, ending in a square battlemented gatehouse of pale limestone with a through arch and a carved oriel above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cawood_castle',
  title: 'Cawood Castle',
  anchor: [-1.1292681,53.8322881],
  heading: 39,
  description: 'Cawood Castle: a long two storey range of red brick under a steep pantiled roof, with stone-framed windows, buttresses and an arched door, ending in a square battlemented gatehouse of pale limestone with a through arch and a carved oriel above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8e5a4a', wall2: 'bdb5a2', trim: 'c6bda8', base: '7c5044', roof: '8c5444', glass: '2b3236', door: '40332a' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-5.6,0,30.4,9.6,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'mill',
        bay: 4.4,
        w: 0.95,
        h: 0.45,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        trim: 'c6bda8',
        frame: '6e665a'
      },
      faces: { "1": 'blank' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped' }
    },
    { of: { rect: [10.9,0,2.6,10,0] }, y: 0, h: 4.6, slot: 'wall2', face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [18.6,0,2.6,10,0] }, y: 0, h: 4.6, slot: 'wall2', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [14.75,0,10.3,10.05,0] },
      y: 4.6,
      h: 9.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'gothic', bay: 4, w: 0.8, h: 0.45, surround: 'hood', trim: 'd0c8b4' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'box', at: [12.75,3.9,5.02], size: [1.1,0.8,0.3], color: 'bdb5a2', deg: 0, slot: 'wall2' },
    { t: 'box', at: [16.75,3.9,5.02], size: [1.1,0.8,0.3], color: 'bdb5a2', deg: 0, slot: 'wall2' },
    { t: 'box', at: [14.75,4.45,5.02], size: [5.2,0.35,0.4], color: 'd2cab6', deg: 0 },
    { t: 'box', at: [12.75,3.9,-5.02], size: [1.1,0.8,0.3], color: 'bdb5a2', deg: 0, slot: 'wall2' },
    { t: 'box', at: [16.75,3.9,-5.02], size: [1.1,0.8,0.3], color: 'bdb5a2', deg: 0, slot: 'wall2' },
    { t: 'box', at: [14.75,4.45,-5.02], size: [5.2,0.35,0.4], color: 'd2cab6', deg: 0 },
    { t: 'bay', mass: 3, edge: 0, w: 3.2, depth: 1.1, y: 0.4, h: 4.4, shape: 'cant', floors: 1 },
    { t: 'tower', at: [11.2,-3.8], w: 2.6, h: 16, n: 8, stages: [1], belfry: false, top: 'crenel', color: 'bdb5a2' },
    { t: 'buttresses', mass: 0, edges: [0], n: 5, w: 0.8, d: 0.6, h: 5.4 },
    { t: 'door', mass: 0, edge: 0, u: 0.22, w: 1.5, h: 2.6, head: 'pointed', surround: true },
    { t: 'chimneys', at: [[-12,-1,11.8,1,1,0]] }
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
