// Royal Palace of Brussels: Royal Palace of Brussels facing the park: a long stone front of three storeys with a pedimented middle of tall columns under a square slate dome, corner pavilions with steep slate roofs, and low curved galleries that lead to two end pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_palace_of_brussels',
  title: 'Royal Palace of Brussels',
  anchor: [4.3624453,50.8419281],
  heading: -0.316506,
  description: 'Royal Palace of Brussels facing the park: a long stone front of three storeys with a pedimented middle of tall columns under a square slate dome, corner pavilions with steep slate roofs, and low curved galleries that lead to two end pavilions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -151.8,
    z: -47.4,
    step: 12,
    nx: 25,
    h: [-1.4,-1.4,-1.4,-1.4,-1.5,-1.4,-1.2,-1.2,-1.2,-1.3,-1.3,-1.4,-1.4,-1.5,-1.4,-1.4,-1.3,-1.3,-1,-0.8,-0.5,-0.1,0.4,0.8,1.3,-1.1,-1.2,-1.1,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.2,-1.2,-1.3,-1.3,-1.3,-1.3,-1.2,-1.1,-1,-0.8,-0.4,-0.2,0.2,0.6,1.2,1.7,-0.9,-0.9,-0.9,-1,-1,-1,-0.9,-0.9,-0.9,-1,-1.1,-1,-1.1,-1,-1,-0.8,-0.7,-0.6,-0.4,0,0.2,0.6,1,1.5,2.1,-0.6,-0.5,-0.6,-0.6,-0.6,-0.7,-0.6,-0.6,-0.6,-0.8,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.3,0.7,1,1.5,2,2.7,-0.2,-0.2,-0.2,-0.1,-0.1,-0.3,-0.3,-0.2,-0.1,-0.2,-0.2,-0.2,-0.1,0,0.1,0.3,0.3,0.5,0.6,0.8,1.1,1.5,1.9,2.5,3.2,0.2,0.2,0.2,0.3,0.4,0.3,0.4,0.4,0.4,0.5,0.5,0.6,0.6,0.7,0.8,0.9,1,1.1,1.2,1.4,1.7,2,2.4,3,3.8,0.7,0.7,0.7,0.8,0.9,0.9,1,1.1,1.2,1.3,1.4,1.5,1.5,1.6,1.6,1.7,1.7,1.8,1.8,1.9,2.2,2.5,2.9,3.6,4.2,1.2,1.2,1.3,1.5,1.5,1.6,1.6,1.8,2,2.1,2.3,2.4,2.5,2.5,2.5,2.5,2.5,2.5,2.4,2.5,2.7,3.1,3.4,4,4.6,1.7,1.7,1.9,2.1,2.1,2.2,2.4,2.5,2.8,3,3.2,3.3,3.3,3.3,3.2,3.2,3.3,3.2,3.1,3.1,3.3,3.6,3.9,4.4,5.1,2.1,2.2,2.4,2.5,2.7,2.9,3,3.2,3.5,3.7,3.9,4,4,4.1,4,3.9,3.9,3.9,3.8,3.7,3.8,4,4.4,4.9,5.4,2.6,2.6,2.8,3.1,3.2,3.4,3.6,3.8,4.1,4.3,4.5,4.6,4.7,4.7,4.6,4.5,4.5,4.5,4.4,4.3,4.3,4.5,4.8,5.3,5.7,3,3.1,3.2,3.4,3.6,3.8,4,4.2,4.5,4.7,5,5.1,5.1,5.2,5.2,5,5,5,5,4.9,4.9,5,5.3,5.7,6.1]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'd3c8ae',
    trim: 'ddd3bb',
    roof: '4c525c',
    base: 'bdb199',
    glass: '46505a',
    door: '4a3a2c',
    metal: '5a5f66',
    gold: 'b99a54'
  },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-80.3,6],[-80.2,9.8],[-71.8,10.2],[-72.1,35.3],[-79.2,35.4],[-79.2,43.8],[-80.6,43.9],[-79.3,63.5],[-55.9,63.5],[-23.2,63.9],[-1.4,63.8],[31.4,63.5],[54.9,63.6],[54.8,44],[53.1,35.8],[53.1,32.2],[47.5,32],[48,10.5],[55.7,10.5],[56,-4],[-80.6,-4]],
        holes: [[[-56.1,44.2],[-34.8,44.1],[-35,17.2],[-56,17.1]],[[10.4,44],[31.8,44.1],[31.9,9.8],[10.6,9.6]]]
      },
      h: 16.5,
      floors: [5.6,6.4,4.5],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: { "0": { head: 'flat', h: 0.55 }, "1": { h: 0.6 }, "2": { h: 0.45 } }
      },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-12,1.2,96,21.6,0] },
      h: 18.6,
      floors: [6,7,4.6],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: {
          "0": { head: 'round', h: 0.66, surround: 'none' },
          "1": { h: 0.66, surround: 'pediment' },
          "2": { h: 0.5, surround: 'flat' }
        }
      },
      base: { h: 1.1, out: 0.12 },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'mansard', lower: 2.6, lowerRise: 4.4, upper: 14, crest: '5a5f66' }
    },
    {
      of: { rect: [45.4,-0.6,20.6,24.2,0] },
      h: 19.8,
      floors: [6,7.2,5],
      face: {
        style: 'palazzo',
        bay: 4.6,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: {
          "0": { head: 'round', h: 0.66, surround: 'none' },
          "1": { h: 0.66, surround: 'pediment' },
          "2": { h: 0.5, surround: 'flat' }
        }
      },
      courses: [1],
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 4.6, w: 0.95, d: 0.5, y: 6.3 },
      roof: { type: 'mansard', lower: 4.2, lowerRise: 8, upper: 8, deck: true, crest: '5a5f66' }
    },
    {
      of: { rect: [-69.4,-0.8,20.6,24.4,0] },
      h: 19.8,
      floors: [6,7.2,5],
      face: {
        style: 'palazzo',
        bay: 4.6,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: {
          "0": { head: 'round', h: 0.66, surround: 'none' },
          "1": { h: 0.66, surround: 'pediment' },
          "2": { h: 0.5, surround: 'flat' }
        }
      },
      courses: [1],
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 4.6, w: 0.95, d: 0.5, y: 6.3 },
      roof: { type: 'mansard', lower: 4.2, lowerRise: 8, upper: 8, deck: true, crest: '5a5f66' }
    },
    {
      of: { rect: [-11.9,-2.4,27.4,23,0] },
      h: 20.4,
      floors: [6,7.4,5.4],
      face: {
        style: 'palazzo',
        bay: 4.2,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: {
          "0": { head: 'round', h: 0.66, surround: 'none' },
          "1": { h: 0.66, surround: 'pediment' },
          "2": { h: 0.5, surround: 'flat' }
        }
      },
      courses: [1],
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-11.9,2.2,18,15.4,0] },
      y: 20.4,
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'dome', rise: 8.6, ribs: '6c727b', over: 0.4 }
    },
    {
      of: { rect: [-11.9,2.2,6,5.4,0] },
      y: 31.2,
      h: 1.5,
      floors: 1,
      face: 'blank',
      near: 1,
      slot: 'trim',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: '5a5f66' }
    },
    {
      of: { rect: [42.7,58,24.6,27,0] },
      h: 18.4,
      floors: [5.8,6.6,5],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: { "0": { head: 'flat', h: 0.55 }, "1": { h: 0.6 }, "2": { h: 0.45 } }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: { rect: [-67.6,58,25.4,27,0] },
      h: 18.4,
      floors: [5.8,6.6,5],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: { "0": { head: 'flat', h: 0.55 }, "1": { h: 0.6 }, "2": { h: 0.45 } }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: { rect: [-12.3,54,21.6,36.4,0] },
      h: 18,
      floors: [5.8,6.4,5],
      face: {
        style: 'palazzo',
        bay: 4,
        w: 1.6,
        lights: [2,3],
        glass: '46505a',
        rows: { "0": { head: 'flat', h: 0.55 }, "1": { h: 0.6 }, "2": { h: 0.45 } }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: {
        ring: [[55,1.8],[68.3,2.2],[68.2,-2.3],[79.8,-3.7],[87.5,-7.5],[91.5,-11.1],[96.1,-18.4],[97.3,-24.8],[97,-27],[91.4,-27],[91.6,-23.6],[90.1,-19],[86.7,-13.7],[79.5,-9.6],[68.6,-7.8],[55,-8]]
      },
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.6 },
      base: { h: 0.9, out: 0.1 },
      cornice: 'classical',
      pilasters: { bay: 3.6, w: 0.45, d: 0.15 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[-79,1.7],[-91.8,1.7],[-92,-2.4],[-98.4,-2.7],[-106.6,-4.8],[-113.8,-9],[-116.8,-12.2],[-120.8,-20.2],[-121.7,-31],[-115.7,-31],[-115.5,-21.7],[-111.9,-14.8],[-105.1,-9.8],[-99.2,-8.2],[-91.9,-8.2],[-79,-8.1]]
      },
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.6 },
      base: { h: 0.9, out: 0.1 },
      cornice: 'classical',
      pilasters: { bay: 3.6, w: 0.45, d: 0.15 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[98.1,-25.4],[110.7,-25.8],[110.6,-24.7],[116.8,-24.6],[127.8,-26.2],[122.1,-41.2],[110.7,-42.2],[91.1,-42.5],[91,-27],[97.6,-25.2]]
      },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.62 },
      base: { h: 0.9, out: 0.1 },
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.55, d: 0.2 },
      roof: { type: 'hip', pitch: 30, top: 3.4 }
    },
    {
      of: { ring: [[-142.8,-29.2],[-121.7,-29],[-115.7,-29.6],[-115.7,-42.1],[-128.4,-42.3],[-146.8,-41.4],[-146.5,-30.8]] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.62 },
      base: { h: 0.9, out: 0.1 },
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.55, d: 0.2 },
      roof: { type: 'hip', pitch: 30, top: 3.4 }
    },
    {
      of: { rect: [-11.9,-16,22.6,5,0] },
      y: -2.4,
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 4.1, w: 2.4, h: 0.8, sillAt: 0.02, surround: 'none', glass: '2f3438' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'portico',
      near: 1,
      mass: 4,
      edge: 2,
      w: 21,
      depth: 3,
      y: 6.7,
      h: 10.6,
      n: 6,
      r: 0.72,
      order: 'corinthian',
      ped: 4.2
    },
    { t: 'dormers', near: 2, mass: 1, edge: 2, bay: 8, w: 1.6, h: 1.9, in: 0.7, roof: 'round' },
    { t: 'dormers', near: 1, mass: 2, edge: 2, n: 3, w: 1.8, h: 2.2, in: 1, roof: 'round' },
    { t: 'dormers', near: 1, mass: 3, edge: 2, n: 3, w: 1.8, h: 2.2, in: 1, roof: 'round' },
    { t: 'flag', at: [-11.9,34.25,1.6], h: 7, color: '2b2b2b' }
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
