// Shirayama Hime Shrine: Shirayama Hime Shrine at Hakusan: the timber worship hall with a curved porch gable, a small pointed gable above it and the tall main gable behind, stone lion-dogs in front, the sanctuary joined to it by a corridor, a long roofed gate across the forecourt, and the joined office and assembly wings on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shirayama_hime_shrine',
  title: 'Shirayama Hime Shrine',
  anchor: [136.6360161,36.4350138],
  heading: 4,
  description: 'Shirayama Hime Shrine at Hakusan: the timber worship hall with a curved porch gable, a small pointed gable above it and the tall main gable behind, stone lion-dogs in front, the sanctuary joined to it by a corridor, a long roofed gate across the forecourt, and the joined office and assembly wings on both sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.2,
    z: -38.4,
    step: 6,
    nx: 18,
    h: [-3.7,-2.5,-1.3,-0.8,-0.4,0,0.5,0.9,1.6,2.3,2.9,3,3.1,3,2.7,2.5,1.7,1,-3.1,-2,-0.9,-0.4,0,0.4,0.8,1.2,1.8,2.4,2.9,3.2,3.4,3.5,3.4,3.3,2.6,1.8,-2.5,-1.5,-0.6,-0.1,0.4,0.8,1.2,1.6,2,2.5,2.9,3.3,3.7,3.9,3.9,3.9,3.2,2.5,-2,-1.2,-0.4,0.1,0.5,0.9,1.2,1.4,1.8,2.1,2.5,2.9,3.3,3.6,3.7,3.9,3.4,2.8,-2,-1.2,-0.5,0.1,0.5,0.9,1,1.1,1.4,1.7,2.1,2.4,2.8,3.2,3.5,3.9,3.6,3.2,-2.1,-1.3,-0.5,0.1,0.5,0.9,0.9,0.8,1,1.3,1.7,2.2,2.6,3,3.4,3.8,3.7,3.5,-2.6,-1.9,-1.2,-0.6,-0.3,0.1,0.2,0.3,0.6,1.1,1.7,2.1,2.5,3,3.4,3.8,3.9,3.8,-3.5,-2.7,-2,-1.4,-1.1,-0.7,-0.5,-0.2,0.2,0.9,1.6,2.1,2.5,2.9,3.4,3.8,4,4,-4.4,-3.6,-2.9,-2.3,-2,-1.7,-1.3,-1,-0.5,0.5,1.4,2.1,2.5,2.9,3.3,3.7,4,4,-5.7,-4.8,-4.1,-3.5,-3.2,-2.9,-2.4,-1.9,-1.3,0,1.2,2,2.5,2.9,3.3,3.7,4,4,-7,-6.1,-5.3,-4.7,-4.4,-4.1,-3.6,-2.9,-2.1,-0.5,1,1.9,2.4,2.8,3.3,3.7,4,4,-8.2,-7.3,-6.5,-5.8,-5.3,-4.7,-4,-3.1,-2.2,-0.8,0.6,1.6,2.2,2.8,3.2,3.7,4,4,-9.4,-8.5,-7.8,-7,-6.2,-5.3,-4.3,-3.3,-2.2,-1,0.2,1.3,2,2.7,3.2,3.6,3.9,3.8,-10.6,-9.7,-8.9,-8.2,-7,-5.9,-4.7,-3.5,-2.3,-1.2,-0.1,0.8,1.6,2.3,2.7,2.9,3.1,3,-11.4,-10.4,-9.6,-8.7,-7.5,-6.4,-5.1,-3.8,-2.5,-1.4,-0.5,0.4,1.1,1.8,2.2,2.2,2.2,2.2,-12.3,-11.2,-10.2,-9.2,-8,-6.9,-5.6,-4.1,-2.6,-1.6,-0.9,-0.2,0.5,1.2,1.4,1.4,1.4,1.3,-13.3,-12.2,-11,-9.9,-8.8,-7.6,-6.4,-5.1,-3.7,-2.7,-1.9,-1,-0.5,0.1,0.4,0.5,0.6,0.4,-14.6,-13.4,-12.1,-10.8,-9.6,-8.5,-7.3,-6.1,-4.9,-3.8,-2.8,-1.8,-1.4,-1,-0.7,-0.4,-0.2,-0.5,-15.8,-14.7,-13.2,-11.7,-10.5,-9.4,-8.3,-7.2,-6.1,-5,-4.1,-3.1,-2.7,-2.3,-1.9,-1.6,-1.3,-1.5,-16.6,-15.3,-13.9,-12.5,-11.4,-10.5,-9.6,-8.5,-7.3,-6.4,-5.5,-4.7,-4.1,-3.6,-3.1,-2.8,-2.4,-2.5,-17.2,-15.8,-14.6,-13.3,-12.3,-11.6,-10.8,-9.7,-8.6,-7.7,-7,-6.3,-5.6,-4.9,-4.3,-4,-3.6,-3.6,-17.8,-16.3,-15.2,-14.1,-13.2,-12.5,-11.8,-10.8,-9.8,-8.9,-8.2,-7.5,-6.8,-6.1,-5.5,-5.2,-4.8,-4.8,-18.1,-16.8,-15.8,-14.9,-14,-13.3,-12.6,-11.8,-10.9,-10.1,-9.5,-8.8,-8.1,-7.4,-6.7,-6.4,-6.1,-5.9,-18.4,-17.2,-16.4,-15.6,-14.9,-14.1,-13.4,-12.6,-11.9,-11.2,-10.5,-9.8,-9.2,-8.5,-7.9,-7.6,-7.3,-7.1]
  }
};

