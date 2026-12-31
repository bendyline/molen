// Library of Trinity College Dublin: The Old Library of Trinity College Dublin, built 1712 to 1732 and home of the Book of Kells: a long gray granite building of 27 bays with a dark row of arches on the ground floor, two rows of tall white sash windows, a stone balustrade and a lead-roofed pavilion at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'library_of_trinity_college_dublin',
  title: 'Library of Trinity College Dublin',
  anchor: [-6.25680306,53.34394322],
  heading: 3.18,
  description: 'The Old Library of Trinity College Dublin, built 1712 to 1732 and home of the Book of Kells: a long gray granite building of 27 bays with a dark row of arches on the ground floor, two rows of tall white sash windows, a stone balustrade and a lead-roofed pavilion at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a9a396', trim: 'c3bcac', roof: '7b8580', base: '8d877b', glass: 'a7b0b3', door: '3a332c' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-20.25,-0.2,23.9,14.5,0] },
      y: 0,
      h: 15.4,
      face: {
        w: 1.35,
        h: 0.66,
        sillAt: 0.17,
        head: 'flat',
        surround: 'flat',
        trim: 'c3bcac',
        frame: 'eeece4',
        glass: 'a7b0b3',
        lights: [4,6],
        edge: 0.3,
        bay: 2.95,
        n: 8,
        rows: {
          "0": {
            head: 'round',
            w: 1.75,
            h: 0.7,
            sillAt: 0.1,
            surround: 'arch',
            trim: '968f82',
            glass: '2b3032',
            frame: '4a4c4c',
            lights: [2,3],
            n: 8
          }
        }
      },
      faces: { "1": 'blank', "3": 'blank' },
      floors: [4.9,5.5,4.8],
      base: { h: 0.5, out: 0.12, color: '8d877b' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.15,
      corniceColor: 'b5ae9f',
      roof: { type: 'flat', color: '7b8580' }
    },
    {
      of: { rect: [20.15,-0.2,23.7,14.5,0] },
      y: 0.02,
      h: 15.4,
      face: {
        w: 1.35,
        h: 0.66,
        sillAt: 0.17,
        head: 'flat',
        surround: 'flat',
        trim: 'c3bcac',
        frame: 'eeece4',
        glass: 'a7b0b3',
        lights: [4,6],
        edge: 0.3,
        bay: 2.95,
        n: 8,
        rows: {
          "0": {
            head: 'round',
            w: 1.75,
            h: 0.7,
            sillAt: 0.1,
            surround: 'arch',
            trim: '968f82',
            glass: '2b3032',
            frame: '4a4c4c',
            lights: [2,3],
            n: 8
          }
        }
      },
      faces: { "1": 'blank', "3": 'blank' },
      floors: [4.9,5.5,4.8],
      base: { h: 0.5, out: 0.12, color: '8d877b' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.15,
      corniceColor: 'b5ae9f',
      roof: { type: 'flat', color: '7b8580' }
    },
    {
      of: { rect: [-0.1,0,16.7,15.7,0] },
      y: 0.02,
      h: 15.4,
      face: {
        w: 1.35,
        h: 0.66,
        sillAt: 0.17,
        head: 'flat',
        surround: 'flat',
        trim: 'c3bcac',
        frame: 'eeece4',
        glass: 'a7b0b3',
        lights: [4,6],
        edge: 0.3,
        bay: 3,
        n: 5,
        rows: {
          "0": {
            head: 'round',
            w: 1.75,
            h: 0.7,
            sillAt: 0.1,
            surround: 'arch',
            trim: '968f82',
            glass: '2b3032',
            frame: '4a4c4c',
            lights: [2,3],
            n: 5
          }
        }
      },
      faces: { "1": 'blank', "3": 'blank' },
      floors: [4.9,5.5,4.8],
      base: { h: 0.5, out: 0.12, color: '8d877b' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.15,
      corniceColor: 'b5ae9f',
      roof: { type: 'flat', color: '7b8580' }
    },
    {
      of: { rect: [36.7,0.05,9.9,19.1,0] },
      y: 0.02,
      h: 15.7,
      face: {
        w: 1.35,
        h: 0.66,
        sillAt: 0.17,
        head: 'flat',
        surround: 'flat',
        trim: 'c3bcac',
        frame: 'eeece4',
        glass: 'a7b0b3',
        lights: [4,6],
        edge: 0.3,
        bay: 2.9,
        n: 3,
        rows: { "0": { head: 'flat', w: 1.35, h: 0.62, sillAt: 0.17, surround: 'flat', trim: 'c3bcac', glass: 'a7b0b3', n: 3 } }
      },
      faces: {
        "1": {
          w: 1.35,
          h: 0.66,
          sillAt: 0.17,
          head: 'flat',
          surround: 'flat',
          trim: 'c3bcac',
          frame: 'eeece4',
          glass: 'a7b0b3',
          lights: [4,6],
          edge: 0.3,
          n: 4,
          rows: { "0": { head: 'flat', w: 1.35, h: 0.62, sillAt: 0.17, surround: 'flat', trim: 'c3bcac', glass: 'a7b0b3', n: 4 } }
        }
      },
      floors: [4.9,5.5,4.8],
      base: { h: 0.5, out: 0.12, color: '8d877b' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.15,
      corniceColor: 'b5ae9f',
      roof: { type: 'flat', color: '7b8580' }
    },
    {
      of: { rect: [-36.65,-0.4,9.4,18.3,0] },
      y: 0.02,
      h: 15.7,
      face: {
        w: 1.35,
        h: 0.66,
        sillAt: 0.17,
        head: 'flat',
        surround: 'flat',
        trim: 'c3bcac',
        frame: 'eeece4',
        glass: 'a7b0b3',
        lights: [4,6],
        edge: 0.3,
        bay: 2.9,
        n: 3,
        rows: { "0": { head: 'flat', w: 1.35, h: 0.62, sillAt: 0.17, surround: 'flat', trim: 'c3bcac', glass: 'a7b0b3', n: 3 } }
      },
      faces: {
        "3": {
          w: 1.35,
          h: 0.66,
          sillAt: 0.17,
          head: 'flat',
          surround: 'flat',
          trim: 'c3bcac',
          frame: 'eeece4',
          glass: 'a7b0b3',
          lights: [4,6],
          edge: 0.3,
          n: 4,
          rows: { "0": { head: 'flat', w: 1.35, h: 0.62, sillAt: 0.17, surround: 'flat', trim: 'c3bcac', glass: 'a7b0b3', n: 4 } }
        }
      },
      floors: [4.9,5.5,4.8],
      base: { h: 0.5, out: 0.12, color: '8d877b' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.15,
      corniceColor: 'b5ae9f',
      roof: { type: 'flat', color: '7b8580' }
    },
    {
      of: { rect: [0,-0.1,66,12.6,0] },
      y: 15.4,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 25, over: 0.1, color: '7b8580', trim: '7b8580' }
    },
    {
      of: { rect: [36.7,0.05,8.6,17.8,0] },
      y: 15.7,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 40, over: 0.1, color: '7b8580', trim: '7b8580', top: 19.5 }
    },
    {
      of: { rect: [-36.65,-0.4,8.1,17,0] },
      y: 15.7,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 40, over: 0.1, color: '7b8580', trim: '7b8580', top: 19.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,2], y: 15.55, d: -0.15, kind: 'stone', color: 'b5ae9f' },
    { t: 'balustrade', mass: 1, edges: [0,2], y: 15.55, d: -0.15, kind: 'stone', color: 'b5ae9f' },
    { t: 'balustrade', mass: 2, edges: [0,2], y: 15.55, d: -0.15, kind: 'stone', color: 'b5ae9f' },
    { t: 'balustrade', mass: 3, edges: [0,1,2,3], y: 15.85, d: -0.15, kind: 'stone', color: 'b5ae9f' },
    { t: 'balustrade', mass: 4, edges: [0,1,2,3], y: 15.85, d: -0.15, kind: 'stone', color: 'b5ae9f' },
    { t: 'door', mass: 4, edge: 3, w: 1.9, h: 3.4, steps: 2, hood: 'pediment', color: '3a332c' },
    { t: 'chimneys', at: [[31,-2.4,20.6,1.3,2.4,0],[-31,2.2,20.6,1.3,2.4,0]], color: 'a9a396', pots: 0 },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '55544f',
      at: [[-8.75,0,7.2,0.22,15.2,0.22,0],[8.55,0,7.2,0.22,15.2,0.22,0],[-31.6,0,7.25,0.22,15.2,0.22,0],[31.5,0,7.25,0.22,15.2,0.22,0]]
    }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
