// Twin Pagoda Temple: The two Ming pagodas of Yongzuo Temple in Taiyuan: eight-sided buff brick towers of thirteen storeys with arched openings, grey tiled eaves on brick brackets and dark knobbed finials.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'twin_pagoda_temple',
  title: 'Twin Pagoda Temple',
  anchor: [112.5909647,37.8454067],
  heading: 44,
  description: 'The two Ming pagodas of Yongzuo Temple in Taiyuan: eight-sided buff brick towers of thirteen storeys with arched openings, grey tiled eaves on brick brackets and dark knobbed finials.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.15,-6.67],[-5.22,7.52],[6.95,6.9],[6.21,-7.45]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b59a74', trim: 'd2bd96', roof: '6f685c', base: '9a8a70', glass: '2a1e18', door: '4a2a1c' },
  mat: { wall: 'brick', trim: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { circle: [28.5,-1,5.05,8,22.5] },
      y: 0,
      h: 6.8,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.9, h: 0.36, sillAt: 0.02, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.05, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.915,8,22.5] },
      y: 6.8,
      h: 5,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.88, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.03, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.78,8,22.5] },
      y: 11.8,
      h: 4.3,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.86, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.01, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.645,8,22.5] },
      y: 16.1,
      h: 4,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.84, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.99, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.51,8,22.5] },
      y: 20.1,
      h: 3.7,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.82, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.97, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.375,8,22.5] },
      y: 23.8,
      h: 3.5,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.8, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.95, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.24,8,22.5] },
      y: 27.3,
      h: 3.4,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.78, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.93, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,4.105,8,22.5] },
      y: 30.7,
      h: 3.3,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.76, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.91, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,3.97,8,22.5] },
      y: 34,
      h: 3.1,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.74, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.89, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,3.835,8,22.5] },
      y: 37.1,
      h: 3,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.72, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.87, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,3.62,8,22.5] },
      y: 40.1,
      h: 2.9,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.7, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.85, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,3.405,8,22.5] },
      y: 43,
      h: 2.5,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.68, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.83, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [28.5,-1,3.19,8,22.5] },
      y: 45.5,
      h: 2.1,
      floors: 1,
      near: 1,
      color: 'b59a74',
      face: { style: 'arched', bay: 9, n: 1, w: 0.66, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.2, over: 0.81, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,5.05,8,22.5] },
      y: 0,
      h: 6.8,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.9, h: 0.36, sillAt: 0.02, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.05, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.915,8,22.5] },
      y: 6.8,
      h: 5,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.88, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.03, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.78,8,22.5] },
      y: 11.8,
      h: 4.3,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.86, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 1.01, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.645,8,22.5] },
      y: 16.1,
      h: 4,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.84, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.99, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.51,8,22.5] },
      y: 20.1,
      h: 3.7,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.82, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.97, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.375,8,22.5] },
      y: 23.8,
      h: 3.5,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.8, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.95, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.24,8,22.5] },
      y: 27.3,
      h: 3.4,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.78, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.93, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,4.105,8,22.5] },
      y: 30.7,
      h: 3.3,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.76, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.91, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,3.97,8,22.5] },
      y: 34,
      h: 3.1,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.74, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.89, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,3.835,8,22.5] },
      y: 37.1,
      h: 3,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.72, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.87, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,3.62,8,22.5] },
      y: 40.1,
      h: 2.9,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.7, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.85, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,3.405,8,22.5] },
      y: 43,
      h: 2.5,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.68, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.7, over: 0.83, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: { circle: [-29.2,-0.6,3.19,8,22.5] },
      y: 45.5,
      h: 2.1,
      floors: 1,
      near: 1,
      color: 'a89270',
      face: { style: 'arched', bay: 9, n: 1, w: 0.66, h: 0.34, sillAt: 0.42, surround: 'arch', trim: 'd2bd96' },
      base: false,
      cornice: 'corbel',
      corniceColor: '7a6a52',
      corniceScale: 1.4,
      roof: { type: 'flared', rise: 1.2, over: 0.81, lift: 0, color: '6f685c', cap: '565046', rafters: false, trim: '6a5a44' }
    },
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      color: '9a9284',
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.6, surround: 'arch', trim: '7a3a2c', glass: '3a241c' },
      base: { h: 0.6, color: 'a8a294' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.2, over: 1.1, lift: 0.5, color: '5c5e58', rafters: '5a3a2c', gableColor: '9a9284' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[5.8,5.07],[6.08,5.27],[6.25,5.27],[6.3,5.07]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[10.8,4.935],[11.08,5.135],[11.25,5.135],[11.3,4.935]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[15.1,4.8],[15.38,5],[15.55,5],[15.6,4.8]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[19.1,4.665],[19.38,4.865],[19.55,4.865],[19.6,4.665]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[22.8,4.53],[23.08,4.73],[23.25,4.73],[23.3,4.53]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[26.3,4.395],[26.58,4.595],[26.75,4.595],[26.8,4.395]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[29.7,4.26],[29.98,4.46],[30.15,4.46],[30.2,4.26]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[33,4.125],[33.28,4.325],[33.45,4.325],[33.5,4.125]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[36.1,3.99],[36.38,4.19],[36.55,4.19],[36.6,3.99]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[39.1,3.855],[39.38,4.055],[39.55,4.055],[39.6,3.855]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[42,3.64],[42.28,3.84],[42.45,3.84],[42.5,3.64]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[44.5,3.425],[44.78,3.625],[44.95,3.625],[45,3.425]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[46.6,3.21],[46.88,3.41],[47.05,3.41],[47.1,3.21]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[48.2,3],[49,2.75],[49.9,2.15],[50.5,1.3],[50.8,0.75]],
      n: 8,
      deg: 22.5,
      color: '77705f',
      near: 1
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[50.7,0.8],[51.2,1.05],[51.7,0.5],[52.1,0.85],[52.8,0.4],[53.2,0.68],[53.8,0.3],[54.15,0.48],[54.7,0.08]],
      n: 10,
      deg: 0,
      color: '3f3a34',
      near: 1
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[5.8,5.07],[6.08,5.27],[6.25,5.27],[6.3,5.07]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[10.8,4.935],[11.08,5.135],[11.25,5.135],[11.3,4.935]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[15.1,4.8],[15.38,5],[15.55,5],[15.6,4.8]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[19.1,4.665],[19.38,4.865],[19.55,4.865],[19.6,4.665]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[22.8,4.53],[23.08,4.73],[23.25,4.73],[23.3,4.53]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[26.3,4.395],[26.58,4.595],[26.75,4.595],[26.8,4.395]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[29.7,4.26],[29.98,4.46],[30.15,4.46],[30.2,4.26]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[33,4.125],[33.28,4.325],[33.45,4.325],[33.5,4.125]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[36.1,3.99],[36.38,4.19],[36.55,4.19],[36.6,3.99]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[39.1,3.855],[39.38,4.055],[39.55,4.055],[39.6,3.855]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[42,3.64],[42.28,3.84],[42.45,3.84],[42.5,3.64]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[44.5,3.425],[44.78,3.625],[44.95,3.625],[45,3.425]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[46.6,3.21],[46.88,3.41],[47.05,3.41],[47.1,3.21]],
      n: 8,
      deg: 22.5,
      color: '8a765a',
      near: 2
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[48.2,3],[49,2.75],[49.9,2.15],[50.5,1.3],[50.8,0.75]],
      n: 8,
      deg: 22.5,
      color: '77705f',
      near: 1
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[50.7,0.8],[51.2,1.05],[51.7,0.5],[52.1,0.85],[52.8,0.4],[53.2,0.68],[53.8,0.3],[54.15,0.48],[54.7,0.08]],
      n: 10,
      deg: 0,
      color: '3f3a34',
      near: 1
    },
    {
      t: 'turned',
      at: [28.5,-1],
      layers: [[0,5.05],[10.2,4.915],[11.6,5.715],[11.8,4.615],[18.5,4.645],[19.9,5.445],[20.1,4.345],[25.7,4.375],[27.1,5.175],[27.3,4.075],[32.4,4.105],[33.8,4.905],[34,3.805],[38.5,3.835],[39.9,4.635],[40.1,3.535],[46,3.43],[47.4,4.23],[47.6,3.13],[50.6,2.2],[51,0.8],[54.7,0.25]],
      n: 8,
      deg: 22.5,
      color: 'b59a74',
      far: 0
    },
    {
      t: 'turned',
      at: [-29.2,-0.6],
      layers: [[0,5.05],[10.2,4.915],[11.6,5.715],[11.8,4.615],[18.5,4.645],[19.9,5.445],[20.1,4.345],[25.7,4.375],[27.1,5.175],[27.3,4.075],[32.4,4.105],[33.8,4.905],[34,3.805],[38.5,3.835],[39.9,4.635],[40.1,3.535],[46,3.43],[47.4,4.23],[47.6,3.13],[50.6,2.2],[51,0.8],[54.7,0.25]],
      n: 8,
      deg: 22.5,
      color: 'a89270',
      far: 0
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
