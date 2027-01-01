// Holburne Museum: Palladian museum of honey-coloured Bath stone: three ground arches, four giant columns under a pediment, an urned attic, open screen wings, and a glass and green ceramic extension behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holburne_museum',
  title: 'Holburne Museum',
  anchor: [-2.3508852,51.38579218],
  heading: 57.529,
  description: 'Palladian museum of honey-coloured Bath stone: three ground arches, four giant columns under a pediment, an urned attic, open screen wings, and a glass and green ceramic extension behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9bc86', trim: 'e6cfa0', roof: '6c6a68', base: 'b09a74', glass: '303a40', door: '2a2620', wall2: '56685c' },
  mat: { wall: 'stone_limestone', wall2: 'tile_glazed', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.20000000000000018,4.55,21.799999999999997,13.1,0] },
      h: 15.6,
      floors: [5,7,3],
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.4,
        surround: 'pediment',
        rows: { "0": { h: 0.5, surround: 'none' }, "2": { h: 0.45, surround: 'flat' } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0.8000000000000003,12.05,12.8,1.9000000000000004,0] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.5,-8.9,13,13.8,0] },
      h: 12,
      floors: [4,8],
      y: 0.02,
      slot: 'wall2',
      face: { style: 'curtain', bay: 1.6, glass: '3c5650', frame: '6a7c6e' },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 1, edge: 0, depth: 0, h: 4.6, bay: 4.1, w: 2.4, thick: 0.6, roof: 0 },
    { t: 'column', at: [-4.8,12.3], y: 5.3, h: 6.9, r: 0.42, order: 'ionic' },
    { t: 'column', at: [-1.5,12.3], y: 5.3, h: 6.9, r: 0.42, order: 'ionic' },
    { t: 'column', at: [2.9,12.3], y: 5.3, h: 6.9, r: 0.42, order: 'ionic' },
    { t: 'column', at: [6.2,12.3], y: 5.3, h: 6.9, r: 0.42, order: 'ionic' },
    { t: 'box', at: [0.7,12.2,11.9], size: [13,0.9,2], color: 'e6cfa0', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6cfa0',
      faces: [
        [[-5.8,13.1,12.95],[7.2,13.1,12.95],[0.7,15.6,12.95]],
        [[-5.8,13.1,12.95],[0.7,15.6,12.95],[0.7,15.6,11],[-5.8,13.1,11]],
        [[0.7,15.6,12.95],[7.2,13.1,12.95],[7.2,13.1,11],[0.7,15.6,11]]
      ]
    },
    { t: 'box', at: [0.2,16.6,10.5], size: [9,1.1,0.5], color: 'e6cfa0', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [-10.3,10.6],
      slot: 'trim',
      color: 'd9bc86',
      n: 8,
      layers: [[16.4,0.35],[16.9,0.2],[17.3,0.5],[17.9,0.15],[18.1,0.05]]
    },
    {
      t: 'turned',
      at: [-4.3,10.6],
      slot: 'trim',
      color: 'd9bc86',
      n: 8,
      layers: [[16.4,0.35],[16.9,0.2],[17.3,0.5],[17.9,0.15],[18.1,0.05]]
    },
    {
      t: 'turned',
      at: [4.7,10.6],
      slot: 'trim',
      color: 'd9bc86',
      n: 8,
      layers: [[16.4,0.35],[16.9,0.2],[17.3,0.5],[17.9,0.15],[18.1,0.05]]
    },
    {
      t: 'turned',
      at: [10.7,10.6],
      slot: 'trim',
      color: 'd9bc86',
      n: 8,
      layers: [[16.4,0.35],[16.9,0.2],[17.3,0.5],[17.9,0.15],[18.1,0.05]]
    },
    { t: 'door', mass: 1, edge: 0, x: 2.3000000000000007, w: 2.2, h: 3.9, head: 'round' },
    { t: 'door', mass: 1, edge: 0, x: 6.4, w: 2.2, h: 3.9, head: 'round' },
    { t: 'door', mass: 1, edge: 0, x: 10.5, w: 2.2, h: 3.9, head: 'round' },
    { t: 'column', at: [-18,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'column', at: [-15.6,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'column', at: [-13.2,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'column', at: [13,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'column', at: [15.4,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'column', at: [17.8,11.4], h: 4.4, r: 0.26, order: 'doric' },
    { t: 'boxes', at: [[-14.75,4.4,11.4,8.1,0.6,1.2,0],[14.8,4.4,11.4,7.4,0.6,1.2,0]], color: 'e6cfa0', slot: 'trim' },
    {
      t: 'rods',
      color: 'e6cfa0',
      slot: 'trim',
      lines: [
        [[-18.7,6,11.9],[-10.8,6,11.9],0.12],
        [[-18.7,5,11.9],[-18.7,6,11.9],0.09],
        [[-18.099999999999998,5,11.9],[-18.099999999999998,6,11.9],0.09],
        [[-17.5,5,11.9],[-17.5,6,11.9],0.09],
        [[-16.9,5,11.9],[-16.9,6,11.9],0.09],
        [[-16.3,5,11.9],[-16.3,6,11.9],0.09],
        [[-15.7,5,11.9],[-15.7,6,11.9],0.09],
        [[-15.1,5,11.9],[-15.1,6,11.9],0.09],
        [[-14.5,5,11.9],[-14.5,6,11.9],0.09],
        [[-13.899999999999999,5,11.9],[-13.899999999999999,6,11.9],0.09],
        [[-13.3,5,11.9],[-13.3,6,11.9],0.09],
        [[-12.7,5,11.9],[-12.7,6,11.9],0.09],
        [[-12.1,5,11.9],[-12.1,6,11.9],0.09],
        [[-11.5,5,11.9],[-11.5,6,11.9],0.09],
        [[-10.899999999999999,5,11.9],[-10.899999999999999,6,11.9],0.09],
        [[11.2,6,11.9],[18.4,6,11.9],0.12],
        [[11.2,5,11.9],[11.2,6,11.9],0.09],
        [[11.799999999999999,5,11.9],[11.799999999999999,6,11.9],0.09],
        [[12.399999999999999,5,11.9],[12.399999999999999,6,11.9],0.09],
        [[13,5,11.9],[13,6,11.9],0.09],
        [[13.6,5,11.9],[13.6,6,11.9],0.09],
        [[14.2,5,11.9],[14.2,6,11.9],0.09],
        [[14.799999999999999,5,11.9],[14.799999999999999,6,11.9],0.09],
        [[15.399999999999999,5,11.9],[15.399999999999999,6,11.9],0.09],
        [[16,5,11.9],[16,6,11.9],0.09],
        [[16.599999999999998,5,11.9],[16.599999999999998,6,11.9],0.09],
        [[17.2,5,11.9],[17.2,6,11.9],0.09],
        [[17.799999999999997,5,11.9],[17.799999999999997,6,11.9],0.09],
        [[18.4,5,11.9],[18.4,6,11.9],0.09]
      ]
    },
    { t: 'fins', mass: 2, edges: 'all', y: 4.2, h: 8, bay: 1.1, w: 0.16, d: 0.45, color: '6f8474', slot: 'wall2' }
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
