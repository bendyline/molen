// Krameramtsstuben: The Krameramtsstuben at Krayenkamp 10 in Hamburg: two timber-framed brick houses with gables on the street and, reached by a passage under the left one, a narrow alley between two rows of small 17th-century dwellings under red pantile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'krameramtsstuben',
  title: 'Krameramtsstuben',
  anchor: [9.98024311,53.54795177],
  heading: 41.424,
  description: 'The Krameramtsstuben at Krayenkamp 10 in Hamburg: two timber-framed brick houses with gables on the street and, reached by a passage under the left one, a narrow alley between two rows of small 17th-century dwellings under red pantile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '84594c', roof: 'b06a4c', trim: '463630' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-25.423,-7.532],[-24.603,-3.351],[-19.92,-2.95],[-19.35,-6.6]] },
      h: 4.75,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      grow: 0
    },
    {
      of: { ring: [[-25.746,-9.18],[-25.692,-8.906],[-18.62,-8.9],[-18.7,-9.25]] },
      h: 2.75,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      grow: -0.045
    },
    {
      of: { ring: [[-25.966,-9.158],[-24.83,-3.368],[-19.92,-2.95],[-18.7,-9.25]] },
      h: 4.75,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 47,
        dir: 78.9,
        over: 0.35,
        verge: 'board',
        trim: '463630',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 2.75,
      grow: 0
    },
    {
      of: { ring: [[-24.585,-3.311],[-26.095,2.981],[-19.2,2.8],[-18.6,-2.85]] },
      h: 4.75,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      grow: -0.135
    },
    {
      of: { ring: [[-24.799,-3.362],[-26.309,2.929],[-19.2,2.8],[-18.6,-2.85]] },
      h: 2.9000000000000004,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 47,
        dir: 103.5,
        over: 0.35,
        verge: 'board',
        trim: '463630',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 4.75,
      grow: 0
    },
    {
      of: { rect: [-23.691,-6.496,2.7,3.5,78.9] },
      h: 2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 46,
        dir: 168.9,
        over: 0.28,
        verge: 'board',
        trim: '463630',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 7.1,
      grow: 0
    },
    {
      of: { rect: [-24.069,0.752,4.9,3.7,103.5] },
      h: 2.75,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 50,
        dir: 193.5,
        over: 0.3,
        verge: 'board',
        trim: '463630',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 7.2,
      grow: 0
    },
    {
      of: { ring: [[-18.6,-2.85],[-11.53,-2.27],[-11.46,2.39],[-19.2,2.8]] },
      h: 5.6,
      floors: [2.6,2.7],
      cornice: 'none',
      base: { h: 0.35, out: 0.04, color: '6f665d' },
      color: '84594c',
      face: {
        style: 'cottage',
        bay: 1.3,
        w: 1.02,
        h: 0.5,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'f3f1ea',
        trim: 'd3cab5',
        glass: '39444a',
        rows: { "0": { n: 1 } }
      },
      timber: { color: '74352f', gap: 1.3, w: 0.15, braces: 'ends', d: 0.06 },
      roof: {
        type: 'gable',
        pitch: 47,
        dir: 0,
        over: 0.3,
        verge: 'board',
        trim: '74352f',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      grow: -0.315
    },
    {
      of: { ring: [[11.37,-2.85],[-11.5,-2.27],[-11.44,2.39],[11.47,1.56]] },
      h: 5.3,
      floors: [2.6,2.7],
      cornice: 'none',
      base: { h: 0.35, out: 0.04, color: '6f665d' },
      color: '84594c',
      face: {
        style: 'cottage',
        bay: 1.3,
        w: 1.02,
        h: 0.5,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'f3f1ea',
        trim: 'd3cab5',
        glass: '39444a'
      },
      timber: { color: 'd3cab5', gap: 1.3, w: 0.15, braces: 'ends', d: 0.06 },
      roof: {
        type: 'gable',
        pitch: 48,
        dir: -1,
        over: 0.3,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      grow: -0.36
    },
    {
      of: { ring: [[-5.5,-5.96],[11.35,-6.62],[11.31,-12.02],[-5.7,-10.45]] },
      h: 5.3,
      floors: [2.6,2.7],
      cornice: 'none',
      base: { h: 0.35, out: 0.04, color: '6f665d' },
      color: '84594c',
      face: {
        style: 'cottage',
        bay: 1.3,
        w: 1.02,
        h: 0.5,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'f3f1ea',
        trim: 'd3cab5',
        glass: '39444a'
      },
      timber: { color: 'd3cab5', gap: 1.3, w: 0.15, braces: 'ends', d: 0.06 },
      roof: {
        type: 'gable',
        pitch: 46,
        dir: -4,
        over: 0.3,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      grow: -0.405
    },
    {
      of: { ring: [[-14.76,-5.6],[-5.5,-5.96],[-5.7,-10.45],[-14.98,-9.64]] },
      h: 5.9,
      floors: [2.8,3.1],
      cornice: 'none',
      base: { h: 0.35, out: 0.04, color: '6f665d' },
      color: '84594c',
      face: {
        style: 'cottage',
        bay: 1.3,
        w: 1.02,
        h: 0.5,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'f3f1ea',
        trim: '74352f',
        glass: '39444a'
      },
      timber: { color: '74352f', gap: 1.3, w: 0.15, braces: 'ends', d: 0.06 },
      roof: {
        type: 'gable',
        pitch: 46,
        dir: -3,
        over: 0.3,
        verge: 'board',
        trim: '74352f',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      grow: -0.45
    },
    {
      of: { rect: [-10.21,-6.979,3.1,2.9,-2.24] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 44,
        dir: 87.76,
        over: 0.24,
        verge: 'board',
        trim: '74352f',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5.6,
      grow: 0
    },
    {
      of: { rect: [-2.616,-7.276,2.3,2.9,-2.24] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'hip',
        pitch: 44,
        dir: 87.76,
        over: 0.24,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [2.38,-7.471,2.3,2.9,-2.24] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'hip',
        pitch: 44,
        dir: 87.76,
        over: 0.24,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [7.576,-7.675,2.3,2.9,-2.24] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'hip',
        pitch: 44,
        dir: 87.76,
        over: 0.24,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [8.201,-1.569,2.3,2.9,178.55] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'hip',
        pitch: 44,
        dir: 268.55,
        over: 0.24,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [2.603,-1.428,2.6,2.9,178.55] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 44,
        dir: 268.55,
        over: 0.24,
        verge: 'board',
        trim: '74352f',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [-2.995,-1.286,2.3,2.9,178.55] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'hip',
        pitch: 44,
        dir: 268.55,
        over: 0.24,
        verge: 'board',
        trim: 'd3cab5',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    },
    {
      of: { rect: [-8.593,-1.144,2.6,2.9,178.55] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '84594c',
      roof: {
        type: 'gable',
        pitch: 44,
        dir: 268.55,
        over: 0.24,
        verge: 'board',
        trim: '74352f',
        color: 'b06a4c',
        gableColor: '84594c'
      },
      y: 5,
      grow: 0
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 0.63,
      y: 0.75,
      w: 0.86,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.6,
      y: 0.75,
      w: 0.86,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.5700000000000003,
      y: 0.75,
      w: 0.86,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.54,
      y: 0.75,
      w: 0.86,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.452,4.55,-6.227,5.8500000000000005,0.2,0.12,78.9],[-25.452,7.25,-6.227,5.8500000000000005,0.2,0.12,78.9]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.976,4.75,-9.003,0.2,2.5000000000000004,0.12,78.9],[-25.795,4.75,-8.08,0.2,2.5000000000000004,0.12,78.9],[-25.614,4.75,-7.158,0.2,2.5000000000000004,0.12,78.9],[-25.433,4.75,-6.236,0.2,2.5000000000000004,0.12,78.9],[-25.252,4.75,-5.313,0.2,2.5000000000000004,0.12,78.9],[-25.071,4.75,-4.391,0.2,2.5000000000000004,0.12,78.9],[-24.89,4.75,-3.468,0.2,2.5000000000000004,0.12,78.9]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 0.62,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 1.56,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 2.5,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 3.44,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 4.38,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 5.319999999999999,
      y: 3.3,
      w: 0.72,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.438,0,-7.508,0.17,4.65,0.14,78.9],[-25.242,0,-6.507,0.17,4.65,0.14,78.9],[-25.055,0,-5.556,0.17,4.65,0.14,78.9],[-24.869,0,-4.604,0.17,4.65,0.14,78.9],[-24.668,0,-3.583,0.17,4.65,0.14,78.9],[-25.048,3.62,-5.516,4.2,0.17,0.14,78.9],[-25.048,0.55,-5.516,4.2,0.16,0.14,78.9]],
      slot: 'trim',
      near: 1
    },
    { t: 'boxes', color: 'f3f1ea', at: [[-25.126,2.05,-5.501,4,0.12,0.12,78.9]], slot: 'trim', near: 2 },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.776,0,-9.073,0.26,2.95,0.4,78.9],[-25.483,0,-7.581,0.22,2.95,0.4,78.9],[-25.63,2.72,-8.327,1.5,0.24,0.4,78.9]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 0.88,
      y: 0.3,
      w: 1.2,
      h: 0.72,
      head: 'round',
      surround: 'flat',
      lights: [4,1],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 0.75,
      y: 0.62,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [3,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 1.95,
      y: 0.62,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [3,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.672,7.15,-7.401,0.16,1.95,0.1,78.9],[-25.428,7.15,-6.155,0.16,1.95,0.1,78.9],[-25.183,7.15,-4.909,0.16,1.95,0.1,78.9],[-25.438,7.1,-6.153,2.7,0.17,0.12,78.9],[-25.438,8.95,-6.153,2.7,0.17,0.12,78.9]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '463630', lines: [[[-25.467,9.1,-6.147],[-25.467,10.35,-6.147],0.07]], near: 1 },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 2.33,
      y: 0.75,
      w: 1.36,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [6,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 3.88,
      y: 0.75,
      w: 1.36,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [6,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 5.430000000000001,
      y: 0.75,
      w: 1.36,
      h: 2.75,
      head: 'flat',
      surround: 'flat',
      lights: [6,6],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.607,4.55,-0.25,6.37,0.2,0.12,103.5],[-25.607,7.3999999999999995,-0.25,6.37,0.2,0.12,103.5]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-24.865,4.75,-3.255,0.2,2.65,0.12,103.5],[-25.241,4.75,-1.689,0.2,2.65,0.12,103.5],[-25.596,4.75,-0.211,0.2,2.65,0.12,103.5],[-25.953,4.75,1.277,0.2,2.65,0.12,103.5],[-26.315,4.75,2.784,0.2,2.65,0.12,103.5]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 0.95,
      y: 1.25,
      w: 1.32,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 2.5,
      y: 1.25,
      w: 1.32,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 4.03,
      y: 1.25,
      w: 1.32,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 5.57,
      y: 1.25,
      w: 1.32,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-24.623,0,-3.237,0.18,4.65,0.14,103.5],[-24.938,0,-1.925,0.18,4.65,0.14,103.5],[-25.339,0,-0.252,0.18,4.65,0.14,103.5],[-25.697,0,1.235,0.18,4.65,0.14,103.5],[-26.084,0,2.85,0.18,4.65,0.14,103.5],[-25.358,3.62,-0.174,6.4,0.17,0.14,103.5],[-25.51,0.55,0.458,5,0.16,0.14,103.5]],
      slot: 'trim',
      near: 1
    },
    { t: 'boxes', color: 'f3f1ea', at: [[-25.588,2.05,0.439,4.7,0.12,0.12,103.5]], slot: 'trim', near: 2 },
    {
      t: 'door',
      mass: 3,
      edge: 0,
      x: 0.78,
      w: 1.02,
      h: 2.3,
      color: '2f4438',
      surround: 'flat',
      trim: '2f4438',
      lights: [2,3]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 0.78,
      y: 2.5,
      w: 1.1,
      h: 0.75,
      head: 'round',
      surround: 'flat',
      lights: [5,1],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 6,
      edge: 0,
      x: 0.95,
      y: 0.85,
      w: 1.25,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 6,
      edge: 0,
      x: 2.45,
      y: 0.85,
      w: 1.25,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 6,
      edge: 0,
      x: 3.95,
      y: 0.85,
      w: 1.25,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 6,
      edge: 0,
      x: 2.45,
      y: 3.15,
      w: 0.85,
      h: 1.25,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'f3f1ea',
      trim: 'f3f1ea'
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.334,7.4,-1.989,0.18,2.4,0.1,103.5],[-25.712,7.4,-0.414,0.18,2.4,0.1,103.5],[-26.062,7.4,1.045,0.18,2.4,0.1,103.5],[-26.44,7.4,2.62,0.18,2.4,0.1,103.5],[-25.897,7.35,0.313,4.9,0.2,0.14,103.5],[-25.897,9.75,0.313,4.9,0.2,0.14,103.5]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '463630',
      lines: [
        [[-25.461,10,-1.588],[-25.741,11.5,-0.421],0.07],
        [[-26.372,10,2.205],[-26.091,11.5,1.038],0.07],
        [[-25.776,9.95,-0.275],[-25.776,11.9,-0.275],0.07],
        [[-26.056,9.95,0.892],[-26.056,11.9,0.892],0.07]
      ],
      near: 1
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-25.752,4.35,-8.69,0.16,0.2,0.42,78.9],[-25.559,4.35,-7.709,0.16,0.2,0.42,78.9],[-25.367,4.35,-6.728,0.16,0.2,0.42,78.9],[-25.174,4.35,-5.746,0.16,0.2,0.42,78.9],[-24.982,4.35,-4.765,0.16,0.2,0.42,78.9],[-24.789,4.35,-3.784,0.16,0.2,0.42,78.9]],
      slot: 'trim',
      near: 2
    },
    {
      t: 'boxes',
      color: '463630',
      at: [[-24.817,4.35,-2.77,0.16,0.2,0.42,103.5],[-25.062,4.35,-1.749,0.16,0.2,0.42,103.5],[-25.308,4.35,-0.728,0.16,0.2,0.42,103.5],[-25.553,4.35,0.293,0.16,0.2,0.42,103.5],[-25.798,4.35,1.314,0.16,0.2,0.42,103.5],[-26.043,4.35,2.335,0.16,0.2,0.42,103.5]],
      slot: 'trim',
      near: 2
    },
    {
      t: 'rods',
      color: '26282a',
      lines: [[[-24.798,4.3,-3.279],[-25.867,4.3,-3.536],0.035],[[-24.798,3.7,-3.279],[-25.576,4.3,-3.466],0.025]],
      near: 2
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1f5a37',
      faces: [
        [[-25.877,3.72,-3.539],[-25.83,3.97,-3.527],[-25.702,4.153012701892219,-3.497],[-25.527,4.220000000000001,-3.455],[-25.352,4.153012701892219,-3.413],[-25.224,3.97,-3.382],[-25.177,3.72,-3.37],[-25.224,3.47,-3.382],[-25.352,3.286987298107781,-3.413],[-25.527,3.22,-3.455],[-25.702,3.286987298107781,-3.497],[-25.83,3.4699999999999998,-3.527]]
      ],
      near: 2
    },
    {
      t: 'window',
      mass: 11,
      edge: 0,
      u: 0.5,
      y: 0.8999999999999999,
      w: 2.55,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: '74352f'
    },
    {
      t: 'boxes',
      color: '74352f',
      at: [[-11.621,5.6,-5.433,0.16,2.35,0.1,-2.24],[-8.683,5.6,-5.547,0.16,2.35,0.1,-2.24],[-10.152,6.22,-5.48,3.1,0.16,0.1,-2.24]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 12,
      edge: 0,
      u: 0.5,
      y: 0.7000000000000002,
      w: 1.7499999999999998,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'd3cab5'
    },
    {
      t: 'boxes',
      color: 'd3cab5',
      at: [[-3.627,5,-5.745,0.16,2.1500000000000004,0.1,-2.24],[-1.489,5,-5.829,0.16,2.1500000000000004,0.1,-2.24],[-2.558,5.42,-5.777,2.3,0.16,0.1,-2.24]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 13,
      edge: 0,
      u: 0.5,
      y: 0.7000000000000002,
      w: 1.7499999999999998,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'd3cab5'
    },
    {
      t: 'boxes',
      color: 'd3cab5',
      at: [[1.369,5,-5.941,0.16,2.1500000000000004,0.1,-2.24],[3.507,5,-6.024,0.16,2.1500000000000004,0.1,-2.24],[2.439,5.42,-5.972,2.3,0.16,0.1,-2.24]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 14,
      edge: 0,
      u: 0.5,
      y: 0.7000000000000002,
      w: 1.7499999999999998,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'd3cab5'
    },
    {
      t: 'boxes',
      color: 'd3cab5',
      at: [[6.565,5,-6.144,0.16,2.1500000000000004,0.1,-2.24],[8.703,5,-6.228,0.16,2.1500000000000004,0.1,-2.24],[7.635,5.42,-6.176,2.3,0.16,0.1,-2.24]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 15,
      edge: 0,
      u: 0.5,
      y: 0.7000000000000002,
      w: 1.7499999999999998,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'd3cab5'
    },
    {
      t: 'boxes',
      color: 'd3cab5',
      at: [[9.233,5,-3.086,0.16,2.1500000000000004,0.1,178.55],[7.094,5,-3.032,0.16,2.1500000000000004,0.1,178.55],[8.163,5.42,-3.069,2.3,0.16,0.1,178.55]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 16,
      edge: 0,
      u: 0.5,
      y: 0.8999999999999999,
      w: 2.05,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: '74352f'
    },
    {
      t: 'boxes',
      color: '74352f',
      at: [[3.785,5,-2.948,0.16,2.35,0.1,178.55],[1.346,5,-2.886,0.16,2.35,0.1,178.55],[2.565,5.62,-2.927,2.6,0.16,0.1,178.55]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 17,
      edge: 0,
      u: 0.5,
      y: 0.7000000000000002,
      w: 1.7499999999999998,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: 'd3cab5'
    },
    {
      t: 'boxes',
      color: 'd3cab5',
      at: [[-1.963,5,-2.803,0.16,2.1500000000000004,0.1,178.55],[-4.102,5,-2.748,0.16,2.1500000000000004,0.1,178.55],[-3.033,5.42,-2.786,2.3,0.16,0.1,178.55]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 18,
      edge: 0,
      u: 0.5,
      y: 0.8999999999999999,
      w: 2.05,
      h: 1.15,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'f3f1ea',
      trim: '74352f'
    },
    {
      t: 'boxes',
      color: '74352f',
      at: [[-7.411,5,-2.665,0.16,2.35,0.1,178.55],[-9.851,5,-2.603,0.16,2.35,0.1,178.55],[-8.631,5.62,-2.644,2.6,0.16,0.1,178.55]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '74352f', lines: [[[-10.164,8.6,-5.78],[-10.113,8.6,-4.481],0.07]], near: 2 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '74493d',
      near: 1,
      at: [[-18.05,7.2,-8.6,0.72,0.49142857142857144,0.72,0],[-18.05,7.671428571428572,-8.6,0.72,0.49142857142857144,0.72,9],[-18.05,8.142857142857142,-8.6,0.72,0.49142857142857144,0.72,18],[-18.05,8.614285714285714,-8.6,0.72,0.49142857142857144,0.72,27],[-18.05,9.085714285714285,-8.6,0.72,0.49142857142857144,0.72,36],[-18.05,9.557142857142857,-8.6,0.72,0.49142857142857144,0.72,45],[-18.05,10.028571428571428,-8.6,0.72,0.49142857142857144,0.72,54],[-17.150000000000002,7.2,-8.6,0.72,0.49142857142857144,0.72,0],[-17.150000000000002,7.671428571428572,-8.6,0.72,0.49142857142857144,0.72,9],[-17.150000000000002,8.142857142857142,-8.6,0.72,0.49142857142857144,0.72,18],[-17.150000000000002,8.614285714285714,-8.6,0.72,0.49142857142857144,0.72,27],[-17.150000000000002,9.085714285714285,-8.6,0.72,0.49142857142857144,0.72,36],[-17.150000000000002,9.557142857142857,-8.6,0.72,0.49142857142857144,0.72,45],[-17.150000000000002,10.028571428571428,-8.6,0.72,0.49142857142857144,0.72,54],[-10.049999999999999,6.6,-8,0.72,0.4628571428571429,0.72,0],[-10.049999999999999,7.042857142857143,-8,0.72,0.4628571428571429,0.72,9],[-10.049999999999999,7.485714285714286,-8,0.72,0.4628571428571429,0.72,18],[-10.049999999999999,7.928571428571429,-8,0.72,0.4628571428571429,0.72,27],[-10.049999999999999,8.371428571428572,-8,0.72,0.4628571428571429,0.72,36],[-10.049999999999999,8.814285714285713,-8,0.72,0.4628571428571429,0.72,45],[-10.049999999999999,9.257142857142856,-8,0.72,0.4628571428571429,0.72,54],[-9.15,6.6,-8,0.72,0.4628571428571429,0.72,0],[-9.15,7.042857142857143,-8,0.72,0.4628571428571429,0.72,9],[-9.15,7.485714285714286,-8,0.72,0.4628571428571429,0.72,18],[-9.15,7.928571428571429,-8,0.72,0.4628571428571429,0.72,27],[-9.15,8.371428571428572,-8,0.72,0.4628571428571429,0.72,36],[-9.15,8.814285714285713,-8,0.72,0.4628571428571429,0.72,45],[-9.15,9.257142857142856,-8,0.72,0.4628571428571429,0.72,54],[-5.8500000000000005,6.8,0.1,0.72,0.42,0.72,0],[-5.8500000000000005,7.2,0.1,0.72,0.42,0.72,9],[-5.8500000000000005,7.6,0.1,0.72,0.42,0.72,18],[-5.8500000000000005,8,0.1,0.72,0.42,0.72,27],[-5.8500000000000005,8.4,0.1,0.72,0.42,0.72,36],[-5.8500000000000005,8.8,0.1,0.72,0.42,0.72,45],[-5.8500000000000005,9.2,0.1,0.72,0.42,0.72,54],[-4.95,6.8,0.1,0.72,0.42,0.72,0],[-4.95,7.2,0.1,0.72,0.42,0.72,9],[-4.95,7.6,0.1,0.72,0.42,0.72,18],[-4.95,8,0.1,0.72,0.42,0.72,27],[-4.95,8.4,0.1,0.72,0.42,0.72,36],[-4.95,8.8,0.1,0.72,0.42,0.72,45],[-4.95,9.2,0.1,0.72,0.42,0.72,54],[5.1499999999999995,6.8,-0.5,0.72,0.42,0.72,0],[5.1499999999999995,7.2,-0.5,0.72,0.42,0.72,9],[5.1499999999999995,7.6,-0.5,0.72,0.42,0.72,18],[5.1499999999999995,8,-0.5,0.72,0.42,0.72,27],[5.1499999999999995,8.4,-0.5,0.72,0.42,0.72,36],[5.1499999999999995,8.8,-0.5,0.72,0.42,0.72,45],[5.1499999999999995,9.2,-0.5,0.72,0.42,0.72,54],[6.05,6.8,-0.5,0.72,0.42,0.72,0],[6.05,7.2,-0.5,0.72,0.42,0.72,9],[6.05,7.6,-0.5,0.72,0.42,0.72,18],[6.05,8,-0.5,0.72,0.42,0.72,27],[6.05,8.4,-0.5,0.72,0.42,0.72,36],[6.05,8.8,-0.5,0.72,0.42,0.72,45],[6.05,9.2,-0.5,0.72,0.42,0.72,54],[3.95,6.8,-9.1,0.72,0.4342857142857143,0.72,0],[3.95,7.214285714285714,-9.1,0.72,0.4342857142857143,0.72,9],[3.95,7.628571428571428,-9.1,0.72,0.4342857142857143,0.72,18],[3.95,8.042857142857143,-9.1,0.72,0.4342857142857143,0.72,27],[3.95,8.457142857142857,-9.1,0.72,0.4342857142857143,0.72,36],[3.95,8.871428571428572,-9.1,0.72,0.4342857142857143,0.72,45],[3.95,9.285714285714285,-9.1,0.72,0.4342857142857143,0.72,54],[4.8500000000000005,6.8,-9.1,0.72,0.4342857142857143,0.72,0],[4.8500000000000005,7.214285714285714,-9.1,0.72,0.4342857142857143,0.72,9],[4.8500000000000005,7.628571428571428,-9.1,0.72,0.4342857142857143,0.72,18],[4.8500000000000005,8.042857142857143,-9.1,0.72,0.4342857142857143,0.72,27],[4.8500000000000005,8.457142857142857,-9.1,0.72,0.4342857142857143,0.72,36],[4.8500000000000005,8.871428571428572,-9.1,0.72,0.4342857142857143,0.72,45],[4.8500000000000005,9.285714285714285,-9.1,0.72,0.4342857142857143,0.72,54]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a4541',
      near: 1,
      at: [[-17.6,10.5,-8.6,1.95,0.12,0.95],[-9.6,9.7,-8,1.95,0.12,0.95],[-5.4,9.6,0.1,1.95,0.12,0.95],[5.6,9.6,-0.5,1.95,0.12,0.95],[4.4,9.7,-9.1,1.95,0.12,0.95]]
    },
    { t: 'rods', color: '26282a', lines: [[[-7.963,2.9,-5.816],[-7.941,3.1,-5.246],0.03]], near: 2 },
    {
      t: 'box',
      at: [-7.941,2.55,-5.246],
      size: [0.28,0.45,0.28],
      color: 'd9c48a',
      deg: -2.24,
      slot: 'glass',
      bars: false,
      near: 2
    },
    { t: 'box', at: [-7.941,3,-5.246], size: [0.36,0.14,0.36], color: '26282a', deg: -2.24, slot: 'trim', near: 2 },
    { t: 'rods', color: '26282a', lines: [[[0.23,2.9,-6.136],[0.253,3.1,-5.567],0.03]], near: 2 },
    {
      t: 'box',
      at: [0.253,2.55,-5.567],
      size: [0.28,0.45,0.28],
      color: 'd9c48a',
      deg: -2.24,
      slot: 'glass',
      bars: false,
      near: 2
    },
    { t: 'box', at: [0.253,3,-5.567], size: [0.36,0.14,0.36], color: '26282a', deg: -2.24, slot: 'trim', near: 2 },
    { t: 'rods', color: '26282a', lines: [[[5.371,2.9,-2.748],[5.356,3.1,-3.318],0.03]], near: 2 },
    {
      t: 'box',
      at: [5.356,2.55,-3.318],
      size: [0.28,0.45,0.28],
      color: 'd9c48a',
      deg: 178.55,
      slot: 'glass',
      bars: false,
      near: 2
    },
    { t: 'box', at: [5.356,3,-3.318], size: [0.36,0.14,0.36], color: '26282a', deg: 178.55, slot: 'trim', near: 2 },
    { t: 'rods', color: '26282a', lines: [[[-5.226,2.9,-2.48],[-5.24,3.1,-3.05],0.03]], near: 2 },
    {
      t: 'box',
      at: [-5.24,2.55,-3.05],
      size: [0.28,0.45,0.28],
      color: 'd9c48a',
      deg: 178.55,
      slot: 'glass',
      bars: false,
      near: 2
    },
    { t: 'box', at: [-5.24,3,-3.05], size: [0.36,0.14,0.36], color: '26282a', deg: 178.55, slot: 'trim', near: 2 }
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
