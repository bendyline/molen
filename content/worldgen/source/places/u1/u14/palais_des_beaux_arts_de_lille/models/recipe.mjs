// Palais des Beaux-Arts de Lille: A museum of 1892 in Lille with a Belle Epoque front: tall arched windows between paired columns, steep slate pavilion roofs with iron cresting and two small domed towers at the ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palais_des_beaux_arts_de_lille',
  title: 'Palais des Beaux-Arts de Lille',
  anchor: [3.062844,50.63044433],
  heading: -49.236,
  description: 'A museum of 1892 in Lille with a Belle Epoque front: tall arched windows between paired columns, steep slate pavilion roofs with iron cresting and two small domed towers at the ends.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.2,
    z: -50.2,
    step: 6,
    nx: 19,
    h: [-1,-0.9,-0.8,-0.8,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-1.1,-1.2,-1.3,-1.4,-1,-0.9,-0.8,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.7,-0.9,-1,-1.1,-1.2,-1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.4,-0.5,-0.7,-0.7,-0.8,-0.9,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.2,-0.3,-0.3,-0.4,-0.5,-0.5,-0.6,-1,-0.9,-0.9,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,-0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.1,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,-0.1,0.1,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.1,0.3,0.4,0.4,0.5,0.5,0.5,0.5,0.4,-1.2,-1.1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.2,0.3,0.4,0.5,0.6,0.6,0.7,0.6,0.6,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.5,0.6,0.7,0.7,0.7,0.8,0.8,-1.3,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,0.8,0.9,0.9,-1.3,-1.2,-1.1,-0.9,-0.8,-0.6,-0.4,-0.2,-0.1,0.1,0.3,0.4,0.5,0.6,0.7,0.8,0.9,0.9,1,-1.4,-1.3,-1.2,-1.1,-0.9,-0.6,-0.4,-0.3,-0.1,0,0.2,0.4,0.5,0.6,0.7,0.8,0.9,1,1,-1.4,-1.4,-1.3,-1.1,-1,-0.7,-0.5,-0.3,-0.2,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1,1.1,-1.5,-1.4,-1.4,-1.2,-1,-0.9,-0.6,-0.4,-0.2,-0.1,0.1,0.3,0.4,0.5,0.6,0.8,0.9,1,1.1,-1.5,-1.5,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0,0.2,0.3,0.4,0.6,0.8,0.9,1,1,-1.7,-1.6,-1.6,-1.5,-1.3,-1.2,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,0.7,0.8,0.9,1,-1.8,-1.7,-1.7,-1.6,-1.4,-1.3,-1.1,-0.8,-0.6,-0.4,-0.2,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9]
  }
};

