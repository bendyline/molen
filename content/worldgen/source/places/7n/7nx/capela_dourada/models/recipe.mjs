// Capela Dourada: The Franciscan convent of Santo Antonio in Recife with the Golden Chapel: whitewashed wings with red tile roofs around a cloister, a church front with a curved pediment and belfry on the street, and beside it the richly scrolled three-storey front with green windows and iron balconies.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'capela_dourada',
  title: 'Capela Dourada',
  anchor: [-34.87749705,-8.06234046],
  heading: 21.80140949,
  description: 'The Franciscan convent of Santo Antonio in Recife with the Golden Chapel: whitewashed wings with red tile roofs around a cloister, a church front with a curved pediment and belfry on the street, and beside it the richly scrolled three-storey front with green windows and iron balconies.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.6,
    z: -25.2,
    step: 6,
    nx: 17,
    h: [1.9,1.2,0.6,-0.1,-0.6,-1,-1.3,-1.5,-1.2,-0.9,-0.5,-0.6,-1,-1.4,-1.9,-2.5,-3.1,0.9,0.5,-0.2,-0.8,-1.4,-1.7,-1.6,-1.4,-1.1,-0.7,-0.3,-0.2,-0.6,-1.1,-1.7,-2.3,-2.9,-0.3,-0.3,-0.9,-1.4,-1.6,-1.6,-1.4,-1.2,-0.9,-0.5,-0.1,0.3,-0.2,-0.8,-1.4,-2,-2.6,-1.5,-1.2,-1.5,-1.7,-1.7,-1.6,-1.4,-1.1,-0.8,-0.2,0.2,0.6,0.3,-0.4,-1.1,-1.8,-2.4,-2.4,-2.2,-2.2,-2.2,-2,-1.6,-1.3,-0.8,-0.1,0.4,0.8,0.9,0.8,0.1,-0.7,-1.5,-2.2,-3.3,-3.2,-3.2,-2.9,-2.3,-1.5,-0.8,-0.1,0.6,1.3,1.4,1.4,1.3,0.6,-0.2,-1.1,-2,-4.2,-4.1,-3.6,-3,-2.1,-1.2,-0.3,0.4,1.2,2.1,2.2,2,1.8,1.2,0.3,-0.7,-1.7,-4.5,-4.1,-3.6,-3,-2,-1.1,0,0.9,1.7,2.5,2.9,2.6,2.3,1.9,1,-0.1,-1.3,-4.6,-4.1,-3.6,-3,-2,-0.8,0.4,1.5,2.3,3,3.6,3.3,3,2.5,1.5,0.4,-0.8,-4.8,-4.2,-3.6,-2.7,-1.6,-0.3,0.9,2.1,2.8,3.5,4.1,4,3.4,2.8,2,0.8,-0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e7e3d8', trim: 'bdb6a6', roof: 'a5684c', base: 'a39d8f', glass: '2f3c40', door: '2f4a3c', gold: 'c9a24a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-23,-15.5,40,10.200000000000001,0] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [11,-16.05,28,9.100000000000001,0] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [4.5,4.75,15,32.5,0] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [19.5,-9.5,15,5,0] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [20,14.899999999999999,16,14.999999999999998,0] },
      h: 9.6,
      floors: [5,4.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [34.6,-4.6,15.200000000000003,14,0] },
      h: 12,
      floors: [6,6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'e7e3d8' }
    },
    {
      of: { rect: [35.2,12,14.399999999999999,19.200000000000003,0] },
      h: 13,
      floors: [4.6,4.4,4],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        frame: '36584a',
        trim: 'bdb6a6',
        surround: 'flat'
      },
      cornice: 'classical',
      corniceColor: 'bdb6a6',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: 'e7e3d8' },
      faces: {
        "1": {
          style: 'arched',
          bay: 3.6,
          w: 1.4,
          h: 0.66,
          sillAt: 0.08,
          head: 'segment',
          frame: '36584a',
          trim: 'bdb6a6',
          surround: 'flat'
        }
      }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 6,
      edge: 1,
      x: 9.6,
      w: 9.4,
      shape: [[0,1],[0.12,0.98],[0.22,0.82],[0.2,0.66],[0.42,0.56],[0.55,0.36],[0.82,0.32],[0.9,0.14],[1,0.1]],
      h: 5.6,
      thick: 0.6,
      color: 'e7e3d8',
      finial: 'cross'
    },
    { t: 'relief', mass: 6, edge: 1, x: 4.699999999999999, w: 0.55, y: 0, h: 13.2, d: 0.3, color: 'bdb6a6' },
    { t: 'relief', mass: 6, edge: 1, x: 7.8, w: 0.55, y: 0, h: 13.2, d: 0.3, color: 'bdb6a6' },
    { t: 'relief', mass: 6, edge: 1, x: 11.4, w: 0.55, y: 0, h: 13.2, d: 0.3, color: 'bdb6a6' },
    { t: 'relief', mass: 6, edge: 1, x: 14.5, w: 0.55, y: 0, h: 13.2, d: 0.3, color: 'bdb6a6' },
    { t: 'balcony', mass: 6, edge: 1, x: 9.6, w: 10.4, depth: 0.7, y: 4.55, color: '35393a' },
    { t: 'balcony', mass: 6, edge: 1, x: 9.6, w: 10.4, depth: 0.7, y: 8.95, color: '35393a' },
    {
      t: 'door',
      mass: 6,
      edge: 1,
      x: 9.6,
      w: 2,
      h: 3.6,
      head: 'segment',
      surround: 'bdb6a6',
      color: '36584a',
      hood: true
    },
    { t: 'finial', at: [42.5,16.7], y: 13, h: 1.6, kind: 'ball' },
    { t: 'finial', at: [42.5,7.1], y: 13, h: 1.6, kind: 'ball' },
    { t: 'front', mass: 5, edge: 1, shape: 'baroque', w: 12, h: 4.4, thick: 0.6, finial: 'cross', color: 'e7e3d8' },
    { t: 'door', mass: 5, edge: 1, x: 3, w: 2, h: 3.8, head: 'round', surround: 'bdb6a6', color: '36584a' },
    { t: 'door', mass: 5, edge: 1, x: 7, w: 2, h: 3.8, head: 'round', surround: 'bdb6a6', color: '36584a' },
    { t: 'door', mass: 5, edge: 1, x: 11, w: 2, h: 3.8, head: 'round', surround: 'bdb6a6', color: '36584a' },
    {
      t: 'tower',
      at: [39.4,-14.3],
      w: 5.4,
      h: 17.5,
      stages: [1.7,1],
      shrink: 0.96,
      belfry: { n: 1, w: 1.6, h: 0.62, head: 'round' },
      top: 'bell',
      topH: 4.4,
      topColor: 'b9b4a6',
      finial: 'cross'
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
