// Hougoumont: Hougoumont, the walled farm of the Battle of Waterloo: the great barn on the west side, a second lower barn, the white gardener's house over the south gate, and the small surviving chapel, tied together by brick walls round the yard with the north gate beside the barn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hougoumont',
  title: 'Hougoumont',
  anchor: [4.39444448,50.67077834],
  heading: 63.435,
  description: 'Hougoumont, the walled farm of the Battle of Waterloo: the great barn on the west side, a second lower barn, the white gardener\'s house over the south gate, and the small surviving chapel, tied together by brick walls round the yard with the north gate beside the barn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.3,
    z: -41,
    step: 6,
    nx: 15,
    h: [1.4,1.6,1.7,1.9,2,2.1,2.3,2.4,2.5,2.5,2.6,2.6,2.6,2.6,2.5,1.1,1.3,1.5,1.6,1.7,1.9,2,2.1,2.2,2.2,2.3,2.3,2.3,2.3,2.3,0.9,1.1,1.2,1.3,1.5,1.6,1.7,1.8,1.9,1.9,2,2,2.1,2,2,0.6,0.8,0.9,1.1,1.2,1.3,1.4,1.5,1.5,1.6,1.7,1.7,1.8,1.8,1.7,0.2,0.5,0.6,0.8,0.9,1,1.1,1.2,1.2,1.3,1.4,1.4,1.5,1.5,1.4,0,0.2,0.4,0.5,0.7,0.7,0.8,0.9,0.9,1,1.1,1.1,1.1,1.1,1.1,-0.3,-0.1,0.1,0.2,0.4,0.4,0.5,0.6,0.7,0.7,0.8,0.8,0.8,0.8,0.8,-0.6,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.5,0.5,0.6,0.5,0.5,-0.9,-0.7,-0.6,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.2,0.2,0.3,0.3,0.2,-1.1,-1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0,-1.4,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3]
  }
};

