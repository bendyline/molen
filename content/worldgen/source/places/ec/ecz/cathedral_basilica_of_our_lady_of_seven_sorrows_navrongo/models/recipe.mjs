// Cathedral Basilica of Our Lady of Seven Sorrows, Navrongo: Navrongo Cathedral: a long earth-brown mud-brick church with many small white-framed arched windows, and a front with a tall square tower between two lower ones, each with a white flat cap, over a blue arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_basilica_of_our_lady_of_seven_sorrows_navrongo',
  title: 'Cathedral Basilica of Our Lady of Seven Sorrows, Navrongo',
  anchor: [-1.0778823,10.884252],
  heading: 73,
  description: 'Navrongo Cathedral: a long earth-brown mud-brick church with many small white-framed arched windows, and a front with a tall square tower between two lower ones, each with a white flat cap, over a blue arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '76593a', trim: 'd9d4c8', roof: 'b4aea4', base: '6a4a32', glass: '4a5a70', door: '24479a' },
  mat: { wall: 'earth_adobe', trim: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-2.4,15.2,46.6,0] },
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 0.85,
        h: 0.5,
        sillAt: 0.26,
        surround: 'arch',
        trim: 'd9d4c8',
        frame: 'd9d4c8',
        glass: '4a5a70'
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 15, over: 0.6, dir: 90 }
    },
    {
      of: { rect: [-5.1,23.3,5,5,0] },
      h: 11.6,
      floors: [5.6,6],
      face: { style: 'arched', n: 1, w: 0.9, h: 0.45, surround: 'arch', trim: 'd9d4c8', glass: '24479a' },
      courses: [1],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [5.1,23.3,5,5,0] },
      h: 11.6,
      floors: [5.6,6],
      face: { style: 'arched', n: 1, w: 0.9, h: 0.45, surround: 'arch', trim: 'd9d4c8', glass: '24479a' },
      courses: [1],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [0,23.5,5.4,5.4,0] },
      h: 18.6,
      floors: [7.4,5,6.2],
      face: {
        style: 'arched',
        n: 2,
        w: 0.55,
        h: 0.6,
        trim: 'd9d4c8',
        glass: 'b9c0c8',
        rows: { "0": 'blank', "1": { style: 'arched', n: 1, w: 1, h: 0.55, glass: '24479a' } }
      },
      courses: [1,2],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.03
    }
  ],
  parts: [
    { t: 'box', at: [-5.1,11.6,23.3], size: [5.45,0.35,5.45], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [-7.6,11.95,23.3], size: [0.25,0.6,5], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [-5.1,11.95,20.8], size: [5,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [-2.5999999999999996,11.95,23.3], size: [0.25,0.6,5], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [-5.1,11.95,25.8], size: [5,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [5.1,11.6,23.3], size: [5.45,0.35,5.45], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [2.5999999999999996,11.95,23.3], size: [0.25,0.6,5], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [5.1,11.95,20.8], size: [5,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [7.6,11.95,23.3], size: [0.25,0.6,5], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [5.1,11.95,25.8], size: [5,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [0,18.6,23.5], size: [5.8500000000000005,0.35,5.8500000000000005], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [-2.7,18.950000000000003,23.5], size: [0.25,0.6,5.4], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [0,18.950000000000003,20.8], size: [5.4,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [2.7,18.950000000000003,23.5], size: [0.25,0.6,5.4], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [0,18.950000000000003,26.2], size: [5.4,0.6,0.25], color: 'd9d4c8', deg: 0 },
    { t: 'door', mass: 3, edge: 0, w: 2.8, h: 4.6, head: 'pointed', surround: 'arch', color: '24479a' },
    { t: 'box', at: [0,18.9,23.5], size: [0.18,2,0.18], color: 'd9d4c8', deg: 0 },
    { t: 'box', at: [0,20.1,23.5], size: [1,0.18,0.18], color: 'd9d4c8', deg: 0 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 6.8, w: 0.5, d: 0.35, h: 4.8 }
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
