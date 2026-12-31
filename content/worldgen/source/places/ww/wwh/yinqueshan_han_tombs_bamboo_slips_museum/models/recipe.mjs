// Yinqueshan Han Tombs Bamboo Slips Museum: The museum of the Han tombs and bamboo slips at Yinqueshan, Linyi: a great hall in the Han manner with brown slatted walls under one broad gray roof with upturned ridge ends, paired gate towers with golden brackets, and the gate hall with red posts, a dark name board and two stone lions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yinqueshan_han_tombs_bamboo_slips_museum',
  title: 'Yinqueshan Han Tombs Bamboo Slips Museum',
  anchor: [118.34127824,35.05586483],
  heading: -4.028,
  description: 'The museum of the Han tombs and bamboo slips at Yinqueshan, Linyi: a great hall in the Han manner with brown slatted walls under one broad gray roof with upturned ridge ends, paired gate towers with golden brackets, and the gate hall with red posts, a dark name board and two stone lions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-35.86,34.7],[35.42,35.05],[35.66,-34.51],[-35.6,-35.12]]}],
  parts: [],
  ground: {
    x: -40.1,
    z: -39.6,
    step: 6,
    nx: 15,
    h: [-2.7,-2.1,-1.6,-0.9,-0.3,0.2,0.5,0.9,1.3,1.7,2.1,2.4,2.7,3,3.1,-2.7,-2.3,-1.9,-1.1,-0.4,0.2,0.6,0.9,1.3,1.7,2.1,2.2,2.4,2.7,3.2,-2.7,-2.3,-1.9,-1.3,-0.6,0,0.4,0.8,1.2,1.7,2.1,2.1,2.1,2.5,3.2,-2.7,-2.3,-1.9,-1.4,-0.9,-0.4,0,0.4,1,1.6,2.1,2.3,2.5,2.9,3.4,-2.7,-2.2,-1.8,-1.5,-1.1,-0.8,-0.3,0.1,0.8,1.6,2.2,2.5,2.8,3.2,3.6,-2.6,-2.2,-1.8,-1.5,-1.1,-0.7,-0.3,0.1,0.8,1.6,2.2,2.6,3,3.4,3.8,-2.6,-2.2,-1.8,-1.4,-1.1,-0.7,-0.3,0.1,0.9,1.6,2.3,2.7,3.1,3.4,3.8,-2.6,-2.2,-1.8,-1.4,-1.1,-0.7,-0.3,0.2,0.9,1.7,2.3,2.7,3.1,3.5,3.8,-2.5,-2.1,-1.7,-1.4,-1,-0.6,-0.2,0.2,0.8,1.4,1.9,2.3,2.8,3.2,3.6,-2.5,-2.1,-1.7,-1.4,-1,-0.6,-0.2,0.2,0.6,1.1,1.5,2,2.4,2.8,3.2,-2.3,-1.8,-1.3,-1,-0.7,-0.4,-0.1,0.2,0.5,0.8,1.2,1.6,2,2.4,2.9,-2.1,-1.4,-1,-0.6,-0.2,-0.1,0,0.1,0.3,0.5,0.8,1.2,1.6,1.9,2.1,-1.9,-1.2,-0.7,-0.4,0,0,0.1,0.1,0.1,0.1,0.5,0.9,1.2,1.3,1.4,-1.6,-1.1,-0.8,-0.6,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,0.1,0.5,0.8,0.8,0.8,-1.4,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.2,0.2,0.4,0.5,0.5,-1.2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-0.6,-0.2,0.1,0.1,0.1,-1.1,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.7,-0.5,-0.3,-0.3,-0.3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.8,-0.7,-0.7,-0.7,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1.1,-1.1,-1.1,-1.1,-1.1]
  }
};

