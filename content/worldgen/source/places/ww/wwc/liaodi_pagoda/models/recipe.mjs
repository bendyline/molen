// Liaodi Pagoda: The Liaodi Pagoda of Dingzhou: an eleven-storey octagonal brick pagoda, whitewashed, tapering to a rounded profile, with dark corbelled eaves at every storey, arched doorways on the four main sides, carved blind windows between, a tall first storey on a stone platform and a lotus-and-ball finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liaodi_pagoda',
  title: 'Liaodi Pagoda',
  anchor: [114.9966345,38.5103418],
  heading: 17,
  description: 'The Liaodi Pagoda of Dingzhou: an eleven-storey octagonal brick pagoda, whitewashed, tapering to a rounded profile, with dark corbelled eaves at every storey, arched doorways on the four main sides, carved blind windows between, a tall first storey on a stone platform and a lotus-and-ball finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.47,11.59],[5.15,11.1],[11.54,4.01],[11.26,-5.67],[4.18,-12.06],[-5.51,-11.79],[-11.9,-4.71],[-11.62,4.99]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e0d2', trim: 'cfc5b2', roof: '665d55', base: 'a7a39a', glass: '3a241c', door: '8a2a20', gold: '8a7a52' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      grow: 1.2,
      h: 1.6,
      floors: 1,
      face: 'blank',
      color: 'a7a39a',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.4,
      y: 1.6,
      h: 13.4,
      floors: [9.4,4],
      faces: {
        "0": {
          style: 'arched',
          n: 1,
          w: 1.7,
          h: 0.5,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c',
          rows: { "1": 'blank' }
        },
        "1": 'blank',
        "2": {
          style: 'arched',
          n: 1,
          w: 1.7,
          h: 0.5,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c',
          rows: { "1": 'blank' }
        },
        "3": 'blank',
        "4": {
          style: 'arched',
          n: 1,
          w: 1.7,
          h: 0.5,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c',
          rows: { "1": 'blank' }
        },
        "5": 'blank',
        "6": {
          style: 'arched',
          n: 1,
          w: 1.7,
          h: 0.5,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c',
          rows: { "1": 'blank' }
        },
        "7": 'blank'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: 0.22999999999999998,
      y: 14.649999999999999,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.9999999999999999,
      y: 15.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -1.3,
      y: 15,
      h: 6.6,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.625,
      y: 21.25,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.19999999999999996,
      y: 21.7,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -1.6,
      y: 21.8,
      h: 6.8999999999999995,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.7, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.6,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -0.9475000000000001,
      y: 28.05,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.15000000000000013,
      y: 28.5,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -1.9,
      y: 28.6,
      h: 6.699999999999999,
      floors: 1,
      faces: {
        "0": {
          style: 'arched',
          n: 1,
          w: 1.6199999999999999,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.51,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": {
          style: 'arched',
          n: 1,
          w: 1.6199999999999999,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.51,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": {
          style: 'arched',
          n: 1,
          w: 1.6199999999999999,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.51,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": {
          style: 'arched',
          n: 1,
          w: 1.6199999999999999,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.51,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.2745,
      y: 34.650000000000006,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.51,
      y: 35.1,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -2.25,
      y: 35.2,
      h: 6.5,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.54, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.4200000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.54, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.4200000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.54, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.4200000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.54, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.4200000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -1.6515,
      y: 41.050000000000004,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.9199999999999999,
      y: 41.5,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -2.65,
      y: 41.6,
      h: 6.3,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.46, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.33,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.46, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.33,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.46, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.33,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.46, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.33,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -2.0785,
      y: 47.25000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.38,
      y: 47.7,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -3.1,
      y: 47.800000000000004,
      h: 6.1,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.38, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.2400000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.38, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.2400000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.38, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.2400000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.38, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.2400000000000002,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -2.5555000000000003,
      y: 53.25000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.8900000000000001,
      y: 53.7,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -3.6,
      y: 53.800000000000004,
      h: 5.8999999999999995,
      floors: 1,
      faces: {
        "0": {
          style: 'arched',
          n: 1,
          w: 1.2999999999999998,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.1500000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": {
          style: 'arched',
          n: 1,
          w: 1.2999999999999998,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.1500000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": {
          style: 'arched',
          n: 1,
          w: 1.2999999999999998,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.1500000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": {
          style: 'arched',
          n: 1,
          w: 1.2999999999999998,
          h: 0.55,
          sillAt: 0.24,
          surround: 'arch',
          trim: 'b59a7c',
          glass: '3a241c'
        },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.1500000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -3.0825,
      y: 59.050000000000004,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -2.45,
      y: 59.5,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -4.15,
      y: 59.6,
      h: 5.699999999999999,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.22, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 1.06,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.22, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 1.06,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.22, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 1.06,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.22, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 1.06,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -3.6595000000000004,
      y: 64.65,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -3.0600000000000005,
      y: 65.10000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -4.75,
      y: 65.2,
      h: 5.5,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.14, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 0.9700000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.14, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 0.9700000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.14, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 0.9700000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.14, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 0.9700000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -4.2865,
      y: 70.05000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -3.7199999999999998,
      y: 70.50000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    },
    {
      of: 'plan',
      grow: -5.4,
      y: 70.60000000000001,
      h: 5.199999999999999,
      floors: 1,
      faces: {
        "0": { style: 'arched', n: 1, w: 1.06, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "1": {
          style: 'arched',
          n: 1,
          w: 0.8800000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "2": { style: 'arched', n: 1, w: 1.06, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "3": {
          style: 'arched',
          n: 1,
          w: 0.8800000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "4": { style: 'arched', n: 1, w: 1.06, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "5": {
          style: 'arched',
          n: 1,
          w: 0.8800000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        },
        "6": { style: 'arched', n: 1, w: 1.06, h: 0.55, sillAt: 0.24, surround: 'arch', trim: 'b59a7c', glass: '3a241c' },
        "7": {
          style: 'arched',
          n: 1,
          w: 0.8800000000000001,
          h: 0.36,
          sillAt: 0.3,
          head: 'flat',
          surround: 'flat',
          trim: 'b59a7c',
          glass: '9a7864'
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: 'plan',
      grow: -4.963500000000001,
      y: 75.15,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b7aa98',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -4.430000000000001,
      y: 75.60000000000001,
      h: 0.45,
      floors: 1,
      face: 'blank',
      base: false,
      color: '665d55',
      cornice: 'none',
      roof: { type: 'hip', rise: 1.15, color: '665d55' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 4.2, head: 'round', surround: 'arch', color: '8a2a20' },
    { t: 'relief', mass: 1, edge: 0, w: 3.6, y: 4.6, h: 2.2, d: 0.2, color: 'b9a58a' },
    { t: 'balustrade', mass: 5, edges: 'all', y: 0.1, d: 0.25 },
    { t: 'steps', mass: 0, edge: 0, w: 4, h: 1.6, n: 8, out: 2.8 },
    {
      t: 'turned',
      at: [0,0],
      slot: 'wall',
      color: 'b2a48c',
      n: 8,
      layers: [[76.3,2.4],[77.10000000000001,2.2],[77.9,1.1],[78.9,2],[79.7,1],[80.10000000000001,0.5]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: '5c5a52',
      n: 8,
      layers: [[80.10000000000001,0.4],[80.7,1.05],[81.4,0.4],[81.9,0.65],[82.5,0.2],[83.9,0.05]]
    }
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
