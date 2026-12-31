// Novaesium: The Roman legionary fortress of Novaesium at Neuss, redrawn from the engraved excavation plan: a walled rectangle with rounded corners and four gates, the headquarters on the main street, and rows of long barracks on all sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'novaesium',
  title: 'Novaesium',
  anchor: [6.72194,51.1839],
  heading: 2,
  description: 'The Roman legionary fortress of Novaesium at Neuss, redrawn from the engraved excavation plan: a walled rectangle with rounded corners and four gates, the headquarters on the main street, and rows of long barracks on all sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -345.7,
    z: -268.9,
    step: 29,
    nx: 23,
    h: [1.6,1.6,1.3,1,1,0.8,0.6,0.5,0.4,0.4,0.8,0.9,0.4,-0.2,-0.9,-1.7,-2.6,-3.4,-4.1,-4.6,-4.8,-4.9,-5.7,1,0.9,0.7,0.5,0.4,0.3,0.1,-0.1,-0.3,-0.2,0,0.4,0.2,-0.1,-0.2,-0.4,-1,-1.6,-2,-2.4,-2.8,-3.1,-4.3,0.1,0.1,0.1,-0.1,-0.1,-0.1,-0.5,-0.8,-0.9,-0.9,-0.6,-0.2,-0.2,-0.2,-0.2,0,-0.1,-0.2,-0.3,-0.5,-1,-1.9,-3.4,-0.4,-0.4,-0.3,-0.2,-0.2,-0.3,-0.6,-1.1,-1.1,-1.1,-0.7,-0.3,-0.2,-0.2,0,0.1,0.1,0.1,0.1,0,-0.7,-1.7,-3,-0.8,-0.6,-0.3,-0.2,0,-0.1,-0.5,-0.8,-1,-0.9,-0.5,-0.2,0.1,0,0,-0.1,-0.1,-0.2,-0.3,-0.5,-1.1,-1.9,-2.9,-1,-0.6,-0.3,0,0.1,0.1,-0.2,-0.5,-0.6,-0.6,-0.3,0.1,0.3,0.2,0,-0.3,-0.4,-0.5,-0.6,-1,-1.4,-2,-2.6,-1.1,-0.8,-0.4,-0.1,0.1,0.1,0,-0.2,-0.4,-0.3,-0.1,0.3,0.3,0.1,-0.2,-0.6,-0.8,-0.8,-0.9,-1.1,-1.4,-1.7,-2,-1.3,-1,-0.7,-0.4,-0.2,-0.1,0,0,-0.1,0,0.1,0.3,0.3,0,-0.4,-0.8,-1,-1,-1,-1,-1.1,-1.1,-1.1,-1.4,-1.2,-1.1,-0.9,-0.6,-0.4,-0.1,0.1,0.2,0.2,0.3,0.3,0.2,-0.2,-0.6,-1.1,-1.3,-1.3,-1.1,-0.8,-0.8,-0.7,-0.5,-1.5,-1.4,-1.4,-1.2,-0.9,-0.6,-0.2,0.1,0.2,0.3,0.3,0.3,0.1,-0.3,-0.7,-1,-1.3,-1.2,-1,-0.5,-0.4,-0.2,0,-1.6,-1.6,-1.4,-1.2,-1,-0.6,-0.4,0,0.1,0.1,0.1,0.1,-0.1,-0.4,-0.7,-0.9,-1,-1,-0.7,-0.3,0,0,0.3,-1.6,-1.6,-1.4,-1,-0.8,-0.6,-0.4,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.7,-0.5,0,0.2,0.3,0.5,-1.6,-1.6,-1.4,-1,-0.7,-0.6,-0.5,-0.3,-0.3,-0.3,-0.5,-0.5,-0.6,-0.7,-0.6,-0.6,-0.6,-0.5,-0.4,0,0.2,0.3,0.5,-1.8,-1.8,-1.6,-1.1,-0.8,-0.6,-0.4,-0.3,-0.3,-0.5,-0.6,-0.8,-0.9,-0.9,-0.8,-0.6,-0.5,-0.5,-0.4,-0.2,0,0.1,0.1,-2,-2,-1.8,-1.4,-1,-0.6,-0.4,-0.1,-0.1,-0.3,-0.7,-1,-1.2,-1.2,-1,-0.8,-0.5,-0.5,-0.5,-0.3,-0.2,-0.2,-0.2,-2.3,-2.3,-2.1,-1.7,-1.2,-0.8,-0.4,-0.1,0,-0.4,-0.8,-1.2,-1.5,-1.5,-1.1,-0.8,-0.6,-0.5,-0.5,-0.3,-0.3,-0.3,-0.3,-2.5,-2.5,-2.2,-1.7,-1.3,-1,-0.6,-0.2,-0.1,-0.5,-1,-1.5,-1.7,-1.6,-1.3,-0.8,-0.6,-0.5,-0.4,-0.3,-0.1,-0.1,-0.2,-2.5,-2.5,-2.2,-1.9,-1.5,-1.2,-0.9,-0.4,-0.3,-0.8,-1.3,-1.8,-1.9,-1.7,-1.3,-0.8,-0.6,-0.5,-0.4,-0.1,0.1,0.1,0,-2.5,-2.5,-2.3,-1.9,-1.5,-1.4,-1.1,-0.7,-0.6,-0.9,-1.4,-1.9,-2,-1.7,-1.3,-0.8,-0.6,-0.5,-0.3,0,0.3,0.4,0.3,-2.3,-2.3,-2.1,-1.8,-1.6,-1.5,-1.3,-0.9,-0.6,-1,-1.4,-1.9,-2,-1.7,-1.4,-0.9,-0.6,-0.5,-0.3,0,0.4,0.4,0.4,-2.1,-2.1,-2,-1.7,-1.6,-1.6,-1.3,-0.9,-0.6,-0.8,-1.1,-1.6,-1.8,-1.7,-1.4,-0.9,-0.6,-0.5,-0.3,0,0.4,0.4,0.6,-1.7,-1.7,-1.7,-1.6,-1.6,-1.6,-1.3,-0.9,-0.6,-0.6,-0.9,-1.2,-1.6,-1.5,-1.3,-0.9,-0.6,-0.5,-0.4,0,0.4,0.6,0.7,-1.3,-1.3,-1.5,-1.5,-1.6,-1.6,-1.3,-0.9,-0.6,-0.5,-0.7,-1,-1.3,-1.3,-1.1,-0.9,-0.6,-0.5,-0.4,0,0.4,0.6,1,-0.8,-1,-1.1,-1.3,-1.5,-1.6,-1.3,-0.9,-0.6,-0.5,-0.6,-0.8,-1,-1,-0.9,-0.7,-0.5,-0.5,-0.4,0,0.5,0.7,1.1,-0.4,-0.5,-0.9,-1.3,-1.5,-1.6,-1.3,-0.9,-0.6,-0.5,-0.5,-0.6,-0.8,-0.8,-0.8,-0.6,-0.6,-0.6,-0.5,-0.2,0.3,0.7,1.1]
  }
};

