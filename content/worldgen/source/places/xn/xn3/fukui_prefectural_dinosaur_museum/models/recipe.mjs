// Fukui Prefectural Dinosaur Museum: A museum in Katsuyama with a very large silver oval dome on a wooded slope, a long low glazed building with a grass roof, a round canopy on one column and glass cones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukui_prefectural_dinosaur_museum',
  title: 'Fukui Prefectural Dinosaur Museum',
  anchor: [136.50666044,36.08286858],
  heading: 0,
  description: 'A museum in Katsuyama with a very large silver oval dome on a wooded slope, a long low glazed building with a grass roof, a round canopy on one column and glass cones.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -66.5,
    z: -56.3,
    step: 7,
    nx: 21,
    h: [3.9,4.7,5.2,5.6,6.1,6.5,6.9,7.4,7.4,6.9,6.3,5.4,4.5,3.6,2.7,2.6,2.6,2.6,2.6,3.1,4,3.6,4.2,4.7,5.2,5.4,5.6,5.9,6.2,6,5.6,5,4.3,3.6,2.9,2.2,2.2,2.2,2.2,2.2,2.7,3.6,3.3,3.8,4.2,4.7,4.7,4.8,4.8,4.9,4.7,4.2,3.8,3.3,2.7,2.3,1.8,1.8,1.8,1.8,1.8,2.2,3.1,3.2,3.3,3.6,3.9,4,4.2,4.1,4,3.7,3.2,2.8,2.3,1.9,1.6,1.3,1.3,1.3,1.3,1.3,1.9,2.9,3,2.8,2.9,3,3.4,3.7,3.5,3.2,2.8,2.3,1.9,1.4,1,0.9,0.8,0.8,0.8,0.8,0.8,1.5,2.8,3,2.6,2.5,2.4,2.7,3.1,2.9,2.5,2.1,1.7,1.2,0.7,0.3,0.3,0.3,0.4,0.6,0.7,0.8,1.5,2.6,3,2.5,2.2,2,2.1,2.2,2.1,2,1.7,1.2,0.7,0.3,-0.1,-0.1,-0.1,0.2,0.5,0.9,1.2,1.7,2.4,3.2,2.7,2.3,1.8,1.8,1.7,1.6,1.5,1.2,0.7,0.3,-0.1,-0.5,-0.5,-0.5,0,0.5,1,1.4,1.9,2.2,3.6,3.2,2.7,2.3,2,1.7,1.4,1.2,0.7,0.3,-0.1,-0.3,-0.5,-0.5,-0.5,0,0.5,1,1.4,1.8,1.9,4,3.6,3.2,2.7,2.3,1.8,1.3,0.8,0.3,-0.1,-0.5,-0.5,-0.5,-0.5,-0.5,0,0.5,0.9,1.4,1.6,1.6,4.3,4.1,3.6,3.2,2.7,2.3,1.6,0.9,0.3,-0.1,-0.5,-0.8,-0.9,-0.7,-0.5,0,0.5,0.8,1,1.1,1.1,4.6,4.5,4.1,3.6,3.2,2.7,1.9,1,0.3,-0.1,-0.6,-1,-1.3,-0.9,-0.5,0,0.5,0.6,0.6,0.6,0.6,5.3,5.4,5.1,4.9,4.3,3.6,2.8,1.9,1.1,0.4,-0.2,-0.6,-0.9,-0.5,0,0.3,0.5,0.5,0.2,0.1,-0.1,6,6.3,6.3,6.2,5.4,4.5,3.7,2.8,1.9,1,0.3,-0.2,-0.5,0,0.4,0.5,0.6,0.3,-0.1,-0.5,-0.9,6.4,7,7.3,7.6,6.8,6.1,5.2,4.3,3.3,2.3,1.5,1,0.6,0.8,1,0.8,0.6,0.3,-0.2,-0.8,-1.3,6.7,7.5,8.2,8.9,8.4,7.8,7,6.1,5,3.8,2.8,2.4,1.9,1.7,1.5,1.1,0.7,0.3,-0.2,-0.9,-1.7,7,8,8.9,9.8,9.6,9.3,8.6,7.7,6.6,5.2,4.2,3.7,3.2,2.7,2.2,1.6,1,0.4,-0.2,-0.9,-1.8,7.3,8.4,9.4,10.3,10.5,10.6,10,9.1,7.9,6.6,5.5,5.1,4.6,3.8,3.1,2.3,1.6,0.7,-0.1,-0.9,-1.8,7.5,8.7,9.7,10.8,11.3,11.8,11.3,10.4,9.3,7.9,6.8,6.3,5.6,4.7,3.7,2.7,1.8,0.8,-0.1,-1.1,-2,7.7,8.8,10,11.2,11.9,12.6,12.3,11.7,10.7,9.3,8,7,6,4.9,3.7,2.5,1.4,0.4,-0.6,-1.5,-2.4,7.9,8.8,10.2,11.5,12.4,13.3,13.2,12.8,11.9,10.5,9.1,7.7,6.3,5,3.6,2.3,0.9,-0.1,-1,-2,-2.9,8.3,9.2,10.2,11.1,12,12.9,13,12.8,11.9,10.5,9.1,7.5,5.9,4.3,2.8,1.6,0.4,-0.7,-1.9,-2.9,-3.8,8.8,9.7,10.2,10.7,11.6,12.5,12.7,12.7,11.9,10.5,9,7.2,5.4,3.6,1.9,0.8,-0.2,-1.4,-2.7,-3.8,-4.7,8.3,9.3,9.7,10.2,10.7,11.3,11.4,11.4,10.7,9.6,8,5.9,3.7,1.9,0.1,-0.9,-1.8,-2.9,-4.1,-5,-5.7,7.6,8.8,9.3,9.7,9.9,10,10,10,9.5,8.5,7,4.4,1.9,0.1,-1.8,-2.7,-3.7,-4.6,-5.6,-6.3,-6.7]
  }
};

