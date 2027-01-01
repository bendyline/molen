// Jagdschloss Grunewald: The Grunewald hunting lodge in Berlin: a white three-storey Renaissance house with steep red tiled hip roofs, two oriels with little red roofs toward the lake and an octagonal stair tower with a green cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jagdschloss_grunewald',
  title: 'Jagdschloss Grunewald',
  anchor: [13.26139964,52.46734176],
  heading: -38.66,
  description: 'The Grunewald hunting lodge in Berlin: a white three-storey Renaissance house with steep red tiled hip roofs, two oriels with little red roofs toward the lake and an octagonal stair tower with a green cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'efece3', trim: 'cfc4ac', roof: 'a4503a', base: 'b4ab98', glass: '2e363c', door: '5a2e22' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.2999999999999998,1.65,22.6,8.3,0] },
      h: 10,
      floors: 3,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.55, surround: 'flat', lights: [2,3] },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 47, over: 0.35 },
      y: 0
    },
    {
      of: { rect: [-10.15,-1.8000000000000003,7.7,15.2,0] },
      h: 10,
      floors: 3,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.55, surround: 'flat', lights: [2,3] },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 47, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [9.95,-1.8000000000000003,7.700000000000001,15.2,0] },
      h: 10,
      floors: 3,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.55, surround: 'flat', lights: [2,3] },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 47, over: 0.35 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bay', mass: 1, edge: 2, w: 2.4, depth: 0.9, y: 3.4, h: 3.6, shape: 'box', floors: 1, roof: 'hip' },
    { t: 'bay', mass: 2, edge: 2, w: 2.4, depth: 0.9, y: 3.4, h: 3.6, shape: 'box', floors: 1, roof: 'hip' },
    {
      t: 'tower',
      at: [-0.4,8],
      r: 2.4,
      n: 8,
      h: 15.6,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.45 },
      top: 'bell',
      topH: 3.6,
      topColor: '6f9a80',
      finial: 'spire'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.6, h: 2.8, head: 'round' },
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 1.4, h: 0.8, roof: 'round' },
    { t: 'dormers', mass: 1, edge: 3, n: 2, w: 1.4, h: 0.8, roof: 'round' },
    { t: 'dormers', mass: 2, edge: 1, n: 2, w: 1.4, h: 0.8, roof: 'round' },
    { t: 'chimneys', at: [[-8,0,16.4,0.8,0.8,0],[8,0,16.4,0.8,0.8,0],[2,1.5,15.6,0.8,0.8,0]] }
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
