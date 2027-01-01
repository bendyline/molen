// Golra Sharif Railway Museum: Golra Sharif station and its railway museum: a long low building of rough buff sandstone with wide arched windows behind iron bars, green corrugated gable roofs, a two storey block with a chimney and a green platform canopy on iron brackets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'golra_sharif_railway_museum',
  title: 'Golra Sharif Railway Museum',
  anchor: [72.9485888,33.6695242],
  heading: -0.9250245035569946,
  description: 'Golra Sharif station and its railway museum: a long low building of rough buff sandstone with wide arched windows behind iron bars, green corrugated gable roofs, a two storey block with a chimney and a green platform canopy on iron brackets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b5966e', trim: 'c9b08a', roof: '5b8a7e', base: '93805f', glass: '232b2b', door: '2c3a30' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [11.5,-0.5,17,9,0] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.3,
        w: 2.3,
        h: 0.76,
        sillAt: 0.17,
        lights: [5,4],
        surround: 'arch',
        frame: '232624',
        glass: '1f2524'
      },
      faces: { "1": 'blank' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [-3,-0.6000000000000001,12,9.600000000000001,0] },
      h: 7.2,
      floors: [4,3.2],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 0.8,
        h: 0.42,
        surround: 'lintel',
        lights: [2,2],
        rows: { "0": { w: 1.2, h: 0.62, sillAt: 0.02 } }
      },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-16,-0.3999999999999999,14,8.399999999999999,0] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.8,
        h: 0.76,
        sillAt: 0.17,
        lights: [5,4],
        surround: 'arch',
        frame: '232624',
        glass: '1f2524'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'sheet', slot: 'roof', color: '4f8274', faces: [[[-21,4,4.2],[3.4,4,4.2],[3.4,3.35,7.3],[-21,3.35,7.3]]] },
    { t: 'boxes', color: '2f5f50', at: [[-8.8,3.08,7.3,24.4,0.3,0.06,0]] },
    {
      t: 'rods',
      color: '2c2e2c',
      lines: [
        [[-20.5,2.3,4.3],[-20.5,3.4,6.6],0.06],
        [[-20.5,3.55,4.3],[-20.5,3.3,7.2],0.06],
        [[-20.5,2.3,4.35],[-20.5,3.5,4.35],0.05],
        [[-17,2.3,4.3],[-17,3.4,6.6],0.06],
        [[-17,3.55,4.3],[-17,3.3,7.2],0.06],
        [[-17,2.3,4.35],[-17,3.5,4.35],0.05],
        [[-13.5,2.3,4.3],[-13.5,3.4,6.6],0.06],
        [[-13.5,3.55,4.3],[-13.5,3.3,7.2],0.06],
        [[-13.5,2.3,4.35],[-13.5,3.5,4.35],0.05],
        [[-10,2.3,4.3],[-10,3.4,6.6],0.06],
        [[-10,3.55,4.3],[-10,3.3,7.2],0.06],
        [[-10,2.3,4.35],[-10,3.5,4.35],0.05],
        [[-6.5,2.3,4.3],[-6.5,3.4,6.6],0.06],
        [[-6.5,3.55,4.3],[-6.5,3.3,7.2],0.06],
        [[-6.5,2.3,4.35],[-6.5,3.5,4.35],0.05],
        [[-3,2.3,4.3],[-3,3.4,6.6],0.06],
        [[-3,3.55,4.3],[-3,3.3,7.2],0.06],
        [[-3,2.3,4.35],[-3,3.5,4.35],0.05],
        [[0.5,2.3,4.3],[0.5,3.4,6.6],0.06],
        [[0.5,3.55,4.3],[0.5,3.3,7.2],0.06],
        [[0.5,2.3,4.35],[0.5,3.5,4.35],0.05],
        [[3,2.3,4.3],[3,3.4,6.6],0.06],
        [[3,3.55,4.3],[3,3.3,7.2],0.06],
        [[3,2.3,4.35],[3,3.5,4.35],0.05]
      ]
    },
    { t: 'door', head: 'flat', at: [-6.8,4.26], w: 1.2, h: 2.5, color: '2c3a30', surround: true },
    { t: 'door', head: 'flat', at: [-2,4.26], w: 1.2, h: 2.5, color: '2c3a30', surround: true },
    { t: 'chimneys', at: [[1.6,-1,9.6,0.8,0.8,0]], color: 'b5966e' },
    { t: 'boxes', color: '23221f', near: 2, at: [[6.3,3.85,4.4,0.42,0.08,0.42,0],[6.3,3.35,4.4,0.22,0.08,0.22,0]] },
    { t: 'boxes', color: 'e8e2c4', near: 2, at: [[6.3,3.4,4.4,0.3,0.45,0.3,0]] },
    { t: 'rods', near: 2, color: 'a98a45', lines: [[[6.3,3.05,3.95],[6.3,3.4,4.4],0.05]] },
    { t: 'boxes', color: '23221f', near: 2, at: [[9.6,3.85,4.4,0.42,0.08,0.42,0],[9.6,3.35,4.4,0.22,0.08,0.22,0]] },
    { t: 'boxes', color: 'e8e2c4', near: 2, at: [[9.6,3.4,4.4,0.3,0.45,0.3,0]] },
    { t: 'rods', near: 2, color: 'a98a45', lines: [[[9.6,3.05,3.95],[9.6,3.4,4.4],0.05]] },
    { t: 'boxes', color: '23221f', near: 2, at: [[12.9,3.85,4.4,0.42,0.08,0.42,0],[12.9,3.35,4.4,0.22,0.08,0.22,0]] },
    { t: 'boxes', color: 'e8e2c4', near: 2, at: [[12.9,3.4,4.4,0.3,0.45,0.3,0]] },
    { t: 'rods', near: 2, color: 'a98a45', lines: [[[12.9,3.05,3.95],[12.9,3.4,4.4],0.05]] },
    { t: 'boxes', color: '23221f', near: 2, at: [[16.2,3.85,4.4,0.42,0.08,0.42,0],[16.2,3.35,4.4,0.22,0.08,0.22,0]] },
    { t: 'boxes', color: 'e8e2c4', near: 2, at: [[16.2,3.4,4.4,0.3,0.45,0.3,0]] },
    { t: 'rods', near: 2, color: 'a98a45', lines: [[[16.2,3.05,3.95],[16.2,3.4,4.4],0.05]] },
    {
      t: 'rods',
      color: 'b4602f',
      lines: [
        [[20.5,0,-2.4],[20.5,2.9,-2.4],0.08],
        [[20.5,0,1.4],[20.5,2.9,1.4],0.08],
        [[20.5,2.9,-2.4],[20.5,3.6,-1.4],0.08],
        [[20.5,3.6,-1.4],[20.5,3.6,0.4],0.08],
        [[20.5,3.6,0.4],[20.5,2.9,1.4],0.08]
      ]
    },
    {
      t: 'rods',
      color: '26382e',
      lines: [
        [[20.12,0,-2.2],[20.12,2.8,-2.2],0.035],
        [[20.12,0,-1.86],[20.12,2.8,-1.86],0.035],
        [[20.12,0,-1.52],[20.12,2.8,-1.52],0.035],
        [[20.12,0,-1.1800000000000002],[20.12,2.8,-1.1800000000000002],0.035],
        [[20.12,0,-0.8400000000000001],[20.12,2.8,-0.8400000000000001],0.035],
        [[20.12,0,-0.5],[20.12,2.8,-0.5],0.035],
        [[20.12,0,-0.16000000000000014],[20.12,2.8,-0.16000000000000014],0.035],
        [[20.12,0,0.18000000000000016],[20.12,2.8,0.18000000000000016],0.035],
        [[20.12,0,0.52],[20.12,2.8,0.52],0.035],
        [[20.12,0,0.8599999999999999],[20.12,2.8,0.8599999999999999],0.035],
        [[20.12,0,1.2000000000000002],[20.12,2.8,1.2000000000000002],0.035],
        [[20.12,2.8,-2.2],[20.12,2.8,1.2],0.05],
        [[20.12,1.2,-2.2],[20.12,1.2,1.2],0.05]
      ]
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
