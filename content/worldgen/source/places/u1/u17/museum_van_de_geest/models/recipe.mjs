// Museum van de Geest: Het Dolhuys: the old brick chapel with a steep slate roof, a tall pointed gable window and a small brick tower with a spire, a low glazed wing along its side and a red-tiled house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_van_de_geest',
  title: 'Museum van de Geest',
  anchor: [4.63769909,52.39021913],
  heading: 19.29,
  description: 'Het Dolhuys: the old brick chapel with a steep slate roof, a tall pointed gable window and a small brick tower with a spire, a low glazed wing along its side and a red-tiled house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: { wall: '7e5244', trim: 'e6e2d6', roof: '565b60', roof2: '9a5640', base: '5c463e', door: '2f4038', glass: '2e3a42' },
  mat: { wall: 'brick', roof: 'slate', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0.2,-1,23,10.4,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.7,
        h: 0.66,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        lights: [3,4]
      },
      base: { h: 0.5 },
      cornice: 'simple',
      corniceColor: 'e6e2d6',
      roof: { type: 'gable', pitch: 50, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [2.6,6.2,20,4,0] },
      h: 3,
      floors: 1,
      face: { style: 'curtain', bay: 1.7, h: 0.82, frame: 'e6e2d6' },
      roof: { type: 'shed', pitch: 18, down: 90, color: '9aa6aa' }
    },
    {
      of: { rect: [-10.6,1.2,5.6,6,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.7,
        h: 0.66,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e6e2d6',
        frame: 'eeeae0',
        lights: [3,4]
      },
      roof: { type: 'hip', pitch: 42, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, y: 1.6, w: 1.9, h: 6.6, head: 'pointed' },
    {
      t: 'tower',
      at: [-7.6,-4.6],
      w: 3,
      h: 13.4,
      stages: [2.4,1],
      shrink: 0.94,
      belfry: { n: 1, w: 0.9, h: 0.55, head: 'round' },
      top: 'spire',
      topH: 6,
      topColor: '565b60',
      finial: 'vane'
    },
    { t: 'door', mass: 1, edge: 0, x: 4, w: 1.3, h: 2.3 },
    { t: 'flag', at: [8,9.6], h: 10, color: 'b8332a' }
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
