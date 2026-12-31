// The Capitol That California Left Behind: California’s 1853 capitol in Benicia: a two-storey red brick block under a low gable with a white pediment and round window, two white Doric columns standing between brick corner bays, and a broad flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'benicia_capitol_state_historic_park',
  title: 'The Capitol That California Left Behind',
  anchor: [-122.15878582,38.05015021],
  heading: 29.249,
  description: 'California’s 1853 capitol in Benicia: a two-storey red brick block under a low gable with a white pediment and round window, two white Doric columns standing between brick corner bays, and a broad flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '995645', trim: 'e8e3d5', roof: '5f5f60', base: 'a58e6e', glass: '2f373d', door: 'e8e3d5' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.2,-1.1,15.3,26.2,0] },
      h: 10.6,
      floors: [5.3,5.3],
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.56, lights: [3,4], surround: 'lintel', trim: 'd9ccb0', frame: 'e8e5dc' },
      faces: { "0": 'blank' },
      base: { h: 1.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5.75,13.2,4.2,2.4,0] },
      y: 0,
      h: 10.6,
      floors: [5.3,5.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.2,
        h: 0.56,
        lights: [3,4],
        surround: 'lintel',
        trim: 'd9ccb0',
        frame: 'e8e5dc',
        n: 1,
        edge: 0.2
      },
      faces: { "2": 'blank' },
      base: { h: 1.6, out: 0.12 },
      quoins: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.35,13.2,4.2,2.4,0] },
      h: 10.6,
      floors: [5.3,5.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.2,
        h: 0.56,
        lights: [3,4],
        surround: 'lintel',
        trim: 'd9ccb0',
        frame: 'e8e5dc',
        n: 1,
        edge: 0.2
      },
      faces: { "2": 'blank' },
      base: { h: 1.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,0.1,15.5,28.8,0] },
      y: 10.6,
      h: 0.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'e8e3d5',
      dentils: true,
      roof: { type: 'gable', pitch: 21, over: 0.55, dir: 90, gableColor: 'e8e3d5', color: '5f5f60' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,1.6,12.08], size: [6.7,9,0.1], color: 'd8bfa4' },
    { t: 'box', at: [-0.2,0,13.2], size: [6.8,1.75,2.4], color: 'a58e6e' },
    { t: 'column', at: [-1.7,13.75], y: 1.75, h: 8.85, r: 0.48, color: 'e8e3d5', order: 'doric' },
    { t: 'column', at: [1.3,13.75], y: 1.75, h: 8.85, r: 0.48, color: 'e8e3d5', order: 'doric' },
    { t: 'door', at: [-0.2,12.2], y: 1.75, w: 1.8, h: 3.4 },
    { t: 'window', at: [-0.2,12.2], y: 6.6, w: 1.8, h: 2.6 },
    { t: 'steps', at: [-0.2,14.4], w: 7.4, n: 8, h: 1.75, out: 0.2 },
    { t: 'window', at: [-0.2,14.86], y: 12, w: 1.1, h: 1.1, head: 'round' },
    { t: 'chimneys', at: [[-5,-8,14.6,1.1,0.8,0]], pots: false }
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
