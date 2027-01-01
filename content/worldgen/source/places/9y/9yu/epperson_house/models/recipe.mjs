// Epperson House: Epperson House in Kansas City: a Tudor Revival mansion of dark red brick with pale stone trim, a tall tower with a battlemented octagonal top, half-timbered gables and a stone terrace with balustrades and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'epperson_house',
  title: 'Epperson House',
  anchor: [-94.58124967,39.03113002],
  heading: 3.18,
  description: 'Epperson House in Kansas City: a Tudor Revival mansion of dark red brick with pale stone trim, a tall tower with a battlemented octagonal top, half-timbered gables and a stone terrace with balustrades and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8e4a3a', trim: 'cdbf9f', roof: '5d646b', base: 'a89c84', glass: '333c42', door: '42302a', wall2: 'e2d9c2' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_drywall', trim: 'stone_limestone', wall2: 'stucco' },
  masses: [
    {
      of: { rect: [10.5,0.5,15,15,0] },
      h: 10.4,
      floors: [3.8,3.4,3],
      face: {
        style: 'tudor',
        bay: 2.8,
        w: 1.5,
        h: 0.58,
        lights: [3,2],
        head: 'flat',
        surround: 'flat',
        trim: 'cdbf9f',
        frame: 'cdbf9f'
      },
      base: { h: 1.8, out: 0.2, color: 'a89c84' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cdbf9f',
      quoins: 'cdbf9f',
      roof: { type: 'gable', pitch: 47, verge: 'coped', over: 0.3, gableColor: '8e4a3a', dir: 0 }
    },
    {
      of: { rect: [-4,2.5,16,17,0] },
      h: 10,
      floors: [3.8,3.4,3],
      face: {
        style: 'tudor',
        bay: 2.8,
        w: 1.5,
        h: 0.58,
        lights: [3,2],
        head: 'flat',
        surround: 'flat',
        trim: 'cdbf9f',
        frame: 'cdbf9f'
      },
      base: { h: 1.8, out: 0.2, color: 'a89c84' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cdbf9f',
      quoins: 'cdbf9f',
      roof: { type: 'gable', pitch: 47, verge: 'coped', over: 0.3, gableColor: '8e4a3a', dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [-16.4,1.7999999999999998,10.8,18.4,0] },
      h: 10,
      floors: [3.8,3.4,3],
      face: {
        style: 'tudor',
        bay: 2.8,
        w: 1.5,
        h: 0.58,
        lights: [3,2],
        head: 'flat',
        surround: 'flat',
        trim: 'cdbf9f',
        frame: 'cdbf9f',
        rows: { "2": { trim: '3a2a22' } }
      },
      base: { h: 1.8, out: 0.2, color: 'a89c84' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cdbf9f',
      quoins: 'cdbf9f',
      roof: { type: 'gable', pitch: 47, verge: 'coped', over: 0.3, gableColor: 'e2d9c2', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [17.7,1.5,7.399999999999999,7,0] },
      h: 7,
      floors: [3.8,3.4],
      face: {
        style: 'tudor',
        bay: 2.8,
        w: 1.5,
        h: 0.58,
        lights: [3,2],
        head: 'flat',
        surround: 'flat',
        trim: 'cdbf9f',
        frame: 'cdbf9f'
      },
      base: { h: 1.8, out: 0.2, color: 'a89c84' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cdbf9f',
      quoins: 'cdbf9f',
      roof: { type: 'hip', pitch: 40 },
      y: 0.02
    },
    {
      of: { rect: [-0.30000000000000004,-6,7.4,8,0] },
      h: 15,
      floors: [3.8,3.4,3.4,4.4],
      face: {
        style: 'tudor',
        bay: 2.8,
        w: 1.5,
        h: 0.58,
        lights: [3,2],
        head: 'flat',
        surround: 'flat',
        trim: 'cdbf9f',
        frame: 'cdbf9f'
      },
      base: { h: 1.8, out: 0.2, color: 'a89c84' },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceColor: 'cdbf9f',
      quoins: 'cdbf9f',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.6 } },
      y: 0.02
    },
    {
      of: { circle: [-0.3,-6,3.3,8,22.5] },
      y: 15.6,
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.5, surround: 'none' },
      base: false,
      courses: false,
      cornice: 'corbel',
      corniceColor: 'cdbf9f',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: { rect: [1,-12.4,32,4.4,0] }, h: 2.6, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' }, y: 0.02 }
  ],
  parts: [
    { t: 'sheet', slot: 'wall2', faces: [[[9.9,9.4,-7.45],[4.1,9.4,-7.45],[7,13.2,-7.45]]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '3a2a22',
      lines: [
        [[4.1,9.4,-7.53],[7,13.2,-7.53],0.14],
        [[7,13.2,-7.53],[9.9,9.4,-7.53],0.14],
        [[4.1,9.4,-7.53],[9.9,9.4,-7.53],0.14],
        [[7,9.4,-7.53],[7,13.2,-7.53],0.1],
        [[5.55,9.4,-7.53],[5.55,11.3,-7.53],0.1],
        [[8.45,9.4,-7.53],[8.45,11.3,-7.53],0.1]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[3.7,9.2,-7.8],[7,13.5,-7.8],[7,13.5,-2],[3.7,9.2,-2]],
        [[7,13.5,-7.8],[10.3,9.2,-7.8],[10.3,9.2,-2],[7,13.5,-2]]
      ]
    },
    { t: 'sheet', slot: 'wall2', faces: [[[16.4,9.4,-7.45],[10.6,9.4,-7.45],[13.5,13.2,-7.45]]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '3a2a22',
      lines: [
        [[10.6,9.4,-7.53],[13.5,13.2,-7.53],0.14],
        [[13.5,13.2,-7.53],[16.4,9.4,-7.53],0.14],
        [[10.6,9.4,-7.53],[16.4,9.4,-7.53],0.14],
        [[13.5,9.4,-7.53],[13.5,13.2,-7.53],0.1],
        [[12.05,9.4,-7.53],[12.05,11.3,-7.53],0.1],
        [[14.95,9.4,-7.53],[14.95,11.3,-7.53],0.1]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[10.2,9.2,-7.8],[13.5,13.5,-7.8],[13.5,13.5,-2],[10.2,9.2,-2]],
        [[13.5,13.5,-7.8],[16.8,9.2,-7.8],[16.8,9.2,-2],[13.5,13.5,-2]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '3a2a22',
      lines: [
        [[-21.4,10.1,-7.8],[-16.4,15.1,-7.8],0.14],
        [[-16.4,15.1,-7.8],[-11.399999999999999,10.1,-7.8],0.14],
        [[-21.4,10.1,-7.8],[-11.399999999999999,10.1,-7.8],0.14],
        [[-16.4,10.1,-7.8],[-16.4,15.1,-7.8],0.1],
        [[-18.9,10.1,-7.8],[-18.9,12.6,-7.8],0.1],
        [[-13.899999999999999,10.1,-7.8],[-13.899999999999999,12.6,-7.8],0.1]
      ]
    },
    { t: 'balustrade', mass: 6, edges: 'all', h: 1 },
    { t: 'door', mass: 4, edge: 2, w: 2.2, h: 3.4, head: 'pointed', surround: 'arch' },
    { t: 'chimneys', at: [[10,3,18.5,1.2,1.2,0],[-8,4,18,1.2,1.2,0],[-17,2,18,1.4,1,0]] }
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
