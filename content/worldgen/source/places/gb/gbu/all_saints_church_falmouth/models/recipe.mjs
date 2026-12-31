// All Saints' Church, Falmouth: All Saints Church in Falmouth: a Victorian Gothic church of grey rubble stone with pale dressings, very steep slate roofs, a gable end with a row of tall lancets, buttressed aisles and an octagonal turret with a stone spire beside the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'all_saints_church_falmouth',
  title: 'All Saints\' Church, Falmouth',
  anchor: [-5.07674318,50.15122246],
  heading: 41.9872125,
  description: 'All Saints Church in Falmouth: a Victorian Gothic church of grey rubble stone with pale dressings, very steep slate roofs, a gable end with a row of tall lancets, buttressed aisles and an octagonal turret with a stone spire beside the gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.6,
    z: -24.5,
    step: 6,
    nx: 7,
    h: [-2.1,-1.8,-1.4,-0.9,-0.4,0.1,0.6,-1.8,-1.5,-1,-0.6,-0.1,0.3,0.8,-1.5,-1.2,-0.8,-0.3,0.1,0.5,0.9,-1.1,-0.9,-0.5,-0.2,0.3,0.7,1.1,-0.9,-0.6,-0.3,0,0.4,0.8,1.2,-0.7,-0.4,-0.1,0.2,0.5,0.9,1.2,-0.5,-0.2,0,0.3,0.6,0.9,1.3,-0.3,-0.1,0.2,0.4,0.8,1,1.3,-0.1,0.1,0.3,0.6,0.8,1.1,1.4,0,0.2,0.4,0.6,0.9,1.2,1.4]
  }
};

const design = {
  front: 0,
  tone: { wall: '807b73', roof: '474b52', trim: 'b7a98f', base: '69655e', glass: '303844', door: '7a3028' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.6,0,13.6,40.4,0] },
      h: 10.6,
      floors: 1,
      face: { style: 'lancet', bay: 5.6, w: 0.9, h: 0.22, sillAt: 0.74, frame: 'b7a98f' },
      faces: { "0": 'blank', "2": { style: 'lancet', bay: 2.6, w: 1.1, h: 0.45, sillAt: 0.4, frame: 'b7a98f' } },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'b7a98f',
      roof: { type: 'gable', pitch: 53, dir: 90, over: 0.4, gableColor: '807b73', verge: 'coped' }
    },
    {
      of: { rect: [-10,-0.6,5.6,36,0] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        frame: 'b7a98f',
        surround: 'arch',
        trim: 'b7a98f'
      },
      cornice: 'corbel',
      corniceColor: 'b7a98f',
      roof: { type: 'shed', down: 180, pitch: 34 }
    },
    {
      of: { rect: [9.5,-5.6,7,28,0] },
      y: 0.03,
      h: 7.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        frame: 'b7a98f',
        surround: 'arch',
        trim: 'b7a98f'
      },
      cornice: 'corbel',
      corniceColor: 'b7a98f',
      roof: { type: 'shed', down: 0, pitch: 32 }
    },
    {
      of: { rect: [8.6,12.4,9.4,8,0] },
      y: 0.04,
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2, h: 0.6, sillAt: 0.24, frame: 'b7a98f' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.4, gableColor: '807b73', verge: 'coped' }
    },
    {
      of: { rect: [-5,21.6,6,3.4,0] },
      y: 0.05,
      h: 3.2,
      floors: 1,
      face: { style: 'lancet', bay: 1.8, w: 0.5, h: 0.5, frame: 'b7a98f' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [8.6,18.6,6.4,4.4,0] },
      y: 0.06,
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', bay: 2.2, w: 0.6, h: 0.5, frame: 'b7a98f' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, x: 3.8, y: 7.6, w: 0.85, h: 3.8, head: 'pointed', frame: 'b7a98f' },
    { t: 'window', mass: 0, edge: 0, x: 5.3, y: 7.6, w: 0.85, h: 4.6, head: 'pointed', frame: 'b7a98f' },
    { t: 'window', mass: 0, edge: 0, x: 6.8, y: 7.6, w: 0.85, h: 5.4, head: 'pointed', frame: 'b7a98f' },
    { t: 'window', mass: 0, edge: 0, x: 8.3, y: 7.6, w: 0.85, h: 4.6, head: 'pointed', frame: 'b7a98f' },
    { t: 'window', mass: 0, edge: 0, x: 9.8, y: 7.6, w: 0.85, h: 3.8, head: 'pointed', frame: 'b7a98f' },
    { t: 'window', mass: 0, edge: 0, y: 14.6, w: 0.9, h: 1.6, head: 'pointed', frame: 'b7a98f', near: 1 },
    { t: 'door', at: [8.6,20.85], w: 1.5, h: 3, head: 'pointed', color: '7a3028' },
    {
      t: 'prism',
      of: { circle: [5.4,17.8,1.7,8,22.5] },
      y: 0,
      h: 16.4,
      inset: 0.05,
      color: '807b73',
      top: 'b7a98f',
      rows: [{"y":12.8,"h":2.2,"w":0.5,"bay":1.3,"color":"26282c","frame":"b7a98f"}]
    },
    { t: 'prism', of: { circle: [5.4,17.8,1.95,8,22.5] }, y: 16.4, h: 0.5, inset: 0, color: 'b7a98f', top: 'b7a98f' },
    { t: 'turned', at: [5.4,17.8], layers: [[16.9,1.8],[22.4,0.06]], color: '8a857c', n: 8 },
    { t: 'finial', at: [5.4,17.8], y: 22.2, kind: 'cross', h: 0.9 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.6, w: 0.8, h: 6.4, d: 0.8 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.6, w: 0.8, h: 6.4, d: 0.8 },
    { t: 'box', at: [-7.2,0,20.3], size: [1,7.6,1], color: '807b73' },
    { t: 'box', at: [6,0,20.3], size: [1,7.6,1], color: '807b73' }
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
