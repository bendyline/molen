// Eihei-ji: Eihei-ji: a Zen monastery of dark timber halls with cream walls and large hip-and-gable roofs that climb a wooded slope. The two-storey main gate, the Buddha Hall and the wide Dharma Hall stand one above the other, the monks' hall and the tall kitchen building stand on the two sides, and covered stair corridors join them. Below stands the small imperial gate with its curved gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eihei_ji',
  title: 'Eihei-ji',
  anchor: [136.3568397,36.0561412],
  heading: -0.030067,
  description: 'Eihei-ji: a Zen monastery of dark timber halls with cream walls and large hip-and-gable roofs that climb a wooded slope. The two-storey main gate, the Buddha Hall and the wide Dharma Hall stand one above the other, the monks\' hall and the tall kitchen building stand on the two sides, and covered stair corridors join them. Below stands the small imperial gate with its curved gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e6ddca',
    wall2: '5a4536',
    trim: 'cfcabd',
    base: 'a49c8e',
    roof: '5f6468',
    roof2: '86635b',
    glass: 'cfc6b2',
    door: '46352a',
    gold: 'cfa64c'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'wood_vertical',
    trim: 'plaster_lime',
    base: 'stone_granite',
    roof: 'tile_ceramic',
    roof2: 'metal_copper'
  },
  masses: [
    {
      of: { rect: [0,0,17.6,17.4,0] },
      y: 0.8,
      h: 4.9,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', top: 2.2, over: 2.3, lift: 0.6, trim: 'cfcabd' }
    },
    {
      of: { rect: [0,0,11.8,11.6,0] },
      y: 7,
      h: 3.6,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.4,
        sillAt: 0.3,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6, over: 2.8, lift: 0.9, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [2.5,-55,34,24,0] },
      y: 14,
      h: 6.4,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 11, over: 2.6, lift: 0.9, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [2.9,28.7,15.2,6.2,0] },
      y: 1.2,
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { bay: 99, n: 5, w: 2.3, h: 0.76, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '2b2320' },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', top: 1.3, over: 1.6, lift: 0.4, trim: 'cfcabd' }
    },
    {
      of: { rect: [2.9,28.7,13.4,4.8,0] },
      y: 8,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { bay: 99, n: 5, w: 1.7, h: 0.56, sillAt: 0.2, lights: [2,1], surround: 'none', glass: 'd9cfb9' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 2.2, lift: 0.8, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [0.6,17.6,7.4,3.6,0] },
      near: 2,
      y: -0.3,
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { bay: 99, n: 3, w: 1.7, h: 0.74, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '2b2320' },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.8, over: 1.4, lift: 0.5, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-32,20,21.6,27.4,0] },
      y: -1.8,
      h: 5.2,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 8.6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [34.8,9.2,14.4,40.6,0] },
      y: 5.8,
      h: 9.6,
      floors: 3,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.2,
        h: 0.5,
        sillAt: 0.26,
        lights: [4,2],
        frame: '5a4536',
        glass: 'bdb6a6',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-15.3,3.5,4.2,12,0] },
      y: -0.2,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [-15.3,-8.6,4.2,12,0] },
      y: 2,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [-15.3,-20.7,4.2,12,0] },
      y: 5,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [-15.3,-32.8,4.2,12,0] },
      y: 8.6,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [18.6,3.5,4.2,12,0] },
      y: 1.2,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [18.6,-8.6,4.2,12,0] },
      y: 3.6,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [18.6,-20.7,4.2,12,0] },
      y: 7,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [18.6,-32.8,4.2,12,0] },
      y: 11,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [1.6,-20.9,29,4.2,0] },
      y: 4,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 1
    },
    {
      of: { rect: [-12.4,28.6,13,4.4,0] },
      y: -1,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.8, trim: 'cfcabd' }
    },
    {
      of: { rect: [18.4,28.6,13,4.4,0] },
      y: 2.6,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.8, trim: 'cfcabd' }
    },
    {
      of: { rect: [23.4,19,3.4,12.8,0] },
      y: 4.6,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.8, trim: 'cfcabd' },
      near: 2
    },
    {
      of: { rect: [-28.2,48.8,28,5,0] },
      y: -1.2,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 2,
        h: 0.5,
        sillAt: 0.32,
        lights: [6,1],
        frame: '5a4536',
        glass: '6d5d50',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.8, trim: 'cfcabd' }
    },
    {
      of: { rect: [-55.9,-24.3,12.8,13,0] },
      y: 4.8,
      h: 5,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-69.6,-8.3,15.8,11.6,0] },
      y: -0.2,
      h: 4.6,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.8, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-39.6,-45.8,19.6,8.4,0] },
      y: 11.2,
      h: 4.6,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.8, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-22.7,-51.5,6,8,0] },
      y: 12.6,
      h: 3.8,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.8, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' },
      near: 2
    },
    {
      of: { rect: [-72.2,-24.6,7.6,7.2,0] },
      y: 4.6,
      h: 3.8,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' },
      near: 2
    },
    {
      of: { rect: [-73.3,25.7,20.4,20.6,0] },
      y: -9.4,
      h: 7.4,
      floors: 2,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 7, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-53,27.7,13.4,12.6,0] },
      y: -6.2,
      h: 4.6,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [46.4,-38.5,20.4,24,0] },
      y: 24,
      h: 6,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 7.6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [39,-61.9,13.4,13.2,0] },
      y: 27.6,
      h: 5,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [65.4,-61.4,18,13.6,0] },
      y: 37.4,
      h: 5,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [55.5,0.2,12,36.6,0] },
      y: 15.6,
      h: 5.4,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [35,-20,16,5.4,0] },
      y: 10.4,
      h: 4,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.8, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' },
      near: 2
    },
    {
      of: { rect: [-1.7,50.8,20.6,13.8,0] },
      y: 4,
      h: 5.2,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 3.2,
        w: 2.3,
        h: 0.62,
        sillAt: 0.06,
        lights: [4,4],
        frame: '5a4536',
        glass: 'cfc6b2',
        surround: 'none'
      },
      pilasters: { bay: 3.2, w: 0.34, d: 0.14, y: 0.4, under: 0.1, caps: false, color: '5a4536' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6, over: 2, lift: 0.7, gablet: 0.42, gableColor: 'e9e2d2', trim: 'cfcabd' }
    },
    {
      of: { rect: [-27,66,5.6,3.4,0] },
      y: 3,
      h: 4.3,
      floors: 1,
      slot: 'wall2',
      face: { bay: 99, n: 1, w: 3.2, h: 0.74, sillAt: 0.02, lights: [2,1], surround: 'none', glass: '33261f' },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', slot: 'roof2', rise: 2.7, over: 1.6, lift: 0.35, gablet: 0.42, trim: '5d4a3c' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'base',
      at: [[2.9,-7.8,28.7,16.8,9.02,7.800000000000001,0],[-27,-6,66,7.199999999999999,9.02,5,0],[0,-8.2,0,19.200000000000003,9.02,19,0],[2.5,5,-55,35.6,9.02,25.6,0],[-32,-10.8,20,23.200000000000003,9.02,29,0],[34.8,-3.2,9.2,16,9.02,42.2,0],[-12.4,-10,28.6,13.2,9.02,4.6000000000000005,0],[18.4,-6.4,28.6,13.2,9.02,4.6000000000000005,0],[-28.2,-10.2,48.8,28.200000000000003,9.02,5.2,0],[-55.9,-4.2,-24.3,14.4,9.02,14.6,0],[-69.6,-9.2,-8.3,17.400000000000002,9.02,13.2,0],[-39.6,2.1999999999999993,-45.8,21.200000000000003,9.02,10,0],[-73.3,-18.4,25.7,22,9.02,22.200000000000003,0],[-53,-15.2,27.7,15,9.02,14.2,0],[46.4,15,-38.5,22,9.02,25.6,0],[39,18.6,-61.9,15,9.02,14.799999999999999,0],[65.4,28.4,-61.4,19.6,9.02,15.2,0],[55.5,6.6,0.2,13.6,9.02,38.2,0],[-1.7,-5,50.8,22.200000000000003,9.02,15.4,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      at: [[-15.3,-9.2,3.5,4.4,9.02,12.2,0],[-15.3,-7,-8.6,4.4,9.02,12.2,0],[-15.3,-4,-20.7,4.4,9.02,12.2,0],[-15.3,-0.40000000000000036,-32.8,4.4,9.02,12.2,0],[18.6,-7.8,3.5,4.4,9.02,12.2,0],[18.6,-5.4,-8.6,4.4,9.02,12.2,0],[18.6,-2,-20.7,4.4,9.02,12.2,0],[18.6,2,-32.8,4.4,9.02,12.2,0],[1.6,-5,-20.9,29.200000000000003,9.02,4.4,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      at: [[23.4,-4.4,19,3.6,9.02,13,0],[-22.7,3.5999999999999996,-51.5,7.6,9.02,9.6,0],[-72.2,-4.4,-24.6,9.2,9.02,8.8,0],[35,1.4000000000000004,-20,17.6,9.02,7,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      at: [[2.5,5,-41.6,6,9,0.62,0],[2.5,5,-41,6,8.44,0.62,0],[2.5,5,-40.4,6,7.88,0.62,0],[2.5,5,-39.800000000000004,6,7.32,0.62,0],[2.5,5,-39.2,6,6.76,0.62,0],[2.5,5,-38.6,6,6.199999999999999,0.62,0],[2.5,5,-38,6,5.64,0.62,0],[2.5,5,-37.4,6,5.08,0.62,0],[-27,-1,68.8,3.4,3.84,0.72,0],[-27,-1,69.5,3.4,3.68,0.72,0],[-27,-1,70.2,3.4,3.52,0.72,0],[-27,-1,70.89999999999999,3.4,3.36,0.72,0],[-27,-1,71.6,3.4,3.2,0.72,0],[-27,-1,72.3,3.4,3.04,0.72,0]]
    },
    { near: 1, t: 'balustrade', mass: 4, edges: 'all', y: 0.1, d: 0.9, h: 0.9, kind: 'wood', color: '5a4536' },
    {
      t: 'front',
      near: 1,
      mass: 34,
      edge: 0,
      y: 4.2,
      w: 4.6,
      h: 1.5,
      shape: 'ogee',
      out: 1.7,
      thick: 0.7,
      color: '5d463a'
    },
    { near: 1, t: 'wall', path: [[-31.4,66],[-39,66]], y: 0.6, h: 4.4, thick: 0.4, slot: 'wall', color: 'e6ddca' },
    { near: 1, t: 'wall', path: [[-22.6,66],[-15,66]], y: 0.6, h: 4.4, thick: 0.4, slot: 'wall', color: 'e6ddca' },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '6a4f49',
      at: [[-35.3,4.96,66,7.7,0.3,1.1,0],[-18.7,4.96,66,7.7,0.3,1.1,0]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-31,71],
      slot: 'base',
      n: 6,
      layers: [[2,0.8],[3.4,0.7],[3.5,0.24],[4.6,0.24],[4.8,0.55],[5.5,0.55],[5.6,0.85],[6.1,0.1]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-23,71],
      slot: 'base',
      n: 6,
      layers: [[2,0.8],[3.4,0.7],[3.5,0.24],[4.6,0.24],[4.8,0.55],[5.5,0.55],[5.6,0.85],[6.1,0.1]]
    },
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 3.4, color: '46352a' },
    { t: 'door', mass: 2, edge: 0, w: 4.6, h: 4.2, color: '46352a' },
    { t: 'door', mass: 6, edge: 0, w: 3, h: 3.2, color: '46352a' },
    { t: 'door', mass: 7, edge: 0, w: 3, h: 3.2, color: '46352a' },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '54595d',
      at: [[0,16.5,0,5,0.6,0.6,0],[2.5,31.3,-55,15,0.7,0.7,0],[2.9,15.5,28.7,9,0.45,0.45,0]]
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
