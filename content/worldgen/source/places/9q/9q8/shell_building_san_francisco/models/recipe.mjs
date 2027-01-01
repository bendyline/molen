// Shell Building: The Shell Building: a buff Art Deco tower of close vertical ribs over an arched stone base, stepping in to a narrow crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shell_building_san_francisco',
  title: 'Shell Building',
  anchor: [-122.39998317,37.79156855],
  heading: 81.674,
  description: 'The Shell Building: a buff Art Deco tower of close vertical ribs over an arched stone base, stepping in to a narrow crown.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-21.24,18.3],[20.77,18.01],[20.64,7.5],[-5.63,7.71],[-5.8,-18.79],[-21.31,-18.67]] },
    { ring: [[-5.63,7.71],[20.64,7.5],[20.47,-19.01],[-5.8,-18.79]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a89c87', trim: 'bfb4a0', base: 'b5ac9c', roof: '77706a', glass: '2a3036', door: '8a6a34' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 7.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2.4, h: 0.78, sillAt: 0.08 },
      color: 'b5ac9c',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:1',
      h: 7.52,
      y: 0.02,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2.4, h: 0.78, sillAt: 0.08 },
      color: 'b5ac9c',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:0',
      y: 7.5,
      h: 27,
      floors: 7,
      face: { bay: 2.6, w: 1.25, h: 0.66 },
      pilasters: { bay: 2.6, w: 0.7, d: 0.38, y: 0, under: -1.4, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      y: 7.52,
      h: 84,
      floors: 22,
      face: { bay: 2.6, w: 1.25, h: 0.66 },
      pilasters: { bay: 2.6, w: 0.75, d: 0.45, y: 0, under: -1.8, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      grow: -2.6,
      y: 91.5,
      h: 13.5,
      floors: [9,4.5],
      face: { bay: 2.6, w: 1.2, h: 0.72, rows: { "1": { h: 0.55, head: 'round' } } },
      pilasters: { bay: 2.6, w: 0.8, d: 0.4, y: 0, under: -1.2, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      grow: -5.5,
      y: 105,
      h: 10.2,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.7 },
      pilasters: { bay: 2.6, w: 0.7, d: 0.35, y: 0, under: -1.2, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 1 }
    },
    { of: 'part:1', grow: -9, y: 115.2, h: 2.4, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } }
  ],
  parts: [{"t":"door","mass":1,"edge":0,"w":4.2,"h":6.6,"head":"round","color":"8a6a34","surround":"arch"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
