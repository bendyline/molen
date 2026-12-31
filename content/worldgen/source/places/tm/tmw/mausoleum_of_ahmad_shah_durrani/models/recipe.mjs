// Mausoleum of Ahmad Shah Durrani: The mausoleum of Ahmad Shah Durrani in Kandahar: an eight-sided tomb of two storeys with a deep pointed niche on every side, slender capped turrets at the corners and a slightly pointed pale turquoise dome on a tall drum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mausoleum_of_ahmad_shah_durrani',
  title: 'Mausoleum of Ahmad Shah Durrani',
  anchor: [65.7072329,31.6196524],
  heading: 0,
  description: 'The mausoleum of Ahmad Shah Durrani in Kandahar: an eight-sided tomb of two storeys with a deep pointed niche on every side, slender capped turrets at the corners and a slightly pointed pale turquoise dome on a tall drum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.47,5.59],[-5.33,13.47],[5.6,13.47],[13.48,5.59],[13.48,-5.6],[5.6,-13.48],[-5.59,-13.48],[-13.47,-5.6]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: {
    wall: 'e9e3d2',
    wall2: 'd5dcd2',
    trim: 'cfd8cc',
    roof: '8fb4b4',
    roof2: '8fb4b4',
    base: 'c9bfa8',
    glass: '39474a',
    door: '2f5446',
    gold: 'c9a24a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'tile_glazed',
    roof2: 'membrane',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      grow: -1.7,
      h: 11,
      floors: 2,
      face: 'blank',
      color: 'dfe2d4',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    { of: 'plan', hidden: true, h: 11, y: 0.02 },
    {
      of: 'plan',
      y: 10.6,
      h: 1.1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      cornerScale: 1,
      roof: { type: 'flat', color: 'd9d2bf', parapet: 0.5, crenel: { w: 0.55, gap: 0.3, h: 0.75, t: 0.3, style: 'pointed' } }
    },
    {
      of: { ring: [[3.24,13.5],[5.59,13.5],[7.26,11.84],[5.84,10.42],[4.71,11.38],[3.24,11.5]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[11.84,7.26],[13.5,5.59],[13.5,3.24],[11.5,3.24],[11.38,4.71],[10.42,5.84]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[13.5,-3.24],[13.5,-5.59],[11.84,-7.26],[10.42,-5.84],[11.38,-4.71],[11.5,-3.24]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[7.26,-11.84],[5.59,-13.5],[3.24,-13.5],[3.24,-11.5],[4.71,-11.38],[5.84,-10.42]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[-3.24,-13.5],[-5.59,-13.5],[-7.26,-11.84],[-5.84,-10.42],[-4.71,-11.38],[-3.24,-11.5]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[-11.84,-7.26],[-13.5,-5.59],[-13.5,-3.24],[-11.5,-3.24],[-11.38,-4.71],[-10.42,-5.84]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[-13.5,3.24],[-13.5,5.59],[-11.84,7.26],[-10.42,5.84],[-11.38,4.71],[-11.5,3.24]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { ring: [[-7.26,11.84],[-5.59,13.5],[-3.24,13.5],[-3.24,11.5],[-4.71,11.38],[-5.84,10.42]] },
      y: 0.02,
      h: 10.62,
      floors: 2,
      face: {
        style: 'islamic',
        bay: 99,
        n: 1,
        w: 0.95,
        h: 0.5,
        head: 'pointed',
        lights: [1,3],
        surround: 'arch',
        sillAt: 0.22,
        edge: 0.3,
        trim: '7fa9b0'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', color: 'd9d2bf' }
    },
    {
      of: { circle: [0,0,10,8,22.5] },
      y: 11.7,
      h: 3.1,
      floors: 1,
      face: { style: 'islamic', bay: 1.9, w: 0.8, h: 0.55, head: 'pointed', lights: [1,2], surround: 'arch', trim: '7fa9b0' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, color: 'd9d2bf', crenel: { w: 0.4, gap: 0.3, h: 0.45, t: 0.22, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: 'all',
      depth: 0,
      thick: 1.7,
      u0: 2.3,
      u1: 8.88,
      n: 1,
      w: 5.2,
      open: 8.9,
      h: 10.62,
      head: 'pointed',
      trim: '7fa9b0',
      color: 'e9e3d2'
    },
    { t: 'window', mass: 0, edge: 0, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 0, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'door', mass: 0, edge: 1, w: 2, h: 3.1, steps: 5, color: '2f5446', surround: 'flat' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 1, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 2, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 2, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 3, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 3,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 3, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 4, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 4,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 4,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 4,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 4, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 5, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 5,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 5,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 5,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 5, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 6, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 6,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 6,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 6,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 6, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'window', mass: 0, edge: 7, y: 0.9, w: 1.5, h: 2.6, head: 'pointed', lights: [2,3], trim: '7fa9b0' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 7,
      x: 3.34,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 7,
      x: 4.89,
      y: 5.2,
      w: 1.15,
      h: 2.3,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 7,
      x: 6.44,
      y: 5.2,
      w: 0.8,
      h: 1.6,
      head: 'pointed',
      lights: [1,2],
      trim: '7fa9b0'
    },
    { near: 2, t: 'relief', mass: 0, edge: 7, y: 4.2, w: 4.9, h: 0.35, d: 0.14, color: '7fa9b0' },
    { t: 'bands', mass: 1, ys: [10.05], h: 0.3, out: 0.07, color: '7fa9b0' },
    { near: 2, t: 'bands', mass: 1, ys: [0.95], h: 0.16, out: 0.1, color: '7fa9b0' },
    {
      t: 'turned',
      at: [5.38,12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [5.38,12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [5.38,12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [5.38,12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [5.38,12.99],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [12.99,5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [12.99,5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [12.99,5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [12.99,5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [12.99,5.38],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [12.99,-5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [12.99,-5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [12.99,-5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [12.99,-5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [12.99,-5.38],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [5.38,-12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [5.38,-12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [5.38,-12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [5.38,-12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [5.38,-12.99],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [-5.38,-12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [-5.38,-12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [-5.38,-12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [-5.38,-12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.38,-12.99],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [-12.99,-5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [-12.99,-5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [-12.99,-5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [-12.99,-5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [-12.99,-5.38],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [-12.99,5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [-12.99,5.38],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [-12.99,5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [-12.99,5.38],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [-12.99,5.38],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [-5.38,12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.72],[19.4,0.5]]
    },
    {
      t: 'turned',
      at: [-5.38,12.99],
      slot: 'wall',
      color: 'e9e3d2',
      n: 12,
      deg: 0,
      layers: [[11.6,0.78],[12.6,0.78],[12.75,0.6],[16.6,0.54],[16.9,0.95],[17.6,0.95],[17.65,0.5],[19.2,0.5],[19.35,0.74],[19.45,0.74]],
      near: 2
    },
    {
      t: 'turned',
      at: [-5.38,12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[19.4,0.5],[20.1,0.68],[21.4,0.02]]
    },
    {
      t: 'turned',
      at: [-5.38,12.99],
      slot: 'roof',
      color: '8fb4b4',
      n: 12,
      deg: 0,
      layers: [[19.45,0.5],[19.75,0.72],[20.1,0.74],[20.5,0.5],[20.9,0.16],[21.5,0.02]],
      near: 2
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.38,12.99],
      n: 12,
      slot: 'trim',
      color: '7fa9b0',
      layers: [[14.4,0.62],[14.45,0.66],[14.75,0.66],[14.8,0.62]]
    },
    {
      t: 'turned',
      at: [9.12,9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.4],[14.6,0.36],[15.75,0.02]]
    },
    {
      t: 'turned',
      at: [9.12,9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 10,
      deg: 0,
      layers: [[11.6,0.5],[14.2,0.42],[14.35,0.62],[14.6,0.62]],
      near: 2
    },
    {
      near: 1,
      t: 'turned',
      at: [9.12,9.12],
      n: 10,
      slot: 'roof',
      color: '8fb4b4',
      layers: [[14.6,0.42],[14.9,0.5],[15.3,0.3],[15.8,0.02]]
    },
    {
      t: 'turned',
      at: [9.12,-9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.4],[14.6,0.36],[15.75,0.02]]
    },
    {
      t: 'turned',
      at: [9.12,-9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 10,
      deg: 0,
      layers: [[11.6,0.5],[14.2,0.42],[14.35,0.62],[14.6,0.62]],
      near: 2
    },
    {
      near: 1,
      t: 'turned',
      at: [9.12,-9.12],
      n: 10,
      slot: 'roof',
      color: '8fb4b4',
      layers: [[14.6,0.42],[14.9,0.5],[15.3,0.3],[15.8,0.02]]
    },
    {
      t: 'turned',
      at: [-9.12,-9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.4],[14.6,0.36],[15.75,0.02]]
    },
    {
      t: 'turned',
      at: [-9.12,-9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 10,
      deg: 0,
      layers: [[11.6,0.5],[14.2,0.42],[14.35,0.62],[14.6,0.62]],
      near: 2
    },
    {
      near: 1,
      t: 'turned',
      at: [-9.12,-9.12],
      n: 10,
      slot: 'roof',
      color: '8fb4b4',
      layers: [[14.6,0.42],[14.9,0.5],[15.3,0.3],[15.8,0.02]]
    },
    {
      t: 'turned',
      at: [-9.12,9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 4,
      deg: 0,
      capBottom: false,
      layers: [[11.6,0.4],[14.6,0.36],[15.75,0.02]]
    },
    {
      t: 'turned',
      at: [-9.12,9.12],
      slot: 'wall',
      color: 'e9e3d2',
      n: 10,
      deg: 0,
      layers: [[11.6,0.5],[14.2,0.42],[14.35,0.62],[14.6,0.62]],
      near: 2
    },
    {
      near: 1,
      t: 'turned',
      at: [-9.12,9.12],
      n: 10,
      slot: 'roof',
      color: '8fb4b4',
      layers: [[14.6,0.42],[14.9,0.5],[15.3,0.3],[15.8,0.02]]
    },
    {
      t: 'cupola',
      at: [0,0],
      y: 14.8,
      r: 7,
      n: 'round',
      drum: 3.6,
      wins: 16,
      head: 'pointed',
      rise: 0.1,
      shape: 'saucer',
      dome: 'e9e3d2',
      color: 'e9e3d2',
      trim: '7fa9b0',
      finial: false
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: 'e3ddca',
      layers: [[18.05,7.02],[18.2,7.6],[18.75,7.6],[18.76,7.25],[18.62,6.85]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof',
      color: '8cc0c9',
      capBottom: false,
      layers: [[18.3,6.7],[19.4,6.95],[20.6,6.85],[21.8,6.4],[23,5.55],[24.1,4.3],[25,2.8],[25.6,1.35],[26,0.45],[26.2,0.12]]
    },
    {
      near: 2,
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: '7fa9b0',
      capBottom: false,
      layers: [[18.7,6.76],[18.75,6.9],[19.3,6.99],[19.35,6.9]]
    },
    { t: 'finial', at: [0,26.1,0], h: 2.6, kind: 'ball', color: 'c9a24a' }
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
