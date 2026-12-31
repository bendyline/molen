// Museum of the Great Western Railway: STEAM, the Museum of the Great Western Railway in the old Swindon Works: a long red brick workshop under parallel gabled roofs with glazed ridge lights, round windows in the gables and tall arched windows between brick piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_great_western_railway',
  title: 'Museum of the Great Western Railway',
  anchor: [-1.79482834,51.56277318],
  heading: 56.739,
  description: 'STEAM, the Museum of the Great Western Railway in the old Swindon Works: a long red brick workshop under parallel gabled roofs with glazed ridge lights, round windows in the gables and tall arched windows between brick piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '925744', trim: 'c2ad8e', roof: '575a5e', base: '75665a', glass: '33424c', door: '33473c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-46.3,-0.2,18.55,65.6,0] },
      y: 0,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    },
    {
      of: { rect: [-27.7,-0.2,18.55,65.6,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    },
    {
      of: { rect: [-9.099999999999998,-0.2,18.55,65.6,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    },
    {
      of: { rect: [9.500000000000004,-0.2,18.55,65.6,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    },
    {
      of: { rect: [28.100000000000005,-0.2,18.55,57,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    },
    {
      of: { rect: [46.7,-8.3,18.55,50,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.72,
        sillAt: 0.14,
        lights: [4,5],
        surround: 'arch',
        trim: 'c2ad8e',
        frame: '3d4a48'
      },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.15, verge: 'coped', gableColor: '925744', maxGable: 22 }
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [-46.3,11.9,-0.2], size: [2.6,1.1,52], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-46.3,13,-0.2], size: [3.2,0.3,52.6], color: '484b50' },
    { t: 'window', mass: 0, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'box', near: 1, at: [-27.699999999999996,11.9,-0.2], size: [2.6,1.1,52], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-27.699999999999996,13,-0.2], size: [3.2,0.3,52.6], color: '484b50' },
    { t: 'window', mass: 1, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'box', near: 1, at: [-9.099999999999994,11.9,-0.2], size: [2.6,1.1,52], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-9.099999999999994,13,-0.2], size: [3.2,0.3,52.6], color: '484b50' },
    { t: 'window', mass: 2, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'box', near: 1, at: [9.500000000000007,11.9,-0.2], size: [2.6,1.1,52], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [9.500000000000007,13,-0.2], size: [3.2,0.3,52.6], color: '484b50' },
    { t: 'window', mass: 3, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'box', near: 1, at: [28.10000000000001,11.9,-0.2], size: [2.6,1.1,45], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [28.10000000000001,13,-0.2], size: [3.2,0.3,45.6], color: '484b50' },
    { t: 'window', mass: 4, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'box', near: 1, at: [46.7,11.9,-8.3], size: [2.6,1.1,38], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [46.7,13,-8.3], size: [3.2,0.3,38.6], color: '484b50' },
    { t: 'window', mass: 5, edge: 0, y: 8.8, w: 2.2, h: 2.2, head: 'round', lights: [3,3], color: 'c2ad8e' },
    { t: 'portal', mass: 2, edge: 0, w: 7, h: 5.6, d: 0.7, doorW: 4, doorH: 3.8, rise: 1.2, color: 'c2ad8e' },
    { t: 'sign', mass: 2, edge: 0, text: 'STEAM', h: 1.5, y: 6.1, color: 'f2ede0', board: '1f4a38' },
    {
      t: 'sign',
      mass: 3,
      edge: 0,
      text: 'MUSEUM OF THE\nGREAT WESTERN RAILWAY',
      h: 0.8,
      y: 6,
      color: 'f2ede0',
      board: '1f4a38',
      w: 17
    },
    { t: 'chimneys', at: [[-44,-30,15,1.6,1.6],[12,-30,15,1.6,1.6]], color: '8a5241' }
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
