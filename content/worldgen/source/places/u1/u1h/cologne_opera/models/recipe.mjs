// Cologne Opera: Cologne Opera on Offenbachplatz: a 1957 modernist house with a glazed foyer front, a grey stage tower and two terraced wings stepping up beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cologne_opera',
  title: 'Cologne Opera',
  anchor: [6.95126098,50.93797372],
  heading: 6.009,
  description: 'Cologne Opera on Offenbachplatz: a 1957 modernist house with a glazed foyer front, a grey stage tower and two terraced wings stepping up beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.09,38.69],[18.3,31.67],[59.33,31.51],[59.91,-31.36],[18.09,-31.31],[18.29,-38.52],[-58.91,-38.53],[-58.9,-22.26],[-32.42,-22.4],[-32.67,22.09],[-59.18,21.86],[-59.33,38.33]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a4664c', trim: 'e8e4da', roof: '77756f', base: '6f6a62', glass: '31434c', door: '3a3632' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: [5,5],
      color: 'a4664c',
      face: { style: 'modern', bay: 4, w: 2, h: 0.45 },
      faces: { "2": { style: 'curtain', bay: 2.6 } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-18,0,30,34,0] },
      y: 10,
      h: 21,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'b9b5ab',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-8,-28.05,44,22,0] },
      y: 10,
      h: 4.4,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-7.4,-25.8,39,17.5,0] },
      y: 14.4,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-6.8,-23.55,34,13,0] },
      y: 18.6,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-6.2,-21.3,29,8.5,0] },
      y: 22.8,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-8,28.05,44,22,0] },
      y: 10,
      h: 4.4,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-7.4,25.8,39,17.5,0] },
      y: 14.4,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-6.8,23.55,34,13,0] },
      y: 18.6,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [-6.2,21.3,29,8.5,0] },
      y: 22.8,
      h: 4.2,
      face: { style: 'ribbon', h: 0.55 },
      base: false,
      cornice: 'band',
      color: 'd3cec2',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 2, w: 46, depth: 5, y: 4.4, thick: 0.4, posts: 8, r: 0.22 },
    { t: 'bands', ys: [4.9], d: 0.5, h: 0.25 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