const design = {
  front: 0,
  eastern: 'cn',
  tone: { wall: '7a4f38', trim: '5a3a2b', roof: '6b7073', base: 'b5b0a4', glass: '3a2a22', door: '6a2a20', gold: 'c9a33c' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 1.8,
      floors: 1,
      slot: 'base',
      color: 'b5b0a4',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'c9c4b8',
      base: false,
      roof: { type: 'flat', color: 'a9a498' }
    },
    {
      of: { rect: [0,16.5,60,25,0] },
      y: 1.8,
      h: 13,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 1.5,
        w: 0.75,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: { h: 1.6, out: 0.15, color: 'a59f92' },
      roof: { type: 'flat' },
      slot: 'wall'
    },
    {
      of: { rect: [0,16.5,61.5,26.5,0] },
      y: 14.8,
      h: 1.1,
      floors: 1,
      color: '5a3a2b',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flared', rise: 7.4, over: 3.6, lift: 0.7, cap: '4b5053', brackets: 'b08a48', rafters: '5a3a2b' }
    },
    {
      of: { rect: [0,-14.5,64,36,0] },
      y: 1.8,
      h: 10,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 1.5,
        w: 0.75,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: { h: 1.6, out: 0.15, color: 'a59f92' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-14.5,65,37,0] },
      y: 11.8,
      h: 0.8,
      floors: 1,
      color: '5a3a2b',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', rise: 6, over: 2.6, top: 2.4, cap: '4b5053' }
    },
    {
      of: { rect: [0,31.4,20,5,0] },
      y: 6.4,
      h: 0.8,
      floors: 1,
      color: '5a3a2b',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flared', rise: 1.7, over: 1.5, lift: 0.35, cap: '4b5053', brackets: 'b08a48', rafters: '5a3a2b' }
    },
    {
      of: { rect: [-27,51,7.168000000000001,5.5040000000000004,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      color: 'b5b0a4',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b5b0a4' }
    },
    {
      of: { rect: [-27,51,5.248,3.7119999999999997,0] },
      y: 1,
      h: 8,
      floors: 1,
      color: 'b5b0a4',
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-27,51,6.144,4.608,0] },
      y: 9,
      h: 1.1550000000000002,
      floors: 1,
      color: 'b08a48',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.1550000000000002,
        top: 0.9450000000000001,
        over: 1.5750000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [-27,51,4.352,3.072,0] },
      y: 10.995,
      h: 1.785,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 0.9,
        w: 0.4,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.785,
        over: 1.5750000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [-32.8,51,4.928000000000001,3.7840000000000003,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      color: 'b5b0a4',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b5b0a4' }
    },
    {
      of: { rect: [-32.8,51,3.608,2.552,0] },
      y: 1,
      h: 4.6,
      floors: 1,
      color: 'b5b0a4',
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-32.8,51,4.224,3.168,0] },
      y: 5.6,
      h: 0.8800000000000001,
      floors: 1,
      color: 'b08a48',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 0.8800000000000001,
        top: 0.7200000000000001,
        over: 1.2000000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [-32.8,51,2.9920000000000004,2.112,0] },
      y: 7.119999999999999,
      h: 1.36,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 0.9,
        w: 0.4,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.36,
        over: 1.2000000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [27,51,7.168000000000001,5.5040000000000004,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      color: 'b5b0a4',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b5b0a4' }
    },
    {
      of: { rect: [27,51,5.248,3.7119999999999997,0] },
      y: 1,
      h: 8,
      floors: 1,
      color: 'b5b0a4',
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [27,51,6.144,4.608,0] },
      y: 9,
      h: 1.1550000000000002,
      floors: 1,
      color: 'b08a48',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.1550000000000002,
        top: 0.9450000000000001,
        over: 1.5750000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [27,51,4.352,3.072,0] },
      y: 10.995,
      h: 1.785,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 0.9,
        w: 0.4,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.785,
        over: 1.5750000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [32.8,51,4.928000000000001,3.7840000000000003,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      color: 'b5b0a4',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b5b0a4' }
    },
    {
      of: { rect: [32.8,51,3.608,2.552,0] },
      y: 1,
      h: 4.6,
      floors: 1,
      color: 'b5b0a4',
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [32.8,51,4.224,3.168,0] },
      y: 5.6,
      h: 0.8800000000000001,
      floors: 1,
      color: 'b08a48',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 0.8800000000000001,
        top: 0.7200000000000001,
        over: 1.2000000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [32.8,51,2.9920000000000004,2.112,0] },
      y: 7.119999999999999,
      h: 1.36,
      floors: 1,
      color: '7a4f38',
      face: {
        style: 'slits',
        bay: 0.9,
        w: 0.4,
        h: 0.8,
        sillAt: 0.1,
        lights: [1,1],
        glass: '33241c',
        frame: '5a3a2b',
        trim: '5a3a2b'
      },
      cornice: 'none',
      base: false,
      roof: {
        type: 'flared',
        rise: 1.36,
        over: 1.2000000000000002,
        lift: 0.3,
        cap: '4b5053',
        brackets: 'b08a48',
        rafters: '5a3a2b'
      }
    },
    {
      of: { rect: [0,51.6,15.6,9.4,0] },
      h: 0.95,
      floors: 1,
      slot: 'base',
      color: 'c2bdb1',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'bdb8ab' }
    },
    {
      of: { rect: [0,50,13.4,5.4,0] },
      y: 0.95,
      h: 4,
      floors: 1,
      color: 'd2cfc6',
      face: 'blank',
      faces: {
        "0": {
          style: 'shoji',
          n: 2,
          bay: 8.6,
          w: 2.8,
          h: 2.5,
          sillAt: 0.27,
          lights: [4,4],
          frame: '2a2a2c',
          trim: '2a2a2c',
          glass: '8c713c'
        }
      },
      base: { h: 1.05, out: 0.05, color: '76808c' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,51,14.2,7.6,0] },
      y: 4.95,
      h: 0.5,
      floors: 1,
      color: '3a3c40',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', rise: 2.7, over: 0.75, cap: '4b5053', gableColor: '943b2e' }
    }
  ],
  parts: [
    { t: 'box', at: [0,23.05,16.5], size: [36.5,0.8,0.9], color: '4b5053', deg: 0 },
    { t: 'box', at: [-17.8,23,16.5], size: [1.5,1.875,1.125], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [-18.238,24.75,16.5], size: [0.875,1.25,0.875], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [17.8,23,16.5], size: [1.5,1.875,1.125], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [18.238,24.75,16.5], size: [0.875,1.25,0.875], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: '943b2e',
      at: [[-9,1.8,33.2,0.7,4.65,0.7,0],[-3.2,1.8,33.2,0.7,4.65,0.7,0],[3.2,1.8,33.2,0.7,4.65,0.7,0],[9,1.8,33.2,0.7,4.65,0.7,0]],
      near: 1
    },
    { t: 'box', at: [0,1.8,29.3], size: [12,4.4,0.4], color: '2c211b', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: '6c4434',
      at: [[-3,1.9,29.55,2.6,3.8,0.12,0],[0,1.9,29.55,2.6,3.8,0.12,0],[3,1.9,29.55,2.6,3.8,0.12,0]],
      near: 2
    },
    { t: 'box', at: [0,9.9,29.35], size: [9,1.8,0.2], color: '2a2622', deg: 0, near: 1 },
    { t: 'box', at: [0,10.1,29.48], size: [8.4,1.4,0.1], color: 'a9854a', deg: 0, near: 2 },
    {
      t: 'boxes',
      color: 'b5b0a4',
      at: [[0,0,34.96,18,2.18,0.32,0],[0,0,35.28,18,2.010769230769231,0.32,0],[0,0,35.6,18,1.8415384615384616,0.32,0],[0,0,35.92,18,1.6723076923076923,0.32,0],[0,0,36.24,18,1.5030769230769232,0.32,0],[0,0,36.56,18,1.333846153846154,0.32,0],[0,0,36.88,18,1.1646153846153846,0.32,0],[0,0,37.2,18,0.9953846153846155,0.32,0],[0,0,37.52,18,0.8261538461538461,0.32,0],[0,0,37.84,18,0.6569230769230769,0.32,0],[0,0,38.16,18,0.48769230769230765,0.32,0],[0,0,38.48,18,0.31846153846153846,0.32,0],[0,0,38.8,18,0.14923076923076914,0.32,0]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'b5b0a4',
      near: 1,
      faces: [[[-9,1.980769230769231,34.8],[9,1.980769230769231,34.8],[9,-0.05,38.96],[-9,-0.05,38.96]]]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'c9c4b8',
      near: 1,
      faces: [
        [[-9.42,0,34.8],[-9.42,2.3200000000000003,34.8],[-9.42,0.12,39.08],[-9.42,0,39.08]],
        [[-9,0,34.8],[-9,2.3200000000000003,34.8],[-9,0.12,39.08],[-9,0,39.08]],
        [[-9,2.3200000000000003,34.8],[-9.42,2.3200000000000003,34.8],[-9.42,0.12,39.08],[-9,0.12,39.08]],
        [[-9,0.12,39.08],[-9.42,0.12,39.08],[-9.42,0,39.08],[-9,0,39.08]]
      ]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'c9c4b8',
      near: 1,
      faces: [
        [[9.42,0,34.8],[9.42,2.3200000000000003,34.8],[9.42,0.12,39.08],[9.42,0,39.08]],
        [[9,0,34.8],[9,2.3200000000000003,34.8],[9,0.12,39.08],[9,0,39.08]],
        [[9,2.3200000000000003,34.8],[9.42,2.3200000000000003,34.8],[9.42,0.12,39.08],[9,0.12,39.08]],
        [[9,0.12,39.08],[9.42,0.12,39.08],[9.42,0,39.08],[9,0,39.08]]
      ]
    },
    { t: 'box', at: [-27,14.46,51], size: [2.304,0.4,0.45], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: 'a39d90',
      at: [[-28.728,3.15,52.896,1.024,3.6,0.08,0],[-27,3.15,52.896,1.024,3.6,0.08,0],[-25.272,3.15,52.896,1.024,3.6,0.08,0]],
      near: 2
    },
    { t: 'box', at: [-32.8,9.76,51], size: [1.584,0.4,0.45], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: 'a39d90',
      at: [[-33.988,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0],[-32.8,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0],[-31.612,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0]],
      near: 2
    },
    { t: 'box', at: [27,14.46,51], size: [2.304,0.4,0.45], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: 'a39d90',
      at: [[25.272,3.15,52.896,1.024,3.6,0.08,0],[27,3.15,52.896,1.024,3.6,0.08,0],[28.728,3.15,52.896,1.024,3.6,0.08,0]],
      near: 2
    },
    { t: 'box', at: [32.8,9.76,51], size: [1.584,0.4,0.45], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: 'a39d90',
      at: [[31.612,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0],[32.8,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0],[33.988,1.9599999999999997,52.316,0.7040000000000001,2.2399999999999998,0.08,0]],
      near: 2
    },
    {
      t: 'boxes',
      color: '943b2e',
      at: [[-6.7,0.95,54.4,0.42,4.05,0.42,0],[-2.3,0.95,54.4,0.42,4.05,0.42,0],[2.3,0.95,54.4,0.42,4.05,0.42,0],[6.7,0.95,54.4,0.42,4.05,0.42,0]],
      near: 1
    },
    { t: 'box', at: [0,0.95,52.78], size: [3,3.1,0.16], color: '1f1c1b', deg: 0, near: 1 },
    { t: 'boxes', color: '4a2b22', at: [[-1.1,0.95,53.25,0.12,2.9,0.95,0],[1.1,0.95,53.25,0.12,2.9,0.95,0]], near: 2 },
    { t: 'boxes', color: '76808c', at: [[-4.15,0.95,52.78,5.2,1.05,0.2,0],[4.15,0.95,52.78,5.2,1.05,0.2,0]], near: 1 },
    { t: 'box', at: [0,4.05,54.7], size: [3.9,1.05,0.16], color: '23272e', deg: 0, near: 1 },
    {
      t: 'boxes',
      color: 'c8a040',
      at: [[-1.4,4.35,54.8,0.42,0.45,0.04,0],[-0.7,4.35,54.8,0.42,0.45,0.04,0],[0,4.35,54.8,0.42,0.45,0.04,0],[0.7,4.35,54.8,0.42,0.45,0.04,0],[1.4,4.35,54.8,0.42,0.45,0.04,0]],
      near: 2
    },
    { t: 'boxes', color: '23272e', at: [[-2.3,1.7,54.64,0.34,2.4,0.08,0],[2.3,1.7,54.64,0.34,2.4,0.08,0]], near: 2 },
    { t: 'box', at: [0,7.9799999999999995,51], size: [14.2,0.475,0.39899999999999997], color: '4b5053', deg: 0 },
    { t: 'box', at: [-6.8,8,51], size: [0.475,0.9025,0.475], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-6.515,8.86,51],
      size: [0.304,0.39899999999999997,0.34199999999999997],
      color: '4b5053',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [6.8,8,51], size: [0.475,0.9025,0.475], color: '4b5053', deg: 0, near: 1 },
    {
      t: 'box',
      at: [6.515,8.86,51],
      size: [0.304,0.39899999999999997,0.34199999999999997],
      color: '4b5053',
      deg: 0,
      near: 2
    },
    {
      t: 'boxes',
      color: 'c2bdb1',
      at: [[0,0,56.46,6.6,1.28,0.32,0],[0,0,56.78,6.6,1.0942857142857143,0.32,0],[0,0,57.1,6.6,0.9085714285714286,0.32,0],[0,0,57.42,6.6,0.7228571428571429,0.32,0],[0,0,57.74,6.6,0.5371428571428571,0.32,0],[0,0,58.06,6.6,0.3514285714285714,0.32,0],[0,0,58.38,6.6,0.1657142857142858,0.32,0]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'c2bdb1',
      near: 1,
      faces: [[[-3.3,1.0642857142857143,56.3],[3.3,1.0642857142857143,56.3],[3.3,-0.05,58.54],[-3.3,-0.05,58.54]]]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'cfcabf',
      near: 1,
      faces: [
        [[-3.72,0,56.3],[-3.72,1.42,56.3],[-3.72,0.12,58.66],[-3.72,0,58.66]],
        [[-3.3,0,56.3],[-3.3,1.42,56.3],[-3.3,0.12,58.66],[-3.3,0,58.66]],
        [[-3.3,1.42,56.3],[-3.72,1.42,56.3],[-3.72,0.12,58.66],[-3.3,0.12,58.66]],
        [[-3.3,0.12,58.66],[-3.72,0.12,58.66],[-3.72,0,58.66],[-3.3,0,58.66]]
      ]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: 'cfcabf',
      near: 1,
      faces: [
        [[3.72,0,56.3],[3.72,1.42,56.3],[3.72,0.12,58.66],[3.72,0,58.66]],
        [[3.3,0,56.3],[3.3,1.42,56.3],[3.3,0.12,58.66],[3.3,0,58.66]],
        [[3.3,1.42,56.3],[3.72,1.42,56.3],[3.72,0.12,58.66],[3.3,0.12,58.66]],
        [[3.3,0.12,58.66],[3.72,0.12,58.66],[3.72,0,58.66],[3.3,0,58.66]]
      ]
    },
    { t: 'box', at: [-5,0,58.6], size: [1.5,1.5,1.9], color: 'c7c3b9', deg: 0, near: 1 },
    { t: 'box', at: [-5,1.5,58.6], size: [1.8,0.2,2.2], color: 'd6d2c8', deg: 0, near: 2 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-5,58.6],
      y: 1.7,
      deg: 0,
      h: 1.75,
      pedestal: [0,0],
      color: 'd2cec4',
      near: 1,
      detail: 0.5
    },
    { t: 'box', at: [-9.6,0,51.2], size: [4.6,3.1,0.5], color: '943b2e', deg: 0 },
    { t: 'box', at: [-9.6,0,51.2], size: [4.7,0.9,0.62], color: '76808c', deg: 0, near: 1 },
    { t: 'box', at: [-9.6,3.1,51.2], size: [4.7,0.42,1.1], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [-15.6,0,51.9], size: [7.6,3.3,0.55], color: '76808c', deg: 0 },
    { t: 'box', at: [-15.6,3.3,51.9], size: [7.8,0.42,1.15], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [-15.6,1,52.2], size: [4.6,1.5,0.08], color: '58616c', deg: 0, near: 2 },
    { t: 'box', at: [5,0,58.6], size: [1.5,1.5,1.9], color: 'c7c3b9', deg: 0, near: 1 },
    { t: 'box', at: [5,1.5,58.6], size: [1.8,0.2,2.2], color: 'd6d2c8', deg: 0, near: 2 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [5,58.6],
      y: 1.7,
      deg: 0,
      h: 1.75,
      pedestal: [0,0],
      color: 'd2cec4',
      near: 1,
      detail: 0.5
    },
    { t: 'box', at: [9.6,0,51.2], size: [4.6,3.1,0.5], color: '943b2e', deg: 0 },
    { t: 'box', at: [9.6,0,51.2], size: [4.7,0.9,0.62], color: '76808c', deg: 0, near: 1 },
    { t: 'box', at: [9.6,3.1,51.2], size: [4.7,0.42,1.1], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [15.6,0,51.9], size: [7.6,3.3,0.55], color: '76808c', deg: 0 },
    { t: 'box', at: [15.6,3.3,51.9], size: [7.8,0.42,1.15], color: '4b5053', deg: 0, near: 1 },
    { t: 'box', at: [15.6,1,52.2], size: [4.6,1.5,0.08], color: '58616c', deg: 0, near: 2 }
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
