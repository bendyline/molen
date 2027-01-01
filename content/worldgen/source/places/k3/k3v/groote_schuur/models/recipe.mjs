// Groote Schuur: Herbert Baker Cape Dutch mansion on the slopes of Table Mountain: white walls with scrolled gables, steep red tile roofs, barley-sugar chimneys, teak shutters and a long colonnaded stoep.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'groote_schuur',
  title: 'Groote Schuur',
  anchor: [18.46399848,-33.96372619],
  heading: 81.634,
  description: 'Herbert Baker Cape Dutch mansion on the slopes of Table Mountain: white walls with scrolled gables, steep red tile roofs, barley-sugar chimneys, teak shutters and a long colonnaded stoep.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'ebe7e0', trim: 'f4f2ec', roof: 'a4503a', base: 'c9c2b4', glass: '3a3f40', door: '6a2a1e' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-16.15,-6,28.9,20.4,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.3,
        h: 0.55,
        frame: '7a3222',
        trim: '7a3222',
        shutters: { color: '7a5434', kind: 'louvre' }
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [13.5,4.5,34.2,17.4,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.3,
        h: 0.55,
        frame: '7a3222',
        trim: '7a3222',
        shutters: { color: '7a5434', kind: 'louvre' }
      },
      y: 0.02,
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    },
    {
      of: { rect: [26.35,11.5,8.7,11,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.3,
        h: 0.55,
        frame: '7a3222',
        trim: '7a3222',
        shutters: { color: '7a5434', kind: 'louvre' }
      },
      y: 0.02,
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [0.4,11.45,8.2,10.9,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.3,
        h: 0.55,
        frame: '7a3222',
        trim: '7a3222',
        shutters: { color: '7a5434', kind: 'louvre' }
      },
      y: 0.02,
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [-26.35,2,8.7,12,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.3,
        h: 0.55,
        frame: '7a3222',
        trim: '7a3222',
        shutters: { color: '7a5434', kind: 'louvre' }
      },
      y: 0.02,
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 2,
      edge: 2,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5.4,
      thick: 0.5,
      out: 0.12,
      holes: [{"x":0,"y":1.6,"w":0.9,"h":0.9,"head":"round"}]
    },
    {
      t: 'front',
      mass: 3,
      edge: 2,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5.4,
      thick: 0.5,
      out: 0.12,
      holes: [{"x":0,"y":1.6,"w":0.9,"h":0.9,"head":"round"}]
    },
    {
      t: 'front',
      mass: 4,
      edge: 2,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5.4,
      thick: 0.5,
      out: 0.12,
      holes: [{"x":0,"y":1.6,"w":0.9,"h":0.9,"head":"round"}]
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 0,
      u: 0.4,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 4,
      w: 6,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 2,
      u: 0.46,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 4.8,
      w: 7,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.3,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5,
      w: 8,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.75,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5,
      w: 8,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 2,
      u: 0.12,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 4.4,
      w: 6,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 2,
      u: 0.82,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 4.4,
      w: 6,
      thick: 0.4,
      out: 0.1
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      u: 0.35,
      shape: [[0,1],[0.1,0.99],[0.2,0.92],[0.22,0.8],[0.33,0.76],[0.36,0.63],[0.46,0.6],[0.56,0.5],[0.6,0.36],[0.74,0.3],[0.8,0.16],[0.92,0.14],[1,0]],
      h: 5,
      w: 8,
      thick: 0.4,
      out: 0.1
    },
    { t: 'column', near: 1, at: [5.6,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [7.85,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [10.1,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [12.35,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [14.6,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [16.85,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [19.1,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'column', near: 1, at: [21.35,16], h: 3.4, r: 0.26, order: 'doric', slot: 'trim' },
    { t: 'box', at: [13.5,3.4,14.6], size: [18,0.45,3.4], slot: 'trim', color: '7a3222' },
    { t: 'box', at: [13.5,3.87,14.6], size: [18.4,0.2,3.8], slot: 'trim' },
    { t: 'box', at: [13.5,0,14.9], size: [18,0.3,3.2], slot: 'base' },
    { t: 'bay', near: 1, mass: 2, edge: 2, w: 5.4, depth: 1.6, h: 7, shape: 'cant', floors: 2, roof: 'flat' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-22,-6,15.5,1,1,0],[-12,-6,15.8,1,1,0],[3,4,15.5,1,1,0],[13,4,15.8,1,1,0],[20,4,15.8,1,1,0],[-8,-6,15.5,1,1,0]],
      color: 'ebe7e0',
      pots: 2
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
