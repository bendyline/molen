// Yuanzhao Temple: Yuanzhao temple on Mount Wutai, built up the slope from south to north on its mapped outlines: the wide entrance gate, the small hall of the heavenly kings, the large main hall with a double roof, long side ranges, and at the top a closed court round a white Tibetan stupa. Red walls on gray brick feet, dark gray tile roofs with ornamented ridges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yuanzhao_temple',
  title: 'Yuanzhao Temple',
  anchor: [113.59015234,39.01075778],
  heading: -12,
  description: 'Yuanzhao temple on Mount Wutai, built up the slope from south to north on its mapped outlines: the wide entrance gate, the small hall of the heavenly kings, the large main hall with a double roof, long side ranges, and at the top a closed court round a white Tibetan stupa. Red walls on gray brick feet, dark gray tile roofs with ornamented ridges.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.7,
    z: -33.6,
    step: 7,
    nx: 11,
    h: [10.3,9.9,9.2,8.2,7.1,6,4.7,2.8,0.9,-0.8,-2.4,8.5,8.3,7.7,6.9,5.9,4.8,3.6,2.1,0.5,-1.3,-3.2,7,6.8,6.2,5.6,4.7,3.6,2.6,1.6,0.1,-1.7,-3.6,5.5,5.3,4.7,4.1,3.2,2.3,1.6,1,-0.4,-2.1,-3.9,4.5,4.1,3.3,2.6,1.8,1.1,0.7,0.3,-1,-2.6,-4.3,3.5,2.9,2.2,1.4,0.7,0,-0.2,-0.5,-1.6,-2.9,-4.7,2.2,1.6,1,0.3,-0.5,-1,-1.2,-1.6,-2.6,-3.7,-5.3,0.6,0.3,-0.2,-0.6,-1.2,-1.7,-2,-2.6,-3.4,-4.4,-5.8,-0.6,-0.8,-1.2,-1.5,-1.8,-2.2,-2.6,-3.3,-4.1,-5.1,-6.4,-1.5,-1.5,-1.6,-1.8,-2.1,-2.6,-3.1,-3.9,-4.7,-5.9,-7.1,-2.2,-2.1,-2,-2,-2.3,-3,-3.8,-4.8,-5.8,-6.8,-7.9,-2.7,-2.6,-2.5,-2.4,-2.7,-3.5,-4.5,-5.8,-6.9,-7.7,-8.7,-3.2,-3.1,-3,-2.9,-3.4,-4.2,-5.3,-6.6,-7.7,-8.5,-9.5,-3.8,-3.5,-3.6,-3.6,-4.2,-4.9,-6.1,-7.3,-8.3,-9.2,-10.3,-4.4,-4.1,-4.4,-4.6,-5,-5.5,-6.6,-7.7,-8.9,-10,-11.3,-5.3,-4.9,-5.1,-5.4,-5.7,-6.1,-7,-8,-9.6,-11.1,-12.6,-6.1,-5.7,-5.7,-5.7,-5.9,-6.4,-7.5,-8.7,-10.5,-12.3,-13.9,-7.2,-6.5,-6,-6,-6,-6.8,-8.1,-9.5,-11.3,-13.1,-15.1,-8.4,-7,-6,-6.3,-6.4,-7.5,-8.8,-10.4,-12.1,-14.1,-16.3,-9.2,-7.7,-6.4,-6.6,-7,-8.3,-9.6,-11.3,-13,-15.1,-17.3,-10,-8.7,-7.7,-7.5,-7.8,-9.1,-10.4,-12.2,-13.9,-16.1,-18.3,-10.9,-9.8,-8.9,-8.1,-8.5,-9.8,-11.2,-13,-14.8,-16.8,-19,-11.8,-11,-10.4,-9.7,-10,-10.9,-12.2,-13.8,-15.6,-17.5,-19.4,-12.8,-12.2,-12,-11.6,-11.7,-12.1,-13.3,-14.8,-16.3,-18,-19.8]
  }
};