const design = {
  front: 3,
  deg: 0,
  tone: {
    wall: '84654a',
    wall2: 'dcd6c8',
    trim: 'c5bfb2',
    roof: '6f6b66',
    base: 'b3ada0',
    glass: '3a322c',
    door: '4a382b',
    gold: 'c79a3c'
  },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', trim: 'stone_granite', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-1.9,15.2,8.6,15.6,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.7, out: 1.4 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      faces: {
        "3": { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c', n: 5 }
      },
      roof: {
        type: 'irimoya',
        over: 2,
        lift: 0.6,
        gablet: 0.55,
        color: '6f6b66',
        trim: '55514d',
        gableColor: '9a7248',
        rise: 4,
        dir: 90
      }
    },
    {
      of: { rect: [16,15.2,24.2,19.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.7, out: 0.4 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      roof: {
        type: 'irimoya',
        over: 1.8,
        lift: 0.5,
        gablet: 0.6,
        color: '6f6b66',
        trim: '55514d',
        gableColor: '9a7248',
        rise: 8.4,
        dir: 0,
        crest: '55514d'
      }
    },
    {
      of: { rect: [18.2,3.3,24,3.6,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      roof: {
        type: 'gable',
        over: 0.9,
        lift: 0,
        gablet: 0.55,
        color: '7f978b',
        trim: '6c8378',
        gableColor: '8a6a4c',
        rise: 1.6,
        dir: 0
      }
    },
    {
      of: { rect: [18.4,27.3,25,4.2,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      roof: {
        type: 'gable',
        over: 0.9,
        lift: 0,
        gablet: 0.55,
        color: '7f978b',
        trim: '6c8378',
        gableColor: '8a6a4c',
        rise: 1.7,
        dir: 0
      }
    },
    {
      of: { rect: [35.6,15.5,13.4,6.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.4, out: 0.3 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      roof: {
        type: 'gable',
        over: 1,
        lift: 0,
        gablet: 0.55,
        color: '6f6b66',
        trim: '55514d',
        gableColor: '9a7248',
        rise: 2.4,
        dir: 0
      }
    },
    {
      of: { rect: [49,15.6,10.4,11.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 1, out: 0.8 },
      cornice: 'none',
      corniceScale: 0.8,
      corniceColor: '6b4f39',
      roof: {
        type: 'gable',
        over: 1.8,
        lift: 0,
        gablet: 0.55,
        color: '6f6b66',
        trim: '55514d',
        gableColor: '9a7248',
        rise: 5,
        dir: 90
      }
    },
    {
      of: { rect: [-13.6,-9.4,15.6,17.4,0] },
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: {
        type: 'irimoya',
        rise: 5,
        over: 1.2,
        lift: 0.3,
        gablet: 0.55,
        color: '7f978b',
        trim: '6c8378',
        gableColor: '8a6a4c'
      }
    },
    {
      of: { rect: [9.4,-16.6,14,25.6,0] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 4.4, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [-1.8,-11,7.6,8,0] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 0, rise: 2, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [19.4,-25.6,5.2,2.8,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 0, rise: 1, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [29.5,-26.4,15,13.4,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 0, rise: 4.2, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [6.2,36.4,8.8,13,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 2.8, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [-1.4,32.7,6,5,0] },
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 0, rise: 1.8, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [11,50.4,33.4,12.6,0] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 0, rise: 3.8, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [-0.7,65,10.2,15.4,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 3, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [18.4,65,8.6,15.4,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 2.8, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [14.6,82,40.4,17.2,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.8, w: 2, h: 0.5, sillAt: 0.26, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: {
        type: 'irimoya',
        rise: 6,
        over: 1.4,
        lift: 0.3,
        gablet: 0.55,
        color: '7f978b',
        trim: '6c8378',
        gableColor: '8a6a4c'
      }
    },
    { of: { rect: [-7.6,15.2,3.2,15.6,0] }, h: 1, hidden: true },
    {
      of: { rect: [-29.9,5.2,4.6,7.2,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall',
      face: { style: 'shoji', bay: 2.4, w: 2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 1.7, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [-29.9,23.6,4.6,7.2,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall',
      face: { style: 'shoji', bay: 2.4, w: 2, h: 0.7, sillAt: 0.06, lights: [3,4], frame: '6b4f39', glass: '3a322c' },
      base: { h: 0.35 },
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: { type: 'gable', dir: 90, rise: 1.7, over: 0.9, color: '7f978b', trim: '6c8378', gableColor: '8a6a4c' }
    },
    {
      of: { rect: [-29.9,14.4,5.6,11,0] },
      y: 3.2,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '6b4f39',
      roof: {
        type: 'irimoya',
        dir: 90,
        rise: 2.8,
        over: 1.5,
        lift: 0.3,
        gablet: 0.5,
        color: '7f978b',
        trim: '6c8378',
        gableColor: '8a6a4c'
      }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '6f6b66',
      faces: [
        [[-9.5,4.79,10.7],[-9.5,4.79,11.45],[-5.2,4.79,11.45],[-5.2,4.79,10.7]],
        [[-9.5,4.79,11.45],[-9.5,5.09,12.2],[-5.2,5.09,12.2],[-5.2,4.79,11.45]],
        [[-9.5,5.09,12.2],[-9.5,5.55,12.95],[-5.2,5.55,12.95],[-5.2,5.09,12.2]],
        [[-9.5,5.55,12.95],[-9.5,6.03,13.7],[-5.2,6.03,13.7],[-5.2,5.55,12.95]],
        [[-9.5,6.03,13.7],[-9.5,6.37,14.45],[-5.2,6.37,14.45],[-5.2,6.03,13.7]],
        [[-9.5,6.37,14.45],[-9.5,6.5,15.2],[-5.2,6.5,15.2],[-5.2,6.37,14.45]],
        [[-9.5,6.5,15.2],[-9.5,6.37,15.95],[-5.2,6.37,15.95],[-5.2,6.5,15.2]],
        [[-9.5,6.37,15.95],[-9.5,6.03,16.7],[-5.2,6.03,16.7],[-5.2,6.37,15.95]],
        [[-9.5,6.03,16.7],[-9.5,5.55,17.45],[-5.2,5.55,17.45],[-5.2,6.03,16.7]],
        [[-9.5,5.55,17.45],[-9.5,5.09,18.2],[-5.2,5.09,18.2],[-5.2,5.55,17.45]],
        [[-9.5,5.09,18.2],[-9.5,4.79,18.95],[-5.2,4.79,18.95],[-5.2,5.09,18.2]],
        [[-9.5,4.79,18.95],[-9.5,4.79,19.7],[-5.2,4.79,19.7],[-5.2,4.79,18.95]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '5a4636',
      faces: [
        [[-9.46,4.34,10.7],[-9.46,4.34,11.45],[-9.46,4.79,11.45],[-9.46,4.79,10.7]],
        [[-9.46,4.34,11.45],[-9.46,4.64,12.2],[-9.46,5.09,12.2],[-9.46,4.79,11.45]],
        [[-9.46,4.64,12.2],[-9.46,5.1,12.95],[-9.46,5.55,12.95],[-9.46,5.09,12.2]],
        [[-9.46,5.1,12.95],[-9.46,5.58,13.7],[-9.46,6.03,13.7],[-9.46,5.55,12.95]],
        [[-9.46,5.58,13.7],[-9.46,5.92,14.45],[-9.46,6.37,14.45],[-9.46,6.03,13.7]],
        [[-9.46,5.92,14.45],[-9.46,6.05,15.2],[-9.46,6.5,15.2],[-9.46,6.37,14.45]],
        [[-9.46,6.05,15.2],[-9.46,5.92,15.95],[-9.46,6.37,15.95],[-9.46,6.5,15.2]],
        [[-9.46,5.92,15.95],[-9.46,5.58,16.7],[-9.46,6.03,16.7],[-9.46,6.37,15.95]],
        [[-9.46,5.58,16.7],[-9.46,5.1,17.45],[-9.46,5.55,17.45],[-9.46,6.03,16.7]],
        [[-9.46,5.1,17.45],[-9.46,4.64,18.2],[-9.46,5.09,18.2],[-9.46,5.55,17.45]],
        [[-9.46,4.64,18.2],[-9.46,4.34,18.95],[-9.46,4.79,18.95],[-9.46,5.09,18.2]],
        [[-9.46,4.34,18.95],[-9.46,4.34,19.7],[-9.46,4.79,19.7],[-9.46,4.79,18.95]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'wall',
      color: '9a7248',
      faces: [
        [[-8.9,4.5,12.2],[-8.9,4.5,12.95],[-8.9,5.45,12.95],[-8.9,4.99,12.2]],
        [[-8.9,4.5,12.95],[-8.9,4.5,13.7],[-8.9,5.93,13.7],[-8.9,5.45,12.95]],
        [[-8.9,4.5,13.7],[-8.9,4.5,14.45],[-8.9,6.27,14.45],[-8.9,5.93,13.7]],
        [[-8.9,4.5,14.45],[-8.9,4.5,15.2],[-8.9,6.4,15.2],[-8.9,6.27,14.45]],
        [[-8.9,4.5,15.2],[-8.9,4.5,15.95],[-8.9,6.27,15.95],[-8.9,6.4,15.2]],
        [[-8.9,4.5,15.95],[-8.9,4.5,16.7],[-8.9,5.93,16.7],[-8.9,6.27,15.95]],
        [[-8.9,4.5,16.7],[-8.9,4.5,17.45],[-8.9,5.45,17.45],[-8.9,5.93,16.7]],
        [[-8.9,4.5,17.45],[-8.9,4.5,18.2],[-8.9,4.99,18.2],[-8.9,5.45,17.45]]
      ]
    },
    { t: 'gable', mass: 0, edge: 3, w: 4.4, h: 0.5, rise: 2.3, out: -0.9, back: 3.6, color: '9a7248' },
    { t: 'boxes', color: '7a5a42', at: [[-9.2,0,11.2,0.42,4.9,0.42,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-9.2,0,13.7,0.42,4.9,0.42,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-9.2,0,16.7,0.42,4.9,0.42,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-9.2,0,19.2,0.42,4.9,0.42,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-9.2,3.7,15.2,0.4,0.5,8.6,0]] },
    { t: 'boxes', slot: 'trim', at: [[-9.6,0,15.2,5.4,0.32,18.6,0],[-9.2,0,15.2,4.4,0.62,16.4,0]] },
    {
      t: 'rods',
      near: 2,
      color: 'd2b05a',
      lines: [
        [[-9.5,4.1,11.4],[-9.5,3.6,13.1],0.07],
        [[-9.5,3.6,13],[-9.5,3.4,15.2],0.13],
        [[-9.5,3.4,15.2],[-9.5,3.6,17.4],0.13],
        [[-9.5,3.6,17.3],[-9.5,4.1,19],0.07]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'f4f3ee',
      at: [[-9.7,2.6,13.2,0.05,0.8,0.35,0],[-9.7,2.6,14.5,0.05,0.8,0.35,0],[-9.7,2.6,15.9,0.05,0.8,0.35,0],[-9.7,2.6,17.2,0.05,0.8,0.35,0]]
    },
    { t: 'door', mass: 0, edge: 3, y: 0.6, w: 4.6, h: 3, surround: 'none', color: '2f2620', lights: [4,1] },
    { t: 'boxes', slot: 'base', color: '9a9486', at: [[-14.2,0,9.6,1.6,1,1.9,0],[-14.2,1,9.6,1.2,0.35,1.5,0]] },
    { t: 'turned', at: [-14,9.6], n: 8, slot: 'base', color: '8d8a7e', layers: [[1.35,0.5],[2,0.55],[2.4,0.35]] },
    {
      t: 'turned',
      at: [-14.5,9.6],
      n: 8,
      slot: 'base',
      color: '8d8a7e',
      layers: [[2.1,0.2],[2.4,0.42],[2.8,0.42],[3.05,0.1]]
    },
    { t: 'boxes', slot: 'base', color: '9a9486', at: [[-14.2,0,20.8,1.6,1,1.9,0],[-14.2,1,20.8,1.2,0.35,1.5,0]] },
    { t: 'turned', at: [-14,20.8], n: 8, slot: 'base', color: '8d8a7e', layers: [[1.35,0.5],[2,0.55],[2.4,0.35]] },
    {
      t: 'turned',
      at: [-14.5,20.8],
      n: 8,
      slot: 'base',
      color: '8d8a7e',
      layers: [[2.1,0.2],[2.4,0.42],[2.8,0.42],[3.05,0.1]]
    },
    { t: 'boxes', color: '7a5a42', at: [[-32,0,9.6,0.36,3.3,0.36,0],[-27.8,0,9.6,0.36,3.3,0.36,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-32,0,12.6,0.36,3.3,0.36,0],[-27.8,0,12.6,0.36,3.3,0.36,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-32,0,16.2,0.36,3.3,0.36,0],[-27.8,0,16.2,0.36,3.3,0.36,0]] },
    { t: 'boxes', color: '7a5a42', at: [[-32,0,19.2,0.36,3.3,0.36,0],[-27.8,0,19.2,0.36,3.3,0.36,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'eeece4',
      at: [[-32.9,2.2,10,0.05,0.9,0.6,0],[-32.9,2.2,11.25,0.05,0.9,0.6,0],[-32.9,2.2,12.5,0.05,0.9,0.6,0],[-32.9,2.2,13.75,0.05,0.9,0.6,0],[-32.9,2.2,15,0.05,0.9,0.6,0],[-32.9,2.2,16.25,0.05,0.9,0.6,0],[-32.9,2.2,17.5,0.05,0.9,0.6,0],[-32.9,2.2,18.75,0.05,0.9,0.6,0]]
    }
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
