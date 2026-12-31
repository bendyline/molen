// Saint Meinrad Archabbey: Saint Meinrad Archabbey in Indiana: the brown sandstone abbey church with two spired towers beside the choir and a rose window between round turrets on the entrance front, joined to the four-storey red-roofed school and monastery ranges round two courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_meinrad_archabbey',
  title: 'Saint Meinrad Archabbey',
  anchor: [-86.8107033,38.1655324],
  heading: 0.413231,
  description: 'Saint Meinrad Archabbey in Indiana: the brown sandstone abbey church with two spired towers beside the choir and a rose window between round turrets on the entrance front, joined to the four-storey red-roofed school and monastery ranges round two courts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.5,
    z: -87.1,
    step: 8,
    nx: 12,
    h: [-3.8,-3,-2.2,-1.4,-0.6,-0.1,0.2,0.1,-0.1,-0.7,-1.4,-2.4,-4.1,-3.2,-2.3,-1.5,-0.8,-0.4,-0.1,-0.3,-0.7,-1.6,-2.4,-3.5,-4.4,-3.4,-2.3,-1.4,-0.8,-0.5,-0.4,-0.6,-1.2,-2.1,-3.2,-4.5,-4.7,-3.6,-2.3,-1.3,-0.8,-0.4,-0.5,-0.7,-1.5,-2.4,-3.6,-4.9,-5,-3.7,-2.2,-1.2,-0.7,-0.4,-0.4,-0.8,-1.5,-2.5,-3.8,-5,-5.2,-3.8,-2.2,-1.3,-0.5,-0.3,-0.3,-0.8,-1.5,-2.6,-3.8,-4.9,-5.2,-3.8,-2.5,-1.4,-0.6,-0.3,-0.2,-0.6,-1.3,-2.5,-3.7,-5,-5.2,-3.9,-2.6,-1.4,-0.7,-0.2,-0.2,-0.5,-1.3,-2.3,-3.6,-4.9,-5.2,-4,-2.7,-1.5,-0.8,-0.3,-0.1,-0.3,-1.1,-2.1,-3.4,-4.8,-5.4,-4.1,-2.8,-1.7,-0.9,-0.4,-0.1,-0.3,-0.9,-1.9,-3.3,-4.7,-5.5,-4.2,-2.9,-1.9,-1,-0.4,0.1,-0.2,-0.7,-1.9,-3.1,-4.6,-5.5,-4.3,-3.1,-1.9,-1,-0.3,0,-0.1,-0.6,-1.7,-3.1,-4.6,-5.6,-4.5,-3.2,-2,-1.1,-0.3,0.1,0.2,-0.6,-1.6,-3.1,-4.7,-5.7,-4.6,-3.3,-2.1,-1.2,-0.4,0.1,0.1,-0.5,-1.6,-3.1,-4.7,-5.9,-4.7,-3.4,-2.3,-1.2,-0.4,0.2,0,-0.5,-1.7,-3.1,-4.7,-6,-4.8,-3.6,-2.3,-1.3,-0.5,0.1,0,-0.4,-1.7,-3,-4.6,-6,-5,-3.7,-2.4,-1.4,-0.5,-0.1,-0.1,-0.6,-1.7,-3,-4.6,-5.9,-5,-3.7,-2.4,-1.5,-0.6,-0.2,0,-0.7,-1.6,-2.9,-4.4,-5.9,-4.9,-3.6,-2.5,-1.5,-0.8,-0.3,-0.3,-0.7,-1.5,-2.6,-4.2,-5.9,-4.8,-3.6,-2.5,-1.5,-0.8,-0.2,-0.3,-0.6,-1.3,-2.2,-3.8,-5.7,-4.7,-3.6,-2.5,-1.5,-0.6,-0.1,-0.1,-0.3,-0.9,-1.7,-3.4,-5.6,-4.6,-3.6,-2.5,-1.3,-0.3,0.1,0.2,0,-0.5,-1.5,-2.8,-5.4,-4.5,-3.5,-2.4,-1.2,-0.1,0.4,0.6,0.2,-0.2,-0.9,-2.1]
  }
};

