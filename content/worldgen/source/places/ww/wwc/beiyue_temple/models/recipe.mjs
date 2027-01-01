// Beiyue Temple: Dening Hall of the Beiyue Temple: a Yuan timber hall with a double grey-green hip roof and green ridge beasts, an open colonnade of dark red posts and a high stone terrace with a central stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beiyue_temple',
  title: 'Beiyue Temple',
  anchor: [114.691196,38.6223144],
  heading: 4,
  description: 'Dening Hall of the Beiyue Temple: a Yuan timber hall with a double grey-green hip roof and green ridge beasts, an open colonnade of dark red posts and a high stone terrace with a central stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-24.56,16.86],[23.8,16.29],[23.62,-16.44],[-24.98,-15.85]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '7e3428', trim: 'c8c1b2', roof: '777d70', base: 'a89e8c', glass: '35201a', door: '5a2018' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_ashlar' },
  eastern: 'cn',
  masses: [
    {
      of: 'plan',
      h: 2.6,
      slot: 'base',
      color: 'a89e8c',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'c4bcac',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,-1.5,35,19,0] },
      y: 2.6,
      h: 7.2,
      floors: 1,
      color: '7e3428',
      face: { style: 'shoji', bay: 3.9, w: 2.6, h: 0.66, sillAt: 0, glass: '35201a', frame: '8e4634' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,-0.6,39.5,25,0] },
      y: 9.8,
      h: 0.8,
      color: '35505a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 4.6,
        over: 2.8,
        lift: 1.2,
        color: '777d70',
        cap: '47785e',
        rafters: '4a2a22',
        brackets: '3e5a52',
        trim: '5a3428'
      }
    },
    {
      of: { rect: [-0.6,-1.5,35,19.5,0] },
      y: 13,
      h: 2.2,
      color: '7e3428',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 8.6,
        over: 3.1,
        lift: 1.5,
        color: '777d70',
        cap: '47785e',
        rafters: '4a2a22',
        brackets: '3e5a52',
        trim: '5a3428'
      }
    }
  ],
  parts: [
    { t: 'turned', at: [-19.6,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-19.6,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [-15.378,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-15.378,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [-11.156,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-11.156,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [-6.933,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-6.933,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [-2.711,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-2.711,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [1.511,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [1.511,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [5.733,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [5.733,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [9.956,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [9.956,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [14.178,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [14.178,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [18.4,11.2], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [18.4,11.2], layers: [[2.6,0.54],[2.9,0.44999999999999996]], n: 10, color: 'b0a794', near: 1 },
    { t: 'turned', at: [-19.6,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-15.378,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-11.156,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-6.933,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-2.711,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [1.511,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [5.733,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [9.956,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [14.178,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [18.4,-12.4], layers: [[2.6,0.36],[9.9,0.324]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-19.6,-6.5], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-19.6,-0.6], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [-19.6,5.3], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [18.4,-6.5], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [18.4,-0.6], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'turned', at: [18.4,5.3], layers: [[2.6,0.36],[9.9,0.32]], n: 10, color: '7e3428', near: 1 },
    { t: 'box', at: [-0.6,9.2,11.2], size: [38.5,0.7,0.45], color: '2f5a54', near: 1 },
    { t: 'box', near: 1, at: [-0.6,9.92,11.22], size: [38.5,0.16,0.5], color: 'b79a48' },
    { t: 'box', at: [-0.6,12.7,9.1], size: [2.4,2.5,0.25], color: 'b89440' },
    { t: 'box', at: [-0.6,12.9,9.28], size: [1.9,2.1,0.14], color: '24406a' },
    { t: 'box', at: [-0.6,23.7,-1.5], size: [20,1,0.7], color: '47785e', near: 1 },
    {
      t: 'sculpt',
      near: 1,
      at: [-11,-1.5],
      y: 23.8,
      h: 3,
      tall: 2,
      color: '47785e',
      shapes: [
        { limb: [[0,0.1,0,0.42],[-0.05,0.8,0,0.34],[0.2,1.45,0,0.24],[0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [9.8,-1.5],
      y: 23.8,
      h: 3,
      tall: 2,
      color: '47785e',
      shapes: [
        { limb: [[0,0.1,0,0.42],[0.05,0.8,0,0.34],[-0.2,1.45,0,0.24],[-0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    { t: 'wall', path: [[-24.3,16],[-6,16]], thick: 0.22, h: 3.6, color: 'c8c1b2', near: 1 },
    { t: 'wall', path: [[5,16],[23.3,16]], thick: 0.22, h: 3.6, color: 'c8c1b2', near: 1 },
    { t: 'wall', path: [[-24.4,16],[-24.4,-15.6]], thick: 0.22, h: 3.6, color: 'c8c1b2', near: 1 },
    { t: 'wall', path: [[23.2,-15.6],[23.4,16]], thick: 0.22, h: 3.6, color: 'c8c1b2', near: 1 },
    { t: 'wall', path: [[-24.4,-15.7],[23.2,-15.7]], thick: 0.22, h: 3.6, color: 'c8c1b2', near: 1 },
    { t: 'steps', at: [-0.5,16.8], deg: 0, n: 13, w: 6.4, h: 2.6, out: 4.6, near: 1 },
    {
      t: 'rods',
      color: 'c8c1b2',
      lines: [
        [[-4.4,3.5,16.8],[-4.4,0.9,21.2],0.18],
        [[-0.5,3.5,16.8],[-0.5,0.9,21.2],0.18],
        [[3.4,3.5,16.8],[3.4,0.9,21.2],0.18]
      ],
      near: 1
    },
    { t: 'box', at: [8.6,0,17.6], size: [2.2,3,1.6], color: '8f877a' },
    { t: 'box', at: [8.6,3,17.6], size: [2.8,0.45,2.2], color: '5e6256', near: 1 },
    {
      t: 'turned',
      at: [-0.5,31],
      layers: [[0,1.6],[0.7,1.5],[0.75,1.9],[1.4,1.8]],
      n: 4,
      deg: 45,
      color: '9a7a30',
      near: 1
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
