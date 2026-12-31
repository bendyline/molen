// Het Loo Palace: Het Loo: a red brick Dutch palace with a dark roofed central block, pavilions and long wings round a forecourt, with red and white shutters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'het_loo_palace',
  title: 'Het Loo Palace',
  anchor: [5.946009,52.2337897],
  heading: 359,
  description: 'Het Loo: a red brick Dutch palace with a dark roofed central block, pavilions and long wings round a forecourt, with red and white shutters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a86550', trim: 'efe9dc', roof: '50555c', base: 'b7a993', glass: '38424c', door: '3c4a36' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.3999999999999995,-45.25,28.4,25.5,0] },
      h: 14,
      floors: [4.6,4.4,3.6],
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      base: { h: 1.4 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.4, top: 19.5 }
    },
    {
      of: { rect: [-18.95,-25,12.700000000000001,24,0] },
      y: 0.01,
      h: 10,
      floors: 3,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 45, over: 0.3 }
    },
    {
      of: { rect: [21.7,-25.1,12.6,22.200000000000003,0] },
      y: 0.01,
      h: 10,
      floors: 3,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 45, over: 0.3 }
    },
    {
      of: { rect: [-37.25,25,8.5,74,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: { "1": 'blank' },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [38.5,21,9,82,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: { "3": 'blank' },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [-33,-16.25,16,9.5,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [31,-15.5,8,9,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [73,58,60,10,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [46.5,35,7,36,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [76.5,21.5,53,9,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [98.5,37,9,22,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: {  },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [61,35.5,4,19,0] },
      h: 5,
      floors: 2,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      faces: { near: 1 },
      base: { h: 0.7 },
      cornice: 'eaves',
      corniceColor: 'efe9dc',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [-57,56.5,30,11,0] },
      h: 5.5,
      floors: 1,
      face: { bay: 3.1, w: 1.35, h: 0.62, lights: [2,4], surround: 'flat', head: 'flat', frame: 'efe9dc', trim: 'efe9dc' },
      roof: { type: 'hip', pitch: 40, over: 0.3 },
      near: 1
    }
  ],
  parts: [
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,-7], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,-7], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,-7.98], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,-7.98], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,-6.02], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,-6.02], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,-7], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,-7], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,-7.98], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,-7.98], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,-6.02], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,-6.02], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,-3.4], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,-3.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,-4.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,-4.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,-2.42], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,-2.42], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,-3.4], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,-3.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,-4.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,-4.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,-2.42], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,-2.42], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,0.20000000000000018], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,0.20000000000000018],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,-0.7799999999999998],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,-0.7799999999999998],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,1.1800000000000002],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,1.1800000000000002],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,0.20000000000000018], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,0.20000000000000018],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,-0.7799999999999998],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,-0.7799999999999998],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,1.1800000000000002],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,1.1800000000000002],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,3.8000000000000003], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,3.8000000000000003],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,2.8200000000000003],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,2.8200000000000003],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,4.78], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,4.78], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,3.8000000000000003], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,3.8000000000000003],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,2.8200000000000003],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,2.8200000000000003],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,4.78], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,4.78], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,7.4], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,7.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,6.42], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,6.42], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,8.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,8.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,7.4], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,7.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,6.42], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,6.42], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,8.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,8.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,11], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,11], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,10.02], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,10.02], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,11.98], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,11.98], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,11], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,11], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,10.02], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,10.02], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,11.98], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,11.98], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,14.6], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,14.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,13.62], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,13.62], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,15.58], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,15.58], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,14.6], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,14.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,13.62], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,13.62], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,15.58], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,15.58], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,18.2], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,18.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,17.22], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,17.22], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,19.18], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,19.18], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,18.2], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,18.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,17.22], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,17.22], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,19.18], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,19.18], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,21.8], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,21.8], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,20.82], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,20.82], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,22.78], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,22.78], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,21.8], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,21.8], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,20.82], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,20.82], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,22.78], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,22.78], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,25.400000000000002], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,25.400000000000002],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,24.42], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,24.42], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,26.380000000000003],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,26.380000000000003],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,25.400000000000002], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,25.400000000000002],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,24.42], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,24.42], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,26.380000000000003],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,26.380000000000003],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,29.000000000000004], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,29.000000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,28.020000000000003],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,28.020000000000003],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,29.980000000000004],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,29.980000000000004],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,29.000000000000004], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,29.000000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,28.020000000000003],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,28.020000000000003],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,29.980000000000004],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,29.980000000000004],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,32.6], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,32.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,31.62], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,31.62], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,33.58], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,33.58], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,32.6], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,32.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,31.62], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,31.62], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,33.58], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,33.58], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,36.2], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,3.3,36.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,35.220000000000006],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,35.220000000000006],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,37.18], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,37.18], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,36.2], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [-32.879999999999995,5.7,36.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,35.220000000000006],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,35.220000000000006],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,37.18], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,37.18], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,39.800000000000004], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,39.800000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,38.82000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,38.82000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,40.78], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,40.78], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,39.800000000000004], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,39.800000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,38.82000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,38.82000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,40.78], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,40.78], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,43.400000000000006], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,43.400000000000006],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,42.42000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,42.42000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,1.3,44.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,1.94,44.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,43.400000000000006], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,43.400000000000006],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,42.42000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,42.42000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [-32.88999999999999,4.2,44.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.809999999999995,4.68,44.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,47.00000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,47.00000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,46.02000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,46.02000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,47.980000000000004],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,47.980000000000004],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,47.00000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,47.00000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,46.02000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,46.02000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,47.980000000000004],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,47.980000000000004],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,50.60000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,50.60000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,49.62000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,49.62000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,51.580000000000005],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,51.580000000000005],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,50.60000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,50.60000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,49.62000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,49.62000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,51.580000000000005],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,51.580000000000005],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,54.20000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,54.20000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,53.22000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,53.22000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,55.18000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,55.18000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,54.20000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,54.20000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,53.22000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,53.22000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,55.18000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,55.18000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,1.3,57.80000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,3.3,57.80000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,56.820000000000014],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,56.820000000000014],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,1.3,58.78000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,1.94,58.78000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [-32.919999999999995,4.2,57.80000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [-32.879999999999995,5.7,57.80000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,56.820000000000014],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,56.820000000000014],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [-32.88999999999999,4.2,58.78000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [-32.809999999999995,4.68,58.78000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,-15], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,-15], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,-15.98], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,-15.98], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,-14.02], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,-14.02], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,-15], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,-15], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,-15.98], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,-15.98], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,-14.02], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,-14.02], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,-11.4], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,-11.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,-12.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,-12.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,-10.42], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,-10.42], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,-11.4], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,-11.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,-12.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,-12.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,-10.42], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,-10.42], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,-7.800000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,-7.800000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,-8.780000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,-8.780000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,-6.82], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,-6.82], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,-7.800000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,-7.800000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,-8.780000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,-8.780000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,-6.82], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,-6.82], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,-4.200000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,-4.200000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,-5.1800000000000015],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,-5.1800000000000015],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,-3.220000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,-3.220000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,-4.200000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,-4.200000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,-5.1800000000000015],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,-5.1800000000000015],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,-3.220000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,-3.220000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,-0.600000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,-0.600000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,-1.580000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,-1.580000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,0.379999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,0.379999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,-0.600000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,-0.600000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,-1.580000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,-1.580000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,0.379999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,0.379999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,2.999999999999999], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,2.999999999999999],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,2.019999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,2.019999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,3.979999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,3.979999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,2.999999999999999], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,2.999999999999999],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,2.019999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,2.019999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,3.979999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,3.979999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,6.6], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,6.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,5.619999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,5.619999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,7.58], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,7.58], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,6.6], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,6.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,5.619999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,5.619999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,7.58], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,7.58], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,10.2], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,10.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,9.219999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,9.219999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,11.18], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,11.18], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,10.2], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,10.2], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,9.219999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,9.219999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,11.18], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,11.18], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,13.799999999999999], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,13.799999999999999],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,12.819999999999999],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,12.819999999999999],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,14.78], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,14.78], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,13.799999999999999], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,13.799999999999999],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,12.819999999999999],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,12.819999999999999],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,14.78], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,14.78], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,17.4], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,17.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,16.419999999999998],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,16.419999999999998],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,18.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,18.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,17.4], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,17.4], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,16.419999999999998],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,16.419999999999998],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,18.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,18.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,21], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,21], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,20.02], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,20.02], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,21.98], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,21.98], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,21], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,21], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,20.02], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,20.02], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,21.98], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,21.98], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,24.6], size: [0.1,2,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,3.3,24.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,23.62], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,23.62], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,25.580000000000002],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,25.580000000000002],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,24.6], size: [0.1,1.5,1.2], slot: 'glass' },
    { t: 'box', near: 2, at: [33.879999999999995,5.7,24.6], size: [0.14,0.2,1.4], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,23.62], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,23.62], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,25.580000000000002],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,25.580000000000002],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,28.200000000000003], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,28.200000000000003],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,27.220000000000002],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,27.220000000000002],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,29.180000000000003],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,29.180000000000003],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,28.200000000000003], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,28.200000000000003],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,27.220000000000002],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,27.220000000000002],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,29.180000000000003],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,29.180000000000003],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,31.800000000000004], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,31.800000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,30.820000000000004],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,30.820000000000004],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,32.78], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,32.78], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,31.800000000000004], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,31.800000000000004],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,30.820000000000004],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,30.820000000000004],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,32.78], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,32.78], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,35.400000000000006], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,35.400000000000006],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,34.42000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,34.42000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,1.3,36.38], size: [0.12,2,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,1.94,36.38], size: [0.06,0.68,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,35.400000000000006], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,35.400000000000006],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,34.42000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,34.42000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 1, at: [33.88999999999999,4.2,36.38], size: [0.12,1.5,0.7], color: 'a8362c', slot: 'trim' },
    { t: 'box', near: 2, at: [33.809999999999995,4.68,36.38], size: [0.06,0.51,0.56], color: 'efe9dc', slot: 'trim' },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,39.00000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,39.00000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,38.02000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,38.02000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,39.980000000000004],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,39.980000000000004],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,39.00000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,39.00000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,38.02000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,38.02000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,39.980000000000004],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,39.980000000000004],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,42.60000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,42.60000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,41.62000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,41.62000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,43.580000000000005],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,43.580000000000005],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,42.60000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,42.60000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,41.62000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,41.62000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,43.580000000000005],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,43.580000000000005],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,46.20000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,46.20000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,45.22000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,45.22000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,47.18000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,47.18000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,46.20000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,46.20000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,45.22000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,45.22000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,47.18000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,47.18000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,49.80000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,49.80000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,48.820000000000014],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,48.820000000000014],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,50.78000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,50.78000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,49.80000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,49.80000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,48.820000000000014],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,48.820000000000014],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,50.78000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,50.78000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,53.40000000000001], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,53.40000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,52.420000000000016],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,52.420000000000016],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,54.38000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,54.38000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,53.40000000000001], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,53.40000000000001],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,52.420000000000016],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,52.420000000000016],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,54.38000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,54.38000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,1.3,57.000000000000014], size: [0.1,2,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,3.3,57.000000000000014],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,56.02000000000002],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,56.02000000000002],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,1.3,57.98000000000001],
      size: [0.12,2,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,1.94,57.98000000000001],
      size: [0.06,0.68,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'box', near: 2, at: [33.919999999999995,4.2,57.000000000000014], size: [0.1,1.5,1.2], slot: 'glass' },
    {
      t: 'box',
      near: 2,
      at: [33.879999999999995,5.7,57.000000000000014],
      size: [0.14,0.2,1.4],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,56.02000000000002],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,56.02000000000002],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 1,
      at: [33.88999999999999,4.2,57.98000000000001],
      size: [0.12,1.5,0.7],
      color: 'a8362c',
      slot: 'trim'
    },
    {
      t: 'box',
      near: 2,
      at: [33.809999999999995,4.68,57.98000000000001],
      size: [0.06,0.51,0.56],
      color: 'efe9dc',
      slot: 'trim'
    },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 11, h: 3.6, thick: 0.6, out: 0.25 },
    { t: 'relief', near: 1, mass: 0, edge: 0, w: 10.6, y: 1.4, h: 12.6, d: 0.14, color: 'd9d0bd' },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 10.6, y: 3, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 10.6, y: 7.4, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 10.6, y: 11.2, w: 1.3, h: 1.8, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 13, y: 3, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 13, y: 7.4, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 13, y: 11.2, w: 1.3, h: 1.8, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 15.399999999999999, y: 3, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 15.399999999999999, y: 7.4, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 15.399999999999999, y: 11.2, w: 1.3, h: 1.8, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 17.8, y: 3, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 17.8, y: 7.4, w: 1.3, h: 2.6, d: 0.2 },
    { t: 'window', near: 1, mass: 0, edge: 0, x: 17.8, y: 11.2, w: 1.3, h: 1.8, d: 0.2 },
    { t: 'portal', mass: 0, edge: 0, w: 4, h: 4.6, d: 0.7, doorW: 2, doorH: 3.4, rise: 0.9 },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 8, h: 1, out: 2 },
    { t: 'dormers', mass: 0, edge: 0, n: 4, w: 1.3, h: 1.5, roof: 'hip', in: 1 },
    { t: 'dormers', mass: 3, edge: 1, bay: 6, w: 1.2, h: 1.3, roof: 'gable' },
    { t: 'dormers', mass: 4, edge: 3, bay: 6, w: 1.2, h: 1.3, roof: 'gable' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-9,-45,21,1.4,2.2],[12,-45,21,1.4,2.2],[-19,-25,15,1.2,1.8],[22,-25,15,1.2,1.8],[-37,10,10,1,1.6],[-37,40,10,1,1.6],[38,0,10,1,1.6],[38,35,10,1,1.6]],
      color: '8c5142'
    },
    { t: 'flag', near: 1, at: [1.4,19.5,-45], h: 6, color: 'c4402f' }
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
