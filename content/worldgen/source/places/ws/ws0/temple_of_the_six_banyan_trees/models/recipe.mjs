// Temple of the Six Banyan Trees: The Flower Pagoda of the Six Banyan Trees temple: nine octagonal storeys with red rails and green tiled eaves under a tall metal finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_the_six_banyan_trees',
  title: 'Temple of the Six Banyan Trees',
  anchor: [113.25473028,23.13094344],
  heading: -33.69006753,
  description: 'The Flower Pagoda of the Six Banyan Trees temple: nine octagonal storeys with red rails and green tiled eaves under a tall metal finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'dcc3a8', trim: '9a3426', roof: '4f7a62', base: 'a8a49a', glass: '2e2420', door: '6e241a', gold: 'c9a13e' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    { of: { circle: [0,0,9.2,8,22.5] }, h: 1.4, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { circle: [0,0,6.8999999999999995,8,22.5] },
      y: 1.4,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 6.199999999999999, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,6.459999999999999,8,22.5] },
      y: 6.27,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 5.76, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,6.02,8,22.5] },
      y: 11.12,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 5.32, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,5.579999999999999,8,22.5] },
      y: 15.969999999999999,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 4.879999999999999, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,5.14,8,22.5] },
      y: 20.819999999999997,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 4.4399999999999995, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,4.699999999999999,8,22.5] },
      y: 25.669999999999998,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 3.9999999999999996, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,4.259999999999999,8,22.5] },
      y: 30.519999999999996,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 3.559999999999999, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,3.8199999999999994,8,22.5] },
      y: 35.37,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 3.1199999999999997, color: '4f7a62', trim: '2f4f40' }
    },
    {
      of: { circle: [0,0,3.38,8,22.5] },
      y: 40.22,
      h: 3.7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.66,
        glass: '34221c',
        trim: '9a3426',
        frame: '9a3426',
        surround: 'arch'
      },
      cornice: 'band',
      corniceColor: '9a3426',
      roof: { type: 'flared', rise: 1.3, over: 1.75, lift: 0.55, top: 0.3, color: '4f7a62', trim: '2f4f40' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 6.48,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 1, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[4.55,8.65],[6.300000000000001,6.199999999999999]]
    },
    {
      t: 'colonnade',
      mass: 2,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 6.128,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 2, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[9.4,8.209999999999999],[11.15,5.76]]
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 5.776,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 3, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    { t: 'turned', far: 0, at: [0,0], n: 8, deg: 22.5, slot: 'roof', color: '4f7a62', layers: [[14.25,7.77],[16,5.32]] },
    {
      t: 'colonnade',
      mass: 4,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 5.4239999999999995,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 4, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[19.099999999999998,7.329999999999999],[20.85,4.879999999999999]]
    },
    {
      t: 'colonnade',
      mass: 5,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 5.072,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 5, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[23.949999999999996,6.89],[25.699999999999996,4.4399999999999995]]
    },
    {
      t: 'colonnade',
      mass: 6,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 4.72,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 6, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[28.799999999999997,6.449999999999999],[30.549999999999997,3.9999999999999996]]
    },
    {
      t: 'colonnade',
      mass: 7,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 4.367999999999999,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 7, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[33.65,6.009999999999999],[35.4,3.559999999999999]]
    },
    {
      t: 'colonnade',
      mass: 8,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 4.016,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 8, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[38.49999999999999,5.569999999999999],[40.24999999999999,3.1199999999999997]]
    },
    {
      t: 'colonnade',
      mass: 9,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.55,
      inset: -0.05,
      bay: 3.664,
      r: 0.13,
      beam: 0.3,
      color: '9a3426',
      roof: 0,
      rail: 1,
      near: 2
    },
    { t: 'bands', near: 1, mass: 9, edges: 'all', ys: [0.35], h: 0.5, d: 0.1, color: '9a3426' },
    {
      t: 'turned',
      far: 0,
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4f7a62',
      layers: [[43.349999999999994,5.13],[45.099999999999994,2.68]]
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[44.15,1.6],[44.949999999999996,1],[45.55,0.35],[46.15,0.8],[46.449999999999996,0.35],[47.05,0.75],[47.35,0.35],[47.949999999999996,0.7],[48.25,0.3],[48.85,0.62],[49.15,0.3],[49.75,0.55],[50.05,0.25],[50.65,0.5],[51.05,0.2],[52.15,0.18],[52.75,0.6],[53.349999999999994,0.2],[54.95,0.04]],
      slot: 'trim',
      color: '6a5a3c',
      near: 1
    },
    { t: 'turned', at: [0,0], layers: [[44.15,1.3],[54.95,0.05]], slot: 'trim', color: '6a5a3c', far: 0, n: 4 },
    { t: 'door', mass: 1, edge: 1, w: 2, h: 3.2, head: 'round', surround: 'arch', color: '6e241a' },
    { t: 'steps', mass: 0, edge: 1, n: 6, w: 3.6, h: 1.4, out: 2, color: 'a8a49a', slot: 'base' }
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
