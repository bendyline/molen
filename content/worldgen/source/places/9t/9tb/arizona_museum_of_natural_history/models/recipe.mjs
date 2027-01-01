// Arizona Museum of Natural History: A white mission-style museum front with a shaped gable, lettering and a tiled corner tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arizona_museum_of_natural_history',
  title: 'Arizona Museum of Natural History',
  anchor: [-111.83369238,33.41668653],
  heading: -90,
  description: 'A white mission-style museum front with a shaped gable, lettering and a tiled corner tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.63,-21.8],[-41.61,-21.55],[-44.6,-10.09],[-45.1,25.8],[10.48,26.3],[10.73,7.85],[26.68,7.6],[26.68,16.33],[41.38,16.58],[41.88,-5.11],[45.87,-5.11],[45.87,-16.57],[15.21,-16.32],[12.47,-22.55],[5.99,-19.56],[2,-19.31],[-2.23,-20.06],[-8.71,-22.55],[-11.21,-17.07],[-16.19,-19.06],[-21.92,-22.8],[-23.92,-25.79],[-36.88,-26.04]]
    }
  ],
  parts: []
};

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'e8e2d4', trim: 'd9d0bd', base: 'b9a98e', roof: 'b7ae9c', glass: '333a40', door: '3c2c24' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "1": {
          style: 'arched',
          bay: 6,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "2": {
          style: 'arched',
          bay: 7,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "3": {
          style: 'arched',
          bay: 8,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "10": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "11": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "12": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "13": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "19": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        },
        "21": {
          style: 'arched',
          bay: 4,
          w: 1.1,
          h: 0.6,
          sillAt: 0.16,
          head: 'flat',
          surround: 'flat',
          trim: 'd9d0bd',
          frame: '3a3430'
        }
      },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[45.7,-17.4],[37,-17.4],[37,-8],[45.7,-8]] },
      h: 11,
      floors: 1,
      y: 0.02,
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.8,
        h: 0.35,
        sillAt: 0.6,
        head: 'flat',
        surround: 'flat',
        trim: 'd9d0bd',
        frame: '3a3430'
      },
      roof: { type: 'hip', pitch: 28, over: 0.8, color: 'a8583e' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 11,
      u: 0.6,
      shape: [[0,1],[0.22,0.96],[0.3,0.66],[0.5,0.62],[0.58,0.4],[0.86,0.36],[1,0]],
      w: 12,
      h: 4.4,
      y: 8.6,
      thick: 0.6,
      out: 0.2
    },
    { t: 'front', mass: 0, edge: 2, u: 0.5, shape: 'mission', w: 10, h: 3, y: 8.6, thick: 0.5, out: 0.1 },
    { t: 'boxes', slot: 'trim', color: 'd9d0bd', at: [[27.48,7.5,-17.05,11,0.3,0.3,0]] },
    { t: 'door', mass: 0, edge: 11, u: 0.6, w: 3.4, h: 3.6, steps: 1, head: 'segment', lights: [4,3] },
    { t: 'canopy', mass: 0, edge: 11, u: 0.6, w: 4.8, depth: 1.6, y: 4.3 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a3a2a',
      near: 2,
      at: [[18,7.2,-16.82,0.25,0.25,0.7,0],[20.1,7.2,-16.85,0.25,0.25,0.7,0],[22.2,7.2,-16.89,0.25,0.25,0.7,0],[24.3,7.2,-16.92,0.25,0.25,0.7,0],[26.4,7.2,-16.95,0.25,0.25,0.7,0],[28.5,7.2,-16.99,0.25,0.25,0.7,0],[30.6,7.2,-17.02,0.25,0.25,0.7,0],[32.7,7.2,-17.05,0.25,0.25,0.7,0]]
    },
    { t: 'wall', path: [[18,-20.2],[31,-20]], thick: 0.35, h: 1.2, color: 'e8e2d4' },
    { t: 'sign', at: [27.48,-16.67], deg: 179.53, y: 10.15, h: 0.62, text: 'ARIZONA MUSEUM', color: '7a3a30', w: 6.6 },
    { t: 'sign', at: [27.48,-16.67], deg: 179.53, y: 9.4, h: 0.5, text: 'OF', color: '7a3a30', w: 1 },
    { t: 'sign', at: [27.48,-16.67], deg: 179.53, y: 8.65, h: 0.62, text: 'NATURAL HISTORY', color: '7a3a30', w: 7.2 }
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