const design = {
  bury: 4,
  tone: {
    wall: 'e2d8c2',
    wall2: 'b8ab93',
    trim: 'a8563f',
    roof: 'b0674c',
    roof2: '8a9360',
    base: '9c4f3c',
    glass: '4a4640',
    door: '5d4530'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_ashlar',
    trim: 'brick',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    base: 'plaster_lime'
  },
  masses: [
    {
      of: { rect: [-100.35,-195.79,12.16,76,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-78.49,-185.13,22.5,76,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-51.71,-172.07,23.71,76,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-30.67,-161.81,12.16,76,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-21.35,-133.07,24.93,32.53,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [9.51,-174.85,37.7,19.15,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [0.11,-155.58,37.7,18.24,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [21.15,-90.53,37.09,70.53,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [148.38,-58.41,8.21,47.12,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [169.83,-47.95,18.24,47.12,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [196.61,-34.89,19.46,47.12,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [219.43,-23.76,8.21,47.12,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-87.94,-123.1,98.19,33.44,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-24.82,-92.32,34.96,33.44,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [164.26,0.92,85.73,33.44,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-114.29,-92.66,77.52,36.48,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-7.18,-33.15,36.48,47.73,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [82.22,-39.6,85.12,32.53,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-183.51,-25.29,12.16,81.47,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-154.82,-11.3,41.34,81.47,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-116.4,16.74,27.97,44.69,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [26.6,96.97,10.64,50.16,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [83.92,125.77,20.37,48.64,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [111.65,139.3,19.46,48.64,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [134.2,150.29,8.82,48.64,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-179.3,35.44,76,10.64,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-189.5,56.34,76,21.89,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-202.63,83.26,76,19.76,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-226.08,131.35,76,38.61,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [89.71,168.68,74.48,11.25,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [79.52,189.58,74.48,18.24,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [65.84,215.89,76,19.76,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [37.79,245.67,54.72,9.73,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [20.35,276.23,50.16,29.49,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-270.16,197.11,19.76,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-241.47,211.1,19.76,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-153.22,254.15,38,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 16, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-120.84,269.94,9.73,76.91,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-98.3,280.93,20.37,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-68.11,295.66,24.93,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-37.78,310.45,21.28,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [-10.18,323.91,18.85,76.91,26] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: { rect: [37.64,347.23,9.73,76.91,26] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, out: 0.02, color: 'a8563f' },
      maxGable: 60,
      roof: { type: 'gable', pitch: 22, over: 0.4, maxGable: 60 }
    },
    {
      of: {
        ring: [[-77.31,72.5],[-60.37,80.77],[-32.92,24.48],[9.16,45],[-18.29,101.29],[-1.35,109.55],[34.36,36.33],[-41.59,-0.72]]
      },
      h: 6.5,
      floors: 1,
      face: { bay: 6, w: 1.1, h: 1.4, sillAt: 0.55, surround: 'none' },
      courtFace: { style: 'arched', bay: 4.5, w: 3, h: 4.4 },
      base: { h: 1, color: 'a8563f' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [-35.33,82.83,78.43,17.02,26] },
      h: 10.5,
      floors: 1,
      face: { bay: 7, w: 1.4, h: 2, sillAt: 0.7, surround: 'none', head: 'round' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.5, maxGable: 60 }
    },
    {
      of: {
        ring: [[-113.16,159.87],[-98.13,167.2],[-68.81,107.09],[-23.73,129.08],[-53.05,189.19],[-38.02,196.52],[-1.37,121.38],[-76.51,84.73]]
      },
      h: 5,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, color: 'a8563f' },
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: {
        ring: [[-179.28,127.62],[-167.26,133.49],[-134.47,66.27],[-113.71,76.4],[-146.49,143.61],[-134.47,149.48],[-95.82,70.24],[-140.63,48.38]]
      },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, color: 'a8563f' },
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: {
        ring: [[66.69,-104.85],[75.98,-100.32],[91.44,-132.01],[149.91,-103.49],[134.45,-71.8],[143.74,-67.27],[163.73,-108.25],[86.68,-145.83]]
      },
      h: 5.4,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, color: 'a8563f' },
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: {
        ring: [[-230.87,259.06],[-222.13,263.32],[-192.94,203.49],[-174.09,212.68],[-203.27,272.52],[-194.53,276.78],[-161.08,208.2],[-197.42,190.48]]
      },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 6.4, w: 0.9, h: 1, sillAt: 0.42, lights: [1,1], surround: 'none', edge: 2 },
      base: { h: 0.9, color: 'a8563f' },
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [83.38,-177.21,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [98.41,-169.88,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-163.89,322.84,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-150.78,329.24,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-187.62,-97.99,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-199.22,-74.22,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [200.92,91.51,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [189.32,115.28,7.2,7.2,26] },
      h: 11,
      floors: [5,3,3],
      slot: 'wall2',
      face: { bay: 3.2, w: 0.9, h: 1.6, head: 'round', surround: 'none', rows: { "0": null } },
      courses: [1],
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[86.74,-181.32],[-76.93,-261.14],[-99.53,-264.73],[-111.66,-253.73],[-188.02,-97.17]],
      closed: false,
      h: 5.6,
      slot: 'wall2',
      top: '8a9360',
      batter: 0.15,
      parapet: { t: 0.9, h: 1.4 },
      walk: 3,
      slope: 5
    },
    {
      t: 'rampart',
      path: [[-198.95,-74.76],[-339.58,210.1],[-341.56,229.42],[-328.5,244.25],[-164,325.84]],
      closed: false,
      h: 5.6,
      slot: 'wall2',
      top: '8a9360',
      batter: 0.15,
      parapet: { t: 0.9, h: 1.4 },
      walk: 3,
      slope: 5
    },
    {
      t: 'rampart',
      path: [[-153.07,331.17],[13.34,413.68],[33.77,416.88],[47.66,405.73],[189.59,114.74]],
      closed: false,
      h: 5.6,
      slot: 'wall2',
      top: '8a9360',
      batter: 0.15,
      parapet: { t: 0.9, h: 1.4 },
      walk: 3,
      slope: 5
    },
    {
      t: 'rampart',
      path: [[200.52,92.33],[276.88,-64.23],[278.08,-80.56],[264.61,-94.56],[99.58,-175.06]],
      closed: false,
      h: 5.6,
      slot: 'wall2',
      top: '8a9360',
      batter: 0.15,
      parapet: { t: 0.9, h: 1.4 },
      walk: 3,
      slope: 5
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
