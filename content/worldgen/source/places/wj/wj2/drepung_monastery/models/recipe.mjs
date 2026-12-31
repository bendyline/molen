// Drepung Monastery: The great assembly hall of Drepung: white battered walls with a dark red upper band, black-framed windows, a columned porch with a black hair-cloth frieze and gold discs, and gilded roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drepung_monastery',
  title: 'Drepung Monastery',
  anchor: [91.04696,29.676718],
  heading: -6,
  description: 'The great assembly hall of Drepung: white battered walls with a dark red upper band, black-framed windows, a columned porch with a black hair-cloth frieze and gold discs, and gilded roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.53,-13.89],[-29.24,-14.6],[-32.66,-1.9],[-31.36,15.45],[-22.5,15.59],[-21.98,25.56],[-7.68,26.02],[-7.86,30.17],[19.83,29.7],[19.65,26.54],[33.71,26.72],[31.18,-13.72],[21.27,-13.72],[19.86,-30.04],[-23.74,-29.66]]
    }
  ],
  parts: [],
  ground: {
    x: -37,
    z: -34.4,
    step: 6,
    nx: 14,
    h: [7.5,6.9,6.3,5.7,5,4.3,3.5,2.6,1.2,-0.1,-1.4,-2.7,-4,-5,6.5,6.1,5.6,5.1,4.6,3.8,3.1,2.2,0.7,-0.7,-2.2,-3.5,-4.9,-6,5.6,5.3,4.9,4.6,4.1,3.4,2.7,1.6,0,-1.6,-3.1,-4.6,-6.1,-7.1,4.6,4.5,4.2,3.9,3.5,2.9,2.3,1.1,-0.7,-2.4,-4.1,-5.8,-7.4,-8.1,3.6,3.7,3.5,3.2,2.8,2.1,1.5,0.2,-1.6,-3.3,-5,-6.8,-8.5,-9.1,2.7,2.9,2.7,2.4,2,1.3,0.7,-0.7,-2.5,-4.2,-5.9,-7.7,-9.3,-10.1,1.4,1.6,1.4,1.2,0.8,0.3,-0.3,-1.8,-3.4,-5.1,-6.8,-8.6,-10.1,-11,0.1,0.1,-0.1,-0.2,-0.7,-1.2,-1.8,-3.4,-5,-6.7,-8.2,-9.8,-11.2,-12.1,-1.3,-1.3,-1.5,-1.7,-2.2,-2.7,-3.3,-5,-6.7,-8.2,-9.7,-11.1,-12.3,-13.3,-2.7,-2.8,-3,-3.2,-3.8,-4.4,-5.1,-6.7,-8.2,-9.7,-11,-12.4,-13.5,-14.5,-4.1,-4.3,-4.5,-4.7,-5.5,-6.2,-7.1,-8.3,-9.6,-11,-12.3,-13.6,-14.6,-15.5,-5.4,-5.7,-6,-6.3,-7.2,-8,-8.9,-9.9,-11,-12.2,-13.5,-14.8,-15.7,-16.5,-6.6,-7,-7.4,-7.9,-8.7,-9.6,-10.6,-11.5,-12.4,-13.5,-14.8,-16,-16.7,-17.4,-7.7,-8.3,-8.8,-9.4,-10.3,-11.2,-12.1,-13,-14,-14.9,-15.9,-16.9,-17.5,-18.2]
  }
};

