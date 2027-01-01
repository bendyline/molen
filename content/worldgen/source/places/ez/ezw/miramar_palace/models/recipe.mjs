// Miramar Palace: Miramar Palace: an English-style summer palace of red brick over sandstone, with steep tile roofs, black-and-white timbered gables, a garden arcade, an octagonal tower with a timbered top and a carriage arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miramar_palace',
  title: 'Miramar Palace',
  anchor: [-1.9982893,43.3145926],
  heading: 30,
  description: 'Miramar Palace: an English-style summer palace of red brick over sandstone, with steep tile roofs, black-and-white timbered gables, a garden arcade, an octagonal tower with a timbered top and a carriage arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8513a', base: 'b3a283', trim: 'ddd2ba', roof: '7c4032', glass: '333a3c', door: '3a2a20' },
  mat: { wall: 'brick', base: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-26.8,-10.3,37.6,29.4,0] },
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.2, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'arched' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-26.8,-10.3,37.6,29.4,0] },
      y: 4.6,
      h: 5.800000000000001,
      floors: 2,
      face: { bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.6, gableColor: 'a8513a', maxGable: 22 }
    },
    {
      of: { rect: [3.5,-9.95,24,13.1,0] },
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.2, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'arched' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.5,-9.95,24,13.1,0] },
      y: 4.6,
      h: 5.800000000000001,
      floors: 2,
      face: { bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.6, gableColor: 'a8513a', maxGable: 22 }
    },
    {
      of: { rect: [25.8,2.25,21.6,30.5,0] },
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.2, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'arched' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [25.8,2.25,21.6,30.5,0] },
      y: 4.6,
      h: 5.4,
      floors: 2,
      face: { bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.6, gableColor: 'a8513a', maxGable: 22 }
    },
    {
      of: { rect: [42.2,-10,20.4,36,0] },
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.2, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'arched' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [42.2,-10,20.4,36,0] },
      y: 4.6,
      h: 5.800000000000001,
      floors: 2,
      face: { bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.6, gableColor: 'a8513a', maxGable: 22 }
    },
    {
      of: { rect: [50.55,17.9,21.9,20.6,0] },
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { bay: 3.2, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'arched' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [50.55,17.9,21.9,20.6,0] },
      y: 4.6,
      h: 5.4,
      floors: 2,
      face: { bay: 3.2, w: 1.3, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.6, gableColor: 'a8513a', maxGable: 22 }
    },
    {
      of: { rect: [42,-23.57,13,9,0] },
      y: 10.43,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.5, verge: 'board', gableColor: 'e6dfcc' }
    },
    {
      of: { rect: [-29,-20.57,11,9,0] },
      y: 10.629999999999999,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.5, verge: 'board', gableColor: 'e6dfcc' }
    },
    {
      of: { rect: [50.6,23.97,12,9,0] },
      y: 10.43,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.5, verge: 'board', gableColor: 'e6dfcc' }
    },
    {
      of: { circle: [-40,-24.6,4.6,8,22.5] },
      h: 23,
      floors: [4.6,3.7,3.7,3.7,3.7,3.6],
      face: { bay: 3, w: 1, h: 0.6, lights: [2,3], surround: 'flat', trim: 'ddd2ba', style: 'victorian' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [-40,-24.6,5,8,22.5] },
      y: 23,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      color: 'e6dfcc',
      face: { style: 'modern', bay: 1.3, w: 0.75, h: 0.66, frame: '3a2c26', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'flared', rise: 5.6, over: 0.9, lift: 0, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'rods',
      near: 1,
      color: '3a2c26',
      lines: [
        [[38.1,10.700000000000001,-28.08],[38.1,13.698559340744948,-28.08],0.09],
        [[40.05,10.700000000000001,-28.08],[40.05,16.022478846303656,-28.08],0.09],
        [[42,10.700000000000001,-28.08],[42,18.346398351862366,-28.08],0.09],
        [[43.95,10.700000000000001,-28.08],[43.95,16.022478846303656,-28.08],0.09],
        [[45.9,10.700000000000001,-28.08],[45.9,13.698559340744948,-28.08],0.09],
        [[36.019999999999996,10.85,-28.08],[47.980000000000004,10.85,-28.08],0.12],
        [[38.49,14.185879258338066,-28.08],[45.51,14.185879258338066,-28.08],0.11],
        [[38.1,10.8,-28.08],[42,14.185879258338066,-28.08],0.08],
        [[45.9,10.8,-28.08],[42,14.185879258338066,-28.08],0.08]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2c26',
      lines: [
        [[-32.3,10.9,-25.08],[-32.3,13.421857903707263,-25.08],0.09],
        [[-30.65,10.9,-25.08],[-30.65,15.388251331487709,-25.08],0.09],
        [[-29,10.9,-25.08],[-29,17.354644759268155,-25.08],0.09],
        [[-27.35,10.9,-25.08],[-27.35,15.388251331487709,-25.08],0.09],
        [[-25.7,10.9,-25.08],[-25.7,13.421857903707263,-25.08],0.09],
        [[-34.06,11.049999999999999,-25.08],[-23.939999999999998,11.049999999999999,-25.08],0.12],
        [[-31.97,13.84959014167067,-25.08],[-26.03,13.84959014167067,-25.08],0.11],
        [[-32.3,11,-25.08],[-29,13.84959014167067,-25.08],0.08],
        [[-25.7,11,-25.08],[-29,13.84959014167067,-25.08],0.08]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '3a2c26',
      lines: [
        [[47,10.700000000000001,28.479999999999997],[47,13.460208622226105,28.479999999999997],0.09],
        [[48.800000000000004,10.700000000000001,28.479999999999997],[48.800000000000004,15.605365088895683,28.479999999999997],0.09],
        [[50.6,10.700000000000001,28.479999999999997],[50.6,17.75052155556526,28.479999999999997],0.09],
        [[52.4,10.700000000000001,28.479999999999997],[52.4,15.605365088895683,28.479999999999997],0.09],
        [[54.2,10.700000000000001,28.479999999999997],[54.2,13.460208622226105,28.479999999999997],0.09],
        [[45.08,10.85,28.479999999999997],[56.120000000000005,10.85,28.479999999999997],0.12],
        [[47.36,13.917734700004369,28.479999999999997],[53.84,13.917734700004369,28.479999999999997],0.11],
        [[47,10.8,28.479999999999997],[50.6,13.917734700004369,28.479999999999997],0.08],
        [[54.2,10.8,28.479999999999997],[50.6,13.917734700004369,28.479999999999997],0.08]
      ]
    },
    { t: 'arcade', mass: 2, edge: 2, depth: 2.4, h: 4.4, bay: 3.6, roofColor: 'ddd2ba' },
    { t: 'dormers', mass: 1, edge: 2, bay: 6, w: 1.8, h: 1.9, roof: 'gable' },
    { t: 'dormers', mass: 3, edge: 2, bay: 6, w: 1.8, h: 1.9, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-36,-9,21,1.6,1.1],[-18,-10,22,1.6,1.1],[4,-10,19,1.6,1.1],[26,4,20,1.6,1.1],[42,-10,21,1.6,1.1],[50,18,19,1.6,1.1],[-44,-21,30,1.4,1.4]],
      color: 'b0583e'
    },
    {
      t: 'gate',
      at: [-53.5,-9.5],
      deg: 90,
      w: 12,
      h: 7.6,
      thick: 8,
      arches: [{"w":7.6,"h":5.6,"head":"pointed"}],
      crenel: true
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
