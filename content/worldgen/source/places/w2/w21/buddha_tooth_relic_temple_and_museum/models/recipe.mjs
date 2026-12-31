// Buddha Tooth Relic Temple and Museum: Buddhist temple of 2007 in Singapore's Chinatown in the style of Tang dynasty wooden halls: red posts and cream panels in several storeys with dark turned-up eaves, four corner towers with roof pavilions, and a gate hall on South Bridge Road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'buddha_tooth_relic_temple_and_museum',
  title: 'Buddha Tooth Relic Temple and Museum',
  anchor: [103.84423299,1.28148514],
  heading: 28.88658177,
  description: 'Buddhist temple of 2007 in Singapore\'s Chinatown in the style of Tang dynasty wooden halls: red posts and cream panels in several storeys with dark turned-up eaves, four corner towers with roof pavilions, and a gate hall on South Bridge Road.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[29.8,-5.83],[35.95,-5.81],[36.08,-12.36],[29.93,-12.38]] },
    { ring: [[30.1,11.4],[36.24,11.41],[36.12,5],[29.97,4.98]] }
  ]
};

const design = {
  front: 4,
  ground: false,
  tone: {
    wall: 'a63c2d',
    wall2: 'efe4cf',
    trim: 'efe4cf',
    roof: '5b5753',
    base: 'cfc5b2',
    glass: '47705a',
    door: '7c2f24',
    gold: 'd8a83c'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'tile_ceramic',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { ring: [[-39,-15.6],[-38.9,16.1],[27.3,15.7],[27.3,-15.9]] },
      h: 5.1,
      floors: 1,
      face: {
        style: 'modern',
        bay: 3.6,
        w: 2.2,
        h: 0.5,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: { h: 0.7, out: 0.12 },
      pilasters: { bay: 3.6, w: 0.45, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'simple',
      corniceColor: 'efe4cf',
      roof: { type: 'flat', parapet: 0.8, coping: 'a63c2d' }
    },
    {
      of: {
        ring: [[-22.8,-4],[-17,-4],[-17,3],[-22.8,3],[-22.8,12.2],[-13.4,12.2],[-13.4,10.1],[13.7,10.1],[13.7,13.4],[25,13.4],[25,3.8],[21.4,3.8],[21.4,-2.9],[25,-2.9],[25,-13.9],[13.7,-13.9],[13.7,-8.4],[-13.8,-8.4],[-13.8,-13.4],[-22.8,-13.4]]
      },
      y: 5.05,
      h: 4.3,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.7,
        w: 1.7,
        h: 0.64,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      pilasters: { bay: 2.7, w: 0.34, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.7, lift: 0.7, top: 1.3 }
    },
    {
      of: {
        ring: [[-22.8,-4],[-17,-4],[-17,3],[-22.8,3],[-22.8,12.2],[-13.4,12.2],[-13.4,10.1],[13.7,10.1],[13.7,13.4],[25,13.4],[25,3.8],[21.4,3.8],[21.4,-2.9],[25,-2.9],[25,-13.9],[13.7,-13.9],[13.7,-8.4],[-13.8,-8.4],[-13.8,-13.4],[-22.8,-13.4]]
      },
      grow: -0.3,
      y: 9.6,
      h: 5.6,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.7,
        w: 1.7,
        h: 0.56,
        sillAt: 0.22,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      pilasters: { bay: 2.7, w: 0.34, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.7, lift: 0.7, top: 1.3 }
    },
    {
      of: {
        ring: [[-22.8,-4],[-17,-4],[-17,3],[-22.8,3],[-22.8,12.2],[-13.4,12.2],[-13.4,10.1],[13.7,10.1],[13.7,13.4],[25,13.4],[25,3.8],[21.4,3.8],[21.4,-2.9],[25,-2.9],[25,-13.9],[13.7,-13.9],[13.7,-8.4],[-13.8,-8.4],[-13.8,-13.4],[-22.8,-13.4]]
      },
      y: 16.35,
      h: 0.75,
      grow: 0.75,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'efe4cf',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-22.8,-4],[-17,-4],[-17,3],[-22.8,3],[-22.8,12.2],[-13.4,12.2],[-13.4,10.1],[13.7,10.1],[13.7,13.4],[25,13.4],[25,3.8],[21.4,3.8],[21.4,-2.9],[25,-2.9],[25,-13.9],[13.7,-13.9],[13.7,-8.4],[-13.8,-8.4],[-13.8,-13.4],[-22.8,-13.4]]
      },
      grow: -0.35,
      y: 17,
      h: 5,
      floors: 1,
      face: {
        style: 'modern',
        bay: 2.7,
        w: 1.7,
        h: 0.64,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      pilasters: { bay: 2.7, w: 0.34, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 2, lift: 0.7, top: 1.9 }
    },
    {
      of: { rect: [19.3,8.5,6.4,5.6,0] },
      y: 23.2,
      h: 2.9,
      floors: 1,
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.6,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.9 }
    },
    {
      of: { rect: [19.3,-8.4,6.4,5.6,0] },
      y: 23.2,
      h: 2.9,
      floors: 1,
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.6,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.9 }
    },
    {
      of: { rect: [-18.2,7.6,5,4.8,0] },
      y: 23.2,
      h: 2.1,
      floors: 1,
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.6,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.9 }
    },
    {
      of: { rect: [-18.3,-8.6,5,4.8,0] },
      y: 23.2,
      h: 2.1,
      floors: 1,
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.6,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.9 }
    },
    {
      of: { rect: [-0.8,0.5,8,8,0] },
      y: 23.2,
      h: 2.6,
      floors: 1,
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.6,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.9 }
    },
    {
      of: { rect: [32.8,-0.4,8.4,10,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: 'blank',
      skip: [1],
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.9, lift: 0.6 }
    },
    {
      of: 'part:0',
      y: 0.02,
      h: 7.6,
      floors: [4.6,3],
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.64,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      pilasters: { bay: 6, w: 0.34, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'none',
      roof: { type: 'flared', pitch: 32, over: 1.7, lift: 0.7 }
    },
    {
      of: 'part:1',
      y: 0.02,
      h: 7.6,
      floors: [4.6,3],
      face: {
        style: 'modern',
        bay: 9,
        w: 2.6,
        h: 0.64,
        sillAt: 0.17,
        lights: [3,1],
        surround: 'flat',
        trim: 'efe4cf',
        glass: '47705a',
        frame: 'efe4cf',
        edge: 0.7
      },
      base: false,
      pilasters: { bay: 6, w: 0.34, d: 0.16, color: '7c2f24', slot: 'wall', caps: false },
      cornice: 'none',
      roof: { type: 'flared', pitch: 32, over: 1.7, lift: 0.7 }
    },
    {
      of: { rect: [33,-9.1,7.6,7.9,0] },
      y: 4.4,
      h: 0.5,
      near: 1,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'efe4cf',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [33.1,8.2,7.6,7.9,0] },
      y: 4.4,
      h: 0.5,
      near: 1,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'efe4cf',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { near: 1, t: 'balustrade', mass: 3, edges: 'all', y: 0.7, h: 0.9, color: 'a63c2d' },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: '7c2f24',
      at: [[36.7,0,-4.6,0.6,5,0.6],[36.7,0,-1.7,0.6,5,0.6],[36.7,0,1,0.6,5,0.6],[36.7,0,3.8,0.6,5,0.6]]
    },
    { t: 'boxes', slot: 'door', color: '4d2a22', at: [[31,0.1,-0.4,0.4,4.4,9]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'd8a83c',
      at: [[37.3,5.1,-0.4,0.3,1.1,2.6],[33.4,8.1,-4.2,0.6,1.1,0.9],[33.4,8.1,3.4,0.6,1.1,0.9]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '4866b0',
      faces: [[[37.25,3.3,3.2],[37.25,3.3,2.32],[37.25,4.5,2.32],[37.25,4.5,3.2]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0b23c',
      faces: [[[37.25,3.3,2.3],[37.25,3.3,1.42],[37.25,4.5,1.42],[37.25,4.5,2.3]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c33a35',
      faces: [[[37.25,3.3,1.4],[37.25,3.3,0.52],[37.25,4.5,0.52],[37.25,4.5,1.4]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f2efe6',
      faces: [[[37.25,3.3,0.5],[37.25,3.3,-0.38],[37.25,4.5,-0.38],[37.25,4.5,0.5]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd9822b',
      faces: [[[37.25,3.3,-0.4],[37.25,3.3,-1.28],[37.25,4.5,-1.28],[37.25,4.5,-0.4]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '4866b0',
      faces: [[[37.25,3.3,-1.3],[37.25,3.3,-2.18],[37.25,4.5,-2.18],[37.25,4.5,-1.3]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0b23c',
      faces: [[[37.25,3.3,-2.2],[37.25,3.3,-3.08],[37.25,4.5,-3.08],[37.25,4.5,-2.2]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c33a35',
      faces: [[[37.25,3.3,-3.1],[37.25,3.3,-3.98],[37.25,4.5,-3.98],[37.25,4.5,-3.1]]]
    },
    { near: 1, t: 'finial', at: [19.3,29,8.5], h: 1.3, kind: 'ball', color: 'd8a83c' },
    { near: 1, t: 'finial', at: [19.3,29,-8.4], h: 1.3, kind: 'ball', color: 'd8a83c' },
    { near: 1, t: 'finial', at: [-0.8,29.4,0.5], h: 1.3, kind: 'ball', color: 'd8a83c' },
    {
      near: 2,
      t: 'rods',
      color: 'c8322b',
      lines: [[[37.1,4.6,-13],[37.1,4.6,-6.5],0.05],[[37.1,4.6,5.6],[37.1,4.6,12],0.05]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,-12.4],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,-11],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,-9.6],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,-8.2],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,-6.8],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,6],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,7.4],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,8.8],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,10.2],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'wall',
      color: 'd23b2c',
      at: [37.1,11.6],
      n: 8,
      layers: [[3.7,0.15],[3.9,0.36],[4.3,0.36],[4.5,0.15]]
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
