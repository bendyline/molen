// Royaumont Abbey: Royaumont Abbey: the long pale limestone monks building with pointed ground-floor windows, buttresses and a tall brown tile roof with dormers, the cloister of pointed arches, and the lone tall stair turret of the demolished abbey church.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royaumont_abbey',
  title: 'Royaumont Abbey',
  anchor: [2.38214467,49.14748323],
  heading: 93.13635837,
  description: 'Royaumont Abbey: the long pale limestone monks building with pointed ground-floor windows, buttresses and a tall brown tile roof with dormers, the cloister of pointed arches, and the lone tall stair turret of the demolished abbey church.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -76.5,
    z: -61.8,
    step: 6,
    nx: 23,
    h: [0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0.2,0.2,0.1,0,-0.2,-0.4,-0.6,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.1,0.1,0,0,0,0,0,-0.1,-0.1,-0.2,-0.4,-0.6,-0.9,0.5,0.4,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0,0,0,-0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-0.4,-0.6,-0.8,-1.1,0.6,0.6,0.5,0.5,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-1,-1.2,0.8,0.7,0.6,0.6,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.4,-0.4,-0.5,-0.6,-0.7,-0.9,-1.1,-1.4,0.9,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-1,-1.2,-1.5,1.1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,1.2,1.1,1,0.9,0.8,0.7,0.6,0.4,0.4,0.3,0.1,0,-0.2,-0.3,-0.4,-0.4,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.6,1.4,1.3,1.1,1,1,0.8,0.7,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1.1,-1.4,-1.6,1.5,1.4,1.3,1.2,1.1,1,0.8,0.6,0.5,0.4,0.3,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.6,1.7,1.6,1.4,1.3,1.2,1.1,0.9,0.8,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,-1.3,-1.6,1.8,1.7,1.6,1.5,1.3,1.2,1,0.9,0.7,0.6,0.4,0.3,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1.1,-1.3,-1.6,2,1.9,1.7,1.6,1.5,1.3,1.2,1.1,0.9,0.7,0.5,0.4,0.2,0,-0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.3,-1.6,2.2,2,1.9,1.8,1.6,1.5,1.3,1.2,1,0.8,0.6,0.5,0.3,0,-0.1,-0.2,-0.4,-0.6,-0.7,-0.9,-1.1,-1.4,-1.6,2.3,2.2,2.1,1.9,1.7,1.6,1.4,1.3,1.1,0.8,0.7,0.5,0.3,0.1,0,-0.2,-0.3,-0.6,-0.7,-0.9,-1.1,-1.4,-1.7,2.5,2.4,2.2,2.1,1.8,1.6,1.5,1.3,1.1,0.9,0.8,0.6,0.4,0.2,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.4,-1.7,2.6,2.4,2.3,2.1,1.9,1.7,1.5,1.3,1.2,1,0.8,0.6,0.4,0.3,0.1,-0.1,-0.3,-0.4,-0.7,-0.9,-1.2,-1.4,-1.7,2.7,2.5,2.4,2.2,2,1.8,1.6,1.4,1.2,1.1,0.9,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.9,-1.1,-1.4,-1.6,2.7,2.5,2.4,2.3,2,1.8,1.6,1.4,1.3,1.1,0.9,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.6,-0.8,-1.1,-1.3,-1.6,2.6,2.6,2.4,2.3,2,1.8,1.7,1.5,1.3,1.1,0.9,0.7,0.5,0.3,0.2,-0.1,-0.3,-0.4,-0.6,-0.9,-1.1,-1.4,-1.7,2.6,2.5,2.4,2.2,2,1.8,1.6,1.5,1.3,1.1,0.9,0.7,0.5,0.3,0.2,-0.1,-0.3,-0.5,-0.7,-1,-1.3,-1.5,-1.7,2.5,2.4,2.3,2.1,2,1.8,1.6,1.4,1.2,1.1,0.9,0.7,0.5,0.3,0.2,0,-0.3,-0.5,-0.8,-1,-1.3,-1.6,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cdbb95', trim: 'ded0ae', roof: '8f6448', roof2: '4f535a', base: 'b0a182', glass: '343d47', door: '5a3c28' },
  mat: { wall: 'stone_limestone', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.3000000000000007,-20.75,63.4,17.5,0] },
      h: 12.4,
      floors: [4.6,3.8,3.6],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.35, gableColor: 'cdbb95' },
      faces: {
        "2": {
          style: 'classical',
          bay: 4.4,
          w: 1.3,
          h: 0.54,
          frame: 'e4ddd0',
          trim: 'ded0ae',
          surround: 'flat',
          lights: [2,3],
          rows: {
            "0": { style: 'gothic', bay: 4.4, w: 2.2, h: 0.7, sillAt: 0.08, head: 'pointed', frame: 'ded0ae' },
            "2": { style: 'classical', w: 0.9, h: 0.4 }
          }
        }
      }
    },
    {
      of: { rect: [-42.849999999999994,13.7,12.100000000000001,58.6,0] },
      h: 8.4,
      floors: [4.4,4],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.35, gableColor: 'cdbb95' },
      color: 'c8b793'
    },
    {
      of: { rect: [-14.700000000000001,44.8,69,24.4,0] },
      h: 11,
      floors: [4.6,3.8,3.6],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.35, gableColor: 'cdbb95' }
    },
    {
      of: { rect: [8.8,10.3,14.4,44.6,0] },
      h: 11,
      floors: [4.6,3.8,3.6],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.35, gableColor: 'cdbb95' }
    },
    {
      of: { rect: [32.4,27,32.8,18,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.35, gableColor: 'cdbb95' }
    },
    {
      of: { rect: [25.5,-5.199999999999999,19,14,0] },
      h: 10,
      floors: [5,5],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.35, gableColor: 'cdbb95' }
    },
    {
      of: { rect: [37.95,-42.15,17.1,30.299999999999997,0] },
      h: 10,
      floors: [5,5],
      face: { style: 'classical', bay: 4.4, w: 1.3, h: 0.54, frame: 'e4ddd0', trim: 'ded0ae', surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ded0ae',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.35, gableColor: 'cdbb95' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [2], bay: 6.4, w: 1.2, h: 1.3, in: 2, roof: 'gable' },
    { t: 'buttresses', mass: 0, edges: [2], bay: 8.8, w: 1, d: 1.1, h: 8.6 },
    {
      t: 'wall',
      path: [[-32.9,-8.4],[-2.3,-8.4]],
      h: 5,
      thick: 0.6,
      ragged: 0.001,
      step: 9,
      holes: [{"edge":0,"n":8,"bay":3.8,"w":2.8,"h":4,"sill":0.3,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-2,-8.1],[-2,28.700000000000003]],
      h: 5,
      thick: 0.6,
      ragged: 0.001,
      step: 9,
      holes: [{"edge":0,"n":9,"bay":3.8,"w":2.8,"h":4,"sill":0.3,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-2.3,29],[-32.9,29]],
      h: 5,
      thick: 0.6,
      ragged: 0.001,
      step: 9,
      holes: [{"edge":0,"n":8,"bay":3.8,"w":2.8,"h":4,"sill":0.3,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-33.199999999999996,28.700000000000003],[-33.199999999999996,-8.1]],
      h: 5,
      thick: 0.6,
      ragged: 0.001,
      step: 9,
      holes: [{"edge":0,"n":9,"bay":3.8,"w":2.8,"h":4,"sill":0.3,"head":"pointed"}]
    },
    { t: 'box', at: [-17.8,5,-10.2], size: [34.4,0.35,3.7], color: '8f6448' },
    { t: 'box', at: [-17.8,5,30.8], size: [34.4,0.35,3.7], color: '8f6448' },
    { t: 'box', at: [-35,5.05,10.3], size: [3.6,0.35,37.4], color: '8f6448' },
    { t: 'box', at: [-0.3,5.05,10.3], size: [3.6,0.35,37.4], color: '8f6448' },
    {
      t: 'tower',
      at: [-61,-5],
      r: 2.7,
      n: 8,
      h: 29,
      stages: [2,1.4,1],
      belfry: { n: 1, w: 1, h: 0.55, head: 'pointed' },
      top: 'none',
      buttress: true
    },
    {
      t: 'wall',
      path: [[-64,-5],[-64,8]],
      h: [21,6],
      thick: 1.6,
      ragged: 0.3,
      step: 2,
      holes: [{"edge":0,"n":2,"bay":4.4,"w":1.6,"h":5,"sill":5,"head":"pointed"}]
    },
    { t: 'wall', path: [[-55,36],[-55,-12]], h: 2.2, thick: 1, ragged: 0.45 },
    { t: 'wall', path: [[-72,36],[-72,-12],[-55,-12]], h: 1.4, thick: 1, ragged: 0.45 },
    { t: 'turned', at: [-60,-2], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-67,-2], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-60,6], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-67,6], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-60,14], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-67,14], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-60,22], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-67,22], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-60,30], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 },
    { t: 'turned', at: [-67,30], layers: [[0,1.1],[0.9,1],[0.9,0.7],[1.6,0.65],[1.6,0.05]], color: 'cdbb95', near: 1 }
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
