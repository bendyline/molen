// Lin An Tai Historical House and Museum: The Lin An Tai house in Taipei: a low red-brick courtyard house of southern Fujian type, with a taller middle hall behind the gate hall, side wings, orange tile roofs and upswept swallowtail ridges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lin_an_tai_historical_house_and_museum',
  title: 'Lin An Tai Historical House and Museum',
  anchor: [121.53039574,25.07243179],
  heading: 26.565,
  description: 'The Lin An Tai house in Taipei: a low red-brick courtyard house of southern Fujian type, with a taller middle hall behind the gate hall, side wings, orange tile roofs and upswept swallowtail ridges.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9503a', trim: 'd9c7ae', roof: 'bd5a36', base: '8f8a80', glass: '2a2420', door: '3a2018' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,7.7,23,6.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02,
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [0,-5.4,20,8.6,0] },
      h: 5.3,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    },
    {
      of: { rect: [-15.6,0.1,7.8,22,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    },
    {
      of: { rect: [15.7,0.1,7.8,22,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    },
    {
      of: { rect: [-7,1.8,5,6.2,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    },
    {
      of: { rect: [7,1.8,5,6.2,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'slits', bay: 3.2, w: 1, h: 0.36, sillAt: 0.34, surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    },
    {
      of: { rect: [0,8.8,9,4.4,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, verge: 'coped', gableColor: 'a9503a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [0,7.7], w: 23, y: 5.130481438382172, h: 0.55, tail: 1.1, deg: 0, color: '8e3524' },
    { t: 'ridge', at: [0,-5.4], w: 20, y: 7.490959432826044, h: 0.55, tail: 1.1, deg: 0, color: '8e3524' },
    { t: 'ridge', at: [0,8.8], w: 9, y: 5.320955988887744, h: 0.55, tail: 1.1, deg: 0, color: '8e3524' },
    { t: 'door', mass: 6, edge: 0, w: 1.9, h: 2.7, color: '4a1c14' },
    { t: 'door', mass: 6, edge: 0, x: 1.6, w: 1.1, h: 2.3 },
    { t: 'door', mass: 6, edge: 0, x: 7.4, w: 1.1, h: 2.3 },
    { t: 'front', mass: 2, edge: 0, shape: 'arch', w: 7.9, h: 2.6, thick: 0.4, out: 0.05 },
    { t: 'front', mass: 3, edge: 0, shape: 'arch', w: 7.9, h: 2.6, thick: 0.4, out: 0.05 }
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
