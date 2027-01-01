// Llanerchaeron: Llanerchaeron, John Nash's villa of the 1790s near Aberaeron: a square ochre house under shallow slate hipped roofs with deep eaves, arched ground floor windows and a small columned porch with a balustrade, with lower service courtyards behind and beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'llanerchaeron',
  title: 'Llanerchaeron',
  anchor: [-4.22772063,52.21893322],
  heading: -46.548,
  description: 'Llanerchaeron, John Nash\'s villa of the 1790s near Aberaeron: a square ochre house under shallow slate hipped roofs with deep eaves, arched ground floor windows and a small columned porch with a balustrade, with lower service courtyards behind and beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'cfb784', wall2: 'bdb4a0', trim: 'ddd6c2', roof: '5a5e66', base: '8a8272', glass: '37414a', door: '5a4632' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-17.7,1.5999999999999996,17,19.2,0] },
      h: 7.8,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'ddd6c2',
      base: { h: 0.35, color: '8a8272' },
      roof: { type: 'hip', pitch: 25, over: 0.85, color: '5a5e66', cap: '474b52' }
    },
    {
      of: { rect: [-23.35,10.55,5.900000000000002,3.0999999999999996,0] },
      h: 7.8,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'ddd6c2',
      roof: { type: 'hip', pitch: 25, over: 0.85, color: '5a5e66', cap: '474b52' },
      y: 0.02
    },
    {
      of: { rect: [-12.350000000000001,10.575,5.9,3.1500000000000004,0] },
      h: 7.8,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'ddd6c2',
      roof: { type: 'hip', pitch: 25, over: 0.85, color: '5a5e66', cap: '474b52' },
      y: 0.04
    },
    {
      of: { rect: [-1.8999999999999995,1.5499999999999998,14.6,13.1,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.1, frame: 'ece8de' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.5, color: '5a5e66', cap: '474b52' }
    },
    {
      of: { rect: [16.2,9.45,21.6,7.9,0] },
      h: 4.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1, frame: 'ece8de' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.4, color: '5a5e66', cap: '474b52' }
    },
    {
      of: { rect: [23.65,-3.75,7.099999999999998,18.5,0] },
      h: 4.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 1, frame: 'ece8de' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.4, color: '5a5e66', cap: '474b52' },
      y: 0.02
    },
    {
      of: { rect: [12.75,-10,14.700000000000001,6.199999999999999,0] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4, w: 1.2, frame: 'ece8de' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.4, color: '5a5e66', cap: '474b52' },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 0.65,
      w: 2.4,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 4.65,
      w: 1.25,
      h: 2.2,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 0.65,
      w: 2.4,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 4.65,
      w: 1.25,
      h: 2.2,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    { t: 'window', mass: 0, edge: 0, x: 8.35, y: 4.65, w: 1.25, h: 2.2, lights: [3,4], frame: 'ece8de', head: 'flat' },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      x: 8.35,
      w: 1.7,
      h: 2.9,
      steps: 0,
      color: '5a4632',
      head: 'round',
      surround: 'ddd6c2',
      lights: [2,3]
    },
    { t: 'box', at: [-17.85,0,12.3], size: [5,0.35,2.4], color: '8a8272' },
    { t: 'turned', at: [-20,13.05], color: 'ddd6c2', layers: [[0.35,0.24],[0.55,0.19],[3.5,0.15],[3.65,0.24]] },
    {
      t: 'turned',
      at: [-19.400000000000002,13.05],
      color: 'ddd6c2',
      layers: [[0.35,0.24],[0.55,0.19],[3.5,0.15],[3.65,0.24]]
    },
    { t: 'turned', at: [-16.3,13.05], color: 'ddd6c2', layers: [[0.35,0.24],[0.55,0.19],[3.5,0.15],[3.65,0.24]] },
    {
      t: 'turned',
      at: [-15.700000000000001,13.05],
      color: 'ddd6c2',
      layers: [[0.35,0.24],[0.55,0.19],[3.5,0.15],[3.65,0.24]]
    },
    { t: 'box', at: [-17.85,3.65,12.200000000000001], size: [5.1,0.55,2.5], color: 'ddd6c2' },
    {
      t: 'rods',
      lines: [
        [[-20.25,4.95,13.3],[-15.450000000000001,4.95,13.3],0.07],
        [[-20.25,4.2,13.3],[-20.25,4.95,13.3],0.07],
        [[-19.95,4.2,13.3],[-19.95,4.95,13.3],0.07],
        [[-19.65,4.2,13.3],[-19.65,4.95,13.3],0.07],
        [[-19.35,4.2,13.3],[-19.35,4.95,13.3],0.07],
        [[-19.05,4.2,13.3],[-19.05,4.95,13.3],0.07],
        [[-18.75,4.2,13.3],[-18.75,4.95,13.3],0.07],
        [[-18.45,4.2,13.3],[-18.45,4.95,13.3],0.07],
        [[-18.15,4.2,13.3],[-18.15,4.95,13.3],0.07],
        [[-17.85,4.2,13.3],[-17.85,4.95,13.3],0.07],
        [[-17.55,4.2,13.3],[-17.55,4.95,13.3],0.07],
        [[-17.25,4.2,13.3],[-17.25,4.95,13.3],0.07],
        [[-16.95,4.2,13.3],[-16.95,4.95,13.3],0.07],
        [[-16.65,4.2,13.3],[-16.65,4.95,13.3],0.07],
        [[-16.35,4.2,13.3],[-16.35,4.95,13.3],0.07],
        [[-16.05,4.2,13.3],[-16.05,4.95,13.3],0.07],
        [[-15.75,4.2,13.3],[-15.75,4.95,13.3],0.07],
        [[-15.45,4.2,13.3],[-15.45,4.95,13.3],0.07]
      ],
      color: 'ddd6c2',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.2,
      y: 0.65,
      w: 1.9,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.2,
      y: 4.6,
      w: 1.25,
      h: 2.3,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.9,
      y: 0.65,
      w: 1.9,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.9,
      y: 4.6,
      w: 1.25,
      h: 2.3,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.6,
      y: 0.65,
      w: 1.9,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.6,
      y: 4.6,
      w: 1.25,
      h: 2.3,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.3,
      y: 0.65,
      w: 1.9,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.3,
      y: 4.6,
      w: 1.25,
      h: 2.3,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 17,
      y: 0.65,
      w: 1.9,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'ece8de',
      trim: 'ddd6c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 17,
      y: 4.6,
      w: 1.25,
      h: 2.3,
      lights: [3,4],
      frame: 'ece8de',
      surround: 'flat',
      trim: 'ddd6c2',
      head: 'flat'
    },
    { t: 'window', mass: 0, edge: 2, x: 3, y: 0.9, w: 1.3, h: 2.4, lights: [3,4], frame: 'ece8de', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 3, y: 4.6, w: 1.3, h: 2.2, lights: [3,4], frame: 'ece8de', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 8.5, y: 0.9, w: 1.3, h: 2.4, lights: [3,4], frame: 'ece8de', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 8.5, y: 4.6, w: 1.3, h: 2.2, lights: [3,4], frame: 'ece8de', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 14, y: 0.9, w: 1.3, h: 2.4, lights: [3,4], frame: 'ece8de', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 14, y: 4.6, w: 1.3, h: 2.2, lights: [3,4], frame: 'ece8de', head: 'flat' },
    {
      t: 'chimneys',
      color: 'cfb784',
      at: [[-13,0,11.6,1.8,0.9],[-22.5,0,11.6,1.8,0.9],[0,1,8.6,1.4,0.7],[23.5,-4,7.6,1,0.7]],
      pots: true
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
