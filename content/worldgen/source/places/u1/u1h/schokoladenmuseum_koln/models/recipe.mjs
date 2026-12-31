// Schokoladenmuseum Köln: The Imhoff Chocolate Museum on its narrow Rhine island: a white layered rotunda with a cone, the old customs house with two octagonal stair towers and a glass hall between them, and a metal and glass ship bow at the northern tip.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schokoladenmuseum_koln',
  title: 'Schokoladenmuseum Köln',
  anchor: [6.96438403,50.93197093],
  heading: -90,
  description: 'The Imhoff Chocolate Museum on its narrow Rhine island: a white layered rotunda with a cone, the old customs house with two octagonal stair towers and a glass hall between them, and a metal and glass ship bow at the northern tip.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.9,
    z: -29.7,
    step: 6,
    nx: 25,
    h: [-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.7,-2.6,-2.5,-2.3,-2.6,-2.6,-2.6,-2.6,-2.6,-2.6,-2.6,-2.7,-2.7,-2.7,-2.7,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.7,-2.7,-2.6,-2.5,-2.4,-2.4,-2.4,-2.4,-2.4,-2.5,-2.5,-2.5,-2.6,-2.6,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-1.5,-1.5,-1.5,-1.6,-1.6,-1.7,-1.7,-1.8,-1.9,-2.1,-2.2,-2.4,-2.5,-2.6,-2.7,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-0.6,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.3,-1.6,-1.9,-2.1,-2.3,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.4,-0.7,-1.1,-1.4,-1.8,-2.1,-2.3,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,1.3,1.3,1.3,1.2,1,0.9,0.7,0.3,-0.1,-0.5,-1,-1.5,-1.9,-2.2,-2.5,-2.6,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,0.7,0.7,0.7,0.6,0.5,0.3,0.2,-0.1,-0.5,-0.9,-1.3,-1.7,-2,-2.3,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,0.1,0.1,0.1,0,0,-0.2,-0.4,-0.6,-0.8,-1.2,-1.6,-1.9,-2.2,-2.4,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-0.9,-1,-1,-1,-1.1,-1.2,-1.3,-1.4,-1.6,-1.8,-2,-2.2,-2.4,-2.6,-2.7,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2,-2.1,-2.1,-2.1,-2.2,-2.2,-2.3,-2.3,-2.3,-2.4,-2.5,-2.5,-2.6,-2.7,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8]
  }
};

