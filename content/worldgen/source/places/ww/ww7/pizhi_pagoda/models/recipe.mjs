// Pizhi Pagoda: The Pizhi Pagoda of Lingyan Temple: a nine-storey octagonal brick pagoda with dark bracketed eaves, deepest on the three lower storeys, arched openings and blind windows, a strongly tapering upper shaft and a tall iron spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pizhi_pagoda',
  title: 'Pizhi Pagoda',
  anchor: [116.97769116,36.36333347],
  heading: -90,
  description: 'The Pizhi Pagoda of Lingyan Temple: a nine-storey octagonal brick pagoda with dark bracketed eaves, deepest on the three lower storeys, arched openings and blind windows, a strongly tapering upper shaft and a tall iron spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-2.81,5.23],[2,5.47],[5.13,2.82],[5.37,-2.23],[2.24,-5.35],[-2.57,-5.35],[-5.21,-2.71],[-5.45,2.34]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ab9678', trim: 'c4b598', roof: '63574a', base: '8f887a', glass: '2c2018', door: '2c2018' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    { of: 'plan', grow: 0.5, h: 1, floors: 1, face: 'blank', color: '8f887a', cornice: 'simple', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: 0.45,
      y: 1,
      h: 9.1,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": 'blank',
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": 'blank',
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": 'blank',
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": 'blank'
      },
      base: false,
      color: 'c4b598',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 1.45,
      y: 9.25,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 2.45,
      y: 9.75,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 1.75,
      y: 8.45,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.2,
      y: 10,
      h: 6.699999999999999,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 1.2,
      y: 15.850000000000001,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 2.2,
      y: 16.35,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 1.5,
      y: 15.05,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.1,
      y: 16.6,
      h: 5.8999999999999995,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 0.9,
      y: 21.650000000000002,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 1.9,
      y: 22.150000000000002,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 1.2,
      y: 20.85,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.45,
      y: 22.400000000000002,
      h: 5.1,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 0.27499999999999997,
      y: 26.650000000000002,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 1,
      y: 27.150000000000002,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 0.3,
      y: 25.85,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.85,
      y: 27.400000000000002,
      h: 4.699999999999999,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.125,
      y: 31.25,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.6,
      y: 31.75,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.09999999999999998,
      y: 30.45,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.3,
      y: 32,
      h: 4.3999999999999995,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.5750000000000001,
      y: 35.55,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.1499999999999999,
      y: 36.05,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.55,
      y: 34.75,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.8,
      y: 36.3,
      h: 4.1,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.0750000000000002,
      y: 39.55,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.3500000000000001,
      y: 40.05,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.05,
      y: 38.75,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -2.3,
      y: 40.3,
      h: 3.8000000000000003,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.5749999999999997,
      y: 43.25,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.8499999999999999,
      y: 43.75,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.5499999999999998,
      y: 42.45,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -2.85,
      y: 44,
      h: 3.5,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "2": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "4": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        },
        "6": { style: 'arched', n: 1, w: 1.2, h: 0.55, sillAt: 0.22, surround: 'arch', trim: '9a5a46', glass: '2c2018' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1,
          h: 0.34,
          sillAt: 0.32,
          head: 'flat',
          surround: 'flat',
          trim: 'c4b598',
          glass: '6e5c48'
        }
      },
      base: false,
      color: 'ab9678',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -2.125,
      y: 46.65,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      color: '8a7a64',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.4000000000000001,
      y: 47.15,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'hip', rise: 0.9, color: '63574a' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -2.1,
      y: 45.85,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '63574a',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 3, head: 'round', surround: 'arch' },
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: '8a7a64',
      n: 8,
      layers: [[47.9,1.6],[48.699999999999996,1.3],[49.3,0.6]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: '3e3c38',
      n: 8,
      layers: [[49.3,0.45],[50,0.8],[50.5,0.3],[51,0.65],[51.5,0.25],[52,0.55],[52.5,0.18],[53.4,0.4],[54,0.1],[55.8,0.04]]
    }
  ],
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
