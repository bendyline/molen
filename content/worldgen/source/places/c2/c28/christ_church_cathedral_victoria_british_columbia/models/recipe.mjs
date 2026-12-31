// Christ Church Cathedral (Victoria, British Columbia): Christ Church Cathedral in Victoria: a Gothic cathedral of pale grey stone with two square flat-topped west towers with tall belfry lancets and corner turrets, a deep great arch with a rose window over the doors between them, green copper roofs and a polygonal east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_church_cathedral_victoria_british_columbia',
  title: 'Christ Church Cathedral (Victoria, British Columbia)',
  anchor: [-123.35944994,48.42225677],
  heading: 98.13010235,
  description: 'Christ Church Cathedral in Victoria: a Gothic cathedral of pale grey stone with two square flat-topped west towers with tall belfry lancets and corner turrets, a deep great arch with a rose window over the doors between them, green copper roofs and a polygonal east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aaa497', roof: '8fae97', trim: 'c2bcae', base: '8d877a', glass: '333a4a', door: '50382a' },
  mat: { wall: 'stone_granite', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-1.6,-0.5,13.6,60,0] },
      h: 21,
      floors: 1,
      face: { style: 'lancet', bay: 5.4, w: 1.6, h: 0.3, sillAt: 0.64, frame: 'b9b2a2' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, gableColor: 'aaa497', gables: [0,2], verge: 'coped' }
    },
    {
      of: { rect: [-12.4,1,8.6,49,0] },
      y: 0.02,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.5, sillAt: 0.3, frame: 'b9b2a2' },
      base: { h: 1.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [9.2,1,8.6,49,0] },
      y: 0.02,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.5, sillAt: 0.3, frame: 'b9b2a2' },
      base: { h: 1.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [-1.6,-17,33,12,0] },
      y: 0.04,
      h: 18,
      floors: 1,
      face: { style: 'lancet', bay: 5.4, w: 1.7, h: 0.6, sillAt: 0.2, frame: 'b9b2a2' },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gables: [1,3], gableColor: 'aaa497', verge: 'coped' }
    },
    {
      of: { apse: [-1.6,-28.5,7.4,-90,5,2] },
      y: 0.06,
      h: 17,
      floors: 2,
      face: {
        style: 'lancet',
        bay: 3.4,
        w: 1.7,
        h: 0.75,
        sillAt: 0.1,
        frame: 'b9b2a2',
        rows: { "0": { style: 'arched', bay: 1.7, w: 0.9, h: 0.55 } }
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7 }
    },
    {
      of: { rect: [-12.4,29.6,9.4,9.4,0] },
      y: 0.08,
      h: 24,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.7, h: 3, sillAt: 0.55 },
      base: { h: 1.2, out: 0.3 },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [9.2,29.6,9.4,9.4,0] },
      y: 0.08,
      h: 24,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.7, h: 3, sillAt: 0.55 },
      base: { h: 1.2, out: 0.3 },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-12.4,29.6,8.8,8.8,0] },
      y: 24,
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 2.3, w: 1.15, h: 0.76, sillAt: 0.1, edge: 0.8, frame: 'b9b2a2', glass: '23272e' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { rect: [9.2,29.6,8.8,8.8,0] },
      y: 24,
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 2.3, w: 1.15, h: 0.76, sillAt: 0.1, edge: 0.8, frame: 'b9b2a2', glass: '23272e' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { rect: [-1.6,31.2,12.2,5.6,0] },
      y: 0.1,
      h: 26.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-17,0,25], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [-17,25,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [-17,0,34.2], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [-17,34.2,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [-7.800000000000001,0,25], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [-7.800000000000001,25,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [-7.800000000000001,0,34.2], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [-7.800000000000001,34.2,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [4.6,0,25], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [4.6,25,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [4.6,0,34.2], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [4.6,34.2,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [13.799999999999999,0,25], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [13.799999999999999,25,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    { t: 'box', at: [13.799999999999999,0,34.2], size: [1.3,37.6,1.3], color: 'c2bcae' },
    { t: 'prism', of: { rect: [13.799999999999999,34.2,1.4,1.4,0] }, y: 37.6, h: 2.6, inset: 0.66, color: 'c2bcae' },
    {
      t: 'window',
      mass: 9,
      edge: 0,
      y: 9.6,
      w: 9.4,
      h: 14,
      head: 'pointed',
      surround: 'arch',
      frame: 'c2bcae',
      lights: [5,1]
    },
    { t: 'rose', at: [-1.6,34.15], deg: 0, y: 17.2, r: 3.4, petals: 12 },
    { t: 'box', at: [-1.6,9.2,34.4], size: [11,0.5,0.5], color: 'c2bcae' },
    {
      t: 'window',
      at: [-5.800000000000001,34.379999999999995],
      deg: 0,
      y: 6.4,
      w: 0.95,
      h: 2.7,
      head: 'pointed',
      frame: 'c2bcae'
    },
    { t: 'window', at: [-4.4,34.379999999999995], deg: 0, y: 6.4, w: 0.95, h: 2.7, head: 'pointed', frame: 'c2bcae' },
    { t: 'window', at: [-3,34.379999999999995], deg: 0, y: 6.4, w: 0.95, h: 2.7, head: 'pointed', frame: 'c2bcae' },
    { t: 'window', at: [-1.6,34.379999999999995], deg: 0, y: 6.4, w: 0.95, h: 2.7, head: 'pointed', frame: 'c2bcae' },
    {
      t: 'window',
      at: [-0.20000000000000018,34.379999999999995],
      deg: 0,
      y: 6.4,
      w: 0.95,
      h: 2.7,
      head: 'pointed',
      frame: 'c2bcae'
    },
    {
      t: 'window',
      at: [1.1999999999999997,34.379999999999995],
      deg: 0,
      y: 6.4,
      w: 0.95,
      h: 2.7,
      head: 'pointed',
      frame: 'c2bcae'
    },
    { t: 'window', at: [2.6,34.379999999999995], deg: 0, y: 6.4, w: 0.95, h: 2.7, head: 'pointed', frame: 'c2bcae' },
    { t: 'door', mass: 9, edge: 0, w: 4.4, h: 5.6, head: 'pointed', surround: 'arch', steps: 4 },
    { t: 'door', at: [-12.4,34.34], deg: 0, w: 2.4, h: 3.8, head: 'pointed', surround: 'arch', steps: 3 },
    { t: 'door', at: [9.2,34.34], deg: 0, w: 2.4, h: 3.8, head: 'pointed', surround: 'arch', steps: 3 },
    { t: 'balustrade', mass: 9, edges: [0], color: 'c2bcae' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.4, w: 0.9, d: 0.9, h: 10 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.4, w: 0.9, d: 0.9, h: 10 },
    { t: 'finial', at: [-1.6,-30.4], y: 27.7, h: 1.8, kind: 'cross', color: 'd8d2c2' },
    { t: 'finial', at: [-18,-17], y: 24.3, h: 1.6, kind: 'cross', color: 'd8d2c2' },
    { t: 'finial', at: [14.8,-17], y: 24.3, h: 1.6, kind: 'cross', color: 'd8d2c2' }
  ],
  bury: 1.15
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