const design = {
  front: 2,
  tone: { wall: 'a9806b', wall2: 'cfc4b1', trim: 'c9bda8', roof: 'a4583f', base: 'b8ab97', glass: '33383b', door: '5d7480' },
  mat: {
    wall: 'brick',
    wall2: 'plaster_lime',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    base: 'stone_limestone',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: { ring: [[-16.1,9.5],[15.2,9.8],[15.6,-8.3],[-8.7,-8.8],[-8.8,-5.2],[-15.9,-5.3]] },
      h: 5.2,
      floors: 1,
      face: { style: 'slits', bay: 5.2, w: 0.45, h: 1.1, sillAt: 0.45 },
      base: { h: 1.1, out: 0.08, color: 'c4b7a2' },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7.2, dir: 1, over: 0.35, gables: [1,5] }
    },
    {
      of: { ring: [[15.2,10.2],[37.3,8],[36.4,-2.8],[15.6,-0.6]] },
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 5.2, w: 0.45, h: 1.1, sillAt: 0.45 },
      base: { h: 0.9, out: 0.08, color: 'c4b7a2' },
      cornice: 'simple',
      roof: { type: 'gable', rise: 4.6, dir: -6, over: 0.35 }
    },
    {
      of: { ring: [[46.5,8.6],[52.7,8.3],[52,-9.4],[45.8,-9.3]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.4, w: 0.9, h: 1.1, sillAt: 0.4 },
      base: { h: 0.7, out: 0.06 },
      roof: { type: 'gable', rise: 3.4, dir: 88, over: 0.3 }
    },
    {
      of: { ring: [[45.7,-18.2],[52,-18.2],[51.4,-36.6],[45.2,-36.4]] },
      h: 6.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.05, h: 1.5, lights: [2,3], frame: 'e6e2d8' },
      base: { h: 0.7, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 3.8, dir: 88, over: 0.3 }
    },
    {
      of: { ring: [[45.8,-9.6],[52,-9.6],[52,-13.8],[45.8,-13.8]] },
      y: 0.02,
      h: 0.1,
      floors: 1,
      face: 'blank',
      hidden: true
    },
    {
      of: { rect: [54.4,-18.4,4.8,5.6,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 1.1, sillAt: 0.4 },
      roof: { type: 'gable', rise: 2.6, dir: 0, over: 0.25 }
    },
    {
      of: { ring: [[35.4,-32],[45.6,-32.5],[45.2,-36.2],[35.1,-35.6]] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 1 },
      roof: { type: 'gable', rise: 1.6, dir: -2, over: 0.25 }
    },
    {
      of: { ring: [[27,-19.4],[32.6,-19.8],[34.2,-21.6],[34.1,-23.8],[32.4,-25.6],[26.7,-24.9]] },
      h: 3.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'lancet', bay: 2.6, w: 0.7, h: 0.5 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 3.5, dir: -3, over: 0.25, gables: [5] }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, x: 6, w: 4.2, h: 4.2, head: 'segment', surround: 'flat', color: '5d7480' },
    { t: 'door', mass: 0, edge: 2, x: 17, w: 4.2, h: 4.2, head: 'segment', surround: 'flat', color: '5d7480' },
    { t: 'buttresses', mass: 0, edges: [0], bay: 5.4, w: 0.8, d: 0.7, h: 3.6 },
    { t: 'buttresses', mass: 1, edges: [0], bay: 5.4, w: 0.7, d: 0.6, h: 2.8 },
    { t: 'door', mass: 1, edge: 2, x: 6, w: 3, h: 3.1, head: 'segment', surround: 'flat', color: '5d7480' },
    { t: 'door', mass: 2, edge: 3, x: 6, w: 2.6, h: 3, surround: 'flat', color: '5d7480' },
    { t: 'door', mass: 3, edge: 3, x: 6, w: 1.1, h: 2.2, surround: 'flat', color: '5d7480' },
    {
      t: 'gate',
      at: [48.9,-13.9],
      deg: 90,
      w: 8.6,
      h: 4.4,
      thick: 6,
      arches: [{"u":0.5,"w":3.4,"h":3.5,"head":"segment"}],
      slot: 'wall2',
      color: 'cfc4b1',
      roof: { type: 'gable', rise: 3, dir: 90, over: 0.25 }
    },
    { t: 'boxes', slot: 'door', color: '5d7480', at: [[51.4,0.05,-14.9,0.14,3,1.55,0],[51.4,0.05,-12.9,0.14,3,1.55,0]] },
    {
      t: 'cupola',
      at: [28.2,-22.3],
      y: 6.8,
      r: 0.55,
      n: 4,
      drum: 0.9,
      wins: 4,
      rise: 1.1,
      shape: 'cone',
      color: '6b6359',
      dome: '5d5750',
      finial: 'cross',
      finialH: 0.9
    },
    { t: 'door', mass: 7, edge: 5, w: 1.1, h: 2.2, head: 'pointed', surround: 'arch', color: '4e3b2e' },
    { t: 'wall', path: [[-9.2,-15.6],[-10,-36.4],[31,-36.4]], h: 2.7, thick: 0.6, color: 'a9806b', top: 'a4583f' },
    { t: 'wall', path: [[37.4,8.1],[46.6,8.5]], h: 3, thick: 0.6, color: 'a9806b', top: 'a4583f' },
    { t: 'wall', path: [[-8.9,-9.1],[-9,-10.7]], h: 3.4, thick: 0.7, color: 'a9806b', top: 'a4583f' },
    {
      t: 'gate',
      at: [-9.1,-13.1],
      deg: -90,
      w: 5,
      h: 4,
      thick: 0.8,
      arches: [{"u":0.5,"w":3.4,"h":3.3,"head":"flat"}],
      color: 'a9806b',
      roof: { type: 'gable', rise: 0.7, dir: 90, over: 0.2 }
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '5d7480',
      at: [[-9.3,0.05,-12.25,0.14,2.9,1.62,0],[-9.3,0.05,-13.95,0.14,2.9,1.62,0]]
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