const design = {
  tone: { wall: 'ddcfb2', trim: 'e4d8bd', roof: '6d7580', base: 'c5b697', glass: '3b444b', door: '4d3a2a', metal: '59626a' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0.2,-30.6,36.4,17.2,0] },
      h: 22.6,
      floors: [9.4,13.2],
      face: {
        style: 'arched',
        bay: 6.9,
        w: 3.1,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 6.9,
          w: 3.1,
          h: 0.78,
          sillAt: 0.12,
          lights: [3,5],
          surround: 'arch',
          rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' }, "1": null }
        }
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 62, over: 0, top: 12, crest: true }
    },
    {
      of: { rect: [-27.2,-34.2,19.2,20.4,0] },
      h: 23,
      floors: [9.4,13.6],
      face: {
        style: 'arched',
        bay: 99,
        w: 3.8,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 99,
          w: 3.1,
          h: 0.78,
          sillAt: 0.12,
          lights: [3,5],
          surround: 'arch',
          rows: { "0": null, "1": null },
          n: 1
        }
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 66, over: 0, top: 16, crest: true }
    },
    {
      of: { rect: [27,-34.2,19.2,20.4,0] },
      h: 23,
      floors: [9.4,13.6],
      face: {
        style: 'arched',
        bay: 99,
        w: 3.8,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 99,
          w: 3.1,
          h: 0.78,
          sillAt: 0.12,
          lights: [3,5],
          surround: 'arch',
          rows: { "0": null, "1": null },
          n: 1
        }
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 66, over: 0, top: 16, crest: true }
    },
    {
      of: { circle: [-41.4,-29.9,6.4,8,22.5] },
      y: 0.02,
      h: 21.4,
      floors: [9.4,12],
      face: {
        style: 'arched',
        bay: 99,
        w: 2.4,
        h: 0.78,
        sillAt: 0.12,
        lights: [2,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'dome', rise: 7, slot: 'roof', color: '6d7580', finial: false }
    },
    {
      of: { circle: [41.5,-29.8,6.4,8,22.5] },
      y: 0.02,
      h: 21.4,
      floors: [9.4,12],
      face: {
        style: 'arched',
        bay: 99,
        w: 2.4,
        h: 0.78,
        sillAt: 0.12,
        lights: [2,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'dome', rise: 7, slot: 'roof', color: '6d7580', finial: false }
    },
    {
      of: { rect: [-27.4,-1.8,15.4,44.6,0] },
      h: 16.6,
      floors: [9.4,7.2],
      face: { style: 'arched', bay: 5.6, w: 2, h: 0.5, sillAt: 0.2, lights: [2,3], surround: 'arch', rows: { "1": null } },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'shed', down: 180, rise: 3.6, over: 0.1, slot: 'roof2', color: 'a9b9c0' }
    },
    {
      of: { rect: [27.6,-1.8,15.4,44.6,0] },
      h: 16.6,
      floors: [9.4,7.2],
      face: { style: 'arched', bay: 5.6, w: 2, h: 0.5, sillAt: 0.2, lights: [2,3], surround: 'arch', rows: { "1": null } },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 3.6, over: 0.1, slot: 'roof2', color: 'a9b9c0' }
    },
    {
      of: { rect: [0.1,2.4,39.6,49,0] },
      h: 19.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 20, over: 0, slot: 'glass', color: '93a7ae', maxGable: 50 }
    },
    {
      of: { rect: [-28.1,32.3,18.4,24.2,0] },
      h: 21,
      floors: [9.4,11.6],
      face: {
        style: 'arched',
        bay: 99,
        w: 3.8,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      faces: {  },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 62, over: 0, top: 12.4, crest: true }
    },
    {
      of: { rect: [28.2,32.3,18.4,24.2,0] },
      h: 21,
      floors: [9.4,11.6],
      face: {
        style: 'arched',
        bay: 99,
        w: 3.8,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } },
        n: 1
      },
      faces: {  },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 62, over: 0, top: 12.4, crest: true }
    },
    {
      of: { rect: [0,34,38,15.4,0] },
      h: 19.6,
      floors: [9.4,10.2],
      face: {
        style: 'arched',
        bay: 6.9,
        w: 3.1,
        h: 0.78,
        sillAt: 0.12,
        lights: [3,5],
        surround: 'arch',
        rows: { "0": { style: 'arched', bay: 6.9, w: 2.4, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 50, over: 0, top: 7 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 2, x: 36.65, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 34.949999999999996, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 29.689999999999998, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 27.989999999999995, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 22.729999999999997, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 21.029999999999994, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 15.769999999999998, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 14.069999999999999, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 8.809999999999997, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 7.109999999999998, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 1.85, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 0.15000000000000002, y: 9.6, w: 0.9, h: 12.2, d: 0.5, color: 'e4d8bd', near: 1 },
    { t: 'column', at: [-16.3,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-11.129999999999999,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-9.43,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-4.209999999999999,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-2.5099999999999993,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [2.7099999999999986,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [4.409999999999998,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [9.63,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [11.33,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [16.500000000000004,-40], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'gable', mass: 0, edge: 2, x: 32.300000000000004, w: 6, h: 0.5, rise: 1.6, out: 0.7, near: 1 },
    { t: 'gable', mass: 0, edge: 2, x: 25.34, w: 6, h: 0.5, rise: 2, out: 0.7, near: 1 },
    { t: 'gable', mass: 0, edge: 2, x: 18.38, w: 6, h: 0.5, rise: 1.6, out: 0.7, near: 1 },
    { t: 'gable', mass: 0, edge: 2, x: 11.42, w: 6, h: 0.5, rise: 2, out: 0.7, near: 1 },
    { t: 'gable', mass: 0, edge: 2, x: 4.46, w: 6, h: 0.5, rise: 1.6, out: 0.7, near: 1 },
    { t: 'window', mass: 0, edge: 2, x: 32.3, y: 10.6, w: 3.2, h: 9.8, head: 'round', lights: [3,5], surround: 'arch' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 25.339999999999996,
      y: 10.6,
      w: 3.2,
      h: 9.8,
      head: 'round',
      lights: [3,5],
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 18.379999999999995,
      y: 10.6,
      w: 3.2,
      h: 9.8,
      head: 'round',
      lights: [3,5],
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 11.419999999999998,
      y: 10.6,
      w: 3.2,
      h: 9.8,
      head: 'round',
      lights: [3,5],
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.459999999999997,
      y: 10.6,
      w: 3.2,
      h: 9.8,
      head: 'round',
      lights: [3,5],
      surround: 'arch'
    },
    { t: 'window', mass: 1, edge: 2, y: 10.6, w: 4, h: 10, head: 'round', lights: [3,5], surround: 'arch' },
    { t: 'window', mass: 2, edge: 2, y: 10.6, w: 4, h: 10, head: 'round', lights: [3,5], surround: 'arch' },
    { t: 'relief', mass: 0, edge: 2, y: 9.4, w: 36, h: 0.5, d: 1.4, near: 1 },
    { t: 'relief', mass: 0, edge: 2, y: 21.2, w: 36, h: 0.9, d: 1.3, near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 2, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 3.8, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 6.199999999999999, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 13, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 15.399999999999999, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 17.2, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 2, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 3.8, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 6.199999999999999, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 13, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 15.399999999999999, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    { t: 'relief', mass: 2, edge: 2, x: 17.2, y: 9.6, w: 0.95, h: 12.4, d: 0.6, color: 'e4d8bd', near: 1 },
    {
      t: 'column',
      at: [-30.599999999999998,-45.3],
      y: 9.8,
      h: 12,
      r: 0.52,
      order: 'corinthian',
      color: 'e4d8bd',
      near: 2
    },
    { t: 'column', at: [-23.8,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-32.8,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [-21.6,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [23.6,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [30.4,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [21.4,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'column', at: [32.6,-45.3], y: 9.8, h: 12, r: 0.52, order: 'corinthian', color: 'e4d8bd', near: 2 },
    { t: 'front', mass: 1, edge: 2, shape: 'arch', w: 9, h: 2.6, thick: 1.2, color: 'ddcfb2', near: 0 },
    { t: 'relief', mass: 1, edge: 2, y: 9.4, w: 15, h: 0.5, d: 1.6, near: 1 },
    { t: 'relief', mass: 1, edge: 2, y: 21.6, w: 14.4, h: 0.9, d: 1.5, near: 1 },
    { t: 'door', mass: 1, edge: 2, w: 2.8, h: 5.4, head: 'round', steps: 3, surround: 'arch', near: 1 },
    { t: 'front', mass: 2, edge: 2, shape: 'arch', w: 9, h: 2.6, thick: 1.2, color: 'ddcfb2', near: 0 },
    { t: 'relief', mass: 2, edge: 2, y: 9.4, w: 15, h: 0.5, d: 1.6, near: 1 },
    { t: 'relief', mass: 2, edge: 2, y: 21.6, w: 14.4, h: 0.9, d: 1.5, near: 1 },
    { t: 'door', mass: 2, edge: 2, w: 2.8, h: 5.4, head: 'round', steps: 3, surround: 'arch', near: 1 },
    { t: 'dormers', mass: 0, edge: 2, n: 1, w: 3, h: 3.8, in: 0.1, rise: 1.6, slot: 'wall', roof: 'round' },
    {
      t: 'turned',
      at: [-41.4,-29.9],
      n: 8,
      slot: 'trim',
      color: 'cfc4ab',
      layers: [[28,1.5],[28.7,1.5],[28.7,1.05],[31.6,1.05],[31.8,1.4],[32.2,1.35],[33.6,0.5],[36,0.06]]
    },
    {
      t: 'turned',
      at: [41.5,-29.8],
      n: 8,
      slot: 'trim',
      color: 'cfc4ab',
      layers: [[28,1.5],[28.7,1.5],[28.7,1.05],[31.6,1.05],[31.8,1.4],[32.2,1.35],[33.6,0.5],[36,0.06]]
    },
    { t: 'balustrade', mass: 1, edges: [1,2,3], near: 2 },
    { t: 'balustrade', mass: 2, edges: [1,2,3], near: 2 },
    { t: 'balustrade', mass: 3, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 4, edges: 'all', near: 2 },
    { t: 'balustrade', mass: 8, edges: [0,1,3], near: 2 },
    { t: 'balustrade', mass: 9, edges: [0,1,3], near: 2 },
    { t: 'statue', at: [-17.2,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [-10.28,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [-3.3599999999999994,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [3.5599999999999987,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [10.48,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [17.400000000000002,-39.6], y: 23.2, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [-36.2,-44], y: 23.6, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [-18.4,-44], y: 23.6, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [18.2,-44], y: 23.6, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 },
    { t: 'statue', at: [36,-44], y: 23.6, h: 2.2, pedestal: [0.7,0.5], color: 'cfc4ab', near: 2 }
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
