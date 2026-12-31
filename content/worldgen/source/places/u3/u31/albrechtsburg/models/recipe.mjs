// Albrechtsburg: Late Gothic castle of the rulers of Saxony on the rock above the Elbe in Meissen, begun in 1471. Tall pale walls with large pointed windows carry very steep red tiled roofs, set all round with high dormer gables; an open stair tower stands on the court side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'albrechtsburg',
  title: 'Albrechtsburg',
  anchor: [13.471462,51.1666858],
  heading: 137,
  description: 'Late Gothic castle of the rulers of Saxony on the rock above the Elbe in Meissen, begun in 1471. Tall pale walls with large pointed windows carry very steep red tiled roofs, set all round with high dormer gables; an open stair tower stands on the court side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 8,
  front: 0,
  tone: { wall: 'd8d0be', wall2: 'c4b79f', roof: '8c4a3a', trim: 'b9a88c', base: 'a79d8b', glass: '3b434a', door: '5a4232' },
  mat: { wall: 'plaster_lime', wall2: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_sandstone', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-16.6,-19.2],[11.7,-19.2],[12.2,-28.4],[7.4,-30.4],[7.6,-33.6],[1.2,-38.4],[-16.5,-37.9]] },
      h: 19,
      floors: [5,4.8,4.8,4.4],
      face: { style: 'tudor', bay: 4.9, w: 2.1, h: 0.62, lights: [2,3], surround: 'flat' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 55, over: 0.35 }
    },
    {
      of: { ring: [[-9.6,9],[8.6,9],[10.6,-20.4],[-12.2,-20.4]] },
      h: 19,
      floors: [5,4.8,4.8,4.4],
      face: { style: 'tudor', bay: 4.9, w: 2.1, h: 0.62, lights: [2,3], surround: 'flat' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 52, over: 0.35 }
    },
    {
      of: { ring: [[-11.4,20],[-4,29],[22.6,29],[22.8,7.7],[-11.4,7.8]] },
      h: 19,
      floors: [5,4.8,4.8,4.4],
      face: { style: 'tudor', bay: 4.9, w: 2.1, h: 0.62, lights: [2,3], surround: 'flat' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 54, over: 0.35 }
    },
    {
      of: { rect: [-11.7,27.7,17.7,20,32] },
      h: 19,
      floors: [5,4.8,4.8,4.4],
      face: { style: 'tudor', bay: 4.7, w: 2.1, h: 0.62, lights: [2,3], surround: 'flat' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 56, over: 0.35 }
    },
    {
      of: { ring: [[10.6,-21],[14.4,-20.6],[16.5,-17.6],[16.2,-12.6],[13.2,-10],[8.8,-10.6]] },
      h: 26.5,
      floors: 5,
      slot: 'wall2',
      face: { style: 'gothic', bay: 4.4, w: 2.3, h: 0.66, head: 'pointed', lights: [2,1], edge: 0.5 },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 62, over: 0.2, finial: 'spire' }
    },
    {
      of: { ring: [[22.4,24.3],[64.3,24.1],[64.3,28.8],[22.4,28.8]] },
      h: 7.5,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 1.5, h: 0.5, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'gable',
      mass: 0,
      edge: 1,
      x: 4.4,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 5,
      x: 4.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 5,
      x: 12.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 6,
      x: 4.8,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 6,
      x: 13.4,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 1,
      edge: 1,
      x: 7,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 1,
      edge: 3,
      x: 11.5,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 1,
      edge: 3,
      x: 19.5,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 1,
      x: 8.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 1,
      x: 15.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 1,
      x: 22.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 2,
      x: 5.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 2,
      x: 14.8,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 3,
      x: 7.2,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 3,
      edge: 0,
      x: 4.9,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 3,
      edge: 0,
      x: 12.8,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 3,
      edge: 1,
      x: 6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 3,
      edge: 3,
      x: 7.4,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 3,
      edge: 3,
      x: 14.6,
      w: 4.7,
      h: 2.3,
      rise: 4.3,
      color: 'e2dac8',
      window: { w: 1.3, h: 2.6, y: 0.9, head: 'pointed' }
    },
    { t: 'door', mass: 4, edge: 3, w: 2, h: 3.4, head: 'pointed', surround: 'arch' },
    { t: 'chimneys', at: [[-6,-29,36,1.3,1.3],[3,-3,36,1.3,1.3],[12,18,37,1.3,1.3]], from: 24, color: 'b98a70' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
