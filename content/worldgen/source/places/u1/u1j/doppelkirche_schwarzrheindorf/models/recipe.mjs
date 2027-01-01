// Doppelkirche Schwarzrheindorf: The double church of Schwarzrheindorf in Bonn: white plaster with red stone trim, rounded apses ringed by a little arcaded gallery under slate roofs, and a tall crossing tower with red-framed openings, gables and a pointed slate spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'doppelkirche_schwarzrheindorf',
  title: 'Doppelkirche Schwarzrheindorf',
  anchor: [7.11491453,50.75068591],
  heading: 75.96375653,
  description: 'The double church of Schwarzrheindorf in Bonn: white plaster with red stone trim, rounded apses ringed by a little arcaded gallery under slate roofs, and a tall crossing tower with red-framed openings, gables and a pointed slate spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.64,22.04],[22.05,20.39],[32.68,22.27],[34.61,10.67],[20.82,8.2],[19.36,15.63],[11.89,14.34],[10.93,18.97],[18.57,20.3],[18.48,21.44]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e4e0d6', trim: 'a95a44', roof: '525861', base: '8a8076', glass: '2b3138', door: '6a3426' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,6.6,11,17.4,-8] },
      y: 0,
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.34, sillAt: 0.45, trim: 'a95a44' },
      base: { h: 0.6, out: 0.15, color: '8a8076' },
      cornice: 'simple',
      corniceColor: 'a95a44',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,6.6,11,17.4,-8] },
      grow: -0.12,
      y: 7.6,
      h: 2.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 0.95,
        w: 0.6,
        h: 0.72,
        sillAt: 0.12,
        surround: 'arch',
        trim: 'a95a44',
        frame: '3a2c26',
        glass: '241c18'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'a95a44',
      roof: { type: 'gable', pitch: 40, dir: 98, verge: 'coped' }
    },
    {
      of: { apse: [1.9,-11.6,4.6,262,8,3] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.34, sillAt: 0.45, trim: 'a95a44' },
      base: { h: 0.6, out: 0.15, color: '8a8076' },
      cornice: 'simple',
      corniceColor: 'a95a44',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [1.9,-11.6,4.6,262,8,3] },
      grow: -0.12,
      y: 7.619999999999999,
      h: 2.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 0.95,
        w: 0.6,
        h: 0.72,
        sillAt: 0.12,
        surround: 'arch',
        trim: 'a95a44',
        frame: '3a2c26',
        glass: '241c18'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'a95a44',
      roof: { type: 'cone', rise: 2.8 }
    },
    {
      of: { apse: [6.6,-5,3.9,-8,7,4] },
      y: 0.04,
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.34, sillAt: 0.45, trim: 'a95a44' },
      base: { h: 0.6, out: 0.15, color: '8a8076' },
      cornice: 'simple',
      corniceColor: 'a95a44',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [6.6,-5,3.9,-8,7,4] },
      grow: -0.12,
      y: 7.64,
      h: 2.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 0.95,
        w: 0.6,
        h: 0.72,
        sillAt: 0.12,
        surround: 'arch',
        trim: 'a95a44',
        frame: '3a2c26',
        glass: '241c18'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'a95a44',
      roof: { type: 'cone', rise: 2.4 }
    },
    {
      of: { apse: [-3.6,-6.4,3.9,172,7,4] },
      y: 0.06,
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.34, sillAt: 0.45, trim: 'a95a44' },
      base: { h: 0.6, out: 0.15, color: '8a8076' },
      cornice: 'simple',
      corniceColor: 'a95a44',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [-3.6,-6.4,3.9,172,7,4] },
      grow: -0.12,
      y: 7.659999999999999,
      h: 2.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 0.95,
        w: 0.6,
        h: 0.72,
        sillAt: 0.12,
        surround: 'arch',
        trim: 'a95a44',
        frame: '3a2c26',
        glass: '241c18'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'a95a44',
      roof: { type: 'cone', rise: 2.4 }
    },
    {
      of: { rect: [1.5,-6,9.4,9.4,-8] },
      y: 0.09,
      h: 14,
      floors: [10,4],
      face: { style: 'romanesque', bay: 3, w: 0.8, h: 0.34, sillAt: 0.45, trim: 'a95a44', rows: { "0": 'blank' } },
      base: false,
      cornice: 'corbel',
      corniceColor: 'a95a44',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: 'plan',
      y: 0.12,
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [1.5,-6],
      deg: -8,
      w: 6.6,
      h: 27,
      y: 0.04,
      stages: [3.2,1.1,1.1],
      shrink: 0.98,
      belfry: { n: 3, w: 0.8, h: 0.6, head: 'round' },
      quoins: true,
      color: 'e4e0d6',
      top: 'spire',
      topH: 15,
      topColor: '525861',
      finial: 'cross'
    },
    { t: 'boxes', at: [[1.5,20.5,-6,7,0.4,7,-8],[1.5,26.7,-6,7.2,0.5,7.2,-8]], color: 'a95a44' },
    { t: 'door', mass: 3, edge: 0, w: 1.4, h: 2.6, head: 'round', surround: 'a95a44' }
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
