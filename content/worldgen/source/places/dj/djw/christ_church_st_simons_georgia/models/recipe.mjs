// Christ Church (St. Simons, Georgia): Christ Church on St. Simons Island: a small white boarded Gothic church with steep shingled roofs, a gabled wing with paired windows and a little square tower with a shingled spire over the gabled entrance porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_church_st_simons_georgia',
  title: 'Christ Church (St. Simons, Georgia)',
  anchor: [-81.3878727,31.2202886],
  heading: 45,
  description: 'Christ Church on St. Simons Island: a small white boarded Gothic church with steep shingled roofs, a gabled wing with paired windows and a little square tower with a shingled spire over the gabled entrance porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeece6', trim: 'ffffff', roof: '6c655a', base: '9a8a78', glass: '2e3438', door: 'e4e0d6' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [1,2,28,10,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.62, sillAt: 0.22, surround: 'flat', frame: 'ffffff', trim: 'ffffff' },
      base: { h: 0.7, color: '9a8a78' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.35, gableColor: 'eeece6' },
      faces: {  }
    },
    {
      of: { rect: [-12,4,7.4,18,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.62, sillAt: 0.22, surround: 'flat', frame: 'ffffff', trim: 'ffffff' },
      base: { h: 0.7, color: '9a8a78' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.35, gableColor: 'eeece6' },
      y: 0.02
    },
    {
      of: { rect: [10,-6,7,9,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.62, sillAt: 0.22, surround: 'flat', frame: 'ffffff', trim: 'ffffff' },
      base: { h: 0.7, color: '9a8a78' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.35, gableColor: 'eeece6' },
      y: 0.02
    },
    {
      of: { rect: [1.5,8.6,4,4,0] },
      h: 9.4,
      floors: [4.4,2.4,2.6],
      face: 'blank',
      base: { h: 0.7, color: '9a8a78' },
      courses: [],
      cornice: 'eaves',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [1.5,8.6], n: 4, deg: 45, slot: 'roof', layers: [[9.4,3.2],[9.9,2.7],[11,1.9],[18,0.08]] },
    { t: 'finial', at: [1.5,8.6], y: 17.8, h: 1.3, kind: 'cross' },
    { t: 'window', mass: 3, edge: 0, y: 6.6, w: 1.1, h: 1.9, head: 'pointed' },
    { t: 'portal', mass: 3, edge: 0, w: 3.6, h: 3.2, d: 1.4, rise: 1.8, doorW: 1.7, doorH: 2.8, roofColor: '6c655a' },
    { t: 'steps', mass: 3, edge: 0, n: 4, w: 3, h: 0.7, out: 2.8 }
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
