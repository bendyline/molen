// Southsea Castle: Southsea Castle at Portsmouth, built for Henry VIII in 1544 against the French: a square stone keep in low angled ramparts with a pointed front to the land and to the sea and a rectangular gun platform either side, and the black and white lighthouse of 1828 on the western platform. The dry moat is left to the terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'southsea_castle',
  title: 'Southsea Castle',
  anchor: [-1.0887282,50.77816994],
  heading: 23.96248897,
  description: 'Southsea Castle at Portsmouth, built for Henry VIII in 1544 against the French: a square stone keep in low angled ramparts with a pointed front to the land and to the sea and a rectangular gun platform either side, and the black and white lighthouse of 1828 on the western platform. The dry moat is left to the terrain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 13,
  ground: false,
  tone: {
    wall: '8c887d',
    wall2: '7e6455',
    trim: 'a39c8c',
    base: '7f796d',
    roof: '9b978d',
    roof2: '6f7a50',
    glass: '3b3a37',
    door: '4a2f28'
  },
  mat: { wall: 'stone_ashlar', wall2: 'brick', trim: 'stone_ashlar', base: 'stone_ashlar', roof: 'gravel', roof2: 'gravel' },
  masses: [
    {
      of: {
        ring: [[-18.4,21.1],[-8.8,31.3],[-6.7,32.7],[-2,34.5],[0.3,34.5],[4.4,33.9],[7.4,32.4],[9,31.3],[18.3,20.9],[35.8,20.8],[35.7,-8.7],[18.2,-8.4],[17.9,-17.1],[-0.7,-35.3],[-16.9,-19.2],[-18.8,-16.5],[-18.8,-8],[-36.2,-7.7],[-36.1,21.4]],
        holes: [
          [[-24.7,12.6],[-24.9,-1.8],[-16.5,-1.8],[-14.2,-2.7],[-11.6,-4.4],[-10.9,-6],[-11,-11.3],[-0.7,-21.7],[9.9,-11.3],[9.8,-6.3],[11.9,-3.5],[13.1,-2.8],[15.7,-1.9],[24.3,-2.2],[24.3,11.8],[12.7,12.3],[11.7,15.6],[9.1,17],[-9.3,16.2],[-12.1,16.4],[-13.4,12.5]]
        ]
      },
      h: 7.4,
      floors: 1,
      face: 'blank',
      courtFace: { bay: 5, w: 1.5, h: 0.42, head: 'round', sillAt: 0.05, surround: 'none', glass: '4a4038' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.1,9.3,18.4,18.8,0] },
      y: 0.02,
      h: 13.2,
      floors: [7,6.2],
      face: {
        bay: 6,
        w: 0.95,
        h: 1.2,
        head: 'flat',
        sillAt: 0.45,
        surround: 'flat',
        trim: 'a39c8c',
        lights: [2,2],
        glass: '3b3a37'
      },
      base: { h: 0.8, out: 0.25 },
      cornice: 'none',
      courses: false,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-0.15,40.4,3.3,11.6,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 90, rise: 0.9 }
    },
    {
      of: { rect: [4.6,13.5,5,6,0] },
      y: 12.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-17.954,20.042],[-8.118,30.493],[-6.215,31.761],[-1.806,33.45],[0.224,33.45],[4.081,32.885],[6.865,31.493],[8.301,30.506],[17.828,19.853],[34.746,19.756],[34.654,-7.632],[17.186,-7.332],[16.865,-16.644],[-0.694,-33.825],[-16.094,-18.52],[-17.75,-16.168],[-17.75,-6.968],[-35.146,-6.668],[-35.054,20.332]],
      closed: true,
      y: 7.380000000000001,
      h: 1.15,
      thick: 2,
      crenel: { w: 7.5, gap: 1.7, h: 0.75 },
      color: '8c887d',
      top: 'a39c8c'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-34.9,0],[-34.9,20.2],[-20,20.1]],
      y: 7.6000000000000005,
      h: 1.5,
      thick: 1,
      color: '7e6455',
      slot: 'wall2'
    },
    { near: 1, t: 'bands', mass: 0, ys: [6.9], h: 0.35, out: 0.12, color: 'a39c8c' },
    {
      t: 'beacon',
      at: [-30.6,8.6],
      y: 7.4,
      deg: 0,
      r: 1.75,
      top: 1.35,
      h: 8.6,
      color: 'e9e8e3',
      marks: [[2,4,"26282a"],[5.7,7.5,"26282a"]],
      gallery: { out: 0.7, style: 'plain', rail: 'iron', color: 'e9e8e3' },
      lantern: { r: 1.05, h: 1.7, sill: 0.5, top: 'dome', roof: '2c2f31', color: '2c2f31' },
      windows: false,
      door: { deg: 90, w: 0.9, h: 2 }
    },
    { t: 'flag', at: [-6,3.4], y: 13.2, h: 9, w: 2.7, color: '3d4a7c' },
    { t: 'door', mass: 0, edge: 13, x: 6, w: 2.4, h: 3.4, head: 'round' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'b5ad9b',
      faces: [[[-4.528,4.5,-32.201],[-6.018,4.5,-30.72],[-6.018,6.4,-30.72],[-4.528,6.4,-32.201]]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '6d5a49', at: [[28,7.45,-4.6,2.6,0.8,1.3,270]] },
    { near: 2, t: 'rods', color: '34383a', lines: [[[28,8.75,-2.9999999999999996],[28,8.9,-6.5],0.3]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '6d5a49', at: [[31,7.45,6,2.6,0.8,1.3,0]] },
    { near: 2, t: 'rods', color: '34383a', lines: [[[29.4,8.75,6],[32.9,8.9,6],0.3]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '6d5a49', at: [[20,7.45,17.5,2.6,0.8,1.3,60]] },
    { near: 2, t: 'rods', color: '34383a', lines: [[[19.2,8.75,16.1143593539449],[20.95,8.9,19.14544826719043],0.3]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '6d5a49', at: [[0,7.45,31,2.6,0.8,1.3,90]] },
    {
      near: 2,
      t: 'rods',
      color: '34383a',
      lines: [[[-9.797174393178826e-17,8.75,29.4],[1.1634144591899854e-16,8.9,32.9],0.3]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '6d5a49', at: [[-28,7.45,17,2.6,0.8,1.3,90]] },
    { near: 2, t: 'rods', color: '34383a', lines: [[[-28,8.75,15.4],[-28,8.9,18.9],0.3]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall2',
      color: '7e6455',
      at: [[13.5,7.4,-13,4,2.2,3.2,45],[-13,7.4,-13.4,4,2.2,3.2,-45]]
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
