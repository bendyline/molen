// Mandalay Hill: The Sutaungpyei Pagoda on the summit of Mandalay Hill: a wide terrace of arched and mirrored galleries round a gilded stupa that is seen from the whole city below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mandalay_hill',
  title: 'Mandalay Hill',
  anchor: [96.1074691,22.0149027],
  heading: -0.042674,
  description: 'The Sutaungpyei Pagoda on the summit of Mandalay Hill: a wide terrace of arched and mirrored galleries round a gilded stupa that is seen from the whole city below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.21,-25.97],[-10.41,-26.16],[-10.16,-20.36],[-21.52,-20.42],[-21.68,-11.27],[-26.11,-11.08],[-26.03,10.25],[-21.59,10.34],[-21.45,20.03],[-10.38,19.83],[-10.39,25.93],[10.94,26.13],[10.95,19.75],[21.49,19.86],[21.37,10.72],[26.08,10.8],[26,-10.54],[21.29,-10.61],[21.43,-20.31],[11.18,-20.44]]
    }
  ],
  parts: [],
  ground: {
    x: -30.4,
    z: -30.4,
    step: 6,
    nx: 12,
    h: [-6.3,-4.4,-2.7,-1,-0.5,-0.2,0.2,-1,-2.2,-3.5,-5.5,-7.5,-6,-4,-2.2,-0.5,0,0.3,0.5,-0.6,-1.8,-3.1,-5,-7,-6.2,-4,-2.1,-0.3,0.2,0.4,0.5,-0.4,-1.6,-2.7,-4.6,-6.7,-6.4,-4,-2,0,0.5,0.5,0.5,-0.3,-1.4,-2.4,-4.3,-6.3,-6.8,-4.2,-2.2,-0.2,0.3,0.3,0.3,-0.4,-1.4,-2.3,-4,-5.8,-7.2,-4.7,-2.6,-0.6,0,0,0,-0.6,-1.5,-2.3,-3.7,-5.3,-7.7,-5.1,-3.1,-1,-0.3,-0.3,-0.3,-0.8,-1.6,-2.3,-3.5,-4.8,-8.1,-5.6,-3.6,-1.6,-0.9,-0.9,-0.9,-1.4,-2.2,-2.9,-3.9,-5,-8.5,-6,-4.2,-2.4,-1.6,-1.6,-1.7,-2.1,-2.8,-3.5,-4.4,-5.3,-8.8,-6.5,-4.8,-3.1,-2.3,-2.3,-2.4,-2.8,-3.5,-4.2,-4.9,-5.6,-9.1,-6.9,-5.4,-3.8,-3,-3,-3.1,-3.4,-4,-4.5,-5.2,-5.9,-9.4,-7.4,-6,-4.5,-3.7,-3.7,-3.7,-4,-4.4,-4.9,-5.5,-6.1,-9.7,-7.9,-6.5,-5.2,-4.3,-4.4,-4.4,-4.6,-4.9,-5.2,-5.7,-6.4]
  }
};

