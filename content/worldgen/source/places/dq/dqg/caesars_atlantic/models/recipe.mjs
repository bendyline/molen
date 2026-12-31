// Caesars Atlantic City: Caesars Atlantic City between Pacific Avenue and the Boardwalk: a tall sand colored tower with dark window bays between ribs and red letters on its edge, an older dark brown slab, a broad podium with pilasters toward the Boardwalk, a parking block with a temple front, and a part across Arkansas Avenue joined by a bridge. The avenue stays open underneath.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caesars_atlantic',
  title: 'Caesars Atlantic City',
  anchor: [-74.43544841,39.3559193],
  heading: 62.049,
  description: 'Caesars Atlantic City between Pacific Avenue and the Boardwalk: a tall sand colored tower with dark window bays between ribs and red letters on its edge, an older dark brown slab, a broad podium with pilasters toward the Boardwalk, a parking block with a temple front, and a part across Arkansas Avenue joined by a bridge. The avenue stays open underneath.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -124.5,
    z: -96.1,
    step: 11,
    nx: 24,
    h: [-5.6,-4.7,-3.9,-3.3,-2.7,-2.2,-1.8,-1.4,-1.1,-1.2,-1.5,-1.9,-2.4,-3,-3.6,-4.1,-4.7,-5.3,-5.8,-6.4,-7,-7.3,-7.6,-7.8,-6.4,-5.4,-4.4,-3.7,-3.1,-2.6,-2.1,-1.7,-1.5,-1.6,-1.8,-2.1,-2.5,-3.1,-3.7,-4.2,-4.8,-5.4,-5.9,-6.5,-7,-7.2,-7.4,-7.7,-7.3,-6.3,-5.3,-4.4,-3.5,-2.9,-2.4,-2,-1.8,-1.8,-1.9,-2.2,-2.5,-3,-3.6,-4.2,-4.9,-5.5,-6,-6.6,-6.9,-7,-7.2,-7.5,-8.2,-7.2,-6.1,-5.1,-4.2,-3.4,-2.6,-2.2,-2,-1.9,-2,-2.1,-2.4,-2.8,-3.4,-4,-4.7,-5.4,-6.1,-6.6,-6.7,-6.8,-7,-7.2,-9.2,-8,-6.8,-5.8,-4.8,-3.9,-3.1,-2.5,-2.1,-1.9,-1.9,-1.9,-2.1,-2.6,-3.1,-3.7,-4.4,-5.1,-5.9,-6.3,-6.5,-6.6,-6.8,-7,-10,-8.7,-7.5,-6.3,-5.3,-4.4,-3.5,-2.7,-2.2,-1.8,-1.7,-1.7,-1.9,-2.3,-2.9,-3.4,-4,-4.7,-5.3,-5.8,-6.1,-6.4,-6.5,-6.7,-10.5,-9.3,-8,-6.8,-5.7,-4.7,-3.6,-2.8,-2.1,-1.6,-1.3,-1.2,-1.6,-2,-2.5,-3,-3.6,-4.3,-4.8,-5.3,-5.7,-6,-6.3,-6.4,-10.2,-9.3,-8.4,-7.2,-6.1,-4.8,-3.6,-2.6,-1.8,-1.2,-0.8,-0.8,-1.2,-1.6,-2.1,-2.6,-3.2,-3.8,-4.4,-5,-5.4,-5.8,-6.1,-6.3,-9.9,-9.1,-8.2,-7.3,-6.3,-4.7,-3.4,-2.3,-1.3,-0.6,0,-0.3,-0.7,-1.1,-1.5,-2.1,-2.6,-3.4,-4.1,-4.7,-5.2,-5.6,-6,-6.2,-9.7,-8.9,-8.1,-7.2,-5.9,-4.4,-3,-1.7,-0.6,0.3,0.5,0.2,-0.1,-0.4,-0.9,-1.4,-2.1,-3.1,-3.8,-4.5,-5.1,-5.6,-6,-6.3,-9.5,-8.8,-8,-7,-5.6,-4.1,-2.6,-1.1,0.3,1.2,1.1,0.8,0.6,0.2,-0.1,-0.6,-1.7,-2.7,-3.6,-4.4,-5,-5.6,-6,-6.4,-9.4,-8.7,-7.9,-6.7,-5.2,-3.7,-2.2,-0.8,0.7,1.5,1.7,1.5,1.3,1,0.6,-0.2,-1.3,-2.4,-3.3,-4.2,-5,-5.7,-6.2,-6.6,-9.3,-8.6,-7.8,-6.3,-4.8,-3.3,-1.9,-0.4,1,1.4,1.8,2.1,2.1,1.8,1.5,0.2,-1,-2.1,-3.2,-4.1,-5,-5.7,-6.4,-6.9,-8.6,-8.4,-7.4,-5.9,-4.5,-3,-1.5,0,0.9,1.4,1.8,2.1,2.4,2.5,1.8,0.4,-0.8,-2,-3.1,-4.1,-5,-5.9,-6.6,-7.2,-8,-7.6,-6.5,-5.3,-4.1,-2.6,-1.1,0.2,0.8,1.4,1.9,2.3,2.6,2.7,1.6,0.5,-0.7,-2,-3.1,-4.2,-5.2,-6.1,-6.9,-7.6,-7.5,-6.6,-5.6,-4.5,-3.3,-2.1,-0.8,0.2,0.9,1.5,2,2.5,2.9,2.4,1.4,0.4,-0.8,-2,-3.2,-4.4,-5.5,-6.5,-7.4,-8.1,-6.7,-5.8,-4.8,-3.7,-2.6,-1.4,-0.3,0.4,1,1.7,2.3,2.8,3,2.2,1.3,0.3,-0.8,-1.9,-3.2,-4.7,-5.9,-7,-7.9,-8.8,-5.9,-5,-4,-3,-1.9,-0.7,0.1,0.8,1.4,2,2.6,3.2,2.9,2.1,1.3,0.4,-0.7,-1.8,-3.1,-4.6,-6.1,-7.6,-8.6,-9.5,-5.1,-4.2,-3.3,-2.3,-1.2,-0.2,0.5,1.2,1.9,2.5,3.1,3.4,2.8,2.1,1.4,0.5,-0.5,-1.6,-2.9,-4.4,-5.8,-7.3,-8.9,-10.4]
  }
};

