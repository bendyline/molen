// Fort van den Bosch: Dutch colonial fort of the 1840s near Ngawi in East Java. Four long white two-storey ranges with brown louvred shutters under round-arched recesses enclose a rectangular yard with three more buildings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_van_den_bosch',
  title: 'Fort van den Bosch',
  anchor: [111.4547178,-7.3901898],
  heading: 63,
  description: 'Dutch colonial fort of the 1840s near Ngawi in East Java. Four long white two-storey ranges with brown louvred shutters under round-arched recesses enclose a rectangular yard with three more buildings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[58.72,31.43],[58.52,23.35],[54.57,20.02],[-51.92,22.24],[-55.12,25.93],[-55.19,33.88]] },
    { ring: [[57.03,-25.26],[56.7,-33.74],[-56.94,-31.16],[-57.01,-22.55],[-53.71,-19.87],[52.91,-22.38]] },
    { ring: [[55.53,-18.38],[56.59,16.05],[60.27,19.26],[72.32,19.08],[71.44,-22.24],[59.26,-21.8]] },
    { ring: [[-55.73,17.98],[-56.52,-16.98],[-60.07,-20.45],[-72.52,-20.15],[-71.91,21.04],[-59.05,20.61]] },
    { ring: [[26.94,13.58],[26.23,-14.37],[12.32,-13.81],[12.9,13.73]] },
    { ring: [[-33.77,-13.37],[-49.93,-12.96],[-48.95,15.12],[-33.19,14.84]] },
    { ring: [[-14.2,-9.38],[-28.63,-9.09],[-28,11.18],[-13.95,11.02]] },
    { ring: [[10.36,68.94],[10.16,60.86],[-7.32,61.25],[-7.11,69.34]] }
  ],
  parts: [],
  ground: {
    x: -77.4,
    z: -38.5,
    step: 7,
    nx: 24,
    h: [-1.4,-1,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-0.8,-0.8,-0.6,-0.4,-0.1,0.1,0.1,-0.1,-0.2,-0.6,-1.1,-1.5,-1.8,-1.9,-2,-1.4,-1.2,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.2,0.1,0.4,0.4,0.2,0,-0.4,-0.9,-1.4,-1.9,-2.2,-2.3,-1.6,-1.4,-1.2,-1,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.4,-0.1,0.2,0.5,0.6,0.6,0.2,-0.3,-0.7,-1.3,-1.7,-2.2,-2.5,-1.6,-1.7,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.6,-0.6,-0.5,-0.2,0.1,0.4,0.7,0.9,0.9,0.5,0.1,-0.5,-1.1,-1.6,-2.1,-2.3,-1.6,-1.7,-1.8,-1.7,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.4,0,0.3,0.6,0.9,1.3,1.3,1,0.6,0,-0.7,-1.4,-1.9,-2.3,-1.7,-1.9,-2,-2,-1.9,-1.7,-1.5,-1.4,-1.2,-0.9,-0.4,0.1,0.4,0.8,1.1,1.4,1.5,1.4,1.1,0.4,-0.3,-0.9,-1.6,-2.2,-1.7,-2.2,-2.4,-2.3,-2.2,-2,-1.8,-1.7,-1.5,-1.1,-0.6,-0.1,0.4,0.9,1.3,1.6,1.7,1.8,1.4,0.9,0.2,-0.4,-1.1,-1.7,-1.5,-2,-2.4,-2.5,-2.5,-2.2,-1.9,-1.7,-1.5,-1.2,-0.7,-0.2,0.5,1,1.5,1.8,2.1,2.1,1.8,1.3,0.7,0.1,-0.6,-1.2,-1.4,-1.9,-2.1,-2.2,-2.4,-2.3,-2,-1.7,-1.4,-1,-0.7,-0.1,0.6,1.2,1.7,2,2.4,2.5,2.3,1.9,1.3,0.6,-0.1,-0.7,-1.2,-1.6,-1.8,-1.9,-2,-2,-1.8,-1.5,-1.2,-0.8,-0.5,0.1,0.7,1.4,1.8,2.2,2.5,2.5,2.5,2.4,1.8,1.1,0.4,-0.4,-1,-1.2,-1.4,-1.6,-1.7,-1.8,-1.7,-1.4,-1,-0.7,-0.3,0.1,0.7,1.3,1.8,2.3,2.5,2.5,2.5,2.2,1.9,1.5,0.7,-0.1,-0.7,-0.9,-1.1,-1.2,-1.4,-1.6,-1.5,-1.2,-0.8,-0.5,-0.2,0.1,0.6,1.1,1.6,2.1,2.3,2.5,2.4,2.1,1.7,1.3,0.7,0,-0.6,-0.6,-0.7,-0.9,-1.1,-1.3,-1.2,-1,-0.7,-0.3,0,0.3,0.6,0.9,1.5,1.7,1.9,2.1,2,1.9,1.5,1.1,0.6,0,-0.6,-0.6,-0.6,-0.6,-0.7,-0.9,-0.9,-0.7,-0.5,-0.2,0.1,0.4,0.6,0.9,1.2,1.4,1.6,1.7,1.5,1.3,1.2,1,0.6,0,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.3,0,0.3,0.3,0.4,0.6,0.9,1,1.2,1.2,1,0.8,0.7,0.5,0.3,-0.1,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.2,0.1,0.3,0.3,0.3,0.3,0.5,0.7,0.8,0.6,0.5,0.3,0.2,0,-0.2,-0.6,-0.6,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.4,-0.1,0.3,0.3,0.3,0.3,0.3,0.2,0.3,0.3,0.1,0,-0.1,-0.2,-0.5,-0.7,-1,-0.7,-0.9,-1,-1,-0.8,-0.6,-0.6,-0.4,-0.2,0.1,0.2,0.3,0.3,0.1,0,0,-0.1,-0.3,-0.4,-0.4,-0.4,-0.6,-0.9,-1.3]
  }
};

