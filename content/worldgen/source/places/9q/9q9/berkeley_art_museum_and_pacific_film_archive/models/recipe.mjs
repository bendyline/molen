// Berkeley Art Museum and Pacific Film Archive: Low white museum with sawtooth skylights, name in roof letters and a curved metal wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'berkeley_art_museum_and_pacific_film_archive',
  title: 'Berkeley Art Museum and Pacific Film Archive',
  anchor: [-122.26645122,37.87094459],
  heading: 85.03,
  description: 'Low white museum with sawtooth skylights, name in roof letters and a curved metal wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[36.21,29.43],[33.05,-13.2],[37.53,-13.05],[37.33,-18.98],[32.66,-19.61],[31.72,-30.59],[-38.33,-30.28],[-36.79,-12.65],[-28.82,-11.71],[-27.25,13.73],[-2.77,12.32],[-1.48,30.18]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e8e6e0', wall2: 'c2c8cc', trim: 'd8d6d0', base: '8a8884', roof: 'b4b6b6', glass: '2a3640', door: '30383e' },
  mat: { wall: 'stucco', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: { style: 'modern', bay: 8, w: 4.6, h: 0.55, lights: [6,3], frame: '4a5054' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[30,-27],[-36,-27],[-36,-21.6],[30,-21.6]] },
      y: 8.6,
      h: 0.2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 26, down: 90, over: 0.1, color: 'b8bcc0' },
      gableColor: '7890a0'
    },
    {
      of: { ring: [[30,-20.4],[-36,-20.4],[-36,-14.999999999999998],[30,-14.999999999999998]] },
      y: 8.6,
      h: 0.2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 26, down: 90, over: 0.1, color: 'b8bcc0' },
      gableColor: '7890a0'
    },
    {
      of: { ring: [[30,-13.8],[-36,-13.8],[-36,-8.4],[30,-8.4]] },
      y: 8.6,
      h: 0.2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 26, down: 90, over: 0.1, color: 'b8bcc0' },
      gableColor: '7890a0'
    },
    {
      of: { ring: [[35,-4],[-12,-4],[-12,24],[35,24]] },
      y: 8.5,
      h: 1.4,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', rise: 8, dir: 0, over: 0.5, color: 'c2c8cc' },
      gableColor: '7890a0'
    },
    {
      of: { ring: [[30,24],[2,24],[2,30],[30,30]] },
      y: 8.5,
      h: 0.6,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 34, down: 90, color: 'c2c8cc' },
      gableColor: 'c2c8cc'
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: '6a7074', at: [[36.6,8.7,4,0.3,0.25,52]] },
    { t: 'canopy', mass: 0, edge: 0, u: 0.2, w: 10, depth: 2, y: 4, color: 'd8d6d0' },
    {
      t: 'sign',
      at: [36.68,4],
      deg: -90,
      y: 9.05,
      h: 1.4,
      text: 'BERKELEY ART MUSEUM - PACIFIC FILM ARCHIVE',
      color: '4a5258',
      w: 46,
      weight: 0.17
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
