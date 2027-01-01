// Worksop Priory: Worksop Priory: a long Norman nave of buff stone with round-headed windows, two square battlemented towers flanking the west doorway, a gabled south porch, and the modern east end with a tower and thin spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'worksop_priory',
  title: 'Worksop Priory',
  anchor: [-1.11569539,53.30383793],
  heading: 85.03025927,
  description: 'Worksop Priory: a long Norman nave of buff stone with round-headed windows, two square battlemented towers flanking the west doorway, a gabled south porch, and the modern east end with a tower and thin spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b8a580', trim: 'c8b694', roof: '5a5e64', base: '968668', glass: '343c44', door: '3e2c1e' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,3.6,10,43,0] },
      h: 13.6,
      floors: [7.4,6.2],
      face: {
        style: 'romanesque',
        bay: 4.2,
        w: 1.3,
        h: 0.55,
        sillAt: 0.22,
        frame: 'c8b694',
        surround: 'arch',
        trim: 'c8b694',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2, gableColor: 'b8a580', verge: 'coped' }
    },
    {
      of: { rect: [7,3.6,4.6,40,0] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: 'c8b694', surround: 'arch', trim: 'c8b694' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 28 }
    },
    {
      of: { rect: [-7,3.6,4.6,40,0] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: 'c8b694', surround: 'arch', trim: 'c8b694' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 28 }
    },
    {
      of: { rect: [0,-14.7,27.6,10,0] },
      y: 0.02,
      h: 13.2,
      floors: 2,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.55, sillAt: 0.22, frame: 'c8b694', surround: 'arch', trim: 'c8b694' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.2, gableColor: 'b8a580', verge: 'coped' }
    },
    {
      of: { rect: [2.4,-25.6,23,12,0] },
      y: 0.02,
      h: 9,
      floors: 1,
      color: 'bcaa86',
      face: { style: 'slits', bay: 2.2, w: 0.6, h: 0.7, frame: 'c8b694' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, gableColor: 'bcaa86' }
    },
    {
      of: { rect: [0,-14.7,7.4,7.4,0] },
      y: 13,
      h: 9,
      floors: 1,
      color: 'bcaa86',
      face: { style: 'slits', bay: 1.8, w: 0.5, h: 0.6, frame: 'c8b694' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [13.4,8,5.4,5.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: 'b8a580', verge: 'coped' }
    },
    {
      of: { rect: [0,29.2,8.4,4,0] },
      y: 0.02,
      h: 14.4,
      floors: [7,7.4],
      face: 'blank',
      cornice: 'band',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.1, gableColor: 'b8a580', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-9.6,27.4],
      w: 8.2,
      h: 29,
      stages: [1.3,1,1,0.95],
      shrink: 0.98,
      belfry: { n: 2, w: 1.2, h: 0.58, head: 'pointed' },
      buttress: true,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [9.6,27.4],
      w: 8.2,
      h: 29,
      stages: [1.3,1,1,0.95],
      shrink: 0.98,
      belfry: { n: 2, w: 1.2, h: 0.58, head: 'pointed' },
      buttress: true,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    { t: 'turned', at: [0,-14.7], layers: [[22,1.1],[23,0.7],[39,0.05]], color: '4a4c4c', n: 8 },
    { t: 'finial', at: [0,-14.7], y: 38.8, kind: 'cross', h: 1.2 },
    { t: 'door', mass: 7, edge: 0, w: 3, h: 5, head: 'round', surround: 'arch', steps: 1 },
    { t: 'window', mass: 7, edge: 0, y: 7.4, w: 2.6, h: 6, head: 'round' },
    { t: 'door', mass: 6, edge: 1, w: 2.4, h: 3.6, head: 'pointed', surround: 'arch' }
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
