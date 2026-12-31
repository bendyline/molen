// St. Peter's Cathedral, Osnabrück: Osnabrück Cathedral: a warm sandstone Romanesque basilica with a west front of two very unequal square towers, the southern one much broader, a rose window between them, copper pyramid roofs and an octagonal tower over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_s_cathedral_osnabruck',
  title: 'St. Peter\'s Cathedral, Osnabrück',
  anchor: [8.0449716,52.27756002],
  heading: 90,
  description: 'Osnabrück Cathedral: a warm sandstone Romanesque basilica with a west front of two very unequal square towers, the southern one much broader, a rose window between them, copper pyramid roofs and an octagonal tower over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b9a47a', trim: 'cdbb93', roof: '5f6a68', base: '958462', glass: '2e3236', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2.6500000000000004,18.5,19.5,53,0] },
      h: 19,
      floors: [10,9],
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        pitch: 40,
        dir: 90,
        over: 0.25,
        color: '5f6a68',
        gableColor: 'b9a47a',
        maxGable: 22,
        verge: 'coped'
      }
    },
    {
      of: { rect: [-14.9,18,5.199999999999999,46,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 24, color: '5f6a68' },
      y: 0.02
    },
    {
      of: { rect: [9.55,13.8,5.1,37.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 24, color: '5f6a68' },
      y: 0.02
    },
    {
      of: { rect: [-4.25,-11.8,36.9,14.799999999999999,0] },
      h: 20,
      floors: [10,10],
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, color: '5f6a68', gableColor: 'b9a47a', maxGable: 22, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-4.9,-24,16.8,20,0] },
      h: 19,
      floors: [9,10],
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        pitch: 42,
        dir: 90,
        over: 0.25,
        color: '5f6a68',
        gableColor: 'b9a47a',
        maxGable: 22,
        verge: 'coped'
      },
      y: 0.02
    },
    {
      of: { rect: [-5.6,-36.5,25.8,7,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, color: '5f6a68' },
      y: 0.02
    },
    {
      of: { apse: [-5,-39.5,5.5,270,6,0.2] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 4.8, w: 1.5, h: 0.55, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5, color: '5f6a68' },
      y: 0.02
    },
    {
      of: { rect: [9.95,40.5,14.5,15,0] },
      h: 44,
      floors: [14,10,10,10],
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 0.55, surround: 'arch', rows: { "0": 'blank', "1": { n: 1 } } },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 17, over: 0.3, color: '62907c', finial: 'cross' },
      y: 0.02
    },
    {
      of: { rect: [-9.95,44.8,8.3,8.399999999999999,0] },
      h: 39,
      floors: [12,9,9,9],
      face: { style: 'romanesque', bay: 2.8, w: 1.2, h: 0.55, surround: 'arch', rows: { "0": 'blank', "1": { n: 1 } } },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 11, over: 0.3, color: '62907c', finial: 'cross' },
      y: 0.02
    },
    {
      of: { circle: [-4.6,-11.8,8,8,22.5] },
      h: 41,
      floors: [29,6,6],
      face: { style: 'arched', bay: 2.2, w: 0.9, h: 0.66, surround: 'arch', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 13, over: 0.3, color: '62907c', finial: 'cross' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, w: 11, h: 7, shape: 'triangle', thick: 0.6, out: 0.1, finial: 'cross' },
    { t: 'rose', mass: 0, edge: 0, x: 10.9, y: 12.5, r: 3.3, petals: 12 },
    { t: 'door', mass: 0, edge: 0, x: 10.9, w: 3, h: 5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 3, edge: 1, y: 6, w: 4, h: 9, head: 'round' },
    { t: 'window', mass: 3, edge: 3, y: 6, w: 4, h: 9, head: 'round' }
  ],
  bury: 1.15
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
