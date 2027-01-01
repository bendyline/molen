// Linji Huguo Chan Temple: Linji Huguo Chan Temple in Taipei: a Japanese-style main hall of reddish timber under a steep dark grey hip-and-gable tile roof, behind a red and yellow street gate with sweeping orange tile roofs, enclosed by yellow monastery buildings with bands of orange tiles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'linji_huguo_chan_temple',
  title: 'Linji Huguo Chan Temple',
  anchor: [121.5209511,25.0725744],
  heading: 158,
  description: 'Linji Huguo Chan Temple in Taipei: a Japanese-style main hall of reddish timber under a steep dark grey hip-and-gable tile roof, behind a red and yellow street gate with sweeping orange tile roofs, enclosed by yellow monastery buildings with bands of orange tiles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26,
    z: -44.8,
    step: 6,
    nx: 10,
    h: [0.7,-0.1,-1.1,-2.1,-3,-3.8,-4.6,-5.2,-5.4,-5.6,1.5,0.7,-0.4,-1.4,-2.4,-3.5,-4.4,-5,-5.3,-5.6,2.4,1.4,0.3,-0.7,-1.7,-2.8,-3.8,-4.6,-5.3,-5.6,3.1,2.1,1.1,0,-1,-2,-3.1,-4.1,-4.9,-5.5,3.8,2.8,1.7,0.6,-0.4,-1.3,-2.6,-3.7,-4.7,-5.3,4.5,3.4,2.3,1.2,0.1,-1,-2.3,-3.5,-4.7,-5.3,4.7,3.8,2.8,1.6,0.4,-0.9,-2.3,-3.6,-4.6,-5.4,4.8,3.8,2.7,1.6,0.6,-0.8,-2.3,-3.6,-4.7,-5.6,4.9,3.8,2.7,1.6,0.3,-1.1,-2.5,-3.8,-4.8,-5.8,4.8,3.7,2.6,1.5,0,-1.6,-3,-4.1,-5,-6.1,4.7,3.4,2.3,1.1,-0.5,-2.1,-3.6,-4.4,-5.2,-6.1,4.5,3.1,1.9,0.5,-0.9,-2.5,-3.7,-4.5,-5.3,-6,3.8,2.6,1.4,0.1,-1.3,-2.8,-3.7,-4.5,-5.3,-5.8,2.9,1.8,0.6,-0.5,-1.7,-2.9,-3.6,-4.4,-5.1,-5.5,2.1,0.9,-0.1,-1.1,-2.2,-3,-3.6,-4.4,-4.8,-5,1.5,0.2,-0.7,-1.7,-2.7,-3.1,-3.6,-4.3,-4.5,-4.6,1,-0.1,-1,-2,-2.8,-3.1,-3.6,-4,-4.3,-4.5]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '8d4f38',
    wall2: 'e3a93c',
    trim: 'c9c3b6',
    roof: '565554',
    roof2: 'bd6a42',
    base: 'b5b0a5',
    glass: '4a3a30',
    door: '5a3426',
    gold: 'd6a637'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'stucco',
    trim: 'stone_granite',
    roof: 'tile_flat',
    roof2: 'tile_glazed',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [4.6,-6.4,14.6,14.6,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.7, w: 1.9, h: 0.52, sillAt: 0.24, lights: [6,3], frame: '6b3c2b', glass: '4a3026' },
      base: { h: 1.1, out: 1.5, color: 'b5b0a5' },
      cornice: 'none',
      corniceColor: '6b3c2b',
      roof: {
        type: 'irimoya',
        over: 2.6,
        lift: 0.7,
        gablet: 0.5,
        rise: 8.6,
        dir: 0,
        color: '565554',
        trim: '4a4948',
        gableColor: '6b4030',
        crest: '4a4948'
      }
    },
    {
      of: { rect: [-12.4,0.8,16.4,79.6,0.4] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.44, lights: [2,2], surround: 'none' },
      faces: {  },
      base: { h: 1, color: 'a9a49a' },
      courses: true,
      cornice: 'simple',
      corniceColor: 'b02d2a',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.6,-29.8,35.6,19,1] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.44, lights: [2,2], surround: 'none' },
      faces: {  },
      base: { h: 1, color: 'a9a49a' },
      courses: true,
      cornice: 'simple',
      corniceColor: 'b02d2a',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [4.8,29.6,22,21.6,0] },
      h: 9.2,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.44, lights: [2,2], surround: 'none' },
      faces: {  },
      base: { h: 1, color: 'a9a49a' },
      courses: true,
      cornice: 'simple',
      corniceColor: 'b02d2a',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-12.4,0.8,16.6,79.8,0.4] },
      y: 6.6,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 2.6,
        top: 0.9,
        over: 1,
        lift: 0.3,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [-0.6,-29.8,35.8,19.2,1] },
      y: 6.6,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 2.8,
        top: 0.95,
        over: 1.1,
        lift: 0.4,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [4.8,29.6,22.2,21.8,0] },
      y: 9.2,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 2.8,
        top: 0.95,
        over: 1.1,
        lift: 0.4,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [16.4,11.1,4.6,5.4,0] },
      y: 0,
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      color: 'b02d2a',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: 'd6a637',
      roof: {
        type: 'irimoya',
        rise: 2.4,
        over: 1.5,
        lift: 1,
        dir: 90,
        crest: true,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [16.4,6.9,4.2,3.6,0] },
      y: 0,
      h: 4.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: 'd6a637',
      roof: {
        type: 'irimoya',
        rise: 1.7,
        over: 1.1,
        lift: 0.7,
        dir: 90,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [16.4,15.3,4.2,3.6,0] },
      y: 0,
      h: 4.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: 'd6a637',
      roof: {
        type: 'irimoya',
        rise: 1.7,
        over: 1.1,
        lift: 0.7,
        dir: 90,
        color: 'bd6a42',
        slot: 'roof2',
        trim: 'd08a55',
        gableColor: 'c83a34',
        cap: 'aaa59c'
      }
    },
    {
      of: { rect: [-12.4,0.8,11.6,74.8,0.4] },
      y: 7.05,
      h: 1.2,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, color: 'a7a39b', slot: 'roof' }
    },
    {
      of: { rect: [-0.6,-29.8,30.8,14.2,1] },
      y: 7.05,
      h: 1.2,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, color: 'a7a39b', slot: 'roof' }
    },
    {
      of: { rect: [4.8,29.6,17.2,16.8,0] },
      y: 9.65,
      h: 1.2,
      near: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, color: 'a7a39b', slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,1,3],
      y: 1.1,
      h: 3.7,
      depth: 1.3,
      inset: 0.2,
      bay: 2.7,
      r: 0.18,
      color: '7a4330',
      beam: 0.4,
      roof: 0
    },
    { t: 'gable', mass: 0, edge: 0, w: 5.6, h: 0.2, rise: 1.9, out: 2.9, back: 3, color: '6b4030' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 4.4, h: 1.02, out: 1.7 },
    { t: 'door', mass: 0, edge: 0, y: 1.1, w: 2.4, h: 3 },
    { t: 'boxes', slot: 'trim', color: '4a3a24', near: 1, at: [[4.6,5.2,2.4,2.6,0.9,0.15]] },
    { t: 'balustrade', mass: 0, edges: [0,1], y: 1.15, d: 1.35, color: 'b5b0a5', near: 1 },
    { t: 'ridge', at: [4.6,-6.4], w: 8.2, y: 13.7, h: 0.75, d: 0.6, tail: 0.5, color: '4a4948', slot: 'roof', near: 1 },
    { t: 'door', mass: 7, edge: 1, w: 3.4, h: 4.4, head: 'round', surround: 'none', color: '3c3a38' },
    { t: 'door', mass: 7, edge: 3, w: 3.4, h: 4.4, head: 'round', surround: 'none', color: '3c3a38' },
    { t: 'door', mass: 8, edge: 1, w: 2.4, h: 3.2, surround: 'none', color: 'a9a7a2' },
    { t: 'door', mass: 8, edge: 3, w: 2.4, h: 3.2, surround: 'none', color: 'a9a7a2' },
    { t: 'door', mass: 9, edge: 1, w: 2.4, h: 3.2, surround: 'none', color: 'a9a7a2' },
    { t: 'door', mass: 9, edge: 3, w: 2.4, h: 3.2, surround: 'none', color: 'a9a7a2' },
    {
      t: 'rods',
      slot: 'wall2',
      color: 'b02d2a',
      lines: [[[18.95,0,8.3],[18.95,5,8.3],0.26],[[13.85,0,8.3],[13.85,5,8.3],0.26]]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: 'b02d2a',
      lines: [[[18.95,0,5.2],[18.95,5,5.2],0.26],[[13.85,0,5.2],[13.85,5,5.2],0.26]]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: 'b02d2a',
      lines: [[[18.95,0,13.9],[18.95,5,13.9],0.26],[[13.85,0,13.9],[13.85,5,13.9],0.26]]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: 'b02d2a',
      lines: [[[18.95,0,17],[18.95,5,17],0.26],[[13.85,0,17],[13.85,5,17],0.26]]
    },
    { t: 'relief', mass: 7, edge: 1, w: 4.6, y: 5.2, h: 0.9, d: 0.1, color: 'd6a637' },
    { t: 'relief', mass: 7, edge: 3, w: 4.6, y: 5.2, h: 0.9, d: 0.1, color: 'd6a637' },
    {
      t: 'wall',
      path: [[18,-39.2],[17.4,-19.6],[18.8,-12],[18.8,4.6]],
      thick: 0.4,
      h: 2.6,
      color: 'a9a49a',
      slot: 'base'
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
