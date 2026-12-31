// Omi Shrine: Omi Shrine at Otsu: a vermilion two-storey gate with a pale green copper roof between low red corridors, and up the slope behind it the outer worship hall of dark timber on a white base, with a wide grey-blue roof, a curved porch gable and a long stone stair, a court enclosed by corridors, the inner hall and the main sanctuary on one axis.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'omi_shrine',
  title: 'Omi Shrine',
  anchor: [135.8515987,35.03235658],
  heading: -71,
  description: 'Omi Shrine at Otsu: a vermilion two-storey gate with a pale green copper roof between low red corridors, and up the slope behind it the outer worship hall of dark timber on a white base, with a wide grey-blue roof, a curved porch gable and a long stone stair, a court enclosed by corridors, the inner hall and the main sanctuary on one axis.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27,
    z: -39.2,
    step: 6,
    nx: 12,
    h: [17.8,16.7,15.8,15,14.6,14.2,13.9,13.8,13.7,13.5,13.5,13.6,15.4,14.4,13.7,13.2,12.8,12.5,12.2,11.9,11.7,11.6,11.8,12.2,13,11.9,11.5,11,10.5,10.1,9.8,9.7,9.6,9.6,10,10.6,10.7,9.6,9,8.5,7.9,7.6,7.4,7.3,7.4,7.5,7.9,8.6,8.4,7.5,6.7,6,5.2,5,5,5,5.1,5.3,5.7,6.5,6.1,5.3,4.5,3.8,3.2,2.9,2.8,2.6,2.7,3,3.5,4.6,3.8,3.1,2.3,1.7,1.3,0.9,0.7,0.4,0.6,1.2,2,3.1,1.7,0.9,0.2,-0.4,-0.8,-1.1,-1.3,-1.3,-1.3,-0.5,0.4,1.5,-0.5,-1.2,-1.8,-2.4,-2.7,-3,-3.2,-3.2,-3.1,-2.3,-1.3,-0.4,-2.4,-3,-3.7,-4.3,-4.7,-5,-5.2,-4.9,-4.5,-3.9,-3.1,-2.3,-4.2,-4.9,-5.5,-6.1,-6.4,-6.4,-6.4,-6.2,-5.8,-5.4,-4.7,-4.1,-6.1,-6.6,-7,-7.4,-7.6,-7.6,-7.6,-7.4,-7.1,-6.7,-6.2,-5.5,-7.5,-8,-8.4,-8.6,-8.8,-8.8,-8.7,-8.6,-8.2,-8,-7.7,-7,-9,-9.5,-9.9,-9.9,-9.8,-9.7,-9.6,-9.4,-9.2,-9.1,-9.1,-8.4,-10.3,-10.6,-10.8,-10.8,-10.7,-10.5,-10.4,-10.3,-10.2,-10.2,-10,-9.5,-11.4,-11.6,-11.7,-11.7,-11.5,-11.5,-11.5,-11.4,-11.4,-11.3,-11,-10.6,-12.6,-12.6,-12.7,-12.7,-12.7,-12.7,-12.7,-12.7,-12.7,-12.5,-12,-11.4,-13.7,-13.6,-13.7,-13.8,-13.9,-13.9,-13.9,-13.9,-13.6,-13.3,-12.7,-12.1,-14.5,-14.4,-14.6,-14.9,-15,-14.9,-14.8,-14.7,-14.3,-13.9,-13.3,-12.7,-15.4,-15.2,-15.3,-15.4,-15.5,-15.5,-15.6,-15.5,-15.1,-14.5,-13.9,-13.3,-16,-15.7,-15.7,-15.8,-16,-16.1,-16.2,-16.2,-15.6,-15,-14.5,-13.9]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '46342a',
    wall2: 'ebe8e0',
    trim: 'c9c3b6',
    roof: '66717a',
    base: 'aaa598',
    glass: '2c2521',
    door: '3a2a22',
    gold: 'c79a3c'
  },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', trim: 'stone_granite', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.7,27,24.4,13,0] },
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      pilasters: { bay: 3.4, w: 0.4, d: 0.12, caps: false, under: 0, color: '46342a', slot: 'wall' },
      cornice: 'band',
      corniceColor: '46342a',
      roof: { type: 'flat', slot: 'wall' }
    },
    {
      of: { rect: [-0.7,26.8,20.4,9.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: false,
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      y: 3.2,
      roof: {
        type: 'irimoya',
        over: 2.9,
        lift: 0.7,
        gablet: 0.5,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 6.6,
        crest: '4f585f'
      }
    },
    {
      of: { rect: [0.1,1.8,16.2,10,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.9, out: 0.6 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'irimoya',
        over: 1.8,
        lift: 0.5,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 5.6
      }
    },
    {
      of: { rect: [-12.4,2,7.6,4.4,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 0.8,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 1.9,
        dir: 0
      }
    },
    {
      of: { rect: [12.4,2,7.6,4.4,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 0.8,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 1.9,
        dir: 0
      }
    },
    {
      of: { rect: [-18.9,14.6,5.4,30,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceScale: 0.6,
      corniceColor: '5d4434',
      roof: { type: 'gable', dir: 90, rise: 1.8, over: 0.9, color: '66717a', trim: '4f585f', gableColor: '5a4334' }
    },
    {
      of: { rect: [18.7,14.6,5.4,30,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceScale: 0.6,
      corniceColor: '5d4434',
      roof: { type: 'gable', dir: 90, rise: 1.8, over: 0.9, color: '66717a', trim: '4f585f', gableColor: '5a4334' }
    },
    {
      of: { rect: [-14.2,26,3,5,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 0.7,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 1.5,
        dir: 0
      }
    },
    {
      of: { rect: [13,26,3,5,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 0.7,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 1.5,
        dir: 0
      }
    },
    {
      of: { rect: [0.1,-8.6,6,6,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 0.9,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 2.2,
        dir: 90
      }
    },
    {
      of: { rect: [-0.1,-15.5,25.4,5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 1,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 2.4,
        dir: 0
      }
    },
    {
      of: { rect: [0,-28.2,9.4,9.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: '5d4434', glass: '2c2521' },
      base: { h: 1.2, out: 0.8 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '5d4434',
      roof: {
        type: 'gable',
        over: 1.8,
        lift: 0,
        gablet: 0.55,
        color: '66717a',
        trim: '4f585f',
        gableColor: '5a4334',
        rise: 4.8,
        dir: 0
      }
    },
    {
      of: { rect: [-1.3,67.5,8.4,5.4,0] },
      h: 4.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, color: 'b9b4a8' },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      roof: {
        type: 'flared',
        over: 1,
        lift: 0.1,
        gablet: 0.55,
        color: 'c4452c',
        trim: 'c4452c',
        gableColor: 'b5402a',
        rise: 1.2,
        top: 0.3,
        slot: 'wall2'
      }
    },
    {
      of: { rect: [-1.3,67.5,8.2,5.2,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.6, sillAt: 0.06, lights: [3,3], frame: 'c4452c', glass: '3a3330', n: 3 },
      base: false,
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      y: 5.1,
      roof: {
        type: 'irimoya',
        over: 2.5,
        lift: 0.8,
        gablet: 0.5,
        color: '9dbcae',
        trim: '86a99a',
        gableColor: 'b5402a',
        rise: 5,
        crest: '86a99a'
      }
    },
    {
      of: { rect: [9.8,66.8,6.2,9.6,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: 'c4452c', glass: '3a3330' },
      base: { h: 0.35, color: 'b9b4a8' },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      roof: {
        type: 'irimoya',
        over: 1.1,
        lift: 0.4,
        gablet: 0.55,
        color: '9dbcae',
        trim: '86a99a',
        gableColor: 'b5402a',
        rise: 3.4,
        dir: 90
      }
    },
    {
      of: { rect: [-12.3,67.6,6,10,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: 'c4452c', glass: '3a3330' },
      base: { h: 0.35, color: 'b9b4a8' },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      roof: {
        type: 'irimoya',
        over: 1.1,
        lift: 0.4,
        gablet: 0.55,
        color: '9dbcae',
        trim: '86a99a',
        gableColor: 'b5402a',
        rise: 3.4,
        dir: 90
      }
    },
    {
      of: { rect: [22.8,69.1,18.4,4.8,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: 'c4452c', glass: '3a3330' },
      base: { h: 0.35, color: 'b9b4a8' },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      roof: {
        type: 'gable',
        over: 0.9,
        lift: 0,
        gablet: 0.55,
        color: '9dbcae',
        trim: '86a99a',
        gableColor: 'b5402a',
        rise: 1.7,
        dir: 0
      }
    },
    {
      of: { rect: [-19,68.5,6,5,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,3], frame: 'c4452c', glass: '3a3330' },
      base: { h: 0.35, color: 'b9b4a8' },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: 'c4452c',
      slot: 'wall2',
      color: 'ebe8e0',
      pilasters: { bay: 2.8, w: 0.26, d: 0.1, caps: false, under: 0.2, color: 'c4452c', slot: 'wall2' },
      roof: {
        type: 'gable',
        over: 0.9,
        lift: 0,
        gablet: 0.55,
        color: '9dbcae',
        trim: '86a99a',
        gableColor: 'b5402a',
        rise: 1.7,
        dir: 0
      }
    },
    { of: { rect: [-0.7,34.6,12.6,2.4,0] }, h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '66717a',
      faces: [
        [[-7,7.58,35.6],[-5.95,7.58,35.6],[-5.95,7.58,30.8],[-7,7.58,30.8]],
        [[-5.95,7.58,35.6],[-4.9,7.95,35.6],[-4.9,7.95,30.8],[-5.95,7.58,30.8]],
        [[-4.9,7.95,35.6],[-3.85,8.5,35.6],[-3.85,8.5,30.8],[-4.9,7.95,30.8]],
        [[-3.85,8.5,35.6],[-2.8,9.08,35.6],[-2.8,9.08,30.8],[-3.85,8.5,30.8]],
        [[-2.8,9.08,35.6],[-1.75,9.5,35.6],[-1.75,9.5,30.8],[-2.8,9.08,30.8]],
        [[-1.75,9.5,35.6],[-0.7,9.65,35.6],[-0.7,9.65,30.8],[-1.75,9.5,30.8]],
        [[-0.7,9.65,35.6],[0.35,9.5,35.6],[0.35,9.5,30.8],[-0.7,9.65,30.8]],
        [[0.35,9.5,35.6],[1.4,9.08,35.6],[1.4,9.08,30.8],[0.35,9.5,30.8]],
        [[1.4,9.08,35.6],[2.45,8.5,35.6],[2.45,8.5,30.8],[1.4,9.08,30.8]],
        [[2.45,8.5,35.6],[3.5,7.95,35.6],[3.5,7.95,30.8],[2.45,8.5,30.8]],
        [[3.5,7.95,35.6],[4.55,7.58,35.6],[4.55,7.58,30.8],[3.5,7.95,30.8]],
        [[4.55,7.58,35.6],[5.6,7.58,35.6],[5.6,7.58,30.8],[4.55,7.58,30.8]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '4f585f',
      faces: [
        [[-7,7.13,35.56],[-5.95,7.13,35.56],[-5.95,7.58,35.56],[-7,7.58,35.56]],
        [[-5.95,7.13,35.56],[-4.9,7.5,35.56],[-4.9,7.95,35.56],[-5.95,7.58,35.56]],
        [[-4.9,7.5,35.56],[-3.85,8.05,35.56],[-3.85,8.5,35.56],[-4.9,7.95,35.56]],
        [[-3.85,8.05,35.56],[-2.8,8.63,35.56],[-2.8,9.08,35.56],[-3.85,8.5,35.56]],
        [[-2.8,8.63,35.56],[-1.75,9.05,35.56],[-1.75,9.5,35.56],[-2.8,9.08,35.56]],
        [[-1.75,9.05,35.56],[-0.7,9.2,35.56],[-0.7,9.65,35.56],[-1.75,9.5,35.56]],
        [[-0.7,9.2,35.56],[0.35,9.05,35.56],[0.35,9.5,35.56],[-0.7,9.65,35.56]],
        [[0.35,9.05,35.56],[1.4,8.63,35.56],[1.4,9.08,35.56],[0.35,9.5,35.56]],
        [[1.4,8.63,35.56],[2.45,8.05,35.56],[2.45,8.5,35.56],[1.4,9.08,35.56]],
        [[2.45,8.05,35.56],[3.5,7.5,35.56],[3.5,7.95,35.56],[2.45,8.5,35.56]],
        [[3.5,7.5,35.56],[4.55,7.13,35.56],[4.55,7.58,35.56],[3.5,7.95,35.56]],
        [[4.55,7.13,35.56],[5.6,7.13,35.56],[5.6,7.58,35.56],[4.55,7.58,35.56]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'wall',
      color: '3a2b23',
      faces: [
        [[-4.9,7.25,35],[-3.85,7.25,35],[-3.85,8.4,35],[-4.9,7.85,35]],
        [[-3.85,7.25,35],[-2.8,7.25,35],[-2.8,8.98,35],[-3.85,8.4,35]],
        [[-2.8,7.25,35],[-1.75,7.25,35],[-1.75,9.4,35],[-2.8,8.98,35]],
        [[-1.75,7.25,35],[-0.7,7.25,35],[-0.7,9.55,35],[-1.75,9.4,35]],
        [[-0.7,7.25,35],[0.35,7.25,35],[0.35,9.4,35],[-0.7,9.55,35]],
        [[0.35,7.25,35],[1.4,7.25,35],[1.4,8.98,35],[0.35,9.4,35]],
        [[1.4,7.25,35],[2.45,7.25,35],[2.45,8.4,35],[1.4,8.98,35]],
        [[2.45,7.25,35],[3.5,7.25,35],[3.5,7.85,35],[2.45,8.4,35]]
      ]
    },
    { t: 'boxes', color: '46342a', at: [[-5.3,-1.6,34.6,0.45,9,0.45,0]] },
    { t: 'boxes', color: '46342a', at: [[3.9,-1.6,34.6,0.45,9,0.45,0]] },
    {
      t: 'steps',
      mass: 0,
      edge: 0,
      n: 23,
      w: 6.6,
      h: 3.1,
      rise: 0.2,
      going: 0.3,
      out: 0.3,
      sides: false,
      color: 'cdbfa6'
    },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 3.25, d: -0.25, color: '5d4434', kind: 'rail' },
    {
      t: 'boxes',
      color: '5d4434',
      near: 1,
      at: [[-8.3,3.3,33.3,8.4,0.12,0.14,0],[-8.3,4.1,33.3,8.4,0.12,0.14,0],[-12.3,3.2,33.3,0.12,1,0.12,0],[-10.3,3.2,33.3,0.12,1,0.12,0],[-8.3,3.2,33.3,0.12,1,0.12,0],[-6.3,3.2,33.3,0.12,1,0.12,0],[-4.3,3.2,33.3,0.12,1,0.12,0]]
    },
    {
      t: 'boxes',
      color: '5d4434',
      near: 1,
      at: [[6.9,3.3,33.3,8.4,0.12,0.14,0],[6.9,4.1,33.3,8.4,0.12,0.14,0],[2.9,3.2,33.3,0.12,1,0.12,0],[4.9,3.2,33.3,0.12,1,0.12,0],[6.9,3.2,33.3,0.12,1,0.12,0],[8.9,3.2,33.3,0.12,1,0.12,0],[10.9,3.2,33.3,0.12,1,0.12,0]]
    },
    { t: 'boxes', slot: 'base', color: 'a89c8c', at: [[-0.7,0,42.8,20,0.5,2,0],[-0.7,0,43.8,20,0.25,1.2,0]] },
    {
      t: 'turned',
      near: 1,
      at: [-12.6,40.4],
      n: 8,
      slot: 'trim',
      color: 'bdb8ab',
      layers: [[0,0.75],[0.5,0.7],[0.55,0.28],[1.9,0.25],[2,0.6],[2.7,0.5],[2.75,0.85],[3.2,0.2],[3.5,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.2,40.4],
      n: 8,
      slot: 'trim',
      color: 'bdb8ab',
      layers: [[0,0.75],[0.5,0.7],[0.55,0.28],[1.9,0.25],[2,0.6],[2.7,0.5],[2.75,0.85],[3.2,0.2],[3.5,0.02]]
    },
    { t: 'door', mass: 1, edge: 0, w: 5.4, h: 3.2, surround: 'none', color: '2c211b', lights: [4,1] },
    { t: 'boxes', slot: 'base', at: [[-0.1,-4,-15.5,25,3.9,4.6,0],[0,-4,-28.2,9,3.9,9,0]] },
    {
      t: 'colonnade',
      near: 2,
      mass: 12,
      edges: [0,2],
      y: 0.35,
      h: 4,
      depth: 1.5,
      inset: 0.2,
      n: 3,
      r: 0.24,
      order: 'doric',
      color: 'c4452c',
      slot: 'wall2',
      beam: 0.45,
      beamColor: 'c4452c',
      roof: 0
    },
    { t: 'boxes', slot: 'wall2', color: 'c4452c', at: [[-1.3,4.75,67.5,11.4,0.3,8.6,0]] },
    { t: 'door', mass: 12, edge: 0, y: 0.35, w: 3, h: 3.4, surround: 'none', color: '3a2a26' },
    { t: 'door', mass: 12, edge: 2, y: 0.35, w: 3, h: 3.4, surround: 'none', color: '3a2a26' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'c4452c',
      near: 1,
      at: [[-1.3,5.9,71.65,11.2,0.13,0.13,0],[-1.3,5.9,63.35,11.2,0.13,0.13,0],[4.25,5.9,67.5,0.13,0.13,8.2,0],[-6.85,5.9,67.5,0.13,0.13,8.2,0],[-6.8,5,71.65,0.13,1.1,0.13,0],[-6.8,5,63.35,0.13,1.1,0.13,0],[-4.05,5,71.65,0.13,1.1,0.13,0],[-4.05,5,63.35,0.13,1.1,0.13,0],[-1.3,5,71.65,0.13,1.1,0.13,0],[-1.3,5,63.35,0.13,1.1,0.13,0],[1.45,5,71.65,0.13,1.1,0.13,0],[1.45,5,63.35,0.13,1.1,0.13,0],[4.2,5,71.65,0.13,1.1,0.13,0],[4.2,5,63.35,0.13,1.1,0.13,0]]
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
