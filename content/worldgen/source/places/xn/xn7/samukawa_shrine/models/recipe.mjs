// Samukawa Shrine: Principal shrine of old Sagami Province: a two-storey gate and roofed corridors enclose a court before a broad worship hall, with the sanctuary behind; all with pale green copper roofs on unpainted wood.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samukawa_shrine',
  title: 'Samukawa Shrine',
  anchor: [139.383156,35.3794129],
  heading: -0.479338,
  description: 'Principal shrine of old Sagami Province: a two-storey gate and roofed corridors enclose a court before a broad worship hall, with the sanctuary behind; all with pale green copper roofs on unpainted wood.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.2,
    z: -57,
    step: 6,
    nx: 11,
    h: [-0.4,0.4,0.8,1.4,1.8,2.3,2.8,2.4,1.9,1.5,0.8,-0.5,0.3,0.8,1.5,2.1,2.6,2.9,2.8,2.4,2.1,1.6,-0.7,0,0.6,1.4,2,2.4,2.7,3,2.7,2.2,1.5,-0.7,-0.1,0.5,1.2,1.8,2.2,2.5,2.7,2.4,1.7,1,-0.5,0.1,0.6,1.1,1.7,2,2,2,1.8,1.2,0.5,-0.3,0.2,0.7,1.1,1.4,1.5,1.5,1.4,1.1,0.7,0,-0.4,0.3,0.7,1,1.2,1.2,1.1,0.9,0.6,0.1,-0.5,-0.7,0.2,0.5,0.8,1.1,1,0.8,0.6,0.2,-0.4,-1,-1.1,-0.2,0.3,0.5,0.7,0.6,0.5,0.3,-0.1,-0.8,-1.5,-1.3,-0.6,-0.1,0,0.2,0.3,0.2,-0.2,-0.6,-1.3,-2,-1.7,-1.2,-0.7,-0.5,-0.3,-0.3,-0.5,-0.9,-1.3,-1.9,-2.6,-2,-1.6,-1.2,-1.2,-1.2,-1.2,-1.3,-1.6,-2,-2.4,-3.1,-2.2,-2,-1.9,-2,-2,-2.1,-2.1,-2.3,-2.7,-3.1,-3.6,-2.6,-2.4,-2.4,-2.6,-2.9,-2.8,-2.9,-3,-3.4,-3.7,-4.1,-3.1,-2.9,-2.9,-3.1,-3.3,-3.4,-3.5,-3.7,-4,-4.2,-4.3,-3.6,-3.4,-3.3,-3.4,-3.6,-3.8,-4,-4.1,-4.3,-4.5,-4.6,-3.9,-3.7,-3.7,-3.8,-4,-4,-4,-4.2,-4.5,-4.8,-4.9,-4.1,-3.9,-4,-4,-4,-4,-4,-4.2,-4.6,-4.9,-5,-4.2,-3.8,-3.8,-3.8,-4,-4,-4,-4.3,-4.6,-4.8,-5]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'e9e3d6',
    wall2: '8f6f55',
    roof: '9db0a6',
    trim: '8f6f55',
    base: 'b3ada0',
    glass: '4a3a30',
    door: '6d5140',
    gold: 'c9a24a',
    metal: '6b7470'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'wood_vertical',
    roof: 'metal_copper',
    trim: 'wood_painted_lap',
    base: 'stone_granite'
  },
  masses: [
    { of: { rect: [5.4,41,9.4,5.6,0] }, h: 5, hidden: true },
    {
      of: { ring: [[-19.6,43.2],[0.7,43.2],[0.7,38.8],[-15.2,38.8],[-15.2,-6.5],[-19.6,-6.5]] },
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2, h: 0.5, sillAt: 0.3, frame: '8f6f55' },
      base: { h: 0.5, out: 0.2 },
      roof: { type: 'gable', pitch: 32, over: 1.2, trim: '7d6350' }
    },
    {
      of: { rect: [20.9,16.2,4.4,45.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2, h: 0.5, sillAt: 0.3, frame: '8f6f55' },
      base: { h: 0.5, out: 0.2 },
      roof: { type: 'gable', dir: 90, pitch: 32, over: 1.2, trim: '7d6350' }
    },
    {
      of: { rect: [5.4,41,8.8,5,0] },
      y: 6,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.8, h: 0.56, sillAt: 0.2, frame: '8f6f55' },
      pilasters: { bay: 2.8, w: 0.34, d: 0.12, y: 0, caps: false },
      roof: {
        type: 'irimoya',
        dir: 0,
        rise: 5,
        over: 2.7,
        lift: 1.1,
        gablet: 0.45,
        trim: '7d6350',
        gableColor: 'e9e3d6',
        crest: '6f8379'
      }
    },
    {
      of: { rect: [1.5,-16,31,16.4,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.4, h: 0.6, sillAt: 0.2, frame: '8f6f55' },
      pilasters: { bay: 3.1, w: 0.4, d: 0.12, caps: false },
      base: { h: 1, out: 0.5 },
      roof: {
        type: 'irimoya',
        dir: 0,
        rise: 8,
        over: 2.5,
        lift: 1,
        gablet: 0.5,
        trim: '7d6350',
        gableColor: 'e9e3d6',
        crest: '6f8379'
      }
    },
    {
      of: { rect: [3,-5.4,12.6,7,0] },
      y: 3.9,
      h: 0.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', dir: 90, rise: 3, over: 1, maxGable: 20, trim: '7d6350', gableColor: 'e9e3d6' }
    },
    {
      of: { rect: [-17.4,-21.6,6.4,29,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.2, h: 0.54, sillAt: 0.24, frame: '8f6f55' },
      base: { h: 0.6, out: 0.2 },
      roof: { type: 'gable', dir: 90, pitch: 34, over: 1.3, trim: '7d6350' }
    },
    {
      of: { rect: [20.2,-21.6,6.4,29,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.2, h: 0.54, sillAt: 0.24, frame: '8f6f55' },
      base: { h: 0.6, out: 0.2 },
      roof: { type: 'gable', dir: 90, pitch: 34, over: 1.3, trim: '7d6350' }
    },
    {
      of: { rect: [3.6,-31,11,16,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.2, h: 0.5, sillAt: 0.26, frame: '8f6f55' },
      base: { h: 1, out: 0.3 },
      roof: { type: 'gable', dir: 90, rise: 4.2, over: 1.4, trim: '7d6350' }
    },
    {
      of: { rect: [3.8,-45.6,13.6,9.6,0] },
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      pilasters: { bay: 3.2, w: 0.45, d: 0.14, caps: false },
      base: { h: 1.6, out: 1 },
      roof: { type: 'gable', dir: 0, rise: 5.8, over: 2.2, trim: '7d6350', crest: '6f8379' }
    },
    {
      of: { rect: [16.7,41,13.2,4.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2, h: 0.5, sillAt: 0.3, frame: '8f6f55' },
      base: { h: 0.5, out: 0.2 },
      roof: { type: 'gable', dir: 0, pitch: 32, over: 1.2, trim: '7d6350' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,2],
      depth: 0.3,
      inset: 0.3,
      h: 4.6,
      n: 3,
      r: 0.24,
      order: 'doric',
      color: '8f6f55',
      beam: 0.8,
      beamColor: '8f6f55',
      roof: 0
    },
    { t: 'box', at: [5.4,5.3,41], size: [11.4,0.4,7.6], color: '8f6f55', slot: 'trim' },
    { t: 'boxes', slot: 'wall', color: 'e9e3d6', at: [[2.3,0.1,41,2.6,4.6,0.3],[8.5,0.1,41,2.6,4.6,0.3]] },
    { t: 'balustrade', mass: 3, edges: 'all', kind: 1, y: -0.3, d: 1.2, color: 'a8876a', near: 2 },
    { t: 'turned', at: [5.4,42.9], slot: 'wall', color: 'efe9da', layers: [[2.9,0.4],[3.1,0.62],[4.3,0.62],[4.5,0.4]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8f6f55',
      at: [[-2.7,0,-2.6,0.5,4,0.5],[1.1,0,-2.6,0.5,4,0.5],[4.9,0,-2.6,0.5,4,0.5],[8.7,0,-2.6,0.5,4,0.5]]
    },
    { t: 'gable', mass: 4, edge: 0, x: 17, w: 9, h: 1.4, rise: 3.6, out: -1.6, color: 'e9e3d6' },
    { t: 'steps', mass: 4, edge: 0, x: 17, n: 5, w: 9, h: 1, out: 0.6 },
    {
      t: 'rods',
      color: 'a8876a',
      lines: [
        [[-2.4,11.8,-44.6],[-2.4,14.6,-47],0.14],
        [[-2.4,11.8,-46.6],[-2.4,14.6,-44.2],0.14],
        [[10,11.8,-44.6],[10,14.6,-47],0.14],
        [[10,11.8,-46.6],[10,14.6,-44.2],0.14]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'a8876a',
      lines: [
        [[0,12.9,-46.6],[0,12.9,-44.6],0.24],
        [[1.9,12.9,-46.6],[1.9,12.9,-44.6],0.24],
        [[3.8,12.9,-46.6],[3.8,12.9,-44.6],0.24],
        [[5.7,12.9,-46.6],[5.7,12.9,-44.6],0.24],
        [[7.6,12.9,-46.6],[7.6,12.9,-44.6],0.24]
      ]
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
