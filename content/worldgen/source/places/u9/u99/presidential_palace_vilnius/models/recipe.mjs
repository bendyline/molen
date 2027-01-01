// Presidential Palace, Vilnius: The Presidential Palace in Vilnius, rebuilt in Empire style by Vasily Stasov in 1824-1832: a long white palace under pale green metal roofs. The courtyard side has a gallery of eight columns on the main floor between two gabled end blocks; the side on the square has a taller middle block with an attic and low colonnades at both sides of it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidential_palace_vilnius',
  title: 'Presidential Palace, Vilnius',
  anchor: [25.2859642,54.6832049],
  heading: 210,
  description: 'The Presidential Palace in Vilnius, rebuilt in Empire style by Vasily Stasov in 1824-1832: a long white palace under pale green metal roofs. The courtyard side has a gallery of eight columns on the main floor between two gabled end blocks; the side on the square has a taller middle block with an attic and low colonnades at both sides of it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'ece8da', trim: 'f4f1e6', roof: '9bb3a5', base: 'b9b7ae', glass: '58656a', door: '4a3a30' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-9.1,14.3],[12.6,14.3],[12.6,-8.8],[9.8,-9],[9.8,-12],[-11.6,-11.6],[-11.5,-8.5],[-9.1,-8.5]] },
      h: 15.5,
      floors: [1.6,5.9,8],
      base: { h: 1.6, out: 0.1, color: 'b9b7ae' },
      courses: [2],
      courseColor: 'f4f1e6',
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: 0.9,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: { "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 } }
      },
      faces: {
        "0": {
          style: 'classical',
          bay: 4,
          w: 1.35,
          h: 0.44,
          lights: [2,3],
          surround: 'flat',
          trim: 'f4f1e6',
          frame: 'f2efe6',
          glass: '58656a',
          sillAt: 0.3,
          rows: { "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 } },
          n: 7,
          edge: 1.2
        },
        "4": {
          style: 'classical',
          bay: 4,
          w: 1.35,
          h: 0.44,
          lights: [2,3],
          surround: 'flat',
          trim: 'f4f1e6',
          frame: 'f2efe6',
          glass: '58656a',
          sillAt: 0.3,
          rows: { "0": { w: 0.9, h: 0.4, surround: 'none' }, "2": 'blank' },
          n: 5
        }
      },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.75,9.6,20.4,9,0] },
      y: 15.4,
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 9, over: 0.1 }
    },
    {
      of: { rect: [-0.9,-4,19.4,15.4,0] },
      y: 15.4,
      h: 2.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 9, over: 0.1 }
    },
    {
      of: { rect: [-19.6,1,20,19.4,0] },
      h: 14.2,
      floors: [1.6,5.9,8],
      base: { h: 1.6, out: 0.1, color: 'b9b7ae' },
      courses: [2],
      courseColor: 'f4f1e6',
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.9,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: {
          "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 },
          "2": { head: 'round', surround: 'arch', h: 0.36, sillAt: 0.22 }
        }
      },
      roof: { type: 'gable', dir: 0, pitch: 16, trim: 'f4f1e6', over: 0.4 }
    },
    {
      of: { rect: [19.8,0.9,14.6,19.6,0] },
      h: 14.2,
      floors: [1.6,5.9,8],
      base: { h: 1.6, out: 0.1, color: 'b9b7ae' },
      courses: [2],
      courseColor: 'f4f1e6',
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.9,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: {
          "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 },
          "2": { head: 'round', surround: 'arch', h: 0.36, sillAt: 0.22 }
        }
      },
      roof: { type: 'gable', dir: 0, pitch: 16, trim: 'f4f1e6', over: 0.4 }
    },
    {
      of: { ring: [[-39.8,14.1],[-23.8,14],[-28.8,-8.7],[-29,-18.1],[-42,-17.8],[-45.8,-17.8]] },
      h: 14.8,
      floors: [1.6,5.9,8],
      base: { h: 1.6, out: 0.1, color: 'b9b7ae' },
      courses: [2],
      courseColor: 'f4f1e6',
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.9,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: { "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 } }
      },
      roof: { type: 'gable', dir: 90, gables: [0,3], pitch: 17, trim: 'f4f1e6', over: 0.4 }
    },
    {
      of: { ring: [[26.7,13.9],[42.3,13.7],[42.5,-17.9],[26.6,-18.3]] },
      h: 14.8,
      floors: [1.6,5.9,8],
      base: { h: 1.6, out: 0.1, color: 'b9b7ae' },
      courses: [2],
      courseColor: 'f4f1e6',
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.9,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: { "0": { w: 0.9, h: 0.4, surround: 'none', lights: [2,1], sillAt: 0.3 } }
      },
      roof: { type: 'gable', dir: 90, gables: [0,2], pitch: 17, trim: 'f4f1e6', over: 0.4 }
    },
    {
      of: {
        ring: [[-45.8,-17.8],[-42,-17.8],[-42.3,-24.1],[-41.9,-34.2],[-52.7,-52.5],[-46.6,-55.8],[-53.8,-70],[-60.1,-66.5],[-57.6,-61.8],[-65.7,-57.5],[-49.9,-29],[-47.1,-22.4]]
      },
      h: 9,
      floors: 2,
      face: {
        style: 'classical',
        bay: 4,
        w: 1.35,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        trim: 'f4f1e6',
        frame: 'f2efe6',
        glass: '58656a',
        sillAt: 0.3,
        rows: {  }
      },
      base: { h: 0.8, color: 'b9b7ae' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, trim: 'f4f1e6', over: 0.4 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'd9d3c2',
      faces: [[[9.1,7.7,-12.09],[-10.9,7.7,-12.09],[-10.9,13.6,-12.09],[9.1,13.6,-12.09]]]
    },
    { t: 'column', at: [8.7,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [5.957,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [3.214,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [0.471,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [-2.272,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [-5.015,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [-7.758,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'column', at: [-10.501,-12.8], y: 7.6, h: 6.2, r: 0.46, order: 'ionic', color: 'f4f1e6' },
    { t: 'box', at: [-0.9,7.1,-12.7], size: [21.2,0.5,1.7], slot: 'trim', color: 'f4f1e6', deg: 0 },
    { t: 'box', at: [-0.9,13.8,-12.7], size: [21,1.7,1.6], slot: 'trim', color: 'f4f1e6', deg: 0 },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[7.95,8.3,-12.17],[6.65,8.3,-12.17],[6.65,10.7,-12.17],[6.91,11.22,-12.17],[7.17,11.337,-12.17],[7.43,11.337,-12.17],[7.69,11.22,-12.17],[7.95,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[5.21,8.3,-12.17],[3.91,8.3,-12.17],[3.91,10.7,-12.17],[4.17,11.22,-12.17],[4.43,11.337,-12.17],[4.69,11.337,-12.17],[4.95,11.22,-12.17],[5.21,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[2.47,8.3,-12.17],[1.17,8.3,-12.17],[1.17,10.7,-12.17],[1.43,11.22,-12.17],[1.69,11.337,-12.17],[1.95,11.337,-12.17],[2.21,11.22,-12.17],[2.47,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[-0.27,8.3,-12.17],[-1.57,8.3,-12.17],[-1.57,10.7,-12.17],[-1.31,11.22,-12.17],[-1.05,11.337,-12.17],[-0.79,11.337,-12.17],[-0.53,11.22,-12.17],[-0.27,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[-3.01,8.3,-12.17],[-4.31,8.3,-12.17],[-4.31,10.7,-12.17],[-4.05,11.22,-12.17],[-3.79,11.337,-12.17],[-3.53,11.337,-12.17],[-3.27,11.22,-12.17],[-3.01,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[-5.75,8.3,-12.17],[-7.05,8.3,-12.17],[-7.05,10.7,-12.17],[-6.79,11.22,-12.17],[-6.53,11.337,-12.17],[-6.27,11.337,-12.17],[-6.01,11.22,-12.17],[-5.75,10.7,-12.17]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[-8.49,8.3,-12.17],[-9.79,8.3,-12.17],[-9.79,10.7,-12.17],[-9.53,11.22,-12.17],[-9.27,11.337,-12.17],[-9.01,11.337,-12.17],[-8.75,11.22,-12.17],[-8.49,10.7,-12.17]]
      ]
    },
    { t: 'sheet', slot: 'trim', color: 'f4f1e6', faces: [[[-28.6,14.9,-18.5],[-42.2,14.9,-18.5],[-35.4,17.4,-18.5]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'ece8da',
      faces: [[[-30.3,15.25,-18.57],[-40.5,15.25,-18.57],[-35.4,16.75,-18.57]]]
    },
    { t: 'sheet', slot: 'trim', color: 'f4f1e6', faces: [[[42.3,14.9,-18.65],[26.5,14.9,-18.65],[34.4,17.4,-18.65]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'ece8da',
      faces: [[[40.6,15.25,-18.72],[28.2,15.25,-18.72],[34.4,16.75,-18.72]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f4f1e6',
      faces: [[[-31.4,7.7,-18.22],[-39.4,7.7,-18.22],[-39.4,13.2,-18.22],[-31.4,13.2,-18.22]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '58656a',
      faces: [
        [[-32.7,8.6,-18.3],[-38.1,8.6,-18.3],[-38.1,9,-18.3],[-37.56,10.56,-18.3],[-37.02,11.08,-18.3],[-36.48,11.383,-18.3],[-35.94,11.547,-18.3],[-35.4,11.6,-18.3],[-34.86,11.547,-18.3],[-34.32,11.383,-18.3],[-33.78,11.08,-18.3],[-33.24,10.56,-18.3],[-32.7,9,-18.3]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f4f1e6',
      faces: [
        [[-32.7,9,-18.34],[-32.2,9,-18.34],[-32.84,10.86,-18.34],[-33.24,10.56,-18.34]],
        [[-33.24,10.56,-18.34],[-32.84,10.86,-18.34],[-33.48,11.48,-18.34],[-33.78,11.08,-18.34]],
        [[-33.78,11.08,-18.34],[-33.48,11.48,-18.34],[-34.12,11.841,-18.34],[-34.32,11.383,-18.34]],
        [[-34.32,11.383,-18.34],[-34.12,11.841,-18.34],[-34.76,12.037,-18.34],[-34.86,11.547,-18.34]],
        [[-34.86,11.547,-18.34],[-34.76,12.037,-18.34],[-35.4,12.1,-18.34],[-35.4,11.6,-18.34]],
        [[-35.4,11.6,-18.34],[-35.4,12.1,-18.34],[-36.04,12.037,-18.34],[-35.94,11.547,-18.34]],
        [[-35.94,11.547,-18.34],[-36.04,12.037,-18.34],[-36.68,11.841,-18.34],[-36.48,11.383,-18.34]],
        [[-36.48,11.383,-18.34],[-36.68,11.841,-18.34],[-37.32,11.48,-18.34],[-37.02,11.08,-18.34]],
        [[-37.02,11.08,-18.34],[-37.32,11.48,-18.34],[-37.96,10.86,-18.34],[-37.56,10.56,-18.34]],
        [[-37.56,10.56,-18.34],[-37.96,10.86,-18.34],[-38.6,9,-18.34],[-38.1,9,-18.34]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'f4f1e6',
      faces: [
        [[-34,8.6,-18.36],[-34.2,8.6,-18.36],[-34.2,11.4,-18.36],[-34,11.4,-18.36]],
        [[-36.6,8.6,-18.36],[-36.8,8.6,-18.36],[-36.8,11.4,-18.36],[-36.6,11.4,-18.36]],
        [[-32.7,9.6,-18.36],[-38.1,9.6,-18.36],[-38.1,9.75,-18.36],[-32.7,9.75,-18.36]]
      ]
    },
    { near: 1, t: 'portico', mass: 5, edge: 3, w: 6.6, depth: 2.6, y: 0.5, h: 5.4, n: 4, r: 0.3, order: 'doric', ped: 0 },
    {
      near: 1,
      t: 'sheet',
      slot: 'door',
      color: '4a3a30',
      faces: [[[-33.8,0.6,-18.2],[-37,0.6,-18.2],[-37,4.2,-18.2],[-33.8,4.2,-18.2]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'b03a34',
      faces: [[[0.95,16.2,14.42],[2.55,16.2,14.42],[2.55,17.4,14.42],[1.75,18.2,14.42],[0.95,17.4,14.42]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f4f1e6',
      faces: [[[-8.05,7.3,14.46],[11.55,7.3,14.46],[11.55,7.7,14.46],[-8.05,7.7,14.46]]]
    },
    { t: 'sheet', slot: 'trim', color: 'f4f1e6', faces: [[[-39.7,14.9,14.6],[-23.9,14.9,14.6],[-31.8,17.4,14.6]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'ece8da',
      faces: [[[-38,15.25,14.67],[-25.6,15.25,14.67],[-31.8,16.75,14.67]]]
    },
    { t: 'sheet', slot: 'trim', color: 'f4f1e6', faces: [[[26.8,14.9,14.4],[42.2,14.9,14.4],[34.5,17.4,14.4]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'ece8da',
      faces: [[[28.5,15.25,14.47],[40.5,15.25,14.47],[34.5,16.75,14.47]]]
    },
    { t: 'box', at: [-16.5,6.3,12.3], size: [14.6,0.9,3], slot: 'trim', color: 'f4f1e6', deg: 0 },
    { t: 'box', at: [-16.5,0,12.4], size: [14.6,1,3], slot: 'base', color: 'b9b7ae', deg: 0 },
    { near: 1, t: 'column', at: [-23.2,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [-20.52,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [-17.84,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [-15.16,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [-12.48,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [-9.8,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'boxes', slot: 'trim', color: 'dedacb', at: [[-16.5,7.2,13.6,14.6,0.8,0.14,0]] },
    { t: 'box', at: [19.7,6.3,12.3], size: [14,0.9,3], slot: 'trim', color: 'f4f1e6', deg: 0 },
    { t: 'box', at: [19.7,0,12.4], size: [14,1,3], slot: 'base', color: 'b9b7ae', deg: 0 },
    { near: 1, t: 'column', at: [13.3,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [15.86,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [18.42,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [20.98,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [23.54,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'column', at: [26.1,13.3], y: 1, h: 5.3, r: 0.38, order: 'doric', color: 'f4f1e6' },
    { near: 1, t: 'boxes', slot: 'trim', color: 'dedacb', at: [[19.7,7.2,13.6,14,0.8,0.14,0]] },
    {
      near: 1,
      t: 'chimneys',
      at: [[-26,0,19,1.3,0.9],[-15,0,19,1.3,0.9],[16,0,19,1.3,0.9],[25,0,19,1.3,0.9],[38,4,19.4,1.3,0.9],[-36,4,19.4,1.3,0.9]],
      color: 'f4f1e6',
      slot: 'trim',
      from: 14,
      pots: 0
    },
    { t: 'flag', at: [1.75,19,11], h: 8, color: 'd9b53a' },
    {
      t: 'gate',
      at: [43.6,-21.4],
      deg: 90,
      w: 7,
      h: 7.2,
      thick: 2.2,
      color: 'ece8da',
      cornice: 'classical',
      arches: [{"w":2.6,"h":5}]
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
