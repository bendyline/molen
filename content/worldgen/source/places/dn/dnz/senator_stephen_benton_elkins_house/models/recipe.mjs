// Senator Stephen Benton Elkins House: Halliehurst, the Elkins summer house: dark red shingle walls on a rough stone base, two round towers with tall conical slate roofs, steep gables and chimneys, and a wide white-columned porch wrapping the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'senator_stephen_benton_elkins_house',
  title: 'Senator Stephen Benton Elkins House',
  anchor: [-79.84713649,38.9309617],
  heading: 0,
  description: 'Halliehurst, the Elkins summer house: dark red shingle walls on a rough stone base, two round towers with tall conical slate roofs, steep gables and chimneys, and a wide white-columned porch wrapping the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '7e4a42', trim: 'eeebe2', roof: '6c6e73', base: '9a927f', glass: '333c44', door: '4a2c22' },
  mat: { wall: 'wood_painted_shingle', roof: 'slate', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-12,-0.5,24,13,0] },
      h: 10.5,
      floors: [3,3.8,3.4],
      face: { style: 'victorian', bay: 2.8, w: 1.1, h: 0.55, frame: 'eeebe2', trim: 'eeebe2' },
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      courses: [1],
      base: { h: 3, out: 0.25 },
      roof: { type: 'hip', pitch: 44, over: 0.6 }
    },
    {
      of: { rect: [2,-3,16,13,0] },
      h: 11.5,
      floors: [3,4,4],
      face: { style: 'victorian', bay: 2.8, w: 1.1, h: 0.55, frame: 'eeebe2', trim: 'eeebe2' },
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      base: { h: 3, out: 0.25 },
      roof: { type: 'gable', pitch: 46, dir: 90, gableColor: '7e4a42', over: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[9,-10],[28,4.5],[22,12],[11,3.5],[6,4]], holes: [] },
      h: 8.6,
      floors: [3,2.8,2.8],
      face: { style: 'victorian', bay: 2.8, w: 1.1, h: 0.55, frame: 'eeebe2', trim: 'eeebe2' },
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      base: { h: 3, out: 0.25 },
      roof: { type: 'hip', pitch: 44, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-27.5,0,7,16,0] },
      h: 8,
      floors: [3,2.6,2.4],
      face: { style: 'victorian', bay: 2.8, w: 1.1, h: 0.55, frame: 'eeebe2', trim: 'eeebe2' },
      cornice: 'eaves',
      base: { h: 2.5 },
      roof: { type: 'hip', pitch: 42, over: 0.5 },
      y: 0.02
    },
    {
      of: { circle: [-6.5,4,4.8,14,0] },
      h: 13.2,
      floors: [3,3.4,3,2.8],
      face: { style: 'victorian', bay: 2.4, w: 0.9, h: 0.55, frame: 'eeebe2', trim: 'eeebe2', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      roof: { type: 'spire', rise: 7, over: 0.6, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [7,2.5,3.2,14,0] },
      h: 14.5,
      floors: [3,3.4,3,2.8],
      face: { style: 'victorian', bay: 2.4, w: 0.9, h: 0.55, frame: 'eeebe2', trim: 'eeebe2', rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      roof: { type: 'spire', rise: 5.5, over: 0.6, finial: 'ball' },
      y: 0.02
    },
    {
      of: { ring: [[-25,5],[-25,12.4],[-13,11],[-9,13.6],[-3,13.6],[2,11],[4,8],[13,5],[13,3],[-3,3]], holes: [] },
      h: 2.6,
      floors: 1,
      slot: 'base',
      color: '9a927f',
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.4, surround: 'none' },
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'column', at: [-24,11.9], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-20,11.5], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-16,11.1], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-12.5,11.2], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-9,13.1], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-6,13.1], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-3,13.1], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [-0.5,11.8], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [1.8,10.4], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [3.6,8], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [7.5,6.2], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    { t: 'column', at: [12,4.6], y: 2.6, h: 3.6, r: 0.2, order: 'doric' },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-25,6.3,12.8],[-13,6.3,11.6],[-13,7.4,5],[-25,7.4,5]],
        [[-25,6.25,12.8],[-25,6.25,5],[-13,6.25,5],[-13,6.25,11.6]],
        [[-25,6.25,12.8],[-13,6.25,11.6],[-13,6.3,11.6],[-25,6.3,12.8]],
        [[-13,6.3,11.6],[-9,6.3,14.2],[-10,7.4,7],[-13,7.4,5]],
        [[-13,6.25,11.6],[-13,6.25,5],[-10,6.25,7],[-9,6.25,14.2]],
        [[-13,6.25,11.6],[-9,6.25,14.2],[-9,6.3,14.2],[-13,6.3,11.6]],
        [[-9,6.3,14.2],[-3,6.3,14.2],[-5,7.4,7],[-10,7.4,7]],
        [[-9,6.25,14.2],[-10,6.25,7],[-5,6.25,7],[-3,6.25,14.2]],
        [[-9,6.25,14.2],[-3,6.25,14.2],[-3,6.3,14.2],[-9,6.3,14.2]],
        [[-3,6.3,14.2],[0,6.3,12.6],[-2,7.4,6],[-5,7.4,7]],
        [[-3,6.25,14.2],[-5,6.25,7],[-2,6.25,6],[0,6.25,12.6]],
        [[-3,6.25,14.2],[0,6.25,12.6],[0,6.3,12.6],[-3,6.3,14.2]],
        [[0,6.3,12.6],[2.6,6.3,11],[0,7.4,5],[-2,7.4,6]],
        [[0,6.25,12.6],[-2,6.25,6],[0,6.25,5],[2.6,6.25,11]],
        [[0,6.25,12.6],[2.6,6.25,11],[2.6,6.3,11],[0,6.3,12.6]],
        [[2.6,6.3,11],[4.6,6.3,8.6],[2,7.4,4],[0,7.4,5]],
        [[2.6,6.25,11],[0,6.25,5],[2,6.25,4],[4.6,6.25,8.6]],
        [[2.6,6.25,11],[4.6,6.25,8.6],[4.6,6.3,8.6],[2.6,6.3,11]],
        [[4.6,6.3,8.6],[13,6.3,5.4],[10,7.4,3],[2,7.4,4]],
        [[4.6,6.25,8.6],[2,6.25,4],[10,6.25,3],[13,6.25,5.4]],
        [[4.6,6.25,8.6],[13,6.25,5.4],[13,6.3,5.4],[4.6,6.3,8.6]]
      ]
    },
    { t: 'gable', mass: 0, edge: 0, u: 0.2, w: 5, h: 2, rise: 3.2, out: 0.4, window: true },
    { t: 'chimneys', at: [[-15,-1,19,2,1.2,0],[2,-3,21,1.8,1.4,0],[18,3,16,1.4,1.2,35]] },
    { t: 'steps', mass: 5, edge: 0, n: 6, w: 4, h: 2.6, out: 3 }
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
