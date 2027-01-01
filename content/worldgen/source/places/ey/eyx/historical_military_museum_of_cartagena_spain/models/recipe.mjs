// Historical Military Museum of Cartagena: The Historical Military Museum of Cartagena in the eighteenth-century Royal Artillery Park: long two-storey ochre ranges with stone quoins and dressings under terracotta tile roofs round a rectangular parade court, with a stone gateway on the front facing the square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'historical_military_museum_of_cartagena_spain',
  title: 'Historical Military Museum of Cartagena',
  anchor: [-0.98561332,37.60466101],
  heading: 10.911,
  description: 'The Historical Military Museum of Cartagena in the eighteenth-century Royal Artillery Park: long two-storey ochre ranges with stone quoins and dressings under terracotta tile roofs round a rectangular parade court, with a stone gateway on the front facing the square.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'bd9268', trim: 'c9b99a', roof: 'a4664c', base: '9c8a70', door: '4a3424', glass: '30383c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [37.85,0,15.3,85,0] },
      h: 10.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        head: 'segment',
        frame: '5a5248',
        trim: 'c9b99a',
        rows: { "0": { head: 'flat', h: 0.45, sillAt: 0.34 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c9b99a',
      quoins: 'c9b99a',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [-6.9,0,28.3,85.1,0] },
      h: 10.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        head: 'segment',
        frame: '5a5248',
        trim: 'c9b99a',
        rows: { "0": { head: 'flat', h: 0.45, sillAt: 0.34 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c9b99a',
      quoins: 'c9b99a',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [18.8,-34.5,22.8,16,0] },
      h: 10.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        head: 'segment',
        frame: '5a5248',
        trim: 'c9b99a',
        rows: { "0": { head: 'flat', h: 0.45, sillAt: 0.34 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c9b99a',
      quoins: 'c9b99a',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [18.8,35.2,22.8,14.2,0] },
      h: 10.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        head: 'segment',
        frame: '5a5248',
        trim: 'c9b99a',
        rows: { "0": { head: 'flat', h: 0.45, sillAt: 0.34 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c9b99a',
      quoins: 'c9b99a',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-33.2,35.6,24.3,14,0] },
      h: 10.6,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        head: 'segment',
        frame: '5a5248',
        trim: 'c9b99a',
        rows: { "0": { head: 'flat', h: 0.45, sillAt: 0.34 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c9b99a',
      quoins: 'c9b99a',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [45.6,0,1.6,13,0] },
      y: 0.02,
      h: 12.4,
      floors: 2,
      color: 'c9b99a',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 1, w: 3.8, h: 5.4, head: 'round', surround: 'arch', color: '4a3424' },
    {
      t: 'turned',
      at: [46.9,-5],
      layers: [[0,0.5],[0.8,0.5],[0.85,0.36],[6.2,0.32],[6.3,0.46],[6.7,0.46]],
      color: 'd4c6a8',
      n: 10
    },
    {
      t: 'turned',
      at: [46.9,-2.9],
      layers: [[0,0.5],[0.8,0.5],[0.85,0.36],[6.2,0.32],[6.3,0.46],[6.7,0.46]],
      color: 'd4c6a8',
      n: 10
    },
    {
      t: 'turned',
      at: [46.9,2.9],
      layers: [[0,0.5],[0.8,0.5],[0.85,0.36],[6.2,0.32],[6.3,0.46],[6.7,0.46]],
      color: 'd4c6a8',
      n: 10
    },
    {
      t: 'turned',
      at: [46.9,5],
      layers: [[0,0.5],[0.8,0.5],[0.85,0.36],[6.2,0.32],[6.3,0.46],[6.7,0.46]],
      color: 'd4c6a8',
      n: 10
    },
    { t: 'box', at: [46.8,6.7,0], size: [1,0.8,11.4], color: 'd4c6a8' },
    { t: 'window', at: [46.42,0], deg: -90, y: 8, w: 1.8, h: 2.8, head: 'segment', frame: '5a5248' },
    { t: 'front', mass: 5, edge: 1, shape: 'triangle', w: 7, h: 2, thick: 0.6 }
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