const design = {
  tone: {
    wall: 'b3b0a8',
    wall2: '6b5148',
    trim: 'dfe3e2',
    roof: '8c955f',
    roof2: 'c3ccd4',
    base: '6b5148',
    glass: '5d7476',
    door: '3a4144'
  },
  mat: {
    wall: 'concrete_plain',
    wall2: 'brick',
    trim: 'metal_painted',
    roof: 'gravel',
    roof2: 'metal_painted',
    base: 'brick'
  },
  masses: [
    {
      of: {
        ring: [[-60.5,-28.6],[-62.4,-2.1],[-49.4,0.6],[-27.2,3.7],[-18,29.5],[-6.2,26.6],[6.8,29.8],[12.9,8.1],[40.9,6.4],[57.5,-0.6],[62.7,-0.4],[62.8,-28.4]]
      },
      h: 8,
      floors: 1,
      face: { style: 'modern', bay: 7, w: 2.4, h: 0.26, sillAt: 0.55 },
      faces: {
        "1": { style: 'curtain', h: 0.7, mullion: 2 },
        "2": { style: 'curtain', h: 0.7, mullion: 2 },
        "7": { style: 'curtain', h: 0.7, mullion: 2 },
        "8": { style: 'curtain', h: 0.7, mullion: 2 },
        "11": { style: 'curtain', h: 0.8, sillAt: 0.06, mullion: 2, glass: '5d7476', frame: 'cfd4d2' }
      },
      base: { h: 2.8, out: 0.12, color: '6b5148' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, thick: 0.6, coping: 'c9c6be' }
    },
    {
      of: {
        ring: [[17.97,62.89],[15.4,51.47],[10.51,41.75],[3.78,34.69],[-4.14,30.97],[-12.46,30.97],[-20.38,34.69],[-27.11,41.75],[-32,51.47],[-34.57,62.89],[-34.57,74.91],[-32,86.33],[-27.11,96.05],[-20.38,103.11],[-12.46,106.83],[-4.14,106.83],[3.78,103.11],[10.51,96.05],[15.4,86.33],[17.97,74.91]]
      },
      h: 2,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'a9b2b8',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 20, slot: 'roof2', ribs: 'b3bdc5', over: 0, finial: false }
    },
    {
      of: { circle: [-7.4,-41,6.4] },
      h: 7.6,
      floors: 1,
      face: { style: 'curtain', h: 0.94, mullion: 1.6, glass: '5d7476' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-40.21,-41.15],[-41.85,-45.11],[-44.89,-48.15],[-48.85,-49.79],[-53.15,-49.79],[-57.11,-48.15],[-60.15,-45.11],[-61.79,-41.15],[-61.79,-36.85],[-60.15,-32.89],[-57.11,-29.85],[-53.15,-28.21],[-48.85,-28.21],[-44.89,-29.85],[-41.85,-32.89],[-40.21,-36.85]]
      },
      h: 2,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'a9b2b8',
      base: false,
      cornice: 'none',
      roof: { type: 'dome', rise: 12, slot: 'roof2', ribs: 'b3bdc5', over: 0, finial: false }
    },
    {
      of: { rect: [-7.4,-32,12.6,10,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'curtain', h: 0.9, mullion: 1.6 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-7.4,-41],
      slot: 'trim',
      color: 'cfd1cd',
      layers: [[7.2,6.4],[8,7.4],[9.3,11.4],[9.7,11.6],[10.2,11.4],[10.5,8],[10.5,1.2],[12.4,0.9]]
    },
    { t: 'flag', at: [-7.4,12.2,-41], h: 7 },
    { t: 'turned', at: [23,-7], n: 12, slot: 'glass', color: '9fbdb6', layers: [[8,4.2],[19.18,0.5880000000000001]] },
    { t: 'turned', at: [23,-7], n: 12, slot: 'trim', color: 'e3e8e6', layers: [[19.18,0.63],[21,0.05]] },
    { t: 'turned', at: [23,-7], n: 12, slot: 'trim', color: 'e3e8e6', near: 2, layers: [[8,4.26],[8.18,4.24]] },
    {
      t: 'turned',
      at: [23,-7],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[10.166666666666666,3.5740000000000003],[10.346666666666666,3.5540000000000003]]
    },
    {
      t: 'turned',
      at: [23,-7],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[12.333333333333332,2.8880000000000003],[12.513333333333332,2.8680000000000003]]
    },
    {
      t: 'turned',
      at: [23,-7],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[14.5,2.2020000000000004],[14.68,2.1820000000000004]]
    },
    {
      t: 'turned',
      at: [23,-7],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[16.666666666666664,1.5160000000000002],[16.846666666666664,1.4960000000000002]]
    },
    { t: 'turned', at: [-36,-11], n: 12, slot: 'glass', color: '9fbdb6', layers: [[8,3.4],[17.46,0.47600000000000003]] },
    { t: 'turned', at: [-36,-11], n: 12, slot: 'trim', color: 'e3e8e6', layers: [[17.46,0.51],[19,0.05]] },
    { t: 'turned', at: [-36,-11], n: 12, slot: 'trim', color: 'e3e8e6', near: 2, layers: [[8,3.46],[8.18,3.44]] },
    {
      t: 'turned',
      at: [-36,-11],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[9.833333333333334,2.9046666666666665],[10.013333333333334,2.8846666666666665]]
    },
    {
      t: 'turned',
      at: [-36,-11],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[11.666666666666666,2.3493333333333335],[11.846666666666666,2.3293333333333335]]
    },
    { t: 'turned', at: [-36,-11], n: 12, slot: 'trim', color: 'e3e8e6', near: 2, layers: [[13.5,1.794],[13.68,1.774]] },
    {
      t: 'turned',
      at: [-36,-11],
      n: 12,
      slot: 'trim',
      color: 'e3e8e6',
      near: 2,
      layers: [[15.333333333333332,1.2386666666666668],[15.513333333333332,1.2186666666666668]]
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 11,
      depth: 4,
      h: 4.6,
      bay: 6,
      r: 0.18,
      order: 'corinthian',
      color: 'cfd4d2',
      beam: 0.5,
      roof: 0,
      near: 1
    },
    { t: 'canopy', mass: 0, edge: 11, w: 121, depth: 4.2, y: 5.1, thick: 0.3, color: 'c9ccc8' }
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
