// Gethsemane Church: Gethsemane Church in Prenzlauer Berg, Berlin: a red brick church of 1893 with a tall front tower carrying a clock, a gabled portal with a rose window above, four brick pinnacles and a slender pale green spire; a polygonal choir behind and a statue of Christ before the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gethsemane_church',
  title: 'Gethsemane Church',
  anchor: [13.4161093,52.54771483],
  heading: 75.96375653,
  description: 'Gethsemane Church in Prenzlauer Berg, Berlin: a red brick church of 1893 with a tall front tower carrying a clock, a gabled portal with a rose window above, four brick pinnacles and a slender pale green spire; a polygonal choir behind and a statue of Christ before the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9c5642', trim: 'b87a5e', roof: '565a5e', base: '80685a', glass: '2e3644', door: '4a2c20' },
  mat: { wall: 'brick', roof: 'slate', trim: 'brick' },
  masses: [
    {
      of: { rect: [0,-2,21,34,0] },
      h: 16.5,
      floors: [7,9],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.6,
        h: 0.6,
        sillAt: 0.2,
        frame: 'c8b49a',
        surround: 'arch',
        trim: 'b87a5e',
        rows: { "0": { w: 1.4, h: 0.5 } }
      },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'b87a5e',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.4, gableColor: '9c5642', verge: 'coped' }
    },
    {
      of: { rect: [0,-5.5,33,8.6,0] },
      h: 16.5,
      floors: [7,9],
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, sillAt: 0.2, frame: 'c8b49a', surround: 'arch', trim: 'b87a5e' },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'b87a5e',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.4, gableColor: '9c5642', verge: 'coped' }
    },
    {
      of: { ring: [[-10.5,-19],[-6.5,-26],[-2.3,-29],[2.3,-29],[7,-26.2],[10.5,-19]] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55, sillAt: 0.2, frame: 'c8b49a', surround: 'arch', trim: 'b87a5e' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'b87a5e',
      roof: { type: 'pyramid', rise: 8.5 }
    },
    {
      of: { rect: [-7.3,17.2,7,5.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.6, sillAt: 0.2, frame: 'c8b49a', surround: 'arch', trim: 'b87a5e' },
      cornice: 'corbel',
      corniceColor: 'b87a5e',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '9c5642', verge: 'coped' }
    },
    {
      of: { rect: [8,17.2,7,5.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.6, sillAt: 0.2, frame: 'c8b49a', surround: 'arch', trim: 'b87a5e' },
      cornice: 'corbel',
      corniceColor: 'b87a5e',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '9c5642', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.6,20.8],
      w: 8.4,
      deg: -0.5,
      h: 37,
      stages: [1.2,0.9,1],
      shrink: 0.96,
      buttress: true,
      belfry: { n: 2, w: 1.3, h: 0.66, head: 'round' },
      clock: { r: 1.2 },
      pinnacles: 6,
      top: 'gable',
      topH: 3.2,
      topColor: '86a89a'
    },
    {
      t: 'tower',
      at: [0.6,20.8],
      r: 3.3,
      n: 8,
      y: 37,
      h: 5.6,
      belfry: { n: 1, w: 1, h: 0.66, head: 'pointed' },
      color: '9c5642',
      top: 'spire',
      topH: 22,
      topColor: '86a89a',
      finial: 'cross'
    },
    { t: 'box', at: [0.6,0,25.6], size: [6.6,7,1.6], color: '9c5642' },
    { t: 'sheet', faces: [[[-2.7,7,26.45],[3.9,7,26.45],[0.6,10.8,26.45]]], color: '9c5642' },
    { t: 'rods', color: 'c8b49a', lines: [[[-2.8,7,26.5],[0.6,10.95,26.5],0.18],[[0.6,10.95,26.5],[4,7,26.5],0.18]] },
    { t: 'boxes', at: [[0.6,0,26.42,3.2,4.2,0.08]], color: '3a241a' },
    { t: 'turned', at: [0.6,26.46], layers: [[4.2,1.6],[4.21,0.01]], color: '3a241a', n: 16 },
    { t: 'cable', from: [-1.25,4,26.55], to: [2.45,4,26.55], sag: -2.1, r: 0.22, color: 'c8b49a' },
    {
      t: 'rods',
      color: 'c8b49a',
      near: 1,
      lines: [
        [[2.3,13.4,25.15],[2.1705952052691875,14.050561835020654,25.15],0.16],
        [[2.1705952052691875,14.050561835020654,25.15],[1.8020815280171307,14.60208152801713,25.15],0.16],
        [[1.8020815280171307,14.60208152801713,25.15],[1.2505618350206527,14.970595205269188,25.15],0.16],
        [[1.2505618350206527,14.970595205269188,25.15],[0.6000000000000001,15.1,25.15],0.16],
        [[0.6000000000000001,15.1,25.15],[-0.05056183502065259,14.970595205269188,25.15],0.16],
        [[-0.05056183502065259,14.970595205269188,25.15],[-0.6020815280171307,14.60208152801713,25.15],0.16],
        [[-0.6020815280171307,14.60208152801713,25.15],[-0.9705952052691874,14.050561835020654,25.15],0.16],
        [[-0.9705952052691874,14.050561835020654,25.15],[-1.1,13.4,25.15],0.16],
        [[-1.1,13.4,25.15],[-0.9705952052691876,12.749438164979347,25.15],0.16],
        [[-0.9705952052691876,12.749438164979347,25.15],[-0.6020815280171311,12.19791847198287,25.15],0.16],
        [[-0.6020815280171311,12.19791847198287,25.15],[-0.05056183502065359,11.829404794730813,25.15],0.16],
        [[-0.05056183502065359,11.829404794730813,25.15],[0.5999999999999996,11.700000000000001,25.15],0.16],
        [[0.5999999999999996,11.700000000000001,25.15],[1.2505618350206529,11.829404794730813,25.15],0.16],
        [[1.2505618350206529,11.829404794730813,25.15],[1.8020815280171303,12.19791847198287,25.15],0.16],
        [[1.8020815280171303,12.19791847198287,25.15],[2.170595205269187,12.749438164979347,25.15],0.16],
        [[2.170595205269187,12.749438164979347,25.15],[2.3,13.4,25.15],0.16]
      ]
    },
    { t: 'boxes', at: [[0.6,11.9,25,3,3,0.1,0]], color: '343c4a' },
    {
      t: 'statue',
      at: [6.2,27.6],
      h: 2.6,
      pedestal: [2.6,1.4],
      stone: '9c5642',
      color: 'e2ded2',
      arms: ["chest","bent"],
      wear: 'robe',
      hair: 'long',
      beard: true
    },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.6, w: 0.9, d: 1, h: 15.5, pinnacle: 2.6 },
    { t: 'buttresses', mass: 2, edges: [0,1,2,3,4], n: 1, w: 0.9, d: 1, h: 13, pinnacle: 2.4 }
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