const design = {
  front: 36,
  tone: {
    wall: 'd2b98f',
    wall2: 'd9d3c4',
    trim: 'dbc9a6',
    roof: 'a19b8f',
    roof2: '8f8c86',
    base: 'b3a283',
    glass: '57483d',
    door: 'b3322a'
  },
  mat: { wall: 'stucco', wall2: 'concrete_plain', trim: 'stucco', roof: 'membrane', roof2: 'gravel', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-70,-17.4],[115.5,-17.8],[118.2,-15],[116.4,-2.2],[118.4,0.5],[114.2,33],[111.3,35.4],[105.8,78.4],[95.9,88.6],[92.6,90],[81,92],[-68.8,91.2],[-68.6,60]]
      },
      h: 18,
      floors: [6,4,4,4],
      face: {
        style: 'classical',
        bay: 6.2,
        w: 2.6,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        glass: '5a5f60',
        frame: '8a7a62',
        rows: { "0": { style: 'shop', bay: 6.2, w: 4.6, h: 0.66, glass: '4a4238', frame: '8a7a62' }, "2": { none: true } }
      },
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      pilasters: { bay: 12.4, w: 1.6, d: 0.6, y: 6.2 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: {
        ring: [[-70,-17.4],[-115.7,-17.4],[-112,-2],[-117.7,15.8],[-110,17.4],[-115.4,44.5],[-118.9,53.1],[-97.6,53.4],[-98.6,64],[-86,73],[-70,66.7]]
      },
      h: 23,
      floors: 7,
      slot: 'wall2',
      face: {
        style: 'ribbon',
        h: 0.42,
        sillAt: 0.44,
        glass: '4c4a45',
        frame: 'c9c3b4',
        rows: { "0": { style: 'shop', bay: 6, w: 4 } }
      },
      base: { h: 0.8, out: 0.1 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2, slot: 'roof2' }
    },
    {
      of: { ring: [[18.8,-35.4],[87.2,-35.4],[87.5,-92],[33.9,-92],[33.8,-88.3],[18.7,-88.3]] },
      h: 18,
      floors: [6,4,4,4],
      face: {
        style: 'classical',
        bay: 6.2,
        w: 2.6,
        h: 0.6,
        surround: 'none',
        glass: '5a5f60',
        frame: '8a7a62',
        rows: { "2": { none: true } }
      },
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [53,-26.6,68,17.4,0] },
      y: 7.4,
      h: 9.2,
      floors: 2,
      face: { style: 'ribbon', h: 0.5, glass: '5a5f60', frame: 'c9b48e' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[24.2,-77.2],[24.2,-30.6],[83.9,-30.6],[84.3,-54],[47.7,-54.1],[47.9,-76.9]] },
      y: 0,
      h: 86,
      floors: [18,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24,3.24],
      face: {
        style: 'modern',
        bay: 4.1,
        w: 2.3,
        h: 0.8,
        sillAt: 0.06,
        lights: [2,2],
        surround: 'none',
        sill: false,
        glass: '57483d',
        frame: '6a5746',
        rows: { "0": { none: true } }
      },
      base: false,
      pilasters: { bay: 4.1, w: 1.25, d: 0.45, y: 18, color: 'dcc59c' },
      cornice: 'classical',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 3.4 }
    },
    {
      of: { rect: [11.1,34.6,70.9,25.2,0] },
      y: 0,
      h: 67,
      floors: [18,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27,3.27],
      color: '7d6654',
      face: { style: 'ribbon', h: 0.5, sillAt: 0.3, glass: '3a332e', frame: '5a493c', rows: { "0": { none: true } } },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.4, slot: 'roof2' }
    },
    {
      of: { rect: [-32.2,-5,35.2,20.5,0] },
      y: 0,
      h: 30,
      floors: [18,4,4,4],
      color: 'c3ac86',
      face: { style: 'modern', bay: 4.4, w: 1.6, h: 0.5, glass: '4a4540', rows: { "0": { none: true } } },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'boxes', near: 0, slot: 'wall', at: [[79.6,86,-34.8,8.4,6,8.2,0]] },
    { t: 'boxes', near: 0, slot: 'wall', at: [[28.6,86,-34.8,8.4,6,8.2,0]] },
    { t: 'boxes', near: 0, slot: 'wall', at: [[28.6,86,-72.8,8.4,6,8.2,0]] },
    {
      t: 'sheet',
      slot: 'trim',
      faces: [
        [[74.6,92,-29.999999999999996],[84.6,92,-29.999999999999996],[79.6,95,-29.999999999999996]],
        [[74.6,92,-39.599999999999994],[84.6,92,-39.599999999999994],[79.6,95,-39.599999999999994]],
        [[74.6,92,-39.599999999999994],[79.6,95,-39.599999999999994],[79.6,95,-29.999999999999996],[74.6,92,-29.999999999999996]],
        [[84.6,92,-39.599999999999994],[79.6,95,-39.599999999999994],[79.6,95,-29.999999999999996],[84.6,92,-29.999999999999996]],
        [[74.6,92,-39.599999999999994],[84.6,92,-39.599999999999994],[84.6,92,-29.999999999999996],[74.6,92,-29.999999999999996]],
        [[23.6,92,-29.999999999999996],[33.6,92,-29.999999999999996],[28.6,95,-29.999999999999996]],
        [[23.6,92,-39.599999999999994],[33.6,92,-39.599999999999994],[28.6,95,-39.599999999999994]],
        [[23.6,92,-39.599999999999994],[28.6,95,-39.599999999999994],[28.6,95,-29.999999999999996],[23.6,92,-29.999999999999996]],
        [[33.6,92,-39.599999999999994],[28.6,95,-39.599999999999994],[28.6,95,-29.999999999999996],[33.6,92,-29.999999999999996]],
        [[23.6,92,-39.599999999999994],[33.6,92,-39.599999999999994],[33.6,92,-29.999999999999996],[23.6,92,-29.999999999999996]],
        [[23.6,92,-68],[33.6,92,-68],[28.6,95,-68]],
        [[23.6,92,-77.6],[33.6,92,-77.6],[28.6,95,-77.6]],
        [[23.6,92,-77.6],[28.6,95,-77.6],[28.6,95,-68],[23.6,92,-68]],
        [[33.6,92,-77.6],[28.6,95,-77.6],[28.6,95,-68],[33.6,92,-68]],
        [[23.6,92,-77.6],[33.6,92,-77.6],[33.6,92,-68],[23.6,92,-68]]
      ]
    },
    { t: 'boxes', slot: 'wall', at: [[-115.8,16.4,33,9,6.6,21,0]] },
    { t: 'colonnade', near: 1, mass: 1, edge: 4, n: 3, depth: 2.4, h: 16.2, r: 0.95, order: 'corinthian', roof: 0 },
    { t: 'boxes', near: 1, slot: 'trim', at: [[112.6,18,56,3,3.4,26,7.4]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      at: [[-20,18,72,22,3,9,0],[72,18,8,16,3.4,10,0],[60,18,72,26,2.6,8,0],[14,67,34,22,4,9,0],[-92,23,20,9,3.6,7,0]]
    },
    { t: 'sign', at: [54.3,-29.6], deg: 0, y: 89.8, h: 4.2, text: 'CAESARS', color: 'c0302c', w: 33, weight: 0.19 },
    { t: 'sign', at: [23.5,-52.8], deg: 90, y: 89.8, h: 4.2, text: 'CAESARS', color: 'c0302c', w: 28, weight: 0.19 },
    { t: 'sign', at: [-120.5,33.1], deg: 90, y: 18.6, h: 2.3, text: 'CAESARS', color: 'c0302c', w: 17, weight: 0.19 },
    { t: 'sign', at: [114.5,56.12], deg: -82.6, y: 18.9, h: 1.8, text: 'CAESARS', color: 'c0302c', w: 18, weight: 0.19 }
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
