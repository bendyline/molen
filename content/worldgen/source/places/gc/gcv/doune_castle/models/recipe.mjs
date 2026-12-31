// Doune Castle: Fourteenth-century castle beside the Teith: a tall gatehouse tower with a round stair front, the great hall and kitchen tower under steep roofs, and a high curtain wall closing the courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'doune_castle',
  title: 'Doune Castle',
  anchor: [-4.0502366,56.1850865],
  heading: 7,
  description: 'Fourteenth-century castle beside the Teith: a tall gatehouse tower with a round stair front, the great hall and kitchen tower under steep roofs, and a high curtain wall closing the courtyard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.4,
    z: -29.8,
    step: 6,
    nx: 11,
    h: [0.2,0.4,0.7,1,1.2,1.4,1.6,1.7,1.8,1.8,1.8,-0.2,0.1,0.4,0.8,1,1.2,1.5,1.7,1.8,1.8,1.8,-0.5,-0.2,0.1,0.4,0.7,1,1.3,1.6,1.8,1.8,1.8,-0.9,-0.6,-0.3,0.1,0.4,0.8,1.1,1.4,1.6,1.7,1.8,-1.3,-1,-0.7,-0.3,0.1,0.5,0.8,1.1,1.3,1.5,1.7,-1.7,-1.4,-1.1,-0.7,-0.3,0.1,0.4,0.8,1.1,1.4,1.5,-2.2,-1.8,-1.5,-1.1,-0.7,-0.3,0.1,0.5,0.8,1.1,1.2,-2.6,-2.3,-1.9,-1.5,-1.1,-0.8,-0.4,0.1,0.4,0.7,0.9,-3,-2.7,-2.4,-2,-1.6,-1.3,-0.9,-0.4,-0.1,0.2,0.4,-3.4,-3.1,-2.8,-2.5,-2.2,-1.8,-1.4,-1,-0.6,-0.3,-0.1,-3.8,-3.6,-3.3,-3,-2.7,-2.3,-1.9,-1.5,-1.2,-0.9,-0.6,-4.2,-4,-3.8,-3.5,-3.2,-2.8,-2.4,-2.1,-1.7,-1.4,-1.2]
  }
};

const design = {
  tone: { wall: 'a2897a', trim: 'b8a494', roof: '6a6660', base: '8a7466', glass: '221c1a', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [16.6,-16,13.6,13.4,0] },
      h: 23,
      floors: [5,4.6,4.6,4.6,4.2],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1,
        h: 0.36,
        surround: 'flat',
        trim: 'b8a494',
        glass: '221c1a',
        rows: { "0": 'blank' }
      },
      base: { h: 1, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'stepped', over: 0, maxGable: 18 }
    },
    {
      of: { circle: [21.4,-21.4,4.1,16,0] },
      h: 25,
      floors: [5,5,5,5,5],
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.4 },
      base: { h: 1, out: 0.4 },
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.2, gap: 0.8, h: 1, t: 0.6 } }
    },
    {
      of: { rect: [1,-15.6,17.4,12,0] },
      h: 13.6,
      floors: [4.4,6,3.2],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1,
        h: 0.36,
        surround: 'flat',
        trim: 'b8a494',
        glass: '221c1a',
        rows: { "0": 'slits', "1": { style: 'arched', bay: 4.6, w: 1.6, h: 0.55 } }
      },
      base: { h: 1, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, over: 0, verge: 'stepped', dir: 0 }
    },
    {
      of: {
        ring: [[-16.2,-21.2],[-7.5,-21],[-7.5,-9.4],[-11.5,-3],[-11.4,2.8],[-13.6,5.6],[-21.2,7.6],[-24,-1.6],[-19.7,-3],[-15.4,-11.6]]
      },
      h: 16.4,
      floors: [4.4,4.4,4.2,3.4],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1,
        h: 0.36,
        surround: 'flat',
        trim: 'b8a494',
        glass: '221c1a',
        rows: { "0": 'blank' }
      },
      base: { h: 1 },
      cornice: 'corbel',
      y: 0.03,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.2, gap: 0.8, h: 1, t: 0.6 } }
    },
    {
      of: { rect: [-15.6,0,8,8,-14] },
      h: 19.2,
      floors: 5,
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1,
        h: 0.36,
        surround: 'flat',
        trim: 'b8a494',
        glass: '221c1a',
        rows: { "0": 'blank' }
      },
      y: 0.04,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, over: 0, verge: 'stepped', dir: -14 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[24.5,-9.4],[24.6,23.4],[-8,24.6],[-12,12],[-13.4,5]],
      h: 11.6,
      thick: 1.8,
      crenel: true,
      color: 'a2897a',
      holes: [
        { edge: 0, at: 0.5, n: 4, w: 1, h: 1.6, sill: 6, head: 'round' },
        { edge: 1, at: 0.5, n: 4, w: 1, h: 1.6, sill: 6, head: 'round' }
      ]
    },
    { t: 'turned', at: [24.6,23.4], n: 10, layers: [[0,1.7],[10.8,1.7],[11,2],[13.2,2]], color: 'a2897a', slot: 'wall' },
    { t: 'turned', at: [-8,24.6], n: 10, layers: [[0,1.7],[10.8,1.7],[11,2],[13.2,2]], color: 'a2897a', slot: 'wall' },
    { t: 'turned', at: [8,24.2], n: 10, layers: [[0,1.7],[10.8,1.7],[11,2],[13.2,2]], color: 'a2897a', slot: 'wall' },
    { t: 'portal', mass: 0, edge: 2, w: 5, h: 6, d: 0.5, doorW: 3, doorH: 4.2, rise: 0.4 },
    { t: 'chimneys', at: [[-4,-15.6,21,1.2,2],[11,-15.6,21,1.2,2],[-20,0,19.5,1.6,1]], color: '8e776a' },
    { t: 'flag', at: [16.6,-16], y: 28, h: 5, color: '3a5a9a' }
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
