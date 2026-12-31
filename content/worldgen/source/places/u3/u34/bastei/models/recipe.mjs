// Bastei: The Bastei Bridge in Saxon Switzerland, the sandstone footbridge of 1851 that carries the path on seven arches between free-standing rock towers high above the Elbe.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bastei',
  title: 'Bastei',
  anchor: [14.072999909526521,50.96174392142805],
  heading: 0,
  description: 'The Bastei Bridge in Saxon Switzerland, the sandstone footbridge of 1851 that carries the path on seven arches between free-standing rock towers high above the Elbe.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 6,
  ground: false,
  tone: { wall: '8c8070', base: '857b6d', trim: '7d7365', roof: '737f4a', roof2: '737f4a' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_sandstone_raw', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,4,4,0]},"h":1,"hidden":true}],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      deg: -24,
      y: -14,
      w: 76.5,
      h: 51,
      thick: 4.2,
      cornice: 'none',
      arches: [
        { u: 0.07142857142857142, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.21428571428571427, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.35714285714285715, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.5, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.6428571428571429, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.7857142857142857, w: 7.7, h: 47.2, head: 'round' },
        { u: 0.9285714285714286, w: 7.7, h: 47.2, head: 'round' }
      ],
      color: '8e8373'
    },
    {
      t: 'box',
      at: [-0.7727996218440203,37,1.7357363695209416],
      size: [76.5,1.15,0.42],
      deg: -24,
      slot: 'trim',
      color: '847a6b'
    },
    {
      t: 'box',
      at: [0.7727996218440203,37,-1.7357363695209416],
      size: [76.5,1.15,0.42],
      deg: -24,
      slot: 'trim',
      color: '847a6b'
    },
    {
      t: 'rock',
      at: [3,1.4],
      y: -8,
      h: 27,
      w: 12,
      d: 11,
      seed: 2,
      color: '82786a',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]]
    },
    {
      t: 'rock',
      at: [-17,-7.4],
      y: -4,
      h: 28,
      w: 11,
      d: 10,
      seed: 4,
      color: '887d6f',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]]
    },
    {
      t: 'rock',
      at: [19,8.2],
      y: -12,
      h: 28,
      w: 11,
      d: 10,
      seed: 6,
      color: '817669',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      near: 1
    },
    {
      t: 'rock',
      at: [-8,12],
      y: -9,
      h: 38,
      w: 9,
      d: 8,
      seed: 8,
      color: '887e6f',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]]
    },
    {
      t: 'rock',
      at: [-24,-1.5],
      y: -4,
      h: 49,
      w: 10,
      d: 9,
      seed: 10,
      color: '857b6d',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [-41,-18],
      y: 4,
      h: 39,
      w: 17,
      d: 14,
      seed: 12,
      color: '8b8072',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [-42,-4],
      y: -2,
      h: 50,
      w: 12,
      d: 11,
      seed: 14,
      color: '83796a',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [22,-5],
      y: -5,
      h: 52,
      w: 9,
      d: 9,
      seed: 16,
      color: '897f70',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]]
    },
    {
      t: 'rock',
      at: [33,3],
      y: -9,
      h: 45.5,
      w: 9,
      d: 7,
      seed: 18,
      color: '82786a',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]]
    },
    {
      t: 'rock',
      at: [43,19],
      y: -14,
      h: 55,
      w: 15,
      d: 16,
      seed: 20,
      color: '867c6e',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [50,32],
      y: -20,
      h: 64,
      w: 15,
      d: 13,
      seed: 22,
      color: '8b8173',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [3,-35],
      y: 4,
      h: 42,
      w: 13,
      d: 12,
      seed: 24,
      color: '84796b',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [-24,-31],
      y: 12,
      h: 33,
      w: 18,
      d: 15,
      seed: 26,
      color: '887e70',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [-58,-20],
      y: 9,
      h: 33,
      w: 19,
      d: 17,
      seed: 28,
      color: '857b6d',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      top: '767a52'
    },
    {
      t: 'rock',
      at: [26,27],
      y: -22,
      h: 34,
      w: 13,
      d: 12,
      seed: 30,
      color: '817669',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      near: 1
    },
    {
      t: 'rock',
      at: [-28,14],
      y: -14,
      h: 31,
      w: 12,
      d: 11,
      seed: 32,
      color: '887d6f',
      rough: 0.1,
      shape: [[0,1.16],[0.12,1],[0.2,1.04],[0.34,0.88],[0.42,0.99],[0.56,0.88],[0.63,1],[0.78,0.85],[0.85,0.95],[0.95,0.82],[1,0.64]],
      near: 1
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
