// Worcester Cathedral: Worcester Cathedral: a long church of pinkish-brown sandstone with two pairs of transepts, a tall ornate central tower with corner turrets and pinnacles, gable ends with turrets and tall lancets, and the round chapter house and cloister on the south side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'worcester_cathedral',
  title: 'Worcester Cathedral',
  anchor: [-2.2208147,52.1887359],
  heading: 88,
  description: 'Worcester Cathedral: a long church of pinkish-brown sandstone with two pairs of transepts, a tall ornate central tower with corner turrets and pinnacles, gable ends with turrets and tall lancets, and the round chapter house and cloister on the south side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.6,
    z: -68.5,
    step: 6,
    nx: 15,
    h: [-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-0.8,-1,-1.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,-0.7,-0.8,-0.9,-1,0.3,0.2,0.2,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-1,0.4,0.3,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.4,-0.5,-0.7,-0.8,-0.9,-1,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.8,-0.9,-1,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.9,-1,0.6,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1,0.7,0.6,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1,0.7,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.4,-0.4,-0.5,-0.6,-0.7,-0.9,-1,0.7,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.4,-0.5,-0.7,-0.8,-0.9,-1,0.7,0.5,0.4,0.3,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,0.7,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.8,-0.9,-1,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-1,0.5,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-1,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,-0.8,-0.9,-1,-1,0.5,0.4,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.1,0.4,0.3,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-1,-1.1,-1.1,-1.2,0.3,0.2,0.1,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,-1,-1.1,-1.1,-1.2,-1.3,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-1.5,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.5,-1.5,-1.6,-0.1,-0.2,-0.3,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.4,-1.6,-1.7,-1.8,-2,-0.4,-0.4,-0.5,-0.5,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,-1.7,-1.8,-2,-2.1,-2.3,-0.7,-0.7,-0.8,-0.9,-1,-1.1,-1.3,-1.5,-1.7,-1.8,-2,-2.2,-2.4,-2.6,-2.8,-1.2,-1.2,-1.2,-1.3,-1.4,-1.5,-1.7,-1.9,-2,-2.2,-2.4,-2.6,-2.8,-3,-3.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a38a76', trim: 'bfaa90', roof: '565b63', base: '85705f', glass: '333a45', door: '4a3728' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.6,27.5,11.6,69,0] },
      h: 20,
      floors: [11,9],
      face: {
        style: 'gothic',
        bay: 5.8,
        w: 1.9,
        h: 0.6,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      of: { rect: [0.6,-34.5,11.6,56.8,0] },
      h: 20,
      floors: [11,9],
      face: {
        style: 'gothic',
        bay: 5.2,
        w: 2,
        h: 0.66,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      of: { rect: [-9.6,27,8.8,68,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6,
        w: 2.6,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 20, down: 180, over: 0.2 }
    },
    {
      of: { rect: [10.8,27,8.8,68,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6,
        w: 2.6,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 20, down: 0, over: 0.2 }
    },
    {
      of: { rect: [-9.6,-32,8.8,49,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.2,
        w: 2.4,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 20, down: 180, over: 0.2 }
    },
    {
      of: { rect: [10.8,-32,8.8,49,0] },
      h: 11,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.2,
        w: 2.4,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 20, down: 0, over: 0.2 }
    },
    {
      of: { rect: [1.4,-0.2,43.2,13,0] },
      y: 0.02,
      h: 20,
      floors: [10,10],
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 1.8,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      of: { rect: [1.6,-37.8,41.6,12,0] },
      y: 0.03,
      h: 20,
      floors: [10,10],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.6,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      near: 1,
      of: { rect: [29,-2.2,16,7,0] },
      y: 0.04,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4,
        w: 1.2,
        h: 0.5,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      of: { circle: [38.6,-2.6,9.6,10] },
      y: 0.05,
      h: 12,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8 }
    },
    {
      near: 1,
      of: { rect: [32,8.5,34,6,0] },
      y: 0.06,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.8,
        h: 0.6,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      near: 1,
      of: { rect: [32,41.5,34,6,0] },
      y: 0.07,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.8,
        h: 0.6,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      near: 1,
      of: { rect: [46,25,6,27,0] },
      y: 0.08,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.8,
        h: 0.6,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    },
    {
      near: 1,
      of: { rect: [-19,31,7,8.4,0] },
      y: 0.09,
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.2,
        h: 0.5,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bfaa90',
        frame: 'c6bba6'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: 'a38a76', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.6,-0.2],
      w: 13.3,
      h: 52,
      y: 0.1,
      stages: [3,1.3,1.5],
      belfry: { n: 2, w: 1.8, h: 7 },
      buttress: true,
      top: 'crenel',
      color: 'ae9070',
      quoins: 'bfaa90'
    },
    { t: 'box', at: [0.6,38.6,-0.2], size: [13.7,0.5,13.7], color: 'bfaa90' },
    { t: 'box', at: [0.6,49.6,-0.2], size: [13.8,0.6,13.8], color: 'bfaa90' },
    {
      t: 'turned',
      at: [-5.7,-6.5],
      layers: [[30,1.25],[56,1.2],[56.5,1.55],[57,1.1],[63.5,0.08]],
      color: 'ae9070',
      n: 4
    },
    { t: 'turned', at: [-5.7,6.1], layers: [[30,1.25],[56,1.2],[56.5,1.55],[57,1.1],[63.5,0.08]], color: 'ae9070', n: 4 },
    {
      t: 'turned',
      at: [6.8999999999999995,-6.5],
      layers: [[30,1.25],[56,1.2],[56.5,1.55],[57,1.1],[63.5,0.08]],
      color: 'ae9070',
      n: 4
    },
    {
      t: 'turned',
      at: [6.8999999999999995,6.1],
      layers: [[30,1.25],[56,1.2],[56.5,1.55],[57,1.1],[63.5,0.08]],
      color: 'ae9070',
      n: 4
    },
    {
      t: 'turned',
      at: [-5.800000000000001,-0.2],
      layers: [[52,0.55],[55.3,0.49500000000000005],[55.6,0.66],[58,0.08]],
      color: 'bfaa90',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [7,-0.2],
      layers: [[52,0.55],[55.3,0.49500000000000005],[55.6,0.66],[58,0.08]],
      color: 'bfaa90',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [0.6,-6.6000000000000005],
      layers: [[52,0.55],[55.3,0.49500000000000005],[55.6,0.66],[58,0.08]],
      color: 'bfaa90',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [0.6,6.2],
      layers: [[52,0.55],[55.3,0.49500000000000005],[55.6,0.66],[58,0.08]],
      color: 'bfaa90',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.6000000000000005,62],
      layers: [[0,1.3],[25,1.25],[25.4,1.55],[25.8,1.2],[34,0.08]],
      color: 'a38a76',
      n: 8
    },
    { t: 'turned', at: [6.8,62], layers: [[0,1.3],[25,1.25],[25.4,1.55],[25.8,1.2],[34,0.08]], color: 'a38a76', n: 8 },
    {
      t: 'turned',
      at: [-5.6000000000000005,-63],
      layers: [[0,1.3],[25,1.25],[25.4,1.55],[25.8,1.2],[34,0.08]],
      color: 'a38a76',
      n: 8
    },
    { t: 'turned', at: [6.8,-63], layers: [[0,1.3],[25,1.25],[25.4,1.55],[25.8,1.2],[34,0.08]], color: 'a38a76', n: 8 },
    {
      t: 'turned',
      at: [-20,-6],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-20,5.8],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [22.8,-6],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [22.8,5.8],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-19,-43.6],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [-19,-32],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [22.2,-43.6],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [22.2,-32],
      layers: [[0,1.3],[21,1.25],[21.4,1.55],[21.8,1.2],[28,0.08]],
      color: 'a38a76',
      n: 8,
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 8,
      w: 7.6,
      h: 12,
      head: 'pointed',
      lights: [6,4],
      surround: 'arch',
      trim: 'bfaa90'
    },
    { t: 'portal', mass: 0, edge: 0, w: 5.6, h: 6.4, d: 0.8, rise: 1.8, doorW: 3, doorH: 4.4 },
    { t: 'window', mass: 1, edge: 2, x: 2.1999999999999997, y: 7, w: 1.6, h: 12, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, x: 4.6, y: 7, w: 1.6, h: 12, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, x: 7, y: 7, w: 1.6, h: 12, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, x: 9.4, y: 7, w: 1.6, h: 12, head: 'pointed' },
    { near: 1, t: 'rose', mass: 0, edge: 0, y: 22.4, r: 1.3, petals: 8 },
    { near: 1, t: 'rose', mass: 1, edge: 2, y: 22.4, r: 1.3, petals: 8 },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      y: 6,
      w: 6,
      h: 12,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'bfaa90'
    },
    {
      t: 'window',
      mass: 6,
      edge: 3,
      y: 6,
      w: 6,
      h: 12,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'bfaa90'
    },
    {
      t: 'window',
      mass: 7,
      edge: 1,
      y: 6,
      w: 6,
      h: 12,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'bfaa90'
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      y: 6,
      w: 6,
      h: 12,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'bfaa90'
    },
    { t: 'buttresses', mass: 2, edges: [3], bay: 6, w: 1.1, d: 1.2, h: 11, pinnacle: true },
    { t: 'buttresses', mass: 3, edges: [1], bay: 6, w: 1.1, d: 1.2, h: 11 },
    { t: 'finial', at: [38.6,-2.6], y: 19.8, kind: 'cross', h: 1.6, color: '6c6658' }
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
