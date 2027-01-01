// Fornæs Lighthouse: Fornæs Lighthouse on Djursland: a tapering tower of bare grey-brown granite blocks with a black railed gallery and a copper-orange lantern and cap, beside white station houses with red tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'forn_s_lighthouse',
  title: 'Fornæs Lighthouse',
  anchor: [10.95729,56.4434145],
  heading: -90,
  description: 'Fornæs Lighthouse on Djursland: a tapering tower of bare grey-brown granite blocks with a black railed gallery and a copper-orange lantern and cap, beside white station houses with red tile roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.5,
    z: -22.7,
    step: 6,
    nx: 9,
    h: [1,1,0.9,0.9,0.8,0.7,0.6,0.5,0.3,0.9,0.9,0.8,0.8,0.7,0.6,0.5,0.3,0.2,0.7,0.7,0.7,0.7,0.6,0.5,0.3,0.2,0,0.6,0.6,0.6,0.5,0.5,0.3,0.2,0,-0.2,0.5,0.5,0.5,0.4,0.3,0.2,0,-0.2,-0.4,0.4,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.5,0.2,0.2,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.7,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-1,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1,-1.2,-0.5,-0.6,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.4,-0.7,-0.8,-0.8,-0.9,-1,-1.2,-1.3,-1.4,-1.6,-1,-1,-1.1,-1.1,-1.2,-1.4,-1.5,-1.6,-1.7]
  }
};

const design = {
  tone: { wall: '82766a', trim: '8d8478', roof: 'b0503a', base: '6f675e', glass: '33404a', door: '3c342e' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[4.2,14.9],[4.7,29.4],[-2.9,29.6],[-3.2,15.1]] },
      h: 3.2,
      floors: 1,
      color: 'f0eee8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.3, color: 'b0503a', maxGable: 20 }
    },
    {
      of: { ring: [[-4.8,20.2],[-4.3,34.7],[-11.6,34.9],[-11.9,20.3]] },
      h: 3.2,
      floors: 1,
      color: 'f0eee8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.3, color: 'b0503a', maxGable: 20 }
    },
    {
      of: { ring: [[-31.6,-5.4],[-17.1,-5.9],[-16.9,2.5],[-31.4,3]] },
      h: 3.4,
      floors: 1,
      color: 'f0eee8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.3, color: 'b0503a', maxGable: 20 }
    },
    {
      of: { ring: [[-31.9,-12.3],[-32.1,-18],[-17.6,-18.3],[-17.4,-12.7]] },
      h: 3,
      floors: 1,
      color: 'f0eee8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '55565a', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0.2],
      h: 21,
      r: 3.3,
      top: 2.35,
      curve: 0.1,
      color: '82766a',
      door: { deg: 270, w: 1.1, h: 2.4 },
      windows: { n: 3, deg: 270, from: 6, to: 17, w: 0.55, h: 1, frame: 'b8b0a2' },
      gallery: { out: 0.8, style: 'corbel', color: '26282b' },
      lantern: {
        r: 1.6,
        h: 2.2,
        sill: 1.5,
        n: 10,
        color: 'c4643a',
        sillColor: 'c4643a',
        roof: 'c4643a',
        top: 'cone',
        rise: 1.5,
        ball: 0.4,
        vane: true
      }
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
