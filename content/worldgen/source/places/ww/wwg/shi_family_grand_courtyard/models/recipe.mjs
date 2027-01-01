// Shi Family Grand Courtyard: The Shi family compound in Yangliuqing, a merchant mansion of 1875: rows of grey brick ranges under grey tiled roofs around courtyards, red-brown lattice halls, a long central passage crossed by a sequence of gates, and a dark brick entrance with red doors and a tiled crest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shi_family_grand_courtyard',
  title: 'Shi Family Grand Courtyard',
  anchor: [117.00445131,39.13393259],
  heading: 0,
  description: 'The Shi family compound in Yangliuqing, a merchant mansion of 1875: rows of grey brick ranges under grey tiled roofs around courtyards, red-brown lattice halls, a long central passage crossed by a sequence of gates, and a dark brick entrance with red doors and a tiled crest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  eastern: 'cn',
  tone: { wall: '6b6a67', roof: '4e5052', trim: '393b3d', base: 'a39a8a', glass: '33302c', door: '8c2a1e' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-18.5,32,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.4, color: 'a39a8a' },
      roof: { type: 'gable', pitch: 30, over: 0.5, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [18.5,32,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.4, color: 'a39a8a' },
      roof: { type: 'gable', pitch: 30, over: 0.5, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-18.5,-31.75,27,6.5,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-18.5,-11,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-18.5,9,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-29.7,-21.25,4.600000000000001,11.700000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,-21.25,4.6,11.700000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-29.7,-1,4.600000000000001,11.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,-1,4.6,11.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-29.7,20.5,4.600000000000001,14.200000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,20.5,4.6,14.200000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [18.5,-31.75,27,6.5,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [18.5,-11,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [18.5,9,27,6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.35, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [7.3,-21.25,4.6,11.700000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [29.7,-21.25,4.600000000000001,11.700000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [7.3,-1,4.6,11.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [29.7,-1,4.600000000000001,11.2,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [7.3,20.5,4.6,14.200000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [29.7,20.5,4.600000000000001,14.200000000000001,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' } },
      base: { h: 0.25, color: 'a39a8a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.5, dir: 90, color: '4e5052', cap: '393b3d', verge: 'coped' }
    },
    {
      of: { rect: [-18.5,20.75,13,12.5,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.72, frame: '6e3426', glass: '3a2a22' },
      cornice: 'none',
      base: { h: 0.5, color: 'a39a8a' },
      roof: { type: 'irimoya', pitch: 30, over: 1.1, color: '4e5052', cap: '393b3d' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,32],
      w: 10,
      h: 5.9,
      thick: 3,
      color: '5c5c5a',
      arches: [{"w":3.2,"h":4.2,"head":"flat"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.7, over: 0.9, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    { t: 'box', at: [-1.75,0,33.58], size: [0.3,4.2,0.14], color: '9c2c20' },
    { t: 'box', at: [1.75,0,33.58], size: [0.3,4.2,0.14], color: '9c2c20' },
    { t: 'box', at: [0,4.25,33.56], size: [3.9,0.3,0.14], color: '8a8a86' },
    { t: 'box', at: [0,4.7,33.55], size: [4.6,0.25,0.12], color: '45464a' },
    { t: 'box', at: [0,5.55,33.62], size: [8.4,0.2,0.24], color: '45464a' },
    { t: 'box', at: [-4,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-3.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-3,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-2.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-2,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-1.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-1,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-0.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [0,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [0.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [1,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [1.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [2,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [2.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [3,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [3.5,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [4,5.75,33.68], size: [0.22,0.18,0.2], color: '393b3d', near: 2 },
    { t: 'box', at: [-1.15,0.1,33.3], size: [0.9,3.9,0.12], color: '7a241a', slot: 'trim' },
    { t: 'box', at: [1.15,0.1,33.3], size: [0.9,3.9,0.12], color: '7a241a', slot: 'trim' },
    { t: 'steps', at: [0,34.3], w: 4.2, n: 3, h: 0.6, out: 0.4 },
    { t: 'box', at: [-2.4,0,34.1], size: [0.65,0.5,1], color: 'a39a8a' },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-2.4,34.1],
      y: 0.5,
      h: 0.9,
      pedestal: [0,0],
      color: 'a39a8a',
      near: 1
    },
    { t: 'box', at: [2.4,0,34.1], size: [0.65,0.5,1], color: 'a39a8a' },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [2.4,34.1], y: 0.5, h: 0.9, pedestal: [0,0], color: 'a39a8a', near: 1 },
    {
      t: 'gate',
      at: [0,20],
      w: 7.6,
      h: 4.4,
      thick: 1.2,
      color: '6b6a67',
      arches: [{"w":3,"h":3.6,"head":"flat"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.3, over: 0.5, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    {
      t: 'gate',
      at: [0,5.4],
      w: 7.6,
      h: 4.4,
      thick: 1.2,
      color: '6b6a67',
      arches: [{"w":3,"h":3.6,"head":"flat"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.3, over: 0.5, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    {
      t: 'gate',
      at: [0,-8.6],
      w: 7.6,
      h: 4.4,
      thick: 1.2,
      color: '6b6a67',
      arches: [{"w":3,"h":3.6,"head":"flat"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.3, over: 0.5, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    {
      t: 'gate',
      at: [0,-22],
      w: 7.6,
      h: 4.4,
      thick: 1.2,
      color: '6b6a67',
      arches: [{"w":3,"h":3.6,"head":"flat"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.3, over: 0.5, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    {
      t: 'gate',
      at: [0,-32],
      w: 10,
      h: 5.2,
      thick: 2,
      color: '6b6a67',
      arches: [{"w":2.6,"h":3.4,"head":"round"}],
      cornice: 'none',
      roof: { type: 'gable', rise: 1.6, over: 0.7, dir: 0, color: '4e5052', cap: '393b3d' }
    },
    {
      t: 'wall',
      path: [[-4.9719999999999995,-34],[-4.9719999999999995,29]],
      h: 3.4,
      thick: 0.4,
      color: '6b6a67',
      crenel: false
    },
    {
      t: 'wall',
      path: [[4.9719999999999995,-34],[4.9719999999999995,29]],
      h: 3.4,
      thick: 0.4,
      color: '6b6a67',
      crenel: false
    },
    { t: 'box', at: [-4.2,0,-31], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-31], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-28.2], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-28.2], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-25.4], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-25.4], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-22.6], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-22.6], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-19.8], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-19.8], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-17], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-17], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-14.200000000000003], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-14.200000000000003], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-11.400000000000002], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-11.400000000000002], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-8.600000000000001], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-8.600000000000001], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-5.800000000000001], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-5.800000000000001], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-3], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-3], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,-0.20000000000000284], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,-0.20000000000000284], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,2.5999999999999943], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,2.5999999999999943], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,5.399999999999999], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,5.399999999999999], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,8.199999999999996], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,8.199999999999996], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,11], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,11], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,13.799999999999997], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,13.799999999999997], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,16.599999999999994], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,16.599999999999994], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,19.4], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,19.4], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,22.199999999999996], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,22.199999999999996], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,25], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,25], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [-4.2,0,27.799999999999997], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'box', at: [4.2,0,27.799999999999997], size: [0.22,3,0.22], color: '6e3426', near: 2 },
    { t: 'wall', path: [[-32.6,-35.5],[32.6,-35.5]], h: 4.4, thick: 0.6, color: '6b6a67', crenel: false },
    { t: 'wall', path: [[-32.6,-35.5],[-32.6,35.3]], h: 4.4, thick: 0.6, color: '6b6a67', crenel: false },
    { t: 'wall', path: [[32.6,-35.5],[32.6,35.3]], h: 4.4, thick: 0.6, color: '6b6a67', crenel: false }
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
