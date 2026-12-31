// St Peter's Anglican Church, Barcaldine: St Peter's Anglican Church in Barcaldine: a white weatherboard church with a pale iron roof, green trim, a three-sided apse, a side porch and a slim belfry with a mint-green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_s_anglican_church_barcaldine',
  title: 'St Peter\'s Anglican Church, Barcaldine',
  anchor: [145.2873,-23.555],
  heading: 73,
  description: 'St Peter\'s Anglican Church in Barcaldine: a white weatherboard church with a pale iron roof, green trim, a three-sided apse, a side porch and a slim belfry with a mint-green spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.1,
    z: -16.3,
    step: 6,
    nx: 5,
    h: [-0.7,-0.7,-0.8,-0.9,-0.9,-0.4,-0.4,-0.5,-0.6,-0.5,0,-0.1,-0.2,-0.3,-0.3,0.3,0.2,0.1,0,-0.1,0.7,0.6,0.5,0.4,0.3,1,0.9,0.8,0.7,0.6,1.1,1.2,1.2,1,0.9]
  }
};

const design = {
  tone: { wall: 'e8e8e2', trim: '83b59e', roof: 'c3c8c6', base: '8a7a68', glass: '3b5a50', door: '7fae98' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'wood_vertical', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,1,8.6,20,0] },
      h: 5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.8,
        w: 0.65,
        h: 0.55,
        head: 'flat',
        sillAt: 0.28,
        lights: [1,3],
        surround: 'flat',
        frame: '83b59e',
        trim: '83b59e'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.7, out: 0.08, color: '6e6050' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.55 }
    },
    {
      of: { ring: [[-4.1,-9],[-2.3,-11.9],[2.3,-11.9],[4.1,-9]] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.55, h: 0.45, head: 'flat', sillAt: 0.4 },
      base: { h: 0.7, out: 0.08, color: '6e6050' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [-5.9,7.3,3.2,3.6,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.08, color: '6e6050' },
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.35 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', at: [-7.55,7.3], deg: 90, y: 0.7, w: 1.4, h: 2.4, head: 'pointed' },
    { t: 'steps', at: [-7.5,7.3], deg: 90, w: 2, n: 4, h: 0.7, out: 1.2 },
    { t: 'window', at: [0,11.03], deg: 0, y: 2.4, w: 2.2, h: 2.8, head: 'pointed', lights: [3,2] },
    { t: 'turned', at: [0,7.6], slot: 'wall', color: 'e8e8e2', layers: [[7.9,1.25],[10.6,1.15]] },
    {
      t: 'turned',
      at: [0,7.6],
      slot: 'trim',
      color: 'a5ccba',
      layers: [[10.5,1.55],[10.9,1.4],[11,0.9],[12.3,0.85],[12.5,1.15],[13,0.85],[16,0]]
    },
    { t: 'box', at: [1.17,9.1,7.6], size: [0.1,0.95,0.55], slot: 'trim', color: '52705f' },
    { t: 'box', at: [7.164183775012016e-17,9.1,8.77], size: [0.55,0.95,0.1], slot: 'trim', color: '52705f' },
    { t: 'box', at: [-1.17,9.1,7.6], size: [0.1,0.95,0.55], slot: 'trim', color: '52705f' },
    { t: 'box', at: [-2.1492551325036047e-16,9.1,6.43], size: [0.55,0.95,0.1], slot: 'trim', color: '52705f' },
    { t: 'finial', at: [0,7.6], y: 15.8, h: 1.1, kind: 'cross', color: 'd8dcd8' }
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
