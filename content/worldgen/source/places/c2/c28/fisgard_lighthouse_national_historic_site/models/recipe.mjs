// Fisgard Lighthouse National Historic Site: Fisgard Lighthouse at Esquimalt Harbour: a slender white round tower with a red lantern and red dome joined to a two-storey red brick keeper’s house with white windows and a dark roof, on a rocky islet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fisgard_lighthouse_national_historic_site',
  title: 'Fisgard Lighthouse National Historic Site',
  anchor: [-123.447522,48.430382],
  heading: 0,
  description: 'Fisgard Lighthouse at Esquimalt Harbour: a slender white round tower with a red lantern and red dome joined to a two-storey red brick keeper’s house with white windows and a dark roof, on a rocky islet.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.2,
    z: -17,
    step: 6,
    nx: 7,
    h: [-1.3,-0.9,-0.1,0.5,1,0.7,-0.3,0.3,0.5,0.8,1,1.1,0.5,-0.7,1.6,1.6,1.5,1.2,0.9,0,-1.4,2.5,2.2,1.9,1.2,0.4,-0.8,-2.4,3.2,2.7,2,0.9,-0.3,-1.8,-3.3,3.6,2.9,1.8,0.3,-1.4,-2.9,-4.2,3.8,2.9,1.6,-0.3,-2.5,-4.2,-5.5]
  }
};

const design = {
  bury: 1.5,
  tone: { wall: '9a3b30', wall2: 'f1efe8', trim: 'f0eee8', roof: '66686c', base: '8a857a', glass: '34424c', door: '6a2a22' },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-7.7,-9.9],[-1.6,-12.5],[2.3,-2.9],[-3.8,-0.4]] },
      h: 6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3,
        w: 1.05,
        h: 0.54,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'flat',
        trim: 'f0eee8',
        frame: 'f0eee8',
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      corniceColor: 'f0eee8',
      roof: { type: 'gable', pitch: 27, dir: 68, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-19,9,4.6,3.8,-22] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [-20.8,-10.3,3,4,-22] },
      h: 2.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 68, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-2.2,-0.1],
      h: 11.4,
      r: 2.2,
      top: 1.55,
      curve: 0.25,
      color: 'f3f1ea',
      door: false,
      windows: { n: 3, deg: 270, from: 2.6, to: 9, w: 0.45, h: 0.8, frame: false },
      gallery: { out: 0.6, style: 'corbel', color: 'f3f1ea' },
      lantern: {
        r: 1.15,
        h: 1.5,
        sill: 0.55,
        n: 10,
        color: 'b5302a',
        roof: 'b5302a',
        sillColor: 'b5302a',
        top: 'dome',
        rise: 0.95,
        rod: 0.8,
        vane: true
      }
    },
    { t: 'chimneys', at: [[-4.3,-9.3,9.6,0.8,0.8,-22]], color: '9a3b30', potColor: '5a2a22' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 1, h: 2.2, y: 0.6 },
    {
      t: 'rods',
      slot: 'trim',
      color: 'f0eee8',
      near: 1,
      lines: [
        [[-4.6,1.1,1.6],[-9.2,1.1,-9.8],0.06],
        [[-4.6,-1,1.6],[-4.6,1.1,1.6],0.05],
        [[-5.06,-1,0.45999999999999996],[-5.06,1.1,0.45999999999999996],0.05],
        [[-5.52,-1,-0.6800000000000002],[-5.52,1.1,-0.6800000000000002],0.05],
        [[-5.9799999999999995,-1,-1.8200000000000003],[-5.9799999999999995,1.1,-1.8200000000000003],0.05],
        [[-6.4399999999999995,-1,-2.9600000000000004],[-6.4399999999999995,1.1,-2.9600000000000004],0.05],
        [[-6.8999999999999995,-1,-4.1],[-6.8999999999999995,1.1,-4.1],0.05],
        [[-7.359999999999999,-1,-5.24],[-7.359999999999999,1.1,-5.24],0.05],
        [[-7.819999999999999,-1,-6.379999999999999],[-7.819999999999999,1.1,-6.379999999999999],0.05],
        [[-8.28,-1,-7.520000000000001],[-8.28,1.1,-7.520000000000001],0.05],
        [[-8.739999999999998,-1,-8.660000000000002],[-8.739999999999998,1.1,-8.660000000000002],0.05],
        [[-9.2,-1,-9.8],[-9.2,1.1,-9.8],0.05]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
