// The National Museum of Computing: Block H at Bletchley Park, built in 1944 for the Colossus computers and now the museum: one-storey ranges in the shape of a comb, with pale pink rendered walls, white posts and windows, and low roofs of dark corrugated sheets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_national_museum_of_computing',
  title: 'The National Museum of Computing',
  anchor: [-0.74364894,51.99847785],
  heading: -72.646,
  description: 'Block H at Bletchley Park, built in 1944 for the Colossus computers and now the museum: one-storey ranges in the shape of a comb, with pale pink rendered walls, white posts and windows, and low roofs of dark corrugated sheets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e2bfa8', trim: 'eeebe3', roof: '7a746b', base: 'a99c8c', glass: '47535b', door: 'ecebe6' },
  mat: { wall: 'stucco', trim: 'wood_painted_lap', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-36.75,-32.5],[-35.5,17.1],[-27.6,16.85],[-28.6,-32.6]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[-28.6,-32.6],[-27.6,16.85],[-19.1,16.6],[-20.2,-32.7]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[-19.8,-11.4],[-19.55,-2.7],[28.9,-3.8],[31.4,-3.85],[31.3,-12.2]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 0, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[-9.5,-24.9],[-9.2,-11.4],[-1.2,-11.6],[-1.5,-25.1]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[13.6,2.8],[14.3,32],[22.1,31.9],[21.3,2.6]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[28.85,-4.2],[29.4,19.7],[37.1,19.5],[36.6,-4.4]] },
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.4, verge: 'board', trim: 'dedad0' }
    },
    {
      of: { ring: [[21.6,14.8],[21.75,19.8],[29.5,19.6],[29.4,14.6]] },
      h: 2.95,
      floors: 1,
      face: { style: 'modern', bay: 2.7, w: 1.75, h: 0.42, sillAt: 0.38, lights: [3,1], frame: 'f1efe9', surround: 'none' },
      pilasters: { bay: 2.7, w: 0.2, d: 0.07, caps: false, color: 'eeebe3', slot: 'trim' },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 0, over: 0.4, verge: 'board', trim: 'dedad0' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 1, x: 20.5, w: 2, h: 2.35, lights: [2,2], color: 'ecebe6' },
    { near: 0, t: 'relief', mass: 2, edge: 1, x: 18, y: 0.15, w: 2.3, h: 4.2, d: 0.4, color: 'f1f1ec' },
    { near: 0, t: 'relief', mass: 2, edge: 1, x: 18, y: 2.95, w: 2.1, h: 1.25, d: 0.46, color: '1f8a4c' },
    { near: 0, t: 'relief', mass: 2, edge: 1, x: 18, y: 0.25, w: 2.1, h: 0.75, d: 0.46, color: '1f8a4c' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 18, y: 3.5, w: 1.6, h: 0.22, d: 0.5, color: 'f1f1ec' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 18, y: 3.14, w: 1.6, h: 0.16, d: 0.5, color: 'f1f1ec' },
    { t: 'door', mass: 1, edge: 1, w: 2, h: 2.3, lights: [2,2], color: 'ecebe6' },
    { t: 'door', mass: 4, edge: 1, w: 2, h: 2.3, lights: [2,2], color: 'ecebe6' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a7a39a',
      at: [[-32.2,4.2,-20,0.8,1.1,0.8],[-32,4.2,0,0.8,1.1,0.8],[-24,4.2,-10,0.8,1.1,0.8],[-10,4.2,-7.3,0.7,1,0.7],[12,4.2,-7.9,0.7,1,0.7]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'd9d9d4',
      slot: 'trim',
      lines: [[[-6,4,-4.2],[-6,9.5,-4.2],0.05],[[-6.7,8.8,-4.2],[-5.3,8.8,-4.2],0.04]]
    },
    { t: 'chimneys', at: [[-14,-9.6,6.4,1.1,0.8]], color: 'a9705a', from: 3 }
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
