// Palazzo Contarini Dal Zaffo: Early Renaissance palace on the Grand Canal: pale stone front with a round-arched water door, two floors of grouped arched windows with balustraded balconies, round porphyry discs and a tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palazzo_contarini_dal_zaffo',
  title: 'Palazzo Contarini Dal Zaffo',
  anchor: [12.329198,45.4310433],
  heading: 30,
  description: 'Early Renaissance palace on the Grand Canal: pale stone front with a round-arched water door, two floors of grouped arched windows with balustraded balconies, round porphyry discs and a tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.01,-1.15],[-16.93,-1.16],[-16.83,1.93],[-14.86,2],[-14.91,19.94],[-6.74,19.82],[-7,-1.57],[1.92,-1.64],[3.44,17.33],[5.34,30.27],[16.86,28.45],[13.72,5.83],[9.8,6.15],[8.72,-2.41],[10.88,-2.46],[10.13,-7.11],[12.18,-7.32],[11.43,-13.66],[8.91,-13.41],[8.32,-18.63],[10.83,-18.88],[9.3,-30.33],[-14.13,-28.18]]
    }
  ],
  parts: []
};

const design = {
  front: 21,
  tone: { wall: 'd8d0c0', trim: 'e4ded2', roof: 'a8634a', base: '9d968a', glass: '2f3437', door: '2b2622' },
  mat: { wall: 'stone_marble', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 17.4,
      floors: [5.6,6,5.8],
      color: 'cfc3b0',
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.6, trim: 'e4ded2' },
      faces: { "21": 'blank' },
      base: { h: 1, out: 0.12 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 21, over: 0.6 }
    }
  ],
  parts: [
    { t: 'relief', edge: 21, x: 11.75, w: 23.3, y: 1, h: 16, d: 0.06, slot: 'wall', color: 'e2dccf' },
    { t: 'door', edge: 21, x: 11.75, w: 3, h: 4.6, head: 'round', surround: 'arch', color: '2b2622' },
    {
      t: 'window',
      edge: 21,
      x: 2,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 5,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 8,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 15.5,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 18.5,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 21.5,
      y: 1.6,
      w: 1.15,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 1.9,
      y: 6.3,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 4.9,
      y: 6.3,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 18.6,
      y: 6.3,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 21.6,
      y: 6.3,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 9.2,
      y: 6.3,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 10.9,
      y: 6.3,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 12.6,
      y: 6.3,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 14.3,
      y: 6.3,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 1.9,
      y: 12.2,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 4.9,
      y: 12.2,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 18.6,
      y: 12.2,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 21.6,
      y: 12.2,
      w: 1.35,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 9.2,
      y: 12.2,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 10.9,
      y: 12.2,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 12.6,
      y: 12.2,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    {
      t: 'window',
      edge: 21,
      x: 14.3,
      y: 12.2,
      w: 1.4,
      h: 4.2,
      head: 'round',
      surround: 'arch',
      lights: [1,3],
      trim: 'e4ded2'
    },
    { t: 'rose', edge: 21, x: 6.6, y: 9, r: 0.6, petals: 8, glass: '7c3f46', trim: 'e4ded2' },
    { t: 'rose', edge: 21, x: 6.6, y: 14.6, r: 0.5, petals: 8, glass: '48604f', trim: 'e4ded2' },
    { t: 'rose', edge: 21, x: 16.9, y: 9, r: 0.6, petals: 8, glass: '7c3f46', trim: 'e4ded2' },
    { t: 'rose', edge: 21, x: 16.9, y: 14.6, r: 0.5, petals: 8, glass: '48604f', trim: 'e4ded2' },
    { t: 'balcony', edge: 21, x: 11.75, w: 7.4, depth: 1, y: 5.7, rail: 'stone', color: 'e4ded2' },
    { t: 'balcony', edge: 21, x: 11.75, w: 7.4, depth: 1, y: 11.6, rail: 'stone', color: 'e4ded2' },
    { t: 'relief', edge: 21, x: 0.35, w: 0.45, y: 1, h: 15.8, d: 0.24, color: 'e4ded2' },
    { t: 'relief', edge: 21, x: 7.45, w: 0.45, y: 1, h: 15.8, d: 0.24, color: 'e4ded2' },
    { t: 'relief', edge: 21, x: 16.05, w: 0.45, y: 1, h: 15.8, d: 0.24, color: 'e4ded2' },
    { t: 'relief', edge: 21, x: 23.15, w: 0.45, y: 1, h: 15.8, d: 0.24, color: 'e4ded2' },
    { t: 'chimneys', at: [[-9,-22,23,0.9,0.9],[6,-20,22.5,0.9,0.9],[-10,8,22,0.9,0.9]], color: 'a8634a' }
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
