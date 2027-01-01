// Her Majesty's Theatre, Brisbane: Her Majesty's Theatre on Queen Street, Brisbane, opened in 1888 as the Opera House and pulled down in 1983: an ornate cream stucco front of three storeys with tall columns, rows of arched windows, a pediment and three steep iron-crested roofs, before a plain brick auditorium and stage.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'her_majesty_s_theatre_brisbane',
  title: 'Her Majesty\'s Theatre, Brisbane',
  anchor: [153.02621,-27.46916],
  heading: -41,
  description: 'Her Majesty\'s Theatre on Queen Street, Brisbane, opened in 1888 as the Opera House and pulled down in 1983: an ornate cream stucco front of three storeys with tall columns, rows of arched windows, a pediment and three steep iron-crested roofs, before a plain brick auditorium and stage.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: 'e2d9c6',
    wall2: 'a76f56',
    trim: 'ece5d6',
    roof: '6a6e70',
    roof2: 'a7a59d',
    base: 'b8ae9a',
    glass: '474f54',
    door: '4a382c'
  },
  mat: {
    wall: 'stucco',
    wall2: 'brick',
    trim: 'stucco',
    roof: 'slate',
    roof2: 'metal_standing_seam',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { ring: [[-13,-4.6],[13,-4.6],[13,-11.2],[-13,-11.2]] },
      h: 18.6,
      floors: [6.9,5.7,6],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.45,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,3],
        surround: 'arch',
        trim: 'ece5d6',
        glass: '474f54',
        rows: { "0": 'blank' }
      },
      faces: {
        "0": 'blank',
        "2": {
          style: 'arched',
          bay: 2.9,
          w: 1.45,
          h: 0.62,
          sillAt: 0.2,
          lights: [2,3],
          surround: 'arch',
          trim: 'ece5d6',
          glass: '474f54',
          n: 6,
          edge: 4.2,
          rows: { "0": { n: 5, w: 2.7, h: 0.7, sillAt: 0.02, sill: false, glass: '3a3d3e', lights: [2,3] } }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.25,
      dentils: true,
      corniceColor: 'ece5d6',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-13.15,-4.7],[-8.85,-4.7],[-8.85,-11.75],[-13.15,-11.75]] },
      y: 0.02,
      h: 19,
      floors: [6.9,5.7,6.4],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.45,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,3],
        surround: 'arch',
        trim: 'ece5d6',
        glass: '474f54',
        n: 1,
        rows: { "0": 'blank' }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 2.9,
          w: 1.8,
          h: 0.62,
          sillAt: 0.2,
          lights: [2,3],
          surround: 'arch',
          trim: 'ece5d6',
          glass: '474f54',
          n: 1,
          rows: { "0": { w: 2.4, h: 0.68, sillAt: 0.02, sill: false, glass: '4a382c' } }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.25,
      dentils: true,
      corniceColor: 'ece5d6',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[8.85,-4.7],[13.15,-4.7],[13.15,-11.75],[8.85,-11.75]] },
      y: 0.02,
      h: 19,
      floors: [6.9,5.7,6.4],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.45,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,3],
        surround: 'arch',
        trim: 'ece5d6',
        glass: '474f54',
        n: 1,
        rows: { "0": 'blank' }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 2.9,
          w: 1.8,
          h: 0.62,
          sillAt: 0.2,
          lights: [2,3],
          surround: 'arch',
          trim: 'ece5d6',
          glass: '474f54',
          n: 1,
          rows: { "0": { w: 2.4, h: 0.68, sillAt: 0.02, sill: false, glass: '4a382c' } }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.25,
      dentils: true,
      corniceColor: 'ece5d6',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-13,27.6],[13,27.6],[13,-4.7],[-13,-4.7]] },
      h: 14.2,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 6, w: 1.1, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.3, gables: [0,2], maxGable: 30, slot: 'roof2', color: 'a7a59d' }
    },
    {
      of: { ring: [[-11.4,45.6],[11.4,45.6],[11.4,27.4],[-11.4,27.4]] },
      h: 20.4,
      floors: 4,
      slot: 'wall2',
      face: 'blank',
      faces: { "0": { style: 'georgian', n: 4, w: 1, h: 0.36 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.3, gables: [1,3], maxGable: 30, slot: 'roof2', color: 'a7a59d' }
    }
  ],
  parts: [
    { t: 'column', at: [-8.3,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', at: [-3.75,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', at: [-2.75,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', at: [2.75,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', at: [3.75,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', at: [8.3,-11.819999999999999], y: 8, h: 9.4, r: 0.36, order: 'corinthian', color: 'ece5d6' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ece5d6',
      at: [[-8.3,0,-11.799999999999999,1,8,1.1],[-3.25,0,-11.799999999999999,2.1,8,1.1],[3.25,0,-11.799999999999999,2.1,8,1.1],[8.3,0,-11.799999999999999,1,8,1.1],[-8.3,17.4,-11.799999999999999,1,1.4,1.1],[0,17.4,-11.799999999999999,8.6,1.4,1.1],[8.3,17.4,-11.799999999999999,1,1.4,1.1]]
    },
    { t: 'column', near: 1, at: [-12.72,-11.95], y: 8, h: 9.4, r: 0.27, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', near: 1, at: [-9.28,-11.95], y: 8, h: 9.4, r: 0.27, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', near: 1, at: [9.28,-11.95], y: 8, h: 9.4, r: 0.27, order: 'corinthian', color: 'ece5d6' },
    { t: 'column', near: 1, at: [12.72,-11.95], y: 8, h: 9.4, r: 0.27, order: 'corinthian', color: 'ece5d6' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'ece5d6',
      at: [[-12.72,0,-11.92,0.72,8,0.76],[-9.28,0,-11.92,0.72,8,0.76],[9.28,0,-11.92,0.72,8,0.76],[12.72,0,-11.92,0.72,8,0.76]]
    },
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 9.4, h: 2.7, thick: 1.2, color: 'ece5d6' },
    { t: 'relief', near: 2, mass: 0, edge: 2, w: 3.4, y: 19.2, h: 0.9, d: 0.24, color: 'd6ccb6' },
    { t: 'balustrade', near: 1, mass: 0, edge: 2, y: 18.62, color: 'ece5d6' },
    {
      t: 'turned',
      at: [0,-8],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: '6a6e70',
      layers: [[19,3.75],[19.25,3.75],[19.27,3.4],[21.7,2.63],[24.4,2.05],[24.52,2.38],[25,2.38]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3b3e40',
      lines: [
        [[1.63,25,-6.37],[1.63,26.1,-6.37],0.05],
        [[1.63,25.6,-6.37],[-1.63,25.6,-6.37],0.04],
        [[-1.63,25,-6.37],[-1.63,26.1,-6.37],0.05],
        [[-1.63,25.6,-6.37],[-1.63,25.6,-9.63],0.04],
        [[-1.63,25,-9.63],[-1.63,26.1,-9.63],0.05],
        [[-1.63,25.6,-9.63],[1.63,25.6,-9.63],0.04],
        [[1.63,25,-9.63],[1.63,26.1,-9.63],0.05],
        [[1.63,25.6,-9.63],[1.63,25.6,-6.37],0.04]
      ]
    },
    {
      t: 'turned',
      at: [-11,-8.6],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: '6a6e70',
      layers: [[19.7,2.63],[19.95,2.63],[19.97,2.38],[21.86,1.84],[24.02,1.43],[24.12,1.66],[24.5,1.66]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3b3e40',
      lines: [
        [[-9.86,24.5,-7.46],[-9.86,25.6,-7.46],0.05],
        [[-9.86,25.1,-7.46],[-12.14,25.1,-7.46],0.04],
        [[-12.14,24.5,-7.46],[-12.14,25.6,-7.46],0.05],
        [[-12.14,25.1,-7.46],[-12.14,25.1,-9.74],0.04],
        [[-12.14,24.5,-9.74],[-12.14,25.6,-9.74],0.05],
        [[-12.14,25.1,-9.74],[-9.86,25.1,-9.74],0.04],
        [[-9.86,24.5,-9.74],[-9.86,25.6,-9.74],0.05],
        [[-9.86,25.1,-9.74],[-9.86,25.1,-7.46],0.04]
      ]
    },
    {
      t: 'turned',
      at: [11,-8.6],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: '6a6e70',
      layers: [[19.7,2.63],[19.95,2.63],[19.97,2.38],[21.86,1.84],[24.02,1.43],[24.12,1.66],[24.5,1.66]]
    },
    {
      t: 'rods',
      near: 1,
      color: '3b3e40',
      lines: [
        [[12.14,24.5,-7.46],[12.14,25.6,-7.46],0.05],
        [[12.14,25.1,-7.46],[9.86,25.1,-7.46],0.04],
        [[9.86,24.5,-7.46],[9.86,25.6,-7.46],0.05],
        [[9.86,25.1,-7.46],[9.86,25.1,-9.74],0.04],
        [[9.86,24.5,-9.74],[9.86,25.6,-9.74],0.05],
        [[9.86,25.1,-9.74],[12.14,25.1,-9.74],0.04],
        [[12.14,24.5,-9.74],[12.14,25.6,-9.74],0.05],
        [[12.14,25.1,-9.74],[12.14,25.1,-7.46],0.04]
      ]
    },
    { t: 'finial', near: 1, at: [-12.9,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    { t: 'finial', near: 1, at: [-9.1,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    { t: 'finial', near: 1, at: [-4.9,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    { t: 'finial', near: 1, at: [4.9,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    { t: 'finial', near: 1, at: [9.1,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    { t: 'finial', near: 1, at: [12.9,19.6,-11.5], h: 1.5, kind: 'ball', color: 'ece5d6' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'ece5d6',
      at: [[-12.9,18.55,-11.5,0.4,1.1,0.4],[-9.1,18.55,-11.5,0.4,1.1,0.4],[-4.9,18.55,-11.5,0.4,1.1,0.4],[4.9,18.55,-11.5,0.4,1.1,0.4],[9.1,18.55,-11.5,0.4,1.1,0.4],[12.9,18.55,-11.5,0.4,1.1,0.4]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'd9d2c2',
      faces: [
        [[-3.9,4.9,-11.799999999999999],[-8.1,4.9,-11.799999999999999],[-8.1,3.7,-14.399999999999999],[-3.9,3.7,-14.399999999999999]],
        [[8.1,4.9,-11.799999999999999],[3.9,4.9,-11.799999999999999],[3.9,3.7,-14.399999999999999],[8.1,3.7,-14.399999999999999]],
        [[2.1,4.9,-11.799999999999999],[-2.1,4.9,-11.799999999999999],[-2.1,3.7,-14.399999999999999],[2.1,3.7,-14.399999999999999]]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '5b5d5e',
      lines: [
        [[-8,0,-14.35],[-8,3.7,-14.35],0.05],
        [[-4,0,-14.35],[-4,3.7,-14.35],0.05],
        [[-2,0,-14.35],[-2,3.7,-14.35],0.05],
        [[2,0,-14.35],[2,3.7,-14.35],0.05],
        [[4,0,-14.35],[4,3.7,-14.35],0.05],
        [[8,0,-14.35],[8,3.7,-14.35],0.05]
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