const design = {
  bury: 1,
  tone: { wall: 'f0efeb', wall2: 'e6e4dd', roof: 'b06a4c', trim: 'e8e7e1', base: '3f3f3e', glass: '8f5236', door: '74432e' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:1',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:2',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:3',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:4',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:5',
      h: 8,
      floors: 2,
      face: {
        bay: 4,
        edge: 0.26,
        w: 1.5,
        h: 0.48,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        rows: { "1": { sillAt: 0.14 } },
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    { of: 'plan', grow: 0.13, h: 8, hidden: true },
    { of: 'plan:1', grow: 0.13, h: 8, hidden: true },
    { of: 'plan:2', grow: 0.13, h: 8, hidden: true },
    { of: 'plan:3', grow: 0.13, h: 8, hidden: true },
    { of: 'plan:4', grow: 0.13, h: 8, hidden: true },
    { of: 'plan:5', grow: 0.13, h: 8, hidden: true },
    {
      of: 'plan:6',
      h: 5,
      floors: 1,
      face: {
        bay: 4,
        w: 1.35,
        h: 0.46,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.7 }
    },
    {
      of: 'plan:7',
      h: 4.6,
      floors: 1,
      face: {
        bay: 4,
        w: 1.2,
        h: 0.46,
        lights: [2,1],
        surround: 'none',
        glass: '8f5236',
        frame: '74432e',
        shutters: { color: '5e4230', kind: 'louvre' }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 6,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    {
      t: 'arcade',
      mass: 7,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    {
      t: 'arcade',
      mass: 8,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    {
      t: 'arcade',
      mass: 9,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    {
      t: 'arcade',
      mass: 10,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    {
      t: 'arcade',
      mass: 11,
      edges: 'all',
      depth: 0,
      thick: 0.13,
      y: 4.1,
      h: 3.55,
      bay: 4,
      w: 2.2,
      open: 3.1,
      roof: 0,
      color: 'f0efeb'
    },
    { t: 'door', mass: 0, edge: 5, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 0, edge: 5, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 },
    { t: 'door', mass: 0, edge: 2, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 0, edge: 2, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 },
    { t: 'door', mass: 1, edge: 1, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 1, edge: 1, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 },
    { t: 'door', mass: 1, edge: 4, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 1, edge: 4, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 },
    { t: 'door', mass: 2, edge: 4, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 2, edge: 4, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 },
    { t: 'door', mass: 2, edge: 0, w: 3.2, h: 3.7, head: 'round', surround: 'arch', lights: [2,1] },
    { t: 'gable', mass: 2, edge: 0, w: 8.4, h: 0.9, rise: 2.1, out: 0.35 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
