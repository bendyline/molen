// Waldo Hotel: The Waldo Hotel of Clarksburg: a seven-storey block of orange-red brick on an arcaded stone ground floor, with rows of arched windows, deep eaves and a taller square tower with a low pyramid roof on its corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waldo_hotel',
  title: 'Waldo Hotel',
  anchor: [-80.33984708,39.28095644],
  heading: -73.78,
  description: 'The Waldo Hotel of Clarksburg: a seven-storey block of orange-red brick on an arcaded stone ground floor, with rows of arched windows, deep eaves and a taller square tower with a low pyramid roof on its corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.39,-13.89],[-28.76,12.93],[-13.27,13.23],[-13.2,0.22],[-5.02,0.24],[-5.11,8.21],[1.18,8.31],[1.43,5.83],[28.69,6.09],[28.92,-13]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 9,
  tone: { wall: 'a4553a', trim: 'b9a78a', roof: '6a5a52', base: 'a8987c', glass: '2e383e', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      color: 'b9a78a',
      face: {
        style: 'arched',
        bay: 4.2,
        w: 2.9,
        h: 0.84,
        head: 'round',
        surround: 'arch',
        trim: 'd0c0a0',
        frame: '3a342c',
        lights: [3,3]
      },
      base: { h: 0.8, out: 0.15 },
      cornice: 'band',
      corniceColor: 'd0c0a0',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 6,
      h: 18.8,
      floors: [3.6,3.6,3.6,3.6,4.4],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.35,
        h: 0.66,
        head: 'segment',
        surround: 'hood',
        trim: 'b9a78a',
        frame: '4a3c32',
        lights: [1,2],
        rows: {
          "3": {
            style: 'arched',
            bay: 3,
            w: 1.35,
            h: 0.66,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          },
          "4": {
            style: 'arched',
            bay: 3,
            w: 1.6,
            h: 0.7,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          }
        }
      },
      base: false,
      courses: [1,4],
      cornice: 'corbel',
      corniceScale: 1.6,
      corniceColor: '8a6a50',
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-24.4,-9.9,8.2,8.2,0] },
      y: 0.02,
      h: 29.6,
      floors: [6,3.6,3.6,3.6,3.6,4.4,4.8],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 1.2,
        h: 0.66,
        head: 'segment',
        surround: 'hood',
        trim: 'b9a78a',
        frame: '4a3c32',
        lights: [1,2],
        rows: {
          "0": {
            style: 'arched',
            bay: 3.6,
            w: 2.4,
            h: 0.84,
            head: 'round',
            surround: 'arch',
            trim: 'd0c0a0',
            frame: '3a342c',
            lights: [3,3]
          },
          "5": {
            style: 'arched',
            bay: 3,
            w: 1.35,
            h: 0.66,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          },
          "6": {
            style: 'arched',
            bay: 3,
            w: 1.35,
            h: 0.7,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          }
        }
      },
      base: false,
      courses: [1,6],
      cornice: 'corbel',
      corniceColor: 'b9a78a',
      dentils: true,
      roof: { type: 'pyramid', rise: 3.4, over: 1, color: '8f4a3a', finial: 'ball' }
    },
    {
      of: { rect: [-24.8,9,8.2,8.2,0] },
      y: 0.02,
      h: 29.6,
      floors: [6,3.6,3.6,3.6,3.6,4.4,4.8],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 1.2,
        h: 0.66,
        head: 'segment',
        surround: 'hood',
        trim: 'b9a78a',
        frame: '4a3c32',
        lights: [1,2],
        rows: {
          "0": {
            style: 'arched',
            bay: 3.6,
            w: 2.4,
            h: 0.84,
            head: 'round',
            surround: 'arch',
            trim: 'd0c0a0',
            frame: '3a342c',
            lights: [3,3]
          },
          "5": {
            style: 'arched',
            bay: 3,
            w: 1.35,
            h: 0.66,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          },
          "6": {
            style: 'arched',
            bay: 3,
            w: 1.35,
            h: 0.7,
            head: 'round',
            surround: 'arch',
            trim: 'b9a78a',
            frame: '4a3c32',
            lights: [1,2]
          }
        }
      },
      base: false,
      courses: [1,6],
      cornice: 'corbel',
      corniceColor: 'b9a78a',
      dentils: true,
      roof: { type: 'pyramid', rise: 3.4, over: 1, color: '8f4a3a', finial: 'ball' }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":9,"u":0.5,"w":3,"h":4.4,"head":"round","surround":"arch"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