const design = {
  tone: {
    wall: 'eee8db',
    wall2: '6e2b2c',
    trim: '3a2a26',
    roof: '8a7a68',
    base: 'cfc7b6',
    glass: '2a2a30',
    door: '6e2b2c',
    gold: 'd6a33a'
  },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'gravel', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: 3,
      face: {
        bay: 3.6,
        w: 1.1,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        trim: '241e1e',
        frame: '241e1e',
        rows: { "0": 'blank' }
      },
      base: { h: 1.4, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '2b2224' }
    },
    {
      of: 'plan',
      grow: 0.14,
      y: 11.1,
      h: 1.9,
      floors: 1,
      face: 'blank',
      color: '6e2b2c',
      cornice: 'band',
      corniceColor: '2b2224',
      roof: { type: 'none' }
    },
    {
      of: { rect: [1,-12,38,26,0] },
      y: 12.5,
      h: 4.6,
      floors: 1,
      face: { bay: 3.8, w: 1.4, h: 0.55, surround: 'flat', trim: '241e1e', frame: '241e1e' },
      roof: { type: 'flat', parapet: 0.4, coping: '2b2224' }
    },
    {
      of: { rect: [1,-12,38.3,26.3,0] },
      y: 15.8,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: '6e2b2c',
      cornice: 'band',
      corniceColor: 'd6a33a',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-10,-18,8,8,0] },
      y: 17.1,
      h: 2,
      floors: 1,
      color: '6e2b2c',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'd6a33a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.5, color: 'd6a33a', finial: 'spire' }
    },
    {
      of: { rect: [1,-20,11,9,0] },
      y: 17.1,
      h: 2,
      floors: 1,
      color: '6e2b2c',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'd6a33a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.5, color: 'd6a33a', finial: 'spire' }
    },
    {
      of: { rect: [12,-18,8,8,0] },
      y: 17.1,
      h: 2,
      floors: 1,
      color: '6e2b2c',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'd6a33a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.5, color: 'd6a33a', finial: 'spire' }
    },
    {
      of: { rect: [6,26.8,26,7,0] },
      y: 6.6,
      h: 5.6,
      floors: 1,
      color: 'eee8db',
      face: { bay: 2.6, w: 1.7, h: 0.6, surround: 'flat', trim: '241e1e', frame: '6e2b2c' },
      roof: { type: 'flat', parapet: 0.5, coping: '2b2224' }
    }
  ],
  parts: [
    { t: 'box', at: [6,2.2,30.15], size: [25,4.4,0.14], color: '3a1c1e', slot: 'trim' },
    { t: 'column', near: 1, at: [-5.6,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [-2.3,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [1,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [4.4,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [7.6,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [11,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [14.3,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'column', near: 1, at: [17.6,31], y: 2.2, h: 4.4, r: 0.3, order: 'square', color: '8a2a26' },
    { t: 'box', at: [6,6.6,30.7], size: [26.4,2.1,1.5], color: '2b2224', slot: 'trim' },
    {
      t: 'turned',
      at: [-4,31.55],
      layers: [[7.1000000000000005,0.12],[7.65,0.55],[8.200000000000001,0.12]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [1,31.55],
      layers: [[7.1000000000000005,0.12],[7.65,0.55],[8.200000000000001,0.12]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [6,31.55],
      layers: [[7.1000000000000005,0.12],[7.65,0.55],[8.200000000000001,0.12]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [11,31.55],
      layers: [[7.1000000000000005,0.12],[7.65,0.55],[8.200000000000001,0.12]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [16,31.55],
      layers: [[7.1000000000000005,0.12],[7.65,0.55],[8.200000000000001,0.12]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    { t: 'box', at: [6,8.7,31], size: [26.8,0.5,2.2], color: 'eee8db', slot: 'trim' },
    { t: 'box', at: [6,12.7,30.45], size: [26.2,1.3,0.2], color: '6e2b2c', slot: 'trim' },
    {
      t: 'turned',
      at: [-3,30.65],
      layers: [[12.9,0.1],[13.35,0.45],[13.799999999999999,0.1]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [6,30.65],
      layers: [[12.9,0.1],[13.35,0.45],[13.799999999999999,0.1]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [15,30.65],
      layers: [[12.9,0.1],[13.35,0.45],[13.799999999999999,0.1]],
      near: 2,
      slot: 'trim',
      color: 'd6a33a'
    },
    { t: 'box', at: [6,0,33.4], size: [24,0.75,3.6], color: 'bdb4a2', slot: 'base' },
    { t: 'box', at: [6,0.75,32.7], size: [23,0.75,2.2], color: 'bdb4a2', slot: 'base' },
    { t: 'box', at: [6,1.5,32], size: [22,0.7,0.9], color: 'bdb4a2', slot: 'base' },
    {
      t: 'turned',
      at: [-7,29.8],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [19,29.8],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [-28,-12],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [30,-11],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [-22,-28],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [18,-28],
      layers: [[12.7,0.35],[13,0.55],[14.2,0.5],[14.5,0.7],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [-18,0],
      layers: [[17.3,0.35],[17.6,0.55],[18.8,0.5],[19.1,0.7],[19.3,0.15],[19.7,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [19,0],
      layers: [[17.3,0.35],[17.6,0.55],[18.8,0.5],[19.1,0.7],[19.3,0.15],[19.7,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
    },
    {
      t: 'turned',
      at: [6,29.6],
      layers: [[12.5,0.4],[13.2,0.15],[13.7,0.9],[14.2,0.95],[14.7,0.15],[15.1,0.05]],
      near: 1,
      slot: 'trim',
      color: 'd6a33a'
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