const design = {
  front: 10,
  tone: {
    wall: 'e9e2d2',
    wall2: '8fb3a4',
    trim: 'eadfbf',
    roof: '9a4a34',
    roof2: 'd8a63a',
    base: 'cfc6b4',
    glass: '5c6f72',
    door: '8a5a30',
    gold: 'dba93c'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'tile_glazed',
    trim: 'plaster_lime',
    roof: 'metal_painted',
    roof2: 'metal_painted',
    base: 'stone_ashlar',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: 'plan',
      h: 1.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'ddd4c2' }
    },
    { of: 'plan', grow: -4.2, y: 1.6, h: 5.4, hidden: true },
    {
      of: {
        ring: [[6.6,17.4],[6.6,12.4],[12.4,12.4],[12.4,6.6],[17.4,6.6],[17.4,-6.6],[12.4,-6.6],[12.4,-12.4],[6.6,-12.4],[6.6,-17.4],[-6.6,-17.4],[-6.6,-12.4],[-12.4,-12.4],[-12.4,-6.6],[-17.4,-6.6],[-17.4,6.6],[-12.4,6.6],[-12.4,12.4],[-6.6,12.4],[-6.6,17.4]]
      },
      y: 1.6,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.6, w: 2.2, h: 0.74, glass: '6f8a88', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: 'd2c8b4' }
    },
    {
      of: { rect: [0,0,17,17,0] },
      y: 7,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0,0,13.4,13.4,0] },
      y: 10.4,
      h: 1.7,
      floors: 1,
      slot: 'roof2',
      color: 'd8a63a',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'd8a63a',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,20.6,7.4,7,0] },
      y: 1.6,
      h: 5.9,
      floors: 1,
      face: { style: 'arched', n: 1, w: 3.6, h: 0.8, bay: 9, glass: '4a4038' },
      cornice: 'classical',
      roof: { type: 'flared', rise: 1.7, top: 1.2, over: 1.1, lift: 0.7 }
    },
    {
      of: { rect: [0,20.6,4.4,4.2,0] },
      y: 8.6,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 0.9, lift: 0.6 }
    },
    {
      of: { rect: [0,20.6,2.5,2.4,0] },
      y: 10.9,
      h: 1.1,
      near: 1,
      floors: 1,
      slot: 'roof2',
      color: 'd8a63a',
      face: 'blank',
      roof: { type: 'spire', rise: 4.2, slot: 'roof2', color: 'd8a63a', finial: 'spire' }
    },
    {
      of: { rect: [20.6,0,7.4,7,90] },
      y: 1.6,
      h: 5.9,
      floors: 1,
      face: { style: 'arched', n: 1, w: 3.6, h: 0.8, bay: 9, glass: '4a4038' },
      cornice: 'classical',
      roof: { type: 'flared', rise: 1.7, top: 1.2, over: 1.1, lift: 0.7 }
    },
    {
      of: { rect: [20.6,0,4.4,4.2,90] },
      y: 8.6,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 0.9, lift: 0.6 }
    },
    {
      of: { rect: [20.6,0,2.5,2.4,90] },
      y: 10.9,
      h: 1.1,
      near: 1,
      floors: 1,
      slot: 'roof2',
      color: 'd8a63a',
      face: 'blank',
      roof: { type: 'spire', rise: 4.2, slot: 'roof2', color: 'd8a63a', finial: 'spire' }
    },
    {
      of: { rect: [0,-20.6,7.4,7,180] },
      y: 1.6,
      h: 5.9,
      floors: 1,
      face: { style: 'arched', n: 1, w: 3.6, h: 0.8, bay: 9, glass: '4a4038' },
      cornice: 'classical',
      roof: { type: 'flared', rise: 1.7, top: 1.2, over: 1.1, lift: 0.7 }
    },
    {
      of: { rect: [0,-20.6,4.4,4.2,180] },
      y: 8.6,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 0.9, lift: 0.6 }
    },
    {
      of: { rect: [0,-20.6,2.5,2.4,180] },
      y: 10.9,
      h: 1.1,
      near: 1,
      floors: 1,
      slot: 'roof2',
      color: 'd8a63a',
      face: 'blank',
      roof: { type: 'spire', rise: 4.2, slot: 'roof2', color: 'd8a63a', finial: 'spire' }
    },
    {
      of: { rect: [-20.6,0,7.4,7,270] },
      y: 1.6,
      h: 5.9,
      floors: 1,
      face: { style: 'arched', n: 1, w: 3.6, h: 0.8, bay: 9, glass: '4a4038' },
      cornice: 'classical',
      roof: { type: 'flared', rise: 1.7, top: 1.2, over: 1.1, lift: 0.7 }
    },
    {
      of: { rect: [-20.6,0,4.4,4.2,270] },
      y: 8.6,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1.1, over: 0.9, lift: 0.6 }
    },
    {
      of: { rect: [-20.6,0,2.5,2.4,270] },
      y: 10.9,
      h: 1.1,
      near: 1,
      floors: 1,
      slot: 'roof2',
      color: 'd8a63a',
      face: 'blank',
      roof: { type: 'spire', rise: 4.2, slot: 'roof2', color: 'd8a63a', finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: 'all',
      depth: 0,
      thick: 0.5,
      h: 5.2,
      bay: 3.8,
      w: 2.5,
      open: 3.9,
      head: 'round',
      color: 'ece5d6',
      roof: 0
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[12,6.3],[13.1,6.2],[13.2,5.6],[14.3,5.5],[14.4,4.9],[15.4,4.8],[15.5,4.3],[16.3,4.15],[17.4,3.6],[18.8,3.05],[20.2,2.55],[21,2.5],[21.3,2.05],[22.6,1.65],[22.9,1.75],[24,1.3],[25.6,0.95],[26.6,1.05],[28.6,0.5],[31.4,0.22]]
    },
    { t: 'finial', at: [0,31.3,0], h: 2.4, kind: 'spire' },
    {
      t: 'turned',
      near: 1,
      at: [-7,-7],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[10.4,1.15],[11.4,1.1],[11.5,0.85],[12.6,0.7],[13.6,0.3],[15.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7,-7],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[10.4,1.15],[11.4,1.1],[11.5,0.85],[12.6,0.7],[13.6,0.3],[15.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7,7],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[10.4,1.15],[11.4,1.1],[11.5,0.85],[12.6,0.7],[13.6,0.3],[15.4,0.06]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7,7],
      slot: 'roof2',
      color: 'dba93c',
      layers: [[10.4,1.15],[11.4,1.1],[11.5,0.85],[12.6,0.7],[13.6,0.3],[15.4,0.06]]
    },
    { t: 'steps', mass: 0, edge: 10, n: 9, w: 8, h: 1.6, out: 3.4, color: 'cfc6b4' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
