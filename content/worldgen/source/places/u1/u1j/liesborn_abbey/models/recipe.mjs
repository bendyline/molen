// Liesborn Abbey: The former abbey church of Liesborn, Sankt Cosmas und Damian: a pale stone Gothic church with tall traceried windows between buttresses, steep slate roofs, a polygonal choir and a massive square west tower with a green peaked roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liesborn_abbey',
  title: 'Liesborn Abbey',
  anchor: [8.2599101,51.71247734],
  heading: 94.08561678,
  description: 'The former abbey church of Liesborn, Sankt Cosmas und Damian: a pale stone Gothic church with tall traceried windows between buttresses, steep slate roofs, a polygonal choir and a massive square west tower with a green peaked roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ab9e86', trim: 'c4b496', roof: '54585e', base: '8d8270', glass: '303846', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.2,8.5,11.4,12,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 2, h: 0.74, sillAt: 0.14, frame: 'c4b496', lights: [3,5] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'c4b496',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'ab9e86', verge: 'coped' }
    },
    {
      of: { rect: [0.3,-3.6,29.6,12.6,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 2, h: 0.74, sillAt: 0.14, frame: 'c4b496', lights: [3,5] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'c4b496',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.4, gableColor: 'ab9e86', verge: 'coped' }
    },
    {
      of: { rect: [2.2,-13,16.4,8,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 2, h: 0.74, sillAt: 0.14, frame: 'c4b496', lights: [3,5] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'c4b496',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'ab9e86', verge: 'coped' }
    },
    {
      of: { ring: [[-6,-16],[-5.9,-23],[-2.4,-26.3],[1.1,-26.3],[5,-22.5],[7.6,-18.8],[10.4,-16]] },
      h: 13.5,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.7, h: 0.74, sillAt: 0.14, frame: 'c4b496', lights: [3,5] },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'c4b496',
      roof: { type: 'pyramid', rise: 9 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.2,21.8],
      w: 11.4,
      d: 14,
      h: 30,
      stages: [1.6,1,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.5, h: 0.6, head: 'round' },
      clock: { r: 1.1 },
      top: 'pyramid',
      topH: 15,
      topColor: '6f9686',
      finial: 'cross'
    },
    { t: 'door', mass: 0, edge: 3, x: 3, w: 2, h: 3.4, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5, w: 0.9, d: 1.2, h: 12.5 },
    { t: 'buttresses', mass: 1, edges: [0,1,2,3], bay: 6, w: 0.9, d: 1.1, h: 12.5 },
    { t: 'buttresses', mass: 3, edges: [1,2,3,4], n: 1, w: 0.8, d: 1.1, h: 12.5 }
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
