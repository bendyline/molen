// Hirano Shrine: Hirano Shrine in Kyoto: paired main sanctuaries under curved cypress-bark roofs behind a long roofed corridor, a small open worship hall, a gate, and a great vermilion torii with a black top beam on the approach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hirano_shrine',
  title: 'Hirano Shrine',
  anchor: [135.73203221,35.03260331],
  heading: 0,
  description: 'Hirano Shrine in Kyoto: paired main sanctuaries under curved cypress-bark roofs behind a long roofed corridor, a small open worship hall, a gate, and a great vermilion torii with a black top beam on the approach.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.9,
    z: -16.6,
    step: 6,
    nx: 18,
    h: [-1.3,-0.8,-0.8,-1,-1.2,-1.4,-1.5,-1.7,-1.8,-2,-1.8,-1.6,-1.3,-0.7,-0.2,0,0,0,-1.1,-0.4,-0.3,-0.4,-0.5,-0.8,-1.1,-1.4,-1.7,-2,-1.9,-1.8,-1.6,-0.9,-0.2,0,0,0,-0.9,-0.2,0,0,0,-0.5,-0.9,-1.3,-1.7,-2.1,-2.2,-2.2,-1.9,-1.2,-0.4,-0.1,-0.1,0,-0.7,-0.2,0,0,0,-0.5,-0.9,-1.4,-1.9,-2.5,-2.6,-2.6,-2.4,-1.6,-0.8,-0.4,-0.2,0,-0.6,-0.1,0,0,0,-0.5,-0.9,-1.4,-2.2,-2.9,-3,-3,-2.8,-2,-1.2,-0.7,-0.4,0,-0.8,-0.4,-0.4,-0.5,-0.7,-1.1,-1.5,-2,-2.6,-3.3,-3.3,-3.3,-3.2,-2.5,-1.9,-1.4,-1,-0.6,-1.2,-0.9,-0.9,-1.2,-1.4,-1.8,-2.2,-2.7,-3.2,-3.6,-3.7,-3.7,-3.6,-3.1,-2.6,-2.2,-1.8,-1.4,-1.6,-1.3,-1.5,-1.8,-2.1,-2.5,-2.9,-3.3,-3.6,-3.9,-4,-4,-3.9,-3.6,-3.2,-2.9,-2.4,-2.1,-2,-2,-2.1,-2.3,-2.5,-2.9,-3.3,-3.6,-3.8,-3.9,-4,-4,-3.9,-3.7,-3.5,-3.2,-2.8,-2.5]
  }
};

const design = {
  front: 9,
  tone: { wall: 'e9e4d8', trim: '5a3f31', roof: '5f5344', base: '8d877c', glass: '3b332d', door: '5a3f31' },
  mat: { wall: 'plaster_lime', trim: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-4.9,-6,7.4,9.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'eaves',
      corniceColor: '5a3f31',
      roof: { type: 'flared', pitch: 36, over: 1.3, lift: 0.4, dir: 90 }
    },
    {
      of: { rect: [-4.9,5.2,7.4,9.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'eaves',
      corniceColor: '5a3f31',
      roof: { type: 'flared', pitch: 36, over: 1.3, lift: 0.4, dir: 90 }
    },
    {
      of: { rect: [2,-0.8,6.6,4.6,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [6.65,0.2,4.1,24.8,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.9, dir: 90 }
    },
    {
      of: { rect: [27,0.1,9,8.4,0] },
      y: 4.05,
      h: 0.35,
      floors: 1,
      face: 'blank',
      color: '5a3f31',
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 34, over: 1.2, gablet: 0.4 }
    },
    {
      of: { rect: [53.2,-1.6,4.6,14,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.9, dir: 90 }
    },
    {
      of: { rect: [43,19.9,17.5,9,0] },
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, frame: '5a3f31', trim: '5a3f31' },
      pilasters: { bay: 2.2, w: 0.22, d: 0.14, color: '5a3f31' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.9, dir: 0 }
    }
  ],
  parts: [
    { t: 'box', at: [27,0,0.1], size: [10,0.7,9.4], color: '9a9287', deg: 0 },
    { t: 'box', at: [27,0.7,0.1], size: [9.4,0.25,8.8], color: '7a5c42', deg: 0 },
    { t: 'box', at: [22.8,0.95,-3.8], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [22.8,0.95,4], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [25.6,0.95,-3.8], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [25.6,0.95,4], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [28.4,0.95,-3.8], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [28.4,0.95,4], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [31.2,0.95,-3.8], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [31.2,0.95,4], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [22.8,0.95,-1.2], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [31.2,0.95,-1.2], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [22.8,0.95,1.4000000000000001], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [31.2,0.95,1.4000000000000001], size: [0.28,3.1,0.28], color: '5a3f31', deg: 0 },
    { t: 'box', at: [-4.9,6.82,-9], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,-7], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,-5], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,-3], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,2.2], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,4.2], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,6.2], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    { t: 'box', at: [-4.9,6.82,8.2], size: [1.5,0.36,0.36], color: '3b302a', deg: 0 },
    {
      t: 'rods',
      color: '3b302a',
      lines: [[[-6,6.5,-10.6],[-3.6,8.2,-10.6],0.11],[[-3.8,6.5,-10.6],[-6.2,8.2,-10.6],0.11]]
    },
    { t: 'rods', color: '3b302a', lines: [[[-6,6.5,-1.4],[-3.6,8.2,-1.4],0.11],[[-3.8,6.5,-1.4],[-6.2,8.2,-1.4],0.11]] },
    { t: 'rods', color: '3b302a', lines: [[[-6,6.5,0.6],[-3.6,8.2,0.6],0.11],[[-3.8,6.5,0.6],[-6.2,8.2,0.6],0.11]] },
    { t: 'rods', color: '3b302a', lines: [[[-6,6.5,9.8],[-3.6,8.2,9.8],0.11],[[-3.8,6.5,9.8],[-6.2,8.2,9.8],0.11]] },
    { t: 'torii', at: [80,2.6], deg: 90, w: 7.4, h: 8.4, r: 0.36, color: 'd0492c', top: '1f1b1a', style: 'myojin' },
    { t: 'box', at: [59,0,-6.5], size: [0.24,2,0.24], color: 'c04a32', deg: 0 },
    { t: 'box', at: [59,2,-6.5], size: [0.7,0.7,0.7], color: 'c04a32', deg: 0 },
    { t: 'box', at: [59,2.7,-6.5], size: [1,0.22,1], color: '2b2522', deg: 0 },
    { t: 'box', at: [59,0,4.6], size: [0.24,2,0.24], color: 'c04a32', deg: 0 },
    { t: 'box', at: [59,2,4.6], size: [0.7,0.7,0.7], color: 'c04a32', deg: 0 },
    { t: 'box', at: [59,2.7,4.6], size: [1,0.22,1], color: '2b2522', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
