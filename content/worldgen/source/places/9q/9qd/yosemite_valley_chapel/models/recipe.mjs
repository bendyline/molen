// Yosemite Valley Chapel: Yosemite Valley Chapel: a small red-brown board-and-batten chapel with a very steep shingle roof, tan trim, a little gabled porch up a flight of steps and a slender shingled spire with a louvred lantern over the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yosemite_valley_chapel',
  title: 'Yosemite Valley Chapel',
  anchor: [-119.59162232,37.74101051],
  heading: 135,
  description: 'Yosemite Valley Chapel: a small red-brown board-and-batten chapel with a very steep shingle roof, tan trim, a little gabled porch up a flight of steps and a slender shingled spire with a louvred lantern over the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '87403a', trim: 'c49a66', roof: '5c5a5c', base: '8c8880', glass: '2b343c', door: 'e8e2d4' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1.2,8.2,17,0] },
      y: 0,
      h: 4.6,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 3.1,
        w: 0.95,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        frame: 'e8dcc0',
        trim: 'c49a66'
      },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.5, verge: 'board', gableColor: '87403a' }
    },
    {
      of: { rect: [0,8.4,3.4,2.4,0] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-5.4,-6,3,4.6,0] },
      h: 2.8,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 3.1,
        w: 0.95,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        frame: 'e8dcc0',
        trim: 'c49a66'
      },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [0,5.6,2.3,2.3,0] },
      y: 8.2,
      h: 3.4,
      floors: 1,
      face: 'blank',
      color: '5c5a5c',
      slot: 'wall',
      cornice: 'simple',
      corniceColor: 'c49a66',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,5.6,1.12,8,22.5] },
      y: 11.6,
      h: 1.7,
      floors: 1,
      face: { style: 'slits', bay: 0.8, w: 0.45, h: 0.65, sillAt: 0.15, glass: '3a2c20' },
      color: 'd9c49a',
      cornice: 'simple',
      corniceColor: 'c49a66',
      roof: { type: 'spire', rise: 6, over: 0.25, color: 'b9b2a4' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.5, h: 2.4, y: 1, steps: 6, color: 'ece6d8', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 1.4, y: 2, w: 0.75, h: 1.6 },
    { t: 'window', mass: 0, edge: 0, x: 6.8, y: 2, w: 0.75, h: 1.6 },
    {
      t: 'rods',
      color: 'c49a66',
      lines: [
        [[-1.9,1.9,11.4],[-1.9,1.9,9.7],0.07],
        [[1.9,1.9,11.4],[1.9,1.9,9.7],0.07],
        [[-1.9,1.9,11.4],[-1.4,1,11.4],0.07],
        [[1.9,1.9,11.4],[1.4,1,11.4],0.07]
      ]
    },
    { t: 'finial', at: [0,5.6], y: 19.2, kind: 'spire', h: 1.2, color: '8a8478' }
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
