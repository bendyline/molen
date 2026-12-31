// Sulgrave Manor: Limestone Tudor manor with a gabled porch, stone slate roofs, tall chimneys, two flags and clipped yew.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sulgrave_manor',
  title: 'Sulgrave Manor',
  anchor: [-1.182707,52.10583702],
  heading: 68.199,
  description: 'Limestone Tudor manor with a gabled porch, stone slate roofs, tall chimneys, two flags and clipped yew.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.2,
    z: -16.4,
    step: 6,
    nx: 8,
    h: [-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.1,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.2,0.3,-0.6,-0.4,-0.2,-0.1,0,0.2,0.4,0.5,-0.4,-0.3,-0.1,0,0.2,0.3,0.5,0.7,-0.3,-0.2,0,0.2,0.3,0.5,0.7,0.8,-0.2,-0.1,0.1,0.3,0.5,0.7,0.8,1,-0.1,0.1,0.3,0.4,0.6,0.8,1,1.2]
  }
};

const design = {
  front: 3,
  tone: { wall: 'b7a07a', trim: 'c8b694', base: '94825f', roof: '74695c', glass: '2c343a', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { ring: [[9.4,-8.6],[1.9,-8.6],[1.9,12.6],[9.4,12.6]] },
      h: 5.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.44,
        lights: [3,2],
        surround: 'hood',
        trim: 'c8b694',
        frame: '33302a',
        head: 'flat'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.2, verge: 'coped' },
      gableColor: 'b7a07a'
    },
    {
      of: { ring: [[3,-8.4],[-10.6,-8.4],[-10.6,-3.4],[3,-3.4]] },
      h: 4.8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.44,
        lights: [3,2],
        surround: 'hood',
        trim: 'c8b694',
        frame: '33302a',
        head: 'flat'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.2, verge: 'coped' },
      gableColor: 'b7a07a',
      y: 0.02
    },
    {
      of: { ring: [[-10.4,-12.3],[-13,-12.3],[-13,-3.2],[-10.4,-3.2]] },
      h: 3.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.7,
        h: 0.44,
        lights: [3,2],
        surround: 'hood',
        trim: 'c8b694',
        frame: '33302a',
        head: 'flat'
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.2, verge: 'coped' },
      gableColor: 'b7a07a',
      y: 0.03
    },
    {
      of: { ring: [[12.8,-0.2],[7,-0.2],[7,5.7],[12.8,5.7]] },
      h: 5.8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4,
        w: 1.2,
        h: 0.44,
        lights: [3,2],
        surround: 'hood',
        trim: 'c8b694',
        frame: '33302a',
        head: 'flat',
        rows: { "0": 'blank' }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.15, verge: 'coped' },
      gableColor: 'b7a07a',
      y: 0.04
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 3, w: 1.8, h: 2.6, head: 'pointed', steps: 0, surround: 'arch' },
    { t: 'chimneys', at: [[5.6,-6.8,11,0.9,1.6,90],[5.6,10.4,11,0.9,1.6,90],[-6,-5.9,10,1.5,0.8]], pots: 2 },
    { t: 'flag', at: [15,-8], y: 0, h: 8, color: 'b22234' },
    { t: 'flag', at: [15,12], y: 0, h: 8, color: '2a3a7a' },
    {
      t: 'turned',
      at: [17,-1.2],
      slot: 'trim',
      color: '45582e',
      layers: [[0,1.1],[0.9,1.1],[1,0.6],[1.6,0.9],[2.3,0.3],[2.6,0.55],[3.2,0]]
    },
    {
      t: 'turned',
      at: [17,6.8],
      slot: 'trim',
      color: '45582e',
      layers: [[0,1.1],[0.9,1.1],[1,0.6],[1.6,0.9],[2.3,0.3],[2.6,0.55],[3.2,0]]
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