const design = {
  deg: -5,
  tone: {
    wall: '9c3b2f',
    wall2: '8a8a86',
    trim: 'd6d2c6',
    roof: '5a5d5e',
    base: '8a8a86',
    glass: '3f6a4c',
    door: '7d2a22',
    gold: 'c99a3a'
  },
  mat: { wall: 'plaster_lime', wall2: 'brick', trim: 'stone_marble', roof: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { ring: [[-24.2,34.4],[-23,47.7],[5.3,45],[3.9,31.6]] },
      grow: -1,
      h: 5.4,
      floors: 1,
      face: {
        style: 'shoji',
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        frame: '7d2a22',
        glass: '3f6a4c',
        surround: 'none',
        bay: 4.9,
        w: 3.3
      },
      faces: { "0": { style: 'blank' }, "2": { style: 'blank' } },
      base: { h: 1 },
      cornice: 'corbel',
      corniceColor: '3f7a70',
      roof: { type: 'flared', rise: 2.2, top: 1.5, over: 1.4, lift: 0.3 }
    },
    {
      of: { rect: [-9.5,39.7,21,6.8,-5.4] },
      y: 6.6,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: '3f7a70',
      roof: { type: 'irimoya', dir: -5.4, rise: 4, over: 1.6, lift: 0.4, gablet: 0.5, gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-16.3,78.6],[-15.8,87.2],[2,86],[1.6,77.2]] },
      grow: -0.6,
      h: 4.6,
      floors: 1,
      face: {
        style: 'shoji',
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        frame: '7d2a22',
        glass: '3f6a4c',
        surround: 'none',
        bay: 5.4,
        w: 2.6
      },
      faces: { "0": { style: 'blank' }, "2": { style: 'blank' } },
      base: { h: 0.9 },
      cornice: 'corbel',
      corniceColor: '3f7a70',
      roof: { type: 'irimoya', dir: -4, rise: 3.8, over: 1.3, lift: 0.4, gablet: 0.5, gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-15.7,106.9],[-15.1,116.3],[13.5,113.8],[12.4,104.4]] },
      grow: -0.5,
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.9 },
      cornice: 'corbel',
      corniceColor: '3f7a70',
      roof: { type: 'irimoya', dir: -5, rise: 4, over: 1.3, lift: 0.4, gablet: 0.5, gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-38.3,36.9],[-35.9,52.4],[-30.1,90.1],[-20.3,88.4],[-26.1,50.9],[-28.5,35.4]] },
      grow: -0.5,
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.7, h: 0.5, lights: [3,2], frame: '7d2a22', glass: '3f6a4c', surround: 'none' },
      base: { h: 0.7 },
      roof: { type: 'gable', rise: 3, over: 0.8, verge: 'none', gableColor: '8a8a86' }
    },
    {
      of: { ring: [[6.4,33.4],[8.2,47.3],[10.6,88.3],[13.5,113.8],[21.7,113],[18.8,87.5],[14.7,46.5],[13.2,32.7]] },
      grow: -0.4,
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.7, h: 0.5, lights: [3,2], frame: '7d2a22', glass: '3f6a4c', surround: 'none' },
      base: { h: 0.7 },
      roof: { type: 'gable', rise: 2.8, over: 0.7, verge: 'none', gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-29.6,14.4],[-28.7,24.2],[10.2,20.9],[9.4,11],[-1.6,11.7],[-20.7,13.4]] },
      grow: -0.4,
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.7, h: 0.5, lights: [3,2], frame: '7d2a22', glass: '3f6a4c', surround: 'none' },
      base: { h: 0.7 },
      roof: { type: 'hip', rise: 3, over: 0.9 }
    },
    {
      of: { ring: [[-32,-12.7],[-29.7,13.6],[-20.8,12.8],[-22.8,-13.4]] },
      grow: -0.4,
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.7, h: 0.5, lights: [3,2], frame: '7d2a22', glass: '3f6a4c', surround: 'none' },
      base: { h: 0.7 },
      roof: { type: 'gable', rise: 2.8, over: 0.8, verge: 'none', gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-4.7,-28.5],[-1.7,11],[9.4,10.3],[6.2,-29.3]] },
      grow: -0.4,
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.7, h: 0.5, lights: [3,2], frame: '7d2a22', glass: '3f6a4c', surround: 'none' },
      base: { h: 0.7 },
      roof: { type: 'gable', rise: 3, over: 0.8, verge: 'none', gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-23.2,-27],[-22.5,-17.4],[-4.4,-18.6],[-5.1,-28.4]] },
      grow: -0.5,
      h: 4.8,
      floors: 1,
      face: {
        style: 'shoji',
        h: 0.72,
        sillAt: 0.06,
        lights: [4,3],
        frame: '7d2a22',
        glass: '3f6a4c',
        surround: 'none',
        bay: 4.4,
        w: 2.6
      },
      faces: { "0": { style: 'blank' }, "2": { style: 'blank' } },
      base: { h: 0.9 },
      cornice: 'corbel',
      corniceColor: '3f7a70',
      roof: { type: 'irimoya', dir: -5, rise: 3.8, over: 1.2, lift: 0.4, gablet: 0.5, gableColor: '8a8a86' }
    },
    {
      of: { ring: [[-17.2,-5.3],[-16.7,1.4],[-10.2,0.9],[-10.9,-5.9]] },
      h: 2.4,
      floors: 1,
      slot: 'trim',
      color: 'dcd9d0',
      face: 'blank',
      base: { h: 0.7, out: 0.3, color: 'c9c5ba' },
      cornice: 'band',
      roof: { type: 'flat', slot: 'trim', color: 'd6d3ca' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-13.75,-2.2],
      n: 12,
      slot: 'trim',
      color: 'e6e4dd',
      layers: [[2.35,2.3],[3,2.3],[3.05,1.75],[4.6,2.25],[5.6,2.15],[6.4,1.2],[6.6,0.75],[10.2,0.32],[10.25,1.05],[10.5,0.95]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-13.75,-2.2],
      n: 8,
      slot: 'trim',
      color: 'c99a3a',
      layers: [[10.5,0.3],[11,0.42],[11.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-16,-4.6],
      n: 8,
      slot: 'trim',
      color: 'dedbd3',
      layers: [[2.35,0.55],[3.2,0.62],[3.7,0.3],[5.2,0.1],[5.6,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-11.7,-5],
      n: 8,
      slot: 'trim',
      color: 'dedbd3',
      layers: [[2.35,0.55],[3.2,0.62],[3.7,0.3],[5.2,0.1],[5.6,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-11.2,0.2],
      n: 8,
      slot: 'trim',
      color: 'dedbd3',
      layers: [[2.35,0.55],[3.2,0.62],[3.7,0.3],[5.2,0.1],[5.6,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-15.6,0.5],
      n: 8,
      slot: 'trim',
      color: 'dedbd3',
      layers: [[2.35,0.55],[3.2,0.62],[3.7,0.3],[5.2,0.1],[5.6,0.03]]
    },
    { t: 'door', mass: 3, edge: 1, x: 4.200000000000001, w: 2.2, h: 3, head: 'round', color: '7d2a22', surround: 'arch' },
    { t: 'door', mass: 3, edge: 1, x: 9, w: 2.2, h: 3, head: 'round', color: '7d2a22', surround: 'arch' },
    { t: 'door', mass: 3, edge: 1, x: 13.8, w: 2.7, h: 3.5, head: 'round', color: '7d2a22', surround: 'arch' },
    { t: 'door', mass: 3, edge: 1, x: 18.6, w: 2.2, h: 3, head: 'round', color: '7d2a22', surround: 'arch' },
    { t: 'door', mass: 3, edge: 1, x: 23.4, w: 2.2, h: 3, head: 'round', color: '7d2a22', surround: 'arch' },
    { near: 1, t: 'door', mass: 3, edge: 3, x: 4.200000000000001, w: 2.2, h: 3, head: 'round', color: '7d2a22' },
    { near: 1, t: 'door', mass: 3, edge: 3, x: 9, w: 2.2, h: 3, head: 'round', color: '7d2a22' },
    { near: 1, t: 'door', mass: 3, edge: 3, x: 13.8, w: 2.2, h: 3, head: 'round', color: '7d2a22' },
    { near: 1, t: 'door', mass: 3, edge: 3, x: 18.6, w: 2.2, h: 3, head: 'round', color: '7d2a22' },
    { near: 1, t: 'door', mass: 3, edge: 3, x: 23.4, w: 2.2, h: 3, head: 'round', color: '7d2a22' },
    { near: 1, t: 'door', mass: 6, edge: 1, x: 19.4, w: 2.8, h: 3.4, color: '7d2a22' },
    { near: 1, t: 'steps', mass: 0, edge: 1, w: 5, n: 6, h: 0.95 },
    { near: 1, t: 'steps', mass: 2, edge: 1, w: 3.6, n: 5, h: 0.85 },
    { near: 1, t: 'steps', mass: 3, edge: 1, w: 18, n: 5, h: 0.85 },
    { near: 1, t: 'wall', path: [[-12.6,74.4],[-13.8,63.4]], h: 0.95, thick: 0.22, slot: 'trim', color: 'e2dfd6' },
    { near: 1, t: 'wall', path: [[-1.6,73.4],[-2.8,62.4]], h: 0.95, thick: 0.22, slot: 'trim', color: 'e2dfd6' },
    { near: 1, t: 'wall', path: [[-14.6,57.4],[-15.2,51.2]], h: 0.95, thick: 0.22, slot: 'trim', color: 'e2dfd6' },
    { near: 1, t: 'wall', path: [[-2,56.4],[-2.6,50]], h: 0.95, thick: 0.22, slot: 'trim', color: 'e2dfd6' },
    { near: 1, t: 'ridge', at: [-9.5,39.7], w: 17.4, y: 13.6, h: 0.55, d: 0.4, tail: 0.8, deg: -5.4, color: '66706c' },
    { near: 1, t: 'ridge', at: [-7.1,82.2], w: 13, y: 8.4, h: 0.55, d: 0.4, tail: 0.8, deg: -4, color: '66706c' },
    { near: 1, t: 'ridge', at: [-1.2,110.4], w: 22.4, y: 9, h: 0.55, d: 0.4, tail: 0.8, deg: -5, color: '66706c' },
    { near: 1, t: 'ridge', at: [-13.8,-22.9], w: 13.4, y: 8.6, h: 0.55, d: 0.4, tail: 0.8, deg: -5, color: '66706c' },
    {
      near: 2,
      t: 'turned',
      at: [-7.6,93],
      n: 8,
      slot: 'door',
      color: '4a4438',
      layers: [[0,0.5],[0.5,0.4],[0.9,0.8],[1.5,0.85],[1.7,0.5],[2.4,0.45],[2.5,0.8],[2.8,0.4],[3.4,0.35],[3.5,0.6],[4,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-8.6,54.6],
      n: 8,
      slot: 'door',
      color: '4a4438',
      layers: [[0,0.5],[0.5,0.4],[0.9,0.8],[1.5,0.85],[1.7,0.5],[2.4,0.45],[2.5,0.8],[2.8,0.4],[3.4,0.35],[3.5,0.6],[4,0.05]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'b9b6ac',
      at: [[-14.4,0,53.6,1,3,0.4,-5],[-2.6,0,52.6,1,3,0.4,-5],[-13.4,0,91.6,1,3,0.4,-5],[-1.4,0,90.6,1,3,0.4,-5]]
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
