// Hase-dera (Kamakura): Hase-dera in Kamakura: the Kannon hall with black timber, white plaster and two deep curved roofs of gray tile above a broad stone stair, the taller hall of the great Kannon behind it, an incense pavilion with a green copper roof between stone lanterns, the Amida hall, and the bell tower on its stone base.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hase_dera_kamakura',
  title: 'Hase-dera (Kamakura)',
  anchor: [139.53300051,35.31246407],
  heading: 0,
  description: 'Hase-dera in Kamakura: the Kannon hall with black timber, white plaster and two deep curved roofs of gray tile above a broad stone stair, the taller hall of the great Kannon behind it, an incense pavilion with a green copper roof between stone lanterns, the Amida hall, and the bell tower on its stone base.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-15.13,-8.98],[-15.13,9.05],[15.33,9.05],[15.33,-8.98]]}], parts: [] };

const design = {
  ground: false,
  bury: 3,
  front: 1,
  eastern: 'jp',
  tone: {
    wall: 'e2ddd0',
    roof: '5c6064',
    roof2: '8fa28c',
    trim: '3f342c',
    base: 'b3afa4',
    glass: '32261e',
    door: '3f342c',
    gold: 'c2a050'
  },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', roof2: 'metal_copper', base: 'stone_granite' },
  masses: [
    { of: 'plan', h: 1.4, floors: 1, face: 'blank', base: false, cornice: 'none', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [6,0,14.4,11.6,-90] },
      y: 1.4,
      h: 4.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.5,
        h: 0.42,
        sillAt: 0.3,
        head: 'ogee',
        frame: '3f342c',
        trim: '3f342c',
        glass: '2f2823',
        surround: 'flat'
      },
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        pitch: 27,
        over: 3.1,
        top: 2.6,
        lift: 1,
        rafters: 'd9d3c4',
        brackets: '4a3d33',
        cap: '43474b',
        color: '5c6064'
      }
    },
    {
      of: { rect: [6,0,11.6,8.6,-90] },
      y: 6,
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 36,
        over: 3,
        dir: 90,
        gablet: 0.6,
        lift: 1.2,
        gableColor: 'e2ddd0',
        rafters: 'd9d3c4',
        brackets: '4a3d33',
        cap: '43474b',
        color: '5c6064'
      }
    },
    {
      of: { rect: [-7.6,0,15,13.6,-90] },
      y: 1.4,
      h: 9.4,
      floors: [5,4.4],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.5,
        h: 0.42,
        sillAt: 0.3,
        head: 'ogee',
        frame: '3f342c',
        trim: '3f342c',
        glass: '2f2823',
        surround: 'flat',
        rows: { "1": 'blank' }
      },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 38,
        over: 2.4,
        dir: 90,
        gablet: 0.62,
        lift: 1.1,
        gableColor: 'e2ddd0',
        rafters: 'd9d3c4',
        brackets: '4a3d33',
        cap: '43474b',
        color: '5c6064'
      }
    },
    {
      of: { rect: [-0.2,0,10,2.6,-90] },
      y: 1.4,
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'e2ddd0',
      roof: { type: 'flat', color: '8fa28c' }
    },
    {
      of: { rect: [20,0.4,3.2,3.2,-90] },
      y: 2.8,
      h: 0.24,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '3f342c',
      roof: {
        type: 'flared',
        pitch: 32,
        over: 1.2,
        lift: 0.35,
        rafters: '3f342c',
        brackets: false,
        color: '93a591',
        cap: '7e917d',
        slot: 'roof2'
      }
    },
    {
      of: { rect: [0.9,-16,11,10.6,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.5,
        h: 0.42,
        sillAt: 0.3,
        head: 'ogee',
        frame: '3f342c',
        trim: '3f342c',
        glass: '2f2823',
        surround: 'flat'
      },
      base: { h: 0.9, out: 0.8, color: 'b3afa4' },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 34,
        over: 2.1,
        dir: 90,
        gablet: 0.55,
        lift: 0.8,
        gableColor: 'e2ddd0',
        rafters: 'd9d3c4',
        brackets: '4a3d33',
        cap: '43474b',
        color: '5c6064'
      }
    },
    {
      of: { rect: [11.7,-28.3,4.4,4.8,-90] },
      y: 5.75,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '7b7267',
      roof: {
        type: 'irimoya',
        pitch: 36,
        over: 1.5,
        dir: 0,
        gablet: 0.6,
        lift: 0.6,
        gableColor: '6a6055',
        rafters: 'c9c2b2',
        brackets: '4a3d33',
        cap: '43474b',
        color: '5c6064'
      }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [12.85,7.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,7.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    {
      t: 'turned',
      at: [12.85,4.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,4.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    {
      t: 'turned',
      at: [12.85,1.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,1.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    {
      t: 'turned',
      at: [12.85,-1.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,-1.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    {
      t: 'turned',
      at: [12.85,-4.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,-4.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    {
      t: 'turned',
      at: [12.85,-7.6],
      layers: [[1.4,0.42],[1.7,0.42],[1.72,0.33],[5,0.31]],
      color: '3f342c',
      n: 10,
      near: 1
    },
    { t: 'turned', at: [12.85,-7.6], layers: [[1.4,0.46],[1.9,0.44]], color: '6f8a86', n: 10, near: 3 },
    { t: 'boxes', color: '3f342c', at: [[12.85,4.5,0,15.8,0.42,0.34,-90],[12.85,3.9,0,15.8,0.2,0.2,-90]], near: 1 },
    {
      t: 'boxes',
      color: 'ece8dc',
      at: [[12.85,4.1,6.1,1.7,0.4,0.12,-90],[12.85,4.1,3.1,1.7,0.4,0.12,-90],[12.85,4.1,0,1.7,0.4,0.12,-90],[12.85,4.1,-3.1,1.7,0.4,0.12,-90],[12.85,4.1,-6.1,1.7,0.4,0.12,-90]],
      near: 2
    },
    { t: 'boxes', color: '2a2320', at: [[11.87,1.4,0,9,3.5,0.14,-90]] },
    {
      t: 'boxes',
      color: 'ece8dc',
      at: [[12,1.45,4.3,0.5,3.4,0.14,-90],[12,1.45,2.9,0.5,3.4,0.14,-90],[12,1.45,1.45,0.5,3.4,0.14,-90],[12,1.45,-1.45,0.5,3.4,0.14,-90],[12,1.45,-2.9,0.5,3.4,0.14,-90],[12,1.45,-4.3,0.5,3.4,0.14,-90]],
      near: 1
    },
    {
      t: 'boxes',
      color: '4a3c32',
      at: [[11.98,1.5,3.6,0.85,3.2,0.1,-90],[11.98,1.5,2.2,0.85,3.2,0.1,-90],[11.98,1.5,-2.2,0.85,3.2,0.1,-90],[11.98,1.5,-3.6,0.85,3.2,0.1,-90]],
      near: 2
    },
    { t: 'boxes', color: '6a4a34', at: [[12.1,4.95,0,2.6,0.9,0.12,-90]], near: 2 },
    { t: 'boxes', color: '3f342c', at: [[10.33,8,0,11.7,0.3,0.16,-90],[10.33,9.55,0,11.7,0.34,0.2,-90]], near: 1 },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[10.35,7.4,5.8,0.34,2.6,0.24,-90],[10.35,7.4,2.9,0.34,2.6,0.24,-90],[10.35,7.4,0,0.34,2.6,0.24,-90],[10.35,7.4,-2.9,0.34,2.6,0.24,-90],[10.35,7.4,-5.8,0.34,2.6,0.24,-90]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[10.38,9.05,4.35,1.3,0.4,0.2,-90],[10.38,9.05,1.45,1.3,0.4,0.2,-90],[10.38,9.05,-1.45,1.3,0.4,0.2,-90],[10.38,9.05,-4.35,1.3,0.4,0.2,-90]],
      near: 3
    },
    { t: 'boxes', color: '3f342c', at: [[6,8,5.83,8.7,0.3,0.16,0],[6,9.55,5.83,8.7,0.34,0.2,0]], near: 1 },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[1.7,7.4,5.85,0.34,2.6,0.24,0],[4.567,7.4,5.85,0.34,2.6,0.24,0],[7.433,7.4,5.85,0.34,2.6,0.24,0],[10.3,7.4,5.85,0.34,2.6,0.24,0]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[3.133,9.05,5.88,1.3,0.4,0.2,0],[6,9.05,5.88,1.3,0.4,0.2,0],[8.867,9.05,5.88,1.3,0.4,0.2,0]],
      near: 3
    },
    { t: 'boxes', color: '3f342c', at: [[1.67,8,0,11.7,0.3,0.16,90],[1.67,9.55,0,11.7,0.34,0.2,90]], near: 1 },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[1.65,7.4,-5.8,0.34,2.6,0.24,90],[1.65,7.4,-2.9,0.34,2.6,0.24,90],[1.65,7.4,0,0.34,2.6,0.24,90],[1.65,7.4,2.9,0.34,2.6,0.24,90],[1.65,7.4,5.8,0.34,2.6,0.24,90]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[1.62,9.05,-4.35,1.3,0.4,0.2,90],[1.62,9.05,-1.45,1.3,0.4,0.2,90],[1.62,9.05,1.45,1.3,0.4,0.2,90],[1.62,9.05,4.35,1.3,0.4,0.2,90]],
      near: 3
    },
    { t: 'boxes', color: '3f342c', at: [[6,8,-5.83,8.7,0.3,0.16,180],[6,9.55,-5.83,8.7,0.34,0.2,180]], near: 1 },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[10.3,7.4,-5.85,0.34,2.6,0.24,180],[7.433,7.4,-5.85,0.34,2.6,0.24,180],[4.567,7.4,-5.85,0.34,2.6,0.24,180],[1.7,7.4,-5.85,0.34,2.6,0.24,180]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[8.867,9.05,-5.88,1.3,0.4,0.2,180],[6,9.05,-5.88,1.3,0.4,0.2,180],[3.133,9.05,-5.88,1.3,0.4,0.2,180]],
      near: 3
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[-7.6,5.9,7.53,13.7,0.3,0.14,0],[-7.6,9.8,7.53,13.7,0.34,0.16,0],[-7.6,7.9,7.53,13.7,0.2,0.12,0]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[-14.3,1.4,7.55,0.36,9.3,0.2,0],[-10.95,1.4,7.55,0.36,9.3,0.2,0],[-7.6,1.4,7.55,0.36,9.3,0.2,0],[-4.25,1.4,7.55,0.36,9.3,0.2,0],[-0.9,1.4,7.55,0.36,9.3,0.2,0]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[-7.6,5.9,-7.53,13.7,0.3,0.14,-180],[-7.6,9.8,-7.53,13.7,0.34,0.16,-180],[-7.6,7.9,-7.53,13.7,0.2,0.12,-180]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[-0.9,1.4,-7.55,0.36,9.3,0.2,-180],[-4.25,1.4,-7.55,0.36,9.3,0.2,-180],[-7.6,1.4,-7.55,0.36,9.3,0.2,-180],[-10.95,1.4,-7.55,0.36,9.3,0.2,-180],[-14.3,1.4,-7.55,0.36,9.3,0.2,-180]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[0.35,1.4,7.25,0.36,4.5,0.2,0],[4.12,1.4,7.25,0.36,4.5,0.2,0],[7.89,1.4,7.25,0.36,4.5,0.2,0],[11.66,1.4,7.25,0.36,4.5,0.2,0],[6,5.1,7.24,11.6,0.3,0.16,0],[6,2.5,7.24,11.6,0.18,0.12,0]],
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[11.65,1.4,-7.25,0.36,4.5,0.2,-180],[7.88,1.4,-7.25,0.36,4.5,0.2,-180],[4.11,1.4,-7.25,0.36,4.5,0.2,-180],[0.34,1.4,-7.25,0.36,4.5,0.2,-180],[6,5.1,-7.24,11.6,0.3,0.16,-180],[6,2.5,-7.24,11.6,0.18,0.12,-180]],
      near: 1
    },
    {
      t: 'boxes',
      color: 'c1bdb1',
      at: [[15.55,0,0,13.6,1.38,0.37,-90],[15.91,0,0,13.6,1.21,0.37,-90],[16.27,0,0,13.6,1.0399999999999998,0.37,-90],[16.63,0,0,13.6,0.8699999999999999,0.37,-90],[16.99,0,0,13.6,0.6999999999999998,0.37,-90],[17.35,0,0,13.6,0.5299999999999998,0.37,-90],[17.71,0,0,13.6,0.3599999999999999,0.37,-90],[18.07,0,0,13.6,0.18999999999999972,0.37,-90]],
      slot: 'base',
      near: 1
    },
    {
      t: 'boxes',
      color: 'cbc7bb',
      at: [[15.95,0,7.05,0.5,1.5,1.02,-90],[16.95,0,7.05,0.5,1.02,1.02,-90],[17.95,0,7.05,0.5,0.54,1.02,-90],[15.95,0,-7.05,0.5,1.5,1.02,-90],[16.95,0,-7.05,0.5,1.02,1.02,-90],[17.95,0,-7.05,0.5,0.54,1.02,-90]],
      slot: 'base',
      near: 1
    },
    { t: 'boxes', color: 'b3afa4', at: [[20,0,0.4,4.2,0.24,4.2,-90]], slot: 'base' },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[18.5,0.2,1.9,0.34,2.7,0.34,-90],[21.5,0.2,1.9,0.34,2.7,0.34,-90],[18.5,0.2,-1.1,0.34,2.7,0.34,-90],[21.5,0.2,-1.1,0.34,2.7,0.34,-90]],
      near: 0
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[21.5,2.6,0.4,3.6,0.26,0.24,-90],[18.5,2.6,0.4,3.6,0.26,0.24,-90],[20,2.6,-1.1,0.24,0.26,3.6,-90],[20,2.6,1.9,0.24,0.26,3.6,-90]],
      near: 2
    },
    { t: 'turned', at: [20,0.4], layers: [[0.24,0.55],[0.9,0.6],[1.15,0.5]], color: '4d5148', n: 10, near: 2 },
    { t: 'turned', at: [20,0.4], layers: [[4.3,0.12],[4.5,0.3],[4.85,0.03]], color: '8fa28c', n: 8, near: 1 },
    {
      t: 'boxes',
      color: 'c8c4b8',
      at: [[21.5,0,6,1.9,0.5,1.9,0],[21.5,0.5,6,1.4,0.45,1.4,0],[21.5,0.95,6,1,0.35,1,0]],
      slot: 'base',
      near: 1
    },
    {
      t: 'turned',
      at: [21.5,6],
      layers: [[1.3,0.42],[1.5,0.3],[2.9,0.27],[3,0.42],[3.15,0.62],[3.3,0.62],[3.32,0.36],[3.9,0.36],[3.95,0.85],[4.2,0.55],[4.5,0.18],[4.7,0.26],[5.1,0.03]],
      color: 'c8c4b8',
      slot: 'base',
      n: 6,
      near: 1
    },
    {
      t: 'boxes',
      color: 'c8c4b8',
      at: [[21.5,0,-6.4,1.9,0.5,1.9,0],[21.5,0.5,-6.4,1.4,0.45,1.4,0],[21.5,0.95,-6.4,1,0.35,1,0]],
      slot: 'base',
      near: 1
    },
    {
      t: 'turned',
      at: [21.5,-6.4],
      layers: [[1.3,0.42],[1.5,0.3],[2.9,0.27],[3,0.42],[3.15,0.62],[3.3,0.62],[3.32,0.36],[3.9,0.36],[3.95,0.85],[4.2,0.55],[4.5,0.18],[4.7,0.26],[5.1,0.03]],
      color: 'c8c4b8',
      slot: 'base',
      n: 6,
      near: 1
    },
    {
      t: 'boxes',
      color: '3f342c',
      at: [[6.48,0.9,-10.9,0.32,4,0.2,-90],[6.48,0.9,-14.3,0.32,4,0.2,-90],[6.48,0.9,-17.7,0.32,4,0.2,-90],[6.48,0.9,-21.1,0.32,4,0.2,-90],[6.46,4.4,-16,11,0.3,0.16,-90]],
      near: 1
    },
    { t: 'boxes', color: '5a4030', at: [[6.46,0.95,-16,2.8,3.2,0.12,-90]], near: 1 },
    {
      t: 'boxes',
      color: 'b3afa4',
      at: [[7.35,0,-16,4,0.86,0.36,-90],[7.7,0,-16,4,0.6599999999999999,0.36,-90],[8.05,0,-16,4,0.45999999999999996,0.36,-90],[8.4,0,-16,4,0.2599999999999999,0.36,-90]],
      slot: 'base',
      near: 2
    },
    {
      t: 'prism',
      of: { rect: [11.7,-28.3,6,6.6,-90] },
      h: 2.3,
      inset: 0.55,
      slot: 'base',
      color: 'a9a79f',
      top: 'bcb8ac'
    },
    {
      t: 'boxes',
      color: '7b7267',
      at: [[9.9,2.3,-26.6,0.36,3.6,0.36,-90],[13.5,2.3,-26.6,0.36,3.6,0.36,-90],[9.9,2.3,-30,0.36,3.6,0.36,-90],[13.5,2.3,-30,0.36,3.6,0.36,-90]]
    },
    {
      t: 'boxes',
      color: '7b7267',
      at: [[13.5,5.2,-28.3,4.4,0.3,0.26,-90],[9.9,5.2,-28.3,4.4,0.3,0.26,-90],[11.7,5.45,-30,0.26,0.3,4.6,-90],[11.7,5.45,-26.6,0.26,0.3,4.6,-90],[13.5,4,-28.3,3.6,0.24,0.16,-90],[9.9,4,-28.3,3.6,0.24,0.16,-90]],
      near: 1
    },
    {
      t: 'turned',
      at: [11.7,-28.3],
      layers: [[3.1,0.62],[3.2,0.6],[4.3,0.5],[4.7,0.3],[4.8,0.08]],
      color: '4c5a4e',
      n: 12,
      near: 1
    },
    {
      t: 'boxes',
      color: 'b3afa4',
      at: [[14.7,0,-28.3,1.9,2.2,0.33,-90],[15.02,0,-28.3,1.9,1.9200000000000002,0.33,-90],[15.34,0,-28.3,1.9,1.6400000000000001,0.33,-90],[15.66,0,-28.3,1.9,1.36,0.33,-90],[15.98,0,-28.3,1.9,1.08,0.33,-90],[16.3,0,-28.3,1.9,0.8,0.33,-90],[16.62,0,-28.3,1.9,0.52,0.33,-90],[16.94,0,-28.3,1.9,0.24,0.33,-90]],
      slot: 'base',
      near: 1
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
