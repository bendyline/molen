// Juyong Pass: The south gate of Juyong Pass, a fortress of the Great Wall north of Beijing: a gate tower with three rows of eaves on a brick gatehouse, with the curved barbican before it and the crenellated wall running up to both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'juyong_pass',
  title: 'Juyong Pass',
  anchor: [116.0686026,40.2881071],
  heading: 0.361258,
  description: 'The south gate of Juyong Pass, a fortress of the Great Wall north of Beijing: a gate tower with three rows of eaves on a brick gatehouse, with the curved barbican before it and the crenellated wall running up to both sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.3,
    z: -13.7,
    step: 6,
    nx: 18,
    h: [9.6,8.8,8.1,7.3,5.8,3.8,2,0.4,-1.1,-2.6,-4.2,-5.7,-7.3,-8.8,-10.5,-12.2,-14.1,-16.1,9.3,8.6,7.8,7,5.2,3.3,1.5,-0.2,-1.7,-3.2,-4.7,-6.2,-7.8,-9.4,-11,-12.7,-14.4,-16.4,8.7,8,7.4,6.4,4.8,3,1.3,-0.4,-2.1,-3.8,-5.3,-6.7,-8.1,-9.6,-11.2,-12.8,-14.8,-16.8,7.9,7.1,6.4,5.5,4.3,2.8,1.1,-0.6,-2.3,-4,-5.6,-7,-8.3,-9.6,-11.1,-12.7,-14.7,-16.9,7,6.1,5.3,4.5,3.6,2.3,0.8,-0.9,-2.5,-4.2,-5.7,-7,-8.3,-9.6,-11,-12.5,-14.6,-16.8,6.2,5.2,4.4,3.8,3.1,1.9,0.5,-1,-2.6,-4.3,-5.8,-7.1,-8.3,-9.7,-11,-12.7,-14.7,-16.8,5.4,4.4,3.7,3.1,2.4,1.5,0.4,-1,-2.5,-4,-5.6,-7.1,-8.4,-9.7,-11,-12.8,-14.7,-16.6,4.5,3.7,3,2.4,1.7,0.9,-0.1,-1.3,-2.4,-3.9,-5.6,-7.2,-8.6,-10,-11.4,-12.9,-14.6,-16.4,3.7,3,2.4,1.8,1.1,0.4,-0.5,-1.7,-2.9,-4.2,-5.7,-7.4,-9,-10.5,-11.8,-13.2,-14.8,-16.4,3,2.4,1.8,1.1,0.5,-0.2,-1.1,-2.2,-3.3,-4.6,-5.9,-7.5,-9.2,-10.9,-12.2,-13.5,-15,-16.6,2.3,1.7,1.1,0.4,-0.2,-1,-1.9,-3,-4,-4.9,-6,-7.7,-9.5,-11,-12.3,-13.6,-15.2,-16.9,1.6,1,0.4,-0.3,-0.9,-1.8,-2.8,-3.7,-4.8,-5.8,-6.8,-8.1,-9.7,-11,-12.3,-13.6,-15.2,-16.8,0.8,0.3,-0.3,-0.9,-1.6,-2.6,-3.6,-4.5,-5.6,-6.6,-7.5,-8.5,-9.8,-11.1,-12.3,-13.6,-15,-16.6,0,-0.4,-1,-1.6,-2.4,-3.4,-4.4,-5.3,-6.2,-7.1,-7.9,-8.7,-9.8,-11.1,-12.4,-13.7,-15,-16.2]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'a39a8c',
    trim: '8d3326',
    roof: '62676a',
    roof2: '3f7a62',
    base: 'a39a8c',
    glass: '5a2f28',
    door: '7a2d24',
    wall2: '8d3326',
    gold: 'c79a3a'
  },
  mat: { wall: 'brick', wall2: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,33,18,0] },
      y: 10,
      h: 0.3,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'a39a8c' }
    },
    {
      of: { rect: [0,0,18.6,8.2,0] },
      y: 10.3,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      color: '8d3326',
      face: { style: 'shoji', bay: 3.1, w: 2.4, h: 0.74, glass: '5a2f28', frame: '7a2d24' },
      pilasters: { bay: 3.1, w: 0.5, d: 0.25, color: '8d3326' },
      roof: { type: 'flared', rise: 2.6, top: 1.5, over: 3, lift: 0.6, trim: '3f7a62' }
    },
    {
      of: { rect: [0,0,17.6,7.4,0] },
      y: 17,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      color: '8d3326',
      face: { style: 'shoji', bay: 2.9, w: 2.2, h: 0.7, glass: '5a2f28', frame: '7a2d24' },
      pilasters: { bay: 2.94, w: 0.45, d: 0.25, color: '8d3326' },
      roof: { type: 'flared', rise: 2, top: 1.3, over: 2.6, lift: 0.6, trim: '3f7a62' }
    },
    {
      of: { rect: [0,0,16.8,6.6,0] },
      y: 21.2,
      h: 2,
      floors: 1,
      slot: 'wall2',
      color: '3f6f66',
      face: { style: 'shoji', bay: 2.8, w: 2.1, h: 0.6, glass: '5a2f28', frame: '7a2d24' },
      roof: { type: 'irimoya', rise: 5.4, over: 2.7, lift: 1, gablet: 0.55, trim: '3f7a62', gableColor: '8d3326', crest: true }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      w: 34,
      h: 10,
      thick: 19,
      arches: [{"w":4.8,"h":6.4}],
      color: 'a39a8c',
      slot: 'wall',
      trim: 'b8b0a2',
      cornice: 'simple',
      crenel: { w: 1.1, gap: 0.6, h: 1.5, t: 0.45 }
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 4.3,
      depth: 2.4,
      r: 0.26,
      bay: 3.2,
      beam: 0.5,
      color: '8d3326',
      roof: 0,
      extend: true
    },
    {
      t: 'colonnade',
      mass: 2,
      edges: 'all',
      y: -0.2,
      h: 2.7,
      depth: 1.5,
      r: 0.2,
      bay: 3,
      beam: 0.4,
      color: '8d3326',
      roof: 0,
      rail: 1,
      extend: true
    },
    {
      t: 'wall',
      path: [[-36.17,2.37],[-26.69,2.74],[-16.39,2.36]],
      h: 8.4,
      thick: 5.4,
      crenel: { w: 1.1, gap: 0.6, h: 1.4, t: 0.45 }
    },
    {
      t: 'wall',
      path: [[14.16,2.14],[20.12,3.33],[37.31,8.75],[54.51,14.18]],
      h: 8.4,
      thick: 5.4,
      crenel: { w: 1.1, gap: 0.6, h: 1.4, t: 0.45 }
    },
    {
      t: 'wall',
      path: [[-25.53,5.32],[-27.09,20.77],[-25.49,36.34],[-22.93,43.72],[-17.45,49],[-8.85,51.71],[-0.31,51.73],[8.54,48.13],[13.82,42.64],[16.55,29.77],[19.64,7.42]],
      h: 8.4,
      thick: 5.4,
      crenel: { w: 1.1, gap: 0.6, h: 1.4, t: 0.45 }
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
