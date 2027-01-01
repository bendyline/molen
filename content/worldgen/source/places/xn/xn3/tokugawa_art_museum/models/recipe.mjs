// Tokugawa Art Museum: The Tokugawa Art Museum in Nagoya, built in 1935 in the Imperial Crown style: white walls under green roofs, with a taller gabled entrance block that has four narrow upper windows over a dark porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tokugawa_art_museum',
  title: 'Tokugawa Art Museum',
  anchor: [136.93318931,35.18366057],
  heading: 88.409,
  description: 'The Tokugawa Art Museum in Nagoya, built in 1935 in the Imperial Crown style: white walls under green roofs, with a taller gabled entrance block that has four narrow upper windows over a dark porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3da', trim: '6c8f80', base: '8f8c84', roof: '5fa08a', glass: '2c3436', door: '26221e' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[41.9,-23],[27.7,-23],[27.7,-6],[41.9,-6]] },
      h: 11.6,
      floors: [5,6.6],
      y: 0.02,
      base: { h: 0.8, out: 0.15 },
      cornice: 'classical',
      corniceColor: '6c8f80',
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.5 },
      faces: { "0": 'blank' },
      roof: { type: 'gable', pitch: 26, dir: 90, over: 1.3, verge: 'board' }
    },
    {
      of: { ring: [[27.7,-10],[-0.6,-10],[-0.6,20.3],[27.7,20.3]] },
      h: 8.4,
      floors: 2,
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.6, sillAt: 0.25, frame: '3a3f3c' },
      roof: { type: 'hip', pitch: 25, over: 1 }
    },
    {
      of: { ring: [[41.8,-6],[27.7,-6],[27.7,20.3],[41.8,20.3]] },
      h: 8.4,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.6, sillAt: 0.25, frame: '3a3f3c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 1 }
    },
    {
      of: { ring: [[-0.6,-23.3],[-42.1,-23.3],[-42.1,23],[-0.6,23]] },
      h: 8,
      floors: 2,
      base: { h: 0.8, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.6, sillAt: 0.25, frame: '3a3f3c' },
      roof: { type: 'hip', pitch: 24, over: 1 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.7112676056338028,
      y: 6.2,
      w: 1.2,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      trim: 'b9b4a6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.5704225352112677,
      y: 6.2,
      w: 1.2,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      trim: 'b9b4a6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.4295774647887325,
      y: 6.2,
      w: 1.2,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      trim: 'b9b4a6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.2887323943661973,
      y: 6.2,
      w: 1.2,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      lights: [1,3],
      trim: 'b9b4a6'
    },
    { t: 'boxes', slot: 'trim', color: '232220', at: [[34.8,0.8,-23.06,10,3.6,0.1]] },
    { t: 'boxes', slot: 'trim', color: 'd8d4c8', at: [[34.8,4.4,-23.9,12,0.4,1.8]] },
    { t: 'column', at: [29.6,-24.4], y: 0.8, h: 3.6, r: 0.2, order: 'square', color: 'e6e3da' },
    { t: 'column', at: [33,-24.4], y: 0.8, h: 3.6, r: 0.2, order: 'square', color: 'e6e3da' },
    { t: 'column', at: [36.6,-24.4], y: 0.8, h: 3.6, r: 0.2, order: 'square', color: 'e6e3da' },
    { t: 'column', at: [40,-24.4], y: 0.8, h: 3.6, r: 0.2, order: 'square', color: 'e6e3da' },
    { t: 'turned', at: [34.8,-23.05], slot: 'trim', color: 'b8aa80', layers: [[10,0.05],[10.05,0.1]], near: 3 },
    { t: 'boxes', slot: 'trim', color: 'a89c70', at: [[34.8,9.8,-23.07,1,1,0.1]] },
    {
      t: 'boxes',
      slot: 'base',
      color: '9a968c',
      at: [[34.8,0,-25,10,0.8,0.4],[34.8,0,-25.4,10,0.64,0.4],[34.8,0,-25.8,10,0.48000000000000004,0.4],[34.8,0,-26.2,10,0.32000000000000006,0.4],[34.8,0,-26.6,10,0.16000000000000003,0.4]]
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
