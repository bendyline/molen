// Kusatsu Onsen: The Yubatake, the hot-water field in the middle of Kusatsu: spring water fills a stone-edged pool, runs down seven long wooden troughs to cool, and falls over a rock face into a green pool; the timbered Netsu no Yu bath house stands beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kusatsu_onsen',
  title: 'Kusatsu Onsen',
  anchor: [138.59672854,36.62294075],
  heading: -62,
  description: 'The Yubatake, the hot-water field in the middle of Kusatsu: spring water fills a stone-edged pool, runs down seven long wooden troughs to cool, and falls over a rock face into a green pool; the timbered Netsu no Yu bath house stands beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.44,13.33],[1.46,13.72],[1.9,9.95],[-4.22,9.68]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 5,
  deg: 0,
  tone: {
    wall: '9a9a94',
    wall2: 'ece6d8',
    trim: '8a8b86',
    roof: '6b5a4c',
    roof2: '9fc4b4',
    base: '8b8a84',
    glass: '4c4138',
    door: '5a4030',
    metal: '6b5138'
  },
  mat: {
    wall: 'stone_ashlar',
    wall2: 'plaster_lime',
    trim: 'stone_granite',
    roof: 'shingle_cedar',
    roof2: 'membrane',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: {
        ring: [[-36.5,3],[-36,-3],[-32.5,-7.5],[-24,-10],[-12,-9.6],[-2,-9.3],[8,-8.5],[17.4,-7],[18,6.6],[8,8.2],[-4,8.6],[-14,9.6],[-24,10.2],[-32.5,7.6]]
      },
      h: 1.35,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'b9c2a8', slot: 'roof2' }
    },
    {
      of: { ring: [[-36.5,3],[-36,-3],[-32.5,-7.5],[-24,-10],[-14.5,-9.7],[-14,9.6],[-24,10.2],[-32.5,7.6]] },
      h: 1.95,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '9d9c94' }
    },
    {
      of: { ring: [[-35,2.4],[-34.6,-2.6],[-31.6,-6.2],[-24,-8.6],[-16,-8.4],[-16,8.2],[-24,8.8],[-31.8,6.2]] },
      y: 1.9,
      h: 0.14,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', color: '8fc0b4', slot: 'roof2' }
    },
    {
      of: { ring: [[18.4,-6.6],[24,-7.6],[30,-6.4],[33.4,-2],[33.4,3],[30,7],[24,8],[18.4,6.4]] },
      h: 0.01,
      y: -1.72,
      hidden: true
    },
    {
      of: { rect: [-36.8,-19.4,20.6,11.4,1] },
      y: -0.4,
      h: 6.9,
      floors: [3.8,3.1],
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.55, w: 1.8, h: 0.56, sillAt: 0.2, glass: '4c4138', frame: '6b4a36' },
      cornice: 'eaves',
      corniceColor: '6b4a36',
      pilasters: { bay: 2.55, w: 0.26, d: 0.12, color: '6b4a36', caps: false, under: 0 },
      roof: {
        type: 'irimoya',
        rise: 5,
        over: 1.5,
        lift: 0.1,
        gablet: 0.6,
        color: '6d5143',
        trim: '6b4a36',
        gableColor: 'ece6d8'
      }
    },
    {
      of: { rect: [-36.4,-12.6,8.4,4.6,1] },
      y: -0.4,
      h: 6.2,
      floors: [3.6,2.6],
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.8, h: 0.6, glass: '4c4138', frame: '6b4a36' },
      pilasters: { bay: 2.4, w: 0.26, d: 0.12, color: '6b4a36', caps: false, under: 0 },
      roof: { type: 'gable', dir: 91, rise: 3.6, over: 1, color: '6d5143', trim: '6b4a36', gableColor: 'ece6d8' }
    },
    {
      of: 'plan',
      y: 3.2,
      h: 0.3,
      floors: 1,
      slot: 'trim',
      color: '6b5138',
      face: 'blank',
      roof: { type: 'gable', pitch: 28, over: 0.9, color: '6d5143', gableColor: '6b5138' }
    }
  ],
  parts: [
    { t: 'box', at: [1,0.4,-6.6], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,-6.6], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,-4.449999999999999], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,-4.449999999999999], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,-2.3], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,-2.3], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,-0.15000000000000036], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,-0.15000000000000036], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,2], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,2], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,4.15], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,4.15], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    { t: 'box', at: [1,0.4,6.299999999999999], size: [32,1.75,1.35], slot: 'trim', color: 'a08a68' },
    { t: 'box', at: [1.1,2,6.299999999999999], size: [32,0.22,0.95], slot: 'roof2', color: 'b8d3c4' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '7e6b50',
      at: [[-12,1.4,-0.15,0.3,0.95,15.4],[-5.6,1.4,-0.15,0.3,0.95,15.4],[0.8000000000000007,1.4,-0.15,0.3,0.95,15.4],[7.200000000000003,1.4,-0.15,0.3,0.95,15.4],[13.600000000000001,1.4,-0.15,0.3,0.95,15.4]]
    },
    { t: 'box', at: [-15.4,1.2,-0.1], size: [0.8,1.5,17], slot: 'trim', color: '94805f' },
    {
      t: 'prism',
      of: { ring: [[18.4,-6.6],[24,-7.6],[30,-6.4],[33.4,-2],[33.4,3],[30,7],[24,8],[18.4,6.4]], grow: -0.3 },
      y: -2.4,
      h: 0.75,
      color: '7f8078',
      slot: 'base',
      top: '5fa58c',
      topSlot: 'roof2'
    },
    { t: 'rock', at: [18.9,-5.4], y: -2.2, w: 3, d: 2.6, h: 3.8, shape: 'boulder', seed: 3, rough: 0.1, color: '8f8a76' },
    {
      t: 'rock',
      at: [19.2,-2.7],
      y: -2.2,
      w: 2.6,
      d: 2.6,
      h: 3.4,
      shape: 'boulder',
      seed: 4,
      rough: 0.1,
      color: 'a39c7e'
    },
    {
      t: 'rock',
      at: [19.3,0.2],
      y: -2.2,
      w: 2.8,
      d: 2.8,
      h: 3.6,
      shape: 'boulder',
      seed: 5,
      rough: 0.1,
      color: '9a9682'
    },
    { t: 'rock', at: [19,3], y: -2.2, w: 2.6, d: 2.6, h: 3.5, shape: 'boulder', seed: 6, rough: 0.1, color: '8f8a76' },
    {
      t: 'rock',
      at: [18.8,5.4],
      y: -2.2,
      w: 2.8,
      d: 2.6,
      h: 3.9,
      shape: 'boulder',
      seed: 7,
      rough: 0.1,
      color: 'a39c7e'
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,-6.65],[17.4,2.05,-5.75],[20.4,1.35,-5.7],[20.4,1.35,-6.7]],
        [[20.4,1.35,-6.7],[20.4,1.35,-5.7],[21.4,-1.75,-5.55],[21.4,-1.75,-6.8500000000000005]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,-4.6000000000000005],[17.4,2.05,-3.7],[20.799999999999997,1.35,-3.6500000000000004],[20.799999999999997,1.35,-4.65]],
        [[20.799999999999997,1.35,-4.65],[20.799999999999997,1.35,-3.6500000000000004],[21.9,-1.75,-3.5000000000000004],[21.9,-1.75,-4.800000000000001]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,-2.5500000000000007],[17.4,2.05,-1.6500000000000006],[20.4,1.35,-1.6000000000000005],[20.4,1.35,-2.6000000000000005]],
        [[20.4,1.35,-2.6000000000000005],[20.4,1.35,-1.6000000000000005],[21.4,-1.75,-1.4500000000000006],[21.4,-1.75,-2.7500000000000004]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,-0.5000000000000007],[17.4,2.05,0.3999999999999993],[20.799999999999997,1.35,0.4499999999999993],[20.799999999999997,1.35,-0.5500000000000007]],
        [[20.799999999999997,1.35,-0.5500000000000007],[20.799999999999997,1.35,0.4499999999999993],[21.9,-1.75,0.5999999999999993],[21.9,-1.75,-0.7000000000000007]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,1.5499999999999992],[17.4,2.05,2.4499999999999993],[20.4,1.35,2.499999999999999],[20.4,1.35,1.4999999999999991]],
        [[20.4,1.35,1.4999999999999991],[20.4,1.35,2.499999999999999],[21.4,-1.75,2.649999999999999],[21.4,-1.75,1.3499999999999992]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,3.5999999999999996],[17.4,2.05,4.5],[20.799999999999997,1.35,4.55],[20.799999999999997,1.35,3.55]],
        [[20.799999999999997,1.35,3.55],[20.799999999999997,1.35,4.55],[21.9,-1.75,4.7],[21.9,-1.75,3.4]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: 'e6f0ec',
      faces: [
        [[17.4,2.05,5.649999999999999],[17.4,2.05,6.549999999999999],[20.4,1.35,6.599999999999999],[20.4,1.35,5.599999999999999]],
        [[20.4,1.35,5.599999999999999],[20.4,1.35,6.599999999999999],[21.4,-1.75,6.749999999999999],[21.4,-1.75,5.449999999999998]]
      ]
    },
    {
      t: 'wall',
      path: [[18.4,-6.6],[24,-7.6],[30,-6.4],[33.4,-2],[33.4,3],[30,7],[24,8],[18.4,6.4]],
      y: -2.2,
      h: 1.55,
      thick: 0.5,
      closed: true,
      color: 'a2a19a',
      top: 'b4b3ab'
    },
    { t: 'balustrade', mass: 1, edges: [0,1,3,4,5,6,7], kind: 'stone', y: 1.95, d: -0.12, color: 'b4b3ab' },
    {
      t: 'colonnade',
      mass: 6,
      edges: 'all',
      y: -3.1,
      h: 3,
      depth: 0.1,
      inset: 0.2,
      bay: 3,
      r: 0.11,
      beam: 0.16,
      roof: 0,
      color: '6b5138'
    },
    {
      t: 'turned',
      near: 1,
      at: [24.5,-9.6],
      slot: 'trim',
      color: 'a9a8a0',
      n: 6,
      layers: [[-3,0.7],[-2.4,0.5],[-2.3,0.24],[-1,0.24],[-0.9,0.6],[-0.3,0.5],[-0.2,0.95],[0.5,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [24.5,10],
      slot: 'trim',
      color: 'a9a8a0',
      n: 6,
      layers: [[-1.8,0.7],[-1.2,0.5],[-1.1,0.24],[0.2,0.24],[0.3,0.6],[0.9,0.5],[1,0.95],[1.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6,-11.6],
      slot: 'trim',
      color: 'a9a8a0',
      n: 6,
      layers: [[0.6,0.7],[1.2,0.5],[1.3,0.24],[2.6,0.24],[2.7,0.6],[3.3,0.5],[3.4,0.95],[4.1,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-37.5,8.6],
      slot: 'trim',
      color: 'a9a8a0',
      n: 6,
      layers: [[1.2,0.7],[1.8,0.5],[1.9,0.24],[3.2,0.24],[3.3,0.6],[3.9,0.5],[4,0.95],[4.7,0.1]]
    },
    {
      t: 'canopy',
      near: 1,
      mass: 5,
      edge: 0,
      w: 5.6,
      depth: 1.8,
      y: 3.2,
      thick: 0.25,
      color: '6d5143',
      posts: 2,
      postColor: '6b4a36'
    }
  ],
  eastern: 'jp'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
