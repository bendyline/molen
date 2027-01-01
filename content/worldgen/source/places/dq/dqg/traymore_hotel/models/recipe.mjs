// Traymore Hotel: The Traymore on the Atlantic City boardwalk, demolished in 1972: a broad tan brick hotel stepping up to a tall centre crowned by twin octagonal towers with yellow tile domes, with a chimneyed block at the west end and a domed pavilion at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'traymore_hotel',
  title: 'Traymore Hotel',
  anchor: [-74.4296291,39.356268],
  heading: 0.221483,
  description: 'The Traymore on the Atlantic City boardwalk, demolished in 1972: a broad tan brick hotel stepping up to a tall centre crowned by twin octagonal towers with yellow tile domes, with a chimneyed block at the west end and a domed pavilion at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  deg: -2,
  tone: { wall: 'b4926c', trim: 'd6c8a8', roof: 'c7a04e', base: 'a89a80', glass: '2e383f', door: '3c322a' },
  mat: { wall: 'brick', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [-0.35,-9.99,34,34,-2] },
      h: 41.3,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "11": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,10],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' }
    },
    {
      of: { rect: [-11.63,-3.6,13,24,-2] },
      h: 51.199999999999996,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "14": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,13],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.02
    },
    {
      of: { rect: [11.35,-4.4,13,24,-2] },
      h: 51.199999999999996,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "14": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,13],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.02
    },
    {
      of: { rect: [-0.42,-11.99,11,22,-2] },
      h: 47.9,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "13": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,12],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.03
    },
    {
      of: { rect: [-27.26,-7.05,20,24,-2] },
      h: 34.7,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "9": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,8],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' }
    },
    {
      of: { rect: [26.7,-8.94,20,24,-2] },
      h: 34.7,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "9": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,8],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' }
    },
    {
      of: { rect: [-45.32,-8.42,16,30,-2] },
      h: 38,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "10": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,9],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.02
    },
    {
      of: { rect: [45.76,-7.6,18,28,-2] },
      h: 31.4,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "8": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,7],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.02
    },
    {
      of: { rect: [45.76,-7.6,13,16,-2] },
      h: 38,
      floors: [5,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3,3.3],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.2,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        frame: '5c5044',
        rows: { "10": { style: 'arched', bay: 3, w: 1.7, h: 0.74, surround: 'arch', trim: 'd6c8a8', frame: '5c5044' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1,9],
      cornice: 'classical',
      corniceColor: 'd6c8a8',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, color: '8a8072' },
      y: 0.04
    },
    {
      of: { rect: [0.35,9.99,82,9,-2] },
      y: 0.05,
      h: 8,
      floors: 2,
      color: 'd6c8a8',
      face: { style: 'arched', bay: 4, w: 2.8, h: 0.76, surround: 'arch', frame: '5c5044' },
      base: { h: 0.8, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: '8a8072' }
    }
  ],
  parts: [
    { t: 'turned', at: [-11.56,-1.6], layers: [[51.2,6.272],[52,6.272]], color: 'd6c8a8' },
    {
      t: 'dome',
      at: [-11.56,-1.6],
      y: 52,
      r: 5.6,
      drum: 5.2,
      rise: 5.319999999999999,
      n: 8,
      ribs: 8,
      wins: 8,
      dome: 'c7a04e',
      roofSlot: 'roof',
      color: 'b4926c',
      finial: 'ball'
    },
    { t: 'turned', at: [11.42,-2.4], layers: [[51.2,6.272],[52,6.272]], color: 'd6c8a8' },
    {
      t: 'dome',
      at: [11.42,-2.4],
      y: 52,
      r: 5.6,
      drum: 5.2,
      rise: 5.319999999999999,
      n: 8,
      ribs: 8,
      wins: 8,
      dome: 'c7a04e',
      roofSlot: 'roof',
      color: 'b4926c',
      finial: 'ball'
    },
    {
      t: 'turned',
      near: 1,
      at: [-16.69,6.19],
      layers: [[46,1.3],[54,1.3],[54.1,1.6],[55,1.5],[56.6,0.2]],
      color: 'd6c8a8'
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.9,5.81],
      layers: [[46,1.3],[54,1.3],[54.1,1.6],[55,1.5],[56.6,0.2]],
      color: 'd6c8a8'
    },
    {
      t: 'turned',
      near: 1,
      at: [6.29,5.38],
      layers: [[46,1.3],[54,1.3],[54.1,1.6],[55,1.5],[56.6,0.2]],
      color: 'd6c8a8'
    },
    {
      t: 'turned',
      near: 1,
      at: [17.09,5.01],
      layers: [[46,1.3],[54,1.3],[54.1,1.6],[55,1.5],[56.6,0.2]],
      color: 'd6c8a8'
    },
    { t: 'turned', at: [45.76,-7.6], layers: [[39.2,6.720000000000001],[40,6.720000000000001]], color: 'd6c8a8' },
    {
      t: 'dome',
      at: [45.76,-7.6],
      y: 40,
      r: 6,
      drum: 3.4,
      rise: 5.699999999999999,
      n: 8,
      ribs: 8,
      wins: 8,
      dome: 'c7a04e',
      roofSlot: 'roof',
      color: 'b4926c',
      finial: 'ball'
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: 'arch',
      w: 12,
      h: 5,
      thick: 0.8,
      holes: [{"x":0,"y":0.8,"w":4.2,"h":3,"head":"round"}]
    },
    { t: 'front', mass: 1, edge: 0, near: 1, shape: 'arch', w: 8, h: 2.6, thick: 0.5 },
    { t: 'front', mass: 2, edge: 0, near: 1, shape: 'arch', w: 8, h: 2.6, thick: 0.5 },
    { t: 'chimneys', at: [[-49.67,-18.28,52,3.2,3.2,-2]], color: 'b4926c' },
    { t: 'balcony', mass: 0, edge: 0, near: 2, y: 34.7, w: 9, depth: 1.2, color: 'd6c8a8' }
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
