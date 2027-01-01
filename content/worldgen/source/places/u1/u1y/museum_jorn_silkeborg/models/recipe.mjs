// Museum Jorn, Silkeborg: Museum Jorn in Silkeborg: a low white museum round a lawn court, with steep dark gabled and wedge-shaped roof lights, a ceramic mural wall and blue glazed domes on the grass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_jorn_silkeborg',
  title: 'Museum Jorn, Silkeborg',
  anchor: [9.558385,56.16112248],
  heading: 74.982,
  description: 'Museum Jorn in Silkeborg: a low white museum round a lawn court, with steep dark gabled and wedge-shaped roof lights, a ceramic mural wall and blue glazed domes on the grass.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.25,35.34],[12.34,32.45],[14.92,32.44],[14.97,20.75],[12.22,20.7],[12.23,18.13],[5.85,18.14],[5.84,18.82],[-18.43,18.85],[-18.43,-10.07],[-1.52,-10.18],[0.49,-8.09],[3.08,-8.09],[3.16,-5.83],[20.74,-5.93],[25.51,-1.89],[43.75,-1.83],[43.74,-10.78],[41.36,-10.91],[41.19,-15.42],[39.18,-17.52],[36.8,-17.64],[36.83,-24.17],[34.48,-26.34],[22.79,-26.39],[20.77,-28.48],[19.04,-28.43],[18.99,-30.84],[0.72,-30.75],[-1.3,-32.85],[-3.04,-32.8],[-3.03,-35.37],[-21.66,-35.22],[-21.47,-32.75],[-25.58,-32.82],[-30.21,-28.38],[-38.96,-28.49],[-41.39,-25.87],[-41.34,-21.56],[-44.08,-21.6],[-44.1,0.94],[-41.32,0.83],[-41.34,20.8],[-36.87,20.79],[-36.82,23.21],[-30.09,23.12],[-30.14,35.5]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'eceae4', trim: 'f4f2ec', roof: '8b8d8e', base: '8d8a84', glass: '2f363c', door: '3a3a3a' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 3.9,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.28 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.35, coping: 'd8d6d0' }
    },
    {
      of: { rect: [-34,-19,12,14,0] },
      y: 3.9,
      h: 2.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [-21,-22.5,12,17,0] },
      y: 3.9,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [-6,-21,12,16,0] },
      y: 3.9,
      h: 2.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [11,-18,14,16,0] },
      y: 3.9,
      h: 1.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 180, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [29,-13.5,14,13,0] },
      y: 3.9,
      h: 2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [-34.5,10,15,16,0] },
      y: 3.9,
      h: 2.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [-27,27,12,12,0] },
      y: 3.9,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 32, down: 270, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [-12,27,12,12,0] },
      y: 3.9,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 32, down: 270, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    },
    {
      of: { rect: [3,27,12,12,0] },
      y: 3.9,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 32, down: 270, over: 0.25, gableColor: 'eceae4', color: '55595e' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 7, x: 0.7, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 1.72, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 2.74, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 3.6399999999999997, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 4.66, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 5.680000000000001, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 6.58, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 7.6, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 8.62, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 9.52, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 10.54, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 11.559999999999999, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 12.459999999999999, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 13.479999999999999, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 14.499999999999998, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 15.399999999999999, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 16.419999999999998, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 17.439999999999998, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 18.34, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 19.36, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 20.38, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 21.279999999999998, y: 0.35, w: 0.9, h: 0.96, d: 0.08, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 22.299999999999997, y: 0.35, w: 0.9, h: 0.96, d: 0.12, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 23.319999999999997, y: 0.35, w: 0.9, h: 0.96, d: 0.1, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 0.7, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.08, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 1.72, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.12, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 2.74, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.1, color: '2c2c30', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 3.6399999999999997,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.08,
      color: '2f5f8f',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 7, x: 4.66, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.12, color: 'd9d2c2', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 5.680000000000001,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.1,
      color: 'd8a83c',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 7, x: 6.58, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.08, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 7.6, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.12, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 8.62, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.1, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 9.52, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.08, color: 'd9d2c2', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 10.54,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.12,
      color: 'd8a83c',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 11.559999999999999,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.1,
      color: 'b5493a',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 12.459999999999999,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.08,
      color: '2c2c30',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 13.479999999999999,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.12,
      color: '2f5f8f',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 14.499999999999998,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.1,
      color: 'd9d2c2',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 15.399999999999999,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.08,
      color: 'd8a83c',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 16.419999999999998,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.12,
      color: 'b5493a',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 17.439999999999998,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.1,
      color: '2c2c30',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 18.34,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.08,
      color: '2f5f8f',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 19.36,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.12,
      color: 'd9d2c2',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 7, x: 20.38, y: 1.4100000000000001, w: 0.9, h: 0.96, d: 0.1, color: 'd8a83c', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 21.279999999999998,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.08,
      color: 'b5493a',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 22.299999999999997,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.12,
      color: '2c2c30',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 23.319999999999997,
      y: 1.4100000000000001,
      w: 0.9,
      h: 0.96,
      d: 0.1,
      color: '2f5f8f',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 7, x: 0.7, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 1.72, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 2.74, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 3.6399999999999997, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 4.66, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 5.680000000000001, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 6.58, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 7.6, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 8.62, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 9.52, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 10.54, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 11.559999999999999, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 12.459999999999999, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 13.479999999999999, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 14.499999999999998, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 15.399999999999999, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 16.419999999999998, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 17.439999999999998, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 18.34, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: '2c2c30', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 19.36, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: '2f5f8f', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 20.38, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: 'd9d2c2', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 21.279999999999998, y: 2.47, w: 0.9, h: 0.96, d: 0.08, color: 'd8a83c', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 22.299999999999997, y: 2.47, w: 0.9, h: 0.96, d: 0.12, color: 'b5493a', near: 1 },
    { t: 'relief', mass: 0, edge: 7, x: 23.319999999999997, y: 2.47, w: 0.9, h: 0.96, d: 0.1, color: '2c2c30', near: 1 },
    { t: 'turned', at: [0,0], color: '2b4f9a', near: 1, n: 8, layers: [[0,1],[0.5,0.86],[0.8,0.55],[0.92,0.05]] },
    {
      t: 'turned',
      at: [2.5,2.2],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.8],[0.4,0.6880000000000001],[0.6400000000000001,0.44000000000000006],[0.7360000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [4.6,-0.6],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.7],[0.35,0.602],[0.5599999999999999,0.385],[0.644,0.05]]
    },
    {
      t: 'turned',
      at: [1.2,4.6],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.9],[0.45,0.774],[0.7200000000000001,0.49500000000000005],[0.8280000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [6,3],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.65],[0.325,0.559],[0.52,0.35750000000000004],[0.5980000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [3.8,6.4],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.8],[0.4,0.6880000000000001],[0.6400000000000001,0.44000000000000006],[0.7360000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-1.8,2.8],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.6],[0.3,0.516],[0.48,0.33],[0.552,0.05]]
    },
    {
      t: 'turned',
      at: [7.6,0.8],
      color: '2b4f9a',
      near: 1,
      n: 8,
      layers: [[0,0.75],[0.375,0.645],[0.6000000000000001,0.41250000000000003],[0.6900000000000001,0.05]]
    },
    { t: 'door', mass: 0, edge: 8, w: 4, h: 3, color: '2f363c' },
    { t: 'boxes', color: 'b5372e', at: [[-18.37,2.1,8,0.12,1.4,2.6,0]], near: 1 }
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
