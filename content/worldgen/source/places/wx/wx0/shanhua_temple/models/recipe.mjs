// Shanhua Temple: Shanhua Temple in Datong: along one axis the gate hall, the Sansheng Hall and, on a high terrace at the north end, the Liao dynasty Daxiong Baodian with its single vast hipped roof of grey tile, with two-storey pavilions at the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shanhua_temple',
  title: 'Shanhua Temple',
  anchor: [113.2936294,40.0865132],
  heading: 0.004436,
  description: 'Shanhua Temple in Datong: along one axis the gate hall, the Sansheng Hall and, on a high terrace at the north end, the Liao dynasty Daxiong Baodian with its single vast hipped roof of grey tile, with two-storey pavilions at the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-23.02,15.78],[23.12,15.75],[23.03,-15.78],[-23.11,-15.98]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  eastern: 'cn',
  tone: { wall: '9a5040', wall2: '6d4234', roof: '64676a', trim: '6d4234', base: 'aaa394', glass: '33241e', door: '6d4234' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    { of: 'plan', h: 3, floors: 1, face: 'blank', slot: 'base', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [0,-3.2,40.6,24.4,0] },
      y: 3,
      h: 7.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 5.6, w: 3.4, h: 0.68, sillAt: 0.04, frame: '6d4234' } },
      base: { h: 0.4, out: 0.3, color: 'aaa394' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 29, over: 3.4, lift: 1.1, rafters: '6d4234', brackets: '7a5240', cap: '50545a' }
    },
    {
      of: { rect: [0,77,33,20,0] },
      y: 0.02,
      h: 6.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 5.6, w: 3.4, h: 0.68, sillAt: 0.04, frame: '6d4234' } },
      base: { h: 1, out: 0.8, color: 'aaa394' },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 30,
        over: 2.8,
        lift: 0.8,
        rafters: '6d4234',
        brackets: '7a5240',
        cap: '50545a',
        gablet: 0.5,
        gableColor: '9a5040'
      }
    },
    {
      of: { rect: [-1.5,121,28,10.4,0] },
      y: 0.03,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 5.6, w: 3, h: 0.7, sillAt: 0.02, frame: '6d4234' },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.6, out: 0.4, color: 'aaa394' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 2.2, lift: 0.8, rafters: '6d4234', brackets: '7a5240', cap: '50545a' }
    },
    {
      of: { rect: [-42,58,11.6,11.6,0] },
      y: 0.04,
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.3, color: '8f8a80' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 24, over: 1.9, lift: 0.8, rafters: '6d4234', brackets: '7a5240', cap: '50545a', top: 1.3 }
    },
    {
      of: { rect: [-42,58,9,9,0] },
      y: 7.6,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.6, h: 0.5, sillAt: 0.3, frame: '6d4234' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 32,
        over: 2,
        lift: 0.8,
        rafters: '6d4234',
        brackets: '7a5240',
        cap: '50545a',
        gablet: 0.5,
        gableColor: '9a5040'
      }
    },
    {
      of: { rect: [39,58,11.6,11.6,0] },
      y: 0.05,
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.3, color: '8f8a80' },
      cornice: 'none',
      roof: { type: 'flared', pitch: 24, over: 1.9, lift: 0.8, rafters: '6d4234', brackets: '7a5240', cap: '50545a', top: 1.3 }
    },
    {
      of: { rect: [39,58,9,9,0] },
      y: 7.609999999999999,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.6, h: 0.5, sillAt: 0.3, frame: '6d4234' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 32,
        over: 2,
        lift: 0.8,
        rafters: '6d4234',
        brackets: '7a5240',
        cap: '50545a',
        gablet: 0.5,
        gableColor: '9a5040'
      }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [0], depth: 0.6, h: 6.8, bay: 5.6, r: 0.33, roof: 0, color: '6d4234' },
    { t: 'door', mass: 1, edge: 0, w: 4.2, h: 5, color: '6d4234' },
    { t: 'steps', at: [0,17.6], deg: 0, w: 9, h: 3, n: 12, out: 0.8, color: 'aaa394' },
    { t: 'balustrade', mass: 0, edge: 0, color: '8f8a80' },
    { t: 'door', mass: 3, edge: 0, w: 2.8, h: 3.8, color: '7a2e24' },
    { t: 'door', at: [-36.15,58], deg: -90, w: 2.4, h: 4, color: '6d4234' },
    { t: 'door', at: [33.15,58], deg: 90, w: 2.4, h: 4, color: '6d4234' },
    { t: 'bands', mass: 4, ys: [6.2], h: 0.25, d: 0.3, color: '6d4234' },
    { t: 'bands', mass: 6, ys: [6.2], h: 0.25, d: 0.3, color: '6d4234' },
    { t: 'turned', at: [-10.5,-3.2], layers: [[17.4,0.6],[18.6,0.45],[19.2,0.1]], color: '50545a', n: 8, near: 1 },
    { t: 'turned', at: [10.5,-3.2], layers: [[17.4,0.6],[18.6,0.45],[19.2,0.1]], color: '50545a', n: 8, near: 1 }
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
