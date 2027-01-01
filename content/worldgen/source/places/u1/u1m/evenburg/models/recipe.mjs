// Evenburg: The Evenburg in Leer: a cream neo-Gothic moated castle with two stepped gable bays set with pinnacles, a central clock tower under a steep slate pavilion roof, and slim octagonal corner turrets with spires.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'evenburg',
  title: 'Evenburg',
  anchor: [7.49463,53.2311808],
  heading: 79,
  description: 'The Evenburg in Leer: a cream neo-Gothic moated castle with two stepped gable bays set with pinnacles, a central clock tower under a steep slate pavilion roof, and slim octagonal corner turrets with spires.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ddcfae', trim: 'ece2c8', roof: '4a5058', base: '9a6450', glass: '39424c', door: '4a2e20' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone', base: 'brick' },
  masses: [
    {
      of: { rect: [-0.4,-1.4,36.6,14.6,0] },
      h: 11.2,
      floors: [4.2,4.4,2.6],
      face: {
        style: 'lancet',
        bay: 2.7,
        w: 1.05,
        h: 0.66,
        trim: 'ece2c8',
        frame: '7a5a44',
        rows: { "0": { style: 'classical', h: 0.56, surround: 'flat', trim: 'ece2c8', frame: '7a5a44' } }
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 40, top: 3.6, over: 0.3 }
    },
    {
      of: { rect: [-14.6,0.4,8,20.2,0] },
      y: 0.02,
      h: 12,
      floors: [4.2,4.4,3.4],
      face: {
        style: 'lancet',
        bay: 2.7,
        w: 1.05,
        h: 0.66,
        trim: 'ece2c8',
        frame: '7a5a44',
        rows: { "0": { style: 'classical', h: 0.56, surround: 'flat', trim: 'ece2c8', frame: '7a5a44' } }
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2 }
    },
    {
      of: { rect: [12.2,0.4,7.8,20.2,0] },
      y: 0.02,
      h: 12,
      floors: [4.2,4.4,3.4],
      face: {
        style: 'lancet',
        bay: 2.7,
        w: 1.05,
        h: 0.66,
        trim: 'ece2c8',
        frame: '7a5a44',
        rows: { "0": { style: 'classical', h: 0.56, surround: 'flat', trim: 'ece2c8', frame: '7a5a44' } }
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2 }
    },
    {
      of: { rect: [-0.9,2.2,6.8,10.6,0] },
      y: 0.03,
      h: 16.4,
      floors: [4.2,4.4,3.4,4.4],
      face: {
        style: 'lancet',
        bay: 2,
        w: 0.95,
        h: 0.66,
        trim: 'ece2c8',
        frame: '7a5a44',
        rows: { "0": { style: 'classical', h: 0.56, surround: 'flat', trim: 'ece2c8', frame: '7a5a44' } }
      },
      base: { h: 0.8 },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'mansard', lower: 1.7, lowerRise: 5, deck: true, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: 'stepped',
      h: 4.6,
      thick: 0.5,
      out: 0.1,
      color: 'ddcfae',
      holes: [{"x":0,"y":1,"w":0.9,"h":1.6,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      shape: 'stepped',
      h: 4.6,
      thick: 0.5,
      out: 0.1,
      color: 'ddcfae',
      holes: [{"x":0,"y":1,"w":0.9,"h":1.6,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      shape: 'stepped',
      h: 4.6,
      thick: 0.5,
      out: 0.1,
      color: 'ddcfae',
      holes: [{"x":0,"y":1,"w":0.9,"h":1.6,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 2,
      edge: 2,
      shape: 'stepped',
      h: 4.6,
      thick: 0.5,
      out: 0.1,
      color: 'ddcfae',
      holes: [{"x":0,"y":1,"w":0.9,"h":1.6,"head":"pointed"}]
    },
    { t: 'box', at: [-18.4,11.8,10.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-18.4,10.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [-10.8,11.8,10.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-10.8,10.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [8.5,11.8,10.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [8.5,10.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [15.9,11.8,10.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [15.9,10.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [-18.4,11.8,-9.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-18.4,-9.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [-10.8,11.8,-9.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-10.8,-9.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [8.5,11.8,-9.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [8.5,-9.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [15.9,11.8,-9.4], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [15.9,-9.4], y: 13.4, h: 2.6, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [-4.3,16.2,7.5], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-4.3,7.5], y: 17.799999999999997, h: 3.2, kind: 'spire', color: 'ece2c8' },
    { t: 'box', at: [2.5,16.2,7.5], size: [0.5,1.6,0.5], color: 'ece2c8', deg: 0, slot: 'trim' },
    { t: 'finial', at: [2.5,7.5], y: 17.799999999999997, h: 3.2, kind: 'spire', color: 'ece2c8' },
    { t: 'clock', mass: 3, edge: 0, y: 13.6, r: 0.9 },
    { t: 'front', mass: 3, edge: 0, w: 3, h: 3.4, shape: 'triangle', thick: 0.4, out: 0.15, color: 'ddcfae' },
    { t: 'flag', at: [-0.9,2.2], y: 21.4, h: 4, color: 'b02a2a' },
    {
      t: 'tower',
      at: [-19.2,-8.8],
      w: 3.2,
      n: 8,
      h: 16,
      stages: [2,1.2,0.8],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'pointed' },
      cornice: 'corbel',
      top: 'cone',
      topH: 5.6,
      topColor: '4a5058',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [19,-9],
      w: 3.2,
      n: 8,
      h: 15.5,
      stages: [2,1.2,0.8],
      belfry: { n: 1, w: 0.6, h: 0.6, head: 'pointed' },
      cornice: 'corbel',
      top: 'cone',
      topH: 5.6,
      topColor: '4a5058',
      finial: 'spire'
    },
    { t: 'door', mass: 3, edge: 0, w: 2.2, h: 3.8, head: 'pointed' },
    { t: 'balcony', mass: 3, edge: 0, w: 4, depth: 0.9, y: 4.2 },
    { t: 'chimneys', at: [[-7,-1.4,17,0.8,0.8],[5,-1.4,17,0.8,0.8]], color: 'c9ba9a' }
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
