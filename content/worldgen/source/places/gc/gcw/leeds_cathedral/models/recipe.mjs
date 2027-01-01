// Leeds Cathedral: Leeds Cathedral: a compact Arts and Crafts Gothic church of warm grey stone with a gabled west front framing tall lancets under a great arch, flanking turrets, and a tall square tower with a pyramid cap and corner pinnacles set back on the north side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leeds_cathedral',
  title: 'Leeds Cathedral',
  anchor: [-1.54682404,53.80061356],
  heading: 95.71059314,
  description: 'Leeds Cathedral: a compact Arts and Crafts Gothic church of warm grey stone with a gabled west front framing tall lancets under a great arch, flanking turrets, and a tall square tower with a pyramid cap and corner pinnacles set back on the north side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a6967e', trim: 'bdae94', roof: '626770', base: '87796a', glass: '2c3442', door: '4a3426', gold: 'c0983c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1,3.5,16.5,34,0] },
      h: 16,
      floors: [1.6,1],
      face: { style: 'lancet', bay: 4.6, w: 1.5, h: 0.6, sillAt: 0.22, frame: 'bdae94', rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.2, gableColor: 'a6967e', verge: 'coped' }
    },
    {
      of: { rect: [12.4,2.6,6.3,29,0] },
      y: 0.02,
      h: 9.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.64, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'simple',
      corniceColor: 'bdae94',
      roof: { type: 'shed', down: 0, pitch: 20 }
    },
    {
      of: { rect: [-10.4,6,6.4,24,0] },
      y: 0.02,
      h: 9.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.64, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'simple',
      corniceColor: 'bdae94',
      roof: { type: 'shed', down: 180, pitch: 20 }
    },
    {
      of: { rect: [-10.6,19.3,6.4,3.2,0] },
      y: 0.02,
      h: 14.6,
      floors: 2,
      face: { style: 'lancet', bay: 4.6, w: 1.1, h: 0.55, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'simple',
      corniceColor: 'bdae94',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [13,17.3,5,3,0] },
      y: 0.02,
      h: 11,
      floors: 2,
      face: { style: 'lancet', bay: 4.6, w: 1, h: 0.5, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'simple',
      corniceColor: 'bdae94',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [1.5,-17,20,7,0] },
      y: 0.02,
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.64, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { circle: [13,-19.4,3.8,8,22.5] },
      y: 0.02,
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 0.9, h: 0.64, sillAt: 0.2, frame: 'bdae94', lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, x: 8.25, y: 7.6, w: 4.4, h: 11, head: 'pointed', frame: 'bdae94', lights: [3,6] },
    { t: 'window', mass: 0, edge: 0, x: 3.95, y: 8, w: 2.1, h: 9.4, head: 'pointed', frame: 'bdae94', lights: [2,5] },
    { t: 'window', mass: 0, edge: 0, x: 12.55, y: 8, w: 2.1, h: 9.4, head: 'pointed', frame: 'bdae94', lights: [2,5] },
    { t: 'box', at: [-1.6,6.6,20.75], size: [0.85,12.8,0.7], color: 'bdae94' },
    { t: 'box', at: [3.6,6.6,20.75], size: [0.85,12.8,0.7], color: 'bdae94' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 6.4,
      h: 5.2,
      d: 1.5,
      rise: 2.6,
      doorW: 3,
      doorH: 4,
      roofColor: 'bdae94',
      color: 'bdae94'
    },
    { t: 'bands', mass: 0, edges: [0], ys: [6.3,20.4], h: 0.4, out: 0.3, color: 'bdae94' },
    { t: 'rose', mass: 0, edge: 0, y: 21.6, r: 0.9, petals: 6 },
    { t: 'finial', at: [1,20.4], y: 24, kind: 'cross', h: 1.6, color: 'bdae94' },
    {
      t: 'tower',
      at: [-7.2,20.8],
      r: 1.25,
      n: 8,
      h: 20.5,
      belfry: false,
      stages: [1,1,1],
      top: 'pyramid',
      topH: 2.4,
      topColor: 'bdae94',
      color: 'a6967e'
    },
    { t: 'turned', at: [-7.2,20.8], layers: [[20.1,1.5],[20.5,1.5]], color: 'bdae94', n: 8 },
    {
      t: 'tower',
      at: [9.2,20.8],
      r: 1.25,
      n: 8,
      h: 20.5,
      belfry: false,
      stages: [1,1,1],
      top: 'pyramid',
      topH: 2.4,
      topColor: 'bdae94',
      color: 'a6967e'
    },
    { t: 'turned', at: [9.2,20.8], layers: [[20.1,1.5],[20.5,1.5]], color: 'bdae94', n: 8 },
    {
      t: 'tower',
      at: [-10.8,-8],
      w: 7.2,
      h: 36,
      stages: [2.3,1.3,1.8],
      belfry: { n: 2, w: 1.3, h: 0.72, head: 'pointed' },
      quoins: false,
      buttress: true,
      pinnacles: true,
      top: 'pyramid',
      topH: 5.5,
      topColor: '626770'
    },
    { t: 'box', at: [-10.8,19.5,-8], size: [7.55,0.45,7.55], color: 'bdae94' },
    { t: 'box', at: [-10.8,27,-8], size: [7.55,0.45,7.55], color: 'bdae94' },
    { t: 'box', at: [-10.8,35.4,-8], size: [7.55,0.45,7.55], color: 'bdae94' },
    { t: 'buttresses', mass: 1, edges: [1], bay: 4.6, w: 0.8, d: 0.9, h: 8.6, pinnacle: true }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
