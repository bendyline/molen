// Church of the Assumption (Penang): The Church of the Assumption in George Town: a white neoclassical church with round-arched windows, an arched entrance porch and two square bell towers with paired tall openings and balustraded tops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_assumption_penang',
  title: 'Church of the Assumption (Penang)',
  anchor: [100.33770302,5.42053151],
  heading: 25.01689348,
  description: 'The Church of the Assumption in George Town: a white neoclassical church with round-arched windows, an arched entrance porch and two square bell towers with paired tall openings and balustraded tops.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f3f1ea', trim: 'ffffff', roof: '8c8a86', base: 'c8c4ba', glass: '3a2e28', door: '4a2a1c' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0.4,-2.5,18.6,39,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 1.4, h: 0.66, sillAt: 0.14, surround: 'arch', glass: '3a2e28', frame: 'e8e4da' },
      base: { h: 0.6 },
      cornice: 'classical',
      pilasters: { bay: 3.3, w: 0.45, d: 0.16 },
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: { rect: [0,10.2,39,16.4,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 1.4, h: 0.66, sillAt: 0.14, surround: 'arch', glass: '3a2e28', frame: 'e8e4da' },
      base: { h: 0.6 },
      cornice: 'classical',
      pilasters: { bay: 3.3, w: 0.45, d: 0.16 },
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { rect: [-0.6,-26,8.4,8,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 1.4, h: 0.66, sillAt: 0.14, surround: 'arch', glass: '3a2e28', frame: 'e8e4da' },
      base: { h: 0.6 },
      cornice: 'classical',
      pilasters: { bay: 3.3, w: 0.45, d: 0.16 },
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { rect: [0.6,23.8,14,11.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.8, h: 0.78, sillAt: 0, surround: 'arch', glass: '2a211c' },
      base: { h: 0.6 },
      cornice: 'classical',
      pilasters: { bay: 4.4, w: 0.6, d: 0.24 },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3, gableColor: 'f3f1ea', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-11.2,15.6,6.2,6.2,0] },
      h: 12,
      floors: [7,5],
      face: { style: 'arched', bay: 5, w: 1.8, h: 0.66, surround: 'arch' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [11.9,15.6,6.2,6.2,0] },
      h: 12,
      floors: [7,5],
      face: { style: 'arched', bay: 5, w: 1.8, h: 0.66, surround: 'arch' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-11.2,15.6,5.4,5.4,0] },
      y: 12,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1.1, h: 0.8, surround: 'arch', glass: '241e1a', edge: 0.5, n: 2 },
      base: { h: 1 },
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [11.9,15.6,5.4,5.4,0] },
      y: 12,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1.1, h: 0.8, surround: 'arch', glass: '241e1a', edge: 0.5, n: 2 },
      base: { h: 1 },
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 6, edges: 'all', kind: 'stone', h: 1.1, d: 0 },
    { t: 'balustrade', mass: 7, edges: 'all', kind: 'stone', h: 1.1, d: 0 },
    { t: 'rose', near: 1, mass: 4, edge: 0, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 4, edge: 1, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 4, edge: 2, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 4, edge: 3, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 5, edge: 0, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 5, edge: 1, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 5, edge: 2, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', near: 1, mass: 5, edge: 3, y: 10.4, r: 0.6, petals: 6 },
    { t: 'rose', mass: 3, edge: 0, y: 10.6, r: 0.9, petals: 8 },
    { t: 'finial', at: [0.6,29.3], y: 12.8, h: 1.6, kind: 'cross' }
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
