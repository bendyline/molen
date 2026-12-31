// Cijin Tianhou Temple: Cijin Tianhou Temple in Kaohsiung: a low Mazu temple with orange tiled roofs, up-curled ridges crowded with coloured dragon ornament, a porch with carved columns and a long row of red lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cijin_tianhou_temple',
  title: 'Cijin Tianhou Temple',
  anchor: [120.2684047,22.6133773],
  heading: 49,
  description: 'Cijin Tianhou Temple in Kaohsiung: a low Mazu temple with orange tiled roofs, up-curled ridges crowded with coloured dragon ornament, a porch with carved columns and a long row of red lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b9b2a4', trim: 'cfc8b8', roof: 'c2622c', base: '9a938a', glass: '2a1a14', door: '7a1c14', wall2: 'a5261e' },
  mat: { wall: 'stone_granite', roof: 'tile_ceramic', trim: 'stone_granite', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-4.1,0.19999999999999973,11.8,12.8,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.8, dir: 90, color: 'c2622c', verge: 'board', gableColor: 'b9b2a4' }
    },
    {
      of: { rect: [4.6000000000000005,0.20000000000000018,5.6000000000000005,11.6,0] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.8 },
      faces: { "0": 'blank' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.8, dir: 90, color: 'c2622c', verge: 'board', gableColor: 'b9b2a4' }
    },
    {
      of: { rect: [-3,-8.1,14,3.8,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4, gableColor: 'b9b2a4' },
      y: 0.02
    },
    {
      of: { rect: [-3,8.8,14,4.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4, gableColor: 'b9b2a4' },
      y: 0.02
    },
    {
      of: { rect: [7.3,-7.800000000000001,4.6,4.000000000000001,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1.2, h: 0.6, surround: 'arch' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.7, dir: 90, color: 'c2622c', verge: 'board', gableColor: 'b9b2a4', lift: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [7.3,8.5,4.6,4.6000000000000005,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1.2, h: 0.6, surround: 'arch' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.7, dir: 90, color: 'c2622c', verge: 'board', gableColor: 'b9b2a4', lift: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [-4.1,0], deg: 90, w: 13, y: 9.45, h: 0.45, tail: 1.7, color: '3f7d72' },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,-4.444444444444445],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[9.65,0.28],[10.1,0.4],[11.15,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,-3.333333333333333],
      n: 5,
      slot: 'trim',
      color: 'd6a33c',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,-2.2222222222222223],
      n: 5,
      slot: 'trim',
      color: 'b5402c',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,-1.1111111111111112],
      n: 5,
      slot: 'trim',
      color: '4a6c9a',
      layers: [[9.65,0.28],[10.1,0.4],[11.15,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,0],
      n: 5,
      slot: 'trim',
      color: 'e4ddcc',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,1.1111111111111107],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,2.2222222222222223],
      n: 5,
      slot: 'trim',
      color: 'd6a33c',
      layers: [[9.65,0.28],[10.1,0.4],[11.15,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,3.333333333333334],
      n: 5,
      slot: 'trim',
      color: 'b5402c',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.1,4.444444444444445],
      n: 5,
      slot: 'trim',
      color: '4a6c9a',
      layers: [[9.65,0.28],[10.1,0.4],[10.55,0.08]]
    },
    { t: 'ridge', at: [4.6,0], deg: 90, w: 12.4, y: 6.85, h: 0.45, tail: 1.7, color: '3f7d72' },
    {
      t: 'turned',
      near: 1,
      at: [4.6,-4.363636363636363],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[7.05,0.28],[7.5,0.4],[8.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,-3.490909090909091],
      n: 5,
      slot: 'trim',
      color: 'd6a33c',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,-2.618181818181818],
      n: 5,
      slot: 'trim',
      color: 'b5402c',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,-1.7454545454545451],
      n: 5,
      slot: 'trim',
      color: '4a6c9a',
      layers: [[7.05,0.28],[7.5,0.4],[8.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,-0.872727272727273],
      n: 5,
      slot: 'trim',
      color: 'e4ddcc',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,0],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,0.872727272727273],
      n: 5,
      slot: 'trim',
      color: 'd6a33c',
      layers: [[7.05,0.28],[7.5,0.4],[8.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,1.745454545454546],
      n: 5,
      slot: 'trim',
      color: 'b5402c',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,2.618181818181818],
      n: 5,
      slot: 'trim',
      color: '4a6c9a',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,3.490909090909091],
      n: 5,
      slot: 'trim',
      color: 'e4ddcc',
      layers: [[7.05,0.28],[7.5,0.4],[8.55,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.6,4.363636363636364],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[7.05,0.28],[7.5,0.4],[7.95,0.08]]
    },
    { t: 'column', at: [9,-5.2], h: 4.6, r: 0.3, order: 'doric' },
    { t: 'column', at: [9,-1.9], h: 4.6, r: 0.3, order: 'doric' },
    { t: 'column', at: [9,1.9], h: 4.6, r: 0.3, order: 'doric' },
    { t: 'column', at: [9,5.2], h: 4.6, r: 0.3, order: 'doric' },
    { t: 'box', at: [9,4.5,0], size: [0.5,0.6,11.4], slot: 'wall2', color: 'a5261e' },
    { t: 'box', at: [8.2,5.1,0], size: [2.4,0.2,11.8], slot: 'roof', color: 'c2622c' },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-5.4],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-4.5],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-3.6000000000000005],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-2.7],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-1.8000000000000003],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,-0.9000000000000004],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,0],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,0.8999999999999995],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,1.7999999999999998],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,2.6999999999999993],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,3.5999999999999996],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,4.5],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,5.4],
      n: 6,
      slot: 'trim',
      color: 'cc1f1a',
      layers: [[3.55,0.14],[3.75,0.38],[4.15,0.38],[4.35,0.14]]
    },
    { t: 'door', mass: 1, edge: 3, w: 2.4, h: 3.6, color: '3a100c' },
    { t: 'steps', mass: 1, edge: 3, n: 3, w: 11, h: 0.6, out: 3 }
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
