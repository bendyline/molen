// Rundetaarn: Rundetaarn, the Round Tower in Copenhagen: a broad yellow-brown brick cylinder with tall arched windows stacked between flat brick strips, a corbelled platform with an iron railing and a small domed observatory.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rundetaarn',
  title: 'Rundetaarn',
  anchor: [12.57579797,55.68136102],
  heading: -22,
  description: 'Rundetaarn, the Round Tower in Copenhagen: a broad yellow-brown brick cylinder with tall arched windows stacked between flat brick strips, a corbelled platform with an iron railing and a small domed observatory.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9815c', trim: 'c8b698', roof: '6d8d80', base: '8c7c66', glass: '2c333a', door: '4a3020' },
  mat: { wall: 'brick', roof: 'metal_copper', trim: 'stone_sandstone', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,0,7.7,32,0] },
      h: 34.8,
      floors: [5.6,4.9,4.9,4.9,4.9,4.9,4.7],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1.55,
        h: 0.7,
        lights: [2,4],
        surround: 'arch',
        trim: 'c8b89c',
        frame: 'c4bcaa',
        edge: 0.05,
        rows: { "0": 'blank' }
      },
      base: { h: 1.4, out: 0.2 },
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1,0,3,16,0] },
      y: 34.8,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 0.8 },
      color: 'd8ccb4',
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.2, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'box',
      near: 1,
      at: [1.50609728596451,1.4,7.571662364712939],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -11.25
    },
    {
      t: 'box',
      near: 1,
      at: [4.289002198911328,1.4,6.418945406975649],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -33.75
    },
    {
      t: 'box',
      near: 1,
      at: [6.418945406975649,1.4,4.289002198911329],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -56.25
    },
    {
      t: 'box',
      near: 1,
      at: [7.571662364712939,1.4,1.5060972859645108],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -78.75
    },
    {
      t: 'box',
      near: 1,
      at: [7.571662364712939,1.4,-1.5060972859645096],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -101.24999999999999
    },
    {
      t: 'box',
      near: 1,
      at: [6.4189454069756495,1.4,-4.289002198911327],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -123.74999999999999
    },
    {
      t: 'box',
      near: 1,
      at: [4.289002198911328,1.4,-6.4189454069756495],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -146.25000000000003
    },
    {
      t: 'box',
      near: 1,
      at: [1.5060972859645128,1.4,-7.571662364712939],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -168.74999999999997
    },
    {
      t: 'box',
      near: 1,
      at: [-1.506097285964511,1.4,-7.571662364712939],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -191.25000000000003
    },
    {
      t: 'box',
      near: 1,
      at: [-4.289002198911327,1.4,-6.41894540697565],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -213.74999999999997
    },
    {
      t: 'box',
      near: 1,
      at: [-6.418945406975649,1.4,-4.289002198911328],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -236.25000000000003
    },
    {
      t: 'box',
      near: 1,
      at: [-7.571662364712938,1.4,-1.5060972859645132],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -258.75
    },
    {
      t: 'box',
      near: 1,
      at: [-7.571662364712939,1.4,1.5060972859645105],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -281.25
    },
    {
      t: 'box',
      near: 1,
      at: [-6.41894540697565,1.4,4.2890021989113265],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -303.75
    },
    {
      t: 'box',
      near: 1,
      at: [-4.289002198911328,1.4,6.418945406975649],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -326.25
    },
    {
      t: 'box',
      near: 1,
      at: [-1.5060972859645136,1.4,7.571662364712938],
      size: [0.75,31.8,0.26],
      slot: 'wall',
      color: 'b79069',
      deg: -348.75
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'iron', h: 1.6, d: -0.25 },
    { t: 'box', at: [0,0,7.75], size: [3,4.6,0.5], slot: 'trim', deg: 0 },
    { t: 'box', at: [0,0,7.95], size: [1.8,3.4,0.2], slot: 'trim', color: '4a3020', deg: 0 },
    { t: 'box', at: [0,4.6,7.75], size: [2,1.6,0.4], slot: 'trim', deg: 0 },
    { t: 'box', at: [0,27,7.9], size: [2.4,4.6,0.16], slot: 'trim', color: 'd8ccb4', deg: 0 }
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
