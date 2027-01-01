// Yasaka Pagoda: The Yasaka Pagoda of Hokan-ji in Higashiyama: a 46 m five-storey pagoda of weathered dark wood with five broad tiled roofs of nearly equal width, railed galleries and a tall ringed metal finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yasaka_pagoda',
  title: 'Yasaka Pagoda',
  anchor: [135.77925042,34.99855452],
  heading: 85.60129465,
  description: 'The Yasaka Pagoda of Hokan-ji in Higashiyama: a 46 m five-storey pagoda of weathered dark wood with five broad tiled roofs of nearly equal width, railed galleries and a tall ringed metal finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'jp',
  ground: false,
  tone: { wall: '57463a', roof: '4d5054', trim: '3f342c', base: '948d80', glass: '2a211b', door: '33281f' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,11.6,11.6,1.8] },
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,7,7,1.8] },
      y: 0.9,
      h: 4.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.15, w: 1.5, h: 0.62, sillAt: 0.08, frame: '2e251e', trim: '2e251e', glass: '2a211b' },
      color: '57463a',
      base: false,
      cornice: 'band',
      corniceColor: '3f342c',
      corniceScale: 1.8,
      roof: { type: 'flared', rise: 2.7, top: 1.9, over: 4.6, lift: 0.9, brackets: '6a5646', rafters: '5d4a3a', color: '4d5054' }
    },
    {
      of: { rect: [0,0,6.72,6.72,1.8] },
      y: 8.3,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.2032786885245903,
        w: 1.7032786885245903,
        h: 0.6,
        sillAt: 0.22,
        frame: '2e251e',
        trim: '2e251e',
        glass: '2a211b'
      },
      color: '57463a',
      base: false,
      cornice: 'band',
      corniceColor: '3f342c',
      corniceScale: 1.8,
      roof: {
        type: 'flared',
        rise: 2.7,
        top: 1.9,
        over: 4.4799999999999995,
        lift: 0.9,
        brackets: '6a5646',
        rafters: '5d4a3a',
        color: '4d5054'
      }
    },
    {
      of: { rect: [0,0,6.4399999999999995,6.4399999999999995,1.8] },
      y: 14.5,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.1114754098360655,
        w: 1.6114754098360655,
        h: 0.6,
        sillAt: 0.22,
        frame: '2e251e',
        trim: '2e251e',
        glass: '2a211b'
      },
      color: '57463a',
      base: false,
      cornice: 'band',
      corniceColor: '3f342c',
      corniceScale: 1.8,
      roof: {
        type: 'flared',
        rise: 2.7,
        top: 1.9,
        over: 4.359999999999999,
        lift: 0.9,
        brackets: '6a5646',
        rafters: '5d4a3a',
        color: '4d5054'
      }
    },
    {
      of: { rect: [0,0,6.16,6.16,1.8] },
      y: 20.7,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.019672131147541,
        w: 1.5196721311475412,
        h: 0.6,
        sillAt: 0.22,
        frame: '2e251e',
        trim: '2e251e',
        glass: '2a211b'
      },
      color: '57463a',
      base: false,
      cornice: 'band',
      corniceColor: '3f342c',
      corniceScale: 1.8,
      roof: {
        type: 'flared',
        rise: 2.7,
        top: 1.9,
        over: 4.239999999999999,
        lift: 0.9,
        brackets: '6a5646',
        rafters: '5d4a3a',
        color: '4d5054'
      }
    },
    {
      of: { rect: [0,0,5.88,5.88,1.8] },
      y: 26.9,
      h: 3.3,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 1.9278688524590164,
        w: 1.4278688524590164,
        h: 0.6,
        sillAt: 0.22,
        frame: '2e251e',
        trim: '2e251e',
        glass: '2a211b'
      },
      color: '57463a',
      base: false,
      cornice: 'band',
      corniceColor: '3f342c',
      corniceScale: 1.8,
      roof: {
        type: 'flared',
        rise: 4.2,
        over: 4.119999999999999,
        lift: 0.9,
        brackets: '6a5646',
        rafters: '5d4a3a',
        color: '4d5054'
      }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: 'all', y: 0.7, h: 0.75, out: 0.75, color: '6a5240' },
    { t: 'balustrade', mass: 3, edges: 'all', y: 0.7, h: 0.75, out: 0.75, color: '6a5240' },
    { t: 'balustrade', mass: 4, edges: 'all', y: 0.7, h: 0.75, out: 0.75, color: '6a5240' },
    { t: 'balustrade', mass: 5, edges: 'all', y: 0.7, h: 0.75, out: 0.75, color: '6a5240' },
    {
      t: 'turned',
      at: [0,0],
      color: '3d3a34',
      layers: [[33.699999999999996,0.9],[34.6,0.85],[34.9,0.45],[35.3,0.62],[35.699999999999996,0.16],[36.15,0.14],[36.3,0.62],[36.5,0.62],[36.65,0.14],[36.949999999999996,0.14],[37.099999999999994,0.595],[37.3,0.595],[37.449999999999996,0.14],[37.75,0.14],[37.9,0.57],[38.1,0.57],[38.25,0.14],[38.55,0.14],[38.699999999999996,0.5449999999999999],[38.9,0.5449999999999999],[39.05,0.14],[39.35,0.14],[39.5,0.52],[39.7,0.52],[39.85,0.14],[40.15,0.14],[40.3,0.495],[40.5,0.495],[40.65,0.14],[40.95,0.14],[41.1,0.47],[41.300000000000004,0.47],[41.45,0.14],[41.75,0.14],[41.9,0.44499999999999995],[42.1,0.44499999999999995],[42.25,0.14],[42.55,0.14],[42.699999999999996,0.42],[42.9,0.42],[43.05,0.14],[44,0.12],[44.4,0.42],[45,0.1],[46,0.05]]
    },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 3.2, h: 0.9, out: 0.4 }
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