const design = {
  front: 18,
  tone: {
    wall: 'b08d62',
    wall2: 'a87f5c',
    trim: 'c8ab7e',
    roof: '5f6468',
    roof2: 'b4523e',
    base: '94764f',
    glass: '3b3f42',
    door: '9a2f33',
    gold: 'd9b04a'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'tile_flat',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: {
        ring: [[-20.9,81.7],[-20.9,77.5],[20,77.5],[20,60],[-23.8,60],[-23.8,34.5],[20,34.5],[20,20.4],[-23.8,20.4],[-23.8,-30.8],[20,-30.8],[20,-43.9],[-21,-43.9],[-21,-56.7],[-38.2,-56.7],[-38.2,-48.4],[-34.1,-48.4],[-34.1,-11.3],[-40.1,-11.3],[-40.1,-1.8],[-34,-1.8],[-34,81.7]]
      },
      h: 12.6,
      floors: [3,3.3,3.3,3],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.5, w: 1.15, h: 0.52, lights: [2,2], surround: 'arch', frame: 'd8c9ab' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 36, slot: 'roof2', over: 0.35 }
    },
    {
      of: {
        ring: [[29,77.4],[29,61.8],[26.8,61.8],[26.8,33.3],[31.7,33.3],[31.7,23.1],[26.8,23.1],[26.8,0.6],[31.5,0.6],[31.5,-9.5],[26.8,-9.5],[26.8,-33.8],[31.4,-33.8],[31.4,-45.7],[29.8,-45.7],[29.8,-64.3],[11.9,-64.3],[11.9,-45.7],[13,-45.7],[13,77.4]]
      },
      h: 12.6,
      floors: [3,3.3,3.3,3],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.5, w: 1.15, h: 0.52, lights: [2,2], surround: 'arch', frame: 'd8c9ab' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 36, slot: 'roof2', over: 0.35 }
    },
    {
      of: { rect: [6.9,-73.3,49.6,9.4,0] },
      h: 10.6,
      floors: [6.6,4],
      face: { style: 'romanesque', bay: 5.1, w: 2.1, h: 0.62, sillAt: 0.2, lights: [3,2], rows: { "0": null } },
      faces: { "1": { style: 'romanesque', n: 3, bay: 2.4, w: 1, h: 0.6 }, "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [4.4,-73.3,43.6,17.4,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'romanesque', bay: 5.1, w: 1.1, h: 0.58, lights: [2,3] },
      faces: { "1": 'blank', "3": { style: 'romanesque', n: 2, bay: 12.6, w: 1.5, h: 0.32, sillAt: 0.3, lights: [2,2] } },
      pilasters: { bay: 5.1, w: 0.55, d: 0.3, caps: false },
      base: { h: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 0, maxGable: 20, verge: 'coped', over: 0.1 }
    },
    {
      of: { rect: [21.6,-73.3,8.2,17.9,0] },
      h: 10.6,
      floors: [5,5.6],
      face: { style: 'romanesque', n: 3, bay: 1.9, w: 0.8, h: 0.42, rows: { "1": null } },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [-17.4,-73.3,1.9,10.2,0] },
      y: 0,
      h: 13.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped', over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [29.9,-79.2],
      w: 5.3,
      h: 21.6,
      y: 0,
      stages: [1.1,0.7,1],
      shrink: 0.985,
      faces: [{"style":"romanesque","n":2,"bay":1.7,"w":0.6,"h":0.3},null],
      belfry: { n: 2, bay: 1.9, w: 1.05, h: 0.5, glass: '9c3a35', lights: [1,3] },
      cornice: 'corbel',
      top: 'gable',
      topDir: 0,
      topH: 2.9,
      verge: 'coped'
    },
    {
      t: 'tower',
      at: [29.9,-79.2],
      w: 5.08,
      h: 1.4,
      y: 20.2,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'none',
      top: 'gable',
      topDir: 90,
      topH: 2.9,
      verge: 'coped'
    },
    {
      t: 'tower',
      at: [29.9,-79.2],
      n: 8,
      w: 3.7,
      y: 21.7,
      h: 1.2,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'none',
      slot: 'roof',
      color: '5b6064',
      top: 'spire',
      topH: 11.2,
      finial: 'cross',
      finialH: 1.9
    },
    {
      t: 'tower',
      at: [29.9,-67.4],
      w: 5.3,
      h: 21.6,
      y: 0,
      stages: [1.1,0.7,1],
      shrink: 0.985,
      faces: [{"style":"romanesque","n":2,"bay":1.7,"w":0.6,"h":0.3},null],
      belfry: { n: 2, bay: 1.9, w: 1.05, h: 0.5, glass: '9c3a35', lights: [1,3] },
      cornice: 'corbel',
      top: 'gable',
      topDir: 0,
      topH: 2.9,
      verge: 'coped'
    },
    {
      t: 'tower',
      at: [29.9,-67.4],
      w: 5.08,
      h: 1.4,
      y: 20.2,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'none',
      top: 'gable',
      topDir: 90,
      topH: 2.9,
      verge: 'coped'
    },
    {
      t: 'tower',
      at: [29.9,-67.4],
      n: 8,
      w: 3.7,
      y: 21.7,
      h: 1.2,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'none',
      slot: 'roof',
      color: '5b6064',
      top: 'spire',
      topH: 11.2,
      finial: 'cross',
      finialH: 1.9
    },
    {
      t: 'tower',
      at: [-17.3,-81.2],
      n: 'round',
      w: 3.3,
      h: 11.4,
      y: 0,
      stages: [2,1.1],
      shrink: 1,
      belfry: {  },
      cornice: 'corbel',
      top: 'cone',
      topH: 5,
      topColor: 'a9adad',
      finial: 'cross',
      finialH: 0.9
    },
    {
      t: 'tower',
      at: [-17.3,-65.4],
      n: 'round',
      w: 3.3,
      h: 11.4,
      y: 0,
      stages: [2,1.1],
      shrink: 1,
      belfry: {  },
      cornice: 'corbel',
      top: 'cone',
      topH: 5,
      topColor: 'a9adad',
      finial: 'cross',
      finialH: 0.9
    },
    { t: 'boxes', at: [[-17.6,0,-78.2,1.3,15.4,1.1]], slot: 'wall' },
    {
      t: 'turned',
      near: 1,
      at: [-17.6,-78.2],
      n: 8,
      slot: 'trim',
      color: 'a9adad',
      layers: [[15.4,0.55],[16.4,0.5],[18.2,0.03]]
    },
    { t: 'boxes', at: [[-17.6,0,-68.4,1.3,15.4,1.1]], slot: 'wall' },
    {
      t: 'turned',
      near: 1,
      at: [-17.6,-68.4],
      n: 8,
      slot: 'trim',
      color: 'a9adad',
      layers: [[15.4,0.55],[16.4,0.5],[18.2,0.03]]
    },
    { t: 'rose', mass: 5, edge: 3, y: 10.6, r: 1.9, petals: 8 },
    { t: 'window', mass: 5, edge: 3, y: 6.3, w: 1.1, h: 1.9, head: 'round', color: 'e9e2d2' },
    { t: 'window', near: 1, mass: 5, edge: 3, x: 2.1999999999999997, y: 5.8, w: 1.1, h: 1.8, head: 'round' },
    { t: 'window', near: 1, mass: 5, edge: 3, x: 8, y: 5.8, w: 1.1, h: 1.8, head: 'round' },
    {
      t: 'door',
      near: 1,
      mass: 5,
      edge: 3,
      x: 2.3,
      y: 1.9,
      w: 1.3,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      color: '9a2f33'
    },
    {
      t: 'door',
      near: 1,
      mass: 5,
      edge: 3,
      x: 5.1,
      y: 1.9,
      w: 1.7,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      color: '9a2f33'
    },
    {
      t: 'door',
      near: 1,
      mass: 5,
      edge: 3,
      x: 7.8999999999999995,
      y: 1.9,
      w: 1.3,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      color: '9a2f33'
    },
    { t: 'steps', near: 1, mass: 5, edge: 3, n: 11, w: 8.6, h: 1.9, out: 5.4, color: 'dcd8cc' },
    { t: 'rose', mass: 4, edge: 2, y: 8.2, r: 1.5, petals: 8 },
    { t: 'rose', mass: 4, edge: 0, y: 8.2, r: 1.5, petals: 8 },
    {
      t: 'tower',
      at: [21.6,-73.3],
      n: 8,
      w: 2.3,
      y: 14.4,
      h: 3,
      stages: 1,
      faces: [null],
      belfry: { n: 1, w: 0.55, h: 0.6 },
      top: 'cone',
      topH: 3.2,
      topColor: '8f9599',
      finial: 'cross',
      finialH: 1
    },
    { t: 'gable', near: 1, mass: 0, edge: 14, w: 5.8, h: 0.4, rise: 3.1, window: { y: 0.5, h: 1.4, w: 0.9 } },
    { t: 'gable', near: 1, mass: 0, edge: 18, w: 5.8, h: 0.4, rise: 3.1, window: { y: 0.5, h: 1.4, w: 0.9 } },
    { t: 'gable', near: 1, mass: 1, edge: 4, w: 5.8, h: 0.4, rise: 3.1, window: { y: 0.5, h: 1.4, w: 0.9 } },
    { t: 'gable', near: 1, mass: 1, edge: 8, w: 5.8, h: 0.4, rise: 3.1, window: { y: 0.5, h: 1.4, w: 0.9 } },
    { t: 'dormers', near: 2, mass: 0, edges: [16,20], bay: 7, w: 1.4, h: 1.2, roof: 'gable' },
    { t: 'door', near: 1, mass: 0, edge: 18, w: 2.2, h: 3.2, steps: 0, head: 'round', surround: 'arch' }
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
