// Calcanhar Lighthouse: Calcanhar Lighthouse at Touros: a 62 m tower ringed in many black and white bands, with a black drum and gallery under a small lantern, and the row of low white station houses beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calcanhar_lighthouse',
  title: 'Calcanhar Lighthouse',
  anchor: [-35.48648333,-5.16112778],
  heading: 36,
  description: 'Calcanhar Lighthouse at Touros: a 62 m tower ringed in many black and white bands, with a black drum and gallery under a small lantern, and the row of low white station houses beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -111,
    z: -25.7,
    step: 6,
    nx: 21,
    h: [-1.2,-1.2,-1.3,-1.3,-1.1,-0.9,-0.8,-0.9,-1,-1,-0.9,-0.9,-1.2,-1.5,-1.7,-1.7,-1.4,-1,-0.5,0,0.7,-0.7,-0.8,-0.8,-0.9,-0.8,-0.7,-0.7,-0.7,-0.8,-0.8,-0.7,-0.8,-1,-1.3,-1.5,-1.8,-1.4,-0.9,-0.5,0,0.7,-0.2,-0.3,-0.4,-0.4,-0.5,-0.4,-0.4,-0.6,-0.8,-0.7,-0.6,-0.6,-0.8,-1.1,-1.3,-1.3,-1.3,-0.9,-0.4,0.1,0.6,0.1,0.2,0,-0.1,-0.1,-0.1,-0.1,-0.3,-0.4,-0.4,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,-0.9,-0.8,-0.3,0.1,0.6,0.3,0.3,0.2,0.1,0.1,0.2,0.2,0,-0.1,0,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.2,0.2,0.6,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.4,0.3,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.2,0.3,0.7,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.6,0.8,0.7,0.6,0.5,0.3,0.1,0.1,0.2,0.3,0.5]
  }
};

const design = {
  tone: { wall: 'f1f0ea', trim: 'e8e6df', roof: 'b0a59a', base: '303236', glass: '33404a', door: '2a2624' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'tile_ceramic', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-51.5,-10.1],[-51.2,-21.4],[-34.3,-20.8],[-34.6,-9.6]] },
      h: 3.4,
      floors: 1,
      color: 'eeede6',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: 'a8705a' }
    },
    {
      of: { ring: [[-84.2,-11.1],[-71.8,-10.8],[-72.1,-2.5],[-84.2,-2.6]] },
      h: 3.2,
      floors: 1,
      color: 'eeede6',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: 'a8705a' }
    },
    {
      of: { ring: [[-106.5,-11.4],[-93.7,-11.1],[-93.9,-4.7],[-106.6,-5]] },
      h: 3.2,
      floors: 1,
      color: 'eeede6',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: 'a8705a' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 53.8,
      r: 5,
      top: 2.75,
      curve: 0,
      color: 'f1f0ea',
      marks: [[0,0.8,"303236"],[4.2,11.2,"1f2124"],[16,21.5,"1f2124"],[26.8,32.4,"1f2124"],[36.8,41.9,"1f2124"],[45.6,50.4,"1f2124"],[52.6,53.8,"1f2124"]],
      door: { deg: 0, w: 1.2, h: 2.6 },
      windows: { n: 5, deg: 0, from: 13, to: 48, w: 0.35, h: 0.5, frame: false },
      gallery: { out: 0.95, style: 'corbel', color: '1f2124', deck: '1f2124' },
      watch: { r: 2.3, h: 3.6, out: 0.55, color: '1f2124' },
      lantern: {
        r: 1.6,
        h: 2.2,
        sill: 0.5,
        n: 10,
        color: 'd8d8d2',
        sillColor: '1f2124',
        roof: 'c9cac6',
        top: 'cone',
        rise: 1.1,
        ball: 0.5,
        vane: true
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: '1f2124',
      layers: [[21.3,4.25],[21.32,4.45],[21.650000000000002,4.45],[21.67,4.25]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: '1f2124',
      layers: [[41.7,3.3499999999999996],[41.720000000000006,3.55],[42.050000000000004,3.55],[42.07000000000001,3.3499999999999996]]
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
