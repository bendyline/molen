// Museum Nord, Narvik: The old administration house that holds the Narvik museum: yellow brick with dark red brick corners, bands and window arches, a central bay with a wide round window over an arched door, and a dark hipped roof with two chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_nord_narvik',
  title: 'Museum Nord, Narvik',
  anchor: [17.4253019,68.4316313],
  heading: 63.435,
  description: 'The old administration house that holds the Narvik museum: yellow brick with dark red brick corners, bands and window arches, a central bay with a wide round window over an arched door, and a dark hipped roof with two chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'c99a56', trim: '7a2f2a', roof: '4a4648', base: '55504c', glass: '34414e', door: '5a2a22' },
  mat: { wall: 'brick', roof: 'slate', trim: 'brick' },
  masses: [
    {
      of: { ring: [[-11.5,7.7],[10.9,7.7],[10.9,-8.6],[-11.5,-8.3]] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.3,
        h: 0.66,
        sillAt: 0.2,
        lights: [2,3],
        head: 'round',
        surround: 'arch',
        frame: 'e8e4da',
        trim: '7a2f2a',
        glass: '34414e'
      },
      faces: { "3": 'blank' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'corbel',
      quoins: '7a2f2a',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { ring: [[-12.55,2.9],[-11,2.9],[-11,-3.5],[-12.6,-3.5]] },
      h: 9.8,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.12 },
      cornice: 'corbel',
      quoins: '7a2f2a',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'door',
      at: [-12.68,-0.3],
      deg: 90,
      y: 0.4,
      w: 2.2,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      color: '5a2a22'
    },
    { t: 'steps', at: [-13.5,-0.3], deg: 90, w: 3, h: 0.4, n: 2, out: 0.3 },
    {
      t: 'window',
      at: [-12.68,-0.3],
      deg: 90,
      y: 5,
      w: 3.4,
      h: 2.3,
      head: 'segment',
      surround: 'arch',
      lights: [6,3],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      at: [-12.68,-1.45],
      deg: 90,
      y: 8,
      w: 0.85,
      h: 1.25,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      at: [-12.68,-0.3],
      deg: 90,
      y: 8,
      w: 0.85,
      h: 1.25,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      at: [-12.68,0.8499999999999999],
      deg: 90,
      y: 8,
      w: 0.85,
      h: 1.25,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.4,
      y: 1.6,
      w: 1.5,
      h: 2.7,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.4,
      y: 5.8,
      w: 1.4,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.8,
      y: 1.6,
      w: 1.5,
      h: 2.7,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'e8e4da'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.8,
      y: 5.8,
      w: 1.4,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      frame: 'e8e4da'
    },
    { t: 'bands', mass: 1, ys: [4.9,7.6], h: 0.22, d: 0.08, color: '7a2f2a' },
    { t: 'chimneys', at: [[-5.5,-2.5,14.4,0.8,0.8,0],[-5.5,2,14.4,0.8,0.8,0]] },
    { t: 'box', at: [-24,0,6], size: [1.2,3.4,1.2], color: 'e4e2dc', slot: 'trim' },
    { t: 'box', at: [-24,3.4,6], size: [1.5,0.25,1.5], color: 'e4e2dc', slot: 'trim' },
    { t: 'box', at: [-24,3.65,6], size: [1,0.9,1], color: 'cfcdc6', slot: 'trim' },
    { t: 'turned', at: [-24,6], color: 'e4e2dc', layers: [[4.55,0.8],[5.2,0.05]] }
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
