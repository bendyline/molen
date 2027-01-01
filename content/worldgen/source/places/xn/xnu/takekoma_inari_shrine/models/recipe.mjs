// Takekoma Inari Shrine: Takekoma Inari Shrine in Iwanuma: the worship hall of brown timber under a dark copper roof, its tall triangular gable facing the court above a humped porch roof with gilt fittings, stone steps and lanterns, with the sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'takekoma_inari_shrine',
  title: 'Takekoma Inari Shrine',
  anchor: [140.8622877,38.1051437],
  heading: 18,
  description: 'Takekoma Inari Shrine in Iwanuma: the worship hall of brown timber under a dark copper roof, its tall triangular gable facing the court above a humped porch roof with gilt fittings, stone steps and lanterns, with the sanctuary behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26,
    z: -28.4,
    step: 6,
    nx: 10,
    h: [1.3,0.8,0.3,0.2,0,-0.1,-0.6,-1,-1.1,-1.1,1,0.5,0.1,0,0,0,-0.4,-0.8,-1.1,-1.1,0.7,0.4,0.1,0,0,0,-0.3,-0.6,-0.8,-0.7,0.5,0.2,0.1,0,0,0,-0.1,-0.3,-0.4,-0.3,0.3,0,0,0,0,0,0,-0.1,0,0.1,0.2,0,0,0,0,0,0.1,0.2,0.3,0.4,0.1,0,0,0.1,0.2,0.3,0.4,0.6,0.7,0.8,0,0,0,0.2,0.5,0.7,0.8,0.9,1,1,0,0,0,0.3,0.7,0.9,1.1,1.3,1.3,1.1,0,0,0.1,0.4,0.7,0.9,1.2,1.5,1.7,1.4,0.2,0.3,0.5,0.6,0.8,0.9,1.2,1.6,1.9,1.7]
  }
};

const design = {
  front: 0,
  eastern: 'jp',
  tone: { wall: '7a5a40', trim: '43301f', roof: '434a48', base: '9a958a', glass: '241a12', door: '5a3c26' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,4,30,24,0] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,4,24,15,0] },
      y: 1.2,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.04, frame: '43301f' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 2.6, lift: 0.9, gablet: 0.5, gableColor: '43301f', cap: '343a38' }
    },
    {
      of: { rect: [0,9.4,12,10,0] },
      y: 5.6,
      h: 3,
      floors: 1,
      color: '7a5a40',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 1.8, lift: 0.9, gablet: 0.85, dir: 90, gableColor: '6a4c34' }
    },
    {
      of: { rect: [0,-8.4,9,12,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.72, sillAt: 0.04, frame: '43301f' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 1, gableColor: '43301f' }
    },
    {
      of: { rect: [0,-17.2,15,10,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.5, sillAt: 0.35, frame: '43301f' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.4, over: 2.2, lift: 0.8, gablet: 0.55, gableColor: '43301f' }
    },
    {
      of: { rect: [-17,1,7.6,12,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      color: 'd4ccb8',
      face: { style: 'shoji', bay: 3, w: 1.8, h: 0.5, sillAt: 0.25, frame: '43301f' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1.2, lift: 0.4, gablet: 0.5, dir: 90, gableColor: '7a5a40' }
    },
    {
      of: { rect: [17,1,7.6,12,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      color: 'd4ccb8',
      face: { style: 'shoji', bay: 3, w: 1.8, h: 0.5, sillAt: 0.25, frame: '43301f' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1.2, lift: 0.4, gablet: 0.5, dir: 90, gableColor: '7a5a40' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 10,
      depth: 5.4,
      y: 3.6,
      rise: 1.6,
      post: 0.3,
      posts: 2,
      color: '434a48',
      trim: 'c8a44a',
      wood: '7a5a40',
      fieldColor: '43301f',
      crest: true
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: [0],
      depth: 2,
      h: 4,
      bay: 3,
      r: 0.2,
      order: 'doric',
      beam: 0.35,
      roof: 0,
      color: '7a5a40'
    },
    { t: 'steps', mass: 0, edge: 0, w: 14, h: 1.2, out: 0.6, slot: 'base' },
    { t: 'door', mass: 1, edge: 0, w: 4, h: 3.2 },
    {
      t: 'rods',
      lines: [
        [[-4.6,4.2,16.4],[-2.2,3.5,16.4],0.12],
        [[-2.2,3.5,16.4],[2.2,3.5,16.4],0.2],
        [[2.2,3.5,16.4],[4.6,4.2,16.4],0.12]
      ],
      color: 'd2b878'
    },
    { t: 'box', at: [0,11,13.75], size: [1.4,0.9,0.2], color: 'c8a44a', near: 1 },
    { t: 'box', at: [0,8.6,15.7], size: [0.7,1.1,0.2], color: 'c8a44a', near: 2 },
    { t: 'turned', at: [8.6,21.5], layers: [[0,0.8],[0.6,0.45],[3.6,0.3],[3.8,0.8],[3.9,0.3]], color: '9a968c', n: 6 },
    { t: 'box', at: [8.6,3.9,21.5], size: [0.9,1,0.9], color: 'e8dcb8' },
    { t: 'turned', at: [8.6,21.5], layers: [[4.9,1.05],[5.7,0.2],[6.1,0.02]], color: '3a3e3c', n: 4 },
    { t: 'torii', at: [13.6,17], w: 2, h: 3, r: 0.16, color: 'b83a26', top: '2a2624' }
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
