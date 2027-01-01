// The Church Studio: The Church Studio in Tulsa: a rough pale stone former church with a raised basement, square sash windows, stepped gable parapets with small stone posts, a tall stair up to a dark door, a flat glazed modern wing and a bronze statue of Leon Russell.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_church_studio',
  title: 'The Church Studio',
  anchor: [-95.96963894,36.15649102],
  heading: 90,
  description: 'The Church Studio in Tulsa: a rough pale stone former church with a raised basement, square sash windows, stepped gable parapets with small stone posts, a tall stair up to a dark door, a flat glazed modern wing and a bronze statue of Leon Russell.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ab9e8a', trim: 'c4b9a4', roof: '5d6064', base: '8a8071', glass: '36414e', door: '4a2c1c' },
  mat: { wall: 'stone_drywall', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.85,-4,14.3,13,0] },
      h: 11,
      floors: [2.6,4.2,4.2],
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.25,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'lintel',
        frame: 'eae8e0',
        trim: 'c4b9a4',
        lights: [2,2]
      },
      base: { h: 2.4, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'c4b9a4',
      roof: { type: 'flat', parapet: 0.8, coping: 'c4b9a4' }
    },
    {
      of: { rect: [-2.6,6.6,13,8.2,0] },
      h: 10,
      floors: [2.6,3.7,3.7],
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.25,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'lintel',
        frame: 'eae8e0',
        trim: 'c4b9a4',
        lights: [2,2]
      },
      cornice: 'simple',
      corniceColor: 'c4b9a4',
      roof: { type: 'flat', parapet: 0.6, coping: 'c4b9a4' }
    },
    {
      of: { rect: [-4.45,12.2,8.9,3.2,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.25,
        h: 0.56,
        sillAt: 0.24,
        head: 'flat',
        surround: 'lintel',
        frame: 'eae8e0',
        trim: 'c4b9a4',
        lights: [2,2]
      },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [7.15,-8,4,8.4,0] },
      h: 6,
      floors: 2,
      face: { style: 'curtain', bay: 1.6, frame: '2e2c2a' },
      color: 'b9b0a2',
      roof: { type: 'flat', parapet: 0.5, coping: '33302e' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 2, x: 3.8, w: 7.4, shape: 'stepped', h: 3.2, thick: 0.6 },
    { t: 'box', at: [-6.3,11,-10.1], size: [5.4,2.1,0.9], color: 'ab9e8a' },
    { t: 'box', at: [-9,0,-10.3], size: [0.8,14.1,0.8], color: 'ab9e8a' },
    { t: 'box', at: [-3.6,0,-10.3], size: [0.8,14.1,0.8], color: 'ab9e8a' },
    { t: 'box', at: [-9,14.1,-10.3], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'box', at: [-3.6,14.1,-10.3], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'box', at: [-9,11.6,-5.4], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'box', at: [1.3,11.6,-10.2], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'box', at: [5.2,11.6,-10.2], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'box', at: [-9,11.6,2.2], size: [0.45,0.7,0.45], color: 'c4b9a4', near: 1 },
    { t: 'door', mass: 0, edge: 2, x: 10.05, y: 2.6, w: 2.8, h: 3.4, color: '402618', surround: 'c4b9a4' },
    { t: 'steps', mass: 0, edge: 2, x: 10.05, w: 4.2, h: 2.6, n: 14, out: 0.9, sides: true, color: '8f8678' },
    {
      t: 'rods',
      color: '22201e',
      lines: [
        [[-7,3.6,-10.8],[-7,1.1,-15.9],0.06],
        [[-7,2.6,-10.8],[-7,3.6,-10.8],0.06],
        [[-7,0,-15.9],[-7,1.1,-15.9],0.06],
        [[-2.5,3.6,-10.8],[-2.5,1.1,-15.9],0.06],
        [[-2.5,2.6,-10.8],[-2.5,3.6,-10.8],0.06],
        [[-2.5,0,-15.9],[-2.5,1.1,-15.9],0.06]
      ]
    },
    {
      t: 'statue',
      at: [7.6,-14.2],
      deg: 180,
      h: 2.3,
      pedestal: [0.9,0.3],
      base: '8a8071',
      wear: 'coat',
      hat: 'top',
      beard: true,
      hair: 'long',
      color: '6a5340'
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