const design = {
  front: 0,
  deg: -11,
  tone: {
    wall: 'e4e7e6',
    wall2: 'c49a63',
    trim: 'dcc79c',
    roof: '8b949a',
    roof2: '9aa4a8',
    base: 'a9a49a',
    glass: '5f8590',
    door: '5a4632',
    metal: '8b949a'
  },
  mat: {
    wall: 'metal_painted',
    wall2: 'brick',
    trim: 'stone_sandstone',
    roof: 'metal_standing_seam',
    roof2: 'membrane',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { ring: [[12.9,-20.6],[16.3,-15.5],[20.3,-9.7],[22.1,-2.7],[7.1,0.5],[5.4,-2.4],[2.2,-3.9],[3.1,-12.9]] },
      h: 4.5,
      floors: 1,
      face: 'curtain',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2' }
    },
    {
      of: {
        ring: [[-20.2,-4.4],[-19.4,-10.6],[-16.4,-16.3],[-13.2,-19.3],[-10.6,-16.1],[3.5,-12.5],[3.1,-5.2],[9.5,3.5],[5.2,8.9],[-1,11.4],[-6.8,11.4],[-13.2,8.4],[-17.9,3.3]]
      },
      h: 11.6,
      floors: 3,
      face: { style: 'ribbon', h: 0.42, mullion: 1.6, glass: '587c88' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2' }
    },
    {
      of: {
        ring: [[-23.6,10.6],[-16.6,5],[-11.5,9.7],[-4.2,11.8],[2.4,10.4],[9.2,5.5],[16.1,12.3],[11,16.6],[2.4,20.4],[-6.6,21],[-15.7,18.1],[-19.4,15.7]]
      },
      h: 9.2,
      floors: 3,
      face: { style: 'ribbon', h: 0.5, mullion: 1.6, glass: '587c88' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9, slot: 'roof2' }
    },
    {
      of: { ring: [[24.2,-3.1],[25,0.5],[5,4.4],[4.1,1.4]] },
      h: 10,
      floors: 3,
      face: { style: 'curtain', glass: '587c88' },
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[22.7,-10.6],[32.5,-12.7],[34,-4.8],[37.6,6.1],[31.9,7.2],[31.7,5.7],[26.3,6.9]] },
      h: 9.8,
      floors: [5,4.8],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 1.5, rows: { "1": { head: 'flat', h: 0.5, w: 1.5 } } },
      base: { h: 1 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 42 }
    },
    {
      of: { ring: [[34,-4.8],[49.6,-8],[51.7,1.6],[37.4,4.6]] },
      h: 9.8,
      floors: [5,4.8],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.2, w: 1.5, rows: { "1": { head: 'flat', h: 0.5, w: 1.5 } } },
      base: { h: 1 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', dir: -11, pitch: 44, verge: 'board' }
    },
    {
      of: { ring: [[48.3,-15],[68.8,-15.5],[70.9,-5.2],[61.5,-3.3],[62.2,0.1],[51.9,2.3]] },
      h: 12,
      floors: [5,3.5,3.5],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.4, rows: { "1": { head: 'flat', h: 0.5 }, "2": { head: 'flat', h: 0.5 } } },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, top: 7 }
    },
    {
      of: { rect: [56.6,-4.6,9,13.4,-11] },
      h: 12.6,
      floors: [5,3.8,3.8],
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.4, rows: { "1": { head: 'flat', h: 0.5 }, "2": { head: 'flat', h: 0.5 } } },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 79, pitch: 58, gableSlot: 'glass', gableColor: '6f8f99', verge: 'board' }
    },
    {
      of: { ring: [[33.6,-14.8],[44,-16.9],[45.9,-7.4],[34.9,-5]] },
      h: 10.5,
      floors: 4,
      slot: 'wall',
      color: '59666c',
      face: { style: 'curtain', h: 0.9, mullion: 1.5, glass: '3f6a62' },
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[74.5,-20.2],[91.8,-15.9],[91,-12.5],[92,4.7],[78.2,7.4],[75,-8.2],[73.1,-17]] },
      h: 8,
      floors: 1,
      face: 'blank',
      color: 'b9c1c4',
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.3, slot: 'roof2' }
    },
    {
      of: { ring: [[59.4,11],[58.6,7.4],[77.5,3.5],[78.2,7.4]] },
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: 'b9c1c4',
      base: false,
      roof: { type: 'shed', down: 169, rise: 7.4, over: 0, color: 'c5ccce', slot: 'roof2' }
    },
    {
      of: { ring: [[54.5,-21.8],[55.5,-25.1],[74.5,-20.3],[73.4,-17]] },
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: 'b9c1c4',
      base: false,
      roof: { type: 'shed', down: 194, rise: 7.4, over: 0, color: 'c5ccce', slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'turned', at: [1.4,1.6], slot: 'wall', color: 'e9eceb', layers: [[11,4.2],[12.2,3.8],[17.5,2.2],[17.6,1.9]] },
    { t: 'turned', at: [-2,1.6], slot: 'wall', color: 'd6dbdb', layers: [[11,5.6],[13.4,5],[13.5,4.6]] },
    {
      t: 'prism',
      of: { ring: [[90,-16.6],[97.5,-14.6],[105.9,-12.3],[108.6,-9.4],[109.8,-5.2],[108,0.1],[104.6,2.2],[98,3.7],[91,5.2]] },
      h: 8.2,
      inset: 2.2,
      slot: 'trim',
      color: 'c9d2d4',
      top: 'a9afae',
      topSlot: 'roof2',
      rows: [
        { y: 0.5, h: 2.3, w: 1.55, bay: 1.7, color: '5f8d97', edge: 0.2 },
        { y: 3.05, h: 2.3, w: 1.55, bay: 1.7, color: '5f8d97', edge: 0.2 },
        { y: 5.6, h: 2.3, w: 1.55, bay: 1.7, color: '5f8d97', edge: 0.2 }
      ]
    },
    {
      t: 'wall',
      near: 2,
      closed: true,
      y: 8.2,
      h: 0.9,
      thick: 0.12,
      slot: 'trim',
      color: 'c9d2d4',
      path: [[92,-13.4],[97.5,-12],[105,-10],[107.2,-5.2],[104,-0.2],[92,2.6]]
    },
    {
      t: 'tower',
      at: [29.9,-13.4],
      w: 4.6,
      n: 8,
      deg: -11,
      h: 15.6,
      stages: [3,3,1.4],
      shrink: 1,
      slot: 'wall2',
      belfry: { n: 1, w: 0.9, h: 0.55 },
      face: { bay: 99, w: 0.7, h: 0.5, head: 'round', surround: 'arch', lights: [1,2] },
      cornice: 'corbel',
      top: 'cone',
      topH: 1.2,
      topColor: '8b949a'
    },
    {
      t: 'tower',
      at: [48.2,-15.2],
      w: 5.2,
      n: 8,
      deg: -11,
      h: 17.2,
      stages: [3,3,1.4],
      shrink: 1,
      slot: 'wall2',
      belfry: { n: 1, w: 1, h: 0.55 },
      face: { bay: 99, w: 0.8, h: 0.5, head: 'round', surround: 'arch', lights: [1,2] },
      cornice: 'corbel',
      top: 'cone',
      topH: 1.2,
      topColor: '8b949a'
    },
    { t: 'window', mass: 4, edge: 0, y: 0.1, w: 4, h: 4.6, head: 'round', lights: [1,1], glass: '4a3c2c' },
    {
      t: 'rods',
      near: 2,
      color: '6b757a',
      slot: 'trim',
      lines: [
        [[33.8,11.6,-14.7],[43.9,11.6,-16.8],0.12],
        [[33.8,10.5,-14.7],[34.5,11.6,-14.85],0.06],
        [[34.5,11.6,-14.85],[35.2,10.5,-15],0.06],
        [[35.239999999999995,10.5,-15],[35.94,11.6,-15.15],0.06],
        [[35.94,11.6,-15.15],[36.64,10.5,-15.3],0.06],
        [[36.68,10.5,-15.299999999999999],[37.38,11.6,-15.45],0.06],
        [[37.38,11.6,-15.45],[38.080000000000005,10.5,-15.6],0.06],
        [[38.12,10.5,-15.6],[38.82,11.6,-15.75],0.06],
        [[38.82,11.6,-15.75],[39.52,10.5,-15.9],0.06],
        [[39.559999999999995,10.5,-15.899999999999999],[40.26,11.6,-16.05],0.06],
        [[40.26,11.6,-16.05],[40.96,10.5,-16.2],0.06],
        [[41,10.5,-16.2],[41.7,11.6,-16.35],0.06],
        [[41.7,11.6,-16.35],[42.400000000000006,10.5,-16.5],0.06],
        [[42.44,10.5,-16.5],[43.14,11.6,-16.65],0.06],
        [[43.14,11.6,-16.65],[43.84,10.5,-16.8],0.06]
      ]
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
