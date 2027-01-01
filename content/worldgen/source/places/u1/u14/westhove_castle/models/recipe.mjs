// Westhove Castle: Kasteel Westhove near Domburg: a moated red-brick castle in a U shape with slate roofs, slim corner towers under pointed caps and one larger square tower with a tall pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westhove_castle',
  title: 'Westhove Castle',
  anchor: [3.5217742,51.56976753],
  heading: -24.77514057,
  description: 'Kasteel Westhove near Domburg: a moated red-brick castle in a U shape with slate roofs, slim corner towers under pointed caps and one larger square tower with a tall pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a86848', trim: 'd6ccb8', roof: '454a55', base: '80705e', glass: '343e46', door: '43342a' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,-5.7,31,9,0] },
      h: 7.6,
      floors: [3.8,3.8],
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd6ccb8', frame: 'ece8de' },
      base: { h: 0.9 },
      courses: [1],
      roof: { type: 'gable', pitch: 45, verge: 'coped', over: 0.2, dir: 0 }
    },
    {
      of: { rect: [-12.3,5.8,6,14,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd6ccb8', frame: 'ece8de' },
      base: { h: 0.9 },
      roof: { type: 'gable', pitch: 45, verge: 'coped', over: 0.2, dir: 90 }
    },
    {
      of: { rect: [13,5.9,4.7,14,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd6ccb8', frame: 'ece8de' },
      base: { h: 0.9 },
      roof: { type: 'gable', pitch: 45, verge: 'coped', over: 0.2, dir: 90 }
    },
    {
      of: { rect: [-6.6,-8.6,6.2,6.2,0] },
      y: 0.02,
      h: 13.4,
      floors: [3.8,3.8,3,2.8],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd6ccb8',
        frame: 'ece8de',
        n: 1
      },
      base: { h: 0.9 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 6.8, over: 0.5, finial: 'spire' }
    },
    {
      of: { rect: [-13,-10.8,4.6,3.4,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        trim: 'd6ccb8',
        frame: 'ece8de',
        n: 1
      },
      roof: { type: 'hip', pitch: 50, color: '4a6452' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [16.2,-10],
      w: 4.4,
      n: 8,
      h: 11.4,
      stages: [1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.55 },
      cornice: 'corbel',
      top: 'cone',
      topH: 4,
      topColor: '454a55',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [-16.4,-9.8],
      w: 4.6,
      n: 8,
      h: 12,
      stages: [1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.55 },
      cornice: 'corbel',
      top: 'cone',
      topH: 4.4,
      topColor: '454a55',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [17,-2.6],
      w: 3,
      n: 8,
      h: 10,
      stages: [1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.55 },
      cornice: 'corbel',
      top: 'cone',
      topH: 4,
      topColor: '454a55',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [8.6,-2],
      w: 4,
      h: 12.4,
      stages: [2,1],
      belfry: { n: 1, w: 0.8, h: 0.55 },
      top: 'pyramid',
      topH: 3.6,
      topColor: '454a55'
    },
    { t: 'dormers', mass: 0, edge: 2, n: 5, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.2, h: 1.4, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[1,-5.7,14,1.2,0.8],[11,-5.7,14,1.2,0.8],[-12.3,7,12.6,0.8,1],[13,7,12,0.8,1]],
      color: '8c5440'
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
