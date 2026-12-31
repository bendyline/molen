// Baptismal font at St Bartholomew's Church, Liège: The collegiate church of Saint-Barthelemy in Liege, home of the brass baptismal font: a Romanesque basilica in cream render with red stone friezes and pilaster strips, a tall westwork carrying two matching towers with slate pyramid roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'baptismal_font_at_st_bartholomew_s_church_liege',
  title: 'Baptismal font at St Bartholomew\'s Church, Liège',
  anchor: [5.5830062,50.647948],
  heading: 65,
  description: 'The collegiate church of Saint-Barthelemy in Liege, home of the brass baptismal font: a Romanesque basilica in cream render with red stone friezes and pilaster strips, a tall westwork carrying two matching towers with slate pyramid roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.6,
    z: -37.6,
    step: 6,
    nx: 9,
    h: [-1.3,-1.2,-1.2,-1.2,-1.1,-1,-1,-0.9,-0.9,-1.2,-1.1,-1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-1,-0.9,-0.9,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.5,-0.5,-0.4,-0.6,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.7,1,1,0.9,0.9,0.9,0.9,0.9,0.9,0.8,1.1,1.1,1,1,1,1,1,1,1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ddd0ae', trim: 'a4604c', roof: '474b54', base: '8f8e88', glass: '333c4a', door: '4a2e22' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.6,24.6,28.6,9.8,0] },
      h: 24,
      floors: [9,7,7],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.5,
        h: 0.45,
        sillAt: 0.34,
        frame: 'a4604c',
        surround: 'arch',
        trim: 'a4604c',
        rows: { "0": 'blank' }
      },
      courses: [1,2],
      base: { h: 2.6, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-0.6,1,12.4,38,0] },
      h: 18.5,
      floors: [10,8.5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.5,
        h: 0.45,
        sillAt: 0.34,
        frame: 'a4604c',
        surround: 'arch',
        trim: 'a4604c',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.4, gableColor: 'ddd0ae' }
    },
    {
      of: { rect: [-11.9,2.6,10.6,35,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.55, sillAt: 0.34, frame: 'a4604c', surround: 'arch', trim: 'a4604c' },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'shed', down: 180, pitch: 22 }
    },
    {
      of: { rect: [10.9,4.6,10.8,31,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.55, sillAt: 0.34, frame: 'a4604c', surround: 'arch', trim: 'a4604c' },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'shed', down: 0, pitch: 22 }
    },
    {
      of: { rect: [-0.4,-14.2,33,11.4,0] },
      h: 18,
      floors: [10,8],
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.45, sillAt: 0.34, frame: 'a4604c', surround: 'arch', trim: 'a4604c' },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.4, gableColor: 'ddd0ae' }
    },
    {
      of: { rect: [-0.4,-23.5,11.6,8,0] },
      h: 16,
      floors: [8,8],
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.45, sillAt: 0.34, frame: 'a4604c', surround: 'arch', trim: 'a4604c' },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.4, gableColor: 'ddd0ae' }
    },
    {
      of: { apse: [-0.4,-27.4,5.8,-90,7] },
      h: 15.4,
      floors: [8,7],
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.45, sillAt: 0.34, frame: 'a4604c', surround: 'arch', trim: 'a4604c' },
      cornice: 'corbel',
      corniceColor: 'a4604c',
      roof: { type: 'pyramid', rise: 4.2 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-9.6,24.6],
      w: 9.4,
      d: 9.4,
      y: 24.2,
      h: 12,
      stages: [1,1],
      shrink: 1,
      belfry: { n: 3, w: 1.2, h: 0.62, head: 'round' },
      top: 'pyramid',
      topH: 11,
      topColor: '474b54',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [8.4,24.6],
      w: 9.4,
      d: 9.4,
      y: 24.2,
      h: 12,
      stages: [1,1],
      shrink: 1,
      belfry: { n: 3, w: 1.2, h: 0.62, head: 'round' },
      top: 'pyramid',
      topH: 11,
      topColor: '474b54',
      finial: 'cross'
    },
    { t: 'bands', mass: 0, ys: [8,16.4], h: 0.4, out: 0.14, color: 'a4604c' },
    { t: 'fins', mass: 0, edges: [0], bay: 4.7, w: 0.55, d: 0.16, color: 'a4604c', near: 1 },
    { t: 'fins', mass: 1, edges: [1,3], bay: 4.6, w: 0.55, d: 0.16, color: 'a4604c', near: 1 },
    { t: 'fins', mass: 4, edges: [0,2], bay: 4.6, w: 0.55, d: 0.16, color: 'a4604c', near: 1 },
    { t: 'portal', mass: 0, edge: 0, w: 6, h: 6.4, d: 1.1, rise: 2.2, doorW: 2.8, doorH: 4.4, roofColor: '8f8e88' },
    { t: 'rose', mass: 0, edge: 0, y: 13.6, r: 1.6, petals: 8 }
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
